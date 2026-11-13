// The engine ledger and operational settings (engine v2): one SQLite file shared by the engine CLI and, later, the
// server panel. Built on `node:sqlite` (Node 24, no dependency). Default file: `.engine/engine.db` under the repository
// root (git-ignored); the panel opens the same file read-mostly.
//
// One rule decides where a setting lives: operational state (switched on or off, the monthly new-page cap, the per-run
// cap, money spent) lives here and may be changed without a release; anything that changes the output (models, page
// types, the company sentence) stays in the tracked src/data/engine/settings.json.
//
// Budget: the engine refuses a model call when month-to-date spend plus the worst case of that call would pass
// USD 16 (MONTHLY_CAP_USD minus RESERVE_USD). The last USD 4 is spent only when a person passes `--release-reserve`
// to that invocation. All costs are at Standard prices (scripts/engine/prices.mjs). Months are Istanbul calendar months.
//
// Schema (version 1). Every time is an ISO-8601 UTC string; `month` is YYYY-MM in Istanbul time.
//   meta(key TEXT PRIMARY KEY, value TEXT)                          -- schema_version
//   calls(id, ts, month, run_id, step, model, model_version, prompt_tokens, output_tokens, thoughts_tokens,
//         tool_use_tokens, search_queries, cost_usd REAL, worst_case_usd REAL, duration_ms, reserve INTEGER 0/1)
//                                                                  -- one row per model call
//   settings(key TEXT PRIMARY KEY, value TEXT /* JSON */, updated_at, updated_by)
//                                                                  -- enabled, monthlyNewPageCap, maxUsdPerRun
//   pages(id, ts, month, action 'publish'|'unpublish', path, run_id, commit_sha, register_id, reason)
//                                                                  -- what the engine put into and took out of the tree
//   review_flags(id, ts, run_id, path, sentence, source_index, source_url, excerpt, votes /* JSON */, resolved_at,
//                resolution)                                       -- claims the two verifier votes disagreed on
//   model_checks(id, ts, ok INTEGER 0/1, ids /* JSON */, missing /* JSON */)
//                                                                  -- weekly `models` check results
import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { ENGINE_DIR } from './runs.mjs';
import { StepStop } from './util.mjs';

export const SCHEMA_VERSION = 1;
export const LEDGER_FILE = `${ENGINE_DIR}/engine.db`;
export const MONTHLY_CAP_USD = 20;
export const RESERVE_USD = 4;
/** Spend the engine allows itself; the reserve above it needs a person's `--release-reserve`. */
export const ENGINE_LIMIT_USD = MONTHLY_CAP_USD - RESERVE_USD;
export const MAX_NEW_PAGE_CAP = 10;

export const OPERATIONAL_DEFAULTS = Object.freeze({ enabled: false, monthlyNewPageCap: 4, maxUsdPerRun: 1 });

const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS calls (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ts TEXT NOT NULL,
  month TEXT NOT NULL,
  run_id TEXT NOT NULL,
  step TEXT NOT NULL,
  model TEXT NOT NULL,
  model_version TEXT,
  prompt_tokens INTEGER NOT NULL DEFAULT 0,
  output_tokens INTEGER NOT NULL DEFAULT 0,
  thoughts_tokens INTEGER NOT NULL DEFAULT 0,
  tool_use_tokens INTEGER NOT NULL DEFAULT 0,
  search_queries INTEGER NOT NULL DEFAULT 0,
  cost_usd REAL NOT NULL,
  worst_case_usd REAL NOT NULL,
  duration_ms INTEGER,
  reserve INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS calls_month ON calls (month);
CREATE INDEX IF NOT EXISTS calls_run ON calls (run_id);
CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL, updated_at TEXT NOT NULL, updated_by TEXT);
CREATE TABLE IF NOT EXISTS pages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ts TEXT NOT NULL,
  month TEXT NOT NULL,
  action TEXT NOT NULL CHECK (action IN ('publish', 'unpublish')),
  path TEXT NOT NULL,
  run_id TEXT,
  commit_sha TEXT,
  register_id TEXT,
  reason TEXT
);
CREATE TABLE IF NOT EXISTS review_flags (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ts TEXT NOT NULL,
  run_id TEXT NOT NULL,
  path TEXT,
  sentence TEXT NOT NULL,
  source_index INTEGER,
  source_url TEXT,
  excerpt TEXT,
  votes TEXT NOT NULL,
  resolved_at TEXT,
  resolution TEXT
);
CREATE TABLE IF NOT EXISTS model_checks (id INTEGER PRIMARY KEY AUTOINCREMENT, ts TEXT NOT NULL, ok INTEGER NOT NULL, ids TEXT NOT NULL, missing TEXT NOT NULL);
`;

/** YYYY-MM of a date in Istanbul time. */
export function monthOf(date = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul', year: 'numeric', month: '2-digit' }).format(date).slice(0, 7);
}

export class MonthlyBudgetError extends Error {
  constructor({ spent, worstCase, limit, reserveReleased }) {
    const why = reserveReleased
      ? `the monthly cap of USD ${MONTHLY_CAP_USD} would be passed`
      : `the engine limit of USD ${ENGINE_LIMIT_USD} would be passed (the last USD ${RESERVE_USD} is a reserve: a person releases it with --release-reserve)`;
    super(`monthly budget: USD ${spent.toFixed(4)} spent this month, this call may cost up to USD ${worstCase.toFixed(4)}, ${why}; the call was not made`);
    this.name = 'MonthlyBudgetError';
    this.spent = spent;
    this.worstCase = worstCase;
    this.limit = limit;
  }
}

/** Problems with one operational setting value (empty when valid). */
export function validateOperational(key, value) {
  if (!(key in OPERATIONAL_DEFAULTS)) return [`unknown operational setting "${key}" (allowed: ${Object.keys(OPERATIONAL_DEFAULTS).join(', ')})`];
  if (key === 'enabled' && typeof value !== 'boolean') return ['enabled must be true or false'];
  if (key === 'monthlyNewPageCap' && !(Number.isInteger(value) && value >= 0 && value <= MAX_NEW_PAGE_CAP)) return [`monthlyNewPageCap must be a whole number from 0 to ${MAX_NEW_PAGE_CAP}`];
  if (key === 'maxUsdPerRun' && !(typeof value === 'number' && Number.isFinite(value) && value > 0 && value <= ENGINE_LIMIT_USD)) return [`maxUsdPerRun must be a number above 0 and at most ${ENGINE_LIMIT_USD}`];
  return [];
}

/** Reads a CLI value ("false", "6", "1.5") as the JSON type of the setting. */
export function parseOperational(key, text) {
  const t = String(text).trim();
  if (key === 'enabled') return t === 'true' ? true : t === 'false' ? false : t;
  const n = Number(t);
  return t !== '' && Number.isFinite(n) ? n : t;
}

/**
 * Opens (and creates) the ledger. `file`: a path, or ':memory:' for tests. `now`: the clock.
 * Returns the ledger API; `close()` when done.
 */
export function openLedger(file, { now = () => new Date() } = {}) {
  if (file !== ':memory:') mkdirSync(dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec('PRAGMA busy_timeout = 5000;');
  if (file !== ':memory:') db.exec('PRAGMA journal_mode = WAL;');
  db.exec(SCHEMA_SQL);
  const version = db.prepare('SELECT value FROM meta WHERE key = ?').get('schema_version');
  if (!version) db.prepare('INSERT INTO meta (key, value) VALUES (?, ?)').run('schema_version', String(SCHEMA_VERSION));
  else if (Number(version.value) !== SCHEMA_VERSION) throw new Error(`ledger ${file} has schema version ${version.value}; this engine reads version ${SCHEMA_VERSION}`);

  const iso = () => now().toISOString();
  const month = () => monthOf(now());

  function monthToDate(m = month()) {
    return db.prepare('SELECT COALESCE(SUM(cost_usd), 0) AS usd FROM calls WHERE month = ?').get(m).usd;
  }
  function runSpend(runId) {
    return db.prepare('SELECT COALESCE(SUM(cost_usd), 0) AS usd FROM calls WHERE run_id = ?').get(runId).usd;
  }

  /** Throws MonthlyBudgetError when this call could pass the limit. Returns `{ spent, limit, reserve }` otherwise. */
  function assertBudget(worstCase, { releaseReserve = false } = {}) {
    const spent = monthToDate();
    const limit = releaseReserve ? MONTHLY_CAP_USD : ENGINE_LIMIT_USD;
    if (spent + worstCase > limit) throw new MonthlyBudgetError({ spent, worstCase, limit, reserveReleased: releaseReserve });
    return { spent, limit, reserve: spent + worstCase > ENGINE_LIMIT_USD };
  }

  function recordCall(c) {
    const reserve = monthToDate() + c.costUsd > ENGINE_LIMIT_USD ? 1 : 0;
    db.prepare(
      `INSERT INTO calls (ts, month, run_id, step, model, model_version, prompt_tokens, output_tokens, thoughts_tokens, tool_use_tokens, search_queries, cost_usd, worst_case_usd, duration_ms, reserve)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ).run(iso(), month(), c.runId, c.step, c.model, c.modelVersion ?? null, c.tokens?.prompt ?? 0, c.tokens?.output ?? 0, c.tokens?.thoughts ?? 0, c.tokens?.toolUse ?? 0, c.searchQueries ?? 0, c.costUsd, c.worstCaseUsd ?? 0, c.durationMs ?? null, reserve);
  }

  function getSettings() {
    const out = { ...OPERATIONAL_DEFAULTS };
    for (const row of db.prepare('SELECT key, value FROM settings').all()) {
      if (row.key in OPERATIONAL_DEFAULTS) out[row.key] = JSON.parse(row.value);
    }
    return out;
  }
  function setSetting(key, value, by = 'cli') {
    const problems = validateOperational(key, value);
    if (problems.length) throw new Error(problems.join('; '));
    db.prepare('INSERT INTO settings (key, value, updated_at, updated_by) VALUES (?, ?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at, updated_by = excluded.updated_by').run(key, JSON.stringify(value), iso(), by);
    return getSettings();
  }

  function recordPage({ action, path, runId = null, commit = null, registerId = null, reason = null }) {
    db.prepare('INSERT INTO pages (ts, month, action, path, run_id, commit_sha, register_id, reason) VALUES (?, ?, ?, ?, ?, ?, ?, ?)').run(iso(), month(), action, path, runId, commit, registerId, reason);
  }
  /** New pages the engine published this month (an unpublished page still counts: its review time was spent). */
  function newPagesThisMonth(m = month()) {
    return db.prepare("SELECT COUNT(*) AS n FROM pages WHERE month = ? AND action = 'publish'").get(m).n;
  }

  function addFlags(runId, path, flags) {
    const stmt = db.prepare('INSERT INTO review_flags (ts, run_id, path, sentence, source_index, source_url, excerpt, votes) VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
    for (const f of flags) stmt.run(iso(), runId, path ?? null, f.sentence, f.sourceIndex ?? null, f.sourceUrl ?? null, f.excerpt ?? null, JSON.stringify(f.votes ?? []));
  }
  function openFlags(path) {
    return db.prepare('SELECT * FROM review_flags WHERE resolved_at IS NULL AND (? IS NULL OR path = ?) ORDER BY id').all(path ?? null, path ?? null);
  }

  /** Closes the open review flags of a run with a person's decision (approved or rejected, by whom). Returns the count. */
  function resolveFlags(runId, resolution) {
    return Number(db.prepare('UPDATE review_flags SET resolved_at = ?, resolution = ? WHERE run_id = ? AND resolved_at IS NULL').run(iso(), String(resolution), runId).changes);
  }

  function recordModelCheck({ ok, ids, missing }) {
    db.prepare('INSERT INTO model_checks (ts, ok, ids, missing) VALUES (?, ?, ?, ?)').run(iso(), ok ? 1 : 0, JSON.stringify(ids), JSON.stringify(missing));
  }
  function lastModelCheck() {
    const row = db.prepare('SELECT * FROM model_checks ORDER BY id DESC LIMIT 1').get();
    return row ? { ts: row.ts, ok: row.ok === 1, ids: JSON.parse(row.ids), missing: JSON.parse(row.missing) } : null;
  }

  /** Month-to-date spend by step and model, for the `budget` command and the panel's meter. */
  function report(m = month()) {
    const rows = db.prepare('SELECT step, model, COUNT(*) AS calls, SUM(prompt_tokens) AS prompt, SUM(output_tokens) AS output, SUM(thoughts_tokens) AS thoughts, SUM(cost_usd) AS usd FROM calls WHERE month = ? GROUP BY step, model ORDER BY usd DESC').all(m);
    return { month: m, spent: monthToDate(m), engineLimit: ENGINE_LIMIT_USD, cap: MONTHLY_CAP_USD, reserve: RESERVE_USD, newPages: newPagesThisMonth(m), rows };
  }

  return { db, monthToDate, runSpend, assertBudget, recordCall, getSettings, setSetting, recordPage, newPagesThisMonth, addFlags, openFlags, resolveFlags, recordModelCheck, lastModelCheck, report, close: () => db.close() };
}

/** The ledger file of a repository root. */
export const ledgerPathOf = (root) => join(root, LEDGER_FILE);

/** Every step's first guard: the operational switch in the ledger. */
export function assertOperational(ops) {
  if (!ops.enabled) throw new StepStop('settings', 'the engine is switched off: operational setting "enabled" is false in the ledger (npm run engine -- settings --set enabled=true)');
}

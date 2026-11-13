// Data of the "Yapay zekâ ile yazı" screen (server/panel/yapayzeka.mjs), read by the app: the engine ledger (budget,
// operational settings, review flags, model checks), the tracked output settings (pinned models), the run folders under
// .engine/runs, the per-call log and what the builder reported (key configured or not, open topics). Nothing here calls
// a model or writes the repo; the only write is changing the operational settings in the ledger.
import { closeSync, existsSync, openSync, readSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { ENGINE_LIMIT_USD, MONTHLY_CAP_USD, OPERATIONAL_DEFAULTS, RESERVE_USD, monthOf, openLedger } from '../../scripts/engine/ledger.mjs';
import { ENGINE_DIR } from '../../scripts/engine/runs.mjs';
import { loadSettings } from '../../scripts/engine/settings.mjs';
import { getMeta } from '../db.mjs';
import { engineTarget, jobView } from '../builder/queue.mjs';
import { engineBlockers, ledgerFileOf, listRunIds, META_ENGINE_KEY, META_ENGINE_TOPICS, runFiles, runState, runSummary } from '../builder/engine-state.mjs';

export { ENGINE_LIMIT_USD, MONTHLY_CAP_USD, RESERVE_USD };

export const repoOf = (ctx) => ctx.config.content.repoDir || '';
export const ledgerFile = (ctx) => ledgerFileOf({ dbFile: ctx.config.engine?.dbFile ?? '', repo: repoOf(ctx) });

/** The ledger step names grouped into the pipeline steps (write-correction is the write step, verify-vote-2 verify). */
export const stepGroup = (step) => {
  const s = String(step).replace(/-lost$/, '');
  if (s.startsWith('verify')) return 'verify';
  if (s.startsWith('write')) return 'write';
  if (s.startsWith('research')) return 'research';
  if (s.startsWith('outline')) return 'outline';
  return s;
};

/** Opens the ledger for `fn(ledger)`; a ledger that does not exist yet is not created by a read. */
export function withLedger(ctx, fn, { create = false } = {}) {
  const file = ledgerFile(ctx);
  if (!create && !existsSync(file)) return { value: fn(null), error: null, missing: true };
  let ledger;
  try {
    ledger = openLedger(file, { now: ctx.now ?? (() => new Date()) });
  } catch (err) {
    return { value: null, error: String(err?.message ?? err).slice(0, 200) };
  }
  try {
    return { value: fn(ledger), error: null };
  } catch (err) {
    return { value: null, error: String(err?.message ?? err).slice(0, 200) };
  } finally {
    ledger.close();
  }
}

const emptyReport = (now) => ({ month: monthOf(now), spent: 0, engineLimit: ENGINE_LIMIT_USD, cap: MONTHLY_CAP_USD, reserve: RESERVE_USD, newPages: 0, rows: [] });

/** The topics the builder computed (`{ at, default, topics, error }`) or null. */
export function topicsOf(db) {
  try {
    return JSON.parse(getMeta(db, META_ENGINE_TOPICS) ?? 'null');
  } catch {
    return null;
  }
}

/** true / false from the builder's meta; null when it never said. */
export function keyConfigured(db) {
  const v = getMeta(db, META_ENGINE_KEY);
  return v === null ? null : v === '1';
}

/**
 * Average cost and time per pipeline step: `{ outline: { usd, ms, runs } , ... }`. Cost from the ledger when it has
 * calls for the step, else from the run files (each step file stores its costUsd); time from the run files (wall time
 * of the whole step), else from the ledger's call durations. Steps with no data are absent (the screen says so).
 */
export function stepAverages(repo, ledgerDb) {
  const fromFiles = {};
  const filesOf = { outline: 'outline', research: 'research', write: 'draft', verify: 'verify', publish: 'publish' };
  for (const id of repo ? listRunIds(repo) : []) {
    const files = runFiles(repo, id);
    for (const [step, name] of Object.entries(filesOf)) {
      const f = files[name];
      if (!f || f.unreadable) continue;
      const slot = (fromFiles[step] ??= { usd: [], ms: [] });
      if (Number.isFinite(f.costUsd)) slot.usd.push(f.costUsd);
      if (Number.isFinite(f.durationMs)) slot.ms.push(f.durationMs);
    }
  }
  const fromLedger = {};
  if (ledgerDb) {
    const rows = ledgerDb.prepare('SELECT run_id, step, SUM(cost_usd) AS usd, SUM(duration_ms) AS ms FROM calls GROUP BY run_id, step').all();
    const perRun = new Map();
    for (const r of rows) {
      const key = `${r.run_id}|${stepGroup(r.step)}`;
      const cur = perRun.get(key) ?? { step: stepGroup(r.step), usd: 0, ms: 0 };
      cur.usd += r.usd ?? 0;
      cur.ms += r.ms ?? 0;
      perRun.set(key, cur);
    }
    for (const v of perRun.values()) {
      const slot = (fromLedger[v.step] ??= { usd: [], ms: [] });
      slot.usd.push(v.usd);
      slot.ms.push(v.ms);
    }
  }
  const avg = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : null);
  const out = {};
  for (const step of ['outline', 'research', 'write', 'verify', 'publish']) {
    const l = fromLedger[step];
    const f = fromFiles[step];
    const usdList = l?.usd.length ? l.usd : (f?.usd ?? []);
    const msList = f?.ms.length ? f.ms : (l?.ms ?? []);
    if (!usdList.length && !msList.length) continue;
    out[step] = { usd: avg(usdList), ms: avg(msList), runs: Math.max(usdList.length, msList.length), costFrom: l?.usd.length ? 'ledger' : 'runs' };
  }
  return out;
}

/** Everything the status panel and the start form need. */
export function engineOverview(ctx) {
  const now = ctx.now?.() ?? new Date();
  const repo = repoOf(ctx);
  let settings = null;
  let settingsError = null;
  if (repo) {
    try {
      settings = loadSettings(repo);
    } catch (err) {
      settingsError = (err.problems ?? [err.message]).join('; ');
    }
  }
  const l = withLedger(ctx, (ledger) =>
    ledger
      ? { ops: ledger.getSettings(), budget: ledger.report(), modelCheck: ledger.lastModelCheck(), openFlags: ledger.openFlags().length, averages: stepAverages(repo, ledger.db) }
      : { ops: { ...OPERATIONAL_DEFAULTS }, budget: emptyReport(now), modelCheck: null, openFlags: 0, averages: stepAverages(repo, null) },
  );
  const data = l.value ?? { ops: { ...OPERATIONAL_DEFAULTS }, budget: emptyReport(now), modelCheck: null, openFlags: 0, averages: stepAverages(repo, null) };
  const key = keyConfigured(ctx.db);
  const base = { ops: data.ops, budget: data.budget, keyConfigured: key, modelCheck: data.modelCheck, ledgerError: repo ? l.error : 'REPO_DIR is not set', settingsError };
  return {
    repo,
    ledgerFile: ledgerFile(ctx),
    ledgerMissing: Boolean(l.missing),
    settings,
    ...base,
    openFlags: data.openFlags,
    averages: data.averages,
    topics: topicsOf(ctx.db),
    blockers: { start: engineBlockers({ ...base, forStart: true }), step: engineBlockers(base), reserveStart: engineBlockers({ ...base, forStart: true, releaseReserve: true }), reserveStep: engineBlockers({ ...base, releaseReserve: true }) },
  };
}

/** Rows of the runs list, newest first. */
export function engineRuns(ctx, { limit = 100 } = {}) {
  const repo = repoOf(ctx);
  if (!repo) return [];
  return listRunIds(repo)
    .slice(0, limit)
    .map((id) => runSummary(repo, id));
}

/** The last `max` per-call log entries of a run from .engine/log.jsonl (reads at most the last 4 MB). */
export function runLog(repo, runId, max = 80) {
  const file = join(repo, ENGINE_DIR, 'log.jsonl');
  if (!existsSync(file)) return [];
  const size = statSync(file).size;
  const len = Math.min(size, 4 * 1024 * 1024);
  const buf = Buffer.alloc(len);
  const fd = openSync(file, 'r');
  try {
    readSync(fd, buf, 0, len, size - len);
  } finally {
    closeSync(fd);
  }
  const out = [];
  for (const line of buf.toString('utf8').split('\n')) {
    if (!line.includes(runId)) continue;
    try {
      const o = JSON.parse(line);
      if (o.runId === runId) out.push(o);
    } catch {
      /* a partial first line */
    }
  }
  return out.slice(-max);
}

/** Jobs of one run (target engine:<id>), newest first. */
export function runJobs(db, runId, limit = 30) {
  return db
    .prepare('SELECT * FROM jobs WHERE target = ? ORDER BY id DESC LIMIT ?')
    .all(engineTarget(runId), limit)
    .map((r) => jobView(r, { withLog: true }));
}

/** Engine jobs that are queued or running (any run, also a pick that has no run yet). */
export function openEngineJobs(db) {
  return db
    .prepare("SELECT * FROM jobs WHERE type LIKE 'engine-%' AND status IN ('queued', 'running') ORDER BY id")
    .all()
    .map((r) => jobView(r, { withLog: false, withPayload: true }));
}

/** One run with every step file, its state, its cost per step (ledger, else files), its log and its jobs. */
export function engineRun(ctx, runId) {
  const repo = repoOf(ctx);
  if (!repo || !existsSync(join(repo, ENGINE_DIR, 'runs', runId, 'brief.json'))) return null;
  const files = runFiles(repo, runId);
  const state = runState(files);
  const ledger = withLedger(ctx, (l) => (l ? l.db.prepare('SELECT step, model, model_version AS version, COUNT(*) AS calls, SUM(cost_usd) AS usd, SUM(duration_ms) AS ms FROM calls WHERE run_id = ? GROUP BY step, model, model_version').all(runId) : []));
  const byStep = {};
  for (const r of ledger.value ?? []) {
    const g = stepGroup(r.step);
    const cur = (byStep[g] ??= { usd: 0, calls: 0, models: new Set() });
    cur.usd += r.usd ?? 0;
    cur.calls += r.calls;
    cur.models.add(r.version || r.model);
  }
  const fileOf = { outline: 'outline', research: 'research', write: 'draft', verify: 'verify', publish: 'publish' };
  const costs = Object.entries(fileOf).map(([step, name]) => {
    const f = files[name];
    const l = byStep[step];
    return {
      step,
      usd: l ? l.usd : Number.isFinite(f?.costUsd) ? f.costUsd : null,
      ms: Number.isFinite(f?.durationMs) ? f.durationMs : null,
      calls: l?.calls ?? null,
      models: l ? [...l.models] : [f?.models?.writerVersion, ...(f?.models?.verifierVersions ?? []), f?.models?.version, f?.models?.extract].filter(Boolean),
    };
  });
  const totalUsd = costs.reduce((n, c) => n + (c.usd ?? 0), 0);
  return { runId, files, state, costs, totalUsd, log: runLog(repo, runId), jobs: runJobs(ctx.db, runId) };
}

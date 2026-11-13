// SQLite storage (node:sqlite, built into Node 24): leads, the forwarding outbox, panel users, sessions and API tokens,
// a small key/value table for job state, an audit log without personal data and the figure watcher's
// runs and items plus the price-list fingerprints (server/watch.mjs), and the builder's job queue
// (server/builder/queue.mjs).
import { AsyncLocalStorage } from 'node:async_hooks';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { JOBS_SCHEMA } from './builder/queue.mjs';

export const LEAD_STATUSES = ['new', 'handled', 'customer'];

const SCHEMA = `
CREATE TABLE IF NOT EXISTS leads (
  id INTEGER PRIMARY KEY,
  lead_id TEXT NOT NULL UNIQUE,
  received_at TEXT NOT NULL,
  client_created_at TEXT,
  site TEXT,
  form TEXT NOT NULL,
  placement TEXT,
  page_path TEXT,
  page_template TEXT,
  page_title TEXT,
  name TEXT,
  phone TEXT,
  program TEXT,
  country TEXT,
  who TEXT,
  office TEXT,
  preferred_day TEXT,
  calc_json TEXT,
  attribution_json TEXT,
  consent_version TEXT NOT NULL,
  consent_at TEXT NOT NULL,
  consent_marketing INTEGER NOT NULL DEFAULT 0,
  site_kvkk_version TEXT,
  status TEXT NOT NULL DEFAULT 'new',
  status_at TEXT,
  forwarded_at TEXT,
  anonymised_at TEXT
);
CREATE INDEX IF NOT EXISTS leads_received ON leads(received_at);
CREATE INDEX IF NOT EXISTS leads_phone ON leads(phone);
CREATE TABLE IF NOT EXISTS outbox (
  id INTEGER PRIMARY KEY,
  lead_id TEXT NOT NULL,
  target TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  attempts INTEGER NOT NULL DEFAULT 0,
  next_attempt_at TEXT NOT NULL,
  last_error TEXT,
  created_at TEXT NOT NULL,
  done_at TEXT,
  UNIQUE(lead_id, target)
);
CREATE INDEX IF NOT EXISTS outbox_due ON outbox(status, next_attempt_at);
CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  csrf TEXT NOT NULL,
  created_at TEXT NOT NULL,
  expires_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS meta (
  key TEXT PRIMARY KEY,
  value TEXT
);
CREATE TABLE IF NOT EXISTS audit (
  id INTEGER PRIMARY KEY,
  at TEXT NOT NULL,
  action TEXT NOT NULL,
  detail TEXT
);
CREATE TABLE IF NOT EXISTS watch_runs (
  id INTEGER PRIMARY KEY,
  trigger TEXT NOT NULL,
  status TEXT NOT NULL,
  started_at TEXT NOT NULL,
  finished_at TEXT,
  manifest_built_at TEXT,
  pdf_reader INTEGER,
  counts_json TEXT,
  error TEXT,
  mailed_at TEXT
);
CREATE TABLE IF NOT EXISTS watch_items (
  id INTEGER PRIMARY KEY,
  run_id INTEGER NOT NULL,
  item_id TEXT NOT NULL,
  kind TEXT NOT NULL,
  status TEXT NOT NULL,
  data_json TEXT NOT NULL,
  handled TEXT,
  handled_until TEXT,
  handled_at TEXT,
  UNIQUE(run_id, item_id)
);
CREATE INDEX IF NOT EXISTS watch_items_item ON watch_items(item_id, run_id);
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  role TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  disabled INTEGER NOT NULL DEFAULT 0,
  must_change INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT,
  last_login_at TEXT
);
CREATE TABLE IF NOT EXISTS api_tokens (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  token_hash TEXT NOT NULL UNIQUE,
  prefix TEXT NOT NULL,
  created_at TEXT NOT NULL,
  created_by TEXT,
  last_used_at TEXT,
  revoked_at TEXT
);
CREATE TABLE IF NOT EXISTS price_fingerprints (
  url TEXT PRIMARY KEY,
  hash TEXT NOT NULL,
  amounts_json TEXT NOT NULL,
  at TEXT NOT NULL
);
`;

/** Opens (and creates) the database. `:memory:` works for tests. */
export function openDb(file) {
  if (file !== ':memory:') mkdirSync(dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec('PRAGMA journal_mode = WAL; PRAGMA busy_timeout = 5000; PRAGMA foreign_keys = ON;');
  db.exec(SCHEMA);
  db.exec(JOBS_SCHEMA);
  // Columns added after the first release (panel v2 accounts): who a session belongs to, who did an audited action.
  addColumn(db, 'sessions', 'user_id', 'INTEGER');
  addColumn(db, 'audit', 'user_id', 'INTEGER');
  addColumn(db, 'audit', 'actor', 'TEXT');
  db.exec('CREATE INDEX IF NOT EXISTS audit_at ON audit(at)');
  return db;
}

function addColumn(db, table, column, type) {
  const cols = db.prepare(`PRAGMA table_info(${table})`).all();
  if (!cols.some((c) => c.name === column)) db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${type}`);
}

/** Runs `fn` in a transaction. */
export function tx(db, fn) {
  db.exec('BEGIN IMMEDIATE');
  try {
    const out = fn();
    db.exec('COMMIT');
    return out;
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

const json = (v) => (v === null || v === undefined ? null : JSON.stringify(v));

/**
 * Stores a validated Lead (worker/lead.ts shape) and queues one outbox row per target. Idempotent on
 * `leadId`: a client retry of the same lead returns `{ duplicate: true }` and queues nothing.
 * With no targets the panel is the delivery, so `forwarded_at` is the receipt time (retention clock).
 */
export function insertLead(db, lead, { targets, siteKvkkVersion = null, now = new Date() }) {
  return tx(db, () => {
    const existing = db.prepare('SELECT id FROM leads WHERE lead_id = ?').get(lead.leadId);
    if (existing) return { duplicate: true };
    db.prepare(
      `INSERT INTO leads (lead_id, received_at, client_created_at, site, form, placement, page_path, page_template, page_title,
        name, phone, program, country, who, office, preferred_day, calc_json, attribution_json,
        consent_version, consent_at, consent_marketing, site_kvkk_version, status, forwarded_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'new', ?)`,
    ).run(
      lead.leadId,
      lead.receivedAt,
      lead.clientCreatedAt,
      lead.site,
      lead.form,
      lead.placement,
      lead.pagePath,
      lead.pageTemplate,
      lead.pageTitle,
      lead.name,
      lead.phone,
      lead.program,
      lead.country,
      lead.who,
      lead.office,
      lead.preferredDay,
      json(lead.calc),
      json(lead.attribution),
      lead.consent.kvkkVersion,
      lead.consent.acceptedAt,
      lead.consent.marketing ? 1 : 0,
      siteKvkkVersion,
      targets.length === 0 ? lead.receivedAt : null,
    );
    const at = now.toISOString();
    const add = db.prepare('INSERT INTO outbox (lead_id, target, next_attempt_at, created_at) VALUES (?, ?, ?, ?)');
    for (const target of targets) add.run(lead.leadId, target, at, at);
    return { duplicate: false };
  });
}

/** Rebuilds the worker/lead.ts Lead object from a row (for Make and CRM bodies). */
export function rowToLead(row) {
  return {
    leadId: row.lead_id,
    receivedAt: row.received_at,
    clientCreatedAt: row.client_created_at,
    site: row.site,
    form: row.form,
    placement: row.placement,
    pagePath: row.page_path,
    pageTemplate: row.page_template,
    pageTitle: row.page_title,
    name: row.name ?? '',
    phone: row.phone ?? '',
    program: row.program,
    country: row.country,
    who: row.who,
    office: row.office,
    preferredDay: row.preferred_day,
    calc: row.calc_json ? JSON.parse(row.calc_json) : null,
    consent: { kvkkVersion: row.consent_version, acceptedAt: row.consent_at, marketing: row.consent_marketing === 1 },
    attribution: row.attribution_json ? JSON.parse(row.attribution_json) : null,
    turnstileToken: null,
  };
}

export function getLead(db, leadId) {
  return db.prepare('SELECT * FROM leads WHERE lead_id = ?').get(leadId) ?? null;
}

/**
 * Lead list for the panel. `filter`: { status, form, q, fromIso, toIso } (ISO bounds of the local days,
 * computed by the panel in the configured time zone).
 */
export function listLeads(db, filter = {}, { limit = 50, offset = 0 } = {}) {
  const where = [];
  const args = [];
  if (filter.status && LEAD_STATUSES.includes(filter.status)) {
    where.push('status = ?');
    args.push(filter.status);
  }
  if (filter.form) {
    where.push('form = ?');
    args.push(filter.form);
  }
  if (filter.q) {
    const q = String(filter.q).trim();
    const digits = q.replace(/\D/g, '');
    // A bare national number (0532...) is searched without its leading 0, since phones are stored +90...
    const phoneDigits = digits.length === 11 && digits.startsWith('0') ? digits.slice(1) : digits;
    if (digits.length >= 3 && /^[\d\s()+-]+$/.test(q)) {
      where.push('(phone LIKE ? OR lead_id = ?)');
      args.push(`%${phoneDigits}%`, q);
    } else {
      where.push('(name LIKE ? OR lead_id = ?)');
      args.push(`%${q}%`, q);
    }
  }
  if (filter.fromIso) {
    where.push('received_at >= ?');
    args.push(filter.fromIso);
  }
  if (filter.toIso) {
    where.push('received_at < ?');
    args.push(filter.toIso);
  }
  const clause = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const total = db.prepare(`SELECT COUNT(*) AS n FROM leads ${clause}`).get(...args).n;
  const rows = db.prepare(`SELECT * FROM leads ${clause} ORDER BY received_at DESC, id DESC LIMIT ? OFFSET ?`).all(...args, limit, offset);
  return { total, rows };
}

export function setStatus(db, leadId, status, now = new Date()) {
  if (!LEAD_STATUSES.includes(status)) throw new Error(`unknown status ${status}`);
  const r = db.prepare('UPDATE leads SET status = ?, status_at = ? WHERE lead_id = ? AND anonymised_at IS NULL').run(status, now.toISOString(), leadId);
  return r.changes > 0;
}

export function countByPhone(db, e164) {
  return db.prepare('SELECT COUNT(*) AS n FROM leads WHERE phone = ?').get(e164).n;
}

/** Deletes every lead with this phone and their outbox rows (data-subject request). */
export function deleteByPhone(db, e164) {
  return tx(db, () => {
    const ids = db.prepare('SELECT lead_id FROM leads WHERE phone = ?').all(e164).map((r) => r.lead_id);
    const delOut = db.prepare('DELETE FROM outbox WHERE lead_id = ?');
    for (const id of ids) delOut.run(id);
    db.prepare('DELETE FROM leads WHERE phone = ?').run(e164);
    return ids.length;
  });
}

/**
 * Who is acting in the current panel request: `{ id, label }` (the router runs every handler inside
 * `auditActor.run(...)`), so audit() records the person without every call site passing them.
 */
export const auditActor = new AsyncLocalStorage();

export function audit(db, action, detail, now = new Date(), actor = auditActor.getStore() ?? null) {
  db.prepare('INSERT INTO audit (at, action, detail, user_id, actor) VALUES (?, ?, ?, ?, ?)').run(now.toISOString(), action, detail ?? null, actor?.id ?? null, actor?.label ?? null);
}

export function getMeta(db, key) {
  return db.prepare('SELECT value FROM meta WHERE key = ?').get(key)?.value ?? null;
}

export function setMeta(db, key, value) {
  db.prepare('INSERT INTO meta (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value').run(key, value);
}

export function lastLeadAt(db) {
  return db.prepare('SELECT MAX(received_at) AS t FROM leads').get().t ?? null;
}

export function outboxCounts(db) {
  const rows = db.prepare('SELECT status, COUNT(*) AS n FROM outbox GROUP BY status').all();
  const out = { pending: 0, done: 0, failed: 0 };
  for (const r of rows) out[r.status] = r.n;
  return out;
}

export function leadCounts(db) {
  const rows = db.prepare('SELECT status, COUNT(*) AS n FROM leads GROUP BY status').all();
  const out = { new: 0, handled: 0, customer: 0 };
  for (const r of rows) out[r.status] = r.n;
  return out;
}

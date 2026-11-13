// The job queue between the app (enqueues, shows status) and the builder service (server/builder.mjs, runs one job at
// a time). One table, `jobs`, in the app's SQLite database (DB_FILE, default data/leads.sqlite): both processes open
// the same file in WAL mode. Plain JavaScript (the builder runs it unbundled).
//
// Job types:
//   publish-edit  write files (page, FAQs) after a conflict check on their git blob hash, commit, build, release
//   create-page   clone a page into a new path with dataGaps ["panel-draft"], add register and keyword-target rows
//   revert-page   put one page file back to its content at an earlier commit, then like publish-edit
//   rollback      switch web/current to an earlier release (no repo change)
//   rebuild       build the current repo state into a new release
//   insights      run scripts/panel/insights.mjs against the live release
//   engine-step   one step of the content engine (pick, outline, research, write, verify) for one run, as a child
//                 process with GEMINI_API_KEY; with `chain` it queues the next step until verify (target engine:<run>)
//   engine-approve  a person approved an engine draft: engine publish (gate + commit), the review flag comes off in a
//                 commit by that person, then build and release like publish-edit
//   engine-reject   a person rejected an engine run: unpublish when the page is in the repo (then build), and the run
//                 is marked rejected with the reason
//   engine-topics   refresh the list of open backlog topics the engine may write (no model call)
// Status: queued -> running -> done | failed (| cancelled, only from queued).

export const JOB_TYPES = ['publish-edit', 'create-page', 'revert-page', 'rollback', 'rebuild', 'insights', 'engine-step', 'engine-approve', 'engine-reject', 'engine-topics'];
export const ENGINE_JOB_TYPES = JOB_TYPES.filter((t) => t.startsWith('engine-'));
/** Job target of everything that belongs to one engine run. */
export const engineTarget = (runId) => `engine:${runId}`;
export const JOB_STATUSES = ['queued', 'running', 'done', 'failed', 'cancelled'];
export const LOG_LINES = 200;

export const JOBS_SCHEMA = `
CREATE TABLE IF NOT EXISTS jobs (
  id INTEGER PRIMARY KEY,
  type TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'queued',
  target TEXT,
  payload_json TEXT NOT NULL,
  author_name TEXT,
  author_email TEXT,
  created_at TEXT NOT NULL,
  started_at TEXT,
  finished_at TEXT,
  heartbeat_at TEXT,
  error TEXT,
  gate_lines_json TEXT,
  result_json TEXT,
  log TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS jobs_status ON jobs(status, id);
CREATE INDEX IF NOT EXISTS jobs_target ON jobs(target, id);
`;

const parse = (s, fallback = null) => {
  if (!s) return fallback;
  try {
    return JSON.parse(s);
  } catch {
    return fallback;
  }
};

/**
 * A row as the panel and the API see it. `withPayload` adds the payload (it holds whole files: large).
 * @returns {any}
 */
export function jobView(row, { withPayload = false, withLog = true } = {}) {
  if (!row) return null;
  return {
    id: row.id,
    type: row.type,
    status: row.status,
    target: row.target,
    author: row.author_name ? { name: row.author_name, email: row.author_email } : null,
    createdAt: row.created_at,
    startedAt: row.started_at,
    finishedAt: row.finished_at,
    heartbeatAt: row.heartbeat_at,
    error: row.error,
    gateLines: parse(row.gate_lines_json, []),
    result: parse(row.result_json, null),
    ...(withLog ? { log: row.log } : {}),
    ...(withPayload ? { payload: parse(row.payload_json, null) } : {}),
  };
}

/**
 * Queues a job and returns its id. `author`: { name, email } of the panel user (the git author).
 * @param {import('node:sqlite').DatabaseSync} db
 * @param {{ type: string, target?: string | null, payload?: object, author?: { name: string, email: string } | null, now?: Date }} job
 */
export function enqueueJob(db, { type, target = null, payload = {}, author = null, now = new Date() }) {
  if (!JOB_TYPES.includes(type)) throw new Error(`unknown job type ${type}`);
  const r = db
    .prepare('INSERT INTO jobs (type, status, target, payload_json, author_name, author_email, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)')
    .run(type, 'queued', target, JSON.stringify(payload), author?.name ?? null, author?.email ?? null, now.toISOString());
  return Number(r.lastInsertRowid);
}

export function getJob(db, id) {
  return db.prepare('SELECT * FROM jobs WHERE id = ?').get(id) ?? null;
}

/** Newest first. `filter`: { status, type, target }. The log and payload stay out of the list. */
export function listJobs(db, { status, type, target, limit = 50, offset = 0 } = {}) {
  const where = [];
  const args = [];
  if (status) {
    where.push('status = ?');
    args.push(status);
  }
  if (type) {
    where.push('type = ?');
    args.push(type);
  }
  if (target) {
    where.push('target = ?');
    args.push(target);
  }
  const clause = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const total = db.prepare(`SELECT COUNT(*) AS n FROM jobs ${clause}`).get(...args).n;
  const rows = db
    .prepare(
      `SELECT id, type, status, target, author_name, author_email, created_at, started_at, finished_at, heartbeat_at, error, gate_lines_json, result_json FROM jobs ${clause} ORDER BY id DESC LIMIT ? OFFSET ?`,
    )
    .all(...args, limit, offset);
  return { total, jobs: rows.map((r) => jobView(r, { withLog: false })) };
}

/** Jobs that are queued or running for a target (a page path): the editor warns about them. */
export function openJobsFor(db, target) {
  return db
    .prepare("SELECT id, type, status, target, created_at, started_at, author_name, author_email FROM jobs WHERE target = ? AND status IN ('queued', 'running') ORDER BY id")
    .all(target)
    .map((r) => jobView(r, { withLog: false }));
}

/** Points a job at another target (an engine pick job learns its run id only when it ran). */
export function setJobTarget(db, id, target) {
  db.prepare('UPDATE jobs SET target = ? WHERE id = ?').run(target, id);
}

export function cancelJob(db, id, now = new Date()) {
  return db.prepare("UPDATE jobs SET status = 'cancelled', finished_at = ?, error = 'cancelled' WHERE id = ? AND status = 'queued'").run(now.toISOString(), id).changes > 0;
}

/** Atomically takes the oldest queued job (builder only). */
export function claimNextJob(db, now = new Date()) {
  const at = now.toISOString();
  return (
    db
      .prepare(
        "UPDATE jobs SET status = 'running', started_at = ?, heartbeat_at = ? WHERE id = (SELECT id FROM jobs WHERE status = 'queued' ORDER BY id LIMIT 1) AND status = 'queued' RETURNING *",
      )
      .get(at, at) ?? null
  );
}

/** Keeps the last LOG_LINES lines. */
export function trimLog(text, max = LOG_LINES) {
  const lines = String(text ?? '').split('\n');
  if (lines.length && lines.at(-1) === '') lines.pop();
  return lines.slice(-max).join('\n');
}

export function updateJobProgress(db, id, { log, result } = {}, now = new Date()) {
  const sets = ['heartbeat_at = ?'];
  const args = [now.toISOString()];
  if (log !== undefined) {
    sets.push('log = ?');
    args.push(trimLog(log));
  }
  if (result !== undefined) {
    sets.push('result_json = ?');
    args.push(JSON.stringify(result));
  }
  db.prepare(`UPDATE jobs SET ${sets.join(', ')} WHERE id = ?`).run(...args, id);
}

export function finishJob(db, id, { status, error = null, gateLines = null, result = null, log }, now = new Date()) {
  db.prepare('UPDATE jobs SET status = ?, finished_at = ?, heartbeat_at = ?, error = ?, gate_lines_json = ?, result_json = COALESCE(?, result_json), log = COALESCE(?, log) WHERE id = ?').run(
    status,
    now.toISOString(),
    now.toISOString(),
    error,
    gateLines ? JSON.stringify(gateLines) : null,
    result ? JSON.stringify(result) : null,
    log === undefined ? null : trimLog(log),
    id,
  );
}

/** Jobs left `running` by a builder that stopped (crash, restart). Returns the rows before they were failed. */
export function failInterrupted(db, now = new Date()) {
  const rows = db.prepare("SELECT * FROM jobs WHERE status = 'running'").all();
  db.prepare("UPDATE jobs SET status = 'failed', error = 'interrupted', finished_at = ? WHERE status = 'running'").run(now.toISOString());
  return rows;
}

/** Builder liveness for the panel: the builder writes `builder_heartbeat` (ISO time) into the meta table. */
export const HEARTBEAT_KEY = 'builder_heartbeat';

// The weekly figure watcher ("Rakam bekçisi") inside the app: schedule, storage and the alert e-mail. The check
// itself is scripts/watch/core.mjs (plain GETs, no model, never edits the site); it reads the watch manifest that
// server/build.mjs wrote next to app.mjs, so it checks exactly the figures of the release that is live.
//
//   schedule   WATCH_CRON (default "0 6 * * 1", Monday 06:00 in TIME_ZONE); WATCH_ENABLED=false turns it off.
//              The next slot is kept in the meta table, so a restart neither skips nor repeats a run.
//   manual     the panel only QUEUES a run (meta watch_requested_at); the job timer starts it. At most once an hour.
//   one run    a run already running (in this process or a `running` row) blocks a new one.
//   storage    watch_runs (one row per run, counts) and watch_items (only rows that need a person); 12 runs kept.
//   prices     the same run then checks every school price list (scripts/watch/prices.mjs): our amounts in the
//              school's text, a newer price year, and the page's fingerprint (table price_fingerprints).
//   e-mail     after a run with anything changed, a source that is unreachable now but was read in the previous run,
//              anything due, a price list ending soon, a price list whose amounts are not all in the school's text,
//              or a newer price year: one message to ALERT_EMAIL (fallback OFFICE_EMAIL) with the counts and the panel
//              link only. Sources a person checks by hand ("elle kontrol"), unreadable lists and lists whose page only
//              changed never send one.
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { runWatch } from '../scripts/watch/core.mjs';
import { runPriceWatch } from '../scripts/watch/prices.mjs';
import { asyncSpawn } from '../scripts/engine/util.mjs';
import { audit, getMeta, setMeta, tx } from './db.mjs';
import { nextCronTime } from './cron.mjs';
import { watchAlertMessage } from './mail.mjs';

export { nextCronTime, parseCron } from './cron.mjs';

export const DEFAULT_WATCH_CRON = '0 6 * * 1';
export const MANUAL_GAP_MS = 3_600_000;
export const IGNORE_DAYS = 7;
export const KEEP_RUNS = 12;

/** Where the bundle finds its manifest by default: next to app.mjs (server/ when run from the source tree). */
export const DEFAULT_MANIFEST = fileURLToPath(new URL('./watch-manifest.json', import.meta.url));

// ---- storage -------------------------------------------------------------------------------------------------------

const parse = (s) => (s ? JSON.parse(s) : null);

/** Marks runs left `running` by a stopped process as aborted (called when the jobs start). */
export function abortStaleRuns(db, now = new Date()) {
  return db.prepare("UPDATE watch_runs SET status = 'aborted', finished_at = ?, error = 'the app stopped during the run' WHERE status = 'running'").run(now.toISOString()).changes;
}

/** Inserts a `running` row, or returns null when one is already running. */
export function startWatchRun(db, trigger, now = new Date()) {
  return tx(db, () => {
    if (db.prepare("SELECT id FROM watch_runs WHERE status = 'running'").get()) return null;
    return Number(db.prepare("INSERT INTO watch_runs (trigger, status, started_at) VALUES (?, 'running', ?)").run(trigger, now.toISOString()).lastInsertRowid);
  });
}

export function failWatchRun(db, runId, error, now = new Date()) {
  db.prepare("UPDATE watch_runs SET status = 'failed', finished_at = ?, error = ? WHERE id = ?").run(now.toISOString(), String(error).slice(0, 500), runId);
}

const factData = (it) => ({
  topic: it.topic,
  key: it.key,
  label: it.label,
  value: it.value,
  quote: it.quote,
  sourceName: it.sourceName,
  sourceUrl: it.sourceUrl,
  pages: it.pages ?? [],
  due: it.due ?? [],
  ...(it.validUntil ? { validUntil: it.validUntil } : {}),
  ...(it.excerpt !== undefined ? { excerpt: it.excerpt, overlap: it.overlap } : {}),
  ...(it.reason ? { reason: it.reason, httpStatus: it.httpStatus } : {}),
  ...(it.noPdfReader ? { noPdfReader: true } : {}),
  ...(it.manual ? { manual: true } : {}),
});

const priceData = (p) => ({
  campus: p.campus,
  label: p.label,
  pricesUrl: p.pricesUrl,
  pricesChecked: p.pricesChecked,
  validUntil: p.validUntil,
  daysLeft: p.daysLeft,
  expired: p.expired,
  answers: p.answers,
  pages: p.pages ?? [],
});

const priceListData = (it) => ({
  campus: it.campus,
  label: it.label,
  priceYear: it.priceYear,
  currency: it.currency,
  pricesUrl: it.pricesUrl,
  pricesChecked: it.pricesChecked,
  pages: it.pages ?? [],
  amountsChecked: it.amountsChecked,
  sources: it.sources ?? [],
  ...(it.missing ? { missing: it.missing } : {}),
  ...(it.newYear ? { newYear: it.newYear } : {}),
  ...(it.changes ? { changes: it.changes } : {}),
  ...(it.reason ? { reason: it.reason } : {}),
});

/** The stored fingerprints of the price-list sources: `{ [url]: { hash, amounts } }`. */
export function loadFingerprints(db) {
  return Object.fromEntries(db.prepare('SELECT url, hash, amounts_json FROM price_fingerprints').all().map((r) => [r.url, { hash: r.hash, amounts: parse(r.amounts_json) }]));
}

function saveFingerprints(db, fingerprints, at) {
  const put = db.prepare('INSERT INTO price_fingerprints (url, hash, amounts_json, at) VALUES (?, ?, ?, ?) ON CONFLICT(url) DO UPDATE SET hash = excluded.hash, amounts_json = excluded.amounts_json, at = excluded.at');
  for (const [url, fp] of Object.entries(fingerprints ?? {})) put.run(url, fp.hash, JSON.stringify(fp.amounts ?? []), fp.at ?? at);
}

/**
 * Stores a finished result: the run's counts, one watch_items row per fact that is not ok, per due price list and per
 * price list that is not ok (`result.priceLists`, kind 'pricelist'), and the price-list fingerprints. An item the panel
 * ignored "for this week" stays ignored in a run that starts before the ignore ends.
 */
export function finishWatchRun(db, runId, result, now = new Date()) {
  return tx(db, () => {
    const at = now.toISOString();
    const ignored = new Map(
      db
        .prepare("SELECT item_id, handled_until FROM watch_items WHERE handled = 'ignored' AND handled_until > ? AND run_id <> ?")
        .all(result.startedAt, runId)
        .map((r) => [r.item_id, r.handled_until]),
    );
    const add = db.prepare('INSERT INTO watch_items (run_id, item_id, kind, status, data_json, handled, handled_until, handled_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
    const put = (itemId, kind, status, data) => {
      const until = ignored.get(itemId);
      add.run(runId, itemId, kind, status, JSON.stringify(data), until ? 'ignored' : null, until ?? null, until ? at : null);
    };
    for (const it of result.items) if (it.status !== 'ok') put(it.id, 'fact', it.status, factData(it));
    for (const p of result.prices) put(p.id, 'price', 'price', priceData(p));
    for (const it of result.priceLists?.items ?? []) if (it.status !== 'ok') put(it.id, 'pricelist', it.status, priceListData(it));
    if (result.priceLists) saveFingerprints(db, result.priceLists.fingerprints, at);
    db.prepare("UPDATE watch_runs SET status = 'done', finished_at = ?, manifest_built_at = ?, pdf_reader = ?, counts_json = ? WHERE id = ?").run(
      at,
      result.manifestBuiltAt,
      result.pdfReader ? 1 : 0,
      JSON.stringify(result.priceLists ? { ...result.counts, priceLists: result.priceLists.counts } : result.counts),
      runId,
    );
    const old = db.prepare("SELECT id FROM watch_runs WHERE status <> 'running' ORDER BY id DESC LIMIT -1 OFFSET ?").all(KEEP_RUNS).map((r) => r.id);
    const delItems = db.prepare('DELETE FROM watch_items WHERE run_id = ?');
    const delRun = db.prepare('DELETE FROM watch_runs WHERE id = ?');
    for (const id of old) {
      delItems.run(id);
      delRun.run(id);
    }
  });
}

const runRow = (r) => (r ? { ...r, counts: parse(r.counts_json) } : null);

/** The newest finished run, or null. */
export function latestRun(db) {
  return runRow(db.prepare("SELECT * FROM watch_runs WHERE status = 'done' ORDER BY id DESC LIMIT 1").get());
}

/** The newest run of any status (to show a running or failed run). */
export function newestRun(db) {
  return runRow(db.prepare('SELECT * FROM watch_runs ORDER BY id DESC LIMIT 1').get());
}

/** Items of a run with their data parsed: `[{ id, runId, itemId, kind, status, handled, handledUntil, ...data }]`. */
export function runItems(db, runId) {
  return db
    .prepare('SELECT * FROM watch_items WHERE run_id = ? ORDER BY id')
    .all(runId)
    .map((r) => ({ ...parse(r.data_json), id: r.id, runId: r.run_id, itemId: r.item_id, kind: r.kind, status: r.status, handled: r.handled, handledUntil: r.handled_until }));
}

const previousRun = (db, runId) => db.prepare("SELECT id FROM watch_runs WHERE status = 'done' AND id < ? ORDER BY id DESC LIMIT 1").get(runId);

/** Item ids that were unreachable in the finished run before `runId`. */
export function previouslyUnreachable(db, runId) {
  const prev = previousRun(db, runId);
  if (!prev) return new Set();
  return new Set(db.prepare("SELECT item_id FROM watch_items WHERE run_id = ? AND status = 'unreachable'").all(prev.id).map((r) => r.item_id));
}

/**
 * Source URLs that are unreachable in run `runId` but were read in the finished run before it (no item of theirs
 * was unreachable or checked by hand there). Empty when there is no earlier run: nothing is known to be new.
 */
export function newlyUnreachableSources(db, runId) {
  const prev = previousRun(db, runId);
  if (!prev) return new Set();
  const notRead = new Set(
    runItems(db, prev.id)
      .filter((i) => i.kind === 'fact' && (i.status === 'unreachable' || i.manual))
      .map((i) => i.sourceUrl),
  );
  return new Set(
    runItems(db, runId)
      .filter((i) => i.status === 'unreachable' && !i.noPdfReader && !notRead.has(i.sourceUrl))
      .map((i) => i.sourceUrl),
  );
}

/**
 * What the alert e-mail counts for a run: changed facts, facts of a source that became unreachable since the
 * previous run (a source that stays down was already reported; a PDF on a machine without pdftotext is not a source
 * problem), due facts, due price lists, price lists with amounts not in the school's text (`pricesMissing`) and price
 * lists with a newer year (`newYear`). Items checked by hand ("elle kontrol"), unreadable lists, lists whose page only
 * changed and items marked in the panel are left out.
 */
export function alertCounts(db, runId) {
  const items = runItems(db, runId).filter((i) => !i.handled && !(i.manual && i.status === 'manual'));
  const fresh = newlyUnreachableSources(db, runId);
  return {
    changed: items.filter((i) => i.status === 'changed').length,
    unreachable: items.filter((i) => i.status === 'unreachable' && fresh.has(i.sourceUrl)).length,
    due: items.filter((i) => i.status === 'due').length,
    prices: items.filter((i) => i.status === 'price').length,
    pricesMissing: items.filter((i) => i.kind === 'pricelist' && i.status === 'prices-missing').length,
    newYear: items.filter((i) => i.kind === 'pricelist' && i.status === 'new-year').length,
  };
}

export const needsMail = (c) => c.changed + c.unreachable + c.due + c.prices + (c.pricesMissing ?? 0) + (c.newYear ?? 0) > 0;

/** Panel actions: `fixed` hides the item in this run; `ignored` hides it until IGNORE_DAYS from now. */
export function markItem(db, rowId, action, now = new Date()) {
  if (!['fixed', 'ignored'].includes(action)) throw new Error(`unknown action ${action}`);
  const until = action === 'ignored' ? new Date(now.getTime() + IGNORE_DAYS * 86_400_000).toISOString() : null;
  const r = db.prepare('UPDATE watch_items SET handled = ?, handled_until = ?, handled_at = ? WHERE id = ?').run(action, until, now.toISOString(), rowId);
  return r.changes > 0;
}

/**
 * The panel's "check now": queues a run unless one is running or queued, or the last run (or request) started
 * less than an hour ago. Returns `{ ok: true }` or `{ ok: false, reason: 'running'|'queued'|'recent', retryAt? }`.
 */
export function requestRun(db, now = new Date()) {
  if (db.prepare("SELECT id FROM watch_runs WHERE status = 'running'").get()) return { ok: false, reason: 'running' };
  if (getMeta(db, 'watch_requested_at')) return { ok: false, reason: 'queued' };
  const last = [db.prepare('SELECT MAX(started_at) AS t FROM watch_runs').get().t, getMeta(db, 'watch_manual_at')].filter(Boolean).sort().pop();
  if (last && now.getTime() - Date.parse(last) < MANUAL_GAP_MS) return { ok: false, reason: 'recent', retryAt: new Date(Date.parse(last) + MANUAL_GAP_MS).toISOString() };
  setMeta(db, 'watch_requested_at', now.toISOString());
  setMeta(db, 'watch_manual_at', now.toISOString());
  audit(db, 'watch_requested', null, now);
  return { ok: true };
}

// ---- the job -------------------------------------------------------------------------------------------------------

/** Reads the manifest file; throws a reason a person can act on. */
export function loadManifest(file) {
  if (!existsSync(file)) throw new Error(`watch manifest not found: ${file} (server/build.mjs writes it next to app.mjs)`);
  const m = JSON.parse(readFileSync(file, 'utf8'));
  if (!Array.isArray(m.facts)) throw new Error(`watch manifest has no facts list: ${file}`);
  return m;
}

/**
 * Runs one check now and stores it; sends the alert e-mail when needed. Returns `{ runId, counts, alert, mailed }`,
 * or `{ skipped: 'running' }` when another run holds the lock. Never called from a request handler.
 */
export async function runWatchJob(ctx, trigger) {
  const { db, config } = ctx;
  const now = () => (ctx.now ? ctx.now() : new Date());
  const runId = startWatchRun(db, trigger, now());
  if (runId === null) return { skipped: 'running' };
  ctx.log?.({ evt: 'watch_started', runId, trigger });
  let result;
  try {
    const manifest = ctx.loadManifest ? ctx.loadManifest() : loadManifest(config.watch.manifestFile || DEFAULT_MANIFEST);
    result = await runWatch(manifest, {
      fetch: ctx.watchFetch ?? ctx.fetch ?? globalThis.fetch,
      // Never the sync default here: pdftotext must not block the process that also takes leads.
      spawn: ctx.spawn ?? asyncSpawn,
      ...(ctx.sleep ? { sleep: ctx.sleep } : {}),
      now,
      delayMs: config.watch.delayMs,
      concurrency: config.watch.concurrency,
    });
    // The price lists of the same release; a failure here keeps the figure result and is logged.
    if ((manifest.priceSheets ?? []).some((p) => Array.isArray(p.amounts))) {
      try {
        result.priceLists = await runPriceWatch(manifest, {
          fetch: ctx.watchFetch ?? ctx.fetch ?? globalThis.fetch,
          spawn: ctx.spawn ?? asyncSpawn,
          ...(ctx.sleep ? { sleep: ctx.sleep } : {}),
          now,
          pdfReader: result.pdfReader,
          previous: loadFingerprints(db),
          delayMs: config.watch.delayMs,
          concurrency: config.watch.concurrency,
        });
      } catch (err) {
        ctx.log?.({ evt: 'watch_prices_failed', runId, error: String(err?.message ?? err).slice(0, 300) });
      }
    }
    finishWatchRun(db, runId, result, now());
  } catch (err) {
    failWatchRun(db, runId, err?.message ?? err, now());
    ctx.log?.({ evt: 'watch_failed', runId, error: String(err?.message ?? err).slice(0, 300) });
    return { runId, error: String(err?.message ?? err) };
  }
  const alert = alertCounts(db, runId);
  ctx.log?.({ evt: 'watch_done', runId, counts: result.counts, priceLists: result.priceLists?.counts, alert });
  let mailed = false;
  const to = (config.mail.alertTo.length ? config.mail.alertTo : config.mail.officeTo).join(', ');
  if (needsMail(alert) && ctx.sendMail && to) {
    try {
      await ctx.sendMail(watchAlertMessage({ counts: alert, publicUrl: config.publicUrl, to }));
      db.prepare('UPDATE watch_runs SET mailed_at = ? WHERE id = ?').run(now().toISOString(), runId);
      mailed = true;
    } catch (err) {
      ctx.log?.({ evt: 'watch_mail_failed', runId, error: String(err?.message ?? err).slice(0, 160) });
    }
  }
  return { runId, counts: result.counts, alert, mailed };
}

/**
 * Called by the job timer: starts a run in the background when the schedule slot passed or the panel queued one.
 * Returns `{ started: trigger }` or `{ started: null, reason }`. The run's promise is kept in `state.running`.
 */
export function watchTick(ctx, state) {
  const { db, config } = ctx;
  if (!config.watch.enabled) return { started: null, reason: 'disabled' };
  const now = ctx.now ? ctx.now() : new Date();
  if (!getMeta(db, 'watch_next_at')) setMeta(db, 'watch_next_at', nextCronTime(config.watch.cron, now, config.jobs.timeZone).toISOString());
  if (state.running) return { started: null, reason: 'running' };
  const requested = getMeta(db, 'watch_requested_at');
  let scheduled = now.getTime() >= Date.parse(getMeta(db, 'watch_next_at'));
  // Ayarlar > "Rakam bekçisinin haftalık turunu duraklat": a due scheduled run is skipped (a manual request still runs).
  if (scheduled && getMeta(db, 'watch_paused') === '1') {
    setMeta(db, 'watch_next_at', nextCronTime(config.watch.cron, now, config.jobs.timeZone).toISOString());
    scheduled = false;
    if (!requested) return { started: null, reason: 'paused' };
  }
  if (!requested && !scheduled) return { started: null, reason: 'not-now' };
  const trigger = scheduled ? 'schedule' : 'manual';
  if (scheduled) setMeta(db, 'watch_next_at', nextCronTime(config.watch.cron, now, config.jobs.timeZone).toISOString());
  if (requested) db.prepare('DELETE FROM meta WHERE key = ?').run('watch_requested_at');
  state.running = runWatchJob(ctx, trigger)
    .catch((err) => ctx.log?.({ evt: 'job_error', job: 'watch', error: String(err?.message ?? err).slice(0, 300) }))
    .finally(() => {
      state.running = null;
    });
  return { started: trigger };
}

// Scheduled jobs inside the app process: outbox, retention, the "no lead" alert, nightly backup,
// session cleanup and the weekly figure watcher (server/watch.mjs; its run goes on in the background).
// One timer; each job keeps its own last-run marker in the meta table, so a
// restart neither skips nor repeats a daily job.
import { existsSync, readFileSync } from 'node:fs';
import { audit, getMeta, lastLeadAt, setMeta, tx } from './db.mjs';
import { backupDatabase } from './backup.mjs';
import { outboxFailedMessage, silenceAlertMessage } from './mail.mjs';
import { runOutbox } from './outbox.mjs';
import { abortStaleRuns, watchTick } from './watch.mjs';

/** Local calendar parts in a time zone. */
export function localParts(date, timeZone) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23', weekday: 'short' })
      .formatToParts(date)
      .map((p) => [p.type, p.value]),
  );
  return { day: `${parts.year}-${parts.month}-${parts.day}`, hour: Number(parts.hour), weekday: parts.weekday };
}

const isWeekday = (weekday) => !['Sat', 'Sun'].includes(weekday);

/**
 * Working days (Mon to Fri, public holidays not counted) that passed completely between the local day of
 * `since` and the local day of `now`, both days excluded. Last lead on Friday, checked on Thursday: 3.
 */
export function workingDaysBetween(since, now, timeZone) {
  const start = localParts(since, timeZone).day;
  const end = localParts(now, timeZone).day;
  let n = 0;
  // Walk by UTC noon so DST never skips or repeats a calendar day.
  const d = new Date(`${start}T12:00:00Z`);
  for (;;) {
    d.setUTCDate(d.getUTCDate() + 1);
    const day = d.toISOString().slice(0, 10);
    if (day >= end) break;
    if (isWeekday(d.toUTCString().slice(0, 3))) n++;
  }
  return n;
}

/**
 * Retention (KVKK): a lead is deleted RETENTION_DAYS after it was forwarded (or after it arrived, if
 * forwarding never completed). A lead marked "customer" is anonymised instead: name, phone and free
 * data go, the counts stay.
 */
export function runRetention(db, { days, now = new Date() }) {
  const cutoff = new Date(now.getTime() - days * 86_400_000).toISOString();
  return tx(db, () => {
    const due = db
      .prepare('SELECT lead_id, status FROM leads WHERE anonymised_at IS NULL AND COALESCE(forwarded_at, received_at) < ?')
      .all(cutoff);
    let deleted = 0;
    let anonymised = 0;
    const delOut = db.prepare('DELETE FROM outbox WHERE lead_id = ?');
    const del = db.prepare('DELETE FROM leads WHERE lead_id = ?');
    const anon = db.prepare(
      `UPDATE leads SET name = NULL, phone = NULL, calc_json = NULL, attribution_json = NULL, page_title = NULL,
        preferred_day = NULL, anonymised_at = ? WHERE lead_id = ?`,
    );
    for (const row of due) {
      delOut.run(row.lead_id);
      if (row.status === 'customer') {
        anon.run(now.toISOString(), row.lead_id);
        anonymised++;
      } else {
        del.run(row.lead_id);
        deleted++;
      }
    }
    if (deleted || anonymised) audit(db, 'retention', JSON.stringify({ deleted, anonymised, days }), now);
    return { deleted, anonymised };
  });
}

/** Sends the silence alert at most once per local day, on working days, after DAILY_JOB_HOUR. */
export async function runSilenceCheck(ctx) {
  const { db, config } = ctx;
  const now = ctx.now ? ctx.now() : new Date();
  const tz = config.jobs.timeZone;
  const local = localParts(now, tz);
  if (!isWeekday(local.weekday) || local.hour < config.jobs.dailyHour) return { sent: false, reason: 'not-now' };
  if (getMeta(db, 'silence_alert_day') === local.day) return { sent: false, reason: 'already-today' };
  const last = lastLeadAt(db) ?? getMeta(db, 'first_start');
  if (!last) return { sent: false, reason: 'no-reference' };
  const days = workingDaysBetween(new Date(last), now, tz);
  if (days < config.jobs.silenceWorkingDays) return { sent: false, reason: 'ok', days };
  const to = (config.mail.alertTo.length ? config.mail.alertTo : config.mail.officeTo).join(', ');
  if (!ctx.sendMail || !to) return { sent: false, reason: 'no-mail', days };
  await ctx.sendMail(silenceAlertMessage({ lastLeadAt: lastLeadAt(db), workingDays: days, publicUrl: config.publicUrl, to }));
  setMeta(db, 'silence_alert_day', local.day);
  ctx.log?.({ evt: 'silence_alert_sent', days });
  return { sent: true, days };
}

/** One e-mail when outbox rows newly reached `failed`. */
async function alertFailed(ctx) {
  const { db, config } = ctx;
  const failed = db.prepare("SELECT COUNT(*) AS n FROM outbox WHERE status = 'failed'").get().n;
  const known = Number(getMeta(db, 'failed_alerted') ?? 0);
  if (failed <= known) {
    if (failed < known) setMeta(db, 'failed_alerted', String(failed));
    return;
  }
  const to = (config.mail.alertTo.length ? config.mail.alertTo : config.mail.officeTo).join(', ');
  if (ctx.sendMail && to) {
    try {
      await ctx.sendMail(outboxFailedMessage({ count: failed, publicUrl: config.publicUrl, to }));
    } catch (err) {
      ctx.log?.({ evt: 'alert_failed', error: String(err?.message ?? err).slice(0, 160) });
      return;
    }
  }
  setMeta(db, 'failed_alerted', String(failed));
}

export async function runBackupIfDue(ctx) {
  const { db, config } = ctx;
  const now = ctx.now ? ctx.now() : new Date();
  const file = config.jobs.backupPublicKeyFile;
  if (!file) return { done: false, reason: 'disabled' };
  const local = localParts(now, config.jobs.timeZone);
  if (local.hour < config.jobs.backupHour || getMeta(db, 'backup_day') === local.day) return { done: false, reason: 'not-now' };
  if (!existsSync(file)) {
    ctx.log?.({ evt: 'backup_error', error: `public key not found: ${file}` });
    return { done: false, reason: 'no-key' };
  }
  const out = await backupDatabase(db, { dir: config.jobs.backupDir, publicKeyPem: readFileSync(file, 'utf8'), keep: config.jobs.backupKeep, now });
  setMeta(db, 'backup_day', local.day);
  setMeta(db, 'backup_last', now.toISOString());
  ctx.log?.({ evt: 'backup_done', file: out });
  return { done: true, file: out };
}

export function cleanSessions(db, now = new Date()) {
  return db.prepare('DELETE FROM sessions WHERE expires_at < ?').run(now.toISOString()).changes;
}

/** Starts the job timer. Returns a stop function. */
export function startJobs(ctx) {
  const { db, config } = ctx;
  if (!getMeta(db, 'first_start')) setMeta(db, 'first_start', new Date().toISOString());
  abortStaleRuns(db);
  const watchState = ctx.watchState ?? { running: null };
  let running = false;
  let lastHourly = 0;
  const tick = async () => {
    if (running) return;
    running = true;
    const step = async (name, fn) => {
      try {
        await fn();
      } catch (err) {
        ctx.log?.({ evt: 'job_error', job: name, error: String(err?.message ?? err).slice(0, 300) });
      }
    };
    await step('outbox', async () => {
      await runOutbox(ctx);
      await alertFailed(ctx);
    });
    if (Date.now() - lastHourly > 3_600_000) {
      lastHourly = Date.now();
      await step('retention', () => runRetention(db, { days: config.jobs.retentionDays }));
      await step('sessions', () => cleanSessions(db));
    }
    await step('silence', () => runSilenceCheck(ctx));
    await step('backup', () => runBackupIfDue(ctx));
    await step('watch', () => watchTick(ctx, watchState));
    running = false;
  };
  const timer = setInterval(tick, config.forward.intervalSec * 1000);
  timer.unref?.();
  setTimeout(tick, 1000).unref?.();
  return () => clearInterval(timer);
}

// Outbox: forwards stored leads to the configured targets (office e-mail, Make, CRM) with retries.
// The lead is already safe in SQLite when this runs, so a failing target only delays forwarding.
import { toCrmBody, toMakeBody } from '../worker/lead.ts';
import { getLead, rowToLead, tx } from './db.mjs';
import { newLeadMessage } from './mail.mjs';

/** Delay before attempt n+1 (minutes). The last value repeats. 12 attempts span about 2.5 days. */
export const BACKOFF_MINUTES = [1, 2, 5, 15, 30, 60, 120, 240, 480, 720, 1440];

export function nextDelayMs(attempts) {
  return BACKOFF_MINUTES[Math.min(attempts - 1, BACKOFF_MINUTES.length - 1)] * 60_000;
}

async function postJson(fetchImpl, url, headers, body) {
  const res = await fetchImpl(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(10_000),
  });
  await res.arrayBuffer().catch(() => undefined);
  if (res.status < 200 || res.status >= 300) throw new Error(`HTTP ${res.status}`);
}

/** Sends one outbox row. Throws on failure. */
async function sendOne(target, row, ctx) {
  const { config } = ctx;
  if (target === 'email') {
    if (!ctx.sendMail) throw new Error('mail transport is not configured');
    await ctx.sendMail(newLeadMessage(row, { publicUrl: config.publicUrl, to: config.mail.officeTo.join(', ') }));
    return;
  }
  const lead = rowToLead(row);
  if (target === 'make') {
    await postJson(ctx.fetch, config.forward.makeHookUrl, {}, toMakeBody(lead));
    return;
  }
  if (target === 'crm') {
    await postJson(
      ctx.fetch,
      config.forward.crmUrl,
      { Authorization: `Bearer ${config.forward.crmSecret}`, 'x-make-scenario': `campusglobal-site-${lead.form}`, 'Idempotency-Key': lead.leadId },
      toCrmBody(lead, { CRM_FORM_SITE: config.forward.crmFormSite || undefined, CRM_SOURCE: config.forward.crmSource || undefined }),
    );
    return;
  }
  throw new Error(`unknown target ${target}`);
}

/**
 * Processes every due outbox row once. Returns counts. `ctx`: { db, config, sendMail, fetch, now, log }.
 * A row is claimed by moving its next_attempt_at forward first, so an overlapping run cannot send it twice.
 */
export async function runOutbox(ctx) {
  const { db, config } = ctx;
  const now = ctx.now ? ctx.now() : new Date();
  const due = db
    .prepare("SELECT * FROM outbox WHERE status = 'pending' AND next_attempt_at <= ? ORDER BY id LIMIT 50")
    .all(now.toISOString());
  const result = { sent: 0, retried: 0, failed: 0 };
  for (const job of due) {
    const claimUntil = new Date(now.getTime() + 5 * 60_000).toISOString();
    const claimed = db
      .prepare("UPDATE outbox SET next_attempt_at = ? WHERE id = ? AND status = 'pending' AND next_attempt_at = ?")
      .run(claimUntil, job.id, job.next_attempt_at);
    if (claimed.changes === 0) continue;
    const row = getLead(db, job.lead_id);
    if (!row || row.anonymised_at) {
      db.prepare("UPDATE outbox SET status = 'done', done_at = ?, last_error = 'lead gone' WHERE id = ?").run(now.toISOString(), job.id);
      continue;
    }
    const attempts = job.attempts + 1;
    try {
      await sendOne(job.target, row, ctx);
      tx(db, () => {
        db.prepare("UPDATE outbox SET status = 'done', attempts = ?, done_at = ?, last_error = NULL WHERE id = ?").run(attempts, now.toISOString(), job.id);
        const open = db.prepare("SELECT COUNT(*) AS n FROM outbox WHERE lead_id = ? AND status != 'done'").get(job.lead_id).n;
        if (open === 0) db.prepare('UPDATE leads SET forwarded_at = ? WHERE lead_id = ? AND forwarded_at IS NULL').run(now.toISOString(), job.lead_id);
      });
      result.sent++;
      ctx.log?.({ evt: 'outbox_sent', target: job.target, leadId: job.lead_id, attempts });
    } catch (err) {
      const message = err instanceof Error ? err.message.slice(0, 300) : String(err);
      if (attempts >= config.forward.maxAttempts) {
        db.prepare("UPDATE outbox SET status = 'failed', attempts = ?, last_error = ? WHERE id = ?").run(attempts, message, job.id);
        result.failed++;
        ctx.log?.({ evt: 'outbox_failed', target: job.target, leadId: job.lead_id, attempts, error: message });
      } else {
        const next = new Date(now.getTime() + nextDelayMs(attempts)).toISOString();
        db.prepare('UPDATE outbox SET attempts = ?, next_attempt_at = ?, last_error = ? WHERE id = ?').run(attempts, next, message, job.id);
        result.retried++;
        ctx.log?.({ evt: 'outbox_retry', target: job.target, leadId: job.lead_id, attempts, error: message });
      }
    }
  }
  return result;
}

/** Panel action: puts failed rows back in the queue. */
export function retryFailed(db, now = new Date()) {
  return db.prepare("UPDATE outbox SET status = 'pending', attempts = 0, next_attempt_at = ? WHERE status = 'failed'").run(now.toISOString()).changes;
}

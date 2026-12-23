// The request handler of the self-hosted server, in fetch style (Request in, Response out) so tests
// call it directly. Routes: POST /api/lead (worker/lead.ts), GET /api/health, /yonetim/* (panel).
// Static files are NOT served here: Caddy (or nginx/Apache) serves the built site, so a crashed or
// restarting app never takes the site down.
import { KVKK_TEXT_VERSION } from '../src/lib/lead/config.ts';
import { handleLead } from '../worker/lead.ts';
import { createLoginThrottle } from './auth.mjs';
import { forwardTargets } from './config.mjs';
import { createSqliteCapiReceiptStore } from './capi-receipt.mjs';
import { insertLead } from './db.mjs';
import { createRateLimiter } from './net.mjs';
import { handlePanel, healthFacts, PANEL_PREFIX } from './panel.mjs';

const JSON_HEADERS = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' };

function jsonResponse(status, body) {
  return new Response(JSON.stringify(body), { status, headers: JSON_HEADERS });
}

/**
 * @param {{ db: import('node:sqlite').DatabaseSync, config: ReturnType<import('./config.mjs').loadConfig>,
 *   fetch?: typeof fetch, now?: () => Date, kick?: () => void, log?: (o: object) => void }} ctx
 * @returns {(request: Request, info?: { ip?: string | null }) => Promise<Response>}
 */
export function createApp(ctx) {
  const { db, config } = ctx;
  const targets = forwardTargets(config);
  const rateLimiter = config.lead.rateLimit > 0 ? createRateLimiter({ limit: config.lead.rateLimit, windowSec: config.lead.rateWindowSec }) : undefined;
  const throttle = createLoginThrottle({ maxFailures: config.panel.maxLoginFailures, lockMinutes: config.panel.lockMinutes });
  const env = {
    ASSETS: { fetch: async () => new Response('Not found', { status: 404 }) },
    LEAD_MODE: config.lead.mode,
    DEPLOY_ENV: config.deployEnv,
    CRM_URL: config.forward.crmUrl || undefined,
    CRM_SECRET: config.forward.crmSecret || undefined,
    CRM_FORM_SITE: config.forward.crmFormSite || undefined,
    CRM_SOURCE: config.forward.crmSource || undefined,
    MAKE_HOOK_URL: config.forward.makeHookUrl || undefined,
    TURNSTILE_SECRET: config.lead.turnstileSecret || undefined,
    RATE_LIMITER: rateLimiter,
    META_PIXEL_ID: config.meta.pixelId || undefined,
    META_CAPI_TOKEN: config.meta.capiToken || undefined,
    META_TEST_EVENT_CODE: config.meta.testEventCode || undefined,
  };
  const capiReceipt = createSqliteCapiReceiptStore(db);

  const store = async (lead) => {
    const result = insertLead(db, lead, { targets, siteKvkkVersion: KVKK_TEXT_VERSION, now: ctx.now?.() ?? new Date() });
    ctx.log?.({ evt: 'lead_stored', leadId: lead.leadId, form: lead.form, duplicate: result.duplicate, targets });
    if (!result.duplicate) ctx.kick?.();
    return result;
  };

  return async function app(request, info = {}) {
    const url = new URL(request.url);
    const path = url.pathname;
    if (path === '/api/lead' || path === '/api/lead/') {
      return handleLead(request, env, {
        ...(ctx.fetch ? { fetch: ctx.fetch } : {}),
        ...(ctx.now ? { now: ctx.now } : {}),
        store,
        capiReceipt,
        clientIp: () => info.ip ?? null,
      });
    }
    if (path === '/api/health' || path === '/api/health/') {
      try {
        const facts = healthFacts(db, config);
        const lowDisk = facts.diskFree !== null && facts.diskFree < config.jobs.minFreeDiskMb * 1e6;
        const ok = !lowDisk;
        return jsonResponse(ok ? 200 : 503, {
          ok,
          db: 'ok',
          leadMode: config.lead.mode,
          outbox: { pending: facts.outbox.pending, failed: facts.outbox.failed },
          diskFreeMb: facts.diskFree === null ? null : Math.round(facts.diskFree / 1e6),
        });
      } catch (err) {
        return jsonResponse(503, { ok: false, db: 'error', error: String(err?.message ?? err).slice(0, 120) });
      }
    }
    if (path === '/yonetim' || path.startsWith(PANEL_PREFIX)) {
      return handlePanel(request, { db, config, ip: info.ip ?? null, throttle, kick: ctx.kick, ...(ctx.now ? { now: ctx.now } : {}) });
    }
    if (path.startsWith('/api/')) return jsonResponse(404, { ok: false, error: 'not_found' });
    return new Response('Not found', { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' } });
  };
}

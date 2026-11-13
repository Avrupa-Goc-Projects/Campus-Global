// Self-hosted server (server/): lead mode `db`, the outbox, retention, the silence alert, the client IP
// rule and the rate limit. Everything runs against an in-memory SQLite database with injected time,
// fetch and mail transport; no network, no real e-mail.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import nodemailer from 'nodemailer';
import { handleLead, resolveMode, type Env } from '../worker/lead';
import { buildPayload } from '../src/lib/lead/payload';
import { createApp } from '../server/app.mjs';
import { loadConfig, forwardTargets, checkConfig } from '../server/config.mjs';
import { openDb, getLead, insertLead, listLeads, setStatus } from '../server/db.mjs';
import { runOutbox, nextDelayMs, retryFailed } from '../server/outbox.mjs';
import { runRetention, runSilenceCheck, workingDaysBetween } from '../server/jobs.mjs';
import { clientIp, ipMatches, createRateLimiter } from '../server/net.mjs';
import { maskPhone, createMailer } from '../server/mail.mjs';

const ORIGIN = 'https://campusglobal.test';
const T0 = new Date('2026-11-12T08:00:00.000Z');

type AnyRecord = Record<string, any>;

function config(extra: Record<string, string> = {}) {
  return loadConfig({
    DATA_DIR: '/tmp/cg-test-unused',
    DB_FILE: ':memory:',
    PUBLIC_URL: 'https://campusglobal.test',
    LEAD_MODE: 'db',
    DEPLOY_ENV: 'production',
    MAIL_TRANSPORT: 'smtp',
    SMTP_HOST: 'smtp.invalid',
    OFFICE_EMAIL: 'ofis@campusglobal.test',
    ...extra,
  });
}

const jsonLead = (over: AnyRecord = {}) => ({
  lead_id: 'client-lead-0001',
  form: 'lead',
  placement: 'home#ucretsiz-danismanlik',
  page: { path: '/', template: 'T01', title: 'Ana sayfa' },
  fields: { name: 'Ayşe Yılmaz', phone: '05321234567', program: 'dil', country: 'Malta', who: 'student' },
  consent: { kvkk_notice_accepted: true, kvkk_text_version: '2026-11-11', marketing: false },
  hp: '',
  ...over,
});

const post = (body: unknown, headers: Record<string, string> = {}) =>
  new Request(`${ORIGIN}/api/lead`, { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body) });

const formPost = (fields: Record<string, string>) =>
  new Request(`${ORIGIN}/api/lead`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams(fields).toString(),
  });

beforeEach(() => {
  vi.spyOn(console, 'log').mockImplementation(() => undefined);
  vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
});
afterEach(() => vi.restoreAllMocks());

describe('lead mode db in worker/lead.ts', () => {
  it('is accepted in production and outside it', () => {
    expect(resolveMode({ DEPLOY_ENV: 'production', LEAD_MODE: 'db' })).toBe('db');
    expect(resolveMode({ DEPLOY_ENV: 'preview', LEAD_MODE: 'db' })).toBe('db');
  });

  it('fails closed with 503 when no store is injected (a Worker has none)', async () => {
    const env: Env = { ASSETS: { fetch: async () => new Response('') }, LEAD_MODE: 'db', DEPLOY_ENV: 'production' };
    const res = await handleLead(post(jsonLead()), env, { now: () => T0 });
    expect(res.status).toBe(503);
    expect(await res.json()).toMatchObject({ ok: false, error: 'not_configured' });
  });

  it('answers 502 (client queues and retries) when the store throws', async () => {
    const env: Env = { ASSETS: { fetch: async () => new Response('') }, LEAD_MODE: 'db', DEPLOY_ENV: 'production' };
    const res = await handleLead(post(jsonLead()), env, {
      now: () => T0,
      store: async () => {
        throw new Error('disk full');
      },
    });
    expect(res.status).toBe(502);
    expect(res.headers.get('retry-after')).toBe('60');
  });

  it('uses the injected client IP for the rate limit key', async () => {
    const keys: string[] = [];
    const env: Env = {
      ASSETS: { fetch: async () => new Response('') },
      LEAD_MODE: 'sink',
      RATE_LIMITER: { limit: async ({ key }) => (keys.push(key), { success: true }) },
    };
    await handleLead(post(jsonLead(), { 'cf-connecting-ip': '9.9.9.9' }), env, { clientIp: () => '1.2.3.4' });
    expect(keys).toEqual(['1.2.3.4']);
  });
});

describe('server app: POST /api/lead in db mode', () => {
  it('stores a JSON lead with consent version and time, queues the office e-mail, answers 200', async () => {
    const db = openDb(':memory:');
    const kick = vi.fn();
    const app = createApp({ db, config: config(), now: () => T0, kick });
    const res = await app(post(jsonLead()), { ip: '1.2.3.4' });
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, leadId: 'client-lead-0001', duplicate: false });
    const row = getLead(db, 'client-lead-0001');
    expect(row).toMatchObject({ name: 'Ayşe Yılmaz', phone: '+905321234567', consent_version: '2026-11-11', consent_at: T0.toISOString(), site_kvkk_version: '2026-11-11', status: 'new', forwarded_at: null });
    const outbox = db.prepare('SELECT target, status FROM outbox').all();
    expect(outbox).toEqual([{ target: 'email', status: 'pending' }]);
    expect(kick).toHaveBeenCalledTimes(1);
  });

  it('is idempotent on lead_id (a client retry is a duplicate, nothing queued twice)', async () => {
    const db = openDb(':memory:');
    const app = createApp({ db, config: config(), now: () => T0 });
    await app(post(jsonLead()), { ip: '1.2.3.4' });
    const res = await app(post(jsonLead()), { ip: '1.2.3.4' });
    expect(await res.json()).toEqual({ ok: true, leadId: 'client-lead-0001', duplicate: true });
    expect(db.prepare('SELECT COUNT(*) AS n FROM outbox').get()!.n).toBe(1);
    expect(db.prepare('SELECT COUNT(*) AS n FROM leads').get()!.n).toBe(1);
  });

  it('stores a no-JS form post and answers 303 to the thank-you page', async () => {
    const db = openDb(':memory:');
    const app = createApp({ db, config: config(), now: () => T0 });
    const res = await app(formPost({ form: 'soru', name: 'Mehmet Kaya', phone: '0532 765 43 21', kvkk: '1', page_path: '/universite/', hp: '' }), { ip: '1.2.3.4' });
    expect(res.status).toBe(303);
    expect(res.headers.get('location')).toBe(`${ORIGIN}/tesekkurler/?f=soru`);
    const { rows } = listLeads(db, {});
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ form: 'soru', consent_version: 'form-post', site_kvkk_version: '2026-11-11', page_path: '/universite/' });
  });

  it('honeypot: answers like a success, stores nothing', async () => {
    const db = openDb(':memory:');
    const app = createApp({ db, config: config(), now: () => T0 });
    const res = await app(post(jsonLead({ hp: 'bot' })), { ip: '1.2.3.4' });
    expect(res.status).toBe(200);
    expect(db.prepare('SELECT COUNT(*) AS n FROM leads').get()!.n).toBe(0);
  });

  it('rate limit per client IP: the 6th lead in a minute from one IP gets 429, another IP passes', async () => {
    const db = openDb(':memory:');
    const app = createApp({ db, config: config({ LEAD_RATE_LIMIT: '5' }), now: () => T0 });
    for (let i = 0; i < 5; i++) {
      const r = await app(post(jsonLead({ lead_id: `rate-lead-000${i}` })), { ip: '5.5.5.5' });
      expect(r.status).toBe(200);
    }
    expect((await app(post(jsonLead({ lead_id: 'rate-lead-0009' })), { ip: '5.5.5.5' })).status).toBe(429);
    expect((await app(post(jsonLead({ lead_id: 'rate-lead-0010' })), { ip: '6.6.6.6' })).status).toBe(200);
  });

  it('Turnstile: with TURNSTILE_SECRET set, a missing token is refused and a valid one passes', async () => {
    const db = openDb(':memory:');
    const calls: string[] = [];
    const fetchImpl = vi.fn(async (url: string, init?: RequestInit) => {
      calls.push(String(url));
      expect(String(init?.body)).toContain('remoteip=7.7.7.7');
      return new Response(JSON.stringify({ success: true }));
    });
    const app = createApp({ db, config: config({ TURNSTILE_SECRET: 'secret' }), now: () => T0, fetch: fetchImpl as unknown as typeof fetch });
    expect((await app(post(jsonLead()), { ip: '7.7.7.7' })).status).toBe(400);
    const ok = await app(post(jsonLead({ lead_id: 'turnstile-0001', turnstile_token: 'tok' })), { ip: '7.7.7.7' });
    expect(ok.status).toBe(200);
    expect(calls).toEqual(['https://challenges.cloudflare.com/turnstile/v0/siteverify']);
  });

  it('GET /api/health answers 200 with the outbox backlog', async () => {
    const db = openDb(':memory:');
    const app = createApp({ db, config: config({ MIN_FREE_DISK_MB: '0' }), now: () => T0 });
    const res = await app(new Request(`${ORIGIN}/api/health`));
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ ok: true, db: 'ok', leadMode: 'db', outbox: { pending: 0, failed: 0 } });
  });

  it('other /api/ paths are 404 and static paths are not served by the app', async () => {
    const app = createApp({ db: openDb(':memory:'), config: config() });
    expect((await app(new Request(`${ORIGIN}/api/other`))).status).toBe(404);
    expect((await app(new Request(`${ORIGIN}/kvkk/`))).status).toBe(404);
  });
});

describe('forward targets and config', () => {
  it('e-mail only when SMTP and OFFICE_EMAIL are set; Make and CRM when configured', () => {
    expect(forwardTargets(config())).toEqual(['email']);
    expect(forwardTargets(config({ MAIL_TRANSPORT: 'none', OFFICE_EMAIL: '' }))).toEqual([]);
    expect(forwardTargets(config({ MAKE_HOOK_URL: 'https://hook.test/x', CRM_URL: 'https://crm.test', CRM_SECRET: 's' }))).toEqual(['email', 'make', 'crm']);
  });

  it('production refuses sink and unknown modes', () => {
    expect(checkConfig(config({ LEAD_MODE: 'sink' })).errors[0]).toMatch(/LEAD_MODE/);
    expect(checkConfig(config({ LEAD_MODE: 'db' })).errors).toEqual([]);
  });

  it('a lead without targets counts as forwarded at receipt (the panel is the delivery)', async () => {
    const db = openDb(':memory:');
    const app = createApp({ db, config: config({ MAIL_TRANSPORT: 'none', OFFICE_EMAIL: '' }), now: () => T0 });
    await app(post(jsonLead()), { ip: '1.1.1.1' });
    expect(getLead(db, 'client-lead-0001').forwarded_at).toBe(T0.toISOString());
  });
});

describe('outbox', () => {
  const storeOne = (db: any, targets: string[], id = 'outbox-lead-01') =>
    insertLead(
      db,
      {
        leadId: id,
        receivedAt: T0.toISOString(),
        clientCreatedAt: null,
        site: 'campusglobal.com.tr',
        form: 'calc',
        placement: 'x#y',
        pagePath: '/araclar/',
        pageTemplate: null,
        pageTitle: null,
        name: 'Ali Veli',
        phone: '+905321112233',
        program: 'universite',
        country: 'Almanya',
        who: 'parent',
        office: null,
        preferredDay: null,
        calc: { budget: 1000 },
        consent: { kvkkVersion: '2026-11-11', acceptedAt: T0.toISOString(), marketing: false },
        attribution: null,
        turnstileToken: null,
      },
      { targets, now: T0 },
    );

  it('sends the office e-mail with the masked phone and the panel link, never the full phone', async () => {
    const db = openDb(':memory:');
    storeOne(db, ['email']);
    const transport = nodemailer.createTransport({ streamTransport: true, buffer: true });
    const sent: string[] = [];
    const sendMail = async (msg: AnyRecord) => {
      const info = await createMailer(config().mail, transport)!(msg);
      sent.push(info.message.toString());
      return info;
    };
    const r = await runOutbox({ db, config: config(), sendMail, now: () => T0 });
    expect(r).toEqual({ sent: 1, retried: 0, failed: 0 });
    const raw = sent[0];
    const decoded = raw.replace(/=\r?\n/g, '').replace(/=([0-9A-F]{2})/g, '%$1');
    const text = decodeURIComponent(decoded.replace(/%(?![0-9A-F]{2})/g, '%25'));
    expect(text).toContain('+90********33');
    expect(text).not.toContain('5321112233');
    expect(text).toContain('https://campusglobal.test/yonetim/basvurular/?q=outbox-lead-01');
    expect(getLead(db, 'outbox-lead-01').forwarded_at).toBe(T0.toISOString());
  });

  it('retries a failing target with backoff, then marks it failed; the lead stays stored', async () => {
    const db = openDb(':memory:');
    storeOne(db, ['make']);
    const cfg = config({ MAIL_TRANSPORT: 'none', MAKE_HOOK_URL: 'https://hook.test/x', OUTBOX_MAX_ATTEMPTS: '3' });
    const fetchImpl = vi.fn(async () => new Response('down', { status: 503 }));
    let now = T0;
    const ctx = { db, config: cfg, fetch: fetchImpl, now: () => now };
    expect(await runOutbox(ctx)).toEqual({ sent: 0, retried: 1, failed: 0 });
    // Not due yet: nothing happens.
    expect(await runOutbox(ctx)).toEqual({ sent: 0, retried: 0, failed: 0 });
    now = new Date(T0.getTime() + nextDelayMs(1));
    expect(await runOutbox(ctx)).toEqual({ sent: 0, retried: 1, failed: 0 });
    now = new Date(now.getTime() + nextDelayMs(2));
    expect(await runOutbox(ctx)).toEqual({ sent: 0, retried: 0, failed: 1 });
    expect(db.prepare('SELECT status, attempts, last_error FROM outbox').get()).toEqual({ status: 'failed', attempts: 3, last_error: 'HTTP 503' });
    expect(getLead(db, 'outbox-lead-01').forwarded_at).toBeNull();
    expect(retryFailed(db, now)).toBe(1);
    fetchImpl.mockImplementation(async () => new Response('{}', { status: 200 }));
    expect(await runOutbox(ctx)).toEqual({ sent: 1, retried: 0, failed: 0 });
  });

  it('posts the CRM body with the bearer secret and the idempotency key', async () => {
    const db = openDb(':memory:');
    storeOne(db, ['crm']);
    const cfg = config({ MAIL_TRANSPORT: 'none', CRM_URL: 'https://crm.test/api/webhooks/leads', CRM_SECRET: 'sek' });
    const fetchImpl = vi.fn(async (_url: string, _init?: RequestInit) => new Response('{}', { status: 200 }));
    await runOutbox({ db, config: cfg, fetch: fetchImpl, now: () => T0 });
    const [url, init] = fetchImpl.mock.calls[0];
    expect(url).toBe('https://crm.test/api/webhooks/leads');
    expect((init!.headers as AnyRecord).Authorization).toBe('Bearer sek');
    expect((init!.headers as AnyRecord)['Idempotency-Key']).toBe('outbox-lead-01');
    expect(JSON.parse(String(init!.body))).toMatchObject({ firstName: 'Ali', lastName: 'Veli', phone: '+905321112233', scenario: 'site-calc' });
  });
});

describe('retention', () => {
  it('deletes a lead 180 days after forwarding and anonymises a customer instead', async () => {
    const db = openDb(':memory:');
    const app = createApp({ db, config: config({ MAIL_TRANSPORT: 'none', OFFICE_EMAIL: '' }), now: () => T0 });
    await app(post(jsonLead({ lead_id: 'keep-me-000001' })), { ip: '1.1.1.1' });
    await app(post(jsonLead({ lead_id: 'customer-00001' })), { ip: '1.1.1.2' });
    setStatus(db, 'customer-00001', 'customer', T0);
    expect(runRetention(db, { days: 180, now: new Date(T0.getTime() + 179 * 86_400_000) })).toEqual({ deleted: 0, anonymised: 0 });
    expect(runRetention(db, { days: 180, now: new Date(T0.getTime() + 181 * 86_400_000) })).toEqual({ deleted: 1, anonymised: 1 });
    expect(getLead(db, 'keep-me-000001')).toBeNull();
    expect(getLead(db, 'customer-00001')).toMatchObject({ name: null, phone: null, status: 'customer', form: 'lead' });
  });
});

describe('silence alert', () => {
  it('counts whole working days between the last lead and today', () => {
    // Friday 2026-11-06 -> Thursday 2026-11-12: Mon, Tue, Wed.
    expect(workingDaysBetween(new Date('2026-11-06T10:00:00Z'), new Date('2026-11-12T08:00:00Z'), 'Europe/Istanbul')).toBe(3);
    expect(workingDaysBetween(new Date('2026-11-06T10:00:00Z'), new Date('2026-11-11T08:00:00Z'), 'Europe/Istanbul')).toBe(2);
  });

  it('sends one alert per day after 3 silent working days', async () => {
    const db = openDb(':memory:');
    const cfg = config({ MAIL_TRANSPORT: 'none' });
    const app = createApp({ db, config: cfg, now: () => new Date('2026-11-06T10:00:00Z') });
    await app(post(jsonLead()), { ip: '1.1.1.1' });
    const sendMail = vi.fn(async () => ({}));
    const at = (iso: string) => ({ db, config: cfg, sendMail, now: () => new Date(iso) });
    expect((await runSilenceCheck(at('2026-11-11T09:00:00Z'))).sent).toBe(false); // Wed 12:00 local, 2 days
    expect((await runSilenceCheck(at('2026-11-12T09:00:00Z'))).sent).toBe(true); // Thu 12:00 local, 3 days
    expect((await runSilenceCheck(at('2026-11-12T12:00:00Z'))).sent).toBe(false); // same day
    expect(sendMail).toHaveBeenCalledTimes(1);
    expect((sendMail.mock.calls[0] as AnyRecord[])[0].subject).toContain('3 iş günüdür');
  });
});

describe('client IP and rate limiter', () => {
  const opts = { trustedProxies: ['127.0.0.1', '172.16.0.0/12'], clientIpHeader: 'x-forwarded-for' };
  it('reads X-Forwarded-For only from a trusted proxy, right-most untrusted hop wins', () => {
    const h = (v: string) => new Headers({ 'x-forwarded-for': v });
    expect(clientIp('172.18.0.5', h('6.6.6.6, 203.0.113.9'), opts)).toBe('203.0.113.9');
    expect(clientIp('::ffff:127.0.0.1', h('203.0.113.9'), opts)).toBe('203.0.113.9');
    expect(clientIp('198.51.100.1', h('203.0.113.9'), opts)).toBe('198.51.100.1');
    expect(clientIp('127.0.0.1', new Headers(), opts)).toBe('127.0.0.1');
    expect(ipMatches('172.31.255.1', '172.16.0.0/12')).toBe(true);
    expect(ipMatches('172.32.0.1', '172.16.0.0/12')).toBe(false);
  });

  it('fixed window per key', async () => {
    let t = 0;
    const rl = createRateLimiter({ limit: 2, windowSec: 60, now: () => t });
    expect((await rl.limit({ key: 'a' })).success).toBe(true);
    expect((await rl.limit({ key: 'a' })).success).toBe(true);
    expect((await rl.limit({ key: 'a' })).success).toBe(false);
    t = 61_000;
    expect((await rl.limit({ key: 'a' })).success).toBe(true);
  });

  it('maskPhone matches the Worker rule', () => {
    expect(maskPhone('+905321234567')).toBe('+90********67');
  });
});

describe('Turnstile token in the browser payload', () => {
  it('is sent only when the widget produced one', () => {
    const base = { leadId: 'x-lead-00001', form: 'lead' as const, placement: 'p', page: { path: '/', title: 't' }, fields: { name: 'Ali Veli' }, attribution: {} as never };
    expect(buildPayload(base).turnstile_token).toBeUndefined();
    expect(buildPayload({ ...base, turnstileToken: '  ' }).turnstile_token).toBeUndefined();
    expect(buildPayload({ ...base, turnstileToken: 'tok-1' }).turnstile_token).toBe('tok-1');
  });
});

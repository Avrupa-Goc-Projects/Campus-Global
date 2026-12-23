// Unit tests of the /api/lead Worker (WP-14). The handler takes injected fetch/sleep/uuid, so retries are
// asserted without a network or real delays. The same behaviours are also checked against `wrangler dev`
// (see worker/README.md).
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import worker from '../worker/index';
import { handleLead, maskPhone, resolveMode, splitName, type Env } from '../worker/lead';

const ORIGIN = 'https://campusglobal.test';
const FIXED = new Date('2026-11-04T10:00:00.000Z');

const assets = { fetch: vi.fn(async (_request: Request) => new Response('asset', { status: 200 })) };
const baseEnv = (extra: Partial<Env> = {}): Env => ({ ASSETS: assets, LEAD_MODE: 'sink', DEPLOY_ENV: 'development', ...extra });

const validJson = () => ({
  lead_id: 'client-lead-0001',
  created_at: '2026-11-04T09:59:00.000Z',
  site: 'campusglobal.com.tr',
  form: 'lead',
  placement: 'home#ucretsiz-danismanlik',
  page: { path: '/', template: 'T01', title: 'Ana sayfa' },
  fields: { name: 'Ayşe Yılmaz', phone: '05321234567', program: 'dil', country: 'Malta', who: 'student' },
  consent: { kvkk_notice_accepted: true, kvkk_text_version: 'v1', accepted_at: '2026-11-04T09:59:00.000Z', marketing: false },
  attribution: { first: {}, last: { utm_source: 'google' }, influencer_ref: 'ayse' },
  hp: '',
});

const jsonReq = (body: unknown, headers: Record<string, string> = {}) =>
  new Request(`${ORIGIN}/api/lead`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });

const formReq = (fields: Record<string, string>, headers: Record<string, string> = {}) =>
  new Request(`${ORIGIN}/api/lead`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', ...headers },
    body: new URLSearchParams(fields).toString(),
  });

const validForm = () => ({
  form: 'lead',
  placement: 'home#ucretsiz-danismanlik',
  page_path: '/',
  template: 'T01',
  lead_id: '',
  who: 'student',
  name: 'Ayşe Yılmaz',
  phone: '0532 123 45 67',
  program: 'dil',
  country: 'Malta',
  kvkk: '1',
  hp: '',
});

const sleeps: number[] = [];
const sleep = async (ms: number) => {
  sleeps.push(ms);
};
const crmEnv = (extra: Partial<Env> = {}) =>
  baseEnv({ LEAD_MODE: 'crm', CRM_URL: 'https://crm.test/api/webhooks/leads', CRM_SECRET: 'test-secret', ...extra });
type FetchFn = (url: string, init?: RequestInit) => Promise<Response>;
const mk = (impl?: FetchFn) => vi.fn<FetchFn>(impl);
const reply = (status: number, body: unknown = {}) => new Response(JSON.stringify(body), { status });

beforeEach(() => {
  sleeps.length = 0;
  vi.spyOn(console, 'log').mockImplementation(() => undefined);
  vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
});
afterEach(() => vi.restoreAllMocks());

const deps = (fetchImpl?: typeof fetch) => ({ fetch: fetchImpl, sleep, now: () => FIXED, uuid: () => 'server-uuid-0001' });

describe('sink mode', () => {
  it('answers 200 {ok, leadId} for valid JSON and keeps the client lead_id', async () => {
    const res = await handleLead(jsonReq(validJson()), baseEnv(), deps());
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, leadId: 'client-lead-0001', duplicate: false });
  });

  it('logs the phone masked, never the name or the full number', async () => {
    await handleLead(jsonReq(validJson()), baseEnv(), deps());
    const logged = (console.log as unknown as { mock: { calls: unknown[][] } }).mock.calls.map((c) => String(c[0])).join('\n');
    expect(logged).toContain('lead_sink');
    expect(logged).toContain('+90********67');
    expect(logged).not.toContain('905321234567');
    expect(logged).not.toContain('Ayşe');
  });

  it('generates a lead_id when the client sent none or a malformed one', async () => {
    const body = { ...validJson(), lead_id: 'x y' };
    const res = await handleLead(jsonReq(body), baseEnv(), deps());
    expect((await res.json()).leadId).toBe('server-uuid-0001');
  });
});

describe('validation', () => {
  it('accepts the plan phone examples and rejects 1234', async () => {
    for (const phone of ['05321234567', '+90 532 123 45 67', '02129092034']) {
      const body = validJson();
      body.fields.phone = phone;
      expect((await handleLead(jsonReq(body), baseEnv(), deps())).status, phone).toBe(200);
    }
    const bad = validJson();
    bad.fields.phone = '1234';
    const res = await handleLead(jsonReq(bad), baseEnv(), deps());
    expect(res.status).toBe(400);
    expect((await res.json()).fields).toEqual(['phone']);
  });

  it('returns 400 for a missing KVKK consent', async () => {
    const body = validJson();
    body.consent.kvkk_notice_accepted = false;
    const res = await handleLead(jsonReq(body), baseEnv(), deps());
    expect(res.status).toBe(400);
    expect(await res.json()).toMatchObject({ ok: false, fields: ['kvkk'] });
  });

  it('requires a name of 2+ characters', async () => {
    const body = validJson();
    body.fields.name = 'A';
    const res = await handleLead(jsonReq(body), baseEnv(), deps());
    expect((await res.json()).fields).toEqual(['name']);
  });

  it('rejects bad JSON (400), wrong method (405), wrong media type (415), oversized body (413)', async () => {
    expect((await handleLead(jsonReq('{nope'), baseEnv(), deps())).status).toBe(400);
    expect((await handleLead(new Request(`${ORIGIN}/api/lead`), baseEnv(), deps())).status).toBe(405);
    const text = new Request(`${ORIGIN}/api/lead`, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: 'x' });
    expect((await handleLead(text, baseEnv(), deps())).status).toBe(415);
    const big = { ...validJson(), calc: { blob: 'x'.repeat(20 * 1024) } };
    expect((await handleLead(jsonReq(big), baseEnv(), deps())).status).toBe(413);
  });

  it('rejects a cross-site Origin with 403', async () => {
    const res = await handleLead(jsonReq(validJson(), { Origin: 'https://evil.test' }), baseEnv(), deps());
    expect(res.status).toBe(403);
    const same = await handleLead(jsonReq(validJson(), { Origin: ORIGIN }), baseEnv(), deps());
    expect(same.status).toBe(200);
  });

  it('keeps calc only for calc and eligibility forms', async () => {
    const fetchMock = mk(async () => reply(200, { ok: true, leadId: 'crm-1' }));
    const lead = { ...validJson(), calc: { total: 4200 } };
    await handleLead(jsonReq(lead), crmEnv(), deps(fetchMock as unknown as typeof fetch));
    const plain = JSON.parse((fetchMock.mock.calls[0][1] as RequestInit).body as string);
    expect(plain.notes).not.toContain('Hesaplama');

    fetchMock.mockClear();
    await handleLead(jsonReq({ ...lead, form: 'calc' }), crmEnv(), deps(fetchMock as unknown as typeof fetch));
    const withCalc = JSON.parse((fetchMock.mock.calls[0][1] as RequestInit).body as string);
    expect(withCalc.formSource).toBe('Hesaplama formu');
    expect(withCalc.notes).toContain('Hesaplama — total: 4200');
  });
});

describe('honeypot', () => {
  it('answers 200 for JSON and forwards nothing', async () => {
    const fetchMock = mk();
    const res = await handleLead(jsonReq({ ...validJson(), hp: 'http://spam' }), crmEnv(), deps(fetchMock as unknown as typeof fetch));
    expect(res.status).toBe(200);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('answers 303 for a form post and forwards nothing', async () => {
    const fetchMock = mk();
    const res = await handleLead(formReq({ ...validForm(), hp: 'bot' }), crmEnv(), deps(fetchMock as unknown as typeof fetch));
    expect(res.status).toBe(303);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe('form-encoded posts (no JS)', () => {
  it('303s to /tesekkurler/?f=<form>', async () => {
    const res = await handleLead(formReq(validForm()), baseEnv(), deps());
    expect(res.status).toBe(303);
    expect(res.headers.get('location')).toBe(`${ORIGIN}/tesekkurler/?f=lead`);
    const soru = await handleLead(formReq({ ...validForm(), form: 'soru' }), baseEnv(), deps());
    expect(soru.headers.get('location')).toBe(`${ORIGIN}/tesekkurler/?f=soru`);
  });

  it('falls back to f=lead for an unknown form value', async () => {
    const res = await handleLead(formReq({ ...validForm(), form: 'weird' }), baseEnv(), deps());
    expect(res.headers.get('location')).toBe(`${ORIGIN}/tesekkurler/?f=lead`);
  });

  it('answers 400 with a Turkish HTML page when KVKK is missing', async () => {
    const { kvkk: _kvkk, ...rest } = validForm();
    const res = await handleLead(formReq(rest), baseEnv(), deps());
    expect(res.status).toBe(400);
    expect(res.headers.get('content-type')).toContain('text/html');
    expect(await res.text()).toContain('KVKK');
  });

  it('forwards the normalised fields to the CRM', async () => {
    const fetchMock = mk(async () => reply(200, { ok: true, leadId: 'crm-9' }));
    const res = await handleLead(
      formReq({ ...validForm(), form: 'calc', calc: '{"total":10}' }),
      crmEnv(),
      deps(fetchMock as unknown as typeof fetch),
    );
    expect(res.status).toBe(303);
    const body = JSON.parse((fetchMock.mock.calls[0][1] as RequestInit).body as string);
    expect(body).toMatchObject({ firstName: 'Ayşe', lastName: 'Yılmaz', phone: '+905321234567', formKind: 'WEB_FORM' });
    expect(body.formSource).toBe('Hesaplama formu');
    expect(body.notes).toContain('Program: Dil okulu');
    expect(body.notes).toContain('Hesaplama — total: 10');
    expect(body.message).toContain('Form: Hesaplama formu');
  });
});

describe('production fail closed (C#17)', () => {
  it('503 when DEPLOY_ENV is production and LEAD_MODE is unset or sink', async () => {
    for (const LEAD_MODE of [undefined, 'sink', 'bogus']) {
      const res = await handleLead(jsonReq(validJson()), baseEnv({ DEPLOY_ENV: 'production', LEAD_MODE }), deps());
      expect(res.status, String(LEAD_MODE)).toBe(503);
      expect(await res.json()).toMatchObject({ ok: false, error: 'not_configured' });
    }
  });

  it('503 for a no-JS form post too, as HTML', async () => {
    const res = await handleLead(formReq(validForm()), baseEnv({ DEPLOY_ENV: 'production', LEAD_MODE: undefined }), deps());
    expect(res.status).toBe(503);
    expect(res.headers.get('content-type')).toContain('text/html');
  });

  it('resolveMode: sink is the default outside production only', () => {
    expect(resolveMode({})).toBe('sink');
    expect(resolveMode({ DEPLOY_ENV: 'preview', LEAD_MODE: 'weird' })).toBe('sink');
    expect(resolveMode({ DEPLOY_ENV: 'production', LEAD_MODE: 'crm' })).toBe('crm');
    expect(resolveMode({ DEPLOY_ENV: 'production', LEAD_MODE: 'sink' })).toBeNull();
  });
});

describe('CRM mode', () => {
  it('retries 502, 502 then 200: exactly 3 attempts and the client sees 200 (C#17)', async () => {
    const fetchMock = mk()
      .mockResolvedValueOnce(reply(502))
      .mockResolvedValueOnce(reply(502))
      .mockResolvedValueOnce(reply(200, { ok: true, leadId: 'crm-1', duplicate: false }));
    const res = await handleLead(jsonReq(validJson()), crmEnv(), deps(fetchMock as unknown as typeof fetch));
    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(sleeps).toEqual([300, 900]);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, leadId: 'crm-1', duplicate: false });
  });

  it('sends the Bearer secret, the idempotency key and the Apply2Campus-shaped body', async () => {
    const fetchMock = mk(async () => reply(200, { ok: true, leadId: 'crm-1' }));
    await handleLead(jsonReq(validJson()), crmEnv({ CRM_SOURCE: 'WEBSITE', CRM_FORM_SITE: 'CampusGlobal' }), deps(fetchMock as unknown as typeof fetch));
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('https://crm.test/api/webhooks/leads');
    const headers = init.headers as Record<string, string>;
    expect(headers.Authorization).toBe('Bearer test-secret');
    expect(headers['Idempotency-Key']).toBe('client-lead-0001');
    const body = JSON.parse(init.body as string);
    expect(body).toMatchObject({
      fullName: 'Ayşe Yılmaz',
      phone: '+905321234567',
      source: 'WEBSITE',
      formKind: 'WEB_FORM',
      formSite: 'CampusGlobal',
      formSource: 'Ücretsiz ön görüşme',
      referrer: 'ayse',
      influencer_ref: 'ayse',
      pageUrl: 'https://campusglobal.com.tr/',
      externalId: 'client-lead-0001',
    });
    expect(body.message).toContain('Form: Ücretsiz ön görüşme');
    expect(body.message).toContain('Sayfa: https://campusglobal.com.tr/');
    expect(typeof body.notes).toBe('string');
  });

  it('forwards Meta attribution fields on the CRM webhook body', async () => {
    const fetchMock = mk(async () => reply(200, { ok: true, leadId: 'crm-meta' }));
    const bodyIn = {
      ...validJson(),
      lead_id: 'meta-lead-42',
      webEventId: 'meta-lead-42',
      consent: { ...validJson().consent, marketing: true },
      marketingConsent: true,
      fbp: 'fb.1.111.aaa',
      fbc: 'fb.1.222.bbb',
      fbclid: 'bbb',
      eventSourceUrl: 'https://campusglobal.com.tr/dil-okullari/',
      clientUserAgent: 'Mozilla/5.0 (Test)',
      attribution: {
        first: { gclid: 'google-click-only' },
        last: { gclid: 'google-click-only', utm_source: 'google' },
        influencer_ref: null,
      },
    };
    await handleLead(jsonReq(bodyIn), crmEnv(), deps(fetchMock as unknown as typeof fetch));
    const body = JSON.parse((fetchMock.mock.calls[0][1] as RequestInit).body as string);
    expect(body).toMatchObject({
      lead_id: 'meta-lead-42',
      webEventId: 'meta-lead-42',
      fbp: 'fb.1.111.aaa',
      fbc: 'fb.1.222.bbb',
      fbclid: 'bbb',
      marketingConsent: true,
      eventSourceUrl: 'https://campusglobal.com.tr/dil-okullari/',
      clientUserAgent: 'Mozilla/5.0 (Test)',
      externalId: 'meta-lead-42',
    });
    expect(body.fbc).not.toBe('google-click-only');
    expect(body.fbc).not.toContain('gclid');
  });

  it('answers 502 after three failed attempts so the client queues the lead', async () => {
    const fetchMock = mk(async () => reply(503));
    const res = await handleLead(jsonReq(validJson()), crmEnv(), deps(fetchMock as unknown as typeof fetch));
    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(res.status).toBe(502);
  });

  it('retries a network error and does not retry a CRM 4xx, answering 502 (our fault, not final for the client)', async () => {
    const net = mk().mockRejectedValueOnce(new TypeError('boom')).mockResolvedValueOnce(reply(200, { leadId: 'crm-2' }));
    expect((await handleLead(jsonReq(validJson()), crmEnv(), deps(net as unknown as typeof fetch))).status).toBe(200);
    expect(net).toHaveBeenCalledTimes(2);

    const four = mk(async () => reply(401, { error: 'bad secret' }));
    const res = await handleLead(jsonReq(validJson()), crmEnv(), deps(four as unknown as typeof fetch));
    expect(four).toHaveBeenCalledTimes(1);
    expect(res.status).toBe(502);
  });

  it('passes the CRM duplicate flag through and never leaks the secret', async () => {
    const fetchMock = mk(async () => reply(200, { ok: true, leadId: 'crm-3', duplicate: true }));
    const res = await handleLead(jsonReq(validJson()), crmEnv(), deps(fetchMock as unknown as typeof fetch));
    const text = await res.text();
    expect(JSON.parse(text)).toEqual({ ok: true, leadId: 'crm-3', duplicate: true });
    expect(text).not.toContain('test-secret');
  });

  it('503 when CRM_URL or CRM_SECRET is missing', async () => {
    const res = await handleLead(jsonReq(validJson()), baseEnv({ LEAD_MODE: 'crm' }), deps(mk() as unknown as typeof fetch));
    expect(res.status).toBe(503);
  });
});

describe('default fetch', () => {
  it('is called without a receiver (workerd throws Illegal invocation when it is a method of another object)', async () => {
    const seen: unknown[] = [];
    vi.stubGlobal('fetch', function (this: unknown) {
      seen.push(this);
      if (this !== undefined && this !== globalThis) throw new TypeError('Illegal invocation');
      return Promise.resolve(reply(200, { ok: true, leadId: 'crm-7' }));
    });
    const res = await handleLead(jsonReq(validJson()), crmEnv(), { sleep, now: () => FIXED, uuid: () => 'u-0001-0001' });
    vi.unstubAllGlobals();
    expect(res.status).toBe(200);
    expect(seen).toHaveLength(1);
  });
});

describe('make and both modes', () => {
  it('make mode posts the normalised lead to the hook', async () => {
    const fetchMock = mk(async () => reply(200));
    const env = baseEnv({ LEAD_MODE: 'make', MAKE_HOOK_URL: 'https://hook.test/abc' });
    const res = await handleLead(jsonReq(validJson()), env, deps(fetchMock as unknown as typeof fetch));
    expect(res.status).toBe(200);
    expect(fetchMock.mock.calls[0][0]).toBe('https://hook.test/abc');
  });

  it('both mode: the CRM decides the answer, Make failing does not fail the lead', async () => {
    const fetchMock = mk(async (url) => (url.includes('crm.test') ? reply(200, { leadId: 'crm-5' }) : reply(500)));
    const env = crmEnv({ LEAD_MODE: 'both', MAKE_HOOK_URL: 'https://hook.test/abc' });
    const res = await handleLead(jsonReq(validJson()), env, deps(fetchMock as unknown as typeof fetch));
    expect(res.status).toBe(200);
    expect((await res.json()).leadId).toBe('crm-5');
  });
});

describe('rate limit and Turnstile', () => {
  it('429 with Retry-After when the limiter refuses, and still works if the limiter throws', async () => {
    const denied = baseEnv({ RATE_LIMITER: { limit: async () => ({ success: false }) } });
    const res = await handleLead(jsonReq(validJson()), denied, deps());
    expect(res.status).toBe(429);
    expect(res.headers.get('retry-after')).toBe('60');
    const broken = baseEnv({ RATE_LIMITER: { limit: async () => Promise.reject(new Error('down')) } });
    expect((await handleLead(jsonReq(validJson()), broken, deps())).status).toBe(200);
  });

  it('requires a valid Turnstile token when TURNSTILE_SECRET is set', async () => {
    const env = baseEnv({ TURNSTILE_SECRET: 'ts-secret' });
    expect((await handleLead(jsonReq(validJson()), env, deps(mk() as unknown as typeof fetch))).status).toBe(400);

    const ok = mk(async () => reply(200, { success: true }));
    const res = await handleLead(jsonReq({ ...validJson(), turnstile_token: 'tok' }), env, deps(ok as unknown as typeof fetch));
    expect(res.status).toBe(200);
    expect(String(ok.mock.calls[0][0])).toContain('challenges.cloudflare.com/turnstile/v0/siteverify');

    const no = mk(async () => reply(200, { success: false }));
    expect((await handleLead(jsonReq({ ...validJson(), turnstile_token: 'tok' }), env, deps(no as unknown as typeof fetch))).status).toBe(400);
  });
});

describe('worker entry', () => {
  it('routes /api/lead to the handler, 404s other /api/ paths and passes the rest to ASSETS', async () => {
    const env = baseEnv();
    const lead = await worker.fetch(jsonReq(validJson()), env);
    expect(lead.status).toBe(200);
    const get = await worker.fetch(new Request(`${ORIGIN}/api/lead`), env);
    expect(get.status).toBe(405);
    const other = await worker.fetch(new Request(`${ORIGIN}/api/nope`), env);
    expect(other.status).toBe(404);
    const page = await worker.fetch(new Request(`${ORIGIN}/dil-okullari/`), env);
    expect(await page.text()).toBe('asset');
    expect(assets.fetch).toHaveBeenCalledTimes(1);
  });
});

describe('helpers', () => {
  it('maskPhone keeps only the country code and the last two digits', () => {
    expect(maskPhone('+905321234567')).toBe('+90********67');
    expect(maskPhone('12')).toBe('**');
  });

  it('splitName follows the CRM contract', () => {
    expect(splitName('Ayşe')).toEqual({ firstName: 'Ayşe', lastName: '-' });
    expect(splitName('Ayşe Nur  Yılmaz')).toEqual({ firstName: 'Ayşe', lastName: 'Nur Yılmaz' });
  });
});

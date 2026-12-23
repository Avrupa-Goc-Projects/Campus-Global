import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createMemoryCapiReceiptStore, sendCapiLeadEvent, type CapiLeadInput } from '../worker/capi-lead';
import { handleLead, type Env } from '../worker/lead';

const ORIGIN = 'https://campusglobal.test';
const FIXED = new Date();

const jsonReq = (body: unknown) =>
  new Request(`${ORIGIN}/api/lead`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

const validJson = (marketing = true) => ({
  lead_id: 'client-lead-capi-1',
  webEventId: 'client-lead-capi-1',
  created_at: new Date(Date.now() - 60_000).toISOString(),
  site: 'campusglobal.com.tr',
  form: 'lead',
  placement: 'home#ucretsiz-danismanlik',
  page: { path: '/', title: 'Ana sayfa' },
  fields: { name: 'Ayşe Yılmaz', phone: '05321234567', program: 'dil', who: 'student' },
  consent: { kvkk_notice_accepted: true, marketing },
  marketingConsent: marketing,
  fbp: 'fb.1.1.1',
  fbc: 'fb.1.2.2',
  eventSourceUrl: 'https://campusglobal.com.tr/',
  clientUserAgent: 'TestAgent/1.0',
  attribution: { first: {}, last: {} },
  hp: '',
});

const baseEnv = (extra: Partial<Env> = {}): Env => ({
  ASSETS: { fetch: vi.fn() },
  LEAD_MODE: 'sink',
  DEPLOY_ENV: 'development',
  META_PIXEL_ID: '1115142594363113',
  META_CAPI_TOKEN: 'test-token',
  ...extra,
});

beforeEach(() => {
  vi.spyOn(console, 'log').mockImplementation(() => undefined);
  vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
});
afterEach(() => vi.restoreAllMocks());

describe('sendCapiLeadEvent', () => {
  it('skips when marketing consent is false', async () => {
    const fetchMock = vi.fn();
    const store = createMemoryCapiReceiptStore();
    await sendCapiLeadEvent(
      {
        leadId: 'a',
        webEventId: 'a',
        phone: '+905321234567',
        name: 'Ali',
        marketingConsent: false,
        eventSourceUrl: 'https://x/',
        clientUserAgent: 'ua',
        eventTimeIso: FIXED.toISOString(),
      } satisfies CapiLeadInput,
      { pixelId: '1115142594363113', token: 't', fetch: fetchMock, receipt: store },
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('posts Lead to Graph once per event_id and skips duplicates', async () => {
    const fetchMock = vi.fn(async () => new Response(JSON.stringify({ events_received: 1 }), { status: 200 }));
    const store = createMemoryCapiReceiptStore();
    const opts = { pixelId: '1115142594363113', token: 'secret', fetch: fetchMock, receipt: store };
    const input: CapiLeadInput = {
      leadId: 'dup-1',
      webEventId: 'dup-1',
      phone: '+905321234567',
      name: 'Ayşe Yılmaz',
      marketingConsent: true,
      fbp: 'fbp',
      fbc: 'fbc',
      eventSourceUrl: 'https://campusglobal.com.tr/',
      clientUserAgent: 'ua',
      eventTimeIso: new Date().toISOString(),
      clientIp: '1.2.3.4',
    };
    await sendCapiLeadEvent(input, opts);
    await sendCapiLeadEvent(input, opts);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('https://graph.facebook.com/v21.0/1115142594363113/events');
    const body = JSON.parse(init.body as string);
    expect(body.data[0].event_name).toBe('Lead');
    expect(body.data[0].event_id).toBe('dup-1');
    expect(body.data[0].user_data).not.toHaveProperty('lead_id');
    expect(body.access_token).toBe('secret');
  });

  it('skips Lead events older than 7 days', async () => {
    const fetchMock = vi.fn(async () => new Response(JSON.stringify({ events_received: 1 }), { status: 200 }));
    const store = createMemoryCapiReceiptStore();
    await sendCapiLeadEvent(
      {
        leadId: 'old-1',
        webEventId: 'old-1',
        phone: '+905321234567',
        name: 'Ayşe Yılmaz',
        marketingConsent: true,
        eventSourceUrl: 'https://campusglobal.com.tr/',
        clientUserAgent: 'ua',
        eventTimeIso: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(),
      } satisfies CapiLeadInput,
      { pixelId: '1115142594363113', token: 'secret', fetch: fetchMock, receipt: store },
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe('handleLead CAPI integration', () => {
  it('still answers 200 when CAPI fails', async () => {
    const fetchMock = vi.fn(async (url: string) => {
      if (String(url).includes('graph.facebook.com')) return new Response('fail', { status: 500 });
      return new Response(JSON.stringify({ ok: true }), { status: 200 });
    });
    const store = createMemoryCapiReceiptStore();
    const res = await handleLead(jsonReq(validJson()), baseEnv({ LEAD_MODE: 'crm', CRM_URL: 'https://crm.test/h', CRM_SECRET: 's' }), {
      fetch: fetchMock,
      sleep: async () => undefined,
      now: () => FIXED,
      uuid: () => 'u',
      capiReceipt: store,
    });
    expect(res.status).toBe(200);
    expect(fetchMock.mock.calls.some((c) => String(c[0]).includes('graph.facebook.com'))).toBe(true);
  });

  it('does not call CAPI when marketing consent is false', async () => {
    const fetchMock = vi.fn(async () => new Response(JSON.stringify({ ok: true, leadId: 'x' }), { status: 200 }));
    const store = createMemoryCapiReceiptStore();
    await handleLead(jsonReq(validJson(false)), baseEnv({ LEAD_MODE: 'crm', CRM_URL: 'https://crm.test/h', CRM_SECRET: 's' }), {
      fetch: fetchMock,
      sleep: async () => undefined,
      now: () => FIXED,
      uuid: () => 'u',
      capiReceipt: store,
    });
    expect(fetchMock.mock.calls.every((c) => !String(c[0]).includes('graph.facebook.com'))).toBe(true);
  });
});
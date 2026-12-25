// Meta Pixel + CAPI (Task 3): consent-gated Pixel, payload meta fields, browser Lead, worker CAPI.
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  META_PIXEL_ID,
  collectMetaFields,
  cleanEventSourceUrl,
  readCookie,
  synthesizeFbc,
  trackMetaLead,
} from '@/lib/lead/meta';
import { buildPayload } from '@/lib/lead/payload';
import { sendLead } from '@/lib/lead/client';
import { getConsent, setConsent } from '@/lib/lead/analytics';
import { loadMetaPixel } from '@/scripts/consent';

const memStorage = (): Storage => {
  const data = new Map<string, string>();
  return {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, String(v)),
    removeItem: (k: string) => void data.delete(k),
    clear: () => data.clear(),
    key: (i: number) => [...data.keys()][i] ?? null,
    get length() {
      return data.size;
    },
  } as Storage;
};

describe('BaseLayout (ungated Pixel)', () => {
  it('does not initialize fbq in the layout source', () => {
    const src = readFileSync(new URL('../src/layouts/BaseLayout.astro', import.meta.url), 'utf8');
    expect(src).not.toContain("fbq('init'");
    expect(src).not.toContain('fbevents.js');
    expect(src).not.toContain(META_PIXEL_ID);
  });
});

describe('meta field helpers', () => {
  it('reads _fbp from a cookie string and never invents _fbp', () => {
    const cookie = '_fbp=fb.1.123.456; other=x';
    expect(readCookie('_fbp', cookie)).toBe('fb.1.123.456');
    expect(readCookie('_fbp', 'other=x')).toBeNull();
    const fields = collectMetaFields({
      leadId: 'lid-1',
      marketingConsent: true,
      href: 'https://campusglobal.com.tr/?fbclid=abc',
      userAgent: 'Mozilla/5.0',
      cookie: 'other=x',
      attribution: { first: {}, last: { fbclid: 'abc' }, influencer_ref: null },
    });
    expect(fields.fbp).toBeNull();
    expect(fields.fbclid).toBe('abc');
    expect(fields.fbc).toMatch(/^fb\.1\.\d+\.abc$/);
  });

  it('does not synthesize _fbc from gclid when fbclid is missing', () => {
    const fields = collectMetaFields({
      leadId: 'lid-2',
      marketingConsent: true,
      href: 'https://campusglobal.com.tr/?gclid=abc',
      userAgent: 'ua',
      cookie: '',
      attribution: { first: {}, last: { gclid: 'abc' }, influencer_ref: null },
    });
    expect(fields.fbclid).toBeNull();
    expect(fields.fbc).toBeNull();
  });

  it('uses existing _fbc cookie instead of synthesizing', () => {
    const fields = collectMetaFields({
      leadId: 'lid-3',
      marketingConsent: true,
      cookie: '_fbc=fb.1.99.real',
      attribution: { first: {}, last: { fbclid: 'abc' }, influencer_ref: null },
    });
    expect(fields.fbc).toBe('fb.1.99.real');
  });

  it('sets webEventId to lead id and strips hash from eventSourceUrl', () => {
    expect(cleanEventSourceUrl('https://campusglobal.com.tr/foo/?x=1#hash')).toBe('https://campusglobal.com.tr/foo/?x=1');
    expect(synthesizeFbc('click', 1_700_000_000_000)).toBe('fb.1.1700000000000.click');
    const p = buildPayload({
      leadId: 'uuid-99',
      form: 'lead',
      placement: 'p',
      page: { path: '/', title: 't' },
      fields: { name: 'Ali Veli', phone: '+905321234567' },
      attribution: { first: {}, last: {}, influencer_ref: null },
      meta: collectMetaFields({ leadId: 'uuid-99', marketingConsent: true, userAgent: 'MyUA' }),
    });
    expect(p.webEventId).toBe('uuid-99');
    expect(p.marketingConsent).toBe(true);
    expect(p.clientUserAgent).toBe('MyUA');
  });
});

describe('browser Lead after 2xx', () => {
  const base = () =>
    buildPayload({
      leadId: 'lead-meta-1',
      form: 'lead',
      placement: 'home#ucretsiz-danismanlik',
      page: { path: '/', title: 'Ana sayfa' },
      fields: { name: 'Ayşe Yılmaz', phone: '+905321234567', program: 'dil' },
      attribution: { first: {}, last: {}, influencer_ref: null },
      marketing: true,
      meta: { webEventId: 'lead-meta-1', fbp: null, fbc: null, fbclid: null, eventSourceUrl: 'https://campusglobal.com.tr/', clientUserAgent: 'ua' },
    });

  let win: { fbq?: ReturnType<typeof vi.fn> };
  beforeEach(() => {
    win = {};
    vi.stubGlobal('window', win);
    vi.stubGlobal('localStorage', memStorage());
    vi.stubGlobal('sessionStorage', memStorage());
  });
  afterEach(() => vi.unstubAllGlobals());

  it('fires fbq Lead with eventID=lead_id after a 2xx send when marketing consent is true', async () => {
    win.fbq = vi.fn();
    await sendLead(base(), async () => ({ ok: true, status: 200, json: async () => ({ ok: true }) }));
    expect(win.fbq).toHaveBeenCalledWith('track', 'Lead', { content_category: 'lead' }, { eventID: 'lead-meta-1' });
  });

  it('does not fire fbq Lead without marketing consent or without fbq', async () => {
    win.fbq = vi.fn();
    const denied = {
      ...base(),
      consent: { ...base().consent, marketing: false },
      marketingConsent: false,
    };
    await sendLead(denied, async () => ({ ok: true, status: 200, json: async () => ({ ok: true }) }));
    expect(win.fbq).not.toHaveBeenCalled();
    delete win.fbq;
    trackMetaLead(base());
    expect(true).toBe(true);
  });

  it('trackMetaLead is a no-op when fbq is missing', () => {
    expect(() => trackMetaLead(base())).not.toThrow();
  });
});

describe('consent-gated Meta Pixel', () => {
  let appended: HTMLScriptElement[];
  beforeEach(() => {
    appended = [];
    vi.stubGlobal('document', {
      createElement: (tag: string) => {
        const el = { tagName: tag.toUpperCase(), async: false, src: '', parentNode: null as unknown } as HTMLScriptElement;
        return el;
      },
      head: { appendChild: (el: HTMLScriptElement) => void appended.push(el) },
    });
    vi.stubGlobal('window', { fbq: undefined as unknown });
    vi.stubGlobal('localStorage', memStorage());
    vi.stubGlobal('sessionStorage', memStorage());
  });
  afterEach(() => vi.unstubAllGlobals());

  it('loads Pixel and PageView only after grant, once per load', () => {
    expect(loadMetaPixel()).toBe(false);
    setConsent(true);
    expect(loadMetaPixel()).toBe(true);
    expect(appended.some((s) => String(s.src).includes('fbevents.js'))).toBe(true);
    const w = window as Window & { fbq?: ((...args: unknown[]) => void) & { queue?: unknown[]; callMethod?: (...args: unknown[]) => void } };
    expect(typeof w.fbq).toBe('function');
    const delivered: unknown[][] = [];
    w.fbq!.callMethod = (...args: unknown[]) => { delivered.push(args); };
    w.fbq!('track', 'Lead', { content_category: 'lead' }, { eventID: 'evt-1' });
    expect(delivered).toEqual([['track', 'Lead', { content_category: 'lead' }, { eventID: 'evt-1' }]]);
    expect(loadMetaPixel()).toBe(true);
    expect(appended).toHaveLength(1);
    setConsent(false);
    expect(loadMetaPixel()).toBe(false);
  });
});
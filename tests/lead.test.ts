// WP-13 lead platform: validation, payload, attribution, queue, delivery, consent-first events,
// the form/sticky/WhatsApp client modules (linkedom DOM) and the rendered components.
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { parseHTML } from 'linkedom';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import LeadForm from '@/components/blocks/LeadForm.astro';
import StickyBar from '@/components/chrome/StickyBar.astro';
import WhatsAppSheet from '@/components/chrome/WhatsAppSheet.astro';
import ConsentBanner from '@/components/chrome/ConsentBanner.astro';
import { captureAttribution, readAttribution, sanitizeRef } from '@/lib/lead/attribution';
import { flushPendingLeads, sendLead, submitLead, thankYouUrl } from '@/lib/lead/client';
import { flushParkedEvent, getConsent, parkEvent, setConsent, track } from '@/lib/lead/analytics';
import { PROGRAM_OPTIONS, countryOptions, countryValue, programValue } from '@/lib/lead/options';
import { buildPayload } from '@/lib/lead/payload';
import { dequeue, enqueue, flushQueue, readQueue } from '@/lib/lead/queue';
import type { SafeStore } from '@/lib/lead/storage';
import { hasErrors, nameOk, phoneOk, toE164, validateLead } from '@/lib/lead/validate';
import { bindLeadForm, setWho, type FormDeps } from '@/scripts/forms';
import { bindSticky } from '@/scripts/sticky';
import { applyPageCode } from '@/scripts/wa-sheet';
import { pageCode, resolveWhatsApp, waLink, waUrl, whatsapp } from '@/data/whatsapp';
import lines from '@/data/lines.json';
import { isProd } from '@/lib/placeholder';

vi.mock('astro:content', () => {
  const files = import.meta.glob('/src/content/offices/*.json', { eager: true, import: 'default' });
  return {
    getCollection: async (name: string) =>
      name === 'offices' ? Object.entries(files).map(([id, data]) => ({ id, collection: name, data })) : [],
  };
});

/** In-memory SafeStore. */
function memStore(): SafeStore & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return {
    data,
    get: (k) => data.get(k) ?? null,
    set: (k, v) => (data.set(k, v), true),
    remove: (k) => void data.delete(k),
  };
}

/** Minimal Storage for the global localStorage/sessionStorage stubs. */
function memStorage(): Storage {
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
}

const okResponse = (body: unknown = { ok: true }) => ({ ok: true, status: 200, json: async () => body });
const failResponse = (status: number) => ({ ok: false, status, json: async () => ({}) });

const basePayload = () =>
  buildPayload({
    leadId: 'lead-1',
    form: 'lead',
    placement: 'home#ucretsiz-danismanlik',
    page: { path: '/', title: 'Ana sayfa' },
    fields: { name: 'Ayşe Yılmaz', phone: '+905321234567', program: 'dil', country: '', who: 'student' },
    attribution: { first: {}, last: {}, influencer_ref: null },
  });

describe('validate (mock phoneOk)', () => {
  it.each(['05321234567', '+90 532 123 45 67', '02129092034', '5321234567', '905321234567'])('accepts %s', (v) => {
    expect(phoneOk(v)).toBe(true);
  });
  it.each(['1234', '', '0132 123 45 67', '05321234', '+1 202 555 0100'])('rejects %s', (v) => {
    expect(phoneOk(v)).toBe(false);
  });
  it('normalises to +90 and rejects bad numbers', () => {
    expect(toE164('0532 123 45 67')).toBe('+905321234567');
    expect(toE164('+90 212 909 20 34')).toBe('+902129092034');
    expect(toE164('1234')).toBeNull();
  });
  it('name needs two characters, kvkk must be exactly true', () => {
    expect(nameOk('A')).toBe(false);
    expect(nameOk(' Ali ')).toBe(true);
    const e = validateLead({ name: '', phone: '1234', kvkk: false });
    expect(e).toEqual({ name: true, phone: true, kvkk: true });
    expect(hasErrors(validateLead({ name: 'Ali', phone: '05321234567', kvkk: true }))).toBe(false);
  });
});

describe('payload (plan 11.1)', () => {
  it('has the documented shape and no calc on plain forms', () => {
    const p = basePayload();
    expect(p).toMatchObject({
      lead_id: 'lead-1',
      site: 'campusglobal.com.tr',
      form: 'lead',
      placement: 'home#ucretsiz-danismanlik',
      page: { path: '/', title: 'Ana sayfa' },
      fields: { name: 'Ayşe Yılmaz', phone: '+905321234567', program: 'dil', who: 'student' },
      consent: { kvkk_notice_accepted: true, marketing: false },
      webEventId: 'lead-1',
      marketingConsent: false,
      attribution: { first: {}, last: {}, influencer_ref: null },
      hp: '',
    });
    expect('calc' in p).toBe(false);
    expect('country' in p.fields).toBe(false); // empty values are dropped
    expect(Date.parse(p.created_at)).not.toBeNaN();
    expect(p.consent.accepted_at).toBe(p.created_at);
  });
  it('attaches calc only for calc and eligibility forms', () => {
    const calc = { total: 1200 };
    const base = { leadId: 'x', placement: 'p', page: { path: '/', title: 't' }, fields: {}, calc, attribution: basePayload().attribution };
    expect(buildPayload({ ...base, form: 'calc' }).calc).toEqual(calc);
    expect(buildPayload({ ...base, form: 'eligibility' }).calc).toEqual(calc);
    expect('calc' in buildPayload({ ...base, form: 'lead' })).toBe(false);
    expect('calc' in buildPayload({ ...base, form: 'office' })).toBe(false);
  });
});

describe('attribution', () => {
  const href = 'https://campusglobal.com.tr/dil-okullari/malta/?utm_source=google&utm_medium=cpc&gclid=abc&ref=Ahmet_1#x';
  it('captures utm, click ids, landing page, referrer and influencer ref', () => {
    const first = memStore();
    const last = memStore();
    const a = captureAttribution({ href, referrer: 'https://google.com/', firstStore: first, lastStore: last });
    expect(a.first).toMatchObject({ utm_source: 'google', utm_medium: 'cpc', gclid: 'abc', referrer: 'https://google.com/' });
    expect(a.first.landing_page).toBe('https://campusglobal.com.tr/dil-okullari/malta/?utm_source=google&utm_medium=cpc&gclid=abc&ref=Ahmet_1');
    expect(a.influencer_ref).toBe('Ahmet_1');
  });
  it('keeps first touch, replaces last touch only when params arrive, keeps the ref', () => {
    const first = memStore();
    const last = memStore();
    captureAttribution({ href, referrer: '', firstStore: first, lastStore: last });
    const plain = captureAttribution({ href: 'https://campusglobal.com.tr/iletisim/', referrer: '', firstStore: first, lastStore: last });
    expect(plain.first.utm_source).toBe('google');
    expect(plain.last.utm_source).toBe('google'); // no new params: last touch unchanged
    expect(plain.influencer_ref).toBe('Ahmet_1');
    const next = captureAttribution({
      href: 'https://campusglobal.com.tr/?utm_source=instagram',
      referrer: '',
      firstStore: first,
      lastStore: last,
    });
    expect(next.first.utm_source).toBe('google');
    expect(next.last.utm_source).toBe('instagram');
    expect(readAttribution({ firstStore: first, lastStore: last }).last.utm_source).toBe('instagram');
  });
  it('sanitises the ref like cg-ref-persist.js', () => {
    expect(sanitizeRef('Şule-1')).toBe('Şule-1');
    expect(sanitizeRef('a b')).toBeNull();
    expect(sanitizeRef('<script>')).toBeNull();
    expect(sanitizeRef('x'.repeat(81))).toBeNull();
  });
  it('first touch is session-scoped by default (Q7): the 30-day localStorage path is off', async () => {
    const config = await import('@/lib/lead/config');
    expect(config.PERSIST_FIRST_TOUCH).toBe(false);
  });
});

describe('queue and delivery', () => {
  it('sends JSON to /api/lead with keepalive and reports outcomes', async () => {
    const fetchMock = vi.fn(async () => okResponse({ ok: true, leadId: 'lead-1', duplicate: true }));
    const r = await sendLead(basePayload(), fetchMock);
    expect(r).toMatchObject({ outcome: 'sent', duplicate: true });
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('/api/lead');
    expect(init).toMatchObject({ method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' } });
    expect(JSON.parse(init.body as string).lead_id).toBe('lead-1');
    expect((await sendLead(basePayload(), async () => failResponse(503))).outcome).toBe('retry');
    expect((await sendLead(basePayload(), async () => failResponse(429))).outcome).toBe('retry');
    expect((await sendLead(basePayload(), async () => failResponse(400))).outcome).toBe('rejected');
    expect((await sendLead(basePayload(), async () => { throw new TypeError('offline'); })).outcome).toBe('retry');
  });

  it('a failed send is queued and retried on the next load', async () => {
    const store = memStore();
    const failed = await submitLead(basePayload(), { fetch: async () => { throw new TypeError('offline'); }, queue: { store } });
    expect(failed).toMatchObject({ ok: false, queued: true });
    expect(readQueue({ store })).toHaveLength(1);

    const fetchMock = vi.fn(async () => okResponse());
    const flushed = await flushPendingLeads({ fetch: fetchMock, queue: { store } });
    expect(flushed).toEqual({ sent: 1, left: 0 });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(readQueue({ store })).toHaveLength(0);
  });

  it('a rejected (4xx) lead is not queued; a still-failing one counts tries and is dropped after 5', async () => {
    const store = memStore();
    expect((await submitLead(basePayload(), { fetch: async () => failResponse(422), queue: { store } })).queued).toBe(false);
    enqueue(basePayload(), { store });
    for (let i = 0; i < 5; i += 1) await flushPendingLeads({ fetch: async () => failResponse(503), queue: { store } });
    expect(readQueue({ store })).toHaveLength(0);
  });

  it('queue caps at 20 entries, drops entries older than 7 days and dedupes by lead_id', () => {
    const store = memStore();
    for (let i = 0; i < 25; i += 1) enqueue({ ...basePayload(), lead_id: `l${i}` }, { store });
    expect(readQueue({ store })).toHaveLength(20);
    expect(readQueue({ store })[0].id).toBe('l5');
    enqueue({ ...basePayload(), lead_id: 'l24' }, { store });
    expect(readQueue({ store })).toHaveLength(20);
    expect(readQueue({ store, now: Date.now() + 8 * 24 * 3600 * 1000 })).toHaveLength(0);
    dequeue('l24', { store });
    expect(readQueue({ store }).some((e) => e.id === 'l24')).toBe(false);
  });

  it('flushQueue stops at the first transient failure (order preserved)', async () => {
    const store = memStore();
    enqueue({ ...basePayload(), lead_id: 'a' }, { store });
    enqueue({ ...basePayload(), lead_id: 'b' }, { store });
    const seen: string[] = [];
    const result = await flushQueue(async (p) => (seen.push(p.lead_id), 'retry'), { store });
    expect(seen).toEqual(['a']);
    expect(result.left).toBe(2);
  });

  it('thank-you URL carries the form kind', () => {
    expect(thankYouUrl('soru')).toBe('/tesekkurler/?f=soru');
  });
});

describe('consent-first events', () => {
  let win: { dataLayer?: unknown[]; gtag?: unknown };
  beforeEach(() => {
    win = {};
    vi.stubGlobal('window', win);
    vi.stubGlobal('localStorage', memStorage());
    vi.stubGlobal('sessionStorage', memStorage());
  });
  afterEach(() => vi.unstubAllGlobals());

  it('nothing is pushed, and dataLayer is not even created, before consent', () => {
    expect(getConsent()).toBeNull();
    expect(track('form_start', { form: 'lead' })).toBe(false);
    expect(win.dataLayer).toBeUndefined();
    setConsent(false);
    expect(getConsent()).toBe('denied');
    expect(track('form_start')).toBe(false);
    expect(win.dataLayer).toBeUndefined();
  });

  it('pushes events after consent', () => {
    setConsent(true);
    expect(track('whatsapp_click', { line: 'dil' })).toBe(true);
    expect(win.dataLayer).toEqual([{ event: 'whatsapp_click', line: 'dil' }]);
  });

  it('uses gtag() when direct GA4 is loaded', () => {
    setConsent(true);
    const gtag = vi.fn();
    win.gtag = gtag;
    track('phone_click', { placement: 'mbar' });
    expect(gtag).toHaveBeenCalledWith('event', 'phone_click', { placement: 'mbar' });
  });

  it('generate_lead: parked after a 2xx, pushed only once consent is granted', async () => {
    const queue = { store: memStore() };
    // 2xx without consent: parked, nothing pushed.
    await submitLead(basePayload(), { fetch: async () => okResponse(), queue });
    expect(win.dataLayer).toBeUndefined();
    expect(flushParkedEvent()).toBe(false);
    expect(win.dataLayer).toBeUndefined();
    // consent given later in the session: the parked event is pushed once.
    setConsent(true);
    expect(flushParkedEvent()).toBe(true);
    expect(win.dataLayer).toEqual([{ event: 'generate_lead', form: 'lead', lead_id: 'lead-1', placement: 'home#ucretsiz-danismanlik' }]);
    expect(flushParkedEvent()).toBe(false);
  });

  it('generate_lead is never parked for a failed send', async () => {
    setConsent(true);
    await submitLead(basePayload(), { fetch: async () => failResponse(503), queue: { store: memStore() } });
    expect(flushParkedEvent()).toBe(false);
    expect(win.dataLayer).toBeUndefined();
    parkEvent('x', {});
    expect(flushParkedEvent()).toBe(true);
  });
});

describe('SosyalKontrol form_submit', () => {
  let win: { skTrack?: ReturnType<typeof vi.fn> };
  beforeEach(() => {
    win = { skTrack: vi.fn() };
    vi.stubGlobal('window', win);
    vi.stubGlobal('localStorage', memStorage());
    vi.stubGlobal('sessionStorage', memStorage());
  });
  afterEach(() => vi.unstubAllGlobals());

  it('records one form_submit after a 2xx lead, using the form kind', async () => {
    await submitLead(basePayload(), { fetch: async () => okResponse(), queue: { store: memStore() } });
    expect(win.skTrack).toHaveBeenCalledTimes(1);
    expect(win.skTrack).toHaveBeenCalledWith('form_submit', 'lead');
  });

  it('does not record form_submit when the lead send fails', async () => {
    await submitLead(basePayload(), { fetch: async () => failResponse(503), queue: { store: memStore() } });
    expect(win.skTrack).not.toHaveBeenCalled();
  });

  it('records form_submit when a queued lead later succeeds', async () => {
    const store = memStore();
    await submitLead(basePayload(), { fetch: async () => { throw new TypeError('offline'); }, queue: { store } });
    expect(win.skTrack).not.toHaveBeenCalled();
    await flushPendingLeads({ fetch: async () => okResponse(), queue: { store } });
    expect(win.skTrack).toHaveBeenCalledTimes(1);
    expect(win.skTrack).toHaveBeenCalledWith('form_submit', 'lead');
  });
});

describe('SosyalKontrol layout', () => {
  it('loads the tracker with automatic form counting off', async () => {
    const { readFileSync } = await import('node:fs');
    const src = readFileSync(new URL('../src/layouts/BaseLayout.astro', import.meta.url), 'utf8');
    expect(src).toContain('data-site="sk_332adb2d3a4fffe7"');
    expect(src).toContain('data-forms="false"');
    expect(src).not.toContain('data-forms="true"');
  });
});

describe('forms.ts (linkedom DOM)', () => {
  const FORM_HTML =
    '<form id="lead-form" data-lead>' +
    '<input type="hidden" name="form" value="lead"><input type="hidden" name="placement" value="home#ucretsiz-danismanlik">' +
    '<input type="hidden" name="page_path" value="/"><input type="hidden" name="lead_id" value=""><input type="hidden" name="who" value="student">' +
    '<input type="text" name="hp" value="">' +
    '<label id="l-name" data-l-student="Adın soyadın" data-l-parent="Adınız soyadınız">Adın soyadın</label>' +
    '<input id="f-name" name="name"><p id="f-name-err" hidden></p>' +
    '<input id="f-phone" name="phone"><p id="f-phone-err" hidden></p>' +
    '<select id="f-program" name="program"><option value="">Seç</option><option value="dil">Dil</option></select>' +
    '<select id="f-country" name="country"><option value="">Seç</option><option value="Malta">Malta</option></select>' +
    '<input type="checkbox" id="f-kvkk" name="kvkk"><p id="f-kvkk-err" hidden></p>' +
    '<div class="seg"><button type="button" data-who="student" aria-pressed="true">Öğrenciyim</button><button type="button" data-who="parent" aria-pressed="false">Veliyim</button></div>' +
    '<button type="submit">Ücretsiz Ön Görüşme</button></form>';

  function setup(overrides: Partial<FormDeps> = {}, html = FORM_HTML) {
    const { document, window } = parseHTML(`<!doctype html><html><head><title>Test sayfa</title></head><body>${html}</body></html>`);
    const win = window as unknown as Window;
    Object.assign(win, { location: { pathname: '/' } });
    const submit = vi.fn(async () => ({ ok: true, queued: false, status: 200 }));
    const navigate = vi.fn();
    const deps: FormDeps = {
      page: { stories: [] },
      doc: document as unknown as Document,
      win,
      submit,
      navigate,
      attribution: () => ({ first: {}, last: {}, influencer_ref: null }),
      ...overrides,
    };
    const form = document.querySelector('form') as unknown as HTMLFormElement;
    bindLeadForm(form, deps);
    const q = <T extends Element>(s: string) => document.querySelector(s) as unknown as T;
    const fire = (el: Element, type: string) => {
      const ev = new (window as unknown as { Event: typeof Event }).Event(type, { bubbles: true, cancelable: true });
      el.dispatchEvent(ev);
      return ev;
    };
    const submitForm = () => fire(form, 'submit');
    const flush = () => new Promise((r) => setTimeout(r, 0));
    return { document, form, q, fire, submit, navigate, submitForm, flush };
  }

  afterEach(() => vi.unstubAllGlobals());

  it('opens empty and shows no error until blur or submit', () => {
    const t = setup();
    expect(t.q<HTMLInputElement>('#f-name').value).toBe('');
    expect(t.q<HTMLElement>('#f-name-err').hidden).toBe(true);
    expect(t.q<HTMLElement>('#f-phone-err').hidden).toBe(true);
    expect(t.q<HTMLInputElement>('input[name="lead_id"]').value).not.toBe('');
  });

  it('phone error appears on blur only when something was typed, and clears live when fixed', () => {
    const t = setup();
    const phone = t.q<HTMLInputElement>('#f-phone');
    t.fire(phone, 'blur');
    expect(t.q<HTMLElement>('#f-phone-err').hidden).toBe(true); // empty field: no blur error
    phone.value = '1234';
    t.fire(phone, 'blur');
    expect(t.q<HTMLElement>('#f-phone-err').hidden).toBe(false);
    expect(phone.getAttribute('aria-invalid')).toBe('true');
    phone.value = '05321234567';
    t.fire(phone, 'input');
    expect(t.q<HTMLElement>('#f-phone-err').hidden).toBe(true);
    expect(phone.getAttribute('aria-invalid')).toBe('false');
  });

  it('submit with bad fields shows per-field errors, does not send, and prevents the default POST', async () => {
    const t = setup();
    const ev = t.submitForm();
    expect(ev.defaultPrevented).toBe(true);
    expect(t.q<HTMLElement>('#f-name-err').hidden).toBe(false);
    expect(t.q<HTMLElement>('#f-phone-err').hidden).toBe(false);
    expect(t.q<HTMLElement>('#f-kvkk-err').hidden).toBe(false);
    await t.flush();
    expect(t.submit).not.toHaveBeenCalled();
  });

  it('a valid submit sends the documented payload and goes to /tesekkurler/', async () => {
    const t = setup();
    t.q<HTMLInputElement>('#f-name').value = 'Ayşe Yılmaz';
    t.q<HTMLInputElement>('#f-phone').value = '0532 123 45 67';
    t.q<HTMLOptionElement>('#f-program option[value="dil"]').setAttribute('selected', '');
    t.q<HTMLInputElement>('#f-kvkk').checked = true;
    t.submitForm();
    await t.flush();
    expect(t.submit).toHaveBeenCalledTimes(1);
    const payload = (t.submit.mock.calls[0] as unknown as [ReturnType<typeof basePayload>])[0];
    expect(payload).toMatchObject({
      form: 'lead',
      site: 'campusglobal.com.tr',
      placement: 'home#ucretsiz-danismanlik',
      page: { path: '/', title: 'Test sayfa' },
      fields: { name: 'Ayşe Yılmaz', phone: '+905321234567', program: 'dil', who: 'student' },
      consent: { kvkk_notice_accepted: true, marketing: false },
      hp: '',
    });
    expect('calc' in payload).toBe(false);
    expect(payload.lead_id).toBe(t.q<HTMLInputElement>('input[name="lead_id"]').value);
    expect(t.navigate).toHaveBeenCalledWith('/tesekkurler/?f=lead');
  });

  it('a failed send shows the inline error with phone and WhatsApp actions and stays on the page', async () => {
    const submit = vi.fn(async () => ({ ok: false, queued: true, status: 503 }));
    const t = setup({ submit });
    t.q<HTMLInputElement>('#f-name').value = 'Ali Veli';
    t.q<HTMLInputElement>('#f-phone').value = '05321234567';
    t.q<HTMLInputElement>('#f-kvkk').checked = true;
    t.submitForm();
    await t.flush();
    expect(t.navigate).not.toHaveBeenCalled();
    const box = t.q<HTMLElement>('[data-form-error]');
    expect(box.getAttribute('role')).toBe('alert');
    expect(box.textContent).toContain('saklandı');
    expect(box.querySelector('a[href="tel:+902129092034"]')).not.toBeNull();
    expect(box.querySelector('button[data-wa]')).not.toBeNull();
    expect(t.q<HTMLButtonElement>('button[type="submit"]').disabled).toBe(false);
  });

  it('a filled honeypot sends nothing but behaves like a success', async () => {
    const t = setup();
    t.q<HTMLInputElement>('input[name="hp"]').value = 'bot';
    t.q<HTMLInputElement>('#f-name').value = 'Bot Bot';
    t.q<HTMLInputElement>('#f-phone').value = '05321234567';
    t.q<HTMLInputElement>('#f-kvkk').checked = true;
    t.submitForm();
    await t.flush();
    expect(t.submit).not.toHaveBeenCalled();
    expect(t.navigate).toHaveBeenCalledWith('/tesekkurler/?f=lead');
  });

  it('calc JSON from the hidden input is sent for calc forms only', async () => {
    const html = FORM_HTML.replace('name="form" value="lead"', 'name="form" value="calc"').replace(
      '<input type="text" name="hp"',
      '<input type="hidden" name="calc" value=\'{"total":1200}\'><input type="text" name="hp"',
    );
    const t = setup({}, html);
    t.q<HTMLInputElement>('#f-name').value = 'Ayşe Yılmaz';
    t.q<HTMLInputElement>('#f-phone').value = '05321234567';
    t.q<HTMLInputElement>('#f-kvkk').checked = true;
    t.submitForm();
    await t.flush();
    const payload = (t.submit.mock.calls[0] as unknown as [ReturnType<typeof basePayload>])[0];
    expect(payload.form).toBe('calc');
    expect(payload.calc).toEqual({ total: 1200 });
  });

  it('QuestionForm contract: #soru without hidden inputs borrows program, country and who from the page', async () => {
    const html =
      '<form id="soru"><input type="hidden" name="program" value="uni"><input type="hidden" name="country" value="almanya"><input id="q-name" name="name"><p id="q-name-err" hidden></p><input id="q-phone" name="phone"><p id="q-phone-err" hidden></p>' +
      '<input type="checkbox" id="q-kvkk" name="kvkk"><p id="q-kvkk-err" hidden></p><button type="submit">Bize Ulaşın!</button></form>' +
      '<form id="lead-form" data-lead><select id="f-program"><option value="">Seç</option><option value="universite" selected>U</option></select>' +
      '<select id="f-country"><option value="">Seç</option><option value="Almanya" selected>A</option></select>' +
      '<button data-who="parent" aria-pressed="true"></button></form>';
    const { document, window } = parseHTML(`<!doctype html><html><head><title>Almanya</title></head><body>${html}</body></html>`);
    Object.assign(window, { location: { pathname: '/universite/almanya/' } });
    const submit = vi.fn(async () => ({ ok: true, queued: false, status: 200 }));
    const navigate = vi.fn();
    bindLeadForm(document.getElementById('soru') as unknown as HTMLFormElement, {
      page: { stories: [] },
      doc: document as unknown as Document,
      win: window as unknown as Window,
      submit,
      navigate,
      attribution: () => ({ first: {}, last: {}, influencer_ref: null }),
    });
    (document.getElementById('q-name') as unknown as HTMLInputElement).value = 'Veli Kişi';
    (document.getElementById('q-phone') as unknown as HTMLInputElement).value = '02129092034';
    (document.getElementById('q-kvkk') as unknown as HTMLInputElement).checked = true;
    const form = document.getElementById('soru') as unknown as Element;
    form.dispatchEvent(new (window as unknown as { Event: typeof Event }).Event('submit', { bubbles: true, cancelable: true }));
    await new Promise((r) => setTimeout(r, 0));
    const payload = (submit.mock.calls[0] as unknown as [ReturnType<typeof basePayload>])[0];
    expect(payload.form).toBe('soru');
    expect(payload.placement).toBe('universite/almanya#soru');
    expect(payload.fields).toMatchObject({ name: 'Veli Kişi', phone: '+902129092034', program: 'universite', country: 'Almanya', who: 'parent' });
    expect(navigate).toHaveBeenCalledWith('/tesekkurler/?f=soru');
  });

  it('who toggle swaps the sen/siz labels and the hidden input', () => {
    const t = setup();
    t.fire(t.q('[data-who="parent"]'), 'click');
    expect(t.q<HTMLElement>('#l-name').textContent).toBe('Adınız soyadınız');
    expect(t.q<HTMLInputElement>('input[name="who"]').value).toBe('parent');
    expect(t.q<HTMLElement>('[data-who="parent"]').getAttribute('aria-pressed')).toBe('true');
    setWho(t.document as unknown as Document, 'student');
    expect(t.q<HTMLElement>('#l-name').textContent).toBe('Adın soyadın');
  });
});

describe('sticky.ts', () => {
  type Entry = { target: Element; isIntersecting: boolean };
  function setup() {
    const { document } = parseHTML(
      '<html><body><a id="header-cta"></a><a id="hero-cta"></a><nav id="mbar"></nav>' +
        '<form id="soru" data-hide-cta></form><footer data-hide-cta></footer></body></html>',
    );
    const observers: Array<{ cb: (e: Entry[]) => void; opts: { threshold: number }; targets: Element[] }> = [];
    class FakeIO {
      targets: Element[] = [];
      constructor(public cb: (e: Entry[]) => void, public opts: { threshold: number }) {
        observers.push(this as unknown as (typeof observers)[number]);
      }
      observe(el: Element) {
        this.targets.push(el);
      }
    }
    bindSticky({ doc: document as unknown as Document, IO: FakeIO as unknown as typeof IntersectionObserver });
    const q = (s: string) => document.querySelector(s) as unknown as HTMLElement;
    return { observers, q, document };
  }

  it('observes forms and footer at 15% and the hero CTA at 0', () => {
    const { observers } = setup();
    expect(observers[0].opts.threshold).toBe(0.15);
    expect(observers[0].targets).toHaveLength(2);
    expect(observers[1].opts.threshold).toBe(0);
  });

  it('hides the bar near a form and while the hero CTA is in view; header CTA goes quiet near forms', () => {
    const { observers, q } = setup();
    const [formIo, heroIo] = observers;
    const form = formIo.targets[0];
    formIo.cb([{ target: form, isIntersecting: true }]);
    expect(q('#mbar').classList.contains('is-hidden')).toBe(true);
    expect(q('#header-cta').classList.contains('is-quiet')).toBe(true);
    formIo.cb([{ target: form, isIntersecting: false }]);
    expect(q('#mbar').classList.contains('is-hidden')).toBe(false);
    expect(q('#header-cta').classList.contains('is-quiet')).toBe(false);
    heroIo.cb([{ target: q('#hero-cta'), isIntersecting: true }]);
    expect(q('#mbar').classList.contains('is-hidden')).toBe(true);
    expect(q('#header-cta').classList.contains('is-quiet')).toBe(false);
    heroIo.cb([{ target: q('#hero-cta'), isIntersecting: false }]);
    expect(q('#mbar').classList.contains('is-hidden')).toBe(false);
  });

  it('does nothing without IntersectionObserver', () => {
    const { document } = parseHTML('<html><body><nav id="mbar"></nav></body></html>');
    expect(bindSticky({ doc: document as unknown as Document, IO: undefined })).toBeNull();
  });
});

describe('whatsapp data and sheet', () => {
  it('page codes follow line and country', () => {
    expect(pageCode('dil', 'malta')).toBe('[DO-MALTA]');
    expect(pageCode('yl', 'guney-afrika')).toBe('[YL-GUNEY-AFRIKA]');
    expect(pageCode('uni')).toBe('[UN]');
    expect(pageCode(undefined, 'Almanya')).toBe('[ALMANYA]');
    expect(pageCode()).toBe('[GENEL]');
  });

  it('links carry the page code in the encoded message; every line uses the central number (user answer 2026-11-04)', () => {
    expect(Object.values(whatsapp).every((v) => v?.number === '902129092034')).toBe(true);
    expect(resolveWhatsApp('dil')).toMatchObject({ number: '902129092034', isGap: false });
    const url = new URL(waLink('dil', { line: 'dil', country: 'malta' }));
    expect(url.origin + url.pathname).toBe('https://wa.me/902129092034');
    expect(url.searchParams.get('text')).toMatch(/\[DO-MALTA\]$/);
    expect(waUrl('genel')).not.toContain('%5B');
  });

  it('applyPageCode rewrites every option link', () => {
    const { document } = parseHTML(
      '<div id="s"><a data-wa-line="dil" href="x"></a><a data-wa-line="veli" href="y"></a></div>',
    );
    const code = applyPageCode(document.getElementById('s') as unknown as ParentNode, { program: 'dil', country: 'malta' });
    expect(code).toBe('[DO-MALTA]');
    const hrefs = Array.from(document.querySelectorAll('a')).map((a) => a.getAttribute('href') ?? '');
    for (const h of hrefs) expect(decodeURIComponent(h)).toContain('[DO-MALTA]');
    expect(hrefs[1]).toContain('veli%20olarak');
  });
});

describe('options', () => {
  it('program options cover every line mockKey, in mock order', () => {
    const values = PROGRAM_OPTIONS.map((o) => o.value);
    for (const l of lines as Array<{ mockKey: string | null }>) if (l.mockKey) expect(values).toContain(l.mockKey);
    expect(PROGRAM_OPTIONS).toHaveLength(11);
    expect(values.at(-1)).toBe('kararsiz');
  });
  it('maps page ids to select values', () => {
    expect(programValue('uni')).toBe('universite');
    expect(programValue('yl')).toBe('yukseklisans');
    expect(programValue('rehber')).toBeNull();
    expect(countryValue('guney-afrika')).toBe('Güney Afrika');
    expect(countryValue('İngiltere')).toBe('İngiltere');
    expect(countryValue('atlantis')).toBeNull();
    // Priority order (user decision 2026-11-04), then "Diğer ülkeler".
    expect(countryOptions().map((o) => o.label)).toEqual(['İtalya', 'Almanya', 'Polonya', 'Macaristan', 'Çekya', 'İngiltere', 'Amerika', 'Diğer ülkeler']);
    expect(countryOptions('Malta').map((o) => o.label)).toContain('Malta');
  });
});

describe('rendered components', () => {
  let container: AstroContainer;
  beforeAll(async () => {
    container = await AstroContainer.create();
  });
  const render = async (c: Parameters<AstroContainer['renderToString']>[0], opts: Parameters<AstroContainer['renderToString']>[1] = {}) => {
    const html = await container.renderToString(c, { request: new Request('https://campusglobal.com.tr/dil-okullari/malta/'), ...opts });
    return parseHTML(`<!doctype html><html><body>${html}</body></html>`).document;
  };

  it('LeadForm full: a real POST form with hidden fields, mock ids, 11 programs and a KVKK link', async () => {
    const doc = await render(LeadForm, { props: { program: 'dil', country: 'malta', title: 'Malta için planını yazalım', template: 'T04' } });
    const section = doc.querySelector('section#ucretsiz-danismanlik');
    expect(section?.hasAttribute('data-hide-cta')).toBe(true);
    expect(section?.getAttribute('aria-labelledby')).toBe('lead-title');
    expect(doc.querySelector('#lead-title')?.textContent).toBe('Malta için planını yazalım');
    const form = doc.querySelector('form#lead-form');
    expect(form?.getAttribute('method')).toBe('post');
    expect(form?.getAttribute('action')).toBe('/api/lead');
    expect(form?.classList.contains('lead-card')).toBe(true);
    expect(form?.getAttribute('data-cg')).toBe('forms');
    const hidden = (n: string) => doc.querySelector(`input[name="${n}"]`)?.getAttribute('value');
    expect(hidden('form')).toBe('lead');
    expect(hidden('placement')).toBe('dil-okullari/malta#ucretsiz-danismanlik');
    expect(hidden('page_path')).toBe('/dil-okullari/malta/');
    expect(hidden('template')).toBe('T04');
    expect(doc.querySelector('input[name="lead_id"]')).not.toBeNull();
    expect(doc.querySelector('input[name="hp"]')).not.toBeNull();
    expect(doc.querySelector('input[name="calc"]')).toBeNull();
    for (const id of ['f-name', 'f-phone', 'f-program', 'f-country', 'f-kvkk', 'f-name-err', 'f-phone-err', 'f-kvkk-err']) {
      expect(doc.getElementById(id), id).not.toBeNull();
    }
    expect(doc.querySelectorAll('#f-program option')).toHaveLength(12); // "Seç" + 11
    expect(doc.querySelector('#f-program option[selected]')?.getAttribute('value')).toBe('dil');
    expect(doc.querySelector('#f-country option[selected]')?.getAttribute('value')).toBe('Malta');
    expect(doc.querySelector('#f-country option:last-child')?.getAttribute('value')).toBe('kararsiz');
    expect(doc.querySelector('#f-name')?.getAttribute('placeholder')).toBe('Ad ve soyad');
    expect(doc.querySelector('#f-phone')?.getAttribute('placeholder')).toBe('05XX XXX XX XX');
    expect(doc.querySelector('#f-phone')?.getAttribute('autocomplete')).toBe('tel');
    expect(doc.querySelector('#f-phone')?.getAttribute('inputmode')).toBe('tel');
    expect(doc.querySelector('#f-kvkk')?.hasAttribute('checked')).toBe(false); // opens empty
    expect(doc.querySelector('.check a')?.getAttribute('href')).toBe('/kvkk/');
    expect(doc.querySelector('input[name="marketing"]')).toBeNull();
    expect(doc.querySelector('.alt-contact a[href="tel:+902129092034"]')).not.toBeNull();
    expect(doc.querySelector('.alt-contact button[data-wa]')).not.toBeNull();
    expect(doc.querySelector('.alt-contact a[href="/ofisler/"]')).not.toBeNull();
    expect(doc.querySelector('.seg [data-who="student"]')?.getAttribute('aria-pressed')).toBe('true');
    expect(doc.body.innerHTML).not.toContain(String.fromCharCode(0x2014));
  });

  it('LeadForm parent wording and the home page (no offices link)', async () => {
    const doc = await render(LeadForm, { props: { who: 'parent' }, request: new Request('https://campusglobal.com.tr/') });
    expect(doc.querySelector('label[for="f-name"]')?.textContent).toBe('Adınız soyadınız');
    expect(doc.querySelector('#f-phone-err span')?.textContent).toContain('hane yazın.');
    expect(doc.querySelector('input[name="who"]')?.getAttribute('value')).toBe('parent');
    expect(doc.querySelector('.seg [data-who="parent"]')?.getAttribute('aria-pressed')).toBe('true');
    expect(doc.querySelector('input[name="placement"]')?.getAttribute('value')).toBe('home#ucretsiz-danismanlik');
    expect(doc.querySelector('.alt-contact a[href="/ofisler/"]')).toBeNull();
  });

  it('LeadForm office variant adds a preselected office and a day field', async () => {
    const doc = await render(LeadForm, { props: { variant: 'office', office: 'izmir' } });
    expect(doc.querySelector('input[name="form"]')?.getAttribute('value')).toBe('office');
    expect(doc.querySelector('#f-office option[selected]')?.getAttribute('value')).toBe('izmir');
    expect(doc.querySelectorAll('#f-office option')).toHaveLength(7);
    expect(doc.querySelector('#f-day')?.getAttribute('name')).toBe('preferred_day');
  });

  it('LeadForm calc and eligibility variants: card only, calc input and slot', async () => {
    for (const variant of ['calc', 'eligibility'] as const) {
      const doc = await render(LeadForm, { props: { variant }, slots: { calc: '<p id="result">Sonuç</p>' } });
      expect(doc.querySelector('input[name="form"]')?.getAttribute('value')).toBe(variant);
      expect(doc.querySelector('input#f-calc[name="calc"]')).not.toBeNull();
      expect(doc.querySelector('#lead-title')).toBeNull();
      expect(doc.querySelector('div#ucretsiz-danismanlik[data-hide-cta] #result')).not.toBeNull();
    }
  });

  it('StickyBar: Ara, WhatsApp, red CTA with the local anchor', async () => {
    const doc = await render(StickyBar);
    const bar = doc.querySelector('nav#mbar.mbar');
    expect(bar?.getAttribute('aria-label')).toBe('Hızlı iletişim');
    expect(bar?.getAttribute('data-cg')).toBe('sticky');
    expect(doc.querySelector('.mbar-item[href="tel:+902129092034"]')?.textContent).toContain('Ara');
    expect(doc.querySelector('button.mbar-item[data-wa]')?.textContent).toContain('WhatsApp');
    const cta = doc.querySelector('a.mbar-cta');
    expect(cta?.textContent).toBe('Ücretsiz Ön Görüşme');
    expect(cta?.getAttribute('data-local-anchor')).toBe('#ucretsiz-danismanlik');
    expect(cta?.getAttribute('href')).toBe('/ucretsiz-danismanlik/');
  });

  it('WhatsAppSheet: 3 mock options, wa.me links, no gap chip once every line has a number', async () => {
    const doc = await render(WhatsAppSheet);
    const sheet = doc.querySelector('#wa-sheet.sheet');
    expect(sheet?.hasAttribute('hidden')).toBe(true);
    expect(doc.querySelector('.sheet-card')?.getAttribute('aria-modal')).toBe('true');
    const opts = Array.from(doc.querySelectorAll('a.wa-opt'));
    expect(opts.map((a) => a.querySelector('.font-bold')?.textContent)).toEqual([
      'Dil okulu ve yaz okulu',
      'Üniversite ve yüksek lisans',
      'Veli olarak bilgi almak istiyorum',
    ]);
    for (const a of opts) expect(a.getAttribute('href')).toMatch(/^https:\/\/wa\.me\/\d+\?text=/);
    expect(doc.querySelectorAll('.ph[data-gap]').length).toBe(0); // all lines set (user answer 2026-11-04)
  });

  it('ConsentBanner: hidden, equal-weight buttons, anchors the always-on modules', async () => {
    const doc = await render(ConsentBanner);
    const banner = doc.querySelector('#cg-consent');
    expect(banner?.hasAttribute('hidden')).toBe(true);
    expect(banner?.getAttribute('data-cg')).toBe('attribution consent');
    const deny = doc.querySelector('[data-consent="deny"]');
    const grant = doc.querySelector('[data-consent="grant"]');
    expect(deny?.className).toBe(grant?.className);
    expect(deny?.textContent).toBe('Reddet');
    expect(grant?.textContent).toBe('Kabul et');
    expect(doc.querySelector('a.link')?.getAttribute('href')).toBe('/cerez-politikasi/');
  });
});

// Price calculator driver with a fetched rows file (claude-seo trial 2026-11-12: inline rows pushed two
// pages over Googlebot's 2 MB HTML limit). The page carries the server-rendered controls and result plus
// a model without rows and with `rowsSrc`; the driver fetches the rows, applies a click made before they
// arrive, and on a failed fetch keeps the server quote, shows a short note and retries on the next click.
import { parseHTML } from 'linkedom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { normalizeSelection, quote, type PriceRow } from '@/components/tools/price-math';
import { controlsHtml, resultHtml, type PriceModel } from '@/components/tools/price-view';

const base = { fxPolicy: 'Fixture', validFrom: '2026-01-01', validUntil: '2026-12-31', source: 'Fixture' } as const;
const ROWS: PriceRow[] = [
  { ...base, country: 'malta', city: 'Sliema', school: 'Alpha', course: 'General', weeksMin: 1, weeksMax: 12, pricePerWeek: 200, currency: 'EUR', accommodation: [], extraFees: [] },
  { ...base, country: 'malta', city: 'Sliema', school: 'Alpha', course: 'Intensive', weeksMin: 1, weeksMax: 12, pricePerWeek: 300, currency: 'EUR', accommodation: [], extraFees: [] },
];
const full: PriceModel = { rows: ROWS, labels: { malta: 'Malta' }, sample: false, updated: null, today: '2026-11-12' };
const sel = normalizeSelection(ROWS, { country: 'malta' });

function page(model: PriceModel): string {
  const json = JSON.stringify(model).replace(/</g, '\\u003c');
  return `<!doctype html><html><body>
<section data-cg="price-calc"><div class="lead-card" data-pc-root data-pc-country="malta">
<script type="application/json" data-price-model>${json}</script>
<div data-pc-controls>${controlsHtml(full, sel)}</div>
</div>
<div data-pc-result>${resultHtml(full, quote(ROWS, sel), sel)}</div>
<input type="hidden" id="f-calc" value="">
</section></body></html>`;
}

let doc: Document;
const q = <T extends Element = HTMLElement>(s: string) => doc.querySelector(s) as unknown as T;
const click = (el: Element) => el.dispatchEvent(new (doc.defaultView as any).Event('click', { bubbles: true }));
const flush = () => new Promise((r) => setTimeout(r, 0));

async function boot(model: PriceModel, fetcher: (...args: unknown[]) => Promise<unknown>) {
  const { document, window } = parseHTML(page(model));
  doc = document as unknown as Document;
  vi.stubGlobal('window', Object.assign(window, { location: { search: '' }, setTimeout, clearTimeout }));
  vi.stubGlobal('document', document);
  vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => {}, removeItem: () => {} });
  vi.stubGlobal('sessionStorage', { getItem: () => null, setItem: () => {}, removeItem: () => {} });
  const fetchMock = vi.fn(fetcher);
  vi.stubGlobal('fetch', fetchMock);
  const { default: init } = await import('@/scripts/price-calc');
  init([q('section[data-cg="price-calc"]')], { page: { stories: [] }, reduced: false });
  return fetchMock;
}

const ok = (body: unknown) => async () => ({ ok: true, json: async () => body });
const remote: PriceModel = { ...full, rows: [], rowsSrc: '/data/price-rows/malta.json?v=abc' };
const intensive = () => q(`button[data-field="course"][data-value="Intensive"]`);

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('price-calc with a rows file', () => {
  it('fetches rowsSrc once on boot and fills the lead calc without re-rendering', async () => {
    const fetchMock = await boot(remote, ok(ROWS));
    const before = q('[data-pc-controls]').innerHTML;
    await flush();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toBe('/data/price-rows/malta.json?v=abc');
    expect(q('[data-pc-controls]').innerHTML).toBe(before);
    expect(JSON.parse(q<HTMLInputElement>('#f-calc').value)).toMatchObject({ tool: 'price-calc', selection: { country: 'malta', course: 'General' }, quote: { tuition: 800 } });
  });

  it('applies a click made before the rows arrive', async () => {
    let release: (v: unknown) => void = () => {};
    const pending = new Promise((r) => { release = r; });
    await boot(remote, async () => { await pending; return { ok: true, json: async () => ROWS }; });
    click(intensive());
    release(null);
    await flush();
    expect(intensive().getAttribute('aria-pressed')).toBe('true');
    expect(q<HTMLInputElement>('#f-calc').value).toContain('Intensive');
  });

  it('keeps the server quote and shows a note when the fetch fails, then retries on the next click', async () => {
    let fail = true;
    const fetchMock = await boot(remote, async () => {
      if (fail) throw new Error('offline');
      return { ok: true, json: async () => ROWS };
    });
    const result = q('[data-pc-result]').innerHTML;
    await flush();
    const note = q('[data-pc-load-error]');
    expect(note?.textContent).toContain('Fiyat listesi yüklenemedi');
    expect(q('[data-pc-result]').innerHTML).toBe(result);
    fail = false;
    click(intensive());
    await flush();
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(q('[data-pc-load-error]')).toBeNull();
    expect(intensive().getAttribute('aria-pressed')).toBe('true');
  });

  it('treats a non-ok response or an empty array as a failure', async () => {
    const { fetchRows } = await import('@/scripts/price-calc');
    expect(await fetchRows('/x', (async () => ({ ok: false, json: async () => ROWS })) as unknown as typeof fetch)).toBeNull();
    expect(await fetchRows('/x', (async () => ({ ok: true, json: async () => [] })) as unknown as typeof fetch)).toBeNull();
    expect(await fetchRows('/x', (async () => ({ ok: true, json: async () => ROWS })) as unknown as typeof fetch)).toHaveLength(2);
  });

  it('still works with inline rows and does not fetch', async () => {
    const fetchMock = await boot(full, ok(ROWS));
    click(intensive());
    expect(intensive().getAttribute('aria-pressed')).toBe('true');
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

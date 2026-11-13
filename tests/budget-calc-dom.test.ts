// Budget calculator driver in a DOM: country switch keeps per-country values, fill buttons write the
// printed figure, the result and the lead `calc` JSON update, clear empties the country.
import { parseHTML } from 'linkedom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BUDGET_PRESETS } from '@/data/budgetPresets';
import { calculate } from '@/components/tools/budget-math';
import { EMPTY_FIELDS, countryChipsHtml, fieldsHtml, referenceHtml, resultHtml } from '@/components/tools/budget-view';

const first = BUDGET_PRESETS[0];
const state = EMPTY_FIELDS(first.id);
const PAGE = `<!doctype html><html><body>
<section data-cg="budget-calc"><div data-bg-root>
<div data-bg-countries>${countryChipsHtml(first.id)}</div>
<div data-bg-reference>${referenceHtml(first)}</div>
<div data-bg-fields>${fieldsHtml(first, state)}</div>
<button type="button" data-bg-clear>Temizle</button>
</div>
<div data-bg-result>${resultHtml(calculate(state), state, false)}</div>
<input type="hidden" id="f-calc" value="">
</section></body></html>`;

let root: HTMLElement;
let doc: Document;

const q = <T extends Element = HTMLElement>(sel: string) => doc.querySelector(sel) as unknown as T;
const type = (key: string, value: string) => {
  const el = q<HTMLInputElement>(`[data-bg-field="${key}"]`);
  el.value = value;
  el.dispatchEvent(new (doc.defaultView as any).Event('input', { bubbles: true }));
};
const click = (el: Element) => el.dispatchEvent(new (doc.defaultView as any).Event('click', { bubbles: true }));

beforeEach(async () => {
  const { document, window } = parseHTML(PAGE);
  doc = document as unknown as Document;
  vi.stubGlobal('window', Object.assign(window, { location: { search: '' }, setTimeout, clearTimeout }));
  vi.stubGlobal('document', document);
  vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => {}, removeItem: () => {} });
  vi.stubGlobal('sessionStorage', { getItem: () => null, setItem: () => {}, removeItem: () => {} });
  root = q('section[data-cg="budget-calc"]');
  const { default: init } = await import('@/scripts/budget-calc');
  init([root], { page: { stories: [] }, reduced: false });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('budget-calc driver', () => {
  it('shows the waiting state, then the total as soon as a field is typed, and fills the lead calc', () => {
    expect(q('[data-bg-result]').textContent).toContain('toplam burada görünsün');
    expect(q<HTMLInputElement>('#f-calc').value).toBe('');
    type('tuition', '2790');
    type('rent', '400');
    expect(q('[data-bg-total]').textContent).toBe('7.590 €');
    const calc = JSON.parse(q<HTMLInputElement>('#f-calc').value);
    expect(calc).toMatchObject({ tool: 'budget-calc', country: 'italya', result: { total: 7590 } });
  });

  it('shows an error under the field and no total for bad input', () => {
    type('tuition', 'abc');
    const err = q('[data-bg-err="tuition"]');
    expect(err.hasAttribute('hidden')).toBe(false);
    expect(err.textContent).toContain('Sayı yaz,');
    expect(q('[data-bg-total]')).toBeNull();
  });

  it('keeps each country’s values separate when switching chips', () => {
    type('tuition', '2790');
    click(q('[data-bg-country="ingiltere"]'));
    expect(q<HTMLInputElement>('[data-bg-field="tuition"]').value).toBe('');
    expect(q('[data-bg-fields]').textContent).toContain('£');
    type('tuition', '30798');
    expect(q('[data-bg-total]').textContent).toBe('30.798 £');
    click(q('[data-bg-country="italya"]'));
    expect(q<HTMLInputElement>('[data-bg-field="tuition"]').value).toBe('2790');
    expect(q('[data-bg-total]').textContent).toBe('2.790 €');
  });

  it('writes the printed figure when a fill button is pressed, and nothing else', () => {
    click(q('[data-bg-fill="it-visa-fee:0"]'));
    expect(q<HTMLInputElement>('[data-bg-field="visa"]').value).toBe('50');
    expect(q<HTMLInputElement>('[data-bg-field="tuition"]').value).toBe('');
    expect(q('[data-bg-total]').textContent).toBe('50 €');
  });

  it('clears the current country', () => {
    type('tuition', '2790');
    click(q('[data-bg-clear]'));
    expect(q<HTMLInputElement>('[data-bg-field="tuition"]').value).toBe('');
    expect(q('[data-bg-result]').textContent).toContain('toplam burada görünsün');
  });
});

// NC calculator driver (src/scripts/nc-calc.ts) against a small DOM: typing updates the result and the
// hidden `calc` input, errors show only on the field that failed, example and clear buttons work.
import { parseHTML } from 'linkedom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import initNcCalc from '@/scripts/nc-calc';

const MARKUP = `
<section data-cg="nc-calc"><div data-nc-root>
  <input data-nc-field="nmax"><p data-nc-err="nmax" hidden></p>
  <input data-nc-field="nmin"><p data-nc-err="nmin" hidden></p>
  <input data-nc-field="nd"><p data-nc-err="nd" hidden></p>
  <button data-nc-example type="button"></button><button data-nc-clear type="button"></button>
  <div data-nc-result></div><input type="hidden" id="f-calc" value="">
</div></section>`;

let doc: Document;
let win: Window & typeof globalThis;

function type(name: string, value: string) {
  const el = doc.querySelector<HTMLInputElement>(`[data-nc-field="${name}"]`)!;
  el.value = value;
  el.dispatchEvent(new win.Event('input', { bubbles: true }));
}
const result = () => doc.querySelector('[data-nc-result]')!.innerHTML;
const calc = () => (doc.getElementById('f-calc') as HTMLInputElement).value;
const err = (name: string) => doc.querySelector<HTMLElement>(`[data-nc-err="${name}"]`)!;

beforeEach(() => {
  const dom = parseHTML(`<!doctype html><html><body>${MARKUP}</body></html>`);
  doc = dom.document as unknown as Document;
  win = dom.window as unknown as Window & typeof globalThis;
  (globalThis as { window?: unknown }).window = win;
  initNcCalc([doc.querySelector<HTMLElement>('[data-cg="nc-calc"]')!], { page: { stories: [] }, reduced: false });
});

afterEach(() => {
  delete (globalThis as { window?: unknown }).window;
});

describe('nc-calc driver', () => {
  it('starts with the waiting state and an empty calc input', () => {
    expect(result()).toContain('Üç notu gir');
    expect(calc()).toBe('');
  });

  it('shows the truncated grade and fills the calc payload as soon as all three notes are valid', () => {
    type('nmax', '100');
    type('nmin', '50');
    type('nd', '84');
    expect(result()).toMatch(/data-nc-grade[^>]*>1,9</);
    const payload = JSON.parse(calc());
    expect(payload).toMatchObject({ tool: 'nc-calc', result: { germanGrade: 1.9 }, error: null });
    expect(err('nd').hidden).toBe(true);
  });

  it('reports an out-of-range note on the nd field only', () => {
    type('nmax', '100');
    type('nmin', '50');
    type('nd', '120');
    expect(err('nd').hidden).toBe(false);
    expect(err('nd').textContent).toContain('arasında olmalı');
    expect(err('nmax').hidden).toBe(true);
    expect(JSON.parse(calc())).toMatchObject({ result: null, error: 'out-of-range' });
  });

  it('flags text that is not a number and stays quiet about empty fields', () => {
    type('nd', 'abc');
    expect(err('nd').hidden).toBe(false);
    expect(err('nmax').hidden).toBe(true);
    expect(err('nmin').hidden).toBe(true);
  });

  it('example fills illustrative numbers and clear resets everything', () => {
    (doc.querySelector('[data-nc-example]') as HTMLElement).click();
    expect(result()).toMatch(/data-nc-grade[^>]*>2,2</);
    (doc.querySelector('[data-nc-clear]') as HTMLElement).click();
    expect(result()).toContain('Üç notu gir');
    expect(calc()).toBe('');
    expect((doc.querySelector('[data-nc-field="nmax"]') as HTMLInputElement).value).toBe('');
  });
});

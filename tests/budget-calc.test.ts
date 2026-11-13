// Budget calculator: amount parsing, the year/month/once model, proof comparison, the lead `calc`
// payload, the preset data (every figure sourced, no em-dash) and the markup.
import { describe, expect, it } from 'vitest';
import {
  budgetCalcPayload, calculate, cents, formatMoney, formatNumber, formatTry, parseAmount, type BudgetFields, type BudgetResult,
} from '@/components/tools/budget-math';
import { EMPTY_FIELDS, countryChipsHtml, fieldError, fieldsHtml, referenceHtml, resultHtml } from '@/components/tools/budget-view';
import { BUDGET_ACCESSED, BUDGET_PRESETS, BUDGET_REVIEWED, FIELDS, FIELD_KEYS, presetOf } from '@/data/budgetPresets';

const fields = (country: string, values: BudgetFields['values'], extra: Partial<BudgetFields> = {}): BudgetFields => ({
  ...EMPTY_FIELDS(country),
  values,
  ...extra,
});

const ok = (f: BudgetFields): BudgetResult => {
  const o = calculate(f);
  if (!o.ok) throw new Error(`unexpected error ${o.error} on ${String(o.field)}`);
  return o.result;
};

/** U+2014 built from its code point so this file itself stays free of the character. */
const EM_DASH = String.fromCharCode(0x2014);

describe('parseAmount', () => {
  it('reads plain numbers, Turkish grouping and decimal commas', () => {
    expect(parseAmount('1500')).toBe(1500);
    expect(parseAmount('1.500')).toBe(1500);
    expect(parseAmount('12.345,50')).toBe(12345.5);
    expect(parseAmount('1,5')).toBe(1.5);
    expect(parseAmount('1500.50')).toBe(1500.5);
    expect(parseAmount('1,500.50')).toBe(1500.5);
    expect(parseAmount(' 1 500 ')).toBe(1500);
    expect(parseAmount('0')).toBe(0);
  });

  it('returns null for empty or unreadable text', () => {
    expect(parseAmount('')).toBeNull();
    expect(parseAmount('   ')).toBeNull();
    expect(parseAmount('abc')).toBeNull();
    expect(parseAmount('12a')).toBeNull();
    expect(parseAmount('-5')).toBeNull();
  });
});

describe('calculate', () => {
  it('waits (missing) while every money field is empty', () => {
    const o = calculate(EMPTY_FIELDS('italya'));
    expect(o).toEqual({ ok: false, error: 'missing' });
  });

  it('adds year fields, months times month fields and the once fields to the first year only', () => {
    const r = ok(fields('almanya', { tuition: '0', fees: '680', rent: '450', food: '200', visa: '75', setup: '150' }, { years: '3' }));
    // recurring = 0 + 680 + 12 * (450 + 200) = 8480; once = 225
    expect(r.recurringYear).toBe(8480);
    expect(r.oneOff).toBe(225);
    expect(r.firstYear).toBe(8705);
    expect(r.total).toBe(8705 + 2 * 8480);
    expect(r.years).toBe(3);
    expect(r.months).toBe(12);
    expect(r.currency).toBe('EUR');
  });

  it('uses the months-per-year field for monthly lines', () => {
    const r = ok(fields('cekya', { rent: '300' }, { months: '10' }));
    expect(r.recurringYear).toBe(3000);
    expect(r.lines[0]).toMatchObject({ field: 'rent', amount: 300, yearAmount: 3000 });
  });

  it('lists the empty fields and counts them as zero', () => {
    const r = ok(fields('ingiltere', { tuition: '30.798' }));
    expect(r.total).toBe(30798);
    expect(r.empty).toContain('rent');
    expect(r.empty).not.toContain('tuition');
    expect(r.empty).toHaveLength(FIELD_KEYS.length - 1);
  });

  it('accepts 0 as a real value (free tuition)', () => {
    const r = ok(fields('almanya', { tuition: '0', rent: '400' }));
    expect(r.lines.map((l) => l.field)).toContain('tuition');
    expect(r.empty).not.toContain('tuition');
  });

  it('reports bad input with the field name', () => {
    expect(calculate(fields('italya', { tuition: 'abc' }))).toEqual({ ok: false, error: 'invalid', field: 'tuition' });
    expect(calculate(fields('italya', { tuition: '-100' }))).toEqual({ ok: false, error: 'negative', field: 'tuition' });
    expect(calculate(fields('italya', { tuition: '100' }, { years: '0' }))).toEqual({ ok: false, error: 'out-of-range', field: 'years' });
    expect(calculate(fields('italya', { tuition: '100' }, { years: '2,5' }))).toEqual({ ok: false, error: 'out-of-range', field: 'years' });
    expect(calculate(fields('italya', { tuition: '100' }, { months: '13' }))).toEqual({ ok: false, error: 'out-of-range', field: 'months' });
    expect(calculate(fields('italya', { tuition: '100' }, { fx: '0' }))).toEqual({ ok: false, error: 'out-of-range', field: 'fx' });
    expect(calculate(fields('italya', { tuition: '100' }, { fx: 'x' }))).toEqual({ ok: false, error: 'invalid', field: 'fx' });
    expect(calculate(fields('mars', { tuition: '100' }))).toMatchObject({ ok: false, error: 'unknown-country' });
  });

  it('converts to TRY only when the visitor typed a rate', () => {
    const none = ok(fields('italya', { tuition: '1000' }));
    expect(none.totalTry).toBeNull();
    const withFx = ok(fields('italya', { tuition: '1000' }, { fx: '40,5' }));
    expect(withFx.totalTry).toBe(40500);
    expect(withFx.firstYearTry).toBe(40500);
  });

  it('keeps cents exact (no float noise)', () => {
    expect(cents(0.1 + 0.2)).toBe(0.3);
    const r = ok(fields('almanya', { fees: '339,70', setup: '0,10' }));
    expect(r.firstYear).toBe(339.8);
  });

  it('compares living outlay with the single official proof amount (Germany, Italy), never for the UK', () => {
    const low = ok(fields('almanya', { rent: '400' }));
    expect(low.proof).toMatchObject({ required: 11904, living: 4800, below: true });
    const high = ok(fields('almanya', { rent: '1000' }));
    expect(high.proof?.below).toBe(false);
    expect(ok(fields('italya', { rent: '500' })).proof?.required).toBe(10179.85);
    expect(ok(fields('ingiltere', { rent: '900' })).proof).toBeNull();
    expect(ok(fields('polonya', { rent: '900' })).proof).toBeNull();
  });

  it('does not flag below when no living cost was entered', () => {
    expect(ok(fields('almanya', { tuition: '3000' })).proof?.below).toBe(false);
  });
});

describe('formatting', () => {
  it('groups with dots and shows cents only when present', () => {
    expect(formatNumber(1234567)).toBe('1.234.567');
    expect(formatNumber(10179.85)).toBe('10.179,85');
    expect(formatNumber(679.4)).toBe('679,40');
    expect(formatNumber(0)).toBe('0');
    expect(formatMoney(992, 'EUR')).toBe('992 €');
    expect(formatMoney(1529, 'GBP')).toBe('1.529 £');
    expect(formatMoney(66720, 'USD')).toBe('66.720 $');
    expect(formatMoney(32700, 'PLN')).toBe('32.700 zł');
    expect(formatTry(40500.4)).toBe('40.500 TL');
  });
});

describe('lead payload', () => {
  it('carries the typed inputs and the result, plain JSON', () => {
    const f = fields('almanya', { tuition: '0', rent: '450' }, { years: '3', fx: '40' });
    const payload = budgetCalcPayload(f, calculate(f));
    expect(JSON.parse(JSON.stringify(payload))).toMatchObject({
      tool: 'budget-calc',
      version: 1,
      country: 'almanya',
      currency: 'EUR',
      inputs: { years: '3', fxTry: '40', values: { tuition: '0', rent: '450' } },
      result: { firstYear: 5400, recurringYear: 5400, oneOff: 0, total: 16200, totalTry: 648000 },
      error: null,
    });
    expect(JSON.stringify(payload).length).toBeLessThan(2000);
  });

  it('records the error and no result for bad input', () => {
    const f = fields('almanya', { tuition: 'x' });
    expect(budgetCalcPayload(f, calculate(f))).toMatchObject({ result: null, error: 'invalid' });
  });
});

describe('presets', () => {
  it('cover the seven priority countries in priority order', () => {
    expect(BUDGET_PRESETS.map((p) => p.id)).toEqual(['italya', 'almanya', 'polonya', 'macaristan', 'cekya', 'ingiltere', 'amerika']);
    expect(presetOf('almanya')?.currency).toBe('EUR');
    expect(presetOf('ingiltere')?.currency).toBe('GBP');
    expect(presetOf('amerika')?.currency).toBe('USD');
    expect(presetOf('polonya')?.currency).toBe('PLN');
    expect(presetOf('yok')).toBeUndefined();
  });

  it('stay unreviewed until an advisor signs off', () => {
    expect(BUDGET_REVIEWED).toBe(false);
  });

  it('give every figure and proof row an https official source, and every fill a known field', () => {
    for (const p of BUDGET_PRESETS) {
      expect(p.figures.length, p.id).toBeGreaterThan(0);
      for (const f of p.figures) {
        expect(f.source.url, f.id).toMatch(/^https:\/\//);
        expect(f.source.name.length, f.id).toBeGreaterThan(5);
        for (const fill of f.fills ?? []) {
          for (const [key, amount] of Object.entries(fill.set)) {
            expect(FIELD_KEYS as readonly string[], `${f.id} ${key}`).toContain(key);
            expect(amount, `${f.id} ${key}`).toBeGreaterThanOrEqual(0);
          }
        }
      }
      for (const proof of p.proof) expect(proof.source.url, p.id).toMatch(/^https:\/\//);
    }
    expect(BUDGET_ACCESSED).toBe('2026-11-04');
  });

  it('carry the officially printed anchor figures', () => {
    const de = presetOf('almanya')!;
    expect(de.proof[0].amount).toBe(992 * 12);
    expect(presetOf('italya')!.proof[0].amount).toBe(10179.85);
    const uk = presetOf('ingiltere')!;
    expect(uk.proof.map((p) => p.amount)).toEqual([1529 * 9, 1171 * 9]);
    const mit = presetOf('amerika')!.figures.find((f) => f.id === 'us-mit')!.fills![0].set;
    expect(mit.tuition! + mit.board! + mit.fees!).toBe(92760);
  });

  it('use no em-dash anywhere and keep Turkish copy', () => {
    const text = JSON.stringify(BUDGET_PRESETS) + JSON.stringify(FIELDS);
    expect(text).not.toContain(EM_DASH);
  });
});

describe('markup', () => {
  it('renders chips for all countries with one pressed', () => {
    const html = countryChipsHtml('polonya');
    expect((html.match(/data-bg-country=/g) ?? []).length).toBe(7);
    expect(html).toContain('data-bg-country="polonya" aria-pressed="true"');
    expect(html).toContain('data-bg-country="italya" aria-pressed="false"');
  });

  it('renders one input per money field plus years, months and the TRY rate, all empty', () => {
    const html = fieldsHtml(presetOf('ingiltere')!, EMPTY_FIELDS('ingiltere'));
    for (const key of [...FIELD_KEYS, 'years', 'months', 'fx']) expect(html).toContain(`data-bg-field="${key}"`);
    expect(html).not.toMatch(/value="[^"]+"/);
    expect(html).toContain('£ / ay');
  });

  it('shows the reference with source links, the access date and fill buttons only where a fill exists', () => {
    const html = referenceHtml(presetOf('almanya')!);
    expect(html).toContain('https://www.daad.de/');
    expect(html).toContain(BUDGET_ACCESSED);
    expect(html).toContain('data-bg-fill="de-tuition-bw:0"');
    expect(referenceHtml(presetOf('macaristan')!)).toContain('data-bg-fill="hu-rent:1"');
  });

  it('shows a waiting state first, then the total before any personal data is asked', () => {
    const empty = EMPTY_FIELDS('almanya');
    expect(resultHtml(calculate(empty), empty, false)).toContain('toplam burada görünsün');
    const f = fields('almanya', { tuition: '0', rent: '500' }, { years: '2' });
    const html = resultHtml(calculate(f), f, true);
    expect(html).toContain('data-bg-total');
    expect(html).toContain('12.000 €');
    expect(html).toContain('11.904 €');
    expect(html).toContain('Resmî geçim kanıtı');
    expect(html).not.toContain(EM_DASH);
  });

  it('says plainly when no official proof amount was added (Poland)', () => {
    const f = fields('polonya', { rent: '1800' });
    expect(resultHtml(calculate(f), f, true)).toContain('resmî bir tutarı bu araca eklemedik');
  });

  it('escapes user text and reports errors under the right field', () => {
    const f = fields('almanya', { tuition: '<b>x</b>' });
    const html = resultHtml(calculate(f), f, true);
    expect(html).not.toContain('<b>');
    expect(fieldError(calculate(f), 'tuition')).toContain('Sayı yaz,');
    expect(fieldError(calculate(f), 'rent')).toBe('');
  });

  it('adds the TRY line only with a rate and the later-years line only for multi-year programmes', () => {
    const f = fields('italya', { tuition: '2790' }, { years: '2', fx: '40' });
    const html = resultHtml(calculate(f), f, true);
    expect(html).toContain('TL');
    expect(html).toContain('Sonraki her yıl (1 yıl)');
    const one = fields('italya', { tuition: '2790' });
    expect(resultHtml(calculate(one), one, true)).not.toContain('Sonraki her yıl');
  });
});

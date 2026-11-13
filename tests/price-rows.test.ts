// Plan 1 calculator rules: the preview sample is decided per country (a country without real rows still
// shows the sample on preview, never in production), rows can be pinned to one campus, and each
// result is labelled sample or real by the row it quotes.
import { describe, expect, it } from 'vitest';
import { normalizeSelection, quote, type PriceRow } from '@/components/tools/price-math';
import { allSample, pinRows, priceGaps, rowsForKey, rowsKey, rowsKeys, rowsPath, withSamples } from '@/components/tools/price-rows';
import { resultHtml, type PriceModel } from '@/components/tools/price-view';

const base = { weeksMin: 1, weeksMax: 24, accommodation: [], extraFees: [], fxPolicy: 'x', validFrom: '2026-01-01', validUntil: '2026-12-31', source: 'test' };
const real = (over: Partial<PriceRow>): PriceRow => ({ ...base, country: 'ingiltere', city: 'Londra', school: 'Real School', course: 'General', pricePerWeek: 400, currency: 'GBP', ...over });
const sampleRows: PriceRow[] = [
  real({ country: 'malta', city: 'Sliema', school: 'Sample A', pricePerWeek: 200, currency: 'EUR' }),
  real({ country: 'ingiltere', city: 'Londra', school: 'Sample C', pricePerWeek: 300 }),
  real({ country: 'irlanda', city: 'Dublin', school: 'Sample D', pricePerWeek: 220, currency: 'EUR' }),
];
const stored: PriceRow[] = [
  real({ campus: 'real-londra' }),
  real({ campus: 'real-londra', course: 'Intensive', pricePerWeek: 520 }),
  real({ campus: 'other-oxford', city: 'Oxford', school: 'Other School', pricePerWeek: 380 }),
];

describe('withSamples', () => {
  it('shows only the sample when nothing real exists (preview)', () => {
    const rows = withSamples([], sampleRows, false);
    expect(rows).toHaveLength(3);
    expect(rows.every((r) => r.sample === true)).toBe(true);
  });

  it('keeps the sample for a country that has no real rows and drops it where real rows exist (preview)', () => {
    const rows = withSamples(stored, sampleRows, false);
    expect(rows.filter((r) => r.sample).map((r) => r.country).sort()).toEqual(['irlanda', 'malta']);
    expect(rows.filter((r) => r.country === 'ingiltere').every((r) => r.sample === false)).toBe(true);
    expect(rows.filter((r) => !r.sample)).toHaveLength(3);
  });

  it('never adds the sample in production', () => {
    expect(withSamples([], sampleRows, true)).toEqual([]);
    const rows = withSamples(stored, sampleRows, true);
    expect(rows).toHaveLength(3);
    expect(rows.some((r) => r.sample)).toBe(false);
  });

  it('does not mutate its inputs', () => {
    const before = JSON.stringify(sampleRows);
    withSamples(stored, sampleRows, false);
    expect(JSON.stringify(sampleRows)).toBe(before);
    expect('sample' in stored[0]).toBe(false);
  });
});

describe('pinRows', () => {
  const all = withSamples(stored, sampleRows, false);

  it('narrows by country, city, school and campus together', () => {
    expect(pinRows(all, {})).toHaveLength(all.length);
    expect(pinRows(all, { country: 'malta' }).map((r) => r.school)).toEqual(['Sample A']);
    expect(pinRows(all, { country: 'ingiltere', city: 'Londra' }).map((r) => r.school)).toEqual(['Real School', 'Real School']);
    expect(pinRows(all, { school: 'Other School' })).toHaveLength(1);
    expect(pinRows(all, { campus: 'real-londra' })).toHaveLength(2);
    expect(pinRows(all, { campus: 'nope' })).toEqual([]);
  });

  it('a pinned calculator offers only that campus: no city or school choice, one course choice per course', () => {
    const rows = pinRows(all, { campus: 'real-londra' });
    const sel = normalizeSelection(rows, { country: 'ingiltere' });
    expect(sel).toMatchObject({ city: 'Londra', school: 'any' });
    expect(quote(rows, { ...sel, course: 'General', weeks: 4 })?.row.school).toBe('Real School');
    expect(quote(rows, { ...sel, course: 'Intensive', weeks: 4 })?.total).toBe(520 * 4);
  });
});

describe('priceGaps', () => {
  it('records price-matrix while no real row exists', () => {
    expect(priceGaps([], withSamples([], sampleRows, false), [], undefined)).toEqual(['price-matrix']);
  });

  it('records price.{country} when real rows exist but none for the page country', () => {
    const all = withSamples(stored, sampleRows, false);
    expect(priceGaps(stored, all, pinRows(all, { country: 'malta' }), 'malta')).toEqual(['price.malta']);
    expect(priceGaps(stored, all, pinRows(all, { country: 'ingiltere' }), 'ingiltere')).toEqual([]);
  });

  it('records price.{country} in production when the country has no row at all', () => {
    const all = withSamples(stored, sampleRows, true);
    expect(priceGaps(stored, all, pinRows(all, { country: 'malta' }), 'malta')).toEqual(['price.malta']);
  });
});

describe('sample labelling', () => {
  const all = withSamples(stored, sampleRows, false);
  const model: PriceModel = { rows: all, labels: { ingiltere: 'İngiltere', malta: 'Malta' }, sample: allSample(all), updated: '2026-11-10' };

  it('allSample is true only when every row is sample', () => {
    expect(allSample(all)).toBe(false);
    expect(allSample(withSamples([], sampleRows, false))).toBe(true);
    expect(allSample([])).toBe(false);
  });

  it('labels a quote by its own row, not by the model', () => {
    const sel = normalizeSelection(all, { country: 'ingiltere' });
    expect(resultHtml(model, quote(all, sel), sel)).not.toContain('ÖRNEK VERİ');
    const mt = normalizeSelection(all, { country: 'malta' });
    expect(resultHtml(model, quote(all, mt), mt)).toContain('ÖRNEK VERİ');
  });

  it('falls back to the model flag for rows without a sample marker', () => {
    const plain = [real({})];
    const sel = normalizeSelection(plain, {});
    expect(resultHtml({ ...model, rows: plain, sample: true }, quote(plain, sel), sel)).toContain('ÖRNEK VERİ');
    expect(resultHtml({ ...model, rows: plain, sample: false }, quote(plain, sel), sel)).not.toContain('ÖRNEK VERİ');
  });
});

describe('rows files (claude-seo trial 2026-11-12: inline rows made two pages over 2 MB)', () => {
  it('publishes unpinned and country-only calculators as a file, keeps city, school and campus pins inline', () => {
    expect(rowsKey({})).toBe('all');
    expect(rowsKey({ country: 'malta' })).toBe('malta');
    expect(rowsKey({ country: 'ingiltere', city: 'Londra' })).toBeNull();
    expect(rowsKey({ country: 'ingiltere', school: 'Real School' })).toBeNull();
    expect(rowsKey({ country: 'ingiltere', campus: 'real-londra' })).toBeNull();
    expect(rowsPath('malta')).toBe('/data/price-rows/malta.json');
  });

  it('lists "all" plus every country with rows, and each file holds exactly the pinned rows of its page', () => {
    const all = withSamples(stored, sampleRows, false);
    expect(rowsKeys(all)).toEqual(['all', 'ingiltere', 'irlanda', 'malta']);
    expect(rowsForKey(all, 'all')).toEqual(pinRows(all, {}));
    for (const key of rowsKeys(all).slice(1)) expect(rowsForKey(all, key)).toEqual(pinRows(all, { country: key }));
  });
});

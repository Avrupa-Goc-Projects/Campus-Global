// Accommodation rows with week bounds (code review C1): a stay length the school does not price must not be
// offered, quoted or kept in a selection; boundaries are inclusive and the band is chosen by the stay length.
import { describe, expect, it } from 'vitest';
import {
  NO_ACCOMMODATION, normalizeSelection, optionsFor, priceRow, quote, type PriceRow, type Selection,
} from '@/components/tools/price-math';
import { controlsHtml, resultHtml, stayHtml, type PriceModel } from '@/components/tools/price-view';
import { priceSheetSchema } from '@/lib/schools/schema';
import { sheetProblems } from '@/lib/schools/sheets';

const base = { fxPolicy: 'Fixture', validFrom: '2026-01-01', validUntil: '2026-12-31', source: 'Fixture' } as const;
const ROW: PriceRow = {
  ...base, country: 'almanya', city: 'Berlin', school: 'Test', course: 'Intensive', weeksMin: 1, weeksMax: 52, pricePerWeek: 200, currency: 'EUR',
  extraFees: [],
  accommodation: [
    // The school prices 1 to 4 weeks as fixed totals (entered as exact per-week equivalents) and "more than 5" weekly.
    { type: 'Apartment', perWeek: 750, weeksMin: 1, weeksMax: 1 },
    { type: 'Apartment', perWeek: 780, weeksMin: 2, weeksMax: 2 },
    { type: 'Apartment', perWeek: 810, weeksMin: 4, weeksMax: 4 },
    { type: 'Apartment', perWeek: 770, weeksMin: 6 },
    { type: 'Room', perWeek: 266, weeksMin: 1, weeksMax: 7 },
    { type: 'Room', perWeek: 252, weeksMin: 8 },
    { type: 'Minimum two weeks', perWeek: 335, weeksMin: 2 },
    { type: 'Always', perWeek: 100 },
  ],
};
const sel = (over: Partial<Selection> = {}): Selection => ({ country: 'almanya', city: 'Berlin', school: 'Test', course: 'Intensive', weeks: 4, accommodation: NO_ACCOMMODATION, ...over });
const offered = (weeks: number) => optionsFor([ROW], sel({ weeks })).accommodations;

describe('optionsFor lists only the accommodation a stay length can use', () => {
  it('includes a bound inclusively and drops a type in a week the school does not price', () => {
    expect(offered(1)).toEqual(['Apartment', 'Room', 'Always']);
    expect(offered(2)).toEqual(['Apartment', 'Room', 'Minimum two weeks', 'Always']);
    expect(offered(3)).toEqual(['Room', 'Minimum two weeks', 'Always']);
    expect(offered(4)).toEqual(['Apartment', 'Room', 'Minimum two weeks', 'Always']);
    expect(offered(5)).toEqual(['Room', 'Minimum two weeks', 'Always']);
    expect(offered(6)).toEqual(['Apartment', 'Room', 'Minimum two weeks', 'Always']);
  });

  it('keeps one type whose bands meet at a boundary', () => {
    expect(offered(7)).toContain('Room');
    expect(offered(8)).toContain('Room');
    expect(offered(52)).toContain('Room');
  });
});

describe('quote and priceRow choose the band by the stay length', () => {
  it('prices a fixed-total week count exactly as the school prints it', () => {
    expect(quote([ROW], sel({ weeks: 1, accommodation: 'Apartment' }))!.accommodationTotal).toBe(750);
    expect(quote([ROW], sel({ weeks: 2, accommodation: 'Apartment' }))!.accommodationTotal).toBe(1560);
    expect(quote([ROW], sel({ weeks: 4, accommodation: 'Apartment' }))!.accommodationTotal).toBe(3240);
    expect(quote([ROW], sel({ weeks: 6, accommodation: 'Apartment' }))!.accommodationTotal).toBe(770 * 6);
  });

  it('switches rate at the band boundary', () => {
    expect(quote([ROW], sel({ weeks: 7, accommodation: 'Room' }))!.accommodationPerWeek).toBe(266);
    expect(quote([ROW], sel({ weeks: 8, accommodation: 'Room' }))!.accommodationPerWeek).toBe(252);
    expect(quote([ROW], sel({ weeks: 20, accommodation: 'Room' }))!.accommodationTotal).toBe(252 * 20);
  });

  it('returns no quote for a stay length the school does not price, and keeps no-accommodation quotes', () => {
    expect(quote([ROW], sel({ weeks: 3, accommodation: 'Apartment' }))).toBeNull();
    expect(quote([ROW], sel({ weeks: 5, accommodation: 'Apartment' }))).toBeNull();
    expect(quote([ROW], sel({ weeks: 1, accommodation: 'Minimum two weeks' }))).toBeNull();
    expect(quote([ROW], sel({ weeks: 5 }))!.total).toBe(1000);
  });

  it('priceRow treats a type outside its weeks as no accommodation', () => {
    const q = priceRow(ROW, 3, 'Apartment');
    expect(q.accommodationType).toBeNull();
    expect(q.total).toBe(600);
    expect(priceRow(ROW, 8, 'Room').accommodationPerWeek).toBe(252);
  });

  it('an entry without bounds serves every week count', () => {
    for (const weeks of [1, 7, 52]) expect(quote([ROW], sel({ weeks, accommodation: 'Always' }))!.accommodationTotal).toBe(100 * weeks);
  });
});

describe('normalizeSelection resets an accommodation the new week count cannot use', () => {
  it('keeps it inside the band and resets it outside', () => {
    expect(normalizeSelection([ROW], { weeks: 4, accommodation: 'Apartment' }).accommodation).toBe('Apartment');
    expect(normalizeSelection([ROW], { weeks: 5, accommodation: 'Apartment' }).accommodation).toBe(NO_ACCOMMODATION);
    expect(normalizeSelection([ROW], { weeks: 5, accommodation: 'Room' }).accommodation).toBe('Room');
    expect(normalizeSelection([ROW], { weeks: 1, accommodation: 'Minimum two weeks' }).accommodation).toBe(NO_ACCOMMODATION);
  });
});

describe('markup', () => {
  const model: PriceModel = { rows: [ROW], labels: { almanya: 'Almanya' }, sample: false, updated: null };

  it('stayHtml lists the types of the selected week count and nothing when none apply', () => {
    const three = stayHtml(model, sel({ weeks: 3 }));
    expect(three).toContain('data-value="Room"');
    expect(three).not.toContain('data-value="Apartment"');
    expect(stayHtml({ ...model, rows: [{ ...ROW, accommodation: [] }] }, sel({ weeks: 3 }))).toBe('');
  });

  it('stayHtml says so when the school prices accommodation only for other stay lengths', () => {
    const onlyOneWeek = { ...model, rows: [{ ...ROW, accommodation: [{ type: 'Apartment', perWeek: 750, weeksMin: 1, weeksMax: 1 }] }] };
    const note = stayHtml(onlyOneWeek, sel({ weeks: 3 }));
    expect(note).toContain('data-pc-stay-note');
    expect(note).toContain('3 hafta');
    expect(note).not.toContain('data-field="accommodation"');
    expect(stayHtml(onlyOneWeek, sel({ weeks: 1 }))).toContain('data-value="Apartment"');
  });

  it('controlsHtml wraps the accommodation group so the script can refresh it while the slider moves', () => {
    expect(controlsHtml(model, sel({ weeks: 3 }))).toContain('data-pc-stay');
  });

  it('the result line shows the weeks and the per-week equivalent of a fixed total', () => {
    const s = sel({ weeks: 2, accommodation: 'Apartment' });
    const html = resultHtml(model, quote([ROW], s), s);
    expect(html).toContain('Apartment (2 hafta × ');
  });
});

describe('an expired price list in the calculator (code review I1)', () => {
  const model: PriceModel = { rows: [{ ...ROW, validUntil: '2026-11-30' }], labels: { almanya: 'Almanya' }, sample: false, updated: null };
  const s = sel({ weeks: 6 });

  it('says the list was valid until its end date and to ask us, once the build date is past it', () => {
    const html = resultHtml({ ...model, today: '2026-12-01' }, quote(model.rows, s), s);
    expect(html).toContain('30 Kasım 2026 tarihine kadar geçerliydi');
    expect(html).toContain('bize sor');
    expect(html).not.toContain('tarihine kadar geçerlidir');
  });

  it('keeps the normal validity line on the last valid day, without a date, and for a row with no end passed', () => {
    for (const today of ['2026-11-30', '2026-06-01', undefined]) {
      const html = resultHtml({ ...model, today }, quote(model.rows, s), s);
      expect(html, String(today)).toContain('30 Kasım 2026 tarihine kadar geçerlidir');
      expect(html).not.toContain('geçerliydi');
    }
  });
});

describe('the result tells which mandatory fees are not in the total (code review I5)', () => {
  const s = sel({ weeks: 6 });
  const withNote = { ...ROW, notIncluded: ['Ders materyali: her 4 haftada bir 20 EUR', 'Havalimanı transferi (zorunlu): geliş 25 EUR'] };
  const model = (row: PriceRow): PriceModel => ({ rows: [row], labels: { almanya: 'Almanya' }, sample: false, updated: null });

  it('prints one plain line under the total with every label, and nothing when the row has none', () => {
    const html = resultHtml(model(withNote), quote([withNote], s), s);
    expect(html).toContain('Bu toplama dahil olmayan zorunlu ücretler');
    expect(html).toContain('Ders materyali: her 4 haftada bir 20 EUR');
    expect(html).toContain('Havalimanı transferi (zorunlu): geliş 25 EUR');
    expect(html.indexOf('Tahmini toplam')).toBeLessThan(html.indexOf('Bu toplama dahil olmayan'));
    for (const row of [ROW, { ...ROW, notIncluded: [] }]) expect(resultHtml(model(row), quote([row], s), s)).not.toContain('dahil olmayan');
  });

  it('escapes the labels', () => {
    const row = { ...ROW, notIncluded: ['<b>x</b> ücret 5 EUR'] };
    expect(resultHtml(model(row), quote([row], s), s)).not.toContain('<b>x</b>');
  });
});

describe('band boundaries, caps, gaps and currencies (code review M5, M16)', () => {
  const band = (weeksMin: number, weeksMax: number, pricePerWeek: number): PriceRow => ({ ...ROW, accommodation: [], weeksMin, weeksMax, pricePerWeek });
  const bands = [band(1, 3, 441), band(4, 7, 399), band(24, 52, 311)];

  it('prices the last week of one band and the first week of the next with their own rate', () => {
    expect(quote(bands, sel({ weeks: 3, accommodation: NO_ACCOMMODATION }))!.weeklyTuition).toBe(441);
    expect(quote(bands, sel({ weeks: 4 }))!.weeklyTuition).toBe(399);
    expect(quote(bands, sel({ weeks: 7 }))!.weeklyTuition).toBe(399);
    expect(quote(bands, sel({ weeks: 24 }))!.weeklyTuition).toBe(311);
    expect(quote(bands, sel({ weeks: 52 }))!.weeklyTuition).toBe(311);
  });

  it('gives no quote for a week count in a gap between bands, and no quote past the last band', () => {
    expect(quote(bands, sel({ weeks: 8 }))).toBeNull();
    expect(quote(bands, sel({ weeks: 23 }))).toBeNull();
    expect(quote(bands, sel({ weeks: 53 }))).toBeNull();
  });

  it('stops a capped weekly fee exactly at maxWeeks and one week either side of it', () => {
    const capped = { ...ROW, accommodation: [], weeklyFees: [{ label: 'Materials', amount: 20, maxWeeks: 24 }] };
    expect(quote([capped], sel({ weeks: 23 }))!.weeklyFeesTotal).toBe(460);
    expect(quote([capped], sel({ weeks: 24 }))!.weeklyFeesTotal).toBe(480);
    expect(quote([capped], sel({ weeks: 25 }))!.weeklyFeesTotal).toBe(480);
  });

  it('never compares totals of different currencies for "any school"', () => {
    const cheapPounds: PriceRow = { ...ROW, accommodation: [], school: 'Pounds', currency: 'GBP', pricePerWeek: 50 };
    const euros: PriceRow = { ...ROW, accommodation: [], school: 'Euros', pricePerWeek: 200 };
    const anyOf = (rows: PriceRow[]) => quote(rows, sel({ school: 'any', weeks: 4 }))!;
    // 50 GBP x 4 is a smaller number than 200 EUR x 4, but the two are not comparable: the first row's currency wins, both ways round.
    expect(anyOf([euros, cheapPounds]).currency).toBe('EUR');
    expect(anyOf([cheapPounds, euros]).currency).toBe('GBP');
    expect(anyOf([euros, { ...euros, school: 'Euros 2', pricePerWeek: 150 }, cheapPounds]).row.school).toBe('Euros 2');
  });
});

describe('the price sheet schema and its checks', () => {
  const sheet = (accommodation: unknown) =>
    priceSheetSchema.safeParse({
      campus: 'test-berlin', validFrom: '2026-01-01', validUntil: '2026-12-31', source: 'Test list, page 1', accommodation,
      courses: [{ course: 'Intensive', bands: [{ weeksMin: 1, weeksMax: 52, pricePerWeek: 200 }] }],
    });

  it('accepts optional weeksMin and weeksMax and rejects an inverted or non-integer bound', () => {
    expect(sheet([{ type: 'Room', perWeek: 266, weeksMin: 1, weeksMax: 7 }, { type: 'Room', perWeek: 252, weeksMin: 8 }]).success).toBe(true);
    expect(sheet([{ type: 'Room', perWeek: 266, weeksMin: 8, weeksMax: 7 }]).success).toBe(false);
    expect(sheet([{ type: 'Room', perWeek: 266, weeksMin: 0 }]).success).toBe(false);
    expect(sheet([{ type: 'Room', perWeek: 266, weeksMax: 2.5 }]).success).toBe(false);
  });

  it('sheetProblems flags two entries of one accommodation type whose weeks overlap', () => {
    const ok = sheet([{ type: 'Room', perWeek: 266, weeksMin: 1, weeksMax: 7 }, { type: 'Room', perWeek: 252, weeksMin: 8 }]);
    const clash = sheet([{ type: 'Room', perWeek: 266, weeksMin: 1, weeksMax: 8 }, { type: 'Room', perWeek: 252, weeksMin: 8 }]);
    const open = sheet([{ type: 'Room', perWeek: 266 }, { type: 'Room', perWeek: 252, weeksMin: 8 }]);
    expect(ok.success && sheetProblems(ok.data)).toEqual([]);
    expect(clash.success && sheetProblems(clash.data).join(' ')).toMatch(/Room.*overlap/);
    expect(open.success && sheetProblems(open.data).join(' ')).toMatch(/Room.*overlap/);
  });
});

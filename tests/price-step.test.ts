// Step pricing (batch 2 fact review): schools that print "first N weeks T, each additional week X" (Anglo-Continental)
// or price later weeks at a lower rate on top of the earlier ones (DID Deutsch-Institut, International House Malta).
// Every figure the table, the "from" price, the calculator and the JSON-LD input show must be what a stay of that
// length really costs; the price of an additional week is never shown as a weekly price.
import { describe, expect, it } from 'vitest';
import { NO_ACCOMMODATION, perWeekAt, priceRow, quote, stepTotal, tuitionFor, type PriceRow, type Selection } from '@/components/tools/price-math';
import { resultHtml, type PriceModel } from '@/components/tools/price-view';
import { courseBands, courseGroups, lowestLabel, lowestWeekly, stepLabel, summaryLines, uniqueAccommodation } from '@/lib/schools/model';
import { campusSchema, priceRowSchema, priceSheetSchema, schoolSchema } from '@/lib/schools/schema';
import { OPEN_ENDED_WEEKS, expandPriceSheet, sheetProblems } from '@/lib/schools/sheets';

const school = schoolSchema.parse({
  id: 'step-school',
  name: 'Step School',
  site: 'https://example.org/',
  summary: 'Step School is a fixture brand used only by the unit tests of the step price formula.',
});
const campus = campusSchema.parse({
  id: 'step-school-bournemouth',
  school: 'step-school',
  country: 'ingiltere',
  city: 'bournemouth',
  cityName: 'Bournemouth',
  pricesUrl: 'https://example.org/prices.pdf',
  pricesChecked: '2026-11-11',
  priceYear: 2027,
  currency: 'GBP',
});
const HOMESTAY = 'Aile yanı';
// "First 2 weeks 780, each additional week 300" (2-60 weeks) and "first 20 weeks 5,380, each additional week 260"
// (20-60 weeks); homestay "first 2 weeks 490, each additional week 205"; a DID-style tariff 200 a week for weeks 1-8
// and 100 for each week from week 9.
const sheet = priceSheetSchema.parse({
  campus: campus.id,
  validFrom: '2027-01-01',
  validUntil: '2027-12-31',
  source: 'Step School prospectus 2027, page 9',
  accommodation: [
    { type: HOMESTAY, perWeek: 245, weeksMin: 2, weeksMax: 2 },
    { type: HOMESTAY, perWeek: 205, weeksMin: 3, weeksMax: 60, after: { weeks: 2, total: 490 } },
  ],
  courses: [
    { course: 'G-1.20', bands: [{ weeksMin: 2, weeksMax: 2, pricePerWeek: 390 }, { weeksMin: 3, weeksMax: 60, pricePerWeek: 300, after: { weeks: 2, total: 780 } }] },
    { course: 'G-1.20L', bands: [{ weeksMin: 20, weeksMax: 20, pricePerWeek: 269 }, { weeksMin: 21, weeksMax: 60, pricePerWeek: 260, after: { weeks: 20, total: 5380 } }] },
    { course: 'Cumulative', bands: [{ weeksMin: 1, weeksMax: 8, pricePerWeek: 200 }, { weeksMin: 9, weeksMax: OPEN_ENDED_WEEKS, pricePerWeek: 100, after: { weeks: 8, total: 1600 } }] },
  ],
});
const rows = expandPriceSheet(sheet, campus, school);
const sel = (course: string, weeks: number, accommodation = NO_ACCOMMODATION): Selection => ({ country: 'ingiltere', city: 'Bournemouth', school: 'Step School', course, weeks, accommodation });

describe('step formula in the schema and the sheet checks', () => {
  it('accepts `after` on a band, an accommodation entry and a row, and rejects a bad one', () => {
    expect(sheetProblems(sheet)).toEqual([]);
    for (const row of rows) expect(priceRowSchema.safeParse(row).success, JSON.stringify(row)).toBe(true);
    const bad = { ...sheet, courses: [{ course: 'XYZ', bands: [{ weeksMin: 1, weeksMax: 2, pricePerWeek: 5, after: { weeks: 0, total: 5 } }] }] };
    expect(priceSheetSchema.safeParse(bad).success).toBe(false);
  });

  it('flags a step band that does not continue the band before it, or whose first-weeks total differs from it', () => {
    const course = (bands: object[]) => priceSheetSchema.parse({ ...sheet, courses: [{ course: 'G-1.20', bands }] });
    expect(sheetProblems(course([{ weeksMin: 3, weeksMax: 60, pricePerWeek: 300, after: { weeks: 2, total: 780 } }])).join(' ')).toMatch(/must follow/);
    expect(sheetProblems(course([{ weeksMin: 2, weeksMax: 2, pricePerWeek: 390 }, { weeksMin: 4, weeksMax: 60, pricePerWeek: 300, after: { weeks: 2, total: 780 } }])).join(' ')).toMatch(/must follow/);
    expect(sheetProblems(course([{ weeksMin: 2, weeksMax: 2, pricePerWeek: 390 }, { weeksMin: 3, weeksMax: 60, pricePerWeek: 300, after: { weeks: 2, total: 800 } }])).join(' ')).toMatch(/differs/);
  });

  it('flags a step accommodation entry that starts at the wrong week or disagrees with the entry before it', () => {
    const stays = (accommodation: object[]) => priceSheetSchema.parse({ ...sheet, accommodation });
    expect(sheetProblems(stays([{ type: HOMESTAY, perWeek: 205, weeksMin: 4, after: { weeks: 2, total: 490 } }])).join(' ')).toMatch(/start at week 3/);
    expect(sheetProblems(stays([{ type: HOMESTAY, perWeek: 250, weeksMin: 2, weeksMax: 2 }, { type: HOMESTAY, perWeek: 205, weeksMin: 3, after: { weeks: 2, total: 490 } }])).join(' ')).toMatch(/differs/);
  });

  it('copies `after` onto the rows without sharing the object with the sheet', () => {
    const step = rows.find((r) => r.course === 'G-1.20' && r.after)!;
    expect(step.after).toEqual({ weeks: 2, total: 780 });
    expect(step.after).not.toBe(sheet.courses[0].bands[1].after);
    expect(step.accommodation[1].after).not.toBe(sheet.accommodation[1].after);
    expect(rows.find((r) => r.course === 'G-1.20' && !r.after)!.after).toBeUndefined();
  });
});

describe('the calculator charges what the school charges for every stay length', () => {
  it('reproduces the school formula for tuition', () => {
    for (const weeks of [2, 3, 4, 7, 12, 60]) expect(quote(rows, sel('G-1.20', weeks))!.tuition, `G-1.20 ${weeks}`).toBe(780 + 300 * (weeks - 2));
    for (const weeks of [20, 21, 33, 60]) expect(quote(rows, sel('G-1.20L', weeks))!.tuition, `G-1.20L ${weeks}`).toBe(5380 + 260 * (weeks - 20));
    for (const weeks of [1, 8, 9, 12, 52]) expect(quote(rows, sel('Cumulative', weeks))!.tuition, `cumulative ${weeks}`).toBe(weeks <= 8 ? 200 * weeks : 1600 + 100 * (weeks - 8));
    expect(quote(rows, sel('G-1.20', 1))).toBeNull();
    expect(quote(rows, sel('G-1.20L', 19))).toBeNull();
  });

  it('reproduces the school formula for accommodation, for every stay length it serves', () => {
    for (const weeks of [2, 3, 7, 11, 13, 60]) expect(quote(rows, sel('G-1.20', weeks, HOMESTAY))!.accommodationTotal, `${weeks}`).toBe(490 + 205 * (weeks - 2));
  });

  it('reports the real weekly average and the step line, never the additional-week price as a weekly price', () => {
    const q = priceRow(rows.find((r) => r.course === 'G-1.20' && r.after)!, 12, HOMESTAY);
    expect(q.weeklyTuition).toBe(315);
    expect(q.tuitionStep).toEqual({ weeks: 2, total: 780, extraWeeks: 10 });
    expect(q.accommodationStep).toEqual({ weeks: 2, total: 490, extraWeeks: 10 });
    const plain = priceRow(rows.find((r) => r.course === 'G-1.20' && !r.after)!, 2, HOMESTAY);
    expect(plain.tuitionStep).toBeNull();
    expect(plain.weeklyTuition).toBe(390);
  });

  it('prints the step rule in the result lines', () => {
    const model: PriceModel = { rows, labels: { ingiltere: 'İngiltere' }, sample: false, updated: null };
    const html = resultHtml(model, quote(rows, sel('G-1.20', 12, HOMESTAY)), sel('G-1.20', 12, HOMESTAY));
    expect(html).toContain('ilk 2 hafta £780 + 10 ek hafta × £300');
    expect(html).toContain('ilk 2 hafta £490 + 10 ek hafta × £205');
    expect(html).not.toContain('12 hafta × £300');
    expect(resultHtml(model, quote(rows, sel('Cumulative', 4)), sel('Cumulative', 4))).toContain('4 hafta × £200');
  });

  it('keeps the plain formula unchanged', () => {
    expect(stepTotal(200, 4)).toBe(800);
    expect(stepTotal(205, 12, { weeks: 2, total: 490 })).toBe(2540);
    expect(tuitionFor({ pricePerWeek: 300, after: { weeks: 2, total: 780 } }, 4)).toBe(1380);
    expect(perWeekAt({ pricePerWeek: 300, after: { weeks: 2, total: 780 } }, 4)).toBe(345);
    expect(perWeekAt({ pricePerWeek: 100, after: { weeks: 8, total: 1600 } }, 52)).toBe(115.38);
  });
});

describe('page helpers never show an additional-week price as a weekly price', () => {
  it('takes the "from" price from what the longest stay costs per week and names that stay', () => {
    const low = lowestWeekly(rows)!;
    expect(low).toMatchObject({ amount: 115.38, weeks: 52 });
    expect(lowestLabel(low)).toBe('52 hafta');
    const anglo = lowestWeekly(rows.filter((r) => r.course !== 'Cumulative'))!;
    expect(anglo).toMatchObject({ amount: 263, weeks: 60 });
    expect(lowestLabel(anglo)).toBe('60 hafta');
    const plain: PriceRow[] = rows.filter((r) => !r.after);
    expect(lowestWeekly(plain)).toMatchObject({ amount: 200 });
    expect(lowestWeekly(plain)!.weeks).toBeUndefined();
  });

  it('marks step columns in the table and labels them as additional weeks', () => {
    const groups = courseGroups(rows);
    expect(groups).toHaveLength(3);
    expect(groups[0].bands).toEqual([
      { weeksMin: 2, weeksMax: 2, label: '2 hafta' },
      { weeksMin: 3, weeksMax: 60, label: '3. haftadan itibaren her ek hafta', step: true },
    ]);
    expect(groups[2].bands[1].label).toBe('9. haftadan itibaren her ek hafta');
    expect(stepLabel(13, 30)).toBe('13-30. haftalarda her ek hafta');
  });

  it('starts a new table when a course has the same weeks but no step', () => {
    const flat = expandPriceSheet(priceSheetSchema.parse({ ...sheet, courses: [{ course: 'Flat', bands: [{ weeksMin: 2, weeksMax: 2, pricePerWeek: 390 }, { weeksMin: 3, weeksMax: 60, pricePerWeek: 300 }] }] }), campus, school);
    expect(courseGroups([...rows, ...flat]).map((g) => g.courses.map((c) => c.course))).toEqual([['G-1.20'], ['G-1.20L'], ['Cumulative'], ['Flat']]);
  });

  it('keeps `after` on the JSON-LD input so the page can leave step bands out of the Offers', () => {
    const g120 = courseBands(rows).find((c) => c.course === 'G-1.20')!;
    expect(g120.bands.map((b) => Boolean(b.after))).toEqual([false, true]);
    expect(g120.bands.filter((b) => !b.after).map((b) => b.pricePerWeek)).toEqual([390]);
  });

  it('summarises a step course by what its shortest and longest stay cost per week', () => {
    expect(summaryLines(rows)).toEqual([
      { course: 'G-1.20', short: { label: '2 hafta', price: 390 }, long: { label: '60 hafta', price: 303 } },
      { course: 'G-1.20L', short: { label: '20 hafta', price: 269 }, long: { label: '60 hafta', price: 263 } },
      { course: 'Cumulative', short: { label: '1-8 hafta', price: 200 }, long: { label: '52 hafta', price: 115.38 } },
    ]);
  });

  it('lists a step accommodation entry once, with its step', () => {
    const stays = uniqueAccommodation(rows);
    expect(stays).toHaveLength(2);
    expect(stays[1].after).toEqual({ weeks: 2, total: 490 });
  });
});

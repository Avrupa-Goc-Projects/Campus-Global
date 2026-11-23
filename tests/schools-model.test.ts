// Plan 1 (school database): schemas, price sheet expansion and the pure helpers behind the school pages.
import { describe, expect, it } from 'vitest';
import { campusSchema, priceRowSchema, priceSheetSchema, schoolSchema } from '@/lib/schools/schema';
import { DEFAULT_FX_POLICY, OPEN_ENDED_WEEKS, expandPriceSheet, sheetProblems } from '@/lib/schools/sheets';
import {
  INDEX_PATH,
  RESERVED_SLUGS,
  bandLabel,
  brandPagePath,
  brandPath,
  campusPath,
  campusesWhere,
  courseBands,
  courseGroups,
  groupCampuses,
  listItem,
  lowestWeekly,
  otherCampuses,
  summaryLines,
  expiredNotice,
  uniqueNotIncluded,
  groupStays,
  uniqueAccommodation,
  uniqueFees,
  uniqueWeeklyFees,
  cheapestAt,
  cityCompare,
  intensityCompare,
  lessonsPerWeek,
  stayCompare,
} from '@/lib/schools/model';

const school = schoolSchema.parse({
  id: 'test-school',
  name: 'Test School',
  site: 'https://example.org/',
  accreditations: ['Example accreditation'],
  partner: false,
  summary: 'Test School is a fixture brand used only by the unit tests of the school database code.',
});
const campus = campusSchema.parse({
  id: 'test-school-londra',
  school: 'test-school',
  country: 'ingiltere',
  city: 'londra',
  cityName: 'Londra',
  pricesUrl: 'https://example.org/prices.pdf',
  pricesChecked: '2026-11-10',
  priceYear: 2027,
  currency: 'GBP',
});
const sheet = priceSheetSchema.parse({
  campus: 'test-school-londra',
  validFrom: '2026-12-29',
  validUntil: '2027-12-24',
  source: 'Test School, Prices 2027, page 3',
  extraFees: [{ name: 'Kayıt ücreti', amount: 88 }],
  accommodation: [{ type: 'Aile yanı, tek kişilik', perWeek: 285 }],
  courses: [
    {
      course: 'Morning 20',
      bands: [
        { weeksMin: 1, weeksMax: 3, pricePerWeek: 441 },
        { weeksMin: 4, weeksMax: 7, pricePerWeek: 399 },
        { weeksMin: 24, weeksMax: OPEN_ENDED_WEEKS, pricePerWeek: 311 },
      ],
    },
    {
      course: 'Afternoon 20',
      extraFees: [],
      bands: [
        { weeksMin: 1, weeksMax: 3, pricePerWeek: 353 },
        { weeksMin: 4, weeksMax: 7, pricePerWeek: 319 },
        { weeksMin: 24, weeksMax: OPEN_ENDED_WEEKS, pricePerWeek: 249 },
      ],
    },
  ],
});

describe('schemas', () => {
  it('rejects an unknown currency, a missing source link and a bad date', () => {
    expect(campusSchema.safeParse({ ...campus, currency: 'CHF' }).success).toBe(false);
    expect(campusSchema.safeParse({ ...campus, pricesUrl: 'not a url' }).success).toBe(false);
    expect(campusSchema.safeParse({ ...campus, pricesChecked: '10.11.2026' }).success).toBe(false);
    expect(schoolSchema.safeParse({ ...school, id: 'Not A Slug' }).success).toBe(false);
  });

  it('accepts a price row with the new optional fields and keeps every old required one', () => {
    const row = {
      country: 'ingiltere', city: 'Londra', school: 'Test School', course: 'Morning 20', weeksMin: 1, weeksMax: 3, pricePerWeek: 441,
      currency: 'GBP', fxPolicy: 'x', validFrom: '2026-12-29', validUntil: '2027-12-24', source: 'Test',
    };
    expect(priceRowSchema.safeParse(row).success).toBe(true);
    expect(priceRowSchema.safeParse({ ...row, campus: 'test-school-londra', sourceUrl: 'https://example.org/p.pdf', checked: '2026-11-10' }).success).toBe(true);
    const { fxPolicy: _fx, ...withoutFx } = row;
    expect(priceRowSchema.safeParse(withoutFx).success).toBe(false);
    expect(priceRowSchema.safeParse({ ...row, weeksMin: 5, weeksMax: 3 }).success).toBe(false);
  });
});

describe('notIncluded: mandatory fees the calculator total cannot hold (code review I5)', () => {
  const labels = ['Ders materyali: her 4 haftada bir 20 EUR', 'Havalimanı transferi (zorunlu): geliş 25 EUR'];

  it('is an optional list of short labels on the sheet and on the row, empty by default', () => {
    expect(sheet.notIncluded).toEqual([]);
    expect(priceSheetSchema.parse({ ...sheet, notIncluded: labels }).notIncluded).toEqual(labels);
    expect(priceSheetSchema.safeParse({ ...sheet, notIncluded: ['kısa'] }).success).toBe(false);
    expect(priceSheetSchema.safeParse({ ...sheet, notIncluded: [123] }).success).toBe(false);
  });

  it('is copied onto every row of the sheet, without sharing the array, and listed once for the page', () => {
    const rows = expandPriceSheet(priceSheetSchema.parse({ ...sheet, notIncluded: labels }), campus, school);
    for (const row of rows) expect(row.notIncluded).toEqual(labels);
    expect(rows[0].notIncluded).not.toBe(rows[1].notIncluded);
    expect(uniqueNotIncluded(rows)).toEqual(labels);
    expect(uniqueNotIncluded(expandPriceSheet(sheet, campus, school))).toEqual([]);
  });
});

describe('expandPriceSheet', () => {
  const rows = expandPriceSheet(sheet, campus, school);

  it('makes one fully valid row per band', () => {
    expect(rows).toHaveLength(6);
    for (const row of rows) expect(priceRowSchema.safeParse(row).success, JSON.stringify(row)).toBe(true);
  });

  it('takes country, city, school and currency from the records and the source from the campus', () => {
    expect(rows[0]).toMatchObject({
      country: 'ingiltere',
      city: 'Londra',
      school: 'Test School',
      campus: 'test-school-londra',
      currency: 'GBP',
      course: 'Morning 20',
      weeksMin: 1,
      weeksMax: 3,
      pricePerWeek: 441,
      sourceUrl: 'https://example.org/prices.pdf',
      checked: '2026-11-10',
      validFrom: '2026-12-29',
      validUntil: '2027-12-24',
      fxPolicy: DEFAULT_FX_POLICY,
    });
  });

  it('lets a course override the shared fees and a sheet override source link and check date', () => {
    expect(rows[0].extraFees).toEqual([{ name: 'Kayıt ücreti', amount: 88 }]);
    expect(rows[3].extraFees).toEqual([]);
    const custom = expandPriceSheet({ ...sheet, sourceUrl: 'https://example.org/other.pdf', checked: '2026-11-11' }, campus, school);
    expect(custom[0]).toMatchObject({ sourceUrl: 'https://example.org/other.pdf', checked: '2026-11-11' });
  });

  it('throws when the sheet, campus and school do not belong together', () => {
    expect(() => expandPriceSheet({ ...sheet, campus: 'other-campus' }, campus, school)).toThrow(/other-campus/);
    expect(() => expandPriceSheet(sheet, campus, { ...school, id: 'other-school' })).toThrow(/other-school/);
  });
});

describe('sheetProblems', () => {
  const one = (bands: Array<[number, number, number]>) => ({
    ...sheet,
    courses: [{ course: 'Morning 20', bands: bands.map(([weeksMin, weeksMax, pricePerWeek]) => ({ weeksMin, weeksMax, pricePerWeek })) }],
  });

  it('is empty for a clean sheet', () => {
    expect(sheetProblems(sheet)).toEqual([]);
  });

  it('flags overlapping, unordered and inverted bands and a duplicate course name', () => {
    expect(sheetProblems(one([[1, 4, 400], [4, 8, 380]])).join(' ')).toMatch(/overlap/);
    expect(sheetProblems(one([[5, 8, 380], [1, 4, 400]])).join(' ')).toMatch(/ascending/);
    expect(sheetProblems(one([[5, 3, 380]])).join(' ')).toMatch(/weeksMin/);
    expect(sheetProblems({ ...sheet, courses: [sheet.courses[0], sheet.courses[0]] }).join(' ')).toMatch(/twice/);
  });

  it('flags a validity window that ends before it starts', () => {
    expect(sheetProblems({ ...sheet, validFrom: '2027-12-24', validUntil: '2026-12-29' }).join(' ')).toMatch(/validUntil/);
  });
});

describe('expiredNotice (a price list past its validUntil, code review I1)', () => {
  it('is null up to and including the last valid day and a plain sentence after it', () => {
    expect(expiredNotice('2026-11-30', '2026-11-29')).toBeNull();
    expect(expiredNotice('2026-11-30', '2026-11-30')).toBeNull();
    const notice = expiredNotice('2026-11-30', '2026-12-01')!;
    expect(notice).toContain('30 Kasım 2026');
    expect(notice).toContain('geçerliydi');
    expect(notice).toMatch(/bize sor/);
    expect(notice).not.toMatch(/\u2014/);
  });

  it('takes the date from the caller, so a test needs no clock', () => {
    expect(expiredNotice('2027-01-01', '2026-12-31')).toBeNull();
    expect(expiredNotice('2026-12-31', '2027-01-01')).toContain('31 Aralık 2026');
  });
});

describe('paths', () => {
  it('builds the campus, brand and index paths', () => {
    expect(campusPath(campus)).toBe('/dil-okullari/ingiltere/londra/test-school/');
    expect(brandPath('st-giles')).toBe('/dil-okullari/okullar/st-giles/');
    expect(INDEX_PATH).toBe('/dil-okullari/okullar/');
  });

  it('reserves the words that already own a second-level URL', () => {
    for (const word of ['fiyatlar', 'sartlar', 'kurslar', 'akademik-yil', 'danismanlik-destegi', 'malta-avantaj', 'ogretmen-egitimi', 'telc-hazirlik', 'universiteye-hazirlik', 'okullar']) {
      expect(RESERVED_SLUGS.has(word), word).toBe(true);
    }
  });
});

describe('price table helpers', () => {
  const rows = expandPriceSheet(sheet, campus, school);

  it('labels week bands', () => {
    expect(bandLabel(1, 3)).toBe('1-3 hafta');
    expect(bandLabel(4, 4)).toBe('4 hafta');
    expect(bandLabel(24, OPEN_ENDED_WEEKS)).toBe('24+ hafta');
  });

  it('finds the lowest weekly price with its row', () => {
    expect(lowestWeekly(rows)).toMatchObject({ amount: 249, currency: 'GBP' });
    expect(lowestWeekly([])).toBeNull();
  });

  it('groups courses that share the same week bands into one table', () => {
    const groups = courseGroups(rows);
    expect(groups).toHaveLength(1);
    expect(groups[0].bands.map((b) => b.label)).toEqual(['1-3 hafta', '4-7 hafta', '24+ hafta']);
    expect(groups[0].courses).toEqual([
      { course: 'Morning 20', prices: [441, 399, 311] },
      { course: 'Afternoon 20', prices: [353, 319, 249] },
    ]);
  });

  it('starts a second table when a course has different bands', () => {
    const extra = expandPriceSheet({ ...sheet, courses: [...sheet.courses, { course: 'One-to-one', bands: [{ weeksMin: 1, weeksMax: 1, pricePerWeek: 1682 }, { weeksMin: 2, weeksMax: 2, pricePerWeek: 1631 }] }] }, campus, school);
    const groups = courseGroups(extra);
    expect(groups).toHaveLength(2);
    expect(groups[1].courses[0].course).toBe('One-to-one');
  });

  it('lists the week bands of each course with the open-ended flag', () => {
    const bands = courseBands(rows);
    expect(bands.map((c) => c.course)).toEqual(['Morning 20', 'Afternoon 20']);
    expect(bands[0].bands).toEqual([
      { weeksMin: 1, weeksMax: 3, pricePerWeek: 441, openEnded: false },
      { weeksMin: 4, weeksMax: 7, pricePerWeek: 399, openEnded: false },
      { weeksMin: 24, weeksMax: OPEN_ENDED_WEEKS, pricePerWeek: 311, openEnded: true },
    ]);
  });

  it('summarises each course by its shortest and longest stay', () => {
    expect(summaryLines(rows)).toEqual([
      { course: 'Morning 20', short: { label: '1-3 hafta', price: 441 }, long: { label: '24+ hafta', price: 311 } },
      { course: 'Afternoon 20', short: { label: '1-3 hafta', price: 353 }, long: { label: '24+ hafta', price: 249 } },
    ]);
  });

  it('lists each fee and accommodation option once', () => {
    expect(uniqueFees(rows)).toEqual([{ name: 'Kayıt ücreti', amount: 88 }]);
    expect(uniqueAccommodation(rows)).toEqual([{ type: 'Aile yanı, tek kişilik', perWeek: 285 }]);
  });

  it('groups accommodation entries by type, keeping the order of first appearance', () => {
    const entries = [
      { type: 'Oda', perWeek: 266, weeksMin: 1, weeksMax: 7 },
      { type: 'Aile yanı', perWeek: 285 },
      { type: 'Oda', perWeek: 252, weeksMin: 8 },
    ];
    expect(groupStays(entries)).toEqual([
      { type: 'Oda', entries: [entries[0], entries[2]] },
      { type: 'Aile yanı', entries: [entries[1]] },
    ]);
  });

  it('keeps the week bounds of an accommodation entry and lists each band of one type', () => {
    const banded = rows.map((r) => ({
      ...r,
      accommodation: [
        { type: 'Oda', perWeek: 266, weeksMin: 1, weeksMax: 7 },
        { type: 'Oda', perWeek: 252, weeksMin: 8 },
        { type: 'Aile yanı', perWeek: 285 },
      ],
    }));
    expect(uniqueAccommodation(banded)).toEqual([
      { type: 'Oda', perWeek: 266, weeksMin: 1, weeksMax: 7 },
      { type: 'Oda', perWeek: 252, weeksMin: 8 },
      { type: 'Aile yanı', perWeek: 285 },
    ]);
  });
});

describe('campus lists', () => {
  const mk = (id: string, country: string, city: string, cityName: string, schoolId = 'test-school') =>
    campusSchema.parse({ ...campus, id, school: schoolId, country, city, cityName });
  const campuses = [
    mk('a-londra', 'ingiltere', 'londra', 'Londra', 'a'),
    mk('b-oxford', 'ingiltere', 'oxford', 'Oxford', 'b'),
    mk('c-dublin', 'irlanda', 'dublin', 'Dublin', 'c'),
    mk('d-londra', 'ingiltere', 'londra', 'Londra', 'd'),
    mk('a-dublin', 'irlanda', 'dublin', 'Dublin', 'a'),
  ];
  const names = { ingiltere: 'İngiltere', irlanda: 'İrlanda' };

  it('filters by country, city and school', () => {
    expect(campusesWhere(campuses, { country: 'ingiltere' }).map((c) => c.id)).toEqual(['a-londra', 'b-oxford', 'd-londra']);
    expect(campusesWhere(campuses, { country: 'ingiltere', city: 'londra' }).map((c) => c.id)).toEqual(['a-londra', 'd-londra']);
    expect(campusesWhere(campuses, { school: 'a' }).map((c) => c.id)).toEqual(['a-londra', 'a-dublin']);
    expect(campusesWhere(campuses, {})).toHaveLength(5);
  });

  it('groups by country, then city, in Turkish alphabetical order', () => {
    const groups = groupCampuses(campuses, names);
    expect(groups.map((g) => g.country)).toEqual(['ingiltere', 'irlanda']);
    expect(groups[0].countryName).toBe('İngiltere');
    expect(groups[0].cities.map((c) => c.cityName)).toEqual(['Londra', 'Oxford']);
    expect(groups[0].cities[0].campuses.map((c) => c.id)).toEqual(['a-londra', 'd-londra']);
  });

  it('names the brand page only for a brand with two or more campuses', () => {
    expect(brandPagePath(campuses, 'a')).toBe('/dil-okullari/okullar/a/');
    expect(brandPagePath(campuses, 'b')).toBeNull();
    expect(brandPagePath(campuses, 'unknown')).toBeNull();
  });

  it('names the other campuses of the same city and the rest of the country', () => {
    const others = otherCampuses(campuses, campuses[0]);
    expect(others.sameCity.map((c) => c.id)).toEqual(['d-londra']);
    expect(others.sameCountry.map((c) => c.id)).toEqual(['b-oxford']);
  });
});

describe('listItem', () => {
  const rows = expandPriceSheet(sheet, campus, school);
  const names = { ingiltere: 'İngiltere' };

  it('names the page, city, country and lowest weekly price of a campus', () => {
    expect(listItem(campus, school, rows, names)).toEqual({
      id: 'test-school-londra',
      path: '/dil-okullari/ingiltere/londra/test-school/',
      name: 'Test School',
      cityName: 'Londra',
      countryName: 'İngiltere',
      from: lowestWeekly(rows),
      priceYear: 2027,
    });
  });

  it('has no price for a campus without rows', () => {
    expect(listItem(campus, school, [], names).from).toBeNull();
  });
});

describe('weekly mandatory fees', () => {
  const weekly = priceSheetSchema.parse({
    ...sheet,
    weeklyFees: [
      { label: 'Materyal ve teknoloji ücreti', amount: 27.5 },
      { label: 'Ders materyali (en fazla 24 hafta)', amount: 20, maxWeeks: 24 },
    ],
  });

  it('accepts an optional weeklyFees list on the sheet and rejects a bad entry', () => {
    expect(priceSheetSchema.safeParse(sheet).success).toBe(true);
    expect(weekly.weeklyFees).toHaveLength(2);
    const bad = (weeklyFees: unknown) => priceSheetSchema.safeParse({ ...sheet, weeklyFees }).success;
    expect(bad([{ label: 'Fee', amount: 0 }])).toBe(false);
    expect(bad([{ label: 'Fee', amount: -5 }])).toBe(false);
    expect(bad([{ label: 'F', amount: 5 }])).toBe(false);
    expect(bad([{ label: 'Fee', amount: 5, maxWeeks: 0 }])).toBe(false);
    expect(bad([{ amount: 5 }])).toBe(false);
  });

  it('carries the sheet weekly fees into every row and gives [] when the sheet has none', () => {
    const rows = expandPriceSheet(weekly, campus, school);
    expect(rows).toHaveLength(6);
    for (const row of rows) {
      expect(row.weeklyFees).toEqual([
        { label: 'Materyal ve teknoloji ücreti', amount: 27.5 },
        { label: 'Ders materyali (en fazla 24 hafta)', amount: 20, maxWeeks: 24 },
      ]);
      expect(priceRowSchema.safeParse(row).success, JSON.stringify(row)).toBe(true);
    }
    expect(expandPriceSheet(sheet, campus, school).every((r) => r.weeklyFees?.length === 0)).toBe(true);
  });

  it('does not share the fee objects between rows and the sheet', () => {
    const rows = expandPriceSheet(weekly, campus, school);
    rows[0].weeklyFees![0].amount = 999;
    expect(weekly.weeklyFees![0].amount).toBe(27.5);
    expect(rows[1].weeklyFees![0].amount).toBe(27.5);
  });

  it('lists each weekly fee once for the campus page', () => {
    expect(uniqueWeeklyFees(expandPriceSheet(weekly, campus, school))).toEqual([
      { label: 'Materyal ve teknoloji ücreti', amount: 27.5 },
      { label: 'Ders materyali (en fazla 24 hafta)', amount: 20, maxWeeks: 24 },
    ]);
    expect(uniqueWeeklyFees(expandPriceSheet(sheet, campus, school))).toEqual([]);
    expect(uniqueWeeklyFees([])).toEqual([]);
  });
});

describe('part-time courses and the "from" price', () => {
  const mixed = priceSheetSchema.parse({
    ...sheet,
    courses: [
      ...sheet.courses,
      { course: 'Saturday 5', partTime: true, bands: [{ weeksMin: 6, weeksMax: OPEN_ENDED_WEEKS, pricePerWeek: 70 }] },
    ],
  });
  const rows = expandPriceSheet(mixed, campus, school);
  const onlyPartTime = expandPriceSheet(
    priceSheetSchema.parse({ ...sheet, courses: [{ course: 'Saturday 5', partTime: true, bands: [{ weeksMin: 6, weeksMax: 30, pricePerWeek: 70 }, { weeksMin: 31, weeksMax: 40, pricePerWeek: 60 }] }] }),
    campus,
    school,
  );

  it('accepts partTime on a course only as a boolean and marks only those rows', () => {
    expect(priceSheetSchema.safeParse({ ...sheet, courses: [{ course: 'Saturday 5', partTime: 'yes', bands: [{ weeksMin: 1, weeksMax: 2, pricePerWeek: 5 }] }] }).success).toBe(false);
    expect(rows.filter((r) => r.partTime).map((r) => r.course)).toEqual(['Saturday 5']);
    expect(rows.filter((r) => !r.partTime)).toHaveLength(6);
    expect(rows.filter((r) => 'partTime' in r && r.partTime !== true)).toHaveLength(0);
    for (const row of rows) expect(priceRowSchema.safeParse(row).success, JSON.stringify(row)).toBe(true);
  });

  it('ignores part-time courses when a full-time course exists', () => {
    expect(rows.some((r) => r.pricePerWeek === 70)).toBe(true);
    expect(lowestWeekly(rows)).toMatchObject({ amount: 249 });
    expect(lowestWeekly(rows)?.row.partTime).toBeUndefined();
  });

  it('falls back to the part-time rows when a campus has nothing else', () => {
    expect(lowestWeekly(onlyPartTime)).toMatchObject({ amount: 60 });
  });

  it('applies the same rule to the list item and keeps the part-time rows in the table', () => {
    expect(listItem(campus, school, rows, { ingiltere: 'İngiltere' }).from).toMatchObject({ amount: 249 });
    expect(courseBands(rows).map((c) => c.course)).toContain('Saturday 5');
  });
});

describe('country comparison helpers', () => {
  const city2 = campusSchema.parse({ ...campus, id: 'test-school-brighton', city: 'brighton', cityName: 'Brighton', priceYear: 2026 });
  const sheet2 = priceSheetSchema.parse({
    campus: 'test-school-brighton',
    validFrom: '2026-01-01',
    validUntil: '2026-12-31',
    source: 'Test School, Prices 2026',
    extraFees: [],
    accommodation: [
      { type: 'Aile yanı, tek kişilik oda', perWeek: 300 },
      { type: 'Aile yanı, çift kişilik oda (iki kişi birlikte)', perWeek: 200 },
      { type: 'Öğrenci yurdu', perWeek: 500, weeksMin: 1, weeksMax: 1 },
      { type: 'Öğrenci yurdu', perWeek: 350, weeksMin: 2 },
      { type: 'Aparthotel, stüdyo', perWeek: 600 },
      { type: 'Gençlik oteli, tek kişilik', perWeek: 360 },
    ],
    courses: [
      { course: 'Standard (haftada 20 ders)', bands: [{ weeksMin: 1, weeksMax: 8, pricePerWeek: 200 }, { weeksMin: 9, weeksMax: 52, pricePerWeek: 100, after: { weeks: 8, total: 1600 } }] },
      { course: 'Premium (haftada 30 ders)', bands: [{ weeksMin: 1, weeksMax: 52, pricePerWeek: 300 }] },
      { course: 'Intensive 30, yurt paketi (haftada 30 ders)', bands: [{ weeksMin: 1, weeksMax: 52, pricePerWeek: 900 }] },
      { course: 'İngilizce Classic (haftada 20 ders)', bands: [{ weeksMin: 1, weeksMax: 52, pricePerWeek: 150 }] },
      { course: 'Evening (haftada 6 ders)', partTime: true, bands: [{ weeksMin: 1, weeksMax: 52, pricePerWeek: 50 }] },
    ],
  });
  const rows2 = expandPriceSheet(sheet2, city2, school);

  it('reads the weekly lesson count from a course name', () => {
    expect(lessonsPerWeek('Standard (haftada 20 ders)')).toBe(20);
    expect(lessonsPerWeek('Morning 20')).toBeNull();
  });

  it('takes the cheapest full-time weekly tuition at a stay length, step rows included', () => {
    expect(cheapestAt(rows2, 4)).toBe(150);
    expect(cheapestAt(rows2.filter((r) => !r.course.startsWith('İngilizce')), 12)).toBeCloseTo(2000 / 12, 2);
    expect(cheapestAt([], 4)).toBeNull();
  });

  it('builds one line per city with the span of the campuses and their price years', () => {
    const items = [listItem(campus, school, [], {}), listItem(city2, school, rows2, {})];
    const lines = cityCompare(items, rows2, (i) => (i.id === city2.id ? 'brighton' : 'londra'));
    expect(lines.map((l) => l.city)).toEqual(['londra', 'brighton']);
    expect(lines[0]).toMatchObject({ short: null, long: null, years: [2027] });
    expect(lines[1].short).toEqual({ min: 150, max: 150, currency: 'GBP' });
    expect(lines[1].years).toEqual([2026]);
  });

  it('groups group tuition by intensity without packages, part-time or other-language courses', () => {
    const lines = intensityCompare(rows2, ['İngilizce']);
    expect(lines.map((l) => [l.label, l.span.min, l.span.max, l.campuses])).toEqual([
      ['Standart: haftada 20 ders', 200, 200, 1],
      ['Çok yoğun: haftada 28-30 ders', 300, 300, 1],
    ]);
    expect(intensityCompare(rows2)[0].span.min).toBe(150);
  });

  it('groups accommodation by kind for the stay length and skips prices for two people together', () => {
    expect(stayCompare(rows2).map((l) => [l.label, l.span.min, l.span.max])).toEqual([
      ['Aile yanı', 300, 300],
      ['Öğrenci yurdu, kampüs apartmanı', 350, 350],
      ['Aparthotel, stüdyo, özel oda', 600, 600],
      ['Hostel, gençlik oteli, otel', 360, 360],
    ]);
    expect(stayCompare(rows2, 1).find((l) => l.label.startsWith('Öğrenci'))?.span.min).toBe(500);
    expect(stayCompare([])).toEqual([]);
  });
});

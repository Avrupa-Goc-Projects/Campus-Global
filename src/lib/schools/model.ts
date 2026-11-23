// Pure helpers behind the school pages (T14 campus page, T15 list pages, SchoolList blocks): URLs,
// price table shaping, grouping and "other schools" lookups. No Astro, no IO: unit tested in tests/schools-model.test.ts.
import { formatIso, perWeekAt, stayCovers, type Currency, type PriceRow, type Stay, type Step, type WeeklyFee } from '@/components/tools/price-math';
import type { CampusRecord, SchoolRecord } from './schema';
import { OPEN_ENDED_WEEKS } from './sheets';

/** The list of every campus, grouped by country and city (T15). */
export const INDEX_PATH = '/dil-okullari/okullar/';

/**
 * Words that already own a second-level `/dil-okullari/{word}/` URL, plus the brand section. A city slug
 * (third segment of a campus path) must never be one of them, and the data test also rejects every country id.
 */
export const RESERVED_SLUGS: ReadonlySet<string> = new Set([
  'fiyatlar',
  'sartlar',
  'kurslar',
  'akademik-yil',
  'danismanlik-destegi',
  'malta-avantaj',
  'ogretmen-egitimi',
  'telc-hazirlik',
  'universiteye-hazirlik',
  'okullar',
]);

/** `/dil-okullari/{country}/{city}/{school}/` */
export function campusPath(campus: Pick<CampusRecord, 'country' | 'city' | 'school'>): string {
  return `/dil-okullari/${campus.country}/${campus.city}/${campus.school}/`;
}

/** `/dil-okullari/okullar/{school}/`: the brand page, only for a brand with two or more campuses. */
export function brandPath(schoolId: string): string {
  return `${INDEX_PATH}${schoolId}/`;
}

/** The brand page path for a brand with two or more campuses, otherwise null (only such a brand has a brand page). */
export function brandPagePath(campuses: readonly CampusRecord[], schoolId: string): string | null {
  return campuses.filter((c) => c.school === schoolId).length >= 2 ? brandPath(schoolId) : null;
}

/**
 * The visible notice for a price list that is past its `validUntil` (`today` and the end date are ISO dates; the last
 * valid day is still valid), or null. The caller passes the build date, so tests need no clock.
 */
export function expiredNotice(validUntil: string, today: string): string | null {
  if (validUntil >= today) return null;
  return `Okulun bu fiyat listesi ${formatIso(validUntil)} tarihine kadar geçerliydi. Güncel fiyatı bize sor, okuldan senin için yazılı olarak isteyelim.`;
}

/** "1-3 hafta", "4 hafta", "24+ hafta" (a band that ends at OPEN_ENDED_WEEKS is open-ended). */
export function bandLabel(weeksMin: number, weeksMax: number): string {
  if (weeksMax >= OPEN_ENDED_WEEKS) return `${weeksMin}+ hafta`;
  return weeksMin === weeksMax ? `${weeksMin} hafta` : `${weeksMin}-${weeksMax} hafta`;
}

/** Column label of a step band: its price is added for each week from `weeksMin` on ("9. haftadan itibaren her ek hafta"). */
export function stepLabel(weeksMin: number, weeksMax: number): string {
  return weeksMax >= OPEN_ENDED_WEEKS ? `${weeksMin}. haftadan itibaren her ek hafta` : `${weeksMin}-${weeksMax}. haftalarda her ek hafta`;
}

export interface LowestPrice {
  amount: number;
  currency: Currency;
  row: PriceRow;
  /** Set when the row uses the step formula: `amount` is what a stay of this many weeks costs per week. */
  weeks?: number;
}

/**
 * The cheapest weekly tuition among the rows ("from" price), or null without rows. Part-time courses
 * (a Saturday or evening course) are skipped while the campus has a full-time one, so "from" does not
 * quote a few lessons a week next to a full-time brand. A step-formula row counts with what its longest stay
 * costs per week (never its price per additional week, which no stay reaches).
 */
export function lowestWeekly(rows: readonly PriceRow[]): LowestPrice | null {
  const fullTime = rows.filter((row) => !row.partTime);
  let best: LowestPrice | null = null;
  for (const row of fullTime.length > 0 ? fullTime : rows) {
    const amount = perWeekAt(row, row.weeksMax);
    if (!best || amount < best.amount) best = { amount, currency: row.currency, row, ...(row.after ? { weeks: row.weeksMax } : {}) };
  }
  return best;
}

/** The stay length a "from" price belongs to: "24+ hafta", or "60 hafta" for a step-formula row. */
export function lowestLabel(low: LowestPrice): string {
  return low.weeks !== undefined ? `${low.weeks} hafta` : bandLabel(low.row.weeksMin, low.row.weeksMax);
}

export interface BandColumn {
  weeksMin: number;
  weeksMax: number;
  label: string;
  /** A step band: the cells are prices per additional week (see Step), not what a stay costs per week. */
  step?: boolean;
}

export interface CourseLine {
  course: string;
  /** Weekly price per band column, same order as the group's `bands`. */
  prices: number[];
}

export interface CourseGroup {
  bands: BandColumn[];
  courses: CourseLine[];
}

/**
 * Price table groups: courses whose week bands are identical share one table (rows = courses, columns =
 * bands); a course with other bands starts the next group. Courses and groups keep first-seen order.
 */
export function courseGroups(rows: readonly PriceRow[]): CourseGroup[] {
  const byCourse = new Map<string, PriceRow[]>();
  for (const row of rows) byCourse.set(row.course, [...(byCourse.get(row.course) ?? []), row]);
  const groups = new Map<string, CourseGroup>();
  for (const [course, courseRows] of byCourse) {
    const sorted = [...courseRows].sort((a, b) => a.weeksMin - b.weeksMin);
    const key = sorted.map((r) => `${r.weeksMin}-${r.weeksMax}${r.after ? 's' : ''}`).join('|');
    const column = (r: PriceRow): BandColumn =>
      r.after
        ? { weeksMin: r.weeksMin, weeksMax: r.weeksMax, label: stepLabel(r.weeksMin, r.weeksMax), step: true }
        : { weeksMin: r.weeksMin, weeksMax: r.weeksMax, label: bandLabel(r.weeksMin, r.weeksMax) };
    const group = groups.get(key) ?? ({ bands: sorted.map(column), courses: [] } as CourseGroup);
    group.courses.push({ course, prices: sorted.map((r) => r.pricePerWeek) });
    groups.set(key, group);
  }
  return [...groups.values()];
}

export interface CourseBands {
  course: string;
  bands: Array<{ weeksMin: number; weeksMax: number; pricePerWeek: number; openEnded: boolean; after?: Step }>;
}

/** Each course with its bands in ascending order (the JSON-LD input); courses keep first-seen order. */
export function courseBands(rows: readonly PriceRow[]): CourseBands[] {
  const byCourse = new Map<string, PriceRow[]>();
  for (const row of rows) byCourse.set(row.course, [...(byCourse.get(row.course) ?? []), row]);
  return [...byCourse].map(([course, list]) => ({
    course,
    bands: [...list]
      .sort((a, b) => a.weeksMin - b.weeksMin)
      .map((r) => ({ weeksMin: r.weeksMin, weeksMax: r.weeksMax, pricePerWeek: r.pricePerWeek, openEnded: r.weeksMax >= OPEN_ENDED_WEEKS, ...(r.after ? { after: { ...r.after } } : {}) })),
  }));
}

export interface SummaryLine {
  course: string;
  short: { label: string; price: number };
  long: { label: string; price: number };
}

/**
 * One line per course for the country price table: the shortest and the longest stay band. A step band is shown with
 * what its longest stay costs per week ("60 hafta"), since its own price is per additional week.
 */
export function summaryLines(rows: readonly PriceRow[]): SummaryLine[] {
  return courseBands(rows).map(({ course, bands }) => {
    const line = (b: CourseBands['bands'][number], end: 'short' | 'long') =>
      b.after
        ? { label: `${end === 'short' ? b.weeksMin : b.weeksMax} hafta`, price: perWeekAt(b, end === 'short' ? b.weeksMin : b.weeksMax) }
        : { label: bandLabel(b.weeksMin, b.weeksMax), price: b.pricePerWeek };
    return { course, short: line(bands[0], 'short'), long: line(bands[bands.length - 1], 'long') };
  });
}

/** One-off fees of the rows, each name and amount once. */
export function uniqueFees(rows: readonly PriceRow[]): Array<{ name: string; amount: number }> {
  const seen = new Map<string, { name: string; amount: number }>();
  for (const fee of rows.flatMap((r) => r.extraFees)) seen.set(`${fee.name}|${fee.amount}`, fee);
  return [...seen.values()];
}

/** Mandatory weekly fees of the rows, each label, amount and cap once. */
export function uniqueWeeklyFees(rows: readonly PriceRow[]): WeeklyFee[] {
  const seen = new Map<string, WeeklyFee>();
  for (const fee of rows.flatMap((r) => r.weeklyFees ?? [])) seen.set(`${fee.label}|${fee.amount}|${fee.maxWeeks ?? ''}`, fee);
  return [...seen.values()];
}

/** The mandatory fees outside the calculator total, each label once. */
export function uniqueNotIncluded(rows: readonly PriceRow[]): string[] {
  return [...new Set(rows.flatMap((r) => r.notIncluded ?? []))];
}

/** Accommodation options of the rows, each type, weekly price and stay-length bounds once. */
export function uniqueAccommodation(rows: readonly PriceRow[]): Stay[] {
  const seen = new Map<string, Stay>();
  for (const stay of rows.flatMap((r) => r.accommodation)) seen.set(`${stay.type}|${stay.perWeek}|${stay.weeksMin ?? ''}|${stay.weeksMax ?? ''}|${stay.after ? `${stay.after.weeks}:${stay.after.total}` : ''}`, stay);
  return [...seen.values()];
}

/** Accommodation entries grouped by type, in order of first appearance (a type with week bands becomes one group). */
export function groupStays(stays: readonly Stay[]): Array<{ type: string; entries: Stay[] }> {
  const groups = new Map<string, Stay[]>();
  for (const stay of stays) groups.set(stay.type, [...(groups.get(stay.type) ?? []), stay]);
  return [...groups].map(([type, entries]) => ({ type, entries }));
}

export interface CampusFilter {
  country?: string;
  city?: string;
  school?: string;
}

/** Campuses matching every given field, in input order. */
export function campusesWhere(campuses: readonly CampusRecord[], filter: CampusFilter): CampusRecord[] {
  return campuses.filter(
    (c) =>
      (filter.country === undefined || c.country === filter.country) &&
      (filter.city === undefined || c.city === filter.city) &&
      (filter.school === undefined || c.school === filter.school),
  );
}

/** What a school list shows per campus (SchoolList block, T15 pages, the price summary table). */
export interface SchoolListItem {
  id: string;
  path: string;
  name: string;
  cityName: string;
  countryName: string;
  /** Cheapest weekly tuition of the campus, null when the campus has no price row yet. */
  from: LowestPrice | null;
  priceYear: number;
}

/** One list item. `rows` are the price rows of this campus only. */
export function listItem(campus: CampusRecord, school: SchoolRecord, rows: readonly PriceRow[], countryNames: Readonly<Record<string, string>>): SchoolListItem {
  return {
    id: campus.id,
    path: campusPath(campus),
    name: school.name,
    cityName: campus.cityName,
    countryName: countryNames[campus.country] ?? campus.country,
    from: lowestWeekly(rows),
    priceYear: campus.priceYear,
  };
}

export interface CityGroup {
  city: string;
  cityName: string;
  campuses: CampusRecord[];
}

export interface CountryGroup {
  country: string;
  countryName: string;
  cities: CityGroup[];
}

const byTurkish = (a: string, b: string) => a.localeCompare(b, 'tr');

/** Campuses grouped by country, then city, both in Turkish alphabetical order; campuses keep input order. */
export function groupCampuses(campuses: readonly CampusRecord[], countryNames: Readonly<Record<string, string>>): CountryGroup[] {
  const countries = new Map<string, Map<string, CityGroup>>();
  for (const campus of campuses) {
    const cities = countries.get(campus.country) ?? new Map<string, CityGroup>();
    const group = cities.get(campus.city) ?? { city: campus.city, cityName: campus.cityName, campuses: [] };
    group.campuses.push(campus);
    cities.set(campus.city, group);
    countries.set(campus.country, cities);
  }
  return [...countries.entries()]
    .map(([country, cities]) => ({
      country,
      countryName: countryNames[country] ?? country,
      cities: [...cities.values()].sort((a, b) => byTurkish(a.cityName, b.cityName)),
    }))
    .sort((a, b) => byTurkish(a.countryName, b.countryName));
}

/** The other campuses of the same city, and those of the same country in other cities. */
export function otherCampuses(campuses: readonly CampusRecord[], campus: CampusRecord): { sameCity: CampusRecord[]; sameCountry: CampusRecord[] } {
  const rest = campuses.filter((c) => c.id !== campus.id && c.country === campus.country);
  return { sameCity: rest.filter((c) => c.city === campus.city), sameCountry: rest.filter((c) => c.city !== campus.city) };
}

/** Stay length the country comparison tables quote weekly prices for (the calculator's default stay). */
export const COMPARE_WEEKS = 4;

/** A min-max span of weekly prices (same currency); `min === max` when only one price exists. */
export interface PriceSpan {
  min: number;
  max: number;
  currency: Currency;
}

const spanOf = (prices: readonly number[], currency: Currency): PriceSpan | null =>
  prices.length > 0 ? { min: Math.min(...prices), max: Math.max(...prices), currency } : null;

/** Full-time rows that serve a stay of `weeks` (part-time courses never count in a comparison). */
const fullTimeAt = (rows: readonly PriceRow[], weeks: number) => rows.filter((r) => !r.partTime && weeks >= r.weeksMin && weeks <= r.weeksMax);

/** The cheapest full-time weekly tuition of one campus for a stay of `weeks`, or null. */
export function cheapestAt(rows: readonly PriceRow[], weeks: number): number | null {
  const prices = fullTimeAt(rows, weeks).map((r) => perWeekAt(r, weeks));
  return prices.length > 0 ? Math.min(...prices) : null;
}

export interface CityCompareLine {
  city: string;
  cityName: string;
  schools: SchoolListItem[];
  /** Cheapest full-time weekly tuition of each campus at COMPARE_WEEKS: from the cheapest to the dearest campus. */
  short: PriceSpan | null;
  /** The lowest "from" price of the city (long stay) and the stay length it belongs to. */
  long: (LowestPrice & { label: string }) | null;
  /** Price list years of the city's campuses, ascending. */
  years: number[];
}

/**
 * One line per city of a country hub's comparison table, cities in the order of `items` (schoolItemsFor sorts by
 * city). `rows` are every price row; a campus without rows is listed but adds no price. Mixed currencies in a city
 * leave its spans empty rather than compare euros with pounds.
 */
export function cityCompare(items: readonly SchoolListItem[], rows: readonly PriceRow[], cityOf: (item: SchoolListItem) => string, weeks = COMPARE_WEEKS): CityCompareLine[] {
  const cities = new Map<string, CityCompareLine>();
  for (const item of items) {
    const city = cityOf(item);
    const line = cities.get(city) ?? { city, cityName: item.cityName, schools: [], short: null, long: null, years: [] };
    line.schools.push(item);
    cities.set(city, line);
  }
  for (const line of cities.values()) {
    const mine = rows.filter((r) => line.schools.some((s) => s.id === r.campus));
    const currencies = new Set(mine.map((r) => r.currency));
    line.years = [...new Set(line.schools.map((s) => s.priceYear))].sort((a, b) => a - b);
    if (currencies.size !== 1) continue;
    const currency = mine[0].currency;
    const perCampus = line.schools.flatMap((s) => {
      const p = cheapestAt(mine.filter((r) => r.campus === s.id), weeks);
      return p === null ? [] : [p];
    });
    line.short = spanOf(perCampus, currency);
    const low = lowestWeekly(mine);
    line.long = low ? { ...low, label: lowestLabel(low) } : null;
  }
  return [...cities.values()];
}

/** Weekly lesson count written in a course name ("Standard (haftada 20 ders)"), or null. */
export function lessonsPerWeek(course: string): number | null {
  const m = /haftada\s+(\d+)\s+ders/i.exec(course);
  return m ? Number(m[1]) : null;
}

/** Intensity bands of the comparison table: lessons per week. */
export const INTENSITY_BANDS: ReadonlyArray<{ min: number; max: number; label: string }> = [
  { min: 20, max: 20, label: 'Standart: haftada 20 ders' },
  { min: 21, max: 26, label: 'Yoğun: haftada 24-25 ders' },
  { min: 27, max: 40, label: 'Çok yoğun: haftada 28-30 ders' },
];

/** Courses left out of the intensity table: accommodation packages (the price is not tuition alone) and one-to-one courses. */
const notGroupTuition = /paket|birebir/i;

export interface IntensityLine {
  label: string;
  /** Weekly tuition at COMPARE_WEEKS across the campuses' courses of this band. */
  span: PriceSpan;
  /** Campuses that offer a course of this band. */
  campuses: number;
}

/**
 * Weekly group tuition by intensity (lessons per week read from the course name) at `weeks`, across the given
 * campuses. Skips part-time courses, packages, one-to-one courses and courses whose name starts with one of
 * `otherLanguages`. A band without a course is left out; mixed currencies give no lines.
 */
export function intensityCompare(rows: readonly PriceRow[], otherLanguages: readonly string[] = [], weeks = COMPARE_WEEKS): IntensityLine[] {
  const usable = fullTimeAt(rows, weeks).filter((r) => !notGroupTuition.test(r.course) && !otherLanguages.some((l) => r.course.startsWith(l)));
  if (new Set(usable.map((r) => r.currency)).size !== 1) return [];
  const currency = usable[0].currency;
  return INTENSITY_BANDS.flatMap((band) => {
    const inBand = usable.filter((r) => {
      const n = lessonsPerWeek(r.course);
      return n !== null && n >= band.min && n <= band.max;
    });
    const span = spanOf(inBand.map((r) => perWeekAt(r, weeks)), currency);
    return span ? [{ label: band.label, span, campuses: new Set(inBand.map((r) => r.campus)).size }] : [];
  });
}

/** Accommodation kinds of the comparison table, matched on the type text in this order (first match wins). */
export const STAY_KINDS: ReadonlyArray<{ label: string; test: RegExp }> = [
  { label: 'Aile yanı', test: /aile yanı/i },
  { label: 'Öğrenci yurdu, kampüs apartmanı', test: /yurdu|kampüs apartmanı/i },
  { label: 'Aparthotel, stüdyo, özel oda', test: /aparthotel|stüdyo|özel oda/i },
  { label: 'Hostel, gençlik oteli, otel', test: /hostel|otel/i },
];

/** Prices that only hold for two people booking together are not what one student pays alone. */
const sharedWithCompanion = /iki kişi|birlikte/i;

export interface StayLine {
  label: string;
  span: PriceSpan;
  campuses: number;
}

/**
 * Weekly accommodation price by kind for a stay of `weeks`, across the given campuses: every entry that serves
 * that stay (all seasons), except prices for two people travelling together. Mixed currencies give no lines.
 */
export function stayCompare(rows: readonly PriceRow[], weeks = COMPARE_WEEKS): StayLine[] {
  const byCampus = new Map<string, Stay[]>();
  for (const row of rows) if (row.campus) byCampus.set(row.campus, [...(byCampus.get(row.campus) ?? []), ...row.accommodation]);
  const currency = rows[0]?.currency;
  if (!currency || new Set(rows.map((r) => r.currency)).size !== 1) return [];
  return STAY_KINDS.flatMap((kind) => {
    const prices: number[] = [];
    const campuses = new Set<string>();
    for (const [campus, stays] of byCampus) {
      for (const stay of stays) {
        if (sharedWithCompanion.test(stay.type) || !stayCovers(stay, weeks)) continue;
        if (STAY_KINDS.find((k) => k.test.test(stay.type)) !== kind) continue;
        prices.push(perWeekAt({ pricePerWeek: stay.perWeek, after: stay.after }, weeks));
        campuses.add(campus);
      }
    }
    const span = spanOf(prices, currency);
    return span ? [{ label: kind.label, span, campuses: campuses.size }] : [];
  });
}

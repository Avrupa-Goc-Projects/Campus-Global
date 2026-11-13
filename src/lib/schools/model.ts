// Pure helpers behind the school pages (T14 campus page, T15 list pages, SchoolList blocks): URLs,
// price table shaping, grouping and "other schools" lookups. No Astro, no IO: unit tested in tests/schools-model.test.ts.
import { formatIso, perWeekAt, type Currency, type PriceRow, type Stay, type Step, type WeeklyFee } from '@/components/tools/price-math';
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

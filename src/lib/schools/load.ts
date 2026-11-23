// Build-time access to the school database: brands, campuses and every price row (hand-typed priceMatrix
// rows plus the expanded priceSheets). One cached read per build process; a broken link between the
// collections throws, so a typo in a campus or sheet fails `astro build` (the data test says why earlier).
import { getCollection } from 'astro:content';
import type { Currency, PriceRow } from '@/components/tools/price-math';
import countries from '@/data/countries.json';
import type { CampusRecord, SchoolRecord } from './schema';
import { campusesWhere, cityCompare, intensityCompare, listItem, stayCompare, summaryLines, type CampusFilter, type CityCompareLine, type IntensityLine, type SchoolListItem, type StayLine, type SummaryLine } from './model';
import { expandPriceSheet, sheetProblems } from './sheets';

export interface SchoolData {
  schools: SchoolRecord[];
  campuses: CampusRecord[];
  /** Every real price row of the site. */
  rows: PriceRow[];
}

const iso = (d: Date | string): string => (typeof d === 'string' ? d : d.toISOString().slice(0, 10));
let cached: Promise<SchoolData> | null = null;

async function read(): Promise<SchoolData> {
  const schools = (await getCollection('schools')).map((e) => e.data);
  const campuses = (await getCollection('campuses')).map((e) => e.data);
  const matrix: PriceRow[] = (await getCollection('priceMatrix')).map(({ data }) => ({
    ...data,
    validFrom: iso(data.validFrom),
    validUntil: iso(data.validUntil),
  }));

  const rows = [...matrix];
  for (const { data: sheet } of await getCollection('priceSheets')) {
    const problems = sheetProblems(sheet);
    if (problems.length > 0) throw new Error(problems.join('\n'));
    const campus = campuses.find((c) => c.id === sheet.campus);
    if (!campus) throw new Error(`price sheet "${sheet.campus}": no campus with that id`);
    const school = schools.find((s) => s.id === campus.school);
    if (!school) throw new Error(`campus "${campus.id}": no school with id "${campus.school}"`);
    rows.push(...expandPriceSheet(sheet, campus, school));
  }
  for (const campus of campuses) {
    if (!schools.some((s) => s.id === campus.school)) throw new Error(`campus "${campus.id}": no school with id "${campus.school}"`);
  }
  return { schools, campuses, rows };
}

/** Schools, campuses and price rows of this build. */
export function loadSchoolData(): Promise<SchoolData> {
  cached ??= read();
  return cached;
}

/** The real price rows the calculator and the price tables use. */
export async function loadPriceRows(): Promise<PriceRow[]> {
  return (await loadSchoolData()).rows;
}

const COUNTRY_NAMES: Record<string, string> = Object.fromEntries((countries as Array<{ id: string; nameTr: string }>).map((c) => [c.id, c.nameTr]));
const byTurkish = (a: string, b: string) => a.localeCompare(b, 'tr');

/** List items of the campuses matching the filter, ordered by country, city and school name. */
export async function schoolItemsFor(filter: CampusFilter = {}): Promise<SchoolListItem[]> {
  const { schools, campuses, rows } = await loadSchoolData();
  return campusesWhere(campuses, filter)
    .map((campus) => {
      const school = schools.find((s) => s.id === campus.school);
      if (!school) throw new Error(`campus "${campus.id}": no school with id "${campus.school}"`);
      return listItem(campus, school, rows.filter((r) => r.campus === campus.id), COUNTRY_NAMES);
    })
    .sort((a, b) => byTurkish(a.countryName, b.countryName) || byTurkish(a.cityName, b.cityName) || byTurkish(a.name, b.name));
}

export interface PriceEntry {
  item: SchoolListItem;
  currency: Currency;
  checked?: string;
  sourceUrl?: string;
  lines: SummaryLine[];
}

/** Country price page table input: one entry per campus that has price rows, same order as schoolItemsFor(). */
export async function schoolPriceEntriesFor(filter: CampusFilter = {}): Promise<PriceEntry[]> {
  const { rows } = await loadSchoolData();
  const items = await schoolItemsFor(filter);
  return items.flatMap((item) => {
    const mine = rows.filter((r) => r.campus === item.id);
    if (mine.length === 0) return [];
    return [{ item, currency: mine[0].currency, checked: mine[0].checked, sourceUrl: mine[0].sourceUrl, lines: summaryLines(mine) }];
  });
}

export interface CountryCompare {
  cities: CityCompareLine[];
  intensity: IntensityLine[];
  stays: StayLine[];
  /** ISO dates the country's price rows were last checked, oldest and newest. */
  checked: { first: string; last: string } | null;
}

/**
 * Country hub comparison (DetailPage `sections.compare`): cities, tuition by intensity and accommodation by kind,
 * all computed from the same price rows as the campus pages. `otherLanguages` are course-name prefixes left out of
 * the intensity table (the English courses of a German school on the German hub).
 */
export async function countryCompareFor(country: string, otherLanguages: readonly string[] = []): Promise<CountryCompare> {
  const { campuses, rows } = await loadSchoolData();
  const items = await schoolItemsFor({ country });
  const ids = new Set(items.map((i) => i.id));
  const mine = rows.filter((r) => r.campus && ids.has(r.campus));
  const cityById = new Map(campuses.map((c) => [c.id, c.city]));
  const dates = mine.flatMap((r) => (r.checked ? [r.checked] : [])).sort();
  return {
    cities: cityCompare(items, mine, (item) => cityById.get(item.id) ?? item.cityName),
    intensity: intensityCompare(mine, otherLanguages),
    stays: stayCompare(mine),
    checked: dates.length > 0 ? { first: dates[0], last: dates[dates.length - 1] } : null,
  };
}

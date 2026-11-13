// Language-school price calculator: pure rules (no DOM, no Astro). Used by PriceCalculator.astro
// (first HTML), src/scripts/price-calc.ts (live updates) and tests/wp15-tools.test.ts.
//
// Data: rows of the `priceMatrix` collection (plan 7 schema). The real matrix is a client gap (Q4,
// gap key `price-matrix`); until it exists the preview shows the labelled sample in price-sample.ts.
//
// Model (AG T1 skeleton, plan 11.5):
//   tuition       = pricePerWeek * weeks, or for a step band (`after`, a school that prices "first N weeks T, each
//                   additional week X") after.total + pricePerWeek * (weeks - after.weeks)
//   accommodation = perWeek(type, weeks) * weeks (or the same step formula), only when a type is chosen; an entry may
//                   carry weeksMin / weeksMax, and a type with no entry for the chosen weeks is not offered and not quoted
//   fees          = sum of the row's one-off extraFees
//   weekly fees   = sum of the row's weeklyFees, each amount x weeks (x maxWeeks when the school caps it)
//   total         = tuition + accommodation + fees + weekly fees, in the row's own currency (no FX
//                   conversion: the row's `fxPolicy` text is shown instead)
// "School: any" picks the cheapest matching row (among rows in one currency). A selection that no row can serve gives null.

export type Currency = 'EUR' | 'GBP' | 'USD' | 'CAD' | 'AUD';

/** A mandatory fee per week of study; `maxWeeks` is the school's cap (the fee stops after that many weeks). */
export interface WeeklyFee {
  label: string;
  amount: number;
  maxWeeks?: number;
}

/**
 * The school's step formula for a band or an accommodation entry: the first `weeks` weeks cost `total` together and
 * each further week costs the entry's own weekly price ("First 2 weeks 780, each additional week 300"). The entry then
 * starts at week `weeks + 1`; the weekly price is a price per additional week, not what a stay costs per week.
 */
export interface Step {
  weeks: number;
  total: number;
}

/** One accommodation option; `weeksMin` / `weeksMax` (inclusive) limit the stay lengths it serves, both optional. */
export interface Stay {
  type: string;
  perWeek: number;
  weeksMin?: number;
  weeksMax?: number;
  /** Step formula: `perWeek` is then the price of each week after the first `after.weeks`. */
  after?: Step;
}

export interface PriceRow {
  /** countries.json id, e.g. `malta`. */
  country: string;
  city: string;
  school: string;
  /** Course intensity label, e.g. "Genel İngilizce, 20 ders". */
  course: string;
  weeksMin: number;
  weeksMax: number;
  pricePerWeek: number;
  /** Step formula: `pricePerWeek` is then the price of each week after the first `after.weeks` (see Step). */
  after?: Step;
  currency: Currency;
  accommodation: Stay[];
  extraFees: Array<{ name: string; amount: number }>;
  /** Mandatory fees charged per week (materials, insurance, facility); optional so hand-typed rows stay valid. */
  weeklyFees?: WeeklyFee[];
  /** Mandatory fees the total cannot hold (labels with the school's amount); the result lists them under the total. */
  notIncluded?: string[];
  /** Part-time, evening or Saturday course: "from" prices skip it while a full-time course exists. */
  partTime?: boolean;
  fxPolicy: string;
  /** ISO date (YYYY-MM-DD). */
  validFrom: string;
  validUntil: string;
  source: string;
  /** Campus id (src/content/campuses) the row belongs to; lets a campus page pin the calculator. */
  campus?: string;
  /** The school's own price list the row was read from. */
  sourceUrl?: string;
  /** ISO date the figure was last checked against `sourceUrl`. */
  checked?: string;
  /** True for the preview sample rows only; the result labels them "ÖRNEK VERİ". */
  sample?: boolean;
}

export interface Selection {
  country: string;
  city: string;
  /** School name, or `any` for the cheapest partner. */
  school: string;
  course: string;
  weeks: number;
  /** Accommodation type, or `none`. */
  accommodation: string;
}

export const ANY_SCHOOL = 'any';
export const NO_ACCOMMODATION = 'none';
export const DEFAULT_WEEKS = 4;

export interface Quote {
  row: PriceRow;
  weeks: number;
  /** What the stay costs per week in tuition (tuition / weeks, to the cent). */
  weeklyTuition: number;
  tuition: number;
  /** Set when the row uses the step formula: tuition = step.total + extraWeeks x row.pricePerWeek. */
  tuitionStep: StepLine | null;
  accommodationType: string | null;
  /** The entry's weekly price (for a step entry: the price of each additional week). */
  accommodationPerWeek: number;
  accommodationTotal: number;
  /** Set when the accommodation entry uses the step formula. */
  accommodationStep: StepLine | null;
  fees: Array<{ name: string; amount: number }>;
  feesTotal: number;
  /** Each weekly fee with the weeks it was charged for (capped by maxWeeks) and its total. */
  weeklyFees: Array<{ label: string; amount: number; weeks: number; total: number }>;
  weeklyFeesTotal: number;
  total: number;
  /** total / weeks, fees included. */
  weeklyAverage: number;
  currency: Currency;
}

export interface Options {
  countries: string[];
  cities: string[];
  schools: string[];
  courses: string[];
  weeksMin: number;
  weeksMax: number;
  accommodations: string[];
}

/** A step-formula line of a quote: the first `weeks` weeks at `total`, then `extraWeeks` weeks at the weekly price. */
export interface StepLine {
  weeks: number;
  total: number;
  extraWeeks: number;
}

const unique = <T>(list: T[]): T[] => [...new Set(list)];
const cents = (n: number): number => Math.round(n * 100) / 100;

/** The price of `weeks` weeks at `perWeek`, or by the school's step formula when `after` is set (see Step). */
export function stepTotal(perWeek: number, weeks: number, after?: Step): number {
  return after ? cents(after.total + perWeek * (weeks - after.weeks)) : perWeek * weeks;
}

/** Tuition of a row for a stay of `weeks` weeks. */
export const tuitionFor = (row: Pick<PriceRow, 'pricePerWeek' | 'after'>, weeks: number): number => stepTotal(row.pricePerWeek, weeks, row.after);

/** What a stay of `weeks` weeks costs per week in tuition, to the cent (the row's weekly price unless it uses a step). */
export const perWeekAt = (row: Pick<PriceRow, 'pricePerWeek' | 'after'>, weeks: number): number => (row.after ? cents(tuitionFor(row, weeks) / weeks) : row.pricePerWeek);

const stepLine = (after: Step | undefined, weeks: number): StepLine | null => (after ? { weeks: after.weeks, total: after.total, extraWeeks: weeks - after.weeks } : null);

/** True when the entry serves a stay of this many weeks (a missing bound is open). */
export const stayCovers = (stay: Stay, weeks: number): boolean => (stay.weeksMin === undefined || weeks >= stay.weeksMin) && (stay.weeksMax === undefined || weeks <= stay.weeksMax);

/** The entry of an accommodation type that serves this stay length, or undefined. */
export const stayFor = (row: Pick<PriceRow, 'accommodation'>, type: string, weeks: number): Stay | undefined => row.accommodation.find((a) => a.type === type && stayCovers(a, weeks));

function rowsFor(rows: readonly PriceRow[], sel: Pick<Selection, 'country'> & Partial<Selection>): PriceRow[] {
  return rows.filter(
    (r) =>
      r.country === sel.country &&
      (sel.city === undefined || r.city === sel.city) &&
      (sel.school === undefined || sel.school === ANY_SCHOOL || r.school === sel.school) &&
      (sel.course === undefined || r.course === sel.course),
  );
}

/** What the controls can offer for a selection (each list narrows by the choices above it). */
export function optionsFor(rows: readonly PriceRow[], sel: Selection): Options {
  const byCountry = rowsFor(rows, { country: sel.country });
  const byCity = rowsFor(rows, { country: sel.country, city: sel.city });
  const bySchool = rowsFor(rows, { country: sel.country, city: sel.city, school: sel.school });
  const byCourse = rowsFor(rows, { country: sel.country, city: sel.city, school: sel.school, course: sel.course });
  const weekRows = byCourse.length > 0 ? byCourse : bySchool;
  return {
    countries: unique(rows.map((r) => r.country)),
    cities: unique(byCountry.map((r) => r.city)),
    schools: unique(byCity.map((r) => r.school)),
    courses: unique(bySchool.map((r) => r.course)),
    weeksMin: weekRows.length ? Math.min(...weekRows.map((r) => r.weeksMin)) : DEFAULT_WEEKS,
    weeksMax: weekRows.length ? Math.max(...weekRows.map((r) => r.weeksMax)) : DEFAULT_WEEKS,
    accommodations: unique(byCourse.flatMap((r) => r.accommodation.filter((a) => stayCovers(a, sel.weeks)).map((a) => a.type))),
  };
}

/**
 * Repairs a selection so every field is valid for the rows (a changed country resets the city, and
 * so on down the list). Returns the first valid selection when the input matches nothing.
 */
export function normalizeSelection(rows: readonly PriceRow[], input: Partial<Selection>): Selection {
  if (rows.length === 0) {
    return { country: '', city: '', school: ANY_SCHOOL, course: '', weeks: DEFAULT_WEEKS, accommodation: NO_ACCOMMODATION };
  }
  const countries = unique(rows.map((r) => r.country));
  const country = input.country && countries.includes(input.country) ? input.country : countries[0];
  const cities = unique(rowsFor(rows, { country }).map((r) => r.city));
  const city = input.city && cities.includes(input.city) ? input.city : cities[0];
  const schools = unique(rowsFor(rows, { country, city }).map((r) => r.school));
  const school = input.school && (input.school === ANY_SCHOOL || schools.includes(input.school)) ? input.school : ANY_SCHOOL;
  const courses = unique(rowsFor(rows, { country, city, school }).map((r) => r.course));
  const course = input.course && courses.includes(input.course) ? input.course : courses[0];
  const base: Selection = { country, city, school, course, weeks: DEFAULT_WEEKS, accommodation: NO_ACCOMMODATION };
  const range = optionsFor(rows, base);
  const wanted = Number.isFinite(input.weeks) ? Math.round(input.weeks as number) : DEFAULT_WEEKS;
  const weeks = Math.min(Math.max(wanted, range.weeksMin), range.weeksMax);
  // The accommodation list depends on the stay length, so it is read after the weeks are final.
  const stays = optionsFor(rows, { ...base, weeks }).accommodations;
  const accommodation = input.accommodation && input.accommodation !== NO_ACCOMMODATION && stays.includes(input.accommodation) ? input.accommodation : NO_ACCOMMODATION;
  return { ...base, weeks, accommodation };
}

/** The quote for a selection: the cheapest row that serves it, or null. */
export function quote(rows: readonly PriceRow[], sel: Selection): Quote | null {
  const candidates = rowsFor(rows, sel).filter(
    (r) =>
      sel.weeks >= r.weeksMin &&
      sel.weeks <= r.weeksMax &&
      (sel.accommodation === NO_ACCOMMODATION || stayFor(r, sel.accommodation, sel.weeks) !== undefined),
  );
  let best: Quote | null = null;
  // "Any school" compares totals, so only rows in one currency (that of the first candidate) take part.
  for (const row of candidates.filter((r) => r.currency === candidates[0].currency)) {
    const q = priceRow(row, sel.weeks, sel.accommodation);
    if (!best || q.total < best.total) best = q;
  }
  return best;
}

/** Prices one row for a number of weeks and an accommodation type. */
export function priceRow(row: PriceRow, weeks: number, accommodation: string): Quote {
  const stay = accommodation === NO_ACCOMMODATION ? undefined : stayFor(row, accommodation, weeks);
  const tuition = tuitionFor(row, weeks);
  const accommodationPerWeek = stay?.perWeek ?? 0;
  const accommodationTotal = stay ? stepTotal(stay.perWeek, weeks, stay.after) : 0;
  const feesTotal = row.extraFees.reduce((sum, f) => sum + f.amount, 0);
  const weeklyFees = (row.weeklyFees ?? []).map((f) => {
    const charged = Math.min(weeks, f.maxWeeks ?? weeks);
    return { label: f.label, amount: f.amount, weeks: charged, total: Math.round(f.amount * charged * 100) / 100 };
  });
  const weeklyFeesTotal = weeklyFees.reduce((sum, f) => sum + f.total, 0);
  const total = tuition + accommodationTotal + feesTotal + weeklyFeesTotal;
  return {
    row,
    weeks,
    weeklyTuition: weeks > 0 ? perWeekAt(row, weeks) : row.pricePerWeek,
    tuition,
    tuitionStep: stepLine(row.after, weeks),
    accommodationType: stay ? stay.type : null,
    accommodationPerWeek,
    accommodationTotal,
    accommodationStep: stay ? stepLine(stay.after, weeks) : null,
    fees: row.extraFees.map((f) => ({ ...f })),
    feesTotal,
    weeklyFees,
    weeklyFeesTotal,
    total,
    weeklyAverage: weeks > 0 ? total / weeks : 0,
    currency: row.currency,
  };
}

/** "€1.250", "£980", "CA$2.400": Turkish grouping, no decimals unless the amount has cents ("$27,50"). */
export function formatMoney(amount: number, currency: Currency): string {
  const display = currency === 'EUR' || currency === 'GBP' || currency === 'USD' ? 'narrowSymbol' : 'symbol';
  const cents = Math.round(amount * 100);
  const digits = cents % 100 === 0 ? 0 : 2;
  return new Intl.NumberFormat('tr-TR', { style: 'currency', currency, currencyDisplay: display, minimumFractionDigits: digits, maximumFractionDigits: digits }).format(cents / 100);
}

/** "2026-12-31" -> "31 Aralık 2026" (UTC, deterministic). */
export function formatIso(iso: string): string {
  return new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${iso}T00:00:00Z`));
}

/** The `calc` object of the lead (plan 11.5): the selection and the quote, plain JSON. */
export function calcPayload(sel: Selection, q: Quote | null, sample: boolean): Record<string, unknown> {
  return {
    tool: 'price-calc',
    version: 1,
    sample,
    selection: { ...sel },
    quote: q
      ? {
          school: q.row.school,
          currency: q.currency,
          weeks: q.weeks,
          weeklyTuition: q.weeklyTuition,
          tuition: q.tuition,
          accommodationType: q.accommodationType,
          accommodationTotal: q.accommodationTotal,
          feesTotal: q.feesTotal,
          weeklyFeesTotal: q.weeklyFeesTotal,
          total: q.total,
          validUntil: q.row.validUntil,
        }
      : null,
  };
}

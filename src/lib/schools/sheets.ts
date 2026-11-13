// Price sheets (src/content/priceSheets/{campus}.json) -> calculator rows. Pure, so the same code runs
// in the build (load.ts) and in the data tests that guard every sheet without a build.
import { stepTotal, type PriceRow, type Stay } from '@/components/tools/price-math';
import type { CampusRecord, PriceSheet, SchoolRecord } from './schema';

/** An open-ended band ("24+ weeks") is stored with this `weeksMax`; bandLabel() prints it as "24+". */
export const OPEN_ENDED_WEEKS = 52;

/** Shown under every calculator result; a sheet may replace it with `fxPolicy`. */
export const DEFAULT_FX_POLICY = 'Fiyatlar okulun para biriminde gösterilir; TL karşılığı için güncel kuru danışmanımıza sor.';

/** The rows of one sheet. Throws when the sheet, campus and school are not the same campus. */
export function expandPriceSheet(sheet: PriceSheet, campus: CampusRecord, school: SchoolRecord): PriceRow[] {
  if (sheet.campus !== campus.id) throw new Error(`price sheet "${sheet.campus}" does not belong to campus "${campus.id}"`);
  if (campus.school !== school.id) throw new Error(`campus "${campus.id}" belongs to school "${campus.school}", not "${school.id}"`);
  return sheet.courses.flatMap((course) =>
    course.bands.map((band) => ({
      country: campus.country,
      city: campus.cityName,
      school: school.name,
      campus: campus.id,
      course: course.course,
      weeksMin: band.weeksMin,
      weeksMax: band.weeksMax,
      pricePerWeek: band.pricePerWeek,
      ...(band.after ? { after: { ...band.after } } : {}),
      currency: campus.currency,
      accommodation: (course.accommodation ?? sheet.accommodation).map(copyStay),
      extraFees: (course.extraFees ?? sheet.extraFees).map((f) => ({ ...f })),
      weeklyFees: sheet.weeklyFees.map((f) => ({ ...f })),
      notIncluded: [...sheet.notIncluded],
      ...(course.partTime ? { partTime: true } : {}),
      fxPolicy: sheet.fxPolicy ?? DEFAULT_FX_POLICY,
      validFrom: sheet.validFrom,
      validUntil: sheet.validUntil,
      source: sheet.source,
      sourceUrl: sheet.sourceUrl ?? campus.pricesUrl,
      checked: sheet.checked ?? campus.pricesChecked,
    })),
  );
}

const copyStay = (a: Stay): Stay => ({ ...a, ...(a.after ? { after: { ...a.after } } : {}) });

/** Two amounts that agree to the cent. */
const sameCents = (a: number, b: number) => Math.abs(a - b) < 0.005;

/** Mistakes the zod schema cannot see: week bands that overlap or run backwards, repeated course names, a backwards validity window. */
export function sheetProblems(sheet: PriceSheet): string[] {
  const problems: string[] = [];
  const where = `price sheet ${sheet.campus}`;
  if (sheet.validFrom > sheet.validUntil) problems.push(`${where}: validUntil is before validFrom`);
  // A course may carry its own accommodation list instead of the sheet's, so each list is checked on its own.
  for (const list of [sheet.accommodation, ...sheet.courses.map((c) => c.accommodation ?? [])]) {
    const stays = new Map<string, Array<{ weeksMin: number; weeksMax: number }>>();
    for (const stay of list) {
      const mine = { weeksMin: stay.weeksMin ?? 1, weeksMax: stay.weeksMax ?? Number.POSITIVE_INFINITY };
      const others = stays.get(stay.type) ?? [];
      if (others.some((o) => mine.weeksMin <= o.weeksMax && o.weeksMin <= mine.weeksMax)) problems.push(`${where}: accommodation "${stay.type}" has entries whose weeks overlap`);
      stays.set(stay.type, [...others, mine]);
    }
    // A step entry starts right after its first weeks, and an entry of the same type that prices those weeks agrees with the step total.
    for (const stay of list.filter((s) => s.after)) {
      const after = stay.after!;
      const at = `${where}: accommodation "${stay.type}" from week ${stay.weeksMin ?? 1}`;
      if ((stay.weeksMin ?? 1) !== after.weeks + 1) problems.push(`${at}: a step entry must start at week ${after.weeks + 1} (after.weeks + 1)`);
      const before = list.find((s) => s !== stay && s.type === stay.type && (s.weeksMin ?? 1) <= after.weeks && after.weeks <= (s.weeksMax ?? Number.POSITIVE_INFINITY));
      if (before && !sameCents(stepTotal(before.perWeek, after.weeks, before.after), after.total)) problems.push(`${at}: after.total differs from the entry that prices ${after.weeks} weeks`);
    }
  }
  const seen = new Set<string>();
  for (const course of sheet.courses) {
    if (seen.has(course.course)) problems.push(`${where}: course "${course.course}" is listed twice`);
    seen.add(course.course);
    let previous: PriceSheet['courses'][number]['bands'][number] | null = null;
    for (const band of course.bands) {
      const at = `${where}, ${course.course}, ${band.weeksMin}-${band.weeksMax}`;
      if (band.weeksMin > band.weeksMax) problems.push(`${at}: weeksMin is above weeksMax`);
      else if (previous && band.weeksMin < previous.weeksMin) problems.push(`${at}: bands must be in ascending order`);
      else if (previous && band.weeksMin <= previous.weeksMax) problems.push(`${at}: bands overlap`);
      // A step band continues the band before it: it starts the week after and its first-weeks total is that band's total.
      if (band.after) {
        if (!previous || previous.weeksMax !== band.after.weeks || band.weeksMin !== band.after.weeks + 1) problems.push(`${at}: a step band must follow a band that ends at week ${band.after.weeks}`);
        else if (!sameCents(stepTotal(previous.pricePerWeek, band.after.weeks, previous.after), band.after.total)) problems.push(`${at}: after.total differs from the band before it`);
      }
      previous = band;
    }
  }
  return problems;
}

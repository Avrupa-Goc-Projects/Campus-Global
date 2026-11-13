// Zod schemas of the school database (plan 1): brands (`schools`), campuses (`campuses`), price rows
// (`priceMatrix`) and the compact per-campus price sheets (`priceSheets`) that expand into rows.
// Plain module (no `astro:content`), so content.config.ts and the unit tests share one definition.
import { z } from 'astro/zod';

export const CURRENCIES = ['EUR', 'GBP', 'USD', 'CAD', 'AUD'] as const;

const slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'lower-case ASCII slug');
/** "2026-11-10". Dates stay strings so they print without time zone surprises. */
export const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'ISO date YYYY-MM-DD');

const stayWeeks = z.number().int().positive();
/**
 * The school's step formula ("First 2 weeks 780, each additional week 300"): the first `weeks` weeks cost `total`
 * together, and the entry's weekly price is the price of each week after them. The entry starts at week `weeks + 1`
 * (sheetProblems). Used where per-week bands cannot show what a stay costs (code review of batch 2).
 */
const step = z.object({ weeks: z.number().int().positive(), total: z.number().positive() });
/**
 * One accommodation option per week. `weeksMin` / `weeksMax` (inclusive, both optional) limit the stay lengths the entry
 * serves: a school that prices 1 to 4 weeks as fixed totals gets one entry per week count (the total divided by the
 * weeks, only where that is exact to the cent) and a "more than 5 weeks" weekly rate its own entry. A stay length no
 * entry of a type covers is not offered. Entries of one type may not overlap (sheetProblems).
 */
const accommodationList = z.array(
  z
    .object({ type: z.string().min(2), perWeek: z.number().positive(), weeksMin: stayWeeks.optional(), weeksMax: stayWeeks.optional(), after: step.optional() })
    .refine((a) => a.weeksMin === undefined || a.weeksMax === undefined || a.weeksMin <= a.weeksMax, { message: 'weeksMin must not exceed weeksMax' }),
);
const feeList = z.array(z.object({ name: z.string().min(2), amount: z.number().nonnegative() }));
/** A mandatory fee charged per week of study; `maxWeeks` stops it after that many weeks (a school that caps it). */
const weeklyFeeList = z.array(z.object({ label: z.string().min(2), amount: z.number().positive(), maxWeeks: z.number().int().positive().optional() }));

/** One brand. `partner` is true only for a school the owner has an agreement with (copy rule). */
export const schoolSchema = z.object({
  id: slug,
  name: z.string().min(2),
  site: z.url(),
  accreditations: z.array(z.string().min(2)).default([]),
  partner: z.boolean().default(false),
  /** One or two own sentences about the brand, Turkish, facts from the school's own site only. */
  summary: z.string().min(40),
});

/** One campus of a brand in one city. The page path is derived: /dil-okullari/{country}/{city}/{school}/. */
export const campusSchema = z.object({
  id: slug, // {school}-{city}
  school: slug, // schools id
  country: slug, // countries.json id
  city: slug, // URL segment of the city, e.g. "londra"
  cityName: z.string().min(2), // display name, e.g. "Londra"; also the `city` of its price rows
  address: z.string().min(5).optional(),
  pricesUrl: z.url(), // the school's own price list (page or PDF)
  pricesChecked: isoDate, // the day the list was opened and the figures read
  priceYear: z.number().int().min(2025).max(2100),
  currency: z.enum(CURRENCIES),
  /** Visitor-facing notes under the price table (Turkish): seasonal supplements, unit conversions, exclusions. */
  notes: z.array(z.string().min(5)).default([]),
  /**
   * Replaces the default "Liste X ile Y arasındaki kurslar için geçerli" sentence under the price table. Use it when the
   * school's own validity statement is about booking dates, or when two of its pages disagree (Turkish, one or two sentences).
   */
  validityNote: z.string().min(10).optional(),
});

/**
 * One price row, the shape the calculator reads. Existing required fields are unchanged; `campus`,
 * `sourceUrl` and `checked` are optional so a hand-typed single row (the old format) stays valid.
 */
export const priceRowSchema = z
  .object({
    country: z.string(),
    city: z.string(),
    school: z.string(),
    course: z.string(),
    weeksMin: z.number().int(),
    weeksMax: z.number().int(),
    pricePerWeek: z.number().positive(),
    after: step.optional(),
    currency: z.enum(CURRENCIES),
    accommodation: accommodationList.default([]),
    extraFees: feeList.default([]),
    weeklyFees: weeklyFeeList.default([]),
    notIncluded: z.array(z.string()).default([]),
    partTime: z.boolean().optional(),
    fxPolicy: z.string(),
    validFrom: z.coerce.date(),
    validUntil: z.coerce.date(),
    source: z.string(),
    campus: z.string().optional(),
    sourceUrl: z.url().optional(),
    checked: isoDate.optional(),
  })
  .refine((r) => r.weeksMin <= r.weeksMax, { message: 'weeksMin must not exceed weeksMax' });

/** A week band: stays of weeksMin to weeksMax weeks cost pricePerWeek every week, or follow the step formula (`after`). */
const band = z.object({ weeksMin: z.number().int().positive(), weeksMax: z.number().int().positive(), pricePerWeek: z.number().positive(), after: step.optional() });

/**
 * One file per campus in src/content/priceSheets/{campus}.json: the school's list read once, shared
 * fields on top, one entry per course with its week bands. expandPriceSheet() turns it into rows.
 */
export const priceSheetSchema = z.object({
  campus: slug,
  validFrom: isoDate,
  validUntil: isoDate,
  /** Human citation: document, section, page. */
  source: z.string().min(10),
  sourceUrl: z.url().optional(), // default: the campus pricesUrl
  checked: isoDate.optional(), // default: the campus pricesChecked
  fxPolicy: z.string().optional(),
  accommodation: accommodationList.default([]),
  extraFees: feeList.default([]),
  /** Mandatory fees per week of study (the calculator adds amount x weeks); one-off fees stay in `extraFees`. */
  weeklyFees: weeklyFeeList.default([]),
  /**
   * Mandatory fees the calculator total cannot hold (charged per block of weeks, or only with some accommodation): short
   * Turkish labels with the amount as the school prints it ("Ders materyali: her 4 haftada bir 20 EUR"). Shown under the
   * calculator total and in the page's fee list as "not in this total".
   */
  notIncluded: z.array(z.string().min(8)).default([]),
  courses: z
    .array(
      z.object({
        course: z.string().min(3),
        accommodation: accommodationList.optional(),
        extraFees: feeList.optional(),
        /** True for a part-time, evening or Saturday course: the "from" price ignores it while a full-time course exists. */
        partTime: z.boolean().optional(),
        bands: z.array(band).min(1),
      }),
    )
    .min(1),
});

export type SchoolRecord = z.infer<typeof schoolSchema>;
export type CampusRecord = z.infer<typeof campusSchema>;
export type PriceSheet = z.infer<typeof priceSheetSchema>;

// Which rows the price calculator works on (plan 1, decision 8). Pure, so the rules are unit tested.
//
// Real rows come from the school database (src/lib/schools/load.ts). On preview, a country that has no
// real row yet still shows the labelled sample, so adding the first school does not blank every other
// country (before: the first real row switched the sample off everywhere). Production never shows
// sample rows. Each row carries its own `sample` flag, and the result is labelled by the row it quotes.
import type { PriceRow } from './price-math';

export interface RowPin {
  country?: string;
  city?: string;
  school?: string;
  /** Campus id (src/content/campuses): the exact way to pin the calculator to one campus page. */
  campus?: string;
}

/** Real rows (flagged `sample: false`) plus, on preview only, the sample rows of countries without a real row. */
export function withSamples(stored: readonly PriceRow[], sample: readonly PriceRow[], prod: boolean): PriceRow[] {
  const real = stored.map((r) => ({ ...r, sample: false }));
  if (prod) return real;
  const covered = new Set(stored.map((r) => r.country));
  return [...real, ...sample.filter((r) => !covered.has(r.country)).map((r) => ({ ...r, sample: true }))];
}

/** True when every row is preview sample data (the model-level flag the result falls back to). */
export function allSample(rows: readonly PriceRow[]): boolean {
  return rows.length > 0 && rows.every((r) => r.sample === true);
}

/** Rows matching every given pin field. */
export function pinRows(rows: readonly PriceRow[], pin: RowPin): PriceRow[] {
  return rows.filter(
    (r) =>
      (pin.country === undefined || r.country === pin.country) &&
      (pin.city === undefined || r.city === pin.city) &&
      (pin.school === undefined || r.school === pin.school) &&
      (pin.campus === undefined || r.campus === pin.campus),
  );
}

/**
 * Gap keys the calculator reports: `price-matrix` while no real row exists, `price.{country}` when the page's
 * country has no real row (preview then shows the sample, production shows nothing).
 */
export function priceGaps(stored: readonly PriceRow[], all: readonly PriceRow[], rows: readonly PriceRow[], country: string | undefined): string[] {
  const gaps = new Set<string>();
  if (stored.length === 0) gaps.add('price-matrix');
  else if (country && !stored.some((r) => r.country === country)) gaps.add(`price.${country}`);
  if (country && all.length > 0 && rows.length === 0) gaps.add(`price.${country}`);
  return [...gaps];
}

/**
 * Key of the static rows file (/data/price-rows/<key>.json) for a pin, or null when the rows stay inline.
 * Only an unpinned calculator ("all") or a country-only one is published as a file: those carry up to ~2 MB
 * of rows, which pushed the HTML over Googlebot's 2 MB fetch limit (claude-seo trial 2026-11-12). A city,
 * school or campus pin is small and stays inline.
 */
export function rowsKey(pin: RowPin): string | null {
  if (pin.city !== undefined || pin.school !== undefined || pin.campus !== undefined) return null;
  return pin.country ?? 'all';
}

/** Every rows file key a build publishes: "all" plus each country that has at least one row. */
export function rowsKeys(rows: readonly PriceRow[]): string[] {
  return ['all', ...[...new Set(rows.map((r) => r.country))].sort()];
}

/** The rows a rows file holds: everything for "all", else the rows of that country. */
export function rowsForKey(rows: readonly PriceRow[], key: string): PriceRow[] {
  return key === 'all' ? [...rows] : pinRows(rows, { country: key });
}

/** URL path of a rows file. */
export const rowsPath = (key: string): string => `/data/price-rows/${key}.json`;

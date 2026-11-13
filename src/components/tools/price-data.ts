// Build-time rows of the price calculator, shared by PriceCalculator.astro (server-rendered first state)
// and src/pages/data/price-rows/[key].json.ts (the static rows file the client fetches), so the page and
// its rows file always come from the same withSamples + pinRows logic on preview and production.
import { createHash } from 'node:crypto';
import { loadPriceRows } from '@/lib/schools/load';
import { isProd } from '@/lib/placeholder';
import type { PriceRow } from './price-math';
import { withSamples } from './price-rows';
import { SAMPLE_PRICE_MATRIX } from './price-sample';

/** Real rows (`stored`) and the rows the calculator may show on this build (`all`: real plus preview sample). */
export async function calculatorRows(): Promise<{ stored: PriceRow[]; all: PriceRow[] }> {
  const stored = await loadPriceRows();
  return { stored, all: withSamples(stored, SAMPLE_PRICE_MATRIX, isProd) };
}

/** Body of a rows file. */
export const rowsBody = (rows: readonly PriceRow[]): string => JSON.stringify(rows);

/** Short content hash of a rows file body: the `?v=` of its URL, so a cached old file is never reused. */
export const rowsVersion = (rows: readonly PriceRow[]): string => createHash('sha256').update(rowsBody(rows)).digest('hex').slice(0, 12);

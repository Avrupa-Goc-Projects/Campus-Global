// tr-TR formatting helpers. Output is deterministic (UTC dates) so builds do not depend on the host timezone.
const LOCALE = 'tr-TR';

/** 12500 -> "12.500". */
export function formatNumber(value: number, maximumFractionDigits = 0): string {
  return new Intl.NumberFormat(LOCALE, { maximumFractionDigits }).format(value);
}

/** 1250 -> "₺1.250" (TRY default). EUR -> "€1.250". No fraction digits unless asked. */
export function formatCurrency(
  value: number,
  currency: 'TRY' | 'EUR' | 'USD' | 'GBP' = 'TRY',
  maximumFractionDigits = 0,
): string {
  return new Intl.NumberFormat(LOCALE, {
    style: 'currency',
    currency,
    currencyDisplay: 'narrowSymbol',
    maximumFractionDigits,
    minimumFractionDigits: 0,
  }).format(value);
}

/** "2026-11-03" or a Date -> "3 Kasım 2026". */
export function formatDate(input: string | Date): string {
  return new Intl.DateTimeFormat(LOCALE, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(toDate(input));
}

/** "2026-11-03" or a Date -> "2026-11-03" (for datetime attributes and JSON-LD). */
export function formatIsoDate(input: string | Date): string {
  return toDate(input).toISOString().slice(0, 10);
}

function toDate(input: string | Date): Date {
  const d = typeof input === 'string' ? new Date(input) : input;
  if (Number.isNaN(d.getTime())) throw new Error(`Invalid date: ${String(input)}`);
  return d;
}

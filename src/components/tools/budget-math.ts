// Budget calculator rules (X3, /araclar/butce-hesaplama/). Pure functions, no DOM and no Astro: used by
// tool-butce-hesaplama.astro (first HTML), src/scripts/budget-calc.ts (live updates) and
// tests/budget-calc.test.ts.
//
// The model: money fields are either paid every year, every month abroad, or once (first year only).
//   recurring per year = sum(year fields) + months * sum(month fields)
//   first year         = recurring per year + sum(once fields)
//   programme total    = first year + (years - 1) * recurring per year
// An empty field counts as 0 and is listed as "not entered". There are no hidden defaults: nothing here
// invents a price. The optional TRY rate is typed by the visitor (the tool never knows a rate).
import {
  CURRENCY_SYMBOL,
  FIELDS,
  FIELD_KEYS,
  presetOf,
  type BudgetCurrency,
  type BudgetPreset,
  type FieldKey,
} from '@/data/budgetPresets';

export const YEARS_MIN = 1;
export const YEARS_MAX = 8;
export const MONTHS_MIN = 1;
export const MONTHS_MAX = 12;
export const DEFAULT_YEARS = 1;
export const DEFAULT_MONTHS = 12;

export type BudgetErrorCode = 'missing' | 'invalid' | 'negative' | 'out-of-range' | 'unknown-country';
export type BudgetFieldId = FieldKey | 'years' | 'months' | 'fx';

export interface BudgetFields {
  country: string;
  years: string;
  months: string;
  /** TRY per one unit of the budget currency, optional. */
  fx: string;
  values: Partial<Record<FieldKey, string>>;
}

export interface BudgetLine {
  field: FieldKey;
  /** Entered amount (per its period). */
  amount: number;
  /** What the line adds to one recurring year (or to the first year for `once`). */
  yearAmount: number;
}

export interface ProofCompare {
  label: string;
  required: number;
  /** Yearly living outlay entered (campus package plus months of rent, food, transport, other). */
  living: number;
  below: boolean;
}

export interface BudgetResult {
  country: string;
  currency: BudgetCurrency;
  years: number;
  months: number;
  lines: BudgetLine[];
  /** Fields left empty. */
  empty: FieldKey[];
  /** Cost of every year after the first. */
  recurringYear: number;
  oneOff: number;
  firstYear: number;
  total: number;
  /** First year divided by 12. */
  monthlyAverage: number;
  /** Yearly living outlay used for the proof comparison. */
  livingYear: number;
  fx: number | null;
  totalTry: number | null;
  firstYearTry: number | null;
  proof: ProofCompare | null;
}

export type BudgetOutcome =
  | { ok: true; result: BudgetResult }
  | { ok: false; error: BudgetErrorCode; field?: BudgetFieldId };

/**
 * Parses a user-typed amount. Accepts "1500", "1.500" (dot as thousands separator when exactly three digits
 * follow), "1.500,50", "1 500", "1,5" and "1500.50". Returns null for empty or unreadable input.
 */
export function parseAmount(text: string): number | null {
  const t = text.trim().replace(/[\s'’]/g, '');
  if (t === '') return null;
  let normalized = t;
  if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(t)) normalized = t.replace(/\./g, '').replace(',', '.');
  else if (/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(t) && t.includes('.')) normalized = t.replace(/,/g, '');
  else normalized = t.replace(',', '.');
  if (!/^\d+(\.\d+)?$|^\.\d+$/.test(normalized)) return null;
  const n = Number(normalized);
  return Number.isFinite(n) ? n : null;
}

/** Rounds to cents (float noise from sums of decimals). */
export function cents(n: number): number {
  return Math.round(n * 100) / 100;
}

/** "12.345" or "12.345,50": Turkish grouping, decimals only when the amount has cents. */
export function formatNumber(n: number): string {
  const v = cents(n);
  const negative = v < 0;
  const abs = Math.abs(v);
  const whole = Math.trunc(abs);
  const frac = Math.round((abs - whole) * 100);
  const grouped = String(whole).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${negative ? '-' : ''}${grouped}${frac === 0 ? '' : `,${String(frac).padStart(2, '0')}`}`;
}

/** "12.345 €" (symbol after the number, as in Turkish text). */
export function formatMoney(n: number, currency: BudgetCurrency): string {
  return `${formatNumber(n)} ${CURRENCY_SYMBOL[currency]}`;
}

/** "28.000 TL", whole liras only. */
export function formatTry(n: number): string {
  return `${formatNumber(Math.round(n))} TL`;
}

function parseCount(text: string, min: number, max: number, fallback: number): number | { error: BudgetErrorCode } {
  if (text.trim() === '') return fallback;
  const n = parseAmount(text);
  if (n === null) return { error: 'invalid' };
  if (!Number.isInteger(n) || n < min || n > max) return { error: 'out-of-range' };
  return n;
}

/** Converts the visitor's fields to a budget. Errors name the field so the view can show them under it. */
export function calculate(fields: BudgetFields): BudgetOutcome {
  const preset: BudgetPreset | undefined = presetOf(fields.country);
  if (!preset) return { ok: false, error: 'unknown-country', field: undefined };

  const years = parseCount(fields.years, YEARS_MIN, YEARS_MAX, DEFAULT_YEARS);
  if (typeof years !== 'number') return { ok: false, error: years.error, field: 'years' };
  const months = parseCount(fields.months, MONTHS_MIN, MONTHS_MAX, DEFAULT_MONTHS);
  if (typeof months !== 'number') return { ok: false, error: months.error, field: 'months' };

  let fx: number | null = null;
  if (fields.fx.trim() !== '') {
    const n = parseAmount(fields.fx);
    if (n === null) return { ok: false, error: 'invalid', field: 'fx' };
    if (n <= 0) return { ok: false, error: 'out-of-range', field: 'fx' };
    fx = n;
  }

  const lines: BudgetLine[] = [];
  const empty: FieldKey[] = [];
  for (const key of FIELD_KEYS) {
    const raw = fields.values[key] ?? '';
    if (raw.trim() === '') {
      empty.push(key);
      continue;
    }
    if (/^\s*-/.test(raw)) return { ok: false, error: 'negative', field: key };
    const amount = parseAmount(raw);
    if (amount === null) return { ok: false, error: 'invalid', field: key };
    const period = FIELDS[key].period;
    lines.push({ field: key, amount, yearAmount: period === 'month' ? amount * months : amount });
  }
  if (lines.length === 0) return { ok: false, error: 'missing' };

  const sumBy = (pred: (key: FieldKey) => boolean) => lines.filter((l) => pred(l.field)).reduce((s, l) => s + l.yearAmount, 0);
  const recurringYear = cents(sumBy((k) => FIELDS[k].period !== 'once'));
  const oneOff = cents(sumBy((k) => FIELDS[k].period === 'once'));
  const firstYear = cents(recurringYear + oneOff);
  const total = cents(firstYear + (years - 1) * recurringYear);
  const livingYear = cents(sumBy((k) => k === 'board' || k === 'rent' || k === 'food' || k === 'transport' || k === 'other'));

  let proof: ProofCompare | null = null;
  if (preset.proof.length === 1) {
    const p = preset.proof[0];
    proof = { label: p.label, required: p.amount, living: livingYear, below: livingYear > 0 && livingYear < p.amount };
  }

  return {
    ok: true,
    result: {
      country: preset.id,
      currency: preset.currency,
      years,
      months,
      lines,
      empty,
      recurringYear,
      oneOff,
      firstYear,
      total,
      monthlyAverage: cents(firstYear / 12),
      livingYear,
      fx,
      totalTry: fx === null ? null : total * fx,
      firstYearTry: fx === null ? null : firstYear * fx,
      proof,
    },
  };
}

/** The `calc` object of the lead: inputs and result as plain JSON (worker limit: a few KB). */
export function budgetCalcPayload(fields: BudgetFields, outcome: BudgetOutcome): Record<string, unknown> {
  const values: Record<string, string> = {};
  for (const key of FIELD_KEYS) {
    const v = (fields.values[key] ?? '').trim();
    if (v !== '') values[key] = v;
  }
  const preset = presetOf(fields.country);
  return {
    tool: 'budget-calc',
    version: 1,
    country: fields.country,
    currency: preset?.currency ?? null,
    inputs: { years: fields.years.trim(), months: fields.months.trim(), fxTry: fields.fx.trim(), values },
    result: outcome.ok
      ? {
          firstYear: outcome.result.firstYear,
          recurringYear: outcome.result.recurringYear,
          oneOff: outcome.result.oneOff,
          total: outcome.result.total,
          totalTry: outcome.result.totalTry === null ? null : Math.round(outcome.result.totalTry),
        }
      : null,
    error: outcome.ok ? null : outcome.error,
  };
}

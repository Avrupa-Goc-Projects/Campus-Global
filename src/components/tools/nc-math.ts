// German grade conversion with the "modified Bavarian formula" (NC calculator, /araclar/nc-hesaplama/).
// Pure rules (no DOM, no Astro): used by tool-nc-hesaplama.astro (first HTML), src/scripts/nc-calc.ts
// (live updates) and tests/nc-calc.test.ts.
//
// Source of the rules: KMK resolution of 15.03.1991 in the version of 12.09.2013, "Vereinbarung ueber die
// Festsetzung der Gesamtnote bei auslaendischen Hochschulzugangszeugnissen", section 3 and the Annex:
//   X = 1 + 3 * (Nmax - Nd) / (Nmax - Nmin)
//   X    = the German grade sought
//   Nmax = upper reference value (best grade of the foreign scale, per the ZAB assessment proposals)
//   Nmin = lower reference value (lowest passing grade of the foreign scale, per the ZAB proposals)
//   Nd   = the foreign average grade
// "The grade is determined to one decimal place; it is not rounded", so the result is TRUNCATED to one
// decimal (1.97 becomes 1.9). The formula works for scales in both directions (10 best or 1 best).
// The user enters Nmax, Nmin and Nd; there is deliberately no country preset (the reference values are
// published per diploma in the ZAB database anabin and not copied here).

export type NcErrorCode = 'missing' | 'invalid' | 'same-ends' | 'out-of-range';

export interface NcInput {
  nmax: number;
  nmin: number;
  nd: number;
}

export interface NcResult {
  /** Unrounded X, kept for the explanation line. */
  raw: number;
  /** X truncated to one decimal, the number a university would work with. */
  grade: number;
  /** German verbal band of the grade. */
  band: NcBand;
}

export type NcOutcome = { ok: true; result: NcResult } | { ok: false; error: NcErrorCode; field?: keyof NcInput };

export interface NcBand {
  /** German name of the band. */
  de: string;
  /** Turkish description. */
  tr: string;
}

/** Textual bands of the German scale (1.0 to 4.0 are passing grades). */
export function bandOf(grade: number): NcBand {
  if (grade <= 1.5) return { de: 'sehr gut', tr: 'çok iyi' };
  if (grade <= 2.5) return { de: 'gut', tr: 'iyi' };
  if (grade <= 3.5) return { de: 'befriedigend', tr: 'orta' };
  return { de: 'ausreichend', tr: 'yeterli' };
}

/**
 * Parses a user-typed decimal. Accepts a comma or a dot as decimal separator and surrounding spaces;
 * a thousands separator is not supported. Returns null for empty or non-numeric input.
 */
export function parseDecimal(text: string): number | null {
  const t = text.trim().replace(',', '.');
  if (t === '') return null;
  if (!/^[+-]?(\d+(\.\d*)?|\.\d+)$/.test(t)) return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}

/** Truncates (never rounds) to one decimal; the epsilon absorbs float noise such as 1.9 stored as 1.8999999. */
export function truncateOneDecimal(x: number): number {
  return Math.floor(x * 10 + 1e-9) / 10;
}

/**
 * Converts one foreign average to the German scale. Nd has to lie between Nmin and Nmax (inclusive),
 * whichever way the scale runs; Nmax and Nmin must differ. Result range: 1.0 to 4.0.
 */
export function convert(input: Partial<Record<keyof NcInput, number | null>>): NcOutcome {
  const { nmax, nmin, nd } = input;
  for (const field of ['nmax', 'nmin', 'nd'] as const) {
    const v = input[field];
    if (v === null || v === undefined) return { ok: false, error: 'missing', field };
    if (!Number.isFinite(v) || v < 0) return { ok: false, error: 'invalid', field };
  }
  const max = nmax as number;
  const min = nmin as number;
  const d = nd as number;
  if (max === min) return { ok: false, error: 'same-ends', field: 'nmin' };
  const lo = Math.min(max, min);
  const hi = Math.max(max, min);
  if (d < lo || d > hi) return { ok: false, error: 'out-of-range', field: 'nd' };
  const raw = 1 + (3 * (max - d)) / (max - min);
  const grade = truncateOneDecimal(raw);
  return { ok: true, result: { raw, grade, band: bandOf(grade) } };
}

/** Parses the three text fields and converts. A parse failure is reported as `invalid` on that field. */
export function convertText(fields: { nmax: string; nmin: string; nd: string }): NcOutcome {
  const parsed: Partial<Record<keyof NcInput, number | null>> = {};
  for (const key of ['nmax', 'nmin', 'nd'] as const) {
    const text = fields[key];
    const n = parseDecimal(text);
    if (n === null && text.trim() !== '') return { ok: false, error: 'invalid', field: key };
    parsed[key] = n;
  }
  return convert(parsed);
}

/** "1,9": Turkish decimal comma, fixed number of decimals. */
export function formatGrade(value: number, digits = 1): string {
  return value.toFixed(digits).replace('.', ',');
}

/** Free-form number for the echo lines ("2,75", "100"): trailing zeros dropped. */
export function formatNumber(value: number): string {
  return String(Math.round(value * 1e6) / 1e6).replace('.', ',');
}

/** The `calc` object of the lead: the three inputs and the result, plain JSON (worker limit: a few KB). */
export function ncCalcPayload(fields: { nmax: string; nmin: string; nd: string }, outcome: NcOutcome): Record<string, unknown> {
  const inputs = { nmax: fields.nmax.trim(), nmin: fields.nmin.trim(), nd: fields.nd.trim() };
  return {
    tool: 'nc-calc',
    version: 1,
    formula: 'modified-bavarian',
    inputs,
    result: outcome.ok
      ? { germanGrade: outcome.result.grade, unrounded: Math.round(outcome.result.raw * 1e4) / 1e4, band: outcome.result.band.de }
      : null,
    error: outcome.ok ? null : outcome.error,
  };
}

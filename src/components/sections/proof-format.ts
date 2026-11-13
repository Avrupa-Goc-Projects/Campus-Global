// Formats proof figures exactly as the mock prints them ("12.500+", "%96", "4,9") and builds the
// `data-cg-count` attributes that src/scripts/counters.ts animates. The final text is always in
// the HTML (invariant 1: counters ship their final number), the script only animates from 0.
const LOCALE = 'tr-TR';

export interface Figure {
  value: number;
  kind: '+' | '%' | 'plain';
  decimals?: number;
}

function num(value: number, decimals = 0): string {
  return value.toLocaleString(LOCALE, { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}

/** Final display text: `+` suffix, `%` prefix or plain. */
export function figureText(f: Figure): string {
  const n = num(f.value, f.decimals ?? 0);
  if (f.kind === '+') return `${n}+`;
  if (f.kind === '%') return `%${n}`;
  return n;
}

/** Attributes for `<span {...countAttrs(f)}>{figureText(f)}</span>`. */
export function countAttrs(f: Figure): Record<string, string> {
  const attrs: Record<string, string> = { 'data-cg-count': String(f.value) };
  if (f.kind === '+') attrs['data-suffix'] = '+';
  if (f.kind === '%') attrs['data-prefix'] = '%';
  if (f.decimals) attrs['data-decimals'] = String(f.decimals);
  return attrs;
}

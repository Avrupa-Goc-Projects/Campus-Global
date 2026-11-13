import { DEPLOY_ENV } from 'astro:env/server';

/** True only for a `DEPLOY_ENV=production` build. Preview (the default) is noindex and shows samples. */
export const isProd: boolean = DEPLOY_ENV === 'production';

// Gap keys seen while building the current page set. SeoHead (WP-03) reads gapKeys() and emits
// `<meta name="cg-gaps">` on preview builds only; check-placeholders (WP-18) turns that into _gaps.json.
const gaps = new Set<string>();

/**
 * Records a missing client value and passes the value through. Never throws (decision U1:
 * missing data does not block a build). The caller omits the dependent block when the result
 * is null; production omits it for real and lists the key in the gap report.
 */
export function need<T>(value: T | null | undefined, key: string): T | null {
  if (value === null || value === undefined) {
    gaps.add(key);
    return null;
  }
  return value;
}

/**
 * Like need(), for core content a page cannot exist without (NAP, legal text, consent copy).
 * Throws in production, records the gap and returns null on preview.
 */
export function needCore<T>(value: T | null | undefined, key: string): T | null {
  const found = need(value, key);
  if (found === null && isProd) {
    throw new Error(`Missing core value in production build: ${key}`);
  }
  return found;
}

/** Sorted gap keys recorded so far in this build process. */
export function gapKeys(): string[] {
  return [...gaps].sort();
}

/** Test helper: forget recorded gaps. */
export function resetGaps(): void {
  gaps.clear();
}

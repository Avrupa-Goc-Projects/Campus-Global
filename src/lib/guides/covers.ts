// Guide covers by convention (2026-11-23): no frontmatter field, so a bot guide gets a picture with no editor.
// Files live under src/assets/guides/ (WebP; astro:assets makes the responsive sizes) and are tried in order:
//   1. own cover        src/assets/guides/<key>.webp, key = path without "/rehber/" and the trailing "/", "/" -> "-"
//                       ("/rehber/ulkeler/italya/sicilya/" -> "ulkeler-italya-sicilya"); the content file name
//                       ("berlin-sehir-rehberi" for /rehber/sehirler/berlin/) is accepted as a second key,
//   2. country photo    src/assets/guides/country/<country>.webp, the first country token in the key,
//   3. category art     src/assets/guides/category/<category>.webp,
//   4. none             the card draws a brand-colour tile with the category icon.
// Pure module: the caller passes the set of files that exist (cover-images.ts reads them with import.meta.glob).
import type { GuideCategoryId } from './categories';

/** Country slugs a key can name. "amerika" also matches "amerikan"; any country matches a Turkish case ending. */
export const COVER_COUNTRIES = [
  'almanya', 'amerika', 'avustralya', 'belcika', 'cekya', 'dubai', 'fransa', 'guney-kore', 'hollanda', 'ingiltere',
  'irlanda', 'ispanya', 'italya', 'kanada', 'macaristan', 'malta', 'polonya', 'yeni-zelanda', 'isvicre', 'avusturya',
  'iskocya', 'galler',
] as const;
export type CoverCountry = (typeof COVER_COUNTRIES)[number];

export type CoverKind = 'own' | 'country' | 'category' | 'none';

export interface CoverChoice {
  kind: CoverKind;
  /** File path relative to src/assets/guides/ ("country/italya.webp"); null for "none". */
  file: string | null;
  /** The matched country, for the alt text of a country photo. */
  country?: CoverCountry;
}

/** Cover key of a guide path: "/rehber/sehirler/berlin/" -> "sehirler-berlin". */
export function coverKey(path: string): string {
  return path.replace(/^\/rehber\//, '').replace(/\/+$/, '').replace(/\//g, '-');
}

/** First country named in a key ("ulkeler-italya-sicilya" -> "italya"), or null. */
export function coverCountry(key: string): CoverCountry | null {
  const tokens = key.split('-');
  for (let i = 0; i < tokens.length; i++) {
    for (const c of COVER_COUNTRIES) {
      const parts = c.split('-');
      const last = parts.length - 1;
      const ok = parts.every((p, j) => (j < last ? tokens[i + j] === p : (tokens[i + j] ?? '').startsWith(p)));
      if (ok) return c;
    }
  }
  return null;
}

/**
 * The cover of one guide. `keys`: own-cover keys in order (coverKey(path), then the content file name).
 * `has(file)`: whether src/assets/guides/<file> exists.
 */
export function resolveCover(keys: readonly string[], category: GuideCategoryId, has: (file: string) => boolean): CoverChoice {
  for (const key of keys) {
    if (key && has(`${key}.webp`)) return { kind: 'own', file: `${key}.webp` };
  }
  for (const key of keys) {
    const country = key ? coverCountry(key) : null;
    if (country && has(`country/${country}.webp`)) return { kind: 'country', file: `country/${country}.webp`, country };
  }
  if (has(`category/${category}.webp`)) return { kind: 'category', file: `category/${category}.webp` };
  return { kind: 'none', file: null };
}

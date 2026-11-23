// Country of a guide (2026-11-23, blog search and "Ülkeye göre"): the first country named in the guide's key
// (same token rule as the covers, over every countries.json id plus the UK nations), else the city the key names,
// mapped by CITY_COUNTRY. Pure module, unit tested in tests/guide-blog.test.ts.
import cities from '@/data/cities.json';
import countries from '@/data/countries.json';
import { coverKey } from './covers';

const EXTRA_NAMES: Record<string, string> = { iskocya: 'İskoçya', galler: 'Galler' };

/** Turkish name of every country a guide can belong to ("almanya" -> "Almanya"). */
export const COUNTRY_NAMES: Readonly<Record<string, string>> = {
  ...Object.fromEntries((countries as Array<{ id: string; nameTr: string }>).map((c) => [c.id, c.nameTr])),
  ...EXTRA_NAMES,
};

/** City slug -> country id: the city database plus the city guides under /rehber/sehirler/. */
export const CITY_COUNTRY: Readonly<Record<string, string>> = {
  ...Object.fromEntries((cities as Array<{ id: string; country: string }>).map((c) => [c.id, c.country])),
  barcelona: 'ispanya', salamanca: 'ispanya',
  berlin: 'almanya', bonn: 'almanya', dresden: 'almanya', frankfurt: 'almanya', freiburg: 'almanya', heidelberg: 'almanya',
  boston: 'amerika', chicago: 'amerika', houston: 'amerika', 'los-angeles': 'amerika', 'san-diego': 'amerika', 'santa-barbara': 'amerika', kaliforniya: 'amerika',
  bristol: 'ingiltere', liverpool: 'ingiltere', londra: 'ingiltere', manchester: 'ingiltere', newcastle: 'ingiltere', oxford: 'ingiltere',
  'cape-town': 'guney-afrika',
  dublin: 'irlanda',
  krakow: 'polonya',
  ottawa: 'kanada', toronto: 'kanada', vancouver: 'kanada',
  sicilya: 'italya',
};

const COUNTRY_IDS = Object.keys(COUNTRY_NAMES).sort((a, b) => b.length - a.length);

/** First country id named in a key: whole tokens, two-word names, a Turkish case ending ("almanyada"), "amerikan". */
export function countryInKey(key: string): string | null {
  const tokens = key.split('-');
  for (let i = 0; i < tokens.length; i++) {
    for (const c of COUNTRY_IDS) {
      const parts = c.split('-');
      const last = parts.length - 1;
      if (parts.every((p, j) => (j < last ? tokens[i + j] === p : (tokens[i + j] ?? '').startsWith(p)))) return c;
    }
  }
  return null;
}

/** First city of CITY_COUNTRY named in a key (two-word cities too), mapped to its country. */
function countryOfCity(key: string): string | null {
  const tokens = key.split('-');
  for (let i = 0; i < tokens.length; i++) {
    for (const [city, country] of Object.entries(CITY_COUNTRY)) {
      const parts = city.split('-');
      if (parts.every((p, j) => tokens[i + j] === p)) return country;
    }
  }
  return null;
}

/** Country id of a guide path ("/rehber/sehirler/berlin/" -> "almanya"), or null for a guide about no country. */
export function guideCountry(path: string): string | null {
  const key = coverKey(path);
  return countryInKey(key) ?? countryOfCity(key);
}

/** "almanya" -> "Almanya" (the id itself when unknown). */
export function countryLabel(id: string): string {
  return COUNTRY_NAMES[id] ?? id;
}

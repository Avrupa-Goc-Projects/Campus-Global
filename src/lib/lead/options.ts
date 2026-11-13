// Select options of the lead forms (mock C17 `#f-program`). Values are the mock vocabulary, the
// same as `lines.json` mockKey, so nav links, stories and the shared selection store agree.
import lines from '@/data/lines.json';
import countries from '@/data/countries.json';
import { byPriority, priorityRank } from '@/data/countryPriority';

export interface Option {
  value: string;
  label: string;
}

/** Mock order and labels. `teach` and `kararsiz` have no line record. */
export const PROGRAM_OPTIONS: readonly Option[] = [
  { value: 'dil', label: 'Dil okulu' },
  { value: 'universite', label: 'Üniversite (lisans)' },
  { value: 'yukseklisans', label: 'Yüksek lisans (MSc, MBA, doktora)' },
  { value: 'lise', label: 'Yurtdışında lise' },
  { value: 'yazokulu', label: 'Yaz okulu' },
  { value: 'workandstudy', label: 'Work & Study' },
  { value: 'workandtravel', label: 'Work & Travel' },
  { value: 'diploma', label: 'Diploma & sertifika' },
  { value: 'teach', label: 'Teach in USA' },
  { value: 'sinav', label: 'Sınav hazırlığı (IELTS, TOEFL iBT, SAT, GRE / GMAT)' },
  { value: 'kararsiz', label: 'Henüz karar vermedim' },
];

export const UNDECIDED = 'kararsiz';

/** Program select value for a page line id (`uni` -> `universite`), or null when the line has none. */
export function programValue(lineId: string | undefined | null): string | null {
  if (!lineId) return null;
  const record = (lines as Array<{ id: string; mockKey: string | null }>).find((l) => l.id === lineId);
  const key = record?.mockKey ?? null;
  return key && PROGRAM_OPTIONS.some((o) => o.value === key) ? key : null;
}

const trLower = (s: string) => s.toLocaleLowerCase('tr-TR');

export const OTHER_COUNTRY = 'diger';

/**
 * Country select options, following the Avrupa Göç form pattern (user decisions 2026-11-04): the
 * priority destinations in priority order (src/data/countryPriority.ts), the page's own country when
 * it is not one of them, then "Diğer ülkeler". `Henüz karar vermedim` is added by the form.
 * The value is the Turkish name, as in the mock.
 */
export function countryOptions(current?: string | null): Option[] {
  const all = countries as Array<{ id: string; nameTr: string }>;
  const main = byPriority(
    all.filter((c) => priorityRank(c.id) !== Number.POSITIVE_INFINITY || c.nameTr === current),
    (c) => c.id,
  ).map((c) => ({ value: c.nameTr, label: c.nameTr }));
  return [...main, { value: OTHER_COUNTRY, label: 'Diğer ülkeler' }];
}

/** Option value for a page country (an id like `guney-afrika` or a name), or null when unknown. */
export function countryValue(country: string | undefined | null): string | null {
  if (!country) return null;
  const c = (countries as Array<{ id: string; nameTr: string }>).find(
    (x) => x.id === country || trLower(x.nameTr) === trLower(country),
  );
  return c ? c.nameTr : null;
}

/** Preferred-day options of the office form (office hours are weekdays, see site.hours). */
export const DAY_OPTIONS: readonly Option[] = [
  { value: 'fark-etmez', label: 'Fark etmez' },
  { value: 'pazartesi', label: 'Pazartesi' },
  { value: 'sali', label: 'Salı' },
  { value: 'carsamba', label: 'Çarşamba' },
  { value: 'persembe', label: 'Perşembe' },
  { value: 'cuma', label: 'Cuma' },
];

/** Any program spelling (select value, mockKey or line id) to the select vocabulary; unknown values pass through. */
export function normalizeProgram(value: string | undefined | null): string {
  const v = (value ?? '').trim();
  if (!v) return '';
  if (PROGRAM_OPTIONS.some((o) => o.value === v)) return v;
  return programValue(v) ?? v;
}

/** Any country spelling (Turkish name or id) to the Turkish name; unknown values pass through. */
export function normalizeCountry(value: string | undefined | null): string {
  const v = (value ?? '').trim();
  if (!v || v === UNDECIDED || v === OTHER_COUNTRY) return v;
  return countryValue(v) ?? v;
}

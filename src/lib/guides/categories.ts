// Guide categories of the /rehber/ blog (2026-11-23). Every guide gets exactly one category, derived from the
// page itself so the weekly bot (ops/hermes-seo), which cannot set `pill`, never needs an editor:
//   1. the suffix of the hero pill ("Rehber · Şehir" -> "Şehir") when it is a known suffix,
//   2. otherwise keyword rules over the slug, then over the H1 (a bot guide has pill "Rehber"),
//   3. otherwise "basvuru".
// Pure module (no astro:content), unit tested in tests/guide-categories.test.ts. The category pages live at
// /rehber/kategori/<slug>/ (src/pages/rehber/kategori/[category].astro); their rows in the DEDICATED list of
// src/lib/urls.ts must match GUIDE_CATEGORIES (a test checks it).
import cities from '@/data/cities.json';
import type { IconName } from '@/data/icons';

export type GuideCategoryId = 'sehirler' | 'ulkeler' | 'vize' | 'basvuru' | 'universite' | 'dil' | 'aile';

export interface GuideCategory {
  id: GuideCategoryId;
  /** Section heading and breadcrumb name. */
  name: string;
  /** Chip and card label (short). */
  short: string;
  icon: IconName;
  /** Pill suffixes that map here. */
  pills: readonly string[];
  /** Category page head: <title> topic (brand suffix added), meta description, H1 ("Kicker: hook") and lead. */
  title: string;
  description: string;
  h1: string;
  lead: string;
}

export const GUIDE_CATEGORIES: readonly GuideCategory[] = [
  {
    id: 'sehirler',
    name: 'Şehirler',
    short: 'Şehirler',
    icon: 'map-pin',
    pills: ['Şehir', 'Eyalet', 'Bölge', 'Ulaşım'],
    title: 'Öğrenci şehir rehberleri: yaşam ve ulaşım',
    description: 'Londra’dan Toronto’ya öğrenci şehirleri: kira, ulaşım, okullar ve günlük hayat. Her şehir rehberinde kaynaklar ve güncelleme tarihi var.',
    h1: 'Şehir rehberleri: Okuyacağın şehri önceden tanı.',
    lead: 'Kira, ulaşım ve günlük hayat, her şehir için ayrı ayrı.',
  },
  {
    id: 'ulkeler',
    name: 'Ülkeler',
    short: 'Ülkeler',
    icon: 'globe',
    pills: ['Ülke', 'Ülkeler'],
    title: 'Ülke rehberleri: okumak için ülkeleri tanı',
    description: 'İngiltere, İrlanda, Malta, İspanya ve daha fazlası: eğitim sistemi, şehirler, kültür ve günlük hayat. Öğrenci gözüyle yazılmış ülke rehberleri.',
    h1: 'Ülke rehberleri: Gideceğin ülkeyi yakından tanı.',
    lead: 'Eğitim sistemi, şehirler ve kültür, ülke ülke.',
  },
  {
    id: 'vize',
    name: 'Vize ve izinler',
    short: 'Vize',
    icon: 'id-card',
    pills: ['Vize', 'Pasaport', 'Çalışma izni'],
    title: 'Öğrenci vizesi ve pasaport rehberleri',
    description: 'Öğrenci vizesi evrakları, hesapta para, randevu, vize ücretleri, pasaport harcı ve mezuniyet sonrası çalışma izni üzerine kaynaklı rehberler.',
    h1: 'Vize ve izinler: Evrak, para ve randevu.',
    lead: 'Vize dosyasını ve izinleri resmî kaynaklara göre anlattık.',
  },
  {
    id: 'basvuru',
    name: 'Başvuru ve belgeler',
    short: 'Başvuru',
    icon: 'file-check',
    pills: ['Başvuru belgeleri', 'Belgeler', 'Üniversite', 'Diploma tanıma', 'YKS', 'Burs'],
    title: 'Başvuru belgeleri ve burs rehberleri',
    description: 'Yurtdışı üniversite başvurusu, transkript, GPA, niyet mektubu, CV, burslar ve YÖK denkliği. Başvuru dosyanı adım adım hazırlaman için rehberler.',
    h1: 'Başvuru ve belgeler: Dosyanı adım adım hazırla.',
    lead: 'Belgeler, burslar ve denklik, başvuru sırasıyla.',
  },
  {
    id: 'universite',
    name: 'Üniversite ve yüksek lisans',
    short: 'Üniversite',
    icon: 'graduation-cap',
    pills: ['Diploma terimleri', 'Üniversite terimleri', 'Yüksek lisans', 'Erasmus', 'Tıp', 'Eczacılık', 'Diş hekimliği'],
    title: 'Üniversite ve yüksek lisans rehberleri',
    description: 'Yurtdışında yüksek lisans, kabul şartları, tıp, diş hekimliği ve eczacılık, Erasmus ve derece adları. Program kararını kolaylaştıran rehberler.',
    h1: 'Üniversite ve yüksek lisans: Programını bilerek seç.',
    lead: 'Derece adları, kabul şartları ve sağlık bölümleri.',
  },
  {
    id: 'dil',
    name: 'Dil okulu ve lise',
    short: 'Dil ve lise',
    icon: 'languages',
    pills: ['Dil okulu', 'Dil', 'Lise'],
    title: 'Dil okulu ve yurtdışı lise rehberleri',
    description: 'Dil okulu seçimi, süresi ve konaklama, yurtdışında lise, IB, A-Level ve AP farkı, İngilizce ve Almanca üzerine kısa ve kaynaklı rehberler.',
    h1: 'Dil okulu ve lise: Okulu ve süreyi doğru seç.',
    lead: 'Okul, süre ve konaklama; lise programları ve diplomalar.',
  },
  {
    id: 'aile',
    name: 'Aile ve öğrenci hayatı',
    short: 'Aile ve öğrenci',
    icon: 'users',
    pills: ['Veli', 'Öğrenci deneyimi', 'Başlangıç'],
    title: 'Veli ve öğrenci hayatı rehberleri',
    description: 'Çocuğunu yurt dışına gönderen veliler ve ilk kez yola çıkan öğrenciler için: ilk adımlar, öğrenci hayatı ve aile tarafındaki sorular.',
    h1: 'Aile ve öğrenci hayatı: Yola birlikte hazırlanın.',
    lead: 'Veliler ve ilk kez gidecek öğrenciler için.',
  },
];

/** Default category of a guide no rule places. */
export const DEFAULT_GUIDE_CATEGORY: GuideCategoryId = 'basvuru';

/** Category page path: /rehber/kategori/<id>/. */
export const categoryPath = (id: GuideCategoryId): string => `/rehber/kategori/${id}/`;

export function guideCategory(id: GuideCategoryId): GuideCategory {
  const c = GUIDE_CATEGORIES.find((x) => x.id === id);
  if (!c) throw new Error(`unknown guide category "${id}"`);
  return c;
}

const BY_PILL = new Map<string, GuideCategoryId>(GUIDE_CATEGORIES.flatMap((c) => c.pills.map((p) => [p.toLocaleLowerCase('tr'), c.id] as const)));

/** "Rehber · Şehir" -> "Şehir"; null for "Rehber" or no pill. */
export function pillSuffix(pill: string | undefined | null): string | null {
  if (!pill) return null;
  const parts = pill.split('·');
  if (parts.length < 2) return null;
  const suffix = parts.slice(1).join('·').trim();
  return suffix || null;
}

/** ASCII slug of Turkish text: "Almanya’da Öğrenci Vizesi" -> "almanyada-ogrenci-vizesi". */
export function slugify(text: string): string {
  const map: Record<string, string> = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' };
  return text
    .toLocaleLowerCase('tr')
    .replace(/[’'`]/g, '')
    .replace(/[çğıöşüâîû]/g, (ch) => map[ch] ?? ch)
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** City slugs that put a guide in "Şehirler": the city database plus the city guides that exist today. */
const CITY_SLUGS = new Set<string>([
  ...(cities as Array<{ id: string }>).map((c) => c.id),
  'barcelona', 'bonn', 'bristol', 'cape-town', 'chicago', 'dresden', 'frankfurt', 'freiburg', 'heidelberg', 'houston',
  'liverpool', 'los-angeles', 'newcastle', 'ottawa', 'oxford', 'salamanca', 'san-diego', 'santa-barbara', 'vancouver',
  'paris', 'madrid', 'amsterdam', 'viyana', 'sydney', 'melbourne', 'montreal', 'edinburgh', 'cork', 'valletta', 'sliema',
]);

type Rule = [GuideCategoryId, (slug: string, tokens: string[]) => boolean];

const starts = (tokens: string[], prefixes: readonly string[]) => tokens.some((t) => prefixes.some((p) => t.startsWith(p)));
const has = (tokens: string[], words: readonly string[]) => tokens.some((t) => words.includes(t));
// A city name alone or with a Turkish case ending ("berlinde", "londraya"); "romanya" is not "roma".
const CASE_ENDING = '(?:da|de|ta|te|dan|den|tan|ten|daki|deki|ya|ye|a|e|nin|nın|in|ın|un|ün)?';
const CITY_RE = new RegExp(`(^|-)(?:${[...CITY_SLUGS].join('|')})${CASE_ENDING}(-|$)`);
const hasCity = (slug: string) => CITY_RE.test(slug);

/** Keyword rules for a guide without a known pill, in order (first match wins). */
const RULES: readonly Rule[] = [
  ['vize', (_s, t) => starts(t, ['vize', 'pasaport']) || has(t, ['izin', 'izni', 'oturum'])],
  ['basvuru', (_s, t) => starts(t, ['belge', 'basvuru', 'transkript', 'denklik', 'burs'])],
  ['universite', (s, t) => /(^|-)yuksek-lisans/.test(s) || starts(t, ['master', 'universite']) || has(t, ['tip'])],
  ['dil', (s, t) => /(^|-)dil-okul/.test(s) || starts(t, ['lise', 'ingilizce'])],
  ['sehirler', (s) => hasCity(s)],
];

function byKeywords(slug: string): GuideCategoryId | null {
  if (!slug) return null;
  const tokens = slug.split('-');
  return RULES.find(([, test]) => test(slug, tokens))?.[0] ?? null;
}

/** Last path segment of a guide: "/rehber/irlanda-ogrenci-vizesi/" -> "irlanda-ogrenci-vizesi". */
export function guideSlug(path: string): string {
  return path.replace(/\/+$/, '').split('/').pop() ?? '';
}

/** The category of one guide (see the header for the order). */
export function categoryOf(guide: { path: string; pill?: string | null; h1?: string | null }): GuideCategoryId {
  const suffix = pillSuffix(guide.pill);
  const byPill = suffix ? BY_PILL.get(suffix.toLocaleLowerCase('tr')) : undefined;
  if (byPill) return byPill;
  return byKeywords(guideSlug(guide.path)) ?? byKeywords(slugify(guide.h1 ?? '')) ?? DEFAULT_GUIDE_CATEGORY;
}

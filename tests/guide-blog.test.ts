// Blog of /rehber/ (2026-11-23): category mapping, cover resolver order, the list helpers and the category routes.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  categoryOf, categoryPath, GUIDE_CATEGORIES, guideCategory, pillSuffix, slugify, type GuideCategoryId,
} from '@/lib/guides/categories';
import { coverCountry, coverKey, resolveCover } from '@/lib/guides/covers';
import { pageIsBuilt, TEMPLATE_GAP } from '@/lib/gates';
import { routeIndex } from '@/lib/urls';
import { BRAND_SUFFIX, TITLE_MAX, DESCRIPTION_MAX, DESCRIPTION_MIN, withBrand } from '@/lib/seo';
import { compareGuides, groupGuides, isBlogGuide, siblingGuides, type GuideCard } from '@/templates/guide-data';

const EM_DASH = String.fromCharCode(0x2014);

/** Frontmatter scalars of every page file under src/content/pages. */
function pages(): Array<{ file: string; path: string; template: string; pill: string | null; h1: string | null }> {
  const root = join(process.cwd(), 'src/content/pages');
  const walk = (dir: string): string[] =>
    readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? walk(join(dir, f)) : f.endsWith('.md') ? [join(dir, f)] : []));
  return walk(root).map((file) => {
    const fm = readFileSync(file, 'utf8').match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '';
    const get = (k: string) => fm.match(new RegExp(`^${k}:[ \\t]*(.*)$`, 'm'))?.[1].trim().replace(/^(['"])(.*)\1$/, '$2') ?? null;
    return { file, path: get('path') ?? '', template: get('template') ?? '', pill: get('pill'), h1: get('h1') };
  });
}

describe('guide categories', () => {
  const guides = pages().filter((p) => p.template === 'T09' && p.path.startsWith('/rehber/'));

  it('there are guides to check', () => {
    expect(guides.length).toBeGreaterThan(80);
  });

  it('every guide with a known pill gets the category its pill names', () => {
    for (const g of guides) {
      const suffix = pillSuffix(g.pill);
      if (!suffix) continue;
      const expected = GUIDE_CATEGORIES.find((c) => c.pills.includes(suffix))?.id;
      expect(expected, `${g.path}: pill suffix "${suffix}" is not mapped`).toBeDefined();
      expect(categoryOf(g), g.path).toBe(expected);
    }
  });

  it('every pill suffix in use is mapped (a new suffix needs a category)', () => {
    const mapped = new Set(GUIDE_CATEGORIES.flatMap((c) => c.pills));
    const used = new Set(guides.map((g) => pillSuffix(g.pill)).filter((s): s is string => !!s));
    expect([...used].filter((s) => !mapped.has(s))).toEqual([]);
  });

  it('puts the weekly bot guides (pill "Rehber") under vize', () => {
    expect(categoryOf({ path: '/rehber/irlanda-ogrenci-vizesi/', pill: 'Rehber', h1: 'İrlanda öğrenci vizesi: adım adım' })).toBe('vize');
    expect(categoryOf({ path: '/rehber/avustralya-ogrenci-vizesi-kac-gunde-cikar/', pill: 'Rehber' })).toBe('vize');
  });

  it('applies the keyword rules in order when the pill says nothing', () => {
    const cases: Array<[string, GuideCategoryId]> = [
      ['/rehber/schengen-pasaport-suresi/', 'vize'],
      ['/rehber/almanya-calisma-izni/', 'vize'],
      ['/rehber/lise-diplomasi-denklik/', 'basvuru'], // basvuru rule comes before dil
      ['/rehber/transkript-tercumesi/', 'basvuru'],
      ['/rehber/almanyada-burs-imkanlari/', 'basvuru'],
      ['/rehber/italyada-yuksek-lisans/', 'universite'],
      ['/rehber/master-programlari/', 'universite'],
      ['/rehber/macaristanda-tip/', 'universite'],
      ['/rehber/maltada-dil-okulu-fiyatlari/', 'dil'],
      ['/rehber/kanadada-lise/', 'dil'],
      ['/rehber/ingilizce-seviyeleri/', 'dil'],
      ['/rehber/berlinde-ogrenci-hayati/', 'sehirler'],
      ['/rehber/londra-ulasim-kartlari/', 'sehirler'],
      ['/rehber/romanya-hakkinda/', 'basvuru'], // "romanya" is not the city "roma": default
      ['/rehber/yurtdisinda-okumak-icin-ne-lazim/', 'basvuru'], // default
      ['/rehber/tipik-hatalar/', 'basvuru'], // "tipik" is not "tip"
    ];
    for (const [path, cat] of cases) expect(categoryOf({ path, pill: 'Rehber' }), path).toBe(cat);
  });

  it('falls back to the H1 when the slug matches no rule', () => {
    expect(categoryOf({ path: '/rehber/x-y/', pill: 'Rehber', h1: 'Pasaport nasıl alınır?' })).toBe('vize');
    expect(categoryOf({ path: '/rehber/x-y/', pill: null, h1: 'Yüksek lisans için İngilizce' })).toBe('universite');
  });

  it('an unknown pill suffix uses the keyword rules', () => {
    expect(categoryOf({ path: '/rehber/kanada-ogrenci-vizesi/', pill: 'Rehber · Yeni tür' })).toBe('vize');
  });

  it('slugify() folds Turkish letters and apostrophes', () => {
    expect(slugify('Almanya’da Öğrenci Vizesi: İzin ve Şartlar')).toBe('almanyada-ogrenci-vizesi-izin-ve-sartlar');
  });

  it('category pages: head copy within the SEO limits, unique H1 hooks, no em dash', () => {
    const hooks = new Set<string>();
    for (const c of GUIDE_CATEGORIES) {
      const title = withBrand(c.title);
      expect(title.length, c.id).toBeLessThanOrEqual(TITLE_MAX);
      expect(title.endsWith(BRAND_SUFFIX)).toBe(true);
      expect(c.description.length, c.id).toBeGreaterThanOrEqual(DESCRIPTION_MIN);
      expect(c.description.length, c.id).toBeLessThanOrEqual(DESCRIPTION_MAX);
      const m = c.h1.match(/^(.{8,60}?[:?])\s+(.+)$/s);
      expect(m, c.id).not.toBeNull();
      expect([...m![2]].length, c.id).toBeLessThanOrEqual(42);
      hooks.add(m![2].toLocaleLowerCase('tr'));
      for (const t of [c.name, c.short, c.title, c.description, c.h1, c.lead]) expect(t.includes(EM_DASH), c.id).toBe(false);
    }
    expect(hooks.size).toBe(GUIDE_CATEGORIES.length);
  });

  it('every category page is a registered route (DEDICATED in urls.ts) and nothing else lives under /rehber/kategori/', () => {
    for (const c of GUIDE_CATEGORIES) {
      const r = routeIndex.get(categoryPath(c.id));
      expect(r, c.id).toBeDefined();
      expect(r!.template).toBe('T02');
      expect(r!.title).toBe(c.name);
    }
    const extra = [...routeIndex.keys()].filter((p) => p.startsWith('/rehber/kategori/') && !GUIDE_CATEGORIES.some((c) => categoryPath(c.id) === p));
    expect(extra).toEqual([]);
    expect(() => guideCategory('nope' as GuideCategoryId)).toThrow();
  });
});

describe('guide covers', () => {
  it('coverKey() drops /rehber/ and the trailing slash and joins the rest with "-"', () => {
    expect(coverKey('/rehber/sehirler/berlin/')).toBe('sehirler-berlin');
    expect(coverKey('/rehber/ulkeler/italya/sicilya/')).toBe('ulkeler-italya-sicilya');
    expect(coverKey('/rehber/irlanda-ogrenci-vizesi/')).toBe('irlanda-ogrenci-vizesi');
  });

  it('coverCountry() finds the first country token, also with two-word names and case endings', () => {
    expect(coverCountry('ulkeler-italya-sicilya')).toBe('italya');
    expect(coverCountry('ulkeler-amerika-eyaletler-kaliforniya')).toBe('amerika');
    expect(coverCountry('ingiltere-ingilizcesi-amerikan-ingilizcesi')).toBe('ingiltere');
    expect(coverCountry('amerikan-ingilizcesi')).toBe('amerika');
    expect(coverCountry('yeni-zelanda-vizesi')).toBe('yeni-zelanda');
    expect(coverCountry('guney-korede-universite')).toBe('guney-kore');
    expect(coverCountry('almanyada-yuksek-lisans')).toBe('almanya');
    expect(coverCountry('yeni-baslayanlar')).toBeNull();
    expect(coverCountry('sehirler-berlin')).toBeNull();
  });

  const has = (files: string[]) => (f: string) => files.includes(f);

  it('resolves own cover, then country photo, then category art, then none', () => {
    const keys = ['ulkeler-italya-sicilya', 'sicilya-bolge-rehberi'];
    const all = ['ulkeler-italya-sicilya.webp', 'country/italya.webp', 'category/ulkeler.webp'];
    expect(resolveCover(keys, 'ulkeler', has(all))).toEqual({ kind: 'own', file: 'ulkeler-italya-sicilya.webp' });
    expect(resolveCover(keys, 'ulkeler', has(all.slice(1)))).toEqual({ kind: 'country', file: 'country/italya.webp', country: 'italya' });
    expect(resolveCover(keys, 'ulkeler', has(all.slice(2)))).toEqual({ kind: 'category', file: 'category/ulkeler.webp' });
    expect(resolveCover(keys, 'ulkeler', has([]))).toEqual({ kind: 'none', file: null });
  });

  it('accepts the content file name as a second own-cover key', () => {
    const keys = ['sehirler-berlin', 'berlin-sehir-rehberi'];
    expect(resolveCover(keys, 'sehirler', has(['berlin-sehir-rehberi.webp', 'category/sehirler.webp']))).toEqual({ kind: 'own', file: 'berlin-sehir-rehberi.webp' });
    expect(resolveCover(keys, 'sehirler', has(['sehirler-berlin.webp', 'berlin-sehir-rehberi.webp']))).toEqual({ kind: 'own', file: 'sehirler-berlin.webp' });
  });

  it('a city guide without a country token goes straight to the category art', () => {
    expect(resolveCover(['sehirler-berlin'], 'sehirler', has(['country/almanya.webp', 'category/sehirler.webp']))).toEqual({ kind: 'category', file: 'category/sehirler.webp' });
  });

  it('only the category of the guide counts', () => {
    expect(resolveCover(['gpa-nedir'], 'basvuru', has(['category/vize.webp']))).toEqual({ kind: 'none', file: null });
  });
});

describe('guide list helpers', () => {
  const card = (path: string, category: GuideCategoryId, day: string): GuideCard => ({
    path, href: path, title: path, text: '', category, updated: new Date(day), country: null, search: '', cover: { kind: 'none', image: null, alt: '' },
  });

  it('isBlogGuide(): T09 under /rehber/, not the hub, not noindex', () => {
    expect(isBlogGuide({ path: '/rehber/gpa-nedir/', template: 'T09', noindex: false })).toBe(true);
    expect(isBlogGuide({ path: '/rehber/', template: 'T02', noindex: false })).toBe(false);
    expect(isBlogGuide({ path: '/rehber/sehirler/', template: 'T02', noindex: false })).toBe(false);
    expect(isBlogGuide({ path: '/universite/almanya/', template: 'T09', noindex: false })).toBe(false);
    expect(isBlogGuide({ path: '/rehber/gizli/', template: 'T09', noindex: true })).toBe(false);
  });

  it('compareGuides(): newest first, then P0 before P2, then by path', () => {
    const list = [
      { path: '/rehber/b/', updated: new Date('2026-11-10'), priority: 'P2' },
      { path: '/rehber/a/', updated: new Date('2026-11-10'), priority: 'P2' },
      { path: '/rehber/c/', updated: new Date('2026-11-10'), priority: 'P0' },
      { path: '/rehber/d/', updated: new Date('2026-11-20'), priority: 'P2' },
    ].sort(compareGuides);
    expect(list.map((x) => x.path)).toEqual(['/rehber/d/', '/rehber/c/', '/rehber/a/', '/rehber/b/']);
  });

  it('groupGuides() follows the category order and drops empty categories', () => {
    const groups = groupGuides([card('/rehber/a/', 'vize', '2026-11-01'), card('/rehber/b/', 'sehirler', '2026-11-01')]);
    expect(groups.map((g) => g.category.id)).toEqual(['sehirler', 'vize']);
  });

  it('siblingGuides(): the next guides of the same category, wrapping round, never the page itself', () => {
    const list = [
      card('/rehber/v1/', 'vize', '2026-11-05'),
      card('/rehber/s1/', 'sehirler', '2026-11-05'),
      card('/rehber/v2/', 'vize', '2026-11-04'),
      card('/rehber/v3/', 'vize', '2026-11-03'),
      card('/rehber/v4/', 'vize', '2026-11-02'),
    ];
    expect(siblingGuides(list, '/rehber/v1/').map((g) => g.path)).toEqual(['/rehber/v2/', '/rehber/v3/', '/rehber/v4/']);
    expect(siblingGuides(list, '/rehber/v3/').map((g) => g.path)).toEqual(['/rehber/v4/', '/rehber/v1/', '/rehber/v2/']);
    expect(siblingGuides(list, '/rehber/s1/')).toEqual([]);
    expect(siblingGuides(list, '/rehber/yok/')).toEqual([]);
  });
});

describe('bot template gate', () => {
  it('a page with the template gap is never built, on preview either', () => {
    expect(pageIsBuilt({ dataGaps: [TEMPLATE_GAP] }, false)).toBe(false);
    expect(pageIsBuilt({ dataGaps: [TEMPLATE_GAP] }, true)).toBe(false);
    expect(pageIsBuilt({ dataGaps: ['panel-draft'] }, false)).toBe(true);
    expect(pageIsBuilt({ dataGaps: ['panel-draft'] }, true)).toBe(false);
    expect(pageIsBuilt({ dataGaps: [] }, true)).toBe(true);
  });
});

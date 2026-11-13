import { describe, expect, it } from 'vitest';
import {
  canonical,
  ogImageUrl,
  pageTypeFor,
  prodRobots,
  resolveSeo,
  robotsContent,
  seoProblems,
  withBrand,
  type SeoSource,
} from '@/lib/seo';

const EM = String.fromCharCode(0x2014);
const entry = (data: Partial<SeoSource['data']> = {}): SeoSource => ({
  data: {
    path: '/dil-okullari/',
    title: withBrand('Dil okulları: yurtdışında dil eğitimi'),
    description:
      'Yurtdışında dil okulu seçenekleri, ülkeler, kurs türleri ve fiyat aralıkları. Ücretsiz ön görüşmede planını yazalım.',
    template: 'T02',
    breadcrumb: [
      ['Ana sayfa', '/'],
      ['Dil okulları', '/dil-okullari/'],
    ],
    noindex: false,
    dataGaps: [],
    updatedDate: new Date('2026-11-03'),
    ...data,
  },
});

describe('resolveSeo()', () => {
  it('maps frontmatter and template defaults', () => {
    const seo = resolveSeo(entry());
    expect(seo.title.endsWith(' | Campus Global')).toBe(true);
    expect(seo.pageType).toBe('CollectionPage');
    expect(seo.type).toBe('website');
    expect(seo.ogImage).toBe('/og/default.jpg');
    expect(seo.modifiedAt?.toISOString().slice(0, 10)).toBe('2026-11-03');
  });

  it('override wins over frontmatter', () => {
    const seo = resolveSeo(entry(), { pageType: 'WebPage', noindex: true, ogImage: undefined });
    expect(seo.pageType).toBe('WebPage');
    expect(seo.noindex).toBe(true);
    expect(seo.ogImage).toBe('/og/default.jpg'); // undefined overrides do not erase defaults
  });

  it('guides are og:type article', () => {
    expect(resolveSeo(entry({ template: 'T09' })).type).toBe('article');
  });

  it('throws on a title over 60 chars', () => {
    expect(() => resolveSeo(entry({ title: 'x'.repeat(61) }))).toThrow(/title is 61 chars/);
  });

  it('throws on a description outside 70..155', () => {
    expect(() => resolveSeo(entry({ description: 'kısa' }))).toThrow(/description is 4 chars/);
    expect(() => resolveSeo(entry({ description: 'a'.repeat(156) }))).toThrow(/description is 156 chars/);
  });

  it('throws on a bad path', () => {
    expect(() => resolveSeo(entry({ path: '/Dil-Okullari' }))).toThrow(/path does not match/);
  });

  it('throws when the last breadcrumb is not the page path or the first is not home', () => {
    expect(() =>
      resolveSeo(entry({ breadcrumb: [['Ana sayfa', '/'], ['Başka', '/universite/']] })),
    ).toThrow(/last breadcrumb item/);
    expect(() => resolveSeo(entry({ breadcrumb: [['Dil okulları', '/dil-okullari/']] }))).toThrow(/first breadcrumb/);
  });

  it('throws on an em dash', () => {
    expect(() => resolveSeo(entry({ title: `Dil okulları ${EM} yurtdışı | Campus Global` }))).toThrow(/U\+2014/);
  });
});

describe('helpers', () => {
  it('pageTypeFor() special pages', () => {
    expect(pageTypeFor('T13', '/iletisim/')).toBe('ContactPage');
    expect(pageTypeFor('T12', '/hakkimizda/')).toBe('AboutPage');
    expect(pageTypeFor('T11H', '/ofisler/')).toBe('CollectionPage');
    expect(pageTypeFor('T04', '/dil-okullari/malta/')).toBe('WebPage');
  });

  it('robots: preview is always noindex,follow; production follows the page', () => {
    const seo = resolveSeo(entry());
    expect(robotsContent(seo, false)).toBe('noindex,follow');
    expect(robotsContent(seo, true)).toBe('index,follow,max-image-preview:large');
    expect(robotsContent({ ...seo, noindex: true }, true)).toBe('noindex,follow');
    expect(prodRobots(seo)).toBe('index');
    expect(prodRobots({ ...seo, noindex: true })).toBe('noindex');
  });

  it('canonical() and og:image are absolute on the production host', () => {
    expect(canonical('/dil-okullari/')).toBe('https://campusglobal.com.tr/dil-okullari/');
    expect(ogImageUrl(resolveSeo(entry()))).toBe('https://campusglobal.com.tr/og/default.jpg');
  });

  it('seoProblems() is empty for a valid page', () => {
    expect(seoProblems(resolveSeo(entry()))).toEqual([]);
  });
});

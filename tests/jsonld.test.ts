import { describe, expect, it } from 'vitest';
import {
  article,
  breadcrumb,
  buildGraph,
  check,
  clean,
  course,
  faqPage,
  ids,
  itemList,
  idSlug,
  localBusiness,
  organization,
  serializeGraph,
  service,
  telephoneDisplay,
  videoObject,
  webApplication,
  type GraphPage,
  type JsonLdGraph,
} from '@/lib/jsonld';

const inner: GraphPage = {
  title: 'Malta dil okulları: kurslar ve şehirler | Campus Global',
  description: 'Malta dil okulu seçenekleri, kurs türleri ve başvuru adımları. Ücretsiz ön görüşmede planını birlikte yazalım.',
  path: '/dil-okullari/malta/',
  pageType: 'WebPage',
  breadcrumb: [
    ['Ana sayfa', '/'],
    ['Dil okulları', '/dil-okullari/'],
    ['Malta', '/dil-okullari/malta/'],
  ],
  modifiedAt: new Date('2026-11-03T10:00:00Z'),
};
const home: GraphPage = { ...inner, path: '/', breadcrumb: [['Ana sayfa', '/']] };

const nodeTypes = (g: JsonLdGraph) => g['@graph'].map((n) => n['@type']);

describe('buildGraph', () => {
  it('home: full Organization + WebSite + WebPage, no breadcrumb, no potentialAction', () => {
    const g = buildGraph(home);
    expect(nodeTypes(g)).toEqual(['Organization', 'WebSite', 'WebPage']);
    const org = g['@graph'][0];
    expect(org['@id']).toBe('https://campusglobal.com.tr/#organization');
    expect(org.telephone).toBe('+90 212 909 20 34');
    expect(org.email).toBe('info@campusglobal.com.tr');
    expect(org).not.toHaveProperty('sameAs'); // all social links are null today
    expect(org).not.toHaveProperty('department'); // no verified office
    expect(org).not.toHaveProperty('aggregateRating');
    expect(g['@graph'][1]).not.toHaveProperty('potentialAction');
    expect(g['@graph'][2].about).toEqual({ '@id': ids.organization });
    expect(check(g)).toEqual([]);
  });

  it('inner page: compact Organization, WebPage and BreadcrumbList with absolute items', () => {
    const g = buildGraph(inner);
    expect(nodeTypes(g)).toEqual(['Organization', 'WebPage', 'BreadcrumbList']);
    expect(Object.keys(g['@graph'][0]).sort()).toEqual(['@id', '@type', 'logo', 'name', 'url']);
    const page = g['@graph'][1];
    expect(page['@id']).toBe('https://campusglobal.com.tr/dil-okullari/malta/#webpage');
    expect(page.breadcrumb).toEqual({ '@id': 'https://campusglobal.com.tr/dil-okullari/malta/#breadcrumb' });
    expect(page.dateModified).toBe('2026-11-03');
    const items = g['@graph'][2].itemListElement as Array<Record<string, unknown>>;
    expect(items.map((i) => i.item)).toEqual([
      'https://campusglobal.com.tr/',
      'https://campusglobal.com.tr/dil-okullari/',
      'https://campusglobal.com.tr/dil-okullari/malta/',
    ]);
    expect(check(g)).toEqual([]);
  });

  it('departments become office references on the full Organization', () => {
    const org = clean(organization({ departments: ['ankara'] }));
    expect(org.department).toEqual([{ '@id': 'https://campusglobal.com.tr/ofisler/ankara/#office' }]);
  });

  it('extras are appended and checked', () => {
    const g = buildGraph(inner, {
      extra: [service(inner), faqPage(inner.path, [{ q: 'Malta pahalı mı?', a: 'Bütçene göre seçenek var.' }]), null],
    });
    expect(nodeTypes(g)).toEqual(['Organization', 'WebPage', 'BreadcrumbList', 'Service', 'FAQPage']);
    expect(g['@graph'][3].name).toBe('Malta');
    expect(check(g)).toEqual([]);
  });

  it('serializeGraph escapes "<"', () => {
    const g = buildGraph({ ...inner, description: `${inner.description} </script>` });
    expect(serializeGraph(g)).not.toContain('</script>');
    expect(JSON.parse(serializeGraph(g))['@graph'][1].description).toContain('</script>');
  });

  it('telephoneDisplay() formats the confirmed number', () => {
    expect(telephoneDisplay()).toBe('+90 212 909 20 34');
  });
});

describe('builders', () => {
  it('localBusiness() returns null for an unverified office or one without an address', () => {
    const base = { slug: 'ankara', cityName: 'Ankara', address: null, verified: true };
    expect(localBusiness(base)).toBeNull();
    expect(
      localBusiness({ ...base, verified: false, address: { street: 'x', postalCode: null, locality: 'y', region: 'z' } }),
    ).toBeNull();
  });

  it('localBusiness() builds the office node for a verified office', () => {
    const node = clean(
      localBusiness({
        slug: 'ankara',
        cityName: 'Ankara',
        verified: true,
        address: { street: 'Test Cad. 1', postalCode: null, locality: 'Çankaya', region: 'Ankara' },
        openingHours: [{ days: ['Mo', 'Fr'], opens: '09:00', closes: '18:30' }],
      })!,
    );
    expect(node['@id']).toBe('https://campusglobal.com.tr/ofisler/ankara/#office');
    expect(node.address).not.toHaveProperty('postalCode');
    expect((node.openingHoursSpecification as Array<Record<string, unknown>>)[0].dayOfWeek).toEqual(['Monday', 'Friday']);
    const g: JsonLdGraph = { '@context': 'https://schema.org', '@graph': [node] };
    expect(check(g)).toEqual([]);
  });

  it('article() falls back to the Organization as author', () => {
    const a = clean(article(inner, { headline: 'Malta rehberi' }));
    expect(a.author).toEqual({ '@id': ids.organization });
    expect(a.dateModified).toBe('2026-11-03');
  });

  it('webApplication() uses the last crumb as name', () => {
    expect(webApplication(inner).name).toBe('Malta');
  });

  it('itemList() only accepts built routes', () => {
    expect(() => itemList('/', [{ name: 'Yok', path: '/yok-boyle-bir-sayfa/' }])).toThrow(/not a known route/);
    const list = itemList('/ofisler/', [{ name: 'İletişim', path: '/iletisim/' }])!;
    expect((list.itemListElement as Array<Record<string, unknown>>)[0].url).toBe('https://campusglobal.com.tr/iletisim/');
  });

  it('breadcrumb() is null below 2 items', () => {
    expect(breadcrumb('/', [['Ana sayfa', '/']])).toBeNull();
  });
});

describe('check()', () => {
  const good = () => buildGraph(inner, { extra: [faqPage(inner.path, [{ q: 'Soru bir?', a: 'Cevap.' }])] });

  it('flags an injected aggregateRating (top level and nested)', () => {
    const g = good();
    g['@graph'][0].aggregateRating = { '@type': 'AggregateRating', ratingValue: 4.9, reviewCount: 1240 };
    const problems = check(g);
    expect(problems.some((p) => p.includes('"aggregateRating"'))).toBe(true);
    expect(problems.some((p) => p.includes('"AggregateRating"'))).toBe(true);
  });

  it('flags a review property', () => {
    const g = good();
    g['@graph'][1].review = [{ '@type': 'Review', reviewBody: 'x' }];
    expect(check(g).some((p) => p.includes('"review"'))).toBe(true);
  });

  it('flags a SearchAction on WebSite', () => {
    const g = buildGraph(home);
    g['@graph'][1].potentialAction = {
      '@type': 'SearchAction',
      target: 'https://campusglobal.com.tr/?s={q}',
      'query-input': 'required name=q',
    };
    const problems = check(g);
    expect(problems.some((p) => p.includes('"potentialAction"'))).toBe(true);
    expect(problems.some((p) => p.includes('"SearchAction"'))).toBe(true);
  });

  it('flags a bad breadcrumb (wrong position, missing name, relative item, single item)', () => {
    const g = good();
    const crumb = g['@graph'][2];
    const items = crumb.itemListElement as Array<Record<string, unknown>>;
    items[1].position = 5;
    items[2].name = '';
    items[0].item = '/';
    const problems = check(g);
    expect(problems.filter((p) => p.includes('BreadcrumbList item')).length).toBe(3);
    crumb.itemListElement = [items[0]];
    expect(check(g).some((p) => p.includes('needs 2+ items'))).toBe(true);
  });

  it('flags LocalBusiness without address, Article without headline, duplicate @id, em dash', () => {
    const g = good();
    g['@graph'].push({ '@type': 'LocalBusiness', '@id': ids.office('izmir'), name: 'X' });
    g['@graph'].push({ '@type': 'Article', '@id': ids.article(inner.path) });
    g['@graph'].push({ '@type': 'Service', '@id': ids.webpage(inner.path), name: `a ${String.fromCharCode(0x2014)} b` });
    const problems = check(g);
    expect(problems.some((p) => p.includes('LocalBusiness needs name + address'))).toBe(true);
    expect(problems.some((p) => p.includes('Article without headline'))).toBe(true);
    expect(problems.some((p) => p.includes('duplicate @id'))).toBe(true);
    expect(problems.some((p) => p.includes('U+2014'))).toBe(true);
  });

  it('checks FAQ questions against the visible page text when given', () => {
    expect(check(good(), { pageText: '<h3>Soru   bir?</h3> <p>Cevap.</p>' })).toEqual([]);
    expect(check(good(), { pageText: 'başka bir metin' }).some((p) => p.includes('not visible'))).toBe(true);
  });
});

describe('videoObject', () => {
  const page: GraphPage = { title: 'x | Campus Global', description: 'd'.repeat(80), path: '/rehber/italya-ogrenci-deneyimi/' };
  it('builds a VideoObject with absolute urls, upload date and ISO duration', () => {
    const node = videoObject(page, { id: 'DeL_pZbx8j5', title: 'Roma’da tıp okuyor', uploaded: '2026-10-07', seconds: 85 });
    expect(node).toMatchObject({
      '@type': 'VideoObject',
      '@id': ids.video(page.path, 'DeL_pZbx8j5'),
      name: 'Roma’da tıp okuyor',
      uploadDate: '2026-10-07',
      duration: 'PT1M25S',
      contentUrl: 'https://campusglobal.com.tr/videos/stories/DeL_pZbx8j5.mp4',
      thumbnailUrl: ['https://campusglobal.com.tr/videos/stories/DeL_pZbx8j5.webp'],
    });
  });
  it('returns null without an upload date', () => {
    expect(videoObject(page, { id: 'abc', title: 't' })).toBeNull();
  });
  it('joins title and page description with one full stop at most', () => {
    const d = (title: string) => videoObject(page, { id: 'abc', title, uploaded: '2026-10-07' })?.description;
    expect(d('IMAT sınavı zor mu?')).toBe(`IMAT sınavı zor mu? ${page.description}`);
    expect(d('Harika!')).toBe(`Harika! ${page.description}`);
    expect(d('Roma’da tıp okuyor.')).toBe(`Roma’da tıp okuyor. ${page.description}`);
    expect(d('Roma’da tıp okuyor')).toBe(`Roma’da tıp okuyor. ${page.description}`);
  });
});

describe('course', () => {
  const page: GraphPage = {
    title: 'St Giles London Central: haftalık fiyatlar | Campus Global',
    description: 'St Giles London Central’ın 2027 haftalık ders ücretleri, kayıt ücreti ve konaklama seçenekleri okulun kendi fiyat listesinden.',
    path: '/dil-okullari/ingiltere/londra/st-giles/',
    breadcrumb: [
      ['Ana sayfa', '/'],
      ['Dil okulları', '/dil-okullari/'],
      ['İngiltere', '/dil-okullari/ingiltere/'],
      ['St Giles London Central', '/dil-okullari/ingiltere/londra/st-giles/'],
    ],
  };
  const input = {
    name: 'Peak Morning Course (haftada 20 ders, 09.00-12.50)',
    description: 'St Giles London Central, Peak Morning Course: haftada 20 ders, sabah 09.00-12.50.',
    provider: { name: 'St Giles International', url: 'https://www.stgiles-international.com/' },
    currency: 'GBP',
    validFrom: '2026-12-29',
    validThrough: '2027-12-24',
    bands: [
      { weeksMin: 1, weeksMax: 3, pricePerWeek: 441 },
      { weeksMin: 24, pricePerWeek: 311 },
    ],
  };

  it('builds a Course with the provider and one Offer per week band', () => {
    const node = course(page.path, input);
    expect(node).toMatchObject({
      '@type': 'Course',
      '@id': `https://campusglobal.com.tr/dil-okullari/ingiltere/londra/st-giles/#course-${idSlug(input.name)}`,
      name: input.name,
      url: 'https://campusglobal.com.tr/dil-okullari/ingiltere/londra/st-giles/',
      provider: { '@type': 'Organization', name: 'St Giles International', url: 'https://www.stgiles-international.com/' },
    });
    const offers = node.offers as Array<Record<string, unknown>>;
    expect(offers).toHaveLength(2);
    expect(offers[0]).toMatchObject({
      '@type': 'Offer',
      price: 441,
      priceCurrency: 'GBP',
      validFrom: '2026-12-29',
      validThrough: '2027-12-24',
      url: 'https://campusglobal.com.tr/dil-okullari/ingiltere/londra/st-giles/',
      priceSpecification: { '@type': 'UnitPriceSpecification', price: 441, priceCurrency: 'GBP', unitCode: 'WEE' },
      eligibleQuantity: { '@type': 'QuantitativeValue', minValue: 1, maxValue: 3, unitCode: 'WEE' },
    });
  });

  it('leaves maxValue out of an open-ended band', () => {
    const offers = course(page.path, input).offers as Array<{ eligibleQuantity: Record<string, unknown> }>;
    expect(offers[1].eligibleQuantity).toEqual({ '@type': 'QuantitativeValue', minValue: 24, unitCode: 'WEE' });
  });

  it('gives each course its own @id and passes the graph checks next to the breadcrumb', () => {
    const other = { ...input, name: 'Off-Peak Afternoon Course (haftada 20 ders, 13.55-17.45)' };
    const g = buildGraph(page, { extra: [course(page.path, input), course(page.path, other)] });
    expect(nodeTypes(g)).toEqual(['Organization', 'WebPage', 'BreadcrumbList', 'Course', 'Course']);
    expect(new Set(g['@graph'].map((n) => n['@id'])).size).toBe(5);
    expect(check(g)).toEqual([]);
    expect(JSON.stringify(g)).not.toMatch(/aggregateRating|"review"/);
  });

  it('makes an ASCII id fragment from a Turkish course name', () => {
    expect(idSlug('Peak Morning Course (haftada 20 ders, 09.00-12.50)')).toBe('peak-morning-course-haftada-20-ders-09-00-12-50');
    expect(idSlug('Yoğun İngilizce (ışık)')).toBe('yogun-ingilizce-isik');
  });
});

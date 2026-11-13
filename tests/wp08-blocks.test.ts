// WP-08 content blocks (Astro Container API) and the template helpers in src/templates/page-data.ts.
// The full templates are proven by the fixture build (src/content/pages/_fixtures), not here.
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { parseHTML } from 'linkedom';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import Facts from '@/components/blocks/Facts.astro';
import TopicCards from '@/components/blocks/TopicCards.astro';
import CostTable from '@/components/blocks/CostTable.astro';
import Faq from '@/components/blocks/Faq.astro';
import RelatedCards from '@/components/blocks/RelatedCards.astro';
import OfficeCards from '@/components/blocks/OfficeCards.astro';
import GapBanner from '@/components/blocks/GapBanner.astro';
import { countryName, defaultHeads, firstSentence, gapPrefix, headsOf, iconOf, listItems, titleTopic } from '@/templates/page-data';
import { resolveLocalAnchors } from '@/lib/local-anchors';
import type { ResolvedTile } from '@/components/sections/destinations';
import { isProd } from '@/lib/placeholder';

vi.mock('astro:content', () => {
  const offices = import.meta.glob('/src/content/offices/*.json', { eager: true, import: 'default' });
  return {
    getCollection: async (name: string) =>
      name === 'offices' ? Object.entries(offices).map(([id, data]) => ({ id, collection: name, data })) : [],
  };
});

let container: AstroContainer;
beforeAll(async () => {
  container = await AstroContainer.create();
});
const render = async (c: unknown, props: Record<string, unknown>) => {
  const html = await container.renderToString(c as never, { props });
  return parseHTML(`<!doctype html><html><body><main>${html}</main></body></html>`).document;
};

describe('page-data helpers', () => {
  it('derives title topics, gap prefixes and country names', () => {
    expect(titleTopic('Almanya’da üniversite: kamu ve özel | Campus Global')).toBe('Almanya’da üniversite');
    expect(titleTopic('İletişim')).toBe('İletişim');
    expect(gapPrefix('/universite/almanya/')).toBe('universite.almanya');
    expect(gapPrefix('/')).toBe('home');
    expect(countryName('almanya')).toBe('Almanya');
    expect(countryName(undefined)).toBeUndefined();
  });

  it('gives neutral heads and lets frontmatter heads win', () => {
    const data = {
      breadcrumb: [['Ana sayfa', '/'], ['Malta', '/dil-okullari/malta/']] as [string, string][],
      sections: { process: { variant: 'basic', steps: [1, 2, 3, 4] }, faqs: [], related: [], stories: [] },
    } as never;
    const d = defaultHeads(data);
    expect(d.facts?.title).toBe('Malta kısaca');
    expect(d.process?.lead).toBe('Dört adımda ne olacağını, sorularınla birlikte anlatalım.');
    expect(d.faq?.title).toBe('Aklına takılanlar');
    const withHeads = { ...(data as object), sections: { ...(data as { sections: object }).sections, heads: { faq: { title: 'Malta hakkında' } } } } as never;
    expect(headsOf(withHeads).faq?.title).toBe('Malta hakkında');
    expect(headsOf(withHeads).related?.title).toBe('Buradan nereye?');
  });

  it('checks icon names', () => {
    expect(iconOf('landmark', 't')).toBe('landmark');
    expect(() => iconOf('no-such-icon', 't')).toThrow(/unknown icon/);
  });

  it('lists only tiles whose route is built (ItemList = visible tiles of built pages)', () => {
    const tile = (path: string) => ({ name: path, path }) as unknown as ResolvedTile;
    expect(listItems([tile('/iletisim/'), tile('/universite/not-written/')])).toEqual([{ name: '/iletisim/', path: '/iletisim/' }]);
  });
});

describe('Facts', () => {
  const items = [
    { value: '12', label: 'ülke' },
    { value: '', label: 'dönemsel güncellenir', gap: 'blokaj tutarı' },
  ];
  it('renders the mock dl.stats inside section[aria-labelledby=facts-title]', async () => {
    const doc = await render(Facts, { items, title: 'Almanya kısaca', lead: 'Özet', gapKey: 'facts.x' });
    expect(doc.querySelector('section.section[aria-labelledby="facts-title"] h2#facts-title')?.textContent).toBe('Almanya kısaca');
    expect(doc.querySelectorAll('dl.stats > .stat').length).toBe(isProd ? 1 : 2);
    expect(doc.querySelector('.stat-num')?.textContent).toBe('12');
  });
  it.skipIf(isProd)('shows a gap cell as the amber chip on preview', async () => {
    const doc = await render(Facts, { items, title: 'T', gapKey: 'facts.x' });
    expect(doc.querySelector('.stat-num .ph')?.getAttribute('data-gap')).toBe('facts.x.2');
  });
  it('renders nothing without cells', async () => {
    const doc = await render(Facts, { items: [], title: 'T' });
    expect(doc.querySelector('section')).toBeNull();
  });
});

describe('CostTable', () => {
  const rows = [
    { label: 'Harç', note: 'Ülkeye göre', value: null, gap: 'yıllık harç' },
    { label: 'Evrak', value: 'Liste hâlinde' },
  ];
  // 2026-11-05: an offer sheet; a row without an amount stays and reads "Teklifte yazılı".
  it('renders the offer sheet; null values read "Teklifte yazılı" (chip only on preview)', async () => {
    const doc = await render(CostTable, { title: 'Bütçe', cardTitle: 'Kalemler', rows, footnote: 'Gizli kalem yok.', gapKey: 'cost.x', updated: new Date('2026-11-04') });
    expect(doc.querySelector('section[aria-labelledby="cost-title"] .offer .offer-title')?.textContent).toBe('Kalemler');
    expect(doc.querySelectorAll('.offer-row').length).toBe(2);
    expect(doc.querySelector('.offer-v.is-open')?.textContent).toContain('Teklifte yazılı');
    if (!isProd) expect(doc.querySelector('.offer-row .ph')?.getAttribute('data-gap')).toBe('cost.x.1');
    expect(doc.body.textContent).toContain('Son güncelleme: 4 Kasım 2026');
    expect(doc.querySelector('.offer-aside')?.textContent).toContain('Gizli kalem yok.');
  });
  it('prints no "Son güncelleme" without a real value', async () => {
    const doc = await render(CostTable, { title: 'Bütçe', cardTitle: 'K', rows: [rows[0]], updated: new Date('2026-11-04') });
    expect(doc.body.textContent ?? '').not.toContain('Son güncelleme');
  });
  it('a text row (currency) does not count as a price for "Son güncelleme"', async () => {
    const doc = await render(CostTable, { title: 'B', cardTitle: 'K', rows: [rows[0], { label: 'Para birimi', value: 'Euro', kind: 'text' }], updated: new Date('2026-11-04') });
    expect(doc.body.textContent ?? '').not.toContain('Son güncelleme');
  });
  it('throws for an unknown head icon', async () => {
    await expect(render(CostTable, { title: 'B', cardTitle: 'K', rows, icon: 'nope' })).rejects.toThrow(/unknown icon/);
  });
});

describe('TopicCards', () => {
  it('renders spec cards with a plain title (highlight only on request) and check lists', async () => {
    const doc = await render(TopicCards, { title: 'Almanya’ya özel olanlar', lead: 'L', items: [{ icon: 'landmark', title: 'İki tür', body: 'Metin', checks: ['Bir'] }] });
    expect(doc.querySelector('section.soft-panel[aria-labelledby="spec-title"] h2')?.textContent).toBe('Almanya’ya özel olanlar');
    expect(doc.querySelector('h2 .hl')).toBeNull();
    expect(doc.querySelector('.tri-grid.tri-grid-3')).not.toBeNull();
    const hl = await render(TopicCards, { title: 'T', highlight: true, items: [{ icon: 'landmark', title: 'x', body: 'y' }] });
    expect(hl.querySelector('h2 .hl')?.textContent).toBe('T');
    expect(doc.querySelectorAll('.topic .topic-list li').length).toBe(1);
  });
  it('throws for an unknown icon', async () => {
    await expect(render(TopicCards, { title: 'T', items: [{ icon: 'nope', title: 'x', body: 'y' }] })).rejects.toThrow(/unknown icon/);
  });
});

describe('Faq', () => {
  it('renders native details with the exact item text, and nothing without items', async () => {
    const items = [{ q: 'Studienkolleg herkese şart mı?', a: 'Hayır. Profile göre değişir.' }];
    const doc = await render(Faq, { items, lead: 'Sorular' });
    expect(doc.querySelector('section#sss[aria-labelledby="sss-title"] details.faq-item summary span')?.textContent).toBe(items[0].q);
    expect(doc.querySelector('.faq-a p')?.textContent).toBe(items[0].a);
    expect((await render(Faq, { items: [] })).querySelector('section')).toBeNull();
  });
});

describe('RelatedCards', () => {
  it('links known routes with the route title as fallback', async () => {
    const doc = await render(RelatedCards, { items: ['/iletisim/', { path: '/araclar/uygunluk-kontrolu/', icon: 'target', title: 'Uygunluk', text: 'Kısa test.' }], where: '/t/' });
    const links = [...doc.querySelectorAll('#ilgili a.rel')];
    expect(links.map((a) => a.getAttribute('href'))).toEqual(['/iletisim/', '/araclar/uygunluk-kontrolu/']);
    expect(links[0].querySelector('.rel-title')?.textContent).toBe('İletişim');
    expect(links[1].querySelector('.rel-text')?.textContent).toBe('Kısa test.');
    // 2026-11-05: V1 editorial list; tools still say what they do, other rows show only the arrow.
    expect(links.map((a) => a.querySelector('.rel-go')?.textContent?.trim())).toEqual(['', 'Uygunluğunu gör']);
    expect(doc.querySelector('section#ilgili')?.classList.contains('rel-sec')).toBe(true);
    expect(doc.querySelectorAll('#ilgili [data-rel-v]').length).toBeGreaterThan(0);
  });
  it('fails for a path that is not a known route', async () => {
    await expect(render(RelatedCards, { items: ['/yok-boyle-bir-sayfa/'], where: '/t/' })).rejects.toThrow(/not a known route/);
  });
});

describe('OfficeCards', () => {
  const ankara = {
    slug: 'ankara', cityName: 'Ankara', district: 'Çankaya', phone: null, openingHours: null, verified: false,
    address: { street: 'Barbaros, Tunalı Hilmi Cad. No:81 Yavuz İş Merkezi 5. Kat D:9', postalCode: '06660', locality: 'Çankaya', region: 'Ankara' },
  };
  it('hides an unverified address and falls back to the central phone and hours', async () => {
    const doc = await render(OfficeCards, { offices: [ankara] });
    const card = doc.querySelector('#ofisler li.office');
    expect(card?.querySelector('h3')?.textContent).toBe('Ankara');
    expect(card?.textContent).not.toContain('Tunalı Hilmi');
    expect(card?.querySelector('a[href="tel:+902129092034"]')?.textContent).toBe('0212 909 20 34');
    expect(card?.textContent).toContain('Hafta içi 09:00-18:30');
    expect(card?.textContent).toContain(isProd ? 'Adres bilgisi için arayın' : '[veri: Ankara ofisi adresi]');
  });
  it('prints the address of a verified office', async () => {
    const doc = await render(OfficeCards, { offices: [{ ...ankara, verified: true }] });
    expect(doc.querySelector('li.office')?.textContent).toContain('Barbaros, Tunalı Hilmi Cad. No:81 Yavuz İş Merkezi 5. Kat D:9, 06660 Çankaya/Ankara');
  });
});

describe('OfficeCards headquarters', () => {
  it('a headquarters office without a district shows "Merkez"', async () => {
    const doc = await render(OfficeCards, { offices: [{ slug: 'istanbul', cityName: 'İstanbul', district: null, isHeadquarters: true, address: null, phone: null, openingHours: null, verified: false }] });
    expect(doc.querySelector('li.office p')?.textContent).toBe('Merkez');
  });
});

describe('related card and local-anchor helpers', () => {
  it('firstSentence keeps only the first sentence', () => {
    expect(firstSentence('Bir cümle. İkinci cümle.')).toBe('Bir cümle.');
    expect(firstSentence('Noktasız metin')).toBe('Noktasız metin');
  });
  it('resolveLocalAnchors points a link at an in-page id only when the id exists', () => {
    const html = '<a class="btn" href="/ucretsiz-danismanlik/" data-local-anchor="#ucretsiz-danismanlik">A</a><a href="/x/" data-local-anchor="#yok">B</a><section id="ucretsiz-danismanlik"></section>';
    const out = resolveLocalAnchors(html);
    expect(out).toContain('href="#ucretsiz-danismanlik" data-local-anchor="#ucretsiz-danismanlik"');
    expect(out).toContain('<a href="/x/" data-local-anchor="#yok">');
  });
});

describe('GapBanner', () => {
  it('shows the amber banner on preview only', async () => {
    const doc = await render(GapBanner, { gaps: ['fixture'] });
    expect(doc.querySelector('[data-gap-banner="fixture"] .ph') !== null).toBe(!isProd);
    expect((await render(GapBanner, { gaps: [] })).querySelector('[data-gap-banner]')).toBeNull();
  });
});

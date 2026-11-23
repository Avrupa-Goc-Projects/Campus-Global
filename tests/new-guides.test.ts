// "Yeni rehberler" on the /rehber/ hub: the rules (newGuides, hubLinkedPaths) and the block (NewGuides.astro).
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { parseHTML } from 'linkedom';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import NewGuides from '@/components/blocks/NewGuides.astro';
import { hubLinkedPaths, newGuides } from '@/templates/page-data';

const page = (path: string, over: Record<string, unknown> = {}) => ({
  path,
  title: `${path} başlık | Campus Global`,
  cardTitle: undefined as string | undefined,
  noindex: false,
  dataGaps: [] as string[],
  updatedDate: new Date('2026-11-01'),
  ...over,
});

const hub = {
  path: '/rehber/',
  body: 'Önce [YKS şart mı](/rehber/yurtdisinda-okumak-icin-yks-sart-mi/) sorusuna bak, sonra [CV](/rehber/cv-ne-demek/#ornek).',
  sections: {
    chooser: {
      question: 'Soru?',
      options: [
        { icon: 'compass', name: 'A', hint: 'h', detail: '<p><a class="link" href="/rehber/gpa-nedir/">GPA</a></p>', link: { label: 'x', path: '/rehber/essay-nedir/' } },
        { icon: 'compass', name: 'B', hint: 'h', detail: '<p>Bağlantısız.</p>' },
      ],
    },
    related: ['/rehber/transkript-nedir/', { path: '/rehber/erasmus/' }],
  },
};

// The block reads the pages collection; two real routes, so href() resolves them.
const COLLECTION = [
  { data: { ...page('/rehber/'), template: 'T02' } },
  { data: page('/rehber/cv-ne-demek/') },
  { data: page('/rehber/niyet-mektubu-nedir/', { cardTitle: 'Niyet mektubu', updatedDate: new Date('2026-11-12') }) },
  { data: page('/rehber/master-ne-demek/', { updatedDate: new Date('2026-11-18'), title: 'Master ne demek? Kısaltmalar | Campus Global' }) },
  { data: page('/rehber/otomatik-sablon/', { dataGaps: ['hermes-template'] }) },
];
vi.mock('astro:content', () => ({
  getCollection: async (name: string, filter?: (e: unknown) => boolean) => (name === 'pages' ? COLLECTION.filter((e) => !filter || filter(e)) : []),
  render: async () => ({ Content: () => null, headings: [] }),
}));

let container: AstroContainer;
beforeAll(async () => {
  container = await AstroContainer.create();
});

describe('newGuides', () => {
  it('collects every hand-made hub link: body Markdown, chooser HTML and link, related cards', () => {
    expect([...hubLinkedPaths(hub)].sort()).toEqual([
      '/rehber/cv-ne-demek/', '/rehber/erasmus/', '/rehber/essay-nedir/', '/rehber/gpa-nedir/', '/rehber/transkript-nedir/',
      '/rehber/yurtdisinda-okumak-icin-yks-sart-mi/',
    ]);
  });

  it('lists built, indexable one-level guides the hub does not link, newest first', () => {
    const pages = [
      page('/rehber/'), // the hub itself
      page('/rehber/cv-ne-demek/'), // linked from the body (with a #hash)
      page('/rehber/gpa-nedir/'), // linked from the chooser
      page('/rehber/erasmus/'), // a related card
      page('/rehber/ulkeler/ingiltere/'), // two levels deep
      page('/universite/almanya/'), // another family
      page('/rehber/taslak/', { dataGaps: ['panel-draft'] }), // a draft never builds in production
      page('/rehber/gizli/', { noindex: true }),
      page('/rehber/eski/', { updatedDate: new Date('2026-10-01') }),
      page('/rehber/yeni/', { updatedDate: new Date('2026-11-19'), cardTitle: 'Yeni konu' }),
      page('/rehber/ayni-gun-b/', { updatedDate: new Date('2026-11-05'), title: 'B konusu: ayrıntı | Campus Global' }),
      page('/rehber/ayni-gun-a/', { updatedDate: new Date('2026-11-05'), title: 'A konusu | Campus Global' }),
    ];
    expect(newGuides(pages, hub)).toEqual([
      { path: '/rehber/yeni/', title: 'Yeni konu', updated: '2026-11-19' },
      { path: '/rehber/ayni-gun-a/', title: 'A konusu', updated: '2026-11-05' },
      { path: '/rehber/ayni-gun-b/', title: 'B konusu', updated: '2026-11-05' },
      { path: '/rehber/eski/', title: '/rehber/eski/ başlık', updated: '2026-10-01' },
    ]);
  });

  it('is empty when the hub links every guide', () => {
    expect(newGuides([page('/rehber/cv-ne-demek/'), page('/rehber/gpa-nedir/')], hub)).toEqual([]);
  });
});

describe('<NewGuides>', () => {
  const render = async (body: string) => {
    const entry = { data: { ...page('/rehber/'), sections: { related: [] } }, body };
    const html = await container.renderToString(NewGuides as never, { props: { hub: entry } });
    return parseHTML(`<!doctype html><html><body><main>${html}</main></body></html>`).document;
  };

  it('renders the list as links under one heading, newest first, without data-gap pages', async () => {
    const doc = await render('Önce [CV](/rehber/cv-ne-demek/) rehberine bak.');
    expect(doc.querySelector('[data-new-guides] h2')?.textContent).toBe('Yeni rehberler');
    const links = [...doc.querySelectorAll('[data-new-guides] li a')].map((a) => [a.getAttribute('href'), a.textContent]);
    expect(links).toEqual([
      ['/rehber/master-ne-demek/', 'Master ne demek? Kısaltmalar'],
      ['/rehber/niyet-mektubu-nedir/', 'Niyet mektubu'],
    ]);
  });

  it('renders nothing when the hub already links every guide', async () => {
    const doc = await render('[a](/rehber/cv-ne-demek/) [b](/rehber/niyet-mektubu-nedir/) [c](/rehber/master-ne-demek/)');
    expect(doc.querySelector('[data-new-guides]')).toBeNull();
  });
});

import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { parseHTML } from 'linkedom';
import { beforeAll, describe, expect, it } from 'vitest';
import BaseLayout from '@/layouts/BaseLayout.astro';
import SeoHead from '@/components/seo/SeoHead.astro';
import GapPage from './fixtures/GapPage.astro';
import { resolveSeo, withBrand } from '@/lib/seo';
import { faqPage, service } from '@/lib/jsonld';
import { isProd } from '@/lib/placeholder';

const seo = resolveSeo({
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
    dataGaps: ['price-matrix'],
  },
});

let container: AstroContainer;
beforeAll(async () => {
  container = await AstroContainer.create();
});

const headOf = (html: string) => parseHTML(html.includes('<html') ? html : `<html><head>${html}</head></html>`).document;

describe.skipIf(isProd)('SeoHead (preview build)', () => {
  it('is a preview test run', () => {
    expect(isProd).toBe(false);
  });

  it('emits exactly the AG head set of plan 6.3, in order', async () => {
    const html = await container.renderToString(SeoHead, { props: { seo, gaps: ['b-gap', 'a-gap'] } });
    const doc = headOf(html);
    const tags = [...doc.head.children].map((el) => {
      const name = el.getAttribute('name') ?? el.getAttribute('property') ?? el.getAttribute('rel') ?? el.getAttribute('type');
      return `${el.tagName.toLowerCase()}${name ? `[${name}]` : ''}`;
    });
    expect(tags).toEqual([
      'title',
      'meta[description]',
      'link[canonical]',
      'meta[robots]',
      'meta[og:type]',
      'meta[og:locale]',
      'meta[og:site_name]',
      'meta[og:title]',
      'meta[og:description]',
      'meta[og:url]',
      'meta[og:image]',
      'meta[twitter:card]',
      'meta[cg-prod-robots]',
      'meta[cg-gaps]',
      'script[application/ld+json]',
    ]);
    const attr = (sel: string, a = 'content') => doc.querySelector(sel)?.getAttribute(a);
    expect(doc.querySelector('title')?.textContent).toBe('Dil okulları: yurtdışında dil eğitimi | Campus Global');
    expect(attr('link[rel=canonical]', 'href')).toBe('https://campusglobal.com.tr/dil-okullari/');
    expect(attr('meta[name=robots]')).toBe('noindex,follow'); // forced on preview
    expect(attr('meta[name=cg-prod-robots]')).toBe('index'); // production semantics
    expect(attr('meta[name=cg-gaps]')).toBe('a-gap,b-gap,price-matrix');
    expect(attr('meta[property="og:locale"]')).toBe('tr_TR');
    expect(attr('meta[property="og:site_name"]')).toBe('Campus Global');
    expect(attr('meta[property="og:url"]')).toBe('https://campusglobal.com.tr/dil-okullari/');
    expect(attr('meta[property="og:image"]')).toBe('https://campusglobal.com.tr/og/default.jpg');
    expect(attr('meta[name="twitter:card"]')).toBe('summary_large_image');
    expect(doc.querySelector('link[hreflang]')).toBeNull();
    const graph = JSON.parse(doc.querySelector('script[type="application/ld+json"]')!.textContent!);
    expect(graph['@graph'].map((n: { '@type': string }) => n['@type'])).toEqual([
      'Organization',
      'CollectionPage',
      'BreadcrumbList',
    ]);
  });

  it('fails the render when the graph breaks a rule', async () => {
    const bad = { ...seo, jsonld: [{ '@type': 'Thing', '@id': 'https://campusglobal.com.tr/#x', aggregateRating: { ratingValue: 5 } }] };
    await expect(container.renderToString(SeoHead, { props: { seo: bad } })).rejects.toThrow(/aggregateRating/);
  });

  it('fails the render on an invalid PageSeo', async () => {
    await expect(container.renderToString(SeoHead, { props: { seo: { ...seo, title: 'x'.repeat(61) } } })).rejects.toThrow(
      /title is 61 chars/,
    );
  });

  it('adds template nodes from seo.jsonld', async () => {
    const extra = { ...seo, jsonld: [service(seo), faqPage(seo.path, [{ q: 'Soru?', a: 'Cevap.' }])] };
    const html = await container.renderToString(SeoHead, { props: { seo: extra } });
    const graph = JSON.parse(headOf(html).querySelector('script[type="application/ld+json"]')!.textContent!);
    expect(graph['@graph'].map((n: { '@type': string }) => n['@type'])).toContain('FAQPage');
  });
});

describe('BaseLayout', () => {
  const render = (props: Record<string, unknown>, body = '<h1>Merhaba</h1>') =>
    container.renderToString(BaseLayout, { props: { seo, ...props }, slots: { default: body } });

  it('head order: charset, viewport-fit=cover, color-scheme, LCP preload first, then font, SEO, icons', async () => {
    const html = await render({ lcpImage: { src: '/_astro/hero.avif', type: 'image/avif', media: '(min-width: 1024px)' } });
    const doc = parseHTML(html).document;
    expect(doc.documentElement.getAttribute('lang')).toBe('tr');
    expect(doc.querySelector('meta[name=viewport]')?.getAttribute('content')).toBe(
      'width=device-width, initial-scale=1, viewport-fit=cover',
    );
    expect(doc.querySelector('meta[name=color-scheme]')?.getAttribute('content')).toBe('only light');
    const preloads = [...doc.querySelectorAll('head link[rel=preload]')];
    expect(preloads[0].getAttribute('href')).toBe('/_astro/hero.avif');
    expect(preloads[0].getAttribute('as')).toBe('image');
    expect(preloads[0].getAttribute('fetchpriority')).toBe('high');
    expect(preloads[0].getAttribute('media')).toBe('(min-width: 1024px)');
    // Exactly one font preload: the latin Figtree file.
    const fontPreloads = preloads.filter((l) => l.getAttribute('as') === 'font');
    expect(fontPreloads.length).toBe(1);
    expect(fontPreloads[0].getAttribute('href')).toMatch(/figtree.*-latin-[0-9a-f]+\.woff2$/);
    expect(doc.head.innerHTML).toContain('@font-face');
    expect(doc.head.innerHTML).toContain('--font-figtree');
    expect(doc.querySelector('meta[name=theme-color]')?.getAttribute('content')).toBe('#ECFAF7');
    expect(doc.querySelector('link[rel=icon]')?.getAttribute('href')).toBe('/favicon.ico');
    expect(doc.querySelector('link[rel=apple-touch-icon]')?.getAttribute('href')).toBe('/apple-touch-icon.png');
    expect(doc.querySelector('link[rel=manifest]')?.getAttribute('href')).toBe('/site.webmanifest');
    expect(doc.querySelectorAll('title').length).toBe(1);
    expect(doc.querySelector('main#main h1')?.textContent).toBe('Merhaba');
  });

  it('without lcpImage the first preload is the font', async () => {
    const doc = parseHTML(await render({})).document;
    expect(doc.querySelector('head link[rel=preload]')?.getAttribute('as')).toBe('font');
  });

  it('emits #cg-page JSON and the boot module script', async () => {
    const html = await render({ page: { program: 'dil', who: 'parent' }, stories: [{ key: 's1', name: '</script>' }] });
    const doc = parseHTML(html).document;
    const json = JSON.parse(doc.querySelector('script#cg-page[type="application/json"]')!.textContent!);
    expect(json).toEqual({ program: 'dil', who: 'parent', stories: [{ key: 's1', name: '</script>' }] });
    expect(html).not.toContain('"name":"</script>"');
    expect(doc.querySelector('script[type=module]')).not.toBeNull();
  });

  it('chrome flags: topbar and mbar default on, viewer follows stories', async () => {
    const all = await render({ stories: [{ key: 's1' }] });
    const none = await render({ chrome: { topbar: false, mbar: false } });
    const allDoc = parseHTML(all).document;
    const noneDoc = parseHTML(none).document;
    // StoryViewer (WP-06) renders only when the page has stories.
    expect(allDoc.querySelector('#viewer[data-cg="viewer"]')).not.toBeNull();
    expect(noneDoc.querySelector('#viewer')).toBeNull();
    // WP-05 chrome is real now: count its root markers instead of stub comments.
    const chromeMarkers = (html: string) => {
      const doc = parseHTML(html).document;
      return ['a.skip', '.topbar', 'header#top', '#mnav', 'footer.site-footer'].filter(
        (sel) => doc.querySelector(sel) !== null,
      ).length;
    };
    expect(chromeMarkers(all)).toBe(5); // SkipLink, TopBar, Header, MobileMenu, Footer
    expect(chromeMarkers(none)).toBe(4); // no TopBar
    expect(parseHTML(none).document.querySelector('.topbar')).toBeNull();
    // WP-13 chrome: StickyBar follows the mbar flag; WhatsAppSheet and ConsentBanner are always on.
    const wp13 = (doc: Document) => ['#mbar', '#wa-sheet', '#cg-consent'].filter((sel) => doc.querySelector(sel) !== null);
    expect(wp13(allDoc)).toEqual(['#mbar', '#wa-sheet', '#cg-consent']);
    expect(wp13(noneDoc)).toEqual(['#wa-sheet', '#cg-consent']);
  });

  it.skipIf(isProd)('records need() gaps from the page body into the cg-gaps meta, once per page', async () => {
    const first = parseHTML(await container.renderToString(GapPage, { props: { seo } })).document;
    expect(first.querySelector('meta[name=cg-gaps]')?.getAttribute('content')).toBe('fixture.child-gap,price-matrix');
    // The next page without that section does not inherit the key.
    const next = parseHTML(await render({ seo: { ...seo, dataGaps: [] } })).document;
    expect(next.querySelector('meta[name=cg-gaps]')).toBeNull();
  });
});

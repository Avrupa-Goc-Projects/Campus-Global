// Failing overlays for the fixture site: one broken rule per case. See generate.mjs.
// The em-dash rules are NOT here: a committed file with U+2014 would trip repo-wide em-dash greps, so the
// tests write those two files at run time.
import { ORIGIN, PAGES, PROD_ROBOTS, graphFor, renderPage } from './pages.mjs';

const spec = (path) => PAGES.find((p) => p.path === path);
const fileOf = (path) => (path === '/404.html' ? '404.html' : `${path.slice(1)}index.html`);
const HUB = '/dil-okullari/';
const UNI = '/universite/';
const MALTA = '/dil-okullari/malta/';
const HOME = '/';

/** Overlay with one page re-rendered from its spec plus a patch. */
const page = (name, path, patch) => ({ name, files: { [`dist/${fileOf(path)}`]: renderPage({ ...spec(path), ...patch }) } });
/** Same, with the graph edited by a function. */
const graph = (name, path, edit) => {
  const g = graphFor(spec(path));
  const out = edit(g) ?? g;
  return page(name, path, { graph: out });
};
const node = (g, type) => g['@graph'].find((n) => n['@type'] === type);

export function failCases() {
  const other = spec(HUB);
  const seo = [
    page('seo-lang', UNI, { lang: 'en' }),
    page('seo-h1-zero', UNI, { h1Count: 0 }),
    page('seo-h1-two', UNI, { h1Count: 2 }),
    page('seo-title-long', UNI, { title: 'Yurtdışında üniversite okumak için ülke seçimi, bütçe ve başvuru | Campus Global' }),
    page('seo-title-missing', UNI, { title: null }),
    page('seo-desc-short', UNI, { desc: 'Çok kısa bir açıklama.' }),
    page('seo-desc-long', UNI, { desc: 'Uzun açıklama. '.repeat(14) }),
    page('seo-canonical-missing', UNI, { canonical: null }),
    page('seo-canonical-origin', UNI, { canonical: 'https://example.com/universite/', og: { 'og:url': 'https://example.com/universite/' } }),
    page('seo-canonical-no-slash', UNI, { canonical: `${ORIGIN}/universite`, og: { 'og:url': `${ORIGIN}/universite` } }),
    page('seo-canonical-query', UNI, { canonical: `${ORIGIN}/universite/?a=1`, og: { 'og:url': `${ORIGIN}/universite/?a=1` } }),
    page('seo-canonical-self', UNI, { canonical: `${ORIGIN}${HUB}`, og: { 'og:url': `${ORIGIN}${HUB}` } }),
    page('seo-robots-missing', UNI, { robots: null }),
    page('seo-robots-invalid', UNI, { robots: 'index,nofollow' }),
    page('seo-og-missing', UNI, { og: { 'og:image': null } }),
    page('seo-og-url-mismatch', UNI, { og: { 'og:url': `${ORIGIN}${HUB}` } }),
    page('seo-img-alt', UNI, { imgs: ['<img src="/og/default.jpg">'] }),
    page('seo-veri-text', UNI, { body: '<p>[veri: ofis adresi]</p>' }),
    page('seo-cg-gaps-meta', UNI, { extraHead: '<meta name="cg-gaps" content="office.istanbul.district">' }),
    page('seo-external-script', UNI, { extraHead: '<script src="https://cdn.example.com/lib.js"></script>' }),
    page('seo-404-indexable', '/404.html', { robots: PROD_ROBOTS }),
    page('seo-dup-title', UNI, { title: other.title }),
    page('seo-dup-desc', UNI, { desc: other.desc }),
    {
      name: 'seo-stray-page',
      files: { 'dist/dev/kitchen/index.html': renderPage({ ...spec(UNI), path: '/dev/kitchen/', title: 'Geliştirici deneme sayfası | Campus Global', desc: other.desc.replace('Malta', 'Test') }) },
    },
    {
      name: 'seo-dup-headterm',
      files: { 'src/content/pages/uni-hub.md': `---\npath: /universite/\ntemplate: T02\nline: uni\nheadTerm: ${spec(HUB).md.headTerm}\n---\n\nfixture\n` },
    },
  ];
  const ld = [
    page('jsonld-parse', UNI, { ldBlocks: ['{"@context": "https://schema.org", "@graph": ['] }),
    page('jsonld-two-graphs', UNI, { ldBlocks: [JSON.stringify(graphFor(spec(UNI))), JSON.stringify(graphFor(spec(UNI)))] }),
    page('jsonld-none', UNI, { noJsonLd: true }),
    graph('jsonld-no-webpage', UNI, (g) => { g['@graph'] = g['@graph'].filter((n) => n['@type'] !== 'WebPage'); }),
    graph('jsonld-webpage-id', UNI, (g) => { node(g, 'WebPage')['@id'] = `${ORIGIN}/baska/#webpage`; }),
    graph('jsonld-org-home-compact', HOME, (g) => { const o = node(g, 'Organization'); delete o.telephone; delete o.email; }),
    graph('jsonld-org-full-elsewhere', MALTA, (g) => { node(g, 'Organization').telephone = '+90 212 909 20 34'; }),
    graph('jsonld-aggregate-rating', UNI, (g) => { node(g, 'WebPage').aggregateRating = { '@type': 'AggregateRating', ratingValue: 4.9, reviewCount: 10 }; }),
    graph('jsonld-review-type', UNI, (g) => { g['@graph'].push({ '@type': 'Review', '@id': `${ORIGIN}/universite/#review`, name: 'x' }); }),
    graph('jsonld-potential-action', HOME, (g) => { node(g, 'WebSite').potentialAction = { '@type': 'SearchAction', target: 'x' }; }),
    graph('jsonld-breadcrumb-position', UNI, (g) => { node(g, 'BreadcrumbList').itemListElement[1].position = 5; }),
    graph('jsonld-breadcrumb-relative', UNI, (g) => { node(g, 'BreadcrumbList').itemListElement[0].item = '/'; }),
    graph('jsonld-breadcrumb-last', UNI, (g) => { node(g, 'BreadcrumbList').itemListElement[1].item = `${ORIGIN}${HUB}`; }),
    page('jsonld-faq-invisible', MALTA, { faq: [...spec(MALTA).faq, ['Görünmeyen bir soru mu bu?', 'Evet, sayfada yok.']] }),
    graph('jsonld-localbusiness', UNI, (g) => { g['@graph'].push({ '@type': 'LocalBusiness', '@id': `${ORIGIN}/ofisler/x/#office`, name: 'Campus Global X Ofisi' }); }),
  ];
  const sitemap = (paths) => `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${paths.map((p) => `<url><loc>${ORIGIN}${p}</loc></url>`).join('')}</urlset>`;
  const indexable = PAGES.filter((p) => p.indexable !== false && p.path !== '/404.html').map((p) => p.path);
  const orphan = { path: '/dil-okullari/orphan/', template: 'T04', title: 'Yetim sayfa deneme verisi | Campus Global', desc: spec(MALTA).desc.replace('Malta', 'Yetim'), h1: 'Yetim sayfa', links: ['/'] };
  const links = [
    page('links-unresolved', UNI, { links: [...spec(UNI).links, '/yok-boyle-bir-sayfa/'] }),
    page('links-no-slash', UNI, { links: [...spec(UNI).links, '/dil-okullari'] }),
    page('links-redirect-source', UNI, { links: [...spec(UNI).links, '/dil-okullari/malta-eski/'] }),
    page('links-merge-anchor', MALTA, { body: '<section id="sss"><h2>Sık sorulan sorular</h2></section>' }),
    {
      name: 'links-orphan',
      files: {
        'dist/dil-okullari/orphan/index.html': renderPage(orphan),
        'dist/sitemap-0.xml': sitemap([...indexable, orphan.path]),
        'src/content/pages/dil-orphan.md': '---\npath: /dil-okullari/orphan/\ntemplate: T04\nline: dil\n---\n\nfixture\n',
        'dist/_routes.json': JSON.stringify([...PAGES.filter((p) => p.path !== '/404.html'), orphan].map((p) => ({ path: p.path, template: p.template }))),
      },
    },
    { name: 'links-sitemap-missing', files: { 'dist/sitemap-0.xml': sitemap(indexable.filter((p) => p !== UNI)) } },
    { name: 'links-sitemap-extra', files: { 'dist/sitemap-0.xml': sitemap([...indexable, '/tesekkurler/']) } },
    page('links-tool-dil', MALTA, { links: [HUB] }),
    page('links-tool-uni', UNI, { links: [HOME] }),
    page('links-asset-missing', UNI, { extraHead: '<link rel="stylesheet" href="/_astro/nope.css">' }),
    page('links-anchor-missing', HUB, { links: [...spec(HUB).links, '/dil-okullari/malta/#yok-boyle-id'] }),
    page('links-insecure', UNI, { links: [...spec(UNI).links, 'http://campusglobal.com.tr/'] }),
  ];
  const ph = [
    page('ph-gap-attr', UNI, { body: '<span class="ph" data-gap="office.istanbul.district">veri</span>' }),
    page('ph-sample-attr', UNI, { body: '<span class="cg-ornek" data-sample>örnek</span>' }),
    page('ph-sample-image', UNI, { imgs: ['<img src="/_astro/sample-mt1.jfVohQ0Q.jpg" alt="">'] }),
    { name: 'ph-sample-file', files: { 'dist/_astro/sample-mt1.jfVohQ0Q.jpg': 'jpg' } },
    page('ph-prod-robots-meta', UNI, { extraHead: '<meta name="cg-prod-robots" content="index">' }),
    page('ph-gaps-meta', UNI, { extraHead: '<meta name="cg-gaps" content="site.social.instagram">' }),
  ];
  return [...seo, ...ld, ...links, ...ph];
}

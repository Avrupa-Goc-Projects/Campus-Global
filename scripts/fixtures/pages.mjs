// Page model of the fixture site (see generate.mjs). Plain strings, no framework.
export const ORIGIN = 'https://campusglobal.com.tr';
export const PROD_ROBOTS = 'index,follow,max-image-preview:large';
const ORG_ID = `${ORIGIN}/#organization`;

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
export const canonicalOf = (path) => (path === '/404.html' ? null : `${ORIGIN}${path}`);

/** The Avrupa Göç @id scheme graph of one page (same node shapes as src/lib/jsonld.ts). */
export function graphFor(spec) {
  const url = canonicalOf(spec.path) ?? `${ORIGIN}/404/`;
  const home = spec.path === '/';
  const nodes = [
    home
      ? {
          '@type': 'Organization', '@id': ORG_ID, name: 'Campus Global', url: `${ORIGIN}/`,
          logo: { '@type': 'ImageObject', url: `${ORIGIN}/brand/logo-mark.png`, width: 500, height: 500 },
          email: 'info@campusglobal.com.tr', telephone: '+90 212 909 20 34', areaServed: { '@type': 'Country', name: 'Türkiye' },
        }
      : {
          '@type': 'Organization', '@id': ORG_ID, name: 'Campus Global', url: `${ORIGIN}/`,
          logo: { '@type': 'ImageObject', url: `${ORIGIN}/brand/logo-mark.png`, width: 500, height: 500 },
        },
  ];
  if (home) {
    nodes.push({ '@type': 'WebSite', '@id': `${ORIGIN}/#website`, url: `${ORIGIN}/`, name: 'Campus Global', inLanguage: 'tr-TR', publisher: { '@id': ORG_ID } });
  }
  nodes.push({
    '@type': 'WebPage', '@id': `${url}#webpage`, url, name: spec.title, description: spec.desc, inLanguage: 'tr-TR',
    isPartOf: { '@id': `${ORIGIN}/#website` },
  });
  if (spec.breadcrumb) {
    nodes.push({
      '@type': 'BreadcrumbList', '@id': `${url}#breadcrumb`,
      itemListElement: spec.breadcrumb.map(([name, p], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `${ORIGIN}${p}` })),
    });
  }
  if (spec.faq) {
    nodes.push({
      '@type': 'FAQPage', '@id': `${url}#faq`,
      mainEntity: spec.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
    });
  }
  return { '@context': 'https://schema.org', '@graph': nodes };
}

/** HTML of one page. Every field has a passing default; the failing fixtures override single fields. */
export function renderPage(spec) {
  const url = canonicalOf(spec.path);
  const canonical = spec.canonical === undefined ? url : spec.canonical;
  const robots = spec.robots === undefined ? (spec.indexable === false ? 'noindex,follow' : PROD_ROBOTS) : spec.robots;
  const og = { 'og:title': spec.title, 'og:description': spec.desc, 'og:url': canonical ?? url ?? `${ORIGIN}/404/`, 'og:image': `${ORIGIN}/og/default.jpg`, ...(spec.og ?? {}) };
  const ogTags = Object.entries(og).filter(([, v]) => v !== null).map(([k, v]) => `<meta property="${k}" content="${esc(v)}">`).join('\n');
  const h1s = Array.from({ length: spec.h1Count ?? 1 }, () => `<h1>${esc(spec.h1 ?? spec.title)}</h1>`).join('\n');
  const links = (spec.links ?? []).map((l) => `<p><a href="${l}">${l}</a></p>`).join('\n');
  const graph = spec.graphRaw ?? JSON.stringify(spec.graph ?? graphFor(spec)).replace(/</g, '\\u003c');
  const ld = spec.noJsonLd ? '' : (spec.ldBlocks ?? [graph]).map((g) => `<script type="application/ld+json">${g}</script>`).join('\n');
  return `<!doctype html>
<html${spec.lang === null ? '' : ` lang="${spec.lang ?? 'tr'}"`}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${spec.title === null ? '' : `<title>${esc(spec.title)}</title>`}
${spec.desc === null ? '' : `<meta name="description" content="${esc(spec.desc)}">`}
${canonical === null ? '' : `<link rel="canonical" href="${esc(canonical)}">`}
${robots === null ? '' : `<meta name="robots" content="${robots}">`}
${ogTags}
${spec.extraHead ?? ''}
${ld}
<link rel="stylesheet" href="/_astro/app.css">
<script type="module" src="/_astro/app.js"></script>
</head>
<body>
<main>
${spec.h1Count === 0 ? '' : h1s}
<p>${esc(spec.text ?? 'Bu sayfa deneme verisidir.')}</p>
${spec.body ?? ''}
${links}
${(spec.imgs ?? []).join('\n')}
</main>
</body>
</html>
`;
}

const DESC = (s) => `${s} Ücretsiz ön görüşme için bize yaz.`;
const FAQ = [
  ['Malta dil okulu kaç hafta sürer?', 'Kurs süresi hedefine göre değişir; çoğu öğrenci dört ile on iki hafta arasında bir program seçer.'],
  ['Malta için vize gerekir mi?', 'Vize durumu ülkene ve kalış süreni göre değişir; danışmanımız güncel koşulu seninle birlikte kontrol eder.'],
];

/** The passing site: 7 pages and a 404. `md` describes the content-folder frontmatter the checks read. */
export const PAGES = [
  {
    path: '/', template: 'T01', title: 'Yurtdışı eğitim danışmanlığı | Campus Global',
    desc: DESC('Yurtdışında dil okulu, üniversite ve yüksek lisans için yolun her adımında yanındayız.'),
    links: ['/dil-okullari/', '/universite/', '/araclar/dil-okulu-fiyat-hesaplama/', '/araclar/uygunluk-kontrolu/'],
  },
  {
    path: '/dil-okullari/', template: 'T02', title: 'Yurtdışında dil okulu: ülkeler ve fiyatlar | Campus Global',
    desc: DESC('Malta, İngiltere ve İrlanda gibi ülkelerde dil okulu seçeneklerini karşılaştır.'),
    h1: 'Yurtdışında dil okulu', breadcrumb: [['Ana sayfa', '/'], ['Dil okulu', '/dil-okullari/']],
    links: ['/', '/dil-okullari/malta/', '/araclar/dil-okulu-fiyat-hesaplama/'], md: { file: 'dil-hub', line: 'dil', headTerm: 'yurtdisi dil okulu' },
  },
  {
    path: '/dil-okullari/malta/', template: 'T04', title: 'Malta dil okulu: süre, okul ve maliyet | Campus Global',
    desc: DESC('Malta dil okullarında süre, konaklama ve ders yoğunluğu seçeneklerini tek yerde gör.'),
    h1: 'Malta dil okulu', breadcrumb: [['Ana sayfa', '/'], ['Dil okulu', '/dil-okullari/'], ['Malta', '/dil-okullari/malta/']],
    faq: FAQ, links: ['/dil-okullari/', '/araclar/dil-okulu-fiyat-hesaplama/'],
    body: `<section id="eski-malta"><h2>Eski Malta sayfasından</h2><p>Birleştirilen içerik burada.</p></section>
<section id="sss"><h2>Sık sorulan sorular</h2>${FAQ.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</section>`,
    md: { file: 'dil-malta', line: 'dil', headTerm: 'malta dil okulu', mergedFrom: [{ path: '/dil-okullari/malta-eski/', anchor: 'eski-malta' }] },
  },
  {
    path: '/universite/', template: 'T02', title: 'Yurtdışında üniversite: ülkeler ve başvuru | Campus Global',
    desc: DESC('Yurtdışında lisans okumak için ülke, bütçe ve başvuru seçeneklerini karşılaştır.'),
    h1: 'Yurtdışında üniversite', breadcrumb: [['Ana sayfa', '/'], ['Üniversite', '/universite/']],
    links: ['/', '/araclar/uygunluk-kontrolu/'], md: { file: 'uni-hub', line: 'uni', headTerm: 'yurtdisinda universite' },
  },
  {
    path: '/araclar/dil-okulu-fiyat-hesaplama/', template: 'T10', title: 'Dil okulu fiyat hesaplama aracı | Campus Global',
    desc: DESC('Ülke, hafta ve konaklama seç; dil okulu toplam maliyetini kişisel bilgi vermeden gör.'),
    h1: 'Dil okulu fiyat hesaplama', breadcrumb: [['Ana sayfa', '/'], ['Araçlar', '/araclar/'], ['Dil okulu fiyat hesaplama', '/araclar/dil-okulu-fiyat-hesaplama/']],
    links: ['/', '/dil-okullari/'],
  },
  {
    path: '/araclar/uygunluk-kontrolu/', template: 'T10', title: 'Yurtdışı eğitim uygunluk kontrolü | Campus Global',
    desc: DESC('Birkaç soruyla hangi ülkelerde üniversite okuyabileceğini, kişisel bilgi vermeden gör.'),
    h1: 'Uygunluk kontrolü', breadcrumb: [['Ana sayfa', '/'], ['Araçlar', '/araclar/'], ['Uygunluk kontrolü', '/araclar/uygunluk-kontrolu/']],
    links: ['/', '/universite/'],
  },
  {
    path: '/tesekkurler/', template: 'T12', title: 'Teşekkürler, başvurun bize ulaştı | Campus Global',
    desc: DESC('Başvurun alındı; danışmanımız seninle iletişime geçecek ve sonraki adımları anlatacak.'),
    h1: 'Teşekkürler', breadcrumb: [['Ana sayfa', '/'], ['Teşekkürler', '/tesekkurler/']], indexable: false, links: ['/'],
  },
  {
    path: '/404.html', template: '404', title: 'Sayfa bulunamadı | Campus Global',
    desc: DESC('Aradığın sayfa taşınmış ya da hiç olmamış olabilir; ana sayfadan devam edebilirsin.'),
    h1: 'Aradığın sayfayı bulamadık.', indexable: false, canonical: null, links: ['/'],
  },
];

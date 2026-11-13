import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { h1Warnings, htmlSizeFindings, run } from '../check-seo.mjs';
import { EM_DASH, lines, mapHtml, site, toPreview } from './helpers.mjs';

const check = (s, env = 'production') => lines(run(s.dist, { env, root: s.root, writeReport: false }).rep);

test('check-seo passes the passing fixture site (production)', () => {
  const r = check(site());
  assert.equal(r.code, 0, r.text);
  assert.match(r.text, /^OK check-seo/m);
  assert.match(r.text, /WARN dil-okullari\/malta\/index\.html: T04 has \d+ words/);
  assert.match(r.text, /WARN araclar\/uygunluk-kontrolu\/index\.html: tool page has \d+ words/);
});

test('check-seo passes the same site as a preview build', () => {
  const s = site();
  toPreview(s.dist);
  const r = check(s, 'preview');
  assert.equal(r.code, 0, r.text);
});

const CASES = [
  ['seo-lang', /universite\/index\.html: <html lang> is "en"/],
  ['seo-h1-zero', /0 <h1> elements/],
  ['seo-h1-two', /2 <h1> elements/],
  ['seo-title-long', /title is \d+ chars \(max 60\)/],
  ['seo-title-missing', /missing <title>/],
  ['seo-desc-short', /description is \d+ chars/],
  ['seo-desc-long', /description is \d+ chars/],
  ['seo-canonical-missing', /missing <link rel="canonical">/],
  ['seo-canonical-origin', /is not on https:\/\/campusglobal\.com\.tr/],
  ['seo-canonical-no-slash', /has no trailing slash/],
  ['seo-canonical-query', /has a query or hash/],
  ['seo-canonical-self', /differs from the page path/],
  ['seo-robots-missing', /missing robots meta/],
  ['seo-robots-invalid', /robots "index,nofollow" is not allowed on production/],
  ['seo-og-missing', /missing og:image/],
  ['seo-og-url-mismatch', /og:url .* differs from the canonical/],
  ['seo-img-alt', /<img> without alt/],
  ['seo-veri-text', /contains the text "\[veri:"/],
  ['seo-cg-gaps-meta', /cg-gaps meta on a production build/],
  ['seo-external-script', /external script request to cdn\.example\.com/],
  ['seo-404-indexable', /404 page must be noindex|404\.html: robots/],
  ['seo-dup-title', /duplicate title/],
  ['seo-dup-desc', /duplicate description/],
  ['seo-stray-page', /not in the route index/],
  ['seo-dup-headterm', /duplicate headTerm/],
];
for (const [name, pattern] of CASES) {
  test(`check-seo fails: ${name}`, () => {
    const r = check(site(name));
    assert.equal(r.code, 1, r.text);
    assert.match(r.text, pattern);
  });
}

test('check-seo fails on an em dash in an html, js, txt or xml file (files written at run time)', () => {
  for (const [rel, body] of [['universite/index.html', null], ['_astro/app.js', `var a = "x ${EM_DASH} y";`], ['robots.txt', `Allow ${EM_DASH}`], ['sitemap-extra.xml', `<a>${EM_DASH}</a>`]]) {
    const s = site();
    if (body === null) mapHtml(s.dist, (html, f) => (f.endsWith(join('universite', 'index.html')) ? html.replace('deneme verisidir', `deneme ${EM_DASH} verisidir`) : html));
    else writeFileSync(join(s.dist, rel), body);
    const r = check(s);
    assert.equal(r.code, 1, `${rel}: ${r.text}`);
    assert.match(r.text, /contains U\+2014/);
  }
});

test('check-seo warns, and does not fail, on a short title', () => {
  const s = site();
  mapHtml(s.dist, (html, f) => (f.endsWith(join('universite', 'index.html')) ? html.replace(/<title>.*<\/title>/, '<title>Kısa | Campus Global</title>').replace(/(og:title" content=")[^"]*/, '$1Kısa | Campus Global') : html));
  const r = check(s);
  assert.equal(r.code, 0, r.text);
  assert.match(r.text, /WARN universite\/index\.html: title is 20 chars/);
});

test('check-seo writes _seo-report.json with the documented row fields', () => {
  const s = site();
  run(s.dist, { env: 'production', root: s.root });
  const rows = JSON.parse(readFileSync(join(s.dist, '_seo-report.json'), 'utf8'));
  const home = rows.find((r) => r.path === '/');
  assert.deepEqual(Object.keys(home), ['path', 'titleLen', 'descLen', 'h1', 'words', 'kb', 'jsKbGz']);
  assert.equal(home.h1, 1);
  assert.ok(home.jsKbGz > 0, 'the home page loads /_astro/app.js');
});

test('check-seo on a preview build only warns about an external request', () => {
  const s = site();
  toPreview(s.dist);
  mapHtml(s.dist, (html, f) => (f.endsWith(join('universite', 'index.html')) ? html.replace('</head>', '<script src="https://cdn.example.com/x.js"></script></head>') : html));
  const r = check(s, 'preview');
  assert.equal(r.code, 0, r.text);
  assert.match(r.text, /WARN universite\/index\.html: external script request/);
});

test('check-seo on a preview build accepts a /dev/ page with noindex and no SEO head; production rejects it', () => {
  const dev = '<!doctype html><html lang="tr"><head><title>Marka sayfası</title><meta name="robots" content="noindex,nofollow"></head><body><h1>Marka</h1></body></html>';
  const s = site();
  toPreview(s.dist);
  mkdirSync(join(s.dist, 'dev', 'brand'), { recursive: true });
  writeFileSync(join(s.dist, 'dev', 'brand', 'index.html'), dev);
  assert.equal(check(s, 'preview').code, 0);
  const p = site();
  mkdirSync(join(p.dist, 'dev', 'brand'), { recursive: true });
  writeFileSync(join(p.dist, 'dev', 'brand', 'index.html'), dev);
  const r = check(p);
  assert.equal(r.code, 1);
  assert.match(r.text, /dev\/brand\/index\.html: built page \/dev\/brand\/ is not in the route index/);
});

test('h1Warnings flags long hooks, long unsplit H1s and duplicate hooks (warnings only)', () => {
  const w = h1Warnings([
    { path: '/a/', h1: 'İtalya’da üniversite okumak: önce bölümün sınavına bak.' },
    { path: '/b/', h1: 'Almanya’da üniversite okumak: kamu üniversitesi gerçekten planlı bir yol ister.' },
    { path: '/c/', h1: 'Bu başlıkta iki nokta yok ve kırk iki karakterden uzun.' },
    { path: '/d/', h1: 'Polonya üniversiteleri: Önce bölümün sınavına bak.' },
    { path: '/e/', h1: 'Work & Travel nedir? Tatile benzer, ama bir programdır.' },
  ]);
  const text = w.map(([where, msg]) => `${where} ${msg}`).join('\n');
  assert.match(text, /^\/b\/ H1 hook is \d+ chars/m);
  assert.match(text, /^\/c\/ H1 has no "Kicker: hook" split/m);
  assert.match(text, /^\/a\/, \/d\/ duplicate H1 hook/m);
  assert.doesNotMatch(text, /\/e\//);
});

test('check-seo fails a page over 1.5 MB and warns over 600 KB of uncompressed HTML (Googlebot reads 2 MB)', () => {
  const pad = (kb) => `<!-- ${'x'.repeat(kb * 1024)} -->`;
  const s = site();
  mapHtml(s.dist, (html, f) => (f.endsWith(join('universite', 'index.html')) ? html.replace('</body>', `${pad(1600)}</body>`) : html));
  let r = check(s);
  assert.equal(r.code, 1, r.text);
  assert.match(r.text, /FAIL universite\/index\.html: HTML is \d+(\.\d)? KB uncompressed \(max 1536 KB/);
  const w = site();
  mapHtml(w.dist, (html, f) => (f.endsWith(join('universite', 'index.html')) ? html.replace('</body>', `${pad(700)}</body>`) : html));
  r = check(w);
  assert.equal(r.code, 0, r.text);
  assert.match(r.text, /WARN universite\/index\.html: HTML is \d+(\.\d)? KB uncompressed \(target under 600 KB\)/);
});

test('htmlSizeFindings lists the five largest pages, biggest first', () => {
  const sizes = [1, 9, 3, 7, 5, 2].map((n) => ({ rel: `p${n}/index.html`, bytes: n * 1024 * 1024 }));
  const { fails, warns, largest } = htmlSizeFindings(sizes);
  assert.deepEqual(largest.map((p) => p.rel), ['p9/index.html', 'p7/index.html', 'p5/index.html', 'p3/index.html', 'p2/index.html']);
  assert.equal(largest[0].kb, 9216);
  assert.deepEqual(fails.map(([rel]) => rel), ['p9/index.html', 'p3/index.html', 'p7/index.html', 'p5/index.html', 'p2/index.html']);
  assert.deepEqual(warns.map(([rel]) => rel), ['p1/index.html']);
});

test('check-seo fails on an em dash in a json data file (price calculator rows)', () => {
  const s = site();
  mkdirSync(join(s.dist, 'data', 'price-rows'), { recursive: true });
  writeFileSync(join(s.dist, 'data', 'price-rows', 'all.json'), `[{"school":"A ${EM_DASH} B"}]`);
  const r = check(s);
  assert.equal(r.code, 1, r.text);
  assert.match(r.text, /data\/price-rows\/all\.json: contains U\+2014/);
});

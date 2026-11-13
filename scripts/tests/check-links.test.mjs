import test from 'node:test';
import assert from 'node:assert/strict';
import { appendFileSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { run } from '../check-links.mjs';
import { lines, site, toPreview } from './helpers.mjs';

const check = (s, env = 'production', extra = {}) => lines(run(s.dist, { env, root: s.root, ...extra }).rep);

test('check-links passes the passing fixture site (production)', () => {
  const r = check(site());
  assert.equal(r.code, 0, r.text);
  assert.match(r.text, /^OK check-links:/m);
});

test('check-links passes the same site as a preview build (indexable comes from cg-prod-robots)', () => {
  const s = site();
  toPreview(s.dist);
  const r = check(s, 'preview');
  assert.equal(r.code, 0, r.text);
});

const CASES = [
  ['links-unresolved', /a \/yok-boyle-bir-sayfa\/ does not resolve to a file in dist/],
  ['links-no-slash', /internal link without trailing slash: \/dil-okullari/],
  ['links-redirect-source', /link to the redirect source \/dil-okullari\/malta-eski\//],
  ['links-merge-anchor', /mergedFrom anchor #eski-malta .* is missing/],
  ['links-orphan', /dil-okullari\/orphan\/index\.html: orphan page/],
  ['links-sitemap-missing', /indexable page missing from the sitemap: https:\/\/campusglobal\.com\.tr\/universite\//],
  ['links-sitemap-extra', /sitemap lists a page that is not indexable or not built: https:\/\/campusglobal\.com\.tr\/tesekkurler\//],
  ['links-tool-dil', /dil page does not link the tool \/araclar\/dil-okulu-fiyat-hesaplama\//],
  ['links-tool-uni', /uni page does not link the tool \/araclar\/uygunluk-kontrolu\//],
  ['links-asset-missing', /link \/_astro\/nope\.css does not resolve/],
  ['links-anchor-missing', /anchor #yok-boyle-id not found on \/dil-okullari\/malta\//],
  ['links-insecure', /insecure http link to own site/],
];
for (const [name, pattern] of CASES) {
  test(`check-links fails: ${name}`, () => {
    const r = check(site(name));
    assert.equal(r.code, 1, r.text);
    assert.match(r.text, pattern);
  });
}

test('check-links: on preview, content-dependent rules and planned routes are warnings; --strict makes them fail', () => {
  const s = site('links-tool-dil');
  toPreview(s.dist);
  const soft = check(s, 'preview');
  assert.equal(soft.code, 0, soft.text);
  assert.match(soft.text, /WARN .*dil page does not link the tool/);
  assert.equal(check(s, 'preview', { strict: true }).code, 1);
});

test('check-links: a link to a planned but unbuilt route is a preview warning and a production failure', () => {
  const s = site();
  rmSync(join(s.dist, 'universite'), { recursive: true });
  writeFileSync(join(s.dist, 'sitemap-0.xml'), '<urlset><url><loc>https://campusglobal.com.tr/</loc></url></urlset>');
  const prod = check(s);
  assert.equal(prod.code, 1);
  assert.match(prod.text, /link to planned route \/universite\/ which is not built yet/);
  const pv = site();
  rmSync(join(pv.dist, 'universite'), { recursive: true });
  toPreview(pv.dist);
  writeFileSync(join(pv.dist, 'sitemap-0.xml'), '<urlset><url><loc>https://campusglobal.com.tr/</loc></url></urlset>');
  const r = check(pv, 'preview');
  assert.match(r.text, /WARN .*link to planned route \/universite\//);
});

test('check-links fails when the sitemap is missing', () => {
  const s = site();
  rmSync(join(s.dist, 'sitemap-0.xml'));
  rmSync(join(s.dist, 'sitemap-index.xml'));
  assert.match(check(s).text, /FAIL sitemap: no sitemap\*\.xml in dist/);
});

test('check-links: a link to an unbuilt planned page whose 301 is only the hub fallback warns on preview, fails in production', () => {
  const setup = (preview) => {
    const s = site();
    const rows = join(s.root, 'src/data/redirects.json');
    const data = JSON.parse(readFileSync(rows, 'utf8'));
    data.push({
      from: '/universite/hollanda/', to: '/universite/hollanda/', kind: 'kosullu', status: 301,
      condition: { country: 'hollanda', line: 'uni' }, fallback: '/universite/',
    });
    writeFileSync(rows, JSON.stringify(data));
    appendFileSync(join(s.dist, '_redirects'), '/universite/hollanda/ /universite/ 301\n');
    const home = join(s.dist, 'index.html');
    writeFileSync(home, readFileSync(home, 'utf8').replace('</main>', '<a href="/universite/hollanda/">Hollanda</a></main>'));
    if (preview) toPreview(s.dist);
    return s;
  };
  const pv = check(setup(true), 'preview');
  assert.equal(pv.code, 0, pv.text);
  assert.match(pv.text, /WARN .*link to planned route \/universite\/hollanda\/ which is not built yet \(301 to \/universite\/ until then\)/);
  const prod = check(setup(false));
  assert.equal(prod.code, 1, prod.text);
  assert.match(prod.text, /FAIL .*link to planned route \/universite\/hollanda\//);
});

test('check-links: a link to a legacy redirect source still fails on preview', () => {
  const s = site('links-redirect-source');
  toPreview(s.dist);
  const r = check(s, 'preview');
  assert.equal(r.code, 1, r.text);
  assert.match(r.text, /FAIL .*link to the redirect source \/dil-okullari\/malta-eski\//);
});

test('check-links: a tool page gated out of the build skips its tool-link rule with one warning (decision U1)', () => {
  const s = site();
  rmSync(join(s.dist, 'araclar/dil-okulu-fiyat-hesaplama'), { recursive: true });
  for (const rel of ['index.html', 'dil-okullari/index.html', 'dil-okullari/malta/index.html', 'sitemap-0.xml', '_routes.json']) {
    const f = join(s.dist, rel);
    const text = readFileSync(f, 'utf8');
    writeFileSync(f, rel.endsWith('.html')
      ? text.replace(/<a [^>]*href="\/araclar\/dil-okulu-fiyat-hesaplama\/"[^>]*>[\s\S]*?<\/a>/g, '')
      : rel === 'sitemap-0.xml'
        ? text.replace('<url><loc>https://campusglobal.com.tr/araclar/dil-okulu-fiyat-hesaplama/</loc></url>', '')
        : text);
  }
  const r = check(s);
  assert.equal(r.code, 0, r.text);
  assert.match(r.text, /WARN \/araclar\/dil-okulu-fiyat-hesaplama\/: tool page is not built in this build/);
  assert.doesNotMatch(r.text, /does not link the tool/);
});

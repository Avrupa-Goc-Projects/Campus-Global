import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { run } from '../check-placeholders.mjs';
import { lines, mapHtml, site, toPreview } from './helpers.mjs';

const check = (s, env = 'production') => lines(run(s.dist, { env, writeReport: false }).rep);

test('check-placeholders passes the passing fixture site (production)', () => {
  const r = check(site());
  assert.equal(r.code, 0, r.text);
  assert.match(r.text, /^OK check-placeholders:/m);
});

const CASES = [
  ['ph-gap-attr', /gap key "office\.istanbul\.district" in a production build/],
  ['ph-sample-attr', /1 sample marker\(s\) \(data-sample\)/],
  ['ph-sample-image', /sample image URL in a production build: \/sample-mt1/],
  ['ph-sample-file', /_astro\/sample-mt1\.jfVohQ0Q\.jpg: sample asset shipped/],
  ['ph-prod-robots-meta', /preview-only meta "cg-prod-robots"/],
  ['ph-gaps-meta', /gap key "site\.social\.instagram" in a production build/],
  ['seo-veri-text', /visible "\[veri:" chip text/],
];
for (const [name, pattern] of CASES) {
  test(`check-placeholders fails: ${name}`, () => {
    const r = check(site(name));
    assert.equal(r.code, 1, r.text);
    assert.match(r.text, pattern);
  });
}

test('check-placeholders on preview never fails on gaps and writes _gaps.json with meta and [data-gap] keys', () => {
  const s = site();
  toPreview(s.dist);
  mapHtml(s.dist, (html, f) => {
    if (f.endsWith(join('universite', 'index.html'))) {
      return html
        .replace('</head>', '<meta name="cg-gaps" content="price.dil.malta,office.izmir.address"></head>')
        .replace('</main>', '<span class="ph" data-gap="whatsapp.genel">[veri: whatsapp]</span><span class="cg-ornek" data-sample>örnek</span><img src="/_astro/sample-de1.B2mGBDX1.jpg" alt=""></main>');
    }
    if (f === join(s.dist, 'index.html')) {
      return html.replace('</main>', '<span class="ph" data-gap="whatsapp.genel">[veri: whatsapp]</span></main>');
    }
    return html;
  });
  const out = run(s.dist, { env: 'preview' });
  const r = lines(out.rep);
  assert.equal(r.code, 0, r.text);
  assert.match(r.text, /^OK check-placeholders:/m);
  const report = JSON.parse(readFileSync(join(s.dist, '_gaps.json'), 'utf8'));
  assert.deepEqual(report.keys.map((k) => k.key), ['office.izmir.address', 'price.dil.malta', 'whatsapp.genel']);
  assert.deepEqual(report.keys.find((k) => k.key === 'whatsapp.genel').pages, ['/', '/universite/']);
  assert.equal(report.keyCount, 3);
  assert.equal(report.sampleMarkers, 1);
  assert.equal(report.sampleImages, 1);
  assert.deepEqual(Object.keys(report.pages), ['/', '/universite/']);
});

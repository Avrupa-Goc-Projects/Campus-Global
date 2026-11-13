import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { serve, site } from './helpers.mjs';

const SCRIPT = fileURLToPath(new URL('../crawl-audit.py', import.meta.url));
const { NODE_TEST_CONTEXT, ...BASE_ENV } = process.env;
const ENV = { ...BASE_ENV, PYTHONDONTWRITEBYTECODE: '1' };
const servers = [];
after(() => servers.forEach((s) => s.stop()));

/** Crawls `paths` of a fixture site through serve-dist.py and returns { code, out }. */
async function crawl(s, paths, extra = []) {
  const srv = await serve(s.dist);
  servers.push(srv);
  const urls = join(s.root, 'urls.txt');
  writeFileSync(urls, paths.map((p) => (Array.isArray(p) ? `${srv.base}${p[0]} ${p[1]}` : `${srv.base}${p}`)).join('\n'));
  const r = spawnSync('python3', [SCRIPT, urls, join(s.root, 'out.jsonl'), '--assert', '--canonical-origin', 'https://campusglobal.com.tr', '--min-words', '5', ...extra], { encoding: 'utf8', env: ENV });
  return { code: r.status, out: r.stdout, err: r.stderr, jsonl: join(s.root, 'out.jsonl') };
}

test('crawl-audit --assert passes the passing fixture pages and keeps the JSONL output', async () => {
  const r = await crawl(site(), ['/', '/dil-okullari/malta/', '/universite/']);
  assert.equal(r.code, 0, r.out + r.err);
  assert.match(r.out, /^OK crawl-audit: 0 of 3 URL\(s\) failed/m);
});

test('crawl-audit --assert accepts an expected non-200 status (second column)', async () => {
  const r = await crawl(site(), [['/yok/', 404]]);
  assert.equal(r.code, 0, r.out + r.err);
});

const FAILS = [
  ['seo-canonical-missing', '/universite/', /missing canonical/],
  ['seo-h1-two', '/universite/', /2 H1 elements, expected 1/],
  ['seo-h1-zero', '/universite/', /0 H1 elements, expected 1/],
  ['jsonld-none', '/universite/', /no JSON-LD block/],
  ['jsonld-parse', '/universite/', /1 invalid JSON-LD block/],
  ['seo-canonical-self', '/universite/', /canonical https:\/\/campusglobal\.com\.tr\/dil-okullari\/ differs from https:\/\/campusglobal\.com\.tr\/universite\//],
];
for (const [overlay, path, pattern] of FAILS) {
  test(`crawl-audit --assert fails: ${overlay}`, async () => {
    const r = await crawl(site(overlay), [path]);
    assert.equal(r.code, 1, r.out);
    assert.match(r.out, pattern);
  });
}

test('crawl-audit --assert fails on a redirect chain, a wrong status and a noindex page expected to be indexable', async () => {
  const s = site();
  writeFileSync(join(s.dist, '_redirects'), '/eski/ /universite/ 301\n');
  const redirect = await crawl(s, ['/eski/']);
  assert.equal(redirect.code, 1);
  assert.match(redirect.out, /redirect chain length 1, expected 0/);
  const status = await crawl(site(), ['/yok/']);
  assert.match(status.out, /final status 404, expected 200/);
  const noindex = await crawl(site(), ['/tesekkurler/']);
  assert.match(noindex.out, /robots meta 'noindex,follow' contains noindex on a page expected to be indexable/);
  const expectNoindex = await crawl(site(), ['/tesekkurler/'], ['--expect-noindex']);
  assert.equal(expectNoindex.code, 0, expectNoindex.out);
});

test('crawl-audit assertions trip on the known live defect: a page without a canonical', () => {
  // The live site's "/" has no canonical (R 02 tool 7). This is the same record shape the crawler writes.
  const code = `
import importlib.util, sys
spec = importlib.util.spec_from_file_location("crawl_audit", ${JSON.stringify(SCRIPT)})
m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
live = {"url": "https://campusglobal.com.tr/", "final_status": 200, "final_url": "https://campusglobal.com.tr/", "redirects": 0, "chain": [[200, ""]],
        "title": "Campus Global", "meta_desc": "x", "meta_robots": "", "canonical": "", "h1": ["Campus Global"], "jsonld_blocks": 1, "jsonld_invalid": 0, "word_count": 400}
print("|".join(m.assert_record(live)))
good = dict(live, canonical="https://campusglobal.com.tr/")
print(len(m.assert_record(good)))
slash = dict(live, final_url="https://campusglobal.com.tr/dil-okullari/malta/", canonical="https://campusglobal.com.tr/dil-okullari/malta")
print("|".join(m.assert_record(slash)))
`;
  const r = spawnSync('python3', ['-c', code], { encoding: 'utf8', env: ENV });
  assert.equal(r.status, 0, r.stderr);
  const [missing, ok, slash] = r.stdout.trim().split('\n');
  assert.equal(missing, 'missing canonical');
  assert.equal(ok, '0');
  assert.match(slash, /canonical .*malta differs from .*malta\//);
});

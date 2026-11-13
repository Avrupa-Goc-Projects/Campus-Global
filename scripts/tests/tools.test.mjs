import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { run as testRedirects, judge, expectations } from '../test-redirects.mjs';
import { evaluate, lcpImageUrl } from '../lighthouse.mjs';
import { buildPayload, sitemapUrls } from '../indexnow.mjs';
import { FIXTURES, lines, serve, site } from './helpers.mjs';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const ROWS = join(FIXTURES, 'site-pass', 'rows.json');
// Children must not inherit NODE_TEST_CONTEXT: common.mjs isMain() treats it as "run by the test runner, do nothing".
const { NODE_TEST_CONTEXT, ...CLEAN_ENV } = process.env;
const node = (args) => spawnSync(process.execPath, args, { encoding: 'utf8', env: CLEAN_ENV });

// ---------- test-redirects ----------
async function redirects(s, { serveArgs = [], rows = ROWS } = {}) {
  const srv = await serve(s.dist, serveArgs);
  try {
    const { rep } = await testRedirects({ base: srv.base, dist: s.dist, rows, concurrency: 4 });
    return lines(rep);
  } finally {
    srv.stop();
  }
}

test('test-redirects passes against serve-dist for the passing fixture (redirect, ayni and slashless forms)', async () => {
  const r = await redirects(site());
  assert.equal(r.code, 0, r.text);
});

test('test-redirects accepts a 307 slash hop on ayni rows', async () => {
  const r = await redirects(site(), { serveArgs: ['--slash-status', '307'] });
  assert.equal(r.code, 0, r.text);
});

test('test-redirects fails when the host drops the query string', async () => {
  const r = await redirects(site(), { serveArgs: ['--drop-query'] });
  assert.equal(r.code, 1);
  assert.match(r.text, /malta-eski\/ \[query\]: query string lost/);
});

test('test-redirects fails on a row with no rule and no page', async () => {
  const rows = join(site().root, 'rows-dead.json');
  writeFileSync(rows, JSON.stringify([{ from: '/yok/', to: '/yok/', kind: 'ayni', status: 301, condition: null, fallback: '/' }]));
  const r = await redirects(site(), { rows });
  assert.equal(r.code, 1);
  assert.match(r.text, /FAIL \/yok\/ \[from\]: no redirect rule and no built page/);
});

test('test-redirects fails on a missing slashless twin and on a redirect chain', async () => {
  const noTwin = site();
  writeFileSync(join(noTwin.dist, '_redirects'), '/dil-okullari/malta-eski/ /dil-okullari/malta/ 301\n');
  const a = await redirects(noTwin);
  assert.equal(a.code, 1);
  assert.match(a.text, /\[slashless\]: the slashless twin is missing from _redirects/);

  const chain = site();
  writeFileSync(join(chain.dist, '_redirects'), '/dil-okullari/malta-eski/ /x/ 301\n/dil-okullari/malta-eski /x/ 301\n/x/ /dil-okullari/malta/ 301\n');
  const b = await redirects(chain);
  assert.equal(b.code, 1);
  assert.match(b.text, /malta-eski\/ \[from\]: (expected exactly one hop, got 2|final path)/);
});

test('test-redirects cross-checks _redirects-report.md and needs a _redirects file', async () => {
  const s = site();
  writeFileSync(join(s.dist, '_redirects-report.md'), '| from | planned | now | outcome | reason |\n|---|---|---|---|---|\n| /dil-okullari/malta-eski/ | /dil-okullari/malta/ | /dil-okullari/ | gated | x |\n');
  const r = await redirects(s);
  assert.match(r.text, /_redirects-report\.md says \/dil-okullari\/, _redirects says \/dil-okullari\/malta\//);
  const none = site();
  writeFileSync(join(none.dist, '_redirects'), '');
  const { rep } = await testRedirects({ base: 'http://127.0.0.1:1', dist: join(none.root, 'nope'), rows: ROWS });
  assert.match(lines(rep).text, /FAIL _redirects: not found/);
});

test('test-redirects judge() and expectations() unit rules', () => {
  const hop = (status, path, search = '') => ({ status, path, search });
  assert.equal(judge([hop(301, '/a'), hop(200, '/b/')], { kind: 'redirect', status: 301, target: '/b/' }), null);
  assert.match(judge([hop(302, '/a'), hop(200, '/b/')], { kind: 'redirect', status: 301, target: '/b/' }), /first status 301/);
  assert.match(judge([hop(301, '/a'), hop(404, '/b/')], { kind: 'redirect', status: 301, target: '/b/' }), /final status 404/);
  assert.match(judge([hop(200, '/a/')], { kind: 'redirect', status: 301, target: '/b/' }), /first status 301, got 200/);
  assert.match(judge([hop(301, '/a'), hop(200, '/b/', '')], { kind: 'redirect', status: 301, target: '/b/', query: true }), /query string lost/);
  assert.equal(judge([hop(200, '/a/')], { kind: 'page' }), null);
  assert.match(judge([hop(301, '/a'), hop(200, '/a/')], { kind: 'page' }), /expected 200 at once/);
  assert.equal(judge([hop(307, '/a'), hop(200, '/a/')], { kind: 'slash-hop', target: '/a/' }), null);
  const ctx = { rules: new Map(), isBuilt: () => true };
  assert.deepEqual(expectations({ from: '/' }, ctx).map((e) => e.name), ['from', 'query'], 'the home page has no slashless form');
});

// ---------- lighthouse ----------
test('lighthouse budget passes the passing metrics (edges equal to the budget are allowed)', () => {
  const r = lines(evaluate(JSON.parse(readFileSync(join(FIXTURES, 'lighthouse', 'pass.json'), 'utf8'))));
  assert.equal(r.code, 0, r.text);
});

test('lighthouse budget fails on LCP, CLS, JS, LCP image and unmeasured pages', () => {
  const r = lines(evaluate(JSON.parse(readFileSync(join(FIXTURES, 'lighthouse', 'fail.json'), 'utf8'))));
  assert.equal(r.code, 1);
  for (const re of [/\/: LCP 3100 ms is over the budget of 2500 ms/, /malta\/: CLS 0\.25/, /universite\/: JS 95\.5 KB gzip/, /iletisim\/: LCP image 180 KB/, /yok\/: LCP was not measured/]) {
    assert.match(r.text, re);
  }
});

test('lighthouse CLI judges saved metrics without Chrome', () => {
  const run = (f) => node([join(ROOT, 'scripts/lighthouse.mjs'), '--from-metrics', join(FIXTURES, 'lighthouse', f)]);
  assert.equal(run('pass.json').status, 0);
  assert.equal(run('fail.json').status, 1);
});

test('lighthouse reads the LCP image from the node snippet and ignores a text LCP', () => {
  const lhr = { audits: { 'lcp-discovery-insight': { details: { type: 'list', items: [{ type: 'node', snippet: '<img alt="" src="/_astro/hero.abc.jpg" width="800">' }] } } } };
  assert.equal(lcpImageUrl(lhr, 'http://x.test/'), 'http://x.test/_astro/hero.abc.jpg');
  const text = { audits: { 'lcp-discovery-insight': { details: { items: [{ type: 'node', snippet: '<h1 class="big">Merhaba</h1>' }] } } } };
  assert.equal(lcpImageUrl(text, 'http://x.test/'), null);
  assert.equal(lcpImageUrl({ audits: {} }, 'http://x.test/'), null);
});

// ---------- indexnow ----------
test('indexnow builds a payload, follows the sitemap index and refuses foreign URLs and bad keys', () => {
  const s = site();
  const urls = sitemapUrls(join(s.dist, 'sitemap-index.xml'));
  assert.equal(urls.length, 6);
  const body = buildPayload({ key: 'abcdef12345678', host: 'campusglobal.com.tr', urls });
  assert.equal(body.keyLocation, 'https://campusglobal.com.tr/abcdef12345678.txt');
  assert.equal(body.urlList.length, 6);
  assert.throws(() => buildPayload({ key: 'short', host: 'campusglobal.com.tr', urls }), /key of 8-128 chars/);
  assert.throws(() => buildPayload({ key: 'abcdef12345678', host: 'campusglobal.com.tr', urls: ['https://campusglobal.kadiray.com/'] }), /not https:\/\/campusglobal\.com\.tr/);
  assert.throws(() => buildPayload({ key: 'abcdef12345678', host: 'campusglobal.com.tr', urls: ['https://www.campusglobal.com.tr/'] }), /not https/);
  assert.throws(() => buildPayload({ key: 'abcdef12345678', host: 'campusglobal.com.tr', urls: [] }), /no URLs/);
});

test('indexnow CLI is a dry run without --send and exits 1 on a bad key', () => {
  const s = site();
  const cli = (...a) => node([join(ROOT, 'scripts/indexnow.mjs'), '--dist', s.dist, ...a]);
  const ok = cli('--key', 'abcdef12345678');
  assert.equal(ok.status, 0, ok.stderr);
  assert.match(ok.stdout, /dry run: 6 URLs would be submitted/);
  const bad = cli('--key', 'x');
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /FAIL indexnow: a key of 8-128 chars/);
});

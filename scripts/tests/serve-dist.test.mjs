import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { serve, site } from './helpers.mjs';

let s;
let srv;
const get = (path, init = {}) => fetch(`${srv.base}${path}`, { redirect: 'manual', ...init });

before(async () => {
  s = site();
  writeFileSync(join(s.dist, '_redirects'), [
    '# test rules',
    '/dil-okullari/malta-eski/ /dil-okullari/malta/ 301',
    '/dil-okullari/malta-eski /dil-okullari/malta/ 301',
    '/blog/* /dil-okullari/:splat 301',
    '/kategori/:slug /dil-okullari/:slug/ 302',
    '/kalkti/ /yok/ 410',
    '',
  ].join('\n'));
  writeFileSync(join(s.dist, '404.html'), '<h1>yok</h1>');
  srv = await serve(s.dist);
});
after(() => srv?.stop());

test('serves a page, an asset and the 404 page with a 404 status', async () => {
  assert.equal((await get('/dil-okullari/malta/')).status, 200);
  assert.equal((await get('/_astro/app.css')).status, 200);
  const missing = await get('/yok/');
  assert.equal(missing.status, 404);
  assert.match(await missing.text(), /yok/);
  assert.equal((await get('/_astro/nope.css')).status, 404, 'no asset fallback');
  assert.equal((await get('/dil-okullari/')).status, 200);
});

test('301 from /p to /p/ and the query string is kept', async () => {
  const r = await get('/dil-okullari/malta?utm_source=t');
  assert.equal(r.status, 301);
  assert.equal(r.headers.get('location'), '/dil-okullari/malta/?utm_source=t');
});

test('applies _redirects: exact, slashless twin, splat, placeholder with its own status, 410', async () => {
  const exact = await get('/dil-okullari/malta-eski/?ref=x');
  assert.equal(exact.status, 301);
  assert.equal(exact.headers.get('location'), '/dil-okullari/malta/?ref=x');
  assert.equal((await get('/dil-okullari/malta-eski')).headers.get('location'), '/dil-okullari/malta/');
  assert.equal((await get('/blog/uni/')).headers.get('location'), '/dil-okullari/uni/');
  const ph = await get('/kategori/malta');
  assert.equal(ph.status, 302);
  assert.equal(ph.headers.get('location'), '/dil-okullari/malta/');
  assert.equal((await get('/kalkti/')).status, 410);
});

test('does not escape the dist folder and answers HEAD', async () => {
  assert.equal((await get('/..%2f..%2fetc/passwd')).status, 404);
  assert.equal((await get('/dil-okullari/malta/', { method: 'HEAD' })).status, 200);
});

test('--slash-status 307 and --drop-query change the behaviour', async () => {
  const other = await serve(s.dist, ['--slash-status', '307', '--drop-query']);
  try {
    const r = await fetch(`${other.base}/dil-okullari/malta?a=1`, { redirect: 'manual' });
    assert.equal(r.status, 307);
    assert.equal(r.headers.get('location'), '/dil-okullari/malta/');
    const q = await fetch(`${other.base}/dil-okullari/malta-eski/?a=1`, { redirect: 'manual' });
    assert.equal(q.headers.get('location'), '/dil-okullari/malta/');
  } finally {
    other.stop();
  }
});

// Smoke test of a running self-hosted site (P0 launch package): redirects, headers, 404, trailing slash,
// compression, hidden build files, absent preview pages and the app health endpoint.
//
// Usage: node scripts/smoke-site.mjs --base http://127.0.0.1:8080 --release /srv/campusglobal/current
//          [--www-host www.campusglobal.com.tr] [--https-redirect] [--no-api] [--repo .] [--concurrency 8]
//        or --dist <plain build folder with _redirects inside> instead of --release.
// --www-host: sends one request with that Host header and expects a 301 to the apex (same path).
// --https-redirect: expects http://<host>/ to redirect to https:// (only on the real domain).
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { request as httpRequest } from 'node:http';
import { request as httpsRequest } from 'node:https';
import { join, resolve } from 'node:path';
import { Reporter, isMain, parseArgs } from './lib/common.mjs';
import { run as runRedirects } from './test-redirects.mjs';

const SECURITY = ['x-content-type-options', 'referrer-policy', 'permissions-policy', 'x-frame-options'];

/** One raw request (no redirect following, no decompression). */
export function raw(url, { method = 'GET', headers = {} } = {}) {
  const u = new URL(url);
  const lib = u.protocol === 'https:' ? httpsRequest : httpRequest;
  return new Promise((resolvePromise, reject) => {
    const req = lib(u, { method, headers: { 'user-agent': 'cg-smoke-site/1.0', ...headers }, timeout: 15_000 }, (res) => {
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => resolvePromise({ status: res.statusCode ?? 0, headers: res.headers, body: Buffer.concat(chunks) }));
    });
    req.on('timeout', () => req.destroy(new Error('timeout')));
    req.on('error', reject);
    req.end();
  });
}

/** Pages marked `engine-review` (written by the engine, not approved): path list from the content front matter. */
export function engineReviewPaths(repo) {
  const out = [];
  const dir = join(repo, 'src/content/pages');
  if (!existsSync(dir)) return out;
  const walk = (d) => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      const p = join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (/\.mdx?$/.test(e.name)) {
        const fm = /^---\n([\s\S]*?)\n---/.exec(readFileSync(p, 'utf8'))?.[1] ?? '';
        const gaps = /^dataGaps:(.*(?:\n\s+-.*)*)/m.exec(fm)?.[1] ?? '';
        const path = /^path:\s*["']?([^"'\s]+)/m.exec(fm)?.[1];
        if (path && gaps.includes('engine-review')) out.push(path);
      }
    }
  };
  walk(dir);
  return out;
}

export async function smoke(opts) {
  const rep = new Reporter('smoke-site');
  const base = opts.base.replace(/\/+$/, '');
  const release = opts.release ? resolve(opts.release) : null;
  const site = release ? join(release, 'site') : resolve(opts.dist);
  const rulesDir = release ? join(release, 'config') : site;
  const repo = resolve(opts.repo ?? '.');
  const notes = [];
  const get = async (path, headers = {}) => raw(`${base}${path}`, { headers });
  const check = async (label, fn) => {
    try {
      await fn();
    } catch (err) {
      rep.fail(label, `request failed: ${err.code ?? err.message}`);
    }
  };

  // 1. Every redirect rule: 301, one hop, final 200, query kept (scripts/test-redirects.mjs).
  const r = await runRedirects({ base, dist: site, rulesDir, concurrency: opts.concurrency ?? 8 });
  for (const f of r.rep.failures) rep.fail('redirects', f.replace(/^FAIL /, ''));
  notes.push(`${r.rows} redirect rows, ${r.requests} redirect requests`);

  // 2. Headers.
  await check('/', async () => {
    const res = await get('/');
    if (res.status !== 200) rep.fail('/', `status ${res.status}`);
    for (const h of SECURITY) if (!res.headers[h]) rep.fail('/', `missing header ${h}`);
    if (!/max-age=0/.test(String(res.headers['cache-control']))) rep.fail('/', `Cache-Control "${res.headers['cache-control']}", expected max-age=0`);
    if (res.headers['x-robots-tag']) rep.fail('/', `X-Robots-Tag "${res.headers['x-robots-tag']}" on the home page`);
  });
  const astro = existsSync(join(site, '_astro')) ? readdirSync(join(site, '_astro')).find((f) => f.endsWith('.css')) : null;
  if (!astro) rep.fail('_astro', 'no CSS file in the build');
  else {
    await check(`/_astro/${astro}`, async () => {
      const res = await get(`/_astro/${astro}`, { 'accept-encoding': 'br, gzip' });
      if (res.status !== 200) rep.fail(`/_astro/${astro}`, `status ${res.status}`);
      if (!/immutable/.test(String(res.headers['cache-control']))) rep.fail(`/_astro/${astro}`, `Cache-Control "${res.headers['cache-control']}", expected immutable`);
      if (!['br', 'gzip', 'zstd'].includes(String(res.headers['content-encoding']))) rep.fail(`/_astro/${astro}`, `not compressed (Content-Encoding "${res.headers['content-encoding'] ?? ''}")`);
      const gz = await get(`/_astro/${astro}`, { 'accept-encoding': 'gzip' });
      if (gz.headers['content-encoding'] !== 'gzip') rep.fail(`/_astro/${astro}`, `gzip not offered (Content-Encoding "${gz.headers['content-encoding'] ?? ''}")`);
      notes.push(`compression: ${res.headers['content-encoding']} for br, ${gz.headers['content-encoding']} for gzip`);
    });
  }
  await check('/kvkk/', async () => {
    const res = await get('/kvkk/', { 'accept-encoding': 'gzip' });
    if (res.status !== 200) rep.fail('/kvkk/', `status ${res.status}`);
    if (res.headers['x-robots-tag']) rep.fail('/kvkk/', 'X-Robots-Tag on a real page');
    if (!res.headers['content-encoding']) rep.fail('/kvkk/', 'HTML not compressed');
  });
  await check('/tesekkurler/', async () => {
    const res = await get('/tesekkurler/');
    if (!/noindex/.test(String(res.headers['x-robots-tag']))) rep.fail('/tesekkurler/', 'missing X-Robots-Tag: noindex');
  });
  const dataFile = (() => {
    const walk = (d, rel) => {
      for (const e of readdirSync(d, { withFileTypes: true })) {
        if (e.isDirectory()) {
          const f = walk(join(d, e.name), `${rel}${e.name}/`);
          if (f) return f;
        } else if (!/\.(br|gz)$/.test(e.name)) return `${rel}${e.name}`;
      }
      return null;
    };
    return existsSync(join(site, 'data')) ? walk(join(site, 'data'), '/data/') : null;
  })();
  if (dataFile) {
    await check(dataFile, async () => {
      const res = await get(dataFile);
      if (res.status !== 200) rep.fail(dataFile, `status ${res.status}`);
      if (!/noindex/.test(String(res.headers['x-robots-tag']))) rep.fail(dataFile, 'missing X-Robots-Tag: noindex');
    });
  } else rep.warn('/data/', 'no data file in the build, noindex not checked');
  await check('/fonts/inter-lira.woff2', async () => {
    const res = await get('/fonts/inter-lira.woff2');
    if (res.status === 200 && !/immutable/.test(String(res.headers['cache-control']))) rep.fail('/fonts/inter-lira.woff2', 'expected an immutable Cache-Control');
  });

  // 3. Real 404 with the site 404 page.
  const title404 = /<title>([^<]*)<\/title>/.exec(existsSync(join(site, '404.html')) ? readFileSync(join(site, '404.html'), 'utf8') : '')?.[1];
  await check('404', async () => {
    const res = await get(`/smoke-yok-${Date.now()}/`);
    if (res.status !== 404) rep.fail('404', `unknown path answered ${res.status}, expected 404`);
    if (title404 && !res.body.toString('utf8').includes(title404) && !res.headers['content-encoding']) rep.fail('404', 'body is not the site 404 page');
    for (const h of SECURITY) if (!res.headers[h]) rep.fail('404', `missing header ${h}`);
  });

  // 4. Trailing slash as Cloudflare auto-trailing-slash.
  for (const [path, want] of [
    ['/kvkk', '/kvkk/'],
    ['/kvkk/index.html', '/kvkk/'],
    ['/kvkk?x=1', '/kvkk/?x=1'],
  ]) {
    await check(path, async () => {
      const res = await get(path);
      const loc = res.headers.location ? new URL(res.headers.location, `${base}/`) : null;
      if (![301, 307, 308].includes(res.status) || !loc || `${loc.pathname}${loc.search}` !== want) {
        rep.fail(path, `expected a redirect to ${want}, got ${res.status} ${res.headers.location ?? ''}`);
      } else if (res.status !== 307) rep.warn(path, `redirect status ${res.status} (Cloudflare used 307)`);
    });
  }

  // 5. Build files are not served.
  for (const f of ['/_redirects', '/_headers', '/_redirects-report.md']) {
    await check(f, async () => {
      const res = await get(f);
      if (res.status !== 404) rep.fail(f, `answered ${res.status}, expected 404`);
    });
  }

  // 6. Preview-only pages are absent: dev/, fixture/, engine-review pages.
  for (const d of ['dev', 'fixture']) {
    if (existsSync(join(site, d))) rep.fail(`/${d}/`, 'folder exists in the production build');
    await check(`/${d}/`, async () => {
      const res = await get(`/${d}/`);
      if (res.status === 200) rep.fail(`/${d}/`, 'answered 200 on the live site');
    });
  }
  const review = engineReviewPaths(repo);
  for (const p of review) {
    if (existsSync(join(site, p, 'index.html'))) rep.fail(p, 'engine-review page is in the production build');
    await check(p, async () => {
      const res = await get(p);
      if (res.status === 200) rep.fail(p, 'engine-review page answered 200');
    });
  }
  notes.push(`${review.length} engine-review page(s) checked absent`);
  // A preview build marks every page noindex; production pages carry their own robots (some are noindex on
  // purpose, check-seo validated them at build time). The home page must be indexable.
  const homeHead = existsSync(join(site, 'index.html')) ? readFileSync(join(site, 'index.html'), 'utf8').slice(0, 8000) : '';
  if (/<meta[^>]+name="?robots"?[^>]+noindex/i.test(homeHead)) rep.fail('/', 'home page has robots noindex: this is a preview build, not production');

  // 7. The app.
  if (!opts.noApi) {
    await check('/api/health', async () => {
      const res = await get('/api/health');
      const body = (() => {
        try {
          return JSON.parse(res.body.toString('utf8'));
        } catch {
          return null;
        }
      })();
      if (res.status !== 200 || body?.ok !== true) rep.fail('/api/health', `status ${res.status} ${res.body.toString('utf8').slice(0, 120)}`);
      else notes.push(`health ok, lead mode ${body.leadMode}, outbox pending ${body.outbox?.pending}`);
    });
    await check('/api/lead GET', async () => {
      const res = await get('/api/lead');
      if (res.status !== 405) rep.fail('/api/lead', `GET answered ${res.status}, expected 405 from the app`);
    });
  }

  // 8. Host canonicalisation.
  if (opts.wwwHost) {
    await check('www', async () => {
      const res = await get('/kvkk/?a=1', { host: opts.wwwHost });
      const loc = String(res.headers.location ?? '');
      if (res.status !== 301 || !loc.endsWith('/kvkk/?a=1') || loc.includes(opts.wwwHost)) rep.fail('www', `Host ${opts.wwwHost} answered ${res.status} ${loc}, expected 301 to the apex`);
    });
  }
  if (opts.httpsRedirect) {
    await check('https', async () => {
      const u = new URL(base);
      const res = await raw(`http://${u.host}/`);
      if (![301, 308].includes(res.status) || !String(res.headers.location).startsWith('https://')) rep.fail('https', `http:// answered ${res.status} ${res.headers.location ?? ''}`);
    });
  }
  return { rep, notes };
}

if (isMain(import.meta.url)) {
  const { flags } = parseArgs(process.argv.slice(2), { strings: ['base', 'release', 'dist', 'repo', 'www-host', 'concurrency'] });
  if (!flags.base || !(flags.release || flags.dist)) {
    console.error('usage: node scripts/smoke-site.mjs --base URL (--release <release dir> | --dist <build dir>) [--www-host H] [--https-redirect] [--no-api]');
    process.exit(2);
  }
  const { rep, notes } = await smoke({
    base: flags.base,
    release: flags.release,
    dist: flags.dist,
    repo: flags.repo,
    wwwHost: flags['www-host'],
    httpsRedirect: flags['https-redirect'] === true,
    noApi: flags['no-api'] === true,
    concurrency: flags.concurrency ? Number(flags.concurrency) : undefined,
  });
  process.exit(rep.finish(notes.join('; ')));
}

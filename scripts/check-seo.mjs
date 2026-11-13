// check-seo: per-page SEO gate over a built dist/ (plan section 14). Port of Avrupa Goc
// meta-dogrula.mjs lines 16-34 plus the prerender.mjs report fields.
//
// Usage: node scripts/check-seo.mjs [dist] [--env production|preview] [--root repoRoot] [--routes file.json]
//        [--js-budget-kb 80] [--allow-host host,host]
// Writes dist/_seo-report.json with rows { path, titleLen, descLen, h1, words, kb, jsKbGz }.
// Also gates HTML size (htmlSizeFindings: fail over 1.5 MB, warn over 600 KB) and prints the five largest pages.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import {
  EM_DASH, ORIGIN, Reporter, canonicalHref, countWords, htmlFiles, isExternalUrl, isMain, metaContent,
  ownString, parseArgs, parsePage, prodIndexable, resolveEnv, visibleText, walkFiles,
} from './lib/common.mjs';
import { contentPages, knownRoutes } from './lib/routes.mjs';

const REPO_ROOT = fileURLToPath(new URL('..', import.meta.url));
export const LIMITS = {
  titleMin: 25, titleMax: 60, descMin: 70, descMax: 155, jsBudgetKb: 80, hookMax: 42, htmlWarnKb: 600, htmlFailKb: 1536,
};

/**
 * HTML size gate (claude-seo trial 2026-11-12). Googlebot reads only the first 2 MB of an HTML file,
 * uncompressed, so anything after that (FAQ, body text, footer) is invisible to it. Fails a page over
 * htmlFailKb (1.5 MB, a margin below 2 MB), warns over htmlWarnKb. `sizes` = [{ rel, bytes }].
 * Returns { fails, warns, largest } with [rel, message] pairs and the five largest pages, biggest first.
 */
export function htmlSizeFindings(sizes, limits = LIMITS) {
  const kb = (bytes) => Math.round((bytes / 1024) * 10) / 10;
  const fails = [];
  const warns = [];
  for (const { rel, bytes } of sizes) {
    const msg = `HTML is ${kb(bytes)} KB uncompressed`;
    if (bytes > limits.htmlFailKb * 1024) fails.push([rel, `${msg} (max ${limits.htmlFailKb} KB; Googlebot stops reading at 2 MB)`]);
    else if (bytes > limits.htmlWarnKb * 1024) warns.push([rel, `${msg} (target under ${limits.htmlWarnKb} KB)`]);
  }
  const largest = [...sizes].sort((a, b) => b.bytes - a.bytes).slice(0, 5).map(({ rel, bytes }) => ({ rel, kb: kb(bytes) }));
  return { fails, warns, largest };
}

/**
 * H1 shape (UX pass 2026-11-04, A1). The hero renders "Kicker: Hook" (or "Question? Hook") as a small
 * kicker line plus the highlighted hook, so the hook must stay short (2 lines at 1440px) and unique.
 * Returns warnings only: a hook over hookMax characters, an unsplit H1 over hookMax, a hook used on
 * more than one page. Same split regex as src/components/sections/Hero.astro.
 */
export function h1Warnings(pages, max = LIMITS.hookMax) {
  const out = [];
  const seen = new Map();
  for (const p of pages) {
    if (!p.h1 || !p.path) continue;
    const m = p.h1.match(/^(.{8,60}?[:?])\s+(.+)$/s);
    const hook = m ? m[2].charAt(0).toLocaleUpperCase('tr') + m[2].slice(1) : p.h1;
    const len = [...hook].length;
    if (len > max) out.push([p.path, m ? `H1 hook is ${len} chars (max ${max}): "${hook}"` : `H1 has no "Kicker: hook" split and is ${len} chars (max ${max})`]);
    const key = hook.toLocaleLowerCase('tr');
    seen.set(key, [...(seen.get(key) ?? []), p.path]);
  }
  for (const [hook, list] of seen) if (list.length > 1) out.push([list.join(', '), `duplicate H1 hook "${hook}"`]);
  return out;
}
const PROD_ROBOTS = new Set(['index,follow,max-image-preview:large', 'noindex,follow']);
const PREVIEW_ROBOTS = new Set(['noindex,follow', 'noindex,nofollow']);
// json: the price calculator rows files (/data/price-rows/*.json) hold visitor-facing text too.
const TEXT_EXT = /\.(html|xml|txt|js|json)$/;

/** Gzip size in KB of the JS a page loads: script tags, modulepreload, inline modules and every chunk they import. */
export function jsGzipKb(document, dist) {
  const seen = new Set();
  let bytes = 0;
  const addFile = (urlPath) => {
    const clean = urlPath.split(/[?#]/)[0];
    if (!clean.startsWith('/') || seen.has(clean)) return;
    seen.add(clean);
    const file = join(dist, clean);
    if (!existsSync(file) || !file.endsWith('.js')) return;
    const src = readFileSync(file);
    bytes += gzipSync(src).length;
    scanImports(src.toString('utf8'), dirname(clean));
  };
  const scanImports = (code, baseDir) => {
    for (const m of code.matchAll(/(?:from|import)\s*\(?\s*["']([^"']+\.js)["']/g)) {
      const spec = m[1];
      if (/^https?:/.test(spec)) continue;
      addFile(spec.startsWith('/') ? spec : join(baseDir, spec).split('\\').join('/'));
    }
  };
  document.querySelectorAll('script[src], link[rel="modulepreload"]').forEach((el) => {
    const url = el.getAttribute('src') ?? el.getAttribute('href');
    if (url) addFile(url);
  });
  document.querySelectorAll('script:not([src]):not([type="application/ld+json"])').forEach((el) => {
    const code = el.textContent ?? '';
    if (!code.trim()) return;
    bytes += gzipSync(code).length;
    scanImports(code, '/');
  });
  return Math.round((bytes / 1024) * 10) / 10;
}

function checkPage({ file, document, html }, ctx, rep) {
  const { path, rel } = file;
  const is404 = path === '/404.html';
  const where = rel;
  if (ctx.env === 'preview' && path.startsWith('/dev/')) {
    // Preview-only developer pages (brand sheet, kitchen sink): no SEO head by design, but never indexable.
    const devRobots = metaContent(document, 'robots') ?? '';
    if (!/noindex/.test(devRobots)) rep.fail(where, 'preview dev page must carry noindex');
    const main = document.querySelector('main') ?? document.body;
    return {
      path, titleLen: (document.querySelector('title')?.textContent ?? '').trim().length, descLen: 0,
      h1: document.querySelectorAll('h1').length, words: countWords(visibleText(main)),
      kb: Math.round((Buffer.byteLength(html) / 1024) * 10) / 10, jsKbGz: jsGzipKb(document, ctx.dist),
    };
  }
  const lang = document.documentElement.getAttribute('lang');
  if (lang !== 'tr') rep.fail(where, `<html lang> is "${lang}", expected "tr"`);

  const h1s = document.querySelectorAll('h1').length;
  if (h1s !== 1) rep.fail(where, `${h1s} <h1> elements, expected exactly 1`);

  const title = (document.querySelector('title')?.textContent ?? '').trim();
  if (!title) rep.fail(where, 'missing <title>');
  else if (title.length > LIMITS.titleMax) rep.fail(where, `title is ${title.length} chars (max ${LIMITS.titleMax})`);
  else if (title.length < LIMITS.titleMin) rep.warn(where, `title is ${title.length} chars (under ${LIMITS.titleMin})`);

  const desc = (metaContent(document, 'description') ?? '').trim();
  if (desc.length < LIMITS.descMin || desc.length > LIMITS.descMax) {
    rep.fail(where, `description is ${desc.length} chars (allowed ${LIMITS.descMin}-${LIMITS.descMax})`);
  }

  const canonical = canonicalHref(document);
  if (canonical === null) {
    if (!is404) rep.fail(where, 'missing <link rel="canonical">');
  } else {
    if (!canonical.startsWith(`${ORIGIN}/`)) rep.fail(where, `canonical "${canonical}" is not on ${ORIGIN}`);
    else if (/[?#]/.test(canonical)) rep.fail(where, `canonical "${canonical}" has a query or hash`);
    else if (!canonical.endsWith('/') && !/\.[a-z0-9]+$/i.test(canonical)) rep.fail(where, `canonical "${canonical}" has no trailing slash`);
    else if (!is404 && canonical !== `${ORIGIN}${path}`) rep.fail(where, `canonical "${canonical}" differs from the page path ${path}`);
  }

  const robots = (metaContent(document, 'robots') ?? '').replace(/\s+/g, '');
  if (!robots) rep.fail(where, 'missing robots meta');
  else if (ctx.env === 'production' ? !PROD_ROBOTS.has(robots) : !PREVIEW_ROBOTS.has(robots)) {
    rep.fail(where, `robots "${robots}" is not allowed on ${ctx.env}`);
  }
  if (is404 && !/noindex/.test(robots)) rep.fail(where, '404 page must be noindex');

  for (const key of ['og:title', 'og:description', 'og:url', 'og:image']) {
    if (!(metaContent(document, key) ?? '').trim()) rep.fail(where, `missing ${key}`);
  }
  const ogUrl = metaContent(document, 'og:url');
  if (canonical && ogUrl && ogUrl !== canonical) rep.fail(where, `og:url "${ogUrl}" differs from the canonical`);
  const ogImage = metaContent(document, 'og:image');
  if (ogImage && !/^https:\/\//.test(ogImage)) rep.fail(where, `og:image "${ogImage}" is not an absolute https URL`);

  document.querySelectorAll('img').forEach((img) => {
    if (!img.hasAttribute('alt')) rep.fail(where, `<img> without alt: ${img.getAttribute('src') ?? '(no src)'}`);
  });

  if (ctx.env === 'production') {
    if (html.includes('[veri:')) rep.fail(where, 'contains the text "[veri:"');
    if (metaContent(document, 'cg-gaps') !== null) rep.fail(where, 'cg-gaps meta on a production build');
  }

  const hosts = new Set(ctx.allowHosts);
  document.querySelectorAll('link[href], script[src], img[src]').forEach((el) => {
    const url = el.getAttribute('href') ?? el.getAttribute('src') ?? '';
    if (!isExternalUrl(url)) return;
    const host = new URL(url.startsWith('//') ? `https:${url}` : url).host;
    if (hosts.has(host)) return;
    const msg = `external ${el.tagName.toLowerCase()} request to ${host}: ${url}`;
    if (ctx.env === 'production') rep.fail(where, msg);
    else rep.warn(where, msg);
  });

  if (!ctx.routes.has(path) && !(ctx.env === 'preview' && path.startsWith('/dev/')) && !is404) {
    rep.fail(where, `built page ${path} is not in the route index (stray dev, kitchen or fixture page?)`);
  }

  const main = document.querySelector('main') ?? document.body;
  // The application checklist card (tool X7, `[data-checklist]`) is a tool block, not prose: it does
  // not count toward the template word targets.
  const prose = main.cloneNode(true);
  prose.querySelectorAll('[data-checklist]').forEach((n) => n.remove());
  const words = countWords(visibleText(prose));
  const template = ctx.routes.get(path)?.template ?? null;
  if ((template === 'T09' || template === 'T03') && (words < 1100 || words > 1800)) {
    rep.warn(where, `${template} has ${words} words (target 1,100-1,800)`);
  } else if ((template === 'T04' || template === 'T07') && words < 600) {
    rep.warn(where, `${template} has ${words} words (target at least 600)`);
  } else if (template === 'T10' && words < 300) {
    rep.warn(where, `tool page has ${words} words (target at least 300)`);
  }
  const jsKbGz = jsGzipKb(document, ctx.dist);
  if (path === '/' && jsKbGz > ctx.jsBudgetKb) {
    const msg = `home page JS is ${jsKbGz} KB gzip (budget ${ctx.jsBudgetKb} KB)`;
    if (ctx.env === 'production') rep.fail(where, msg);
    else rep.warn(where, msg);
  }
  return {
    path, titleLen: title.length, descLen: desc.length, h1: h1s, words,
    kb: Math.round((Buffer.byteLength(html) / 1024) * 10) / 10, jsKbGz,
  };
}

/** Runs every check. Returns { rep, rows, pages }. Pure except for writing _seo-report.json (when `writeReport`). */
export function run(distArg, opts = {}) {
  const dist = resolve(distArg);
  const env = opts.env ?? resolveEnv({});
  const root = opts.root ?? REPO_ROOT;
  const rep = new Reporter('check-seo');
  const files = htmlFiles(dist);
  if (files.length === 0) {
    rep.fail(dist, 'no .html files found (did the build run?)');
    return { rep, rows: [], pages: 0 };
  }
  const ctx = {
    dist, env, routes: knownRoutes(root, { routesFile: opts.routesFile }),
    allowHosts: opts.allowHosts ?? [], jsBudgetKb: opts.jsBudgetKb ?? LIMITS.jsBudgetKb,
  };
  const rows = [];
  const sizes = [];
  const titles = new Map();
  const descriptions = new Map();
  for (const file of files) {
    const page = { file, ...parsePage(file.abs) };
    rows.push(checkPage(page, ctx, rep));
    sizes.push({ rel: file.rel, bytes: Buffer.byteLength(page.html) });
    if (prodIndexable(page.document, env) && file.path !== '/404.html') {
      const t = ownString((page.document.querySelector('title')?.textContent ?? '').trim());
      const d = ownString((metaContent(page.document, 'description') ?? '').trim());
      if (t) titles.set(t, [...(titles.get(t) ?? []), file.rel]);
      if (d) descriptions.set(d, [...(descriptions.get(d) ?? []), file.rel]);
    }
  }
  const size = htmlSizeFindings(sizes, { ...LIMITS, ...opts.htmlLimits });
  for (const [where, msg] of size.fails) rep.fail(where, msg);
  for (const [where, msg] of size.warns) rep.warn(where, msg);
  for (const [what, map] of [['title', titles], ['description', descriptions]]) {
    for (const [value, list] of map) {
      if (list.length > 1) rep.fail(list.join(', '), `duplicate ${what}: "${value.slice(0, 70)}"`);
    }
  }
  const terms = new Map();
  for (const p of contentPages(root)) {
    if (p.headTerm) terms.set(p.headTerm, [...(terms.get(p.headTerm) ?? []), p.path]);
  }
  for (const [term, list] of terms) {
    if (list.length > 1) rep.fail(list.join(', '), `duplicate headTerm "${term}"`);
  }
  const h1Pages = contentPages(root).filter((p) => !/[\\/]_fixtures[\\/]/.test(p.file));
  for (const [where, msg] of h1Warnings(h1Pages)) rep.warn(where, msg);
  // Cannibalisation guard (content-clusters plan 6.1): a page's supportingTerms must not contain the
  // headTerm of another page. Compared case-insensitively (Turkish locale), whitespace collapsed.
  const norm = (t) => t.toLocaleLowerCase('tr-TR').replace(/\s+/g, ' ').trim();
  const owner = new Map();
  for (const p of contentPages(root)) if (p.headTerm) owner.set(norm(p.headTerm), p.path);
  // Planned register pages own their head term too, so a batch cannot take a sibling's term early.
  const registerFile = join(root, 'src/data/register.json');
  const register = existsSync(registerFile) ? JSON.parse(readFileSync(registerFile, 'utf8')) : [];
  for (const r of register) if (r.headTerm && !owner.has(norm(r.headTerm))) owner.set(norm(r.headTerm), r.path);
  for (const p of contentPages(root)) {
    for (const t of p.supportingTerms ?? []) {
      const other = owner.get(norm(t));
      if (other && other !== p.path) rep.fail(p.path, `supportingTerms "${t}" is the headTerm of ${other}`);
    }
  }
  for (const abs of walkFiles(dist).filter((f) => TEXT_EXT.test(f))) {
    if (readFileSync(abs, 'utf8').includes(EM_DASH)) rep.fail(abs.slice(dist.length + 1), 'contains U+2014 (em dash)');
  }
  if (opts.writeReport !== false) writeFileSync(join(dist, '_seo-report.json'), `${JSON.stringify(rows, null, 2)}\n`);
  return { rep, rows, pages: files.length, largest: size.largest };
}

if (isMain(import.meta.url)) {
  const { flags, positional } = parseArgs(process.argv.slice(2), { strings: ['env', 'root', 'routes', 'js-budget-kb', 'allow-host'] });
  const env = resolveEnv(flags);
  const { rep, pages, largest } = run(positional[0] ?? 'dist', {
    env, root: flags.root, routesFile: flags.routes,
    jsBudgetKb: flags['js-budget-kb'] ? Number(flags['js-budget-kb']) : undefined,
    allowHosts: flags['allow-host'] ? String(flags['allow-host']).split(',') : [],
  });
  if (largest?.length) console.log(`INFO check-seo: largest HTML pages: ${largest.map((p) => `${p.rel} ${p.kb} KB`).join(', ')}`);
  process.exit(rep.finish(`${pages} page(s) checked (${env})`));
}

// check-links: internal link audit over a built dist/ (plan section 14, AG link audit).
//
// Usage: node scripts/check-links.mjs [dist] [--env production|preview] [--root repoRoot] [--strict]
// Rules (FAIL unless noted):
//   1. every internal href / src resolves to dist/<path>/index.html or a file in dist
//      (preview: a link to a planned route that is not built yet is a WARN, unless --strict)
//   2. no internal page link without a trailing slash (files with an extension are exempt)
//   3. no link to a redirect source (dist/_redirects). Exception (preview: WARN, production and --strict:
//      FAIL): the link points at a planned page that is the `to` of a redirects.json row and is not built
//      yet, so its 301 is only the temporary hub fallback (a `kosullu` row whose page is not written)
//   4. every `birlestir` target holds its mergedFrom anchor id (preview: WARN)
//   5. no orphans: every built indexable page has at least 1 inbound link from another page
//   6. the sitemap lists exactly the indexable built pages
//   7. tool links: every dil page links the price calculator, every uni and yl page the eligibility check
//      (preview: WARN). A tool page that this build does not contain (gated by a data gap in production,
//      decision U1) cannot be linked, so its rule is skipped with one WARN instead.
// "Indexable" has production semantics: on preview the `cg-prod-robots` meta carries the value.
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  ORIGIN, Reporter, htmlFiles, isMain, ownString, parseArgs, parsePage, prodIndexable, resolveEnv, walkFiles,
} from './lib/common.mjs';
import { contentPages, plannedRoutes } from './lib/routes.mjs';

const REPO_ROOT = fileURLToPath(new URL('..', import.meta.url));
const TOOL_FOR_LINE = {
  dil: '/araclar/dil-okulu-fiyat-hesaplama/',
  uni: '/araclar/uygunluk-kontrolu/',
  yl: '/araclar/uygunluk-kontrolu/',
};
const LINE_PREFIX = { '/dil-okullari/': 'dil', '/universite/': 'uni', '/yuksek-lisans/': 'yl' };
const SKIP_SCHEME = /^(?:mailto|tel|sms|javascript|data|blob|whatsapp):/i;

/** Parses `_redirects` lines (`from to status`); comments and blanks are ignored. */
export function readRedirects(dist) {
  const file = join(dist, '_redirects');
  const rules = new Map();
  if (!existsSync(file)) return null;
  for (const line of readFileSync(file, 'utf8').split('\n')) {
    const parts = line.trim().split(/\s+/);
    if (parts.length >= 2 && !line.trim().startsWith('#')) rules.set(parts[0], parts[1]);
  }
  return rules;
}

/** Locs of dist/sitemap-index.xml and the sitemaps it names (or of any sitemap*.xml when there is no index). */
export function readSitemapUrls(dist) {
  const files = walkFiles(dist).filter((f) => /\/sitemap[^/]*\.xml$/.test(f));
  if (files.length === 0) return null;
  const urls = new Set();
  for (const f of files) {
    const xml = readFileSync(f, 'utf8');
    if (/<sitemapindex/.test(xml)) continue;
    for (const m of xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)) urls.add(m[1]);
  }
  return urls;
}

/** Splits a raw href seen on `fromPath` into { path, hash, internal }. */
export function classify(raw, fromPath) {
  const value = (raw ?? '').trim();
  if (!value || SKIP_SCHEME.test(value)) return null;
  let url;
  try {
    url = new URL(value, `${ORIGIN}${fromPath}`);
  } catch {
    return { bad: true, raw: value };
  }
  const host = url.hostname.replace(/^www\./, '');
  if (host !== 'campusglobal.com.tr') return null;
  return {
    raw: value, path: decodeURI(url.pathname), hash: url.hash.slice(1), search: url.search,
    insecure: url.protocol === 'http:', www: url.hostname.startsWith('www.'),
  };
}

function safeDecode(v) {
  try {
    return decodeURIComponent(v);
  } catch {
    return v;
  }
}

function idsOf(document) {
  const ids = new Set();
  document.querySelectorAll('[id]').forEach((el) => ids.add(el.getAttribute('id')));
  document.querySelectorAll('a[name]').forEach((el) => ids.add(el.getAttribute('name')));
  return ids;
}

/** What the link rules read from one parsed page; the document itself is dropped after this. */
function pageFacts(document, env) {
  const links = [];
  for (const el of document.querySelectorAll('a[href], link[href], script[src], img[src], source[src]')) {
    links.push({ tag: el.tagName.toLowerCase(), raw: ownString(el.getAttribute('href') ?? el.getAttribute('src')) });
  }
  return { ids: new Set([...idsOf(document)].map(ownString)), links, indexable: prodIndexable(document, env) };
}

export function run(distArg, opts = {}) {
  const dist = resolve(distArg);
  const env = opts.env ?? resolveEnv({});
  const root = opts.root ?? REPO_ROOT;
  const rep = new Reporter('check-links');
  const soft = env === 'production' || opts.strict ? 'fail' : 'warn';
  const note = (level, where, msg) => (level === 'fail' ? rep.fail(where, msg) : rep.warn(where, msg));
  const files = htmlFiles(dist);
  if (files.length === 0) {
    rep.fail(dist, 'no .html files found (did the build run?)');
    return { rep, pages: 0 };
  }
  const planned = plannedRoutes(root, { routesFile: opts.routesFile });
  const rowsFile = opts.redirectsJson ?? join(root, 'src/data/redirects.json');
  /** `to` paths of the 301 map: the planned pages a live URL is mapped to. */
  const mapTargets = new Set(existsSync(rowsFile) ? JSON.parse(readFileSync(rowsFile, 'utf8')).map((r) => r.to) : []);
  const redirects = readRedirects(dist);
  if (redirects === null) rep.warn('_redirects', 'not found, so links to redirect sources are not checked');

  // One parse per page, then only what the rules need is kept (ids, the link tags, indexability): holding every
  // parsed document of a 500-page build at once needed over 1.5 GB of memory.
  const pages = new Map();
  for (const file of files) pages.set(file.path, { file, ...pageFacts(parsePage(file.abs).document, env) });
  const builtPath = (p) => (p.endsWith('/') ? pages.has(p) : existsSync(join(dist, p)));
  const inbound = new Map([...pages.keys()].map((p) => [p, new Set()]));
  const toolLinks = new Map();

  for (const [pagePath, page] of pages) {
    const where = page.file.rel;
    const ids = page.ids;
    const linked = new Set();
    for (const { tag, raw } of page.links) {
      if (raw?.trim().startsWith('#')) {
        const frag = raw.trim().slice(1);
        if (tag === 'a' && frag && frag !== 'top' && !ids.has(frag) && !ids.has(safeDecode(frag))) {
          rep.warn(where, `same-page anchor #${frag} has no matching id`);
        }
        continue;
      }
      const link = classify(raw, pagePath);
      if (link === null) continue;
      if (link.bad) {
        rep.fail(where, `unparsable ${tag} URL "${link.raw}"`);
        continue;
      }
      if (link.insecure) rep.fail(where, `insecure http link to own site: ${link.raw}`);
      if (link.www) rep.fail(where, `link to the www host: ${link.raw}`);
      const isFile = /\.[a-z0-9]+$/i.test(link.path.slice(link.path.lastIndexOf('/') + 1));
      if (tag === 'a' && !isFile && !link.path.endsWith('/')) rep.fail(where, `internal link without trailing slash: ${link.raw}`);
      const target = isFile || link.path.endsWith('/') ? link.path : `${link.path}/`;
      if (tag === 'a' && (redirects?.has(link.path) || redirects?.has(target))) {
        const via = redirects.get(link.path) ?? redirects.get(target);
        if (mapTargets.has(target) && !builtPath(target)) {
          // The planned page itself, redirected to its hub only until it is built (rule 3 exception).
          note(soft, where, `link to planned route ${target} which is not built yet (301 to ${via} until then)`);
        } else {
          rep.fail(where, `link to the redirect source ${link.path} (use ${via})`);
        }
        continue;
      }
      if (!builtPath(target)) {
        if (tag === 'a' && planned.has(target)) note(soft, where, `link to planned route ${target} which is not built yet`);
        else rep.fail(where, `${tag} ${link.raw} does not resolve to a file in dist`);
        continue;
      }
      if (tag !== 'a') continue;
      linked.add(target);
      if (link.hash && pages.has(target) && target !== pagePath) {
        if (!pages.get(target).ids.has(link.hash)) note(soft, where, `anchor #${link.hash} not found on ${target}`);
      }
    }
    toolLinks.set(pagePath, linked);
    for (const t of linked) if (t !== pagePath) inbound.get(t)?.add(pagePath);
  }

  const content = contentPages(root);
  // Rule 4: merged pages. Every mergedFrom anchor must exist, and every kept birlestir row needs its entry.
  for (const p of content) {
    const page = pages.get(p.path);
    if (!page) continue;
    const { ids } = page;
    for (const m of p.mergedFrom) {
      if (!ids.has(m.anchor)) note(soft, page.file.rel, `mergedFrom anchor #${m.anchor} (from ${m.path}) is missing in the built page`);
    }
  }
  if (redirects && existsSync(rowsFile)) {
    for (const row of JSON.parse(readFileSync(rowsFile, 'utf8')).filter((r) => r.kind === 'birlestir')) {
      if (redirects.get(row.from) !== row.to || !pages.has(row.to)) continue; // gated to a hub or not redirected
      const owner = content.find((p) => p.path === row.to);
      if (!owner?.mergedFrom.some((m) => m.path === row.from)) {
        note(soft, pages.get(row.to).file.rel, `birlestir row ${row.from} has no mergedFrom entry on ${row.to}`);
      }
    }
  }

  // Rule 5: orphans (production semantics of "indexable").
  const indexable = [...pages.values()].filter((p) => p.file.path !== '/404.html' && p.indexable && !(env === 'preview' && p.file.path.startsWith('/dev/')));
  for (const p of indexable) {
    if (p.file.path !== '/' && inbound.get(p.file.path).size === 0) rep.fail(p.file.rel, 'orphan page: no inbound link from another page');
  }

  // Rule 6: sitemap equals the indexable built pages.
  const sitemap = readSitemapUrls(dist);
  if (sitemap === null) rep.fail('sitemap', 'no sitemap*.xml in dist');
  else {
    const expected = new Set(indexable.map((p) => `${ORIGIN}${p.file.path}`));
    for (const u of expected) if (!sitemap.has(u)) rep.fail('sitemap', `indexable page missing from the sitemap: ${u}`);
    for (const u of sitemap) if (!expected.has(u)) rep.fail('sitemap', `sitemap lists a page that is not indexable or not built: ${u}`);
  }

  // Rule 7: tool links.
  const lineOf = new Map(content.map((p) => [p.path, p.line]));
  const missingTools = new Set(Object.values(TOOL_FOR_LINE).filter((tool) => !builtPath(tool)));
  for (const tool of missingTools) rep.warn(tool, `tool page is not built in this build (gated), so its tool-link rule is skipped`);
  for (const p of indexable) {
    const path = p.file.path;
    if (/^T10/.test(knownRoutesTemplate(content, path))) continue;
    const line = lineOf.get(path) ?? Object.entries(LINE_PREFIX).find(([prefix]) => path.startsWith(prefix))?.[1];
    const tool = TOOL_FOR_LINE[line];
    if (tool && !missingTools.has(tool) && !toolLinks.get(path).has(tool)) note(soft, p.file.rel, `${line} page does not link the tool ${tool}`);
  }
  return { rep, pages: files.length };
}

function knownRoutesTemplate(content, path) {
  return content.find((p) => p.path === path)?.template ?? '';
}

if (isMain(import.meta.url)) {
  const { flags, positional } = parseArgs(process.argv.slice(2), { strings: ['env', 'root', 'routes'] });
  const env = resolveEnv(flags);
  const { rep, pages } = run(positional[0] ?? 'dist', { env, root: flags.root, routesFile: flags.routes, strict: !!flags.strict });
  process.exit(rep.finish(`${pages} page(s) checked (${env})`));
}

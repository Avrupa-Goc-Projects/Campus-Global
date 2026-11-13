// Route knowledge for the post-build checks, read from the source tree (a plain Node script cannot
// import src/lib/urls.ts: it uses import.meta.glob and the `@/` alias).
//
// Sources, in order:
//   1. the DEDICATED list inside src/lib/urls.ts (regex over its `['/path/', 'Title', 'T01']` rows),
//   2. frontmatter of src/content/pages/**/*.md (path, template, headTerm, mergedFrom),
//   3. office pages `/ofisler/<slug>/` from src/content/offices/*.json,
//   4. `dist/_routes.json` or `--routes file.json` when present (an array of paths or of
//      `{ path, template }`), so a later build step can publish the exact `routeIndex`.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { walkFiles } from './common.mjs';

/** Parses the frontmatter keys the checks need. Not a general YAML parser. */
export function parseFrontmatter(source) {
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) return null;
  const block = match[1];
  const scalar = (key) => {
    const m = block.match(new RegExp(`^${key}:[ \\t]*(.*)$`, 'm'));
    if (!m) return null;
    const v = m[1].trim().replace(/^(['"])(.*)\1$/, '$2');
    return v === '' || v === 'null' || v === '~' ? null : v;
  };
  const mergedFrom = [];
  const flow = block.match(/^mergedFrom:[ \t]*\[(.*)\][ \t]*$/m);
  const source1 = flow ? flow[1] : block.match(/^mergedFrom:[ \t]*\r?\n((?:[ \t]+.*\r?\n?)+)/m)?.[1] ?? '';
  for (const m of source1.matchAll(/path:[ \t]*['"]?([^'",}\s]+)['"]?[\s,]+anchor:[ \t]*['"]?([^'",}\s]+)['"]?/g)) {
    mergedFrom.push({ path: m[1], anchor: m[2] });
  }
  // supportingTerms (content-clusters plan 6.1): flow list `[ "a", "b" ]` or a block list of `- "a"`.
  const unquote = (v) => v.trim().replace(/^(['"])(.*)\1$/, '$2').trim();
  const flowTerms = block.match(/^supportingTerms:[ \t]*\[(.*)\][ \t]*$/m);
  const blockTerms = block.match(/^supportingTerms:[ \t]*\r?\n((?:[ \t]+-.*\r?\n?)+)/m);
  const supportingTerms = flowTerms
    ? [...flowTerms[1].matchAll(/"([^"]*)"|'([^']*)'|([^,]+)/g)].map((m) => unquote(m[1] ?? m[2] ?? m[3] ?? '')).filter(Boolean)
    : blockTerms
      ? blockTerms[1].split(/\r?\n/).map((l) => l.replace(/^[ \t]+-[ \t]*/, '')).map(unquote).filter(Boolean)
      : [];
  return {
    supportingTerms,
    path: scalar('path'),
    template: scalar('template'),
    headTerm: scalar('headTerm'),
    line: scalar('line'),
    h1: scalar('h1'),
    noindex: scalar('noindex') === 'true',
    mergedFrom,
  };
}

/** Pages found in the content folder: `[{ file, ...frontmatter }]`. */
export function contentPages(root) {
  const dir = join(root, 'src/content/pages');
  return walkFiles(dir)
    .filter((f) => f.endsWith('.md'))
    .map((file) => ({ file, ...parseFrontmatter(readFileSync(file, 'utf8')) }))
    .filter((p) => p.path);
}

/** Map<path, { template, source }> of every route the source tree declares. */
export function knownRoutes(root, { routesFile } = {}) {
  const routes = new Map();
  const add = (path, template, source) => {
    if (!routes.has(path)) routes.set(path, { template, source });
  };
  const urlsFile = join(root, 'src/lib/urls.ts');
  if (existsSync(urlsFile)) {
    const text = readFileSync(urlsFile, 'utf8');
    const block = text.match(/const DEDICATED[\s\S]*?\]\.map/)?.[0] ?? '';
    for (const m of block.matchAll(/\[\s*'(\/[^']*)'\s*,\s*'[^']*'\s*,\s*'(T\d+H?)'\s*\]/g)) add(m[1], m[2], 'urls.ts');
  }
  for (const p of contentPages(root)) add(p.path, p.template, 'content');
  for (const f of walkFiles(join(root, 'src/content/offices')).filter((x) => x.endsWith('.json'))) {
    try {
      const slug = JSON.parse(readFileSync(f, 'utf8')).slug;
      if (slug) add(`/ofisler/${slug}/`, 'T11', 'offices');
    } catch {
      /* a malformed office file fails the build elsewhere */
    }
  }
  const extra = routesFile ?? join(root, 'dist/_routes.json');
  if (existsSync(extra)) {
    for (const item of JSON.parse(readFileSync(extra, 'utf8'))) {
      if (typeof item === 'string') add(item, null, 'routes-file');
      else add(item.path, item.template ?? null, 'routes-file');
    }
  }
  return routes;
}

/**
 * Routes that are planned but may not be built yet: everything in knownRoutes plus the 301 map
 * (from, to, fallback), the line hubs, the country/line pages and the content-clusters register
 * (src/data/register.json). Used by check-links on preview, where
 * the chrome links to planned routes until the content packages land.
 */
export function plannedRoutes(root, opts = {}) {
  const planned = new Set(knownRoutes(root, opts).keys());
  const readJson = (rel) => {
    const file = join(root, rel);
    return existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : [];
  };
  for (const r of readJson('src/data/redirects.json')) [r.from, r.to, r.fallback].forEach((p) => p && planned.add(p));
  for (const l of readJson('src/data/lines.json')) if (l.hubPath) planned.add(l.hubPath);
  for (const c of readJson('src/data/countryLines.json')) if (c.path) planned.add(c.path);
  for (const r of readJson('src/data/register.json')) if (r.path) planned.add(r.path); // content-clusters register
  return planned;
}

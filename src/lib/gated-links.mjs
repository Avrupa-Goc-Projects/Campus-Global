// Gated in-content links (content-clusters plan 4.4 rule 9): a Markdown body may link a planned page
// (a register row, a countryLines page, a content file) that this build does not contain, either
// because a production gate drops it (dataGaps) or because no batch has written it yet. Chrome and
// related cards already drop such links (resolveLink / resolveRelated); Markdown links are plain
// <a> tags, so this post-build step unwraps them inside `.prose-cg` regions of the built HTML.
// A link to a path that is neither built nor planned is left alone: it is a typo, and check-links
// fails on it. Plain ESM (no `@/` alias) so astro.config.mjs and node tests can import it.
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const PROSE_OPEN = /<div\b[^>]*\bclass="prose-cg\b[^"]*"[^>]*>/g;
const ANCHOR = /<a\b([^>]*?)\bhref="([^"]*)"([^>]*)>([\s\S]*?)<\/a>/g;

/** End index (exclusive) of the element whose opening `<div ...>` ends at `from`, by div balance. */
function closingDivEnd(html, from) {
  const tag = /<div\b|<\/div>/g;
  tag.lastIndex = from;
  let depth = 1;
  for (let m = tag.exec(html); m; m = tag.exec(html)) {
    depth += m[0] === '</div>' ? -1 : 1;
    if (depth === 0) return m.index + m[0].length;
  }
  return html.length;
}

/** Internal page path of an href ("/a/b/#x" -> "/a/b/"), or null for external, file or odd links. */
export function internalPagePath(href) {
  if (!href.startsWith('/') || href.startsWith('//')) return null;
  const path = href.split(/[?#]/)[0];
  if (!path.endsWith('/')) return null;
  return path;
}

/**
 * Unwraps gated links inside `.prose-cg` regions.
 * @param {string} html
 * @param {(path: string) => boolean} isBuilt
 * @param {(path: string) => boolean} isPlanned
 * @returns {{ html: string, removed: string[] }}
 */
export function unwrapGatedLinks(html, isBuilt, isPlanned) {
  const removed = [];
  let out = '';
  let last = 0;
  PROSE_OPEN.lastIndex = 0;
  for (let m = PROSE_OPEN.exec(html); m; m = PROSE_OPEN.exec(html)) {
    const start = m.index + m[0].length;
    const end = closingDivEnd(html, start);
    const region = html.slice(start, end).replace(ANCHOR, (whole, _pre, href, _post, inner) => {
      const path = internalPagePath(href);
      if (!path || isBuilt(path) || !isPlanned(path)) return whole;
      removed.push(path);
      return inner;
    });
    out += html.slice(last, start) + region;
    last = end;
    PROSE_OPEN.lastIndex = end;
  }
  return { html: out + html.slice(last), removed };
}

/** Every planned page path the source tree knows (content files, register, countryLines, line hubs). */
export function plannedPaths(root) {
  const planned = new Set();
  const readJson = (rel) => {
    const file = join(root, rel);
    return existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : [];
  };
  for (const r of readJson('src/data/register.json')) planned.add(r.path);
  for (const c of readJson('src/data/countryLines.json')) planned.add(c.path);
  for (const l of readJson('src/data/lines.json')) planned.add(l.hubPath);
  const walk = (dir) => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const p = join(dir, e.name);
      if (e.isDirectory()) walk(p);
      else if (e.name.endsWith('.md')) {
        const m = readFileSync(p, 'utf8').match(/^path:[ \t]*['"]?(\/[^'"\s]*)['"]?[ \t]*$/m);
        if (m) planned.add(m[1]);
      }
    }
  };
  const pages = join(root, 'src/content/pages');
  if (existsSync(pages)) walk(pages);
  return planned;
}

/** Runs over a built dist/ directory; returns `{ file, path }[]` of the unwrapped links. */
export function processDist(dist, root) {
  const planned = plannedPaths(root);
  const isBuilt = (path) => existsSync(join(dist, path, 'index.html'));
  const report = [];
  const walk = (dir) => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const p = join(dir, e.name);
      if (e.isDirectory()) walk(p);
      else if (e.name.endsWith('.html')) {
        const html = readFileSync(p, 'utf8');
        if (!html.includes('prose-cg')) continue;
        const res = unwrapGatedLinks(html, isBuilt, (x) => planned.has(x));
        if (res.removed.length === 0) continue;
        writeFileSync(p, res.html);
        for (const path of res.removed) report.push({ file: p.slice(dist.length), path });
      }
    }
  };
  walk(dist);
  return report;
}

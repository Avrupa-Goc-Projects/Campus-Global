// Reads a built site (dist) for the insights: the report files the gates write (_gaps.json, _seo-report.json,
// RELEASE.json one level up) and, in one regex pass over every HTML file, the head facts and internal links.
// Regex instead of a DOM parser keeps a 550-page scan to about a second; the keyword audit (sections.mjs) parses
// only the pages it needs.
import { existsSync, readFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { ORIGIN, htmlFiles } from '../lib/common.mjs';

const readJson = (file) => {
  try {
    return JSON.parse(readFileSync(file, 'utf8'));
  } catch {
    return null;
  }
};

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
/** Decodes the HTML entities a title or meta content can carry. */
export const decodeEntities = (s) =>
  String(s ?? '').replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => {
    if (e[0] === '#') return String.fromCodePoint(e[1].toLowerCase() === 'x' ? Number.parseInt(e.slice(2), 16) : Number(e.slice(1)));
    return ENTITIES[e.toLowerCase()] ?? m;
  });

const attr = (tag, name) => {
  const m = new RegExp(`\\s${name}\\s*=\\s*("([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i').exec(tag);
  return m ? decodeEntities(m[2] ?? m[3] ?? m[4] ?? '') : null;
};

/** `content` of `<meta name|property="key">`, or null. */
export function metaOf(html, key) {
  for (const m of html.matchAll(/<meta\b[^>]*>/gi)) {
    const tag = m[0];
    if (attr(tag, 'name') === key || attr(tag, 'property') === key) return attr(tag, 'content') ?? '';
  }
  return null;
}

/** Site path of an internal href seen on `fromPath`, normalised to the page form (`/a/b/`), or null. */
export function internalPath(href, fromPath = '/') {
  const raw = decodeEntities(href).trim();
  if (!raw || raw.startsWith('#') || /^(?:mailto|tel|sms|javascript|data|blob|whatsapp):/i.test(raw)) return null;
  let url;
  try {
    url = new URL(raw, `${ORIGIN}${fromPath}`);
  } catch {
    return null;
  }
  if (url.origin !== ORIGIN) return null;
  let p = url.pathname;
  try {
    p = decodeURI(p);
  } catch {
    /* keep the encoded form */
  }
  if (/\.[a-z0-9]{2,5}$/i.test(p)) return null; // files: images, PDFs, feeds
  if (!p.endsWith('/')) p += '/';
  return p;
}

const hrefsIn = (fragment) => [...fragment.matchAll(/<a\b[^>]*?\shref\s*=\s*("([^"]*)"|'([^']*)')/gi)].map((m) => m[2] ?? m[3] ?? '');

/** Head facts and links of one page's HTML. */
export function scanHtml(html, path) {
  const title = decodeEntities(/<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1] ?? '').trim();
  const desc = (metaOf(html, 'description') ?? '').trim();
  const robots = (metaOf(html, 'robots') ?? '').replace(/\s+/g, '');
  const prodRobots = metaOf(html, 'cg-prod-robots');
  const main = /<main\b[\s\S]*?<\/main>/i.exec(html)?.[0] ?? '';
  const toSet = (list) => new Set(list.map((h) => internalPath(h, path)).filter((p) => p && p !== path));
  return {
    path,
    title,
    titleLen: title.length,
    descLen: desc.length,
    bytes: Buffer.byteLength(html),
    ogImage: (metaOf(html, 'og:image') ?? '').trim() || null,
    // Production semantics (scripts/lib/common.mjs prodIndexable): on preview cg-prod-robots carries the truth.
    indexable: prodRobots !== null ? prodRobots === 'index' : !/noindex/i.test(robots),
    mainLinks: toSet(hrefsIn(main)),
    allLinks: toSet(hrefsIn(html)),
  };
}

/**
 * Everything the insights read from a dist: `{ dist, pages: Map<path, scan>, gaps, seoReport, release }`.
 * `gaps` / `seoReport` are null when the gate did not write them (a production build has no _gaps.json).
 */
export function readDist(dist) {
  if (!dist || !existsSync(dist) || !statSync(dist).isDirectory()) return null;
  const pages = new Map();
  for (const f of htmlFiles(dist)) pages.set(f.path, { ...scanHtml(readFileSync(f.abs, 'utf8'), f.path), abs: f.abs });
  const releaseFile = join(dirname(dist), 'RELEASE.json');
  return {
    dist,
    pages,
    gaps: readJson(join(dist, '_gaps.json')),
    seoReport: readJson(join(dist, '_seo-report.json')),
    release: existsSync(releaseFile) ? readJson(releaseFile) : null,
  };
}

/** `Map<path, { main: Set<from>, any: Set<from> }>`: which other pages link to each page. */
export function inboundLinks(pages) {
  const out = new Map();
  const slot = (p) => {
    if (!out.has(p)) out.set(p, { main: new Set(), any: new Set() });
    return out.get(p);
  };
  for (const page of pages.values()) {
    for (const to of page.mainLinks) slot(to).main.add(page.path);
    for (const to of page.allLinks) slot(to).any.add(page.path);
  }
  return out;
}

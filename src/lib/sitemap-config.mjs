// Sitemap filter and serialize for @astrojs/sitemap (plan 4.1 and 12.2).
//
// Imported by astro.config.mjs at config load, so it must not import astro:* modules. The route facts
// it needs come straight from the content folder:
//   src/content/pages/**/*.md   frontmatter `path`, `noindex`, `dataGaps`, `updatedDate`
//   src/content/offices/*.json  `slug`, `verified`  (unverified office pages are noindex)
//
// Rules:
//   - /dev/*, /tesekkurler/, /404/ and /brand/ are never listed.
//   - A page with `noindex: true` is not listed.
//   - A page with non-empty `dataGaps` is not listed in a production build (it is not built there at all;
//     on preview it is built and, like every page, listed by its production robots value).
//   - /ofisler/<slug>/ is not listed while that office has `verified: false`.
//   - `lastmod` comes only from the page's `updatedDate`, never from the build date. No changefreq or priority.
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const CONTENT_DIR = fileURLToPath(new URL('../content/', import.meta.url));

/** Paths that never enter the sitemap (prefix match when the entry ends with "/*"). */
const NEVER_LISTED = ['/dev/*', '/tesekkurler/', '/404/', '/brand/'];

/** Walks a folder and returns the files with the given extension, sorted for a stable order. */
function listFiles(dir, extension) {
  let entries;
  try {
    entries = readdirSync(dir, { recursive: true, withFileTypes: true });
  } catch (error) {
    if (error && error.code === 'ENOENT') return [];
    throw error;
  }
  return entries
    .filter((e) => e.isFile() && e.name.endsWith(extension))
    .map((e) => join(e.parentPath ?? e.path, e.name))
    .sort();
}

/** Normalizes a path or a full URL to a pathname that ends with "/" unless it is a file. */
export function toPathname(urlOrPath) {
  const pathname = urlOrPath.startsWith('/') ? urlOrPath.split(/[?#]/)[0] : new URL(urlOrPath).pathname;
  const last = pathname.slice(pathname.lastIndexOf('/') + 1);
  return /\.[a-z0-9]+$/i.test(last) || pathname.endsWith('/') ? pathname : `${pathname}/`;
}

function unquote(value) {
  return value.trim().replace(/^(['"])(.*)\1$/, '$2');
}

/**
 * Reads the few top-level frontmatter keys the sitemap needs. Supported shapes only:
 * `path: /x/`, `noindex: true`, `updatedDate: 2026-11-03`, and `dataGaps` as `[]`, `[a, b]` or a block list.
 * Anything else throws, so a frontmatter change can never silently list a gated page.
 */
export function readPageFrontmatter(source, file = 'page') {
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) throw new Error(`${file}: no frontmatter block`);
  const lines = match[1].split(/\r?\n/);
  const out = { path: null, noindex: false, dataGaps: [], updatedDate: null };
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const key = line.match(/^([A-Za-z][A-Za-z0-9_]*):[ \t]*(.*)$/);
    if (!key) continue;
    const [, name, rawValue] = key;
    const value = rawValue.replace(/\s+#.*$/, '').trim();
    if (name === 'path') out.path = unquote(value);
    else if (name === 'updatedDate') out.updatedDate = unquote(value) || null;
    else if (name === 'noindex') {
      if (value !== 'true' && value !== 'false') throw new Error(`${file}: noindex must be true or false, got "${value}"`);
      out.noindex = value === 'true';
    } else if (name === 'dataGaps') {
      if (value.startsWith('[')) {
        if (!value.endsWith(']')) throw new Error(`${file}: dataGaps must be on one line or a block list`);
        out.dataGaps = value.slice(1, -1).split(',').map(unquote).filter(Boolean);
      } else if (value === '') {
        const items = [];
        for (let j = i + 1; j < lines.length; j++) {
          const item = lines[j].match(/^[ \t]*-[ \t]+(.*)$/);
          if (!item) break;
          items.push(unquote(item[1]));
        }
        out.dataGaps = items;
      } else {
        throw new Error(`${file}: unsupported dataGaps value "${value}"`);
      }
    }
  }
  if (!out.path) throw new Error(`${file}: frontmatter has no "path"`);
  return out;
}

/** Date-only W3C string from a frontmatter date, or null when absent. Throws on an unparseable date. */
function toLastmod(value, file) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) throw new Error(`${file}: updatedDate "${value}" is not a date`);
  return date.toISOString().slice(0, 10);
}

/**
 * Builds the lookup from the content folder.
 * @param {{ contentDir?: string, prod?: boolean }} [options]
 */
export function createSitemapIndex({ contentDir = CONTENT_DIR, prod = false } = {}) {
  /** @type {Map<string, string>} path -> reason it is excluded */
  const excluded = new Map();
  /** @type {Map<string, string>} path -> lastmod */
  const lastmod = new Map();

  for (const file of listFiles(join(contentDir, 'pages'), '.md')) {
    const fm = readPageFrontmatter(readFileSync(file, 'utf8'), file);
    const path = toPathname(fm.path);
    if (fm.noindex) excluded.set(path, 'noindex');
    else if (prod && fm.dataGaps.length > 0) excluded.set(path, 'dataGaps');
    const mod = toLastmod(fm.updatedDate, file);
    if (mod) lastmod.set(path, mod);
  }
  for (const file of listFiles(join(contentDir, 'offices'), '.json')) {
    const office = JSON.parse(readFileSync(file, 'utf8'));
    if (!office.slug) throw new Error(`${file}: office has no slug`);
    if (office.verified !== true) excluded.set(`/ofisler/${office.slug}/`, 'unverified office');
  }

  /** Returns the exclusion reason for a path or URL, or null when it may be listed. */
  function reasonFor(urlOrPath) {
    const path = toPathname(urlOrPath);
    for (const rule of NEVER_LISTED) {
      if (rule.endsWith('/*') ? path.startsWith(rule.slice(0, -1)) : path === rule) return 'never listed';
    }
    return excluded.get(path) ?? null;
  }
  return { reasonFor, lastmodFor: (urlOrPath) => lastmod.get(toPathname(urlOrPath)) ?? null, excluded, lastmod };
}

/** Serialize function factory, so tests can pass their own index. */
export function createSerialize(index) {
  return function serialize(item) {
    // eslint-disable-next-line no-unused-vars
    const { changefreq, priority, lastmod, ...rest } = item;
    const mod = index.lastmodFor(item.url);
    return mod ? { ...rest, lastmod: mod } : rest;
  };
}

let cached = null;
function defaultIndex() {
  cached ??= createSitemapIndex({ prod: (process.env.DEPLOY_ENV ?? 'preview') === 'production' });
  return cached;
}

/** @param {string} page absolute page URL */
export function sitemapFilter(page) {
  return defaultIndex().reasonFor(page) === null;
}

/** @param {any} item */
export function sitemapSerialize(item) {
  return createSerialize(defaultIndex())(item);
}

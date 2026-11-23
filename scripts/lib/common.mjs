// Shared helpers for the WP-18 verification scripts (check-seo, check-jsonld, check-links,
// check-placeholders). Plain Node ESM, one dependency: linkedom (devDependency).
//
// Output contract (plan section 14): every script prints `FAIL <where>: <reason>` lines, optional
// `WARN <where>: <reason>` lines and ends with one `OK <script>: <summary>` line when nothing failed.
// Exit code 1 on any FAIL.
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseHTML } from 'linkedom';

export const ORIGIN = 'https://campusglobal.com.tr';
export const EM_DASH = String.fromCharCode(0x2014);

/** Minimal argv parser: `--flag`, `--key value`, `--key=value` and positionals. */
export function parseArgs(argv, { strings = [] } = {}) {
  const flags = {};
  const positional = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith('--')) {
      positional.push(a);
      continue;
    }
    const eq = a.indexOf('=');
    const key = (eq === -1 ? a.slice(2) : a.slice(2, eq)).trim();
    if (eq !== -1) flags[key] = a.slice(eq + 1);
    else if (strings.includes(key)) flags[key] = argv[++i];
    else flags[key] = true;
  }
  return { flags, positional };
}

/** `production` or `preview`: --env flag, then DEPLOY_ENV, default preview (same default as astro.config.mjs). */
export function resolveEnv(flags = {}) {
  const value = flags.env ?? process.env.DEPLOY_ENV ?? 'preview';
  if (value !== 'production' && value !== 'preview') {
    throw new Error(`env must be "production" or "preview", got "${value}"`);
  }
  return value;
}

/** All files below a directory (absolute paths, sorted). */
export function walkFiles(dir) {
  const out = [];
  const visit = (d) => {
    for (const name of readdirSync(d).sort()) {
      const abs = join(d, name);
      if (statSync(abs).isDirectory()) visit(abs);
      else out.push(abs);
    }
  };
  if (existsSync(dir)) visit(dir);
  return out;
}

/** Site path of a built HTML file: `a/b/index.html` -> `/a/b/`, `404.html` -> `/404.html`. */
export function pathOfHtml(rel) {
  const posix = rel.split(sep).join('/');
  if (posix === 'index.html') return '/';
  if (posix.endsWith('/index.html')) return `/${posix.slice(0, -'index.html'.length)}`;
  return `/${posix}`;
}

/** Search Console ownership files (`public/google<hex>.html`, one text line, not a page). */
export const VERIFICATION_FILE = /^google[0-9a-f]{8,}\.html$/;

/** Every `.html` page of a build as `{ abs, rel, path }` (verification files at the root are not pages). */
export function htmlFiles(dist) {
  const root = resolve(dist);
  return walkFiles(root)
    .filter((f) => f.endsWith('.html') && !VERIFICATION_FILE.test(relative(root, f)))
    .map((abs) => {
      const rel = relative(root, abs);
      return { abs, rel, path: pathOfHtml(rel) };
    });
}

/**
 * An independent copy of a string. Text and attribute values from the parser are V8 slices of the page source, so a
 * check that keeps one string per page across the whole build would otherwise keep every page's HTML in memory.
 */
export const ownString = (s) => (typeof s === 'string' ? JSON.parse(JSON.stringify(s)) : s);

export function parsePage(abs) {
  const html = readFileSync(abs, 'utf8');
  const { document } = parseHTML(html);
  return { html, document };
}

export const metaContent = (document, key) => {
  const el = document.querySelector(`meta[name="${key}"], meta[property="${key}"]`);
  return el ? (el.getAttribute('content') ?? '') : null;
};

export const canonicalHref = (document) => {
  const el = document.querySelector('link[rel="canonical"]');
  return el ? (el.getAttribute('href') ?? '') : null;
};

/** Visible text: the document minus script, style, template, noscript and JSON-LD. Whitespace collapsed. */
export function visibleText(root) {
  const clone = root.cloneNode(true);
  clone.querySelectorAll('script, style, template, noscript, svg').forEach((n) => n.remove());
  return (clone.textContent ?? '').replace(/\s+/g, ' ').trim();
}

export const countWords = (text) => (text.match(/[\p{L}\p{N}]+/gu) ?? []).length;

/**
 * Production semantics of a page's robots (plan [C#20]): on preview the head always says noindex, so the
 * `cg-prod-robots` meta carries the production value; on production the robots meta is the truth.
 */
export function prodIndexable(document, env) {
  const prod = metaContent(document, 'cg-prod-robots');
  if (env === 'preview' && prod !== null) return prod === 'index';
  const robots = metaContent(document, 'robots') ?? '';
  return !/noindex/i.test(robots);
}

export const isExternalUrl = (value) => /^(?:[a-z][a-z0-9+.-]*:)?\/\//i.test(value) && !value.startsWith(`${ORIGIN}/`) && value !== ORIGIN;

/** Collects FAIL and WARN lines and prints them in the plan format. */
export class Reporter {
  constructor(name) {
    this.name = name;
    this.failures = [];
    this.warnings = [];
  }
  fail(where, reason) {
    const line = `FAIL ${where}: ${reason}`;
    if (!this.failures.includes(line)) this.failures.push(line);
  }
  warn(where, reason) {
    const line = `WARN ${where}: ${reason}`;
    if (!this.warnings.includes(line)) this.warnings.push(line);
  }
  /** Prints everything and returns the exit code. */
  finish(summary, log = console.log) {
    this.warnings.forEach((l) => log(l));
    this.failures.forEach((l) => log(l));
    if (this.failures.length === 0) log(`OK ${this.name}: ${summary}`);
    else log(`FAILED ${this.name}: ${this.failures.length} problem(s). ${summary}`);
    return this.failures.length === 0 ? 0 : 1;
  }
}

/** True when the module is the process entry point (so scripts export `run` and still work as CLIs). */
export function isMain(metaUrl) {
  // `node --test` without arguments also executes files named test-*.mjs (test-redirects.mjs); never run a CLI then.
  if (process.env.NODE_TEST_CONTEXT) return false;
  return !!process.argv[1] && fileURLToPath(metaUrl) === resolve(process.argv[1]);
}

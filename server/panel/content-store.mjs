// Read side of the content editor: the repo (REPO_DIR, mounted read-only in the app container) and the live release
// (WEB_HOME/current/site). Parsed frontmatter is cached per file by mtime and size, so listing 550 pages costs one
// stat per file. The app never writes here; edits go to the builder as jobs (server/builder/queue.mjs).
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, readlinkSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import YAML from 'yaml';
import { blobHash, CONFIG_FILE, CONTENT_DIR, DRAFT_GAP, FACTS_DIR, FAQ_DIR, limitsFromConfig, PAGE_PATH_RE, REDIRECTS_FILE, splitDoc } from '../builder/content.mjs';

/** Content folders (src/content/pages/<folder>) with their Turkish labels, in filter order. */
export const FAMILIES = {
  rehber: 'Rehber',
  uni: 'Üniversite',
  yl: 'Yüksek lisans',
  dil: 'Dil okulu',
  okullar: 'Okullar',
  pillars: 'Ülke sayfaları',
  'lise-yaz': 'Lise ve yaz okulu',
  'sert-ws-wt': 'Sertifika, work and study, work and travel',
  sinav: 'Sınavlar',
  fiyatlar: 'Fiyatlar',
  araclar: 'Araçlar',
  offices: 'Ofisler',
  topluluk: 'Topluluk',
  core: 'Ana sayfalar',
};

const posix = (p) => p.split(sep).join('/');

function walk(dir, out = []) {
  let names;
  try {
    names = readdirSync(dir, { withFileTypes: true });
  } catch {
    return out;
  }
  for (const d of names) {
    const p = join(dir, d.name);
    if (d.isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

const fileCache = new Map();

/** Reads and parses a file once per (mtime, size). `parse(text)` makes the cached value. */
function cached(abs, parse) {
  let st;
  try {
    st = statSync(abs);
  } catch {
    return null;
  }
  const key = `${st.mtimeMs}:${st.size}`;
  const hit = fileCache.get(abs);
  if (hit && hit.key === key && hit.parse === parse) return hit.value;
  const value = parse(readFileSync(abs, 'utf8'));
  fileCache.set(abs, { key, value, parse });
  return value;
}

const str = (v) => (v === null || v === undefined ? '' : String(v));
const dateStr = (v) => (v instanceof Date ? v.toISOString().slice(0, 10) : str(v));

function parsePage(text) {
  const doc = splitDoc(text);
  if (!doc) return { error: 'no frontmatter' };
  let fm;
  try {
    fm = YAML.parse(doc.fm) ?? {};
  } catch (err) {
    return { error: `frontmatter: ${err.message.split('\n')[0]}` };
  }
  return {
    path: str(fm.path),
    template: str(fm.template),
    title: str(fm.title),
    h1: str(fm.h1),
    line: str(fm.line),
    register: str(fm.register),
    headTerm: fm.headTerm ?? null,
    dataGaps: Array.isArray(fm.dataGaps) ? fm.dataGaps.map(String) : [],
    reviewBy: dateStr(fm.reviewBy),
    updatedDate: dateStr(fm.updatedDate),
    noindex: fm.noindex === true,
    faqRefs: Array.isArray(fm.sections?.faqs) ? fm.sections.faqs.map(String) : [],
  };
}

function parseFacts(text) {
  try {
    const data = JSON.parse(text);
    return { topic: data.topic, keys: (data.items ?? []).map((i) => i.key) };
  } catch {
    return { topic: null, keys: [] };
  }
}

/** The store for one repo and web home. `now()` gives today for "reviewBy passed". */
export function createContentStore({ repoDir, webHome, now = () => new Date() }) {
  const abs = (rel) => join(repoDir, rel);
  const enabled = Boolean(repoDir) && existsSync(abs(CONTENT_DIR));

  function listPages() {
    if (!enabled) return [];
    const today = now().toISOString().slice(0, 10);
    return walk(abs(CONTENT_DIR))
      .filter((f) => f.endsWith('.md'))
      .map((f) => {
        const file = posix(relative(repoDir, f));
        const family = file.slice(CONTENT_DIR.length + 1).split('/')[0];
        const info = cached(f, parsePage) ?? { error: 'unreadable' };
        return {
          file,
          family,
          ...info,
          draft: (info.dataGaps ?? []).includes(DRAFT_GAP),
          hasGaps: (info.dataGaps ?? []).length > 0,
          reviewPassed: Boolean(info.reviewBy) && info.reviewBy < today,
        };
      })
      .filter((p) => p.family !== '_fixtures' && (p.path || p.error))
      .sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0));
  }

  const pageByPath = (path) => listPages().find((p) => p.path === path) ?? null;

  /** Everything the editor needs for one page, or null. */
  function readPage(path) {
    const entry = pageByPath(path);
    if (!entry) return null;
    const text = readFileSync(abs(entry.file), 'utf8');
    const doc = splitDoc(text);
    const fm = YAML.parse(doc.fm) ?? {};
    const faqs = entry.faqRefs.map((ref) => {
      const file = `${FAQ_DIR}/${ref}.json`;
      if (!existsSync(abs(file))) return { ref, file, missing: true };
      const raw = readFileSync(abs(file), 'utf8');
      let data = {};
      try {
        data = JSON.parse(raw);
      } catch {
        return { ref, file, broken: true, blob: blobHash(raw) };
      }
      return { ref, file, blob: blobHash(raw), q: str(data.q), a: str(data.a), reviewed: data.reviewed === true, scope: data.scope ?? [], updated: data.updated ?? null };
    });
    return {
      ...entry,
      text,
      blob: blobHash(text),
      body: doc.body,
      fields: {
        title: str(fm.title),
        description: str(fm.description),
        h1: str(fm.h1),
        lead: str(fm.lead),
        cardTitle: str(fm.cardTitle),
        cardText: str(fm.cardText),
      },
      headTerm: fm.headTerm ?? null,
      faqs,
    };
  }

  /** Map<topic, Set<key>> of src/content/facts/*.json. */
  function facts() {
    const out = new Map();
    for (const f of walk(abs(FACTS_DIR)).filter((x) => x.endsWith('.json'))) {
      const v = cached(f, parseFacts);
      const topic = v?.topic ?? f.split('/').pop().replace(/\.json$/, '');
      out.set(topic, new Set(v?.keys ?? []));
    }
    return out;
  }

  const limits = () => cached(abs(CONFIG_FILE), limitsFromConfig) ?? limitsFromConfig('');

  function liveRelease() {
    if (!webHome) return null;
    try {
      return readlinkSync(join(webHome, 'current')).split('/').pop();
    } catch {
      return null;
    }
  }

  let siteCache = { release: null, paths: null };
  /** Page paths of the live release (folders with an index.html), or null when there is none. */
  function sitePaths() {
    const release = liveRelease();
    if (!release) return null;
    if (siteCache.release === release) return siteCache.paths;
    const site = join(webHome, 'current', 'site');
    if (!existsSync(site)) return null;
    const paths = new Set(walk(site).filter((f) => f.endsWith(`${sep}index.html`)).map((f) => `/${posix(relative(site, f)).replace(/index\.html$/, '')}`));
    siteCache = { release, paths };
    return paths;
  }

  /** true / false, or null when it cannot be known (no live release to compare with). */
  let pageSet = { at: 0, paths: null };
  function pathExists(path) {
    // One listing per burst of checks (a body with many links), not one per link.
    if (!pageSet.paths || Date.now() - pageSet.at > 2000) pageSet = { at: Date.now(), paths: new Set(listPages().map((p) => p.path)) };
    const pages = pageSet.paths;
    const site = sitePaths();
    const candidates = [path, path.endsWith('/') ? path : `${path}/`];
    if (candidates.some((p) => pages.has(p) || site?.has(p))) return true;
    if (/\.[a-z0-9]{2,5}$/i.test(path)) {
      if (existsSync(abs(`public${path}`))) return true;
      if (site && existsSync(join(webHome, 'current', 'site', path))) return true;
    }
    return site ? false : null;
  }

  /** Why a new page path cannot be used, or null. */
  function pathProblem(path) {
    if (!PAGE_PATH_RE.test(path)) return 'Adres küçük harf, rakam ve - içermeli, / ile başlayıp / ile bitmeli (ör. /rehber/yeni-konu/).';
    if (listPages().some((p) => p.path === path)) return 'Bu adreste zaten bir sayfa var.';
    try {
      const rows = JSON.parse(readFileSync(abs(REDIRECTS_FILE), 'utf8'));
      if (rows.some((r) => r.from === path && r.to !== path)) return 'Bu adres bir yönlendirmenin kaynağı (src/data/redirects.json).';
    } catch {
      /* no redirects file */
    }
    if (sitePaths()?.has(path)) return 'Bu adres canlı sitede başka bir sayfa olarak var.';
    return null;
  }

  /** `git log` of one file (newest first), or null when git cannot be run here. */
  function history(file, limit = 30) {
    const r = spawnSync('git', ['log', `-n${limit}`, '--format=%H%x1f%an%x1f%ae%x1f%aI%x1f%s', '--', file], { cwd: repoDir, encoding: 'utf8' });
    if (r.error || r.status !== 0) return null;
    return r.stdout
      .split('\n')
      .filter(Boolean)
      .map((l) => {
        const [commit, author, email, at, subject] = l.split('\x1f');
        return { commit, author, email, at, subject };
      });
  }

  const readFaqText = (file) => readFileSync(abs(file), 'utf8');
  const faqExists = (ref) => existsSync(abs(`${FAQ_DIR}/${ref}.json`));
  /** Pages (other than `exceptPath`) whose sections.faqs list `ref`. */
  const faqUsers = (ref, exceptPath = null) => listPages().filter((p) => p.path !== exceptPath && (p.faqRefs ?? []).includes(ref)).map((p) => p.path);

  return { enabled, repoDir, webHome, listPages, pageByPath, readPage, readFaqText, faqExists, faqUsers, facts, limits, pathExists, pathProblem, history, liveRelease };
}

const stores = new Map();
/** One store per (repo, web home) for the life of the process. */
export function contentStore(config, now) {
  const key = `${config.content.repoDir}|${config.content.webHome}`;
  if (!stores.has(key)) stores.set(key, createContentStore({ repoDir: config.content.repoDir, webHome: config.content.webHome, now }));
  return stores.get(key);
}

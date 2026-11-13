// Reads what the insights need from the source tree: page front matter (full YAML), FAQ files, stories and the
// keyword targets. No build, no network.
import { existsSync, readFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import YAML from 'yaml';
import { walkFiles } from '../lib/common.mjs';

/** Pages that never reach the public site (same rule as scripts/watch/manifest.mjs). */
export const HIDDEN_PATH = /^\/(?:fixture|dev)\//;

const rel = (root, abs) => relative(root, abs).split(sep).join('/');

const readJson = (file) => {
  try {
    return JSON.parse(readFileSync(file, 'utf8'));
  } catch {
    return null;
  }
};

/** Front matter of a Markdown page as an object (null when there is none or it does not parse). */
export function frontmatterOf(text) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/.exec(text);
  if (!m) return null;
  try {
    return YAML.parse(m[1]) ?? null;
  } catch {
    return null;
  }
}

const isoDay = (v) => {
  if (v instanceof Date && !Number.isNaN(v.getTime())) return v.toISOString().slice(0, 10);
  const s = String(v ?? '');
  return /^\d{4}-\d{2}-\d{2}/.test(s) ? s.slice(0, 10) : null;
};

/**
 * Every page under src/content/pages: `{ file, path, template, line, country, title, dataGaps, faqs, videos,
 * stories, reviewBy, ogImage, priority, hidden }`. `hidden`: a fixture or dev page, never on the public site.
 */
export function readPages(root) {
  const dir = join(root, 'src/content/pages');
  const out = [];
  for (const abs of walkFiles(dir).filter((f) => f.endsWith('.md'))) {
    const file = rel(root, abs);
    const fm = frontmatterOf(readFileSync(abs, 'utf8'));
    if (!fm || typeof fm.path !== 'string') continue;
    const s = fm.sections && typeof fm.sections === 'object' ? fm.sections : {};
    out.push({
      file,
      path: fm.path,
      template: fm.template ?? null,
      line: fm.line ?? null,
      country: fm.country ?? null,
      title: fm.title ?? '',
      priority: fm.priority ?? null,
      dataGaps: Array.isArray(fm.dataGaps) ? fm.dataGaps.map(String) : [],
      faqs: Array.isArray(s.faqs) ? s.faqs.map(String) : [],
      videos: Array.isArray(s.videos) ? s.videos.map(String) : null,
      stories: Array.isArray(s.stories) ? s.stories.map(String) : [],
      reviewBy: isoDay(fm.reviewBy),
      ogImage: fm.ogImage ? String(fm.ogImage) : null,
      hidden: HIDDEN_PATH.test(fm.path) || file.includes('/_fixtures/'),
    });
  }
  return out.sort((a, b) => a.path.localeCompare(b.path));
}

/** FAQ files: `{ id, file, q, reviewed, scope }`; `id` is the collection id (path under faqs/ without .json). */
export function readFaqs(root) {
  const dir = join(root, 'src/content/faqs');
  return walkFiles(dir)
    .filter((f) => f.endsWith('.json'))
    .map((abs) => {
      const data = readJson(abs) ?? {};
      const file = rel(root, abs);
      return {
        id: file.slice('src/content/faqs/'.length, -'.json'.length),
        file,
        q: String(data.q ?? ''),
        reviewed: data.reviewed === true,
        scope: Array.isArray(data.scope) ? data.scope : [],
      };
    });
}

/** Stories: `{ id, file, label, isSample, consentWritten, homeOrder }`. */
export function readStories(root) {
  const dir = join(root, 'src/content/stories');
  return walkFiles(dir)
    .filter((f) => f.endsWith('.json'))
    .map((abs) => {
      const data = readJson(abs) ?? {};
      const file = rel(root, abs);
      return {
        id: file.slice('src/content/stories/'.length, -'.json'.length),
        file,
        label: [data.railLabel, data.railSub].filter(Boolean).join(', ') || data.key || '',
        isSample: data.isSample === true,
        consentWritten: data.consent?.written === true,
        homeOrder: data.homeOrder ?? null,
      };
    });
}

/** Keyword targets `{ "/path/": { primary, secondary[], year } }` (invalid rows skipped; the gate reports them). */
export function readKeywordTargets(root) {
  const file = join(root, 'src/data/seo/keyword-targets.json');
  const data = existsSync(file) ? readJson(file) : null;
  const out = {};
  for (const [path, t] of Object.entries(data?.pages ?? {})) {
    if (!t || typeof t.primary !== 'string' || !t.primary.trim()) continue;
    out[path] = { primary: t.primary, volume: Number(t.volume ?? 0), secondary: Array.isArray(t.secondary) ? t.secondary.filter((x) => typeof x === 'string' && x.trim()) : [], year: t.year === true };
  }
  return out;
}

/** Turkish names for the Video section: `{ countryNames: { id: nameTr }, lineNames: { id: title } }`. */
export function readNames(root) {
  const rows = (file) => {
    const data = readJson(join(root, file));
    return Array.isArray(data) ? data : [];
  };
  return {
    countryNames: Object.fromEntries(rows('src/data/countries.json').map((c) => [c.id, c.nameTr])),
    lineNames: Object.fromEntries(rows('src/data/lines.json').map((l) => [l.id, l.title])),
  };
}

/** HEAD commit without the git binary; handles a worktree `.git` file. Null when unknown. */
export function gitHead(root) {
  try {
    let gitDir = join(root, '.git');
    if (!existsSync(gitDir)) return null;
    const asFile = readFileSync(gitDir, 'utf8');
    if (asFile.startsWith('gitdir:')) gitDir = asFile.slice(7).trim();
    return headIn(gitDir);
  } catch {
    try {
      return headIn(join(root, '.git'));
    } catch {
      return null;
    }
  }
}

function headIn(gitDir) {
  const head = readFileSync(join(gitDir, 'HEAD'), 'utf8').trim();
  if (!head.startsWith('ref: ')) return head;
  const ref = head.slice(5);
  if (existsSync(join(gitDir, ref))) return readFileSync(join(gitDir, ref), 'utf8').trim();
  const common = existsSync(join(gitDir, 'commondir')) ? join(gitDir, readFileSync(join(gitDir, 'commondir'), 'utf8').trim()) : gitDir;
  if (existsSync(join(common, ref))) return readFileSync(join(common, ref), 'utf8').trim();
  const packed = readFileSync(join(common, 'packed-refs'), 'utf8');
  return packed.split('\n').find((l) => l.endsWith(` ${ref}`))?.split(' ')[0] ?? null;
}

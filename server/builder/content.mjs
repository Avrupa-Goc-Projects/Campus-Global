// Content file helpers shared by the panel (reads and prepares edits) and the builder (applies them). Pure text work on
// src/content/pages/**/*.md: the frontmatter is edited line by line so comments, flow lists and the order of keys
// stay as the writers left them; only the touched keys are rewritten (as JSON-style double-quoted YAML strings).
// Plain JavaScript (the builder runs it unbundled).
import { createHash } from 'node:crypto';

export const CONTENT_DIR = 'src/content/pages';
export const FAQ_DIR = 'src/content/faqs';
export const FACTS_DIR = 'src/content/facts';
export const REGISTER_FILE = 'src/data/register.json';
export const TARGETS_FILE = 'src/data/seo/keyword-targets.json';
export const REDIRECTS_FILE = 'src/data/redirects.json';
export const CONFIG_FILE = 'src/content.config.ts';
/** The dataGaps flag of a page the panel created: production skips the page until an editor removes it. */
export const DRAFT_GAP = 'panel-draft';
export const EM_DASH = String.fromCharCode(0x2014);
export const PAGE_PATH_RE = /^\/([a-z0-9-]+\/)+$/;

/** Git blob id of a text (what `git hash-object` prints), so the app needs no git binary for conflict checks. */
export function blobHash(text) {
  const buf = Buffer.from(String(text), 'utf8');
  return createHash('sha1').update(`blob ${buf.length}\0`).update(buf).digest('hex');
}

/** `{ fm, body }` of a page file, or null without frontmatter. `join(fm, body)` gives the file back unchanged. */
export function splitDoc(text) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---(\r?\n|$)/.exec(text);
  if (!m) return null;
  return { fm: m[1], body: text.slice(m[0].length), eol: m[2] || '\n' };
}

export const joinDoc = (fm, body, eol = '\n') => `---\n${fm}\n---${eol}${body}`;

const KEY_LINE = /^([A-Za-z_][\w-]*):(.*)$/;

/** Top-level keys of a frontmatter block: `[{ key, start, end }]` (line indexes, end exclusive). */
export function topLevelBlocks(lines) {
  const out = [];
  for (let i = 0; i < lines.length; i++) {
    const m = KEY_LINE.exec(lines[i]);
    if (!m) continue;
    let end = i + 1;
    // A block goes on while lines are indented, a block-list item at column 0, or blank lines before more of them.
    while (end < lines.length) {
      const l = lines[end];
      if (/^[ \t]/.test(l) || /^-( |$)/.test(l)) {
        end++;
        continue;
      }
      if (l.trim() === '') {
        let j = end;
        while (j < lines.length && lines[j].trim() === '') j++;
        if (j < lines.length && (/^[ \t]/.test(lines[j]) || /^-( |$)/.test(lines[j]))) {
          end = j;
          continue;
        }
      }
      break;
    }
    out.push({ key: m[1], start: i, end });
    i = end - 1;
  }
  return out;
}

/** A YAML double-quoted scalar (JSON string escapes are valid YAML). */
export const yamlString = (v) => JSON.stringify(String(v));

/**
 * Sets (or with `value` null/undefined removes) a top-level key. `lines`: the new block lines (default `key: "<value>"`).
 * A missing key is inserted after the first existing key of `after`, else at the end of the frontmatter.
 */
export function setTopLevel(fm, key, value, { after = [], lines: blockLines } = {}) {
  const lines = fm.split('\n');
  const blocks = topLevelBlocks(lines);
  const found = blocks.find((b) => b.key === key);
  const remove = value === null || value === undefined;
  const repl = remove ? [] : (blockLines ?? [`${key}: ${yamlString(value)}`]);
  if (found) {
    lines.splice(found.start, found.end - found.start, ...repl);
    return lines.join('\n');
  }
  if (remove) return fm;
  const anchor = after.map((k) => blocks.find((b) => b.key === k)).find(Boolean);
  const at = anchor ? anchor.end : lines.length;
  lines.splice(at, 0, ...repl);
  return lines.join('\n');
}

/** Sets a flow list of strings (`key: ["a", "b"]`), or removes the key when the list is empty and `keepEmpty` is off. */
export function setList(fm, key, list, { after = [], keepEmpty = false } = {}) {
  if (!list.length && !keepEmpty) return setTopLevel(fm, key, null);
  return setTopLevel(fm, key, true, { after, lines: [`${key}: [${list.map(yamlString).join(', ')}]`] });
}

/** `sections.faqs` as a block list (the form the pages use); the key goes when the list is empty. */
export function setSectionFaqs(fm, refs) {
  const lines = fm.split('\n');
  const blocks = topLevelBlocks(lines);
  const sections = blocks.find((b) => b.key === 'sections');
  if (!sections) {
    if (!refs.length) return fm;
    return setTopLevel(fm, 'sections', true, { lines: ['sections:', '  faqs:', ...refs.map((r) => `    - ${r}`)] });
  }
  const inner = lines.slice(sections.start + 1, sections.end);
  const indent = /^([ \t]+)\S/.exec(inner.find((l) => /^[ \t]+\S/.test(l)) ?? '')?.[1] ?? '  ';
  const subKey = new RegExp(`^${indent}([A-Za-z_][\\w-]*):(.*)$`);
  let fStart = -1;
  let fEnd = -1;
  for (let i = 0; i < inner.length; i++) {
    const m = subKey.exec(inner[i]);
    if (m && m[1] === 'faqs') {
      fStart = i;
      fEnd = i + 1;
      while (fEnd < inner.length && (inner[fEnd].trim() === '' || inner[fEnd].startsWith(`${indent} `) || inner[fEnd].startsWith(`${indent}\t`) || new RegExp(`^${indent}-( |$)`).test(inner[fEnd]))) fEnd++;
      while (fEnd > fStart + 1 && inner[fEnd - 1].trim() === '') fEnd--;
      break;
    }
  }
  const block = refs.length ? [`${indent}faqs:`, ...refs.map((r) => `${indent}${indent}- ${r}`)] : [];
  if (fStart === -1) inner.push(...block);
  else inner.splice(fStart, fEnd - fStart, ...block);
  const header = inner.some((l) => l.trim() !== '') ? lines[sections.start] : null;
  lines.splice(sections.start, sections.end - sections.start, ...(header === null ? [] : [header, ...inner]));
  return lines.join('\n');
}

/** Leading `#` comment lines of the frontmatter (the page's provenance note). */
export function leadingComments(fm) {
  const lines = fm.split('\n');
  let i = 0;
  while (i < lines.length && lines[i].startsWith('#')) i++;
  return { comments: lines.slice(0, i), rest: lines.slice(i).join('\n') };
}

// ---- schema limits ----------------------------------------------------------------------------------------------

export const DEFAULT_LIMITS = {
  title: { min: 1, max: 60 },
  description: { min: 70, max: 155 },
  cardTitle: { min: 0, max: 40 },
  cardText: { min: 0, max: 80 },
  h1: { min: 10, max: 90 },
  lead: { min: 1, max: 220 },
};

/** Length limits of the editable fields, read from the `pages` schema in src/content.config.ts. */
export function limitsFromConfig(source) {
  const out = structuredClone(DEFAULT_LIMITS);
  const pagesBlock = /const pages = defineCollection\(([\s\S]*?)\n\}\);/.exec(String(source ?? ''))?.[1] ?? '';
  for (const key of Object.keys(out)) {
    const m = new RegExp(`\\n\\s*${key}: z\\.string\\(\\)((?:\\.(?:min|max)\\(\\d+\\))*)(\\.optional\\(\\))?`).exec(pagesBlock);
    if (!m) continue;
    const min = /\.min\((\d+)\)/.exec(m[1]);
    const max = /\.max\((\d+)\)/.exec(m[1]);
    out[key] = { min: min ? Number(min[1]) : m[2] ? 0 : out[key].min, max: max ? Number(max[1]) : null, optional: Boolean(m[2]), source: 'content.config.ts' };
  }
  return out;
}

// ---- validation -------------------------------------------------------------------------------------------------

const SLUG = '[a-z0-9]+(?:-[a-z0-9]+)*';
// Same token grammar as src/lib/facts-data.mjs (INLINE_TOKEN, BLOCK_TOKEN, TOKEN_MARKER).
const INLINE_TOKEN = new RegExp(`\\{\\{fact:(${SLUG})\\.(${SLUG})\\}\\}`, 'g');
const BLOCK_TOKEN = new RegExp(`^\\[\\[facts:(${SLUG})\\]\\]$`);
const TOKEN_MARKER = /\{\{\s*facts?\s*:|\[\[\s*facts?\s*:/gi;

/** Fact tokens of a Markdown body (fenced code ignored): `{ inline: [{topic,key,line}], blocks, malformed }`. */
export function scanFactTokens(body) {
  const inline = [];
  const blocks = [];
  const malformed = [];
  let fence = null;
  String(body).split(/\r?\n/).forEach((raw, i) => {
    const n = i + 1;
    if (fence) {
      if (new RegExp(`^ {0,3}${fence}{3,}[ \\t]*$`).test(raw)) fence = null;
      return;
    }
    const open = /^ {0,3}(`{3,}|~{3,})/.exec(raw);
    if (open) {
      fence = open[1][0] === '`' ? '`' : '~';
      return;
    }
    const line = raw.replace(/(`+)(.+?)\1/g, (m) => ' '.repeat(m.length));
    const block = BLOCK_TOKEN.exec(line.trim());
    if (block) {
      blocks.push({ topic: block[1], line: n });
      return;
    }
    for (const m of line.matchAll(INLINE_TOKEN)) inline.push({ topic: m[1], key: m[2], line: n });
    for (const _ of line.replace(INLINE_TOKEN, '').matchAll(TOKEN_MARKER)) malformed.push({ text: raw.trim().slice(0, 100), line: n });
  });
  return { inline, blocks, malformed };
}

/** Site-internal link targets of a Markdown body: `[{ href, path, line }]` (path without #hash and ?query). */
export function internalLinks(body) {
  const out = [];
  String(body).split('\n').forEach((line, i) => {
    for (const m of line.matchAll(/\]\((\/[^)\s]*)(?:\s+"[^"]*")?\)|href="(\/[^"]*)"/g)) {
      const href = m[1] ?? m[2];
      if (href.startsWith('//')) continue;
      out.push({ href, path: href.replace(/[?#].*$/, '') || '/', line: i + 1 });
    }
  });
  return out;
}

/**
 * Cheap checks before a job is queued (the builder's full gate run is the final word).
 * `page`: { fields: {title, description, h1, lead, cardTitle, cardText}, body, faqs: [{ ref, q, a }] }
 * `facts`: Map<topic, Set<key>>; `pathExists(path)`: boolean | null (null: unknown, the link is only a warning).
 * Returns `{ errors: [{ field, message }], warnings: [...] }` (messages in Turkish, for the editor).
 */
export function validatePage(page, { limits = DEFAULT_LIMITS, facts = new Map(), pathExists = () => null } = {}) {
  const errors = [];
  const warnings = [];
  const f = page.fields ?? {};
  for (const [key, lim] of Object.entries(limits)) {
    if (!(key in f)) continue;
    const v = String(f[key] ?? '');
    const len = [...v].length;
    if (len === 0 && lim.optional) continue;
    if (len === 0 && (lim.min ?? 0) > 0) errors.push({ field: key, message: `${key} boş olamaz` });
    else if (lim.min && len < lim.min) errors.push({ field: key, message: `${key} en az ${lim.min} karakter olmalı (şu an ${len})` });
    if (lim.max && len > lim.max) errors.push({ field: key, message: `${key} en fazla ${lim.max} karakter olabilir (şu an ${len})` });
    if (/[\r\n]/.test(v)) errors.push({ field: key, message: `${key} tek satır olmalı` });
  }
  const texts = [...Object.entries(f).map(([k, v]) => [k, String(v ?? '')]), ['body', String(page.body ?? '')]];
  for (const [i, faq] of (page.faqs ?? []).entries()) {
    texts.push([`faqs.${i}.q`, String(faq.q ?? '')], [`faqs.${i}.a`, String(faq.a ?? '')]);
    if (!String(faq.q ?? '').trim()) errors.push({ field: `faqs.${i}.q`, message: `${i + 1}. sorunun metni boş` });
    if (!String(faq.a ?? '').trim()) errors.push({ field: `faqs.${i}.a`, message: `${i + 1}. sorunun cevabı boş` });
  }
  for (const [field, text] of texts) {
    if (text.includes(EM_DASH)) errors.push({ field, message: `${field}: uzun tire (${EM_DASH}) kullanılmaz; virgül, iki nokta ya da kısa çizgi (-) yaz` });
  }
  const body = String(page.body ?? '');
  if (!body.trim()) errors.push({ field: 'body', message: 'Metin boş olamaz' });
  const tokens = scanFactTokens(body);
  for (const t of tokens.inline) {
    if (!facts.has(t.topic)) errors.push({ field: 'body', message: `${t.line}. satır: {{fact:${t.topic}.${t.key}}} için src/content/facts/${t.topic}.json yok` });
    else if (!facts.get(t.topic).has(t.key)) errors.push({ field: 'body', message: `${t.line}. satır: ${t.topic}.json içinde "${t.key}" anahtarı yok` });
  }
  for (const t of tokens.blocks) if (!facts.has(t.topic)) errors.push({ field: 'body', message: `${t.line}. satır: [[facts:${t.topic}]] için src/content/facts/${t.topic}.json yok` });
  for (const t of tokens.malformed) errors.push({ field: 'body', message: `${t.line}. satır: bozuk rakam etiketi ("${t.text}"); doğru yazım {{fact:konu.anahtar}}` });
  for (const l of internalLinks(body)) {
    const ok = pathExists(l.path);
    if (ok === false) errors.push({ field: 'body', message: `${l.line}. satır: ${l.href} sitede yok (iç bağlantı)` });
    else if (ok === null) warnings.push({ field: 'body', message: `${l.line}. satır: ${l.href} doğrulanamadı (yayın klasörü okunamadı)` });
  }
  return { errors, warnings };
}

// ---- edits ------------------------------------------------------------------------------------------------------

const SCALAR_ORDER = {
  title: ['register', 'template', 'path'],
  description: ['title'],
  cardTitle: ['description', 'title'],
  cardText: ['cardTitle', 'description'],
  h1: ['cardText', 'cardTitle', 'description'],
  lead: ['h1'],
};
export const EDITABLE_FIELDS = Object.keys(SCALAR_ORDER);

/**
 * The new text of a page file from the editor's values. `edit`: { fields?: {...}, body?, faqRefs?, dataGaps?,
 * updatedDate? }. Fields left out keep their text; an empty optional field (cardTitle, cardText) is removed.
 */
export function applyPageEdit(text, edit) {
  const doc = splitDoc(text);
  if (!doc) throw new Error('the file has no frontmatter');
  let fm = doc.fm;
  for (const [key, value] of Object.entries(edit.fields ?? {})) {
    if (!EDITABLE_FIELDS.includes(key)) throw new Error(`field ${key} is not editable`);
    const v = String(value ?? '');
    const optional = key === 'cardTitle' || key === 'cardText';
    fm = setTopLevel(fm, key, optional && v.trim() === '' ? null : v, { after: SCALAR_ORDER[key] });
  }
  if (edit.faqRefs) fm = setSectionFaqs(fm, edit.faqRefs);
  if (edit.dataGaps) fm = setList(fm, 'dataGaps', edit.dataGaps, { after: ['sources', 'publishedDate', 'updatedDate'] });
  if (edit.updatedDate) fm = setTopLevel(fm, 'updatedDate', true, { lines: [`updatedDate: ${edit.updatedDate}`], after: ['reviewBy', 'ymyl'] });
  let body = edit.body === undefined ? doc.body : String(edit.body).replace(/\r\n/g, '\n');
  if (edit.body !== undefined && !body.endsWith('\n')) body += '\n';
  return joinDoc(fm, body, doc.eol);
}

/** An FAQ file (src/content/faqs/<ref>.json) with new q/a/reviewed values; key order and format kept. */
export function applyFaqEdit(text, { q, a, reviewed, updated }) {
  const data = JSON.parse(text);
  const changed = data.q !== q || data.a !== a;
  if (q !== undefined) data.q = q;
  if (a !== undefined) data.a = a;
  if (reviewed !== undefined) data.reviewed = Boolean(reviewed);
  if (changed && updated && 'updated' in data) data.updated = updated;
  return `${JSON.stringify(data, null, 2)}\n`;
}

// ---- FAQ files (added and removed from the editor) ---------------------------------------------------------------

/** The `sections.faqs` refs of a page file's text (block list items under `sections:` / `faqs:`), in order. */
export function sectionFaqRefs(text) {
  const doc = splitDoc(String(text ?? ''));
  if (!doc) return [];
  const lines = doc.fm.split('\n');
  const sections = topLevelBlocks(lines).find((b) => b.key === 'sections');
  if (!sections) return [];
  const out = [];
  let inFaqs = false;
  let faqIndent = -1;
  for (const line of lines.slice(sections.start + 1, sections.end)) {
    if (!line.trim()) continue;
    const indent = /^[ \t]*/.exec(line)[0].length;
    const key = /^[ \t]+([A-Za-z_][\w-]*):(.*)$/.exec(line);
    if (key && (faqIndent === -1 || indent <= faqIndent)) {
      inFaqs = key[1] === 'faqs';
      faqIndent = indent;
      if (inFaqs && key[2].trim().startsWith('[')) {
        out.push(...key[2].trim().replace(/^\[|\]$/g, '').split(',').map((s) => s.trim().replace(/^["']|["']$/g, '')).filter(Boolean));
        inFaqs = false;
      }
      continue;
    }
    const item = /^[ \t]*-[ \t]+(.+?)\s*$/.exec(line);
    if (inFaqs && item) out.push(item[1].replace(/^["']|["']$/g, ''));
  }
  return out;
}

const TR_ASCII = { ç: 'c', ğ: 'g', ı: 'i', İ: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' };

/** File slug of a question (Turkish letters folded, at most 60 characters, cut at a dash). */
export function faqSlug(question) {
  const folded = String(question ?? '')
    .replace(/[çğıİöşüâîû]/gi, (c) => TR_ASCII[c] ?? TR_ASCII[c.toLowerCase()] ?? c)
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  if (folded.length <= 60) return folded || 'soru';
  const cut = folded.slice(0, 60);
  return cut.slice(0, cut.lastIndexOf('-') > 20 ? cut.lastIndexOf('-') : 60).replace(/-+$/, '');
}

/** Text of a new FAQ file for one page (same keys and format as the existing files). */
export function newFaqText({ q, a, path, reviewed = false, today }) {
  return `${JSON.stringify({ q: String(q), a: String(a), scope: [path], source: 'new', reviewed: Boolean(reviewed), updated: today ?? null }, null, 2)}\n`;
}

/** An FAQ file without `path` in its scope (key order and format kept), or null when the scope did not list it. */
export function faqWithoutScope(text, path) {
  const data = JSON.parse(text);
  if (!Array.isArray(data.scope) || !data.scope.includes(path)) return null;
  data.scope = data.scope.filter((p) => p !== path);
  return `${JSON.stringify(data, null, 2)}\n`;
}

/** Content file of a new page: next to its template, named after the path (`/rehber/a/b/` -> `rehber/a-b.md`). */
export function newPageFile(templateFile, path) {
  const parts = path.split('/').filter(Boolean);
  const slug = (parts.length > 1 ? parts.slice(1) : parts).join('-');
  const dir = templateFile.split('/').slice(0, -1).join('/');
  return `${dir}/${slug}.md`;
}

/** Highest register id plus one (gaps below it may be reserved by other plans; same rule as the content engine). */
export function nextRegisterId(rows) {
  const max = Math.max(0, ...rows.map((r) => Number(/^R(\d{3,})$/.exec(r.id)?.[1] ?? 0)));
  return `R${String(max + 1).padStart(3, '0')}`;
}

/** The register text with one more row (one row per line, like the file is written). */
export function addRegisterRow(text, row) {
  const rowText = `{${Object.entries(row).map(([k, v]) => `${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(', ')}}`;
  if (!/\n\]\s*$/.test(text)) throw new Error('register.json does not end with "]" on its own line');
  return text.replace(/\n\]\s*$/, `,\n  ${rowText}\n]\n`);
}

/** keyword-targets.json with a row for `path` (pages sorted by path, as the content engine writes it). */
export function addKeywordTarget(text, path, { primary, volume = 0, secondary = [], year = false }) {
  const targets = JSON.parse(text);
  targets.pages = targets.pages ?? {};
  targets.pages[path] = { primary, volume, secondary, year };
  targets.pages = Object.fromEntries(Object.entries(targets.pages).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)));
  return `${JSON.stringify(targets, null, 2)}\n`;
}

/**
 * A new page cloned from a template page. `opts`: { path, title, description, h1, headTerm, registerId, today,
 * templatePath, author, keepBody, breadcrumbLabel }. The clone drops what belongs to the template only (FAQ refs,
 * supporting terms, legacy paths, merged anchors, card copy) and starts as a draft (dataGaps ["panel-draft"]).
 */
export function clonePage(templateText, opts) {
  const doc = splitDoc(templateText);
  if (!doc) throw new Error('the template has no frontmatter');
  const { rest } = leadingComments(doc.fm);
  let fm = rest;
  const note = `# ${opts.registerId} ${opts.path} (panel draft by ${String(opts.author ?? 'panel').replace(/\n/g, ' ')}, ${opts.today}; cloned from ${opts.templatePath}).`;
  fm = setTopLevel(fm, 'path', true, { lines: [`path: ${opts.path}`] });
  fm = setTopLevel(fm, 'register', true, { lines: [`register: ${opts.registerId}`], after: ['template', 'path'] });
  fm = setTopLevel(fm, 'title', opts.title, { after: SCALAR_ORDER.title });
  fm = setTopLevel(fm, 'description', opts.description, { after: SCALAR_ORDER.description });
  fm = setTopLevel(fm, 'cardTitle', null);
  fm = setTopLevel(fm, 'cardText', null);
  fm = setTopLevel(fm, 'h1', opts.h1, { after: SCALAR_ORDER.h1 });
  fm = setTopLevel(fm, 'headTerm', opts.headTerm ? opts.headTerm : null, { after: ['phase', 'priority'] });
  for (const key of ['supportingTerms', 'legacyPaths', 'mergedFrom', 'publishedDate']) fm = setTopLevel(fm, key, null);
  fm = setTopLevel(fm, 'updatedDate', true, { lines: [`updatedDate: ${opts.today}`] });
  fm = setTopLevel(fm, 'publishedDate', true, { lines: [`publishedDate: ${opts.today}`], after: ['updatedDate'] });
  const lines = fm.split('\n');
  const crumbs = topLevelBlocks(lines).find((b) => b.key === 'breadcrumb');
  if (crumbs) {
    const items = lines.slice(crumbs.start + 1, crumbs.end).filter((l) => /^\s*-\s*\[/.test(l));
    const label = opts.breadcrumbLabel || String(opts.title).replace(/\s*\|\s*Campus Global\s*$/, '');
    const indent = /^(\s*)-/.exec(items[0] ?? '  -')?.[1] ?? '  ';
    const kept = items.slice(0, -1);
    fm = setTopLevel(fm, 'breadcrumb', true, { lines: ['breadcrumb:', ...kept, `${indent}- [${yamlString(label)}, ${yamlString(opts.path)}]`] });
  }
  fm = setSectionFaqs(fm, []);
  fm = setList(fm, 'dataGaps', [DRAFT_GAP], { after: ['sources', 'publishedDate', 'updatedDate'] });
  const body = opts.keepBody === false ? `${String(opts.h1)} hakkında taslak. Bu metni panelden yaz, sonra "Yayına al" de.\n` : doc.body;
  return joinDoc(`${note}\n${fm}`, body, doc.eol);
}

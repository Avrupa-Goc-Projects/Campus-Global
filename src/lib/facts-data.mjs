// Fresh-data facts (seo-engine plan 2): one small JSON file per topic in src/content/facts/<topic>.json holds
// the figures that change (fees, amounts, dates) with their source, a verbatim quote and the day a person
// opened the source. Pages read them through tokens (src/lib/remark-facts.mjs); scripts/check-facts.mjs and
// scripts/facts-due.mjs read the same files through this module.
//
// Plain Node ESM with one dependency (`astro/zod`, which resolves in plain Node and in the content layer), so
// the Satteri plugin, the gate, the due list and content.config.ts share a single schema.
//
//   { "topic": "<file name without .json>", "title": "...", "changedAt": "YYYY-MM-DD",
//     "items": [ { "key", "label", "value", "amount"?, "unit"?, "validFrom"?, "validUntil"?,
//                  "sourceName", "sourceUrl", "quote", "checked", "stale"?: [ ... ] } ] }
//
//   value       the string printed to the visitor, in Turkish number format ("11.904 euro")
//   amount      the same figure as a number (11904); when given, the verbatim quote must contain its digits
//   unit        free text for tools ("EUR/year")
//   validFrom   what the source says about when the figure applies, in Turkish, close to the source's own
//               wording ("1.7.2024 tarihinden itibaren"); absent when the source does not say. Printed.
//   validUntil  ISO date after which the figure is known to be replaced; read by `facts:due`, printed.
//   quote       the source sentence, verbatim, in the source language
//   checked     ISO date a person opened sourceUrl and compared the value with the quote
//   stale       former values that must no longer appear anywhere in the content (check-facts FAIL)
//   changedAt   the day a value in this file was last changed in the data (the first entry counts); a page that
//               uses the topic must have an `updatedDate` on or after it
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { basename, join } from 'node:path';
import { z } from 'astro/zod';

export const FACTS_DIR = 'src/content/facts';

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

/** True for a real calendar day written YYYY-MM-DD. */
export function isIsoDate(s) {
  const m = ISO_DATE.exec(String(s));
  if (!m) return false;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return d.getUTCFullYear() === +m[1] && d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3];
}

const isoDate = z.string().refine(isIsoDate, 'must be a real date written YYYY-MM-DD');
const text = (min = 1) => z.string().refine((s) => s.trim().length >= min && s === s.trim(), `must be at least ${min} character(s), without spaces at the ends`);

export const factItemSchema = z.strictObject({
  key: z.string().regex(SLUG, 'must be lower-case letters, digits and hyphens (monthly-student)'),
  label: text(2),
  value: text(1),
  amount: z.number().optional(),
  unit: text(1).optional(),
  validFrom: text(2).optional(),
  validUntil: isoDate.optional(),
  sourceName: text(3),
  sourceUrl: z.url().refine((u) => u.startsWith('https://'), 'must be an https URL'),
  quote: text(12),
  checked: isoDate,
  stale: z.array(text(1)).optional(),
});

export const factsFileSchema = z
  .strictObject({
    topic: z.string().regex(SLUG, 'must be lower-case letters, digits and hyphens (almanya-finansman-kaniti)'),
    title: text(3),
    changedAt: isoDate,
    items: z.array(factItemSchema).min(1),
  })
  .superRefine((d, ctx) => {
    const seen = new Set();
    d.items.forEach((it, i) => {
      if (seen.has(it.key)) ctx.addIssue({ code: 'custom', path: ['items', i, 'key'], message: `duplicate key "${it.key}"` });
      seen.add(it.key);
      if (it.amount !== undefined) {
        const want = String(it.amount).replace(/\D/g, '');
        if (!it.quote.replace(/\D/g, '').includes(want)) {
          ctx.addIssue({ code: 'custom', path: ['items', i, 'quote'], message: `quote does not contain the amount ${it.amount}` });
        }
      }
      if (it.amount !== undefined && !valueNumbers(it.value).some((n) => Math.abs(n - it.amount) < 1e-9)) {
        ctx.addIssue({ code: 'custom', path: ['items', i, 'value'], message: `value "${it.value}" does not hold the amount ${it.amount}` });
      }
      for (const s of it.stale ?? []) {
        if (s === it.value) ctx.addIssue({ code: 'custom', path: ['items', i, 'stale'], message: `stale "${s}" is the current value` });
      }
    });
  });

/** The numbers in a printed value, read in Turkish format ("11.904" thousands dot, "13,90" decimal comma): [11904] / [13.9]. */
export function valueNumbers(value) {
  return (value.match(/\d{1,3}(?:\.\d{3})+(?:,\d+)?|\d+(?:,\d+)?/g) ?? []).map((n) => Number(n.replace(/\./g, '').replace(',', '.')));
}

const issueLine = (issue) => `${issue.path.length ? `${issue.path.join('.')}: ` : ''}${issue.message}`;

/** Parses the text of one facts file. `fileName` (for example "demo.json") must be `<topic>.json`. Returns `{ data, errors }`. */
export function parseFactsFile(raw, fileName) {
  let json;
  try {
    json = JSON.parse(raw);
  } catch (e) {
    return { data: null, errors: [`invalid JSON: ${e.message}`] };
  }
  const r = factsFileSchema.safeParse(json);
  if (!r.success) return { data: null, errors: r.error.issues.map(issueLine) };
  const errors = [];
  const stem = basename(fileName, '.json');
  if (r.data.topic !== stem) errors.push(`topic "${r.data.topic}" must equal the file name "${stem}"`);
  return { data: r.data, errors };
}

/**
 * Reads every `*.json` in a facts folder. Returns `{ topics: Map<topic, data>, errors: ["file.json: reason"] }`.
 * A missing folder is an empty set. Cross-file rule: a `stale` literal may not be the current value of any fact.
 */
export function loadFacts(dir = FACTS_DIR) {
  const topics = new Map();
  const errors = [];
  if (!existsSync(dir)) return { topics, errors };
  for (const name of readdirSync(dir).filter((n) => n.endsWith('.json')).sort()) {
    const { data, errors: errs } = parseFactsFile(readFileSync(join(dir, name), 'utf8'), name);
    errs.forEach((e) => errors.push(`${name}: ${e}`));
    if (data) topics.set(data.topic, data);
  }
  const current = new Map();
  for (const t of topics.values()) for (const it of t.items) if (!current.has(it.value)) current.set(it.value, `${t.topic}.${it.key}`);
  for (const t of topics.values()) {
    for (const it of t.items) {
      for (const s of it.stale ?? []) {
        if (s !== it.value && current.has(s)) errors.push(`${t.topic}.json: stale "${s}" of ${it.key} is the current value of ${current.get(s)}`);
      }
    }
  }
  return { topics, errors };
}

// ---- tokens in Markdown bodies -------------------------------------------------------------------------------------

const SLUG_SOURCE = '[a-z0-9]+(?:-[a-z0-9]+)*';
/** `{{fact:<topic>.<key>}}` (global; group 1 = topic, group 2 = key). */
export const INLINE_TOKEN = new RegExp(`\\{\\{fact:(${SLUG_SOURCE})\\.(${SLUG_SOURCE})\\}\\}`, 'g');
/** A paragraph that is exactly `[[facts:<topic>]]` (group 1 = topic). */
export const BLOCK_TOKEN = new RegExp(`^\\[\\[facts:(${SLUG_SOURCE})\\]\\]$`);
/** Anything that looks like the start of a token, well formed or not. */
export const TOKEN_MARKER = /\{\{\s*facts?\s*:|\[\[\s*facts?\s*:/gi;

/**
 * The body with fenced code and single-line inline code blanked out, line count unchanged, so a token that
 * documents the syntax in code is not counted. Fences follow the CommonMark rule used by remark-inline-video.mjs.
 */
export function stripCode(body) {
  const out = [];
  let fence = null;
  for (const line of body.split(/\r?\n/)) {
    if (fence) {
      const close = /^ {0,3}(`{3,}|~{3,})[ \t]*$/.exec(line);
      if (close && close[1][0] === fence.char && close[1].length >= fence.length) fence = null;
      out.push('');
      continue;
    }
    const open = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(line);
    if (open && !(open[1][0] === '`' && open[2].includes('`'))) {
      fence = { char: open[1][0], length: open[1].length };
      out.push('');
      continue;
    }
    out.push(line.replace(/(`+)(.+?)\1/g, (m) => ' '.repeat(m.length)));
  }
  return out.join('\n');
}

/** Tokens of a Markdown body (outside code): `{ inline: [{topic,key,line}], blocks: [{topic,line}], malformed: [{text,line}] }`. */
export function scanTokens(body) {
  const inline = [];
  const blocks = [];
  const malformed = [];
  stripCode(body).split('\n').forEach((line, i) => {
    const n = i + 1;
    const block = BLOCK_TOKEN.exec(line.trim());
    if (block) {
      blocks.push({ topic: block[1], line: n });
      return;
    }
    for (const m of line.matchAll(INLINE_TOKEN)) inline.push({ topic: m[1], key: m[2], line: n });
    const rest = line.replace(INLINE_TOKEN, '');
    for (const _ of rest.matchAll(TOKEN_MARKER)) malformed.push({ text: line.trim().slice(0, 100), line: n });
  });
  return { inline, blocks, malformed };
}

// ---- printing ------------------------------------------------------------------------------------------------------

const MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];

/** "2026-11-03" -> "3 Kasım 2026" (same output as src/lib/format.ts formatDate, without needing ICU). */
export function trDate(iso) {
  const m = ISO_DATE.exec(iso);
  return `${+m[3]} ${MONTHS[+m[2] - 1]} ${m[1]}`;
}

/** Table rows of the block token: `[label, value, validity text, { name, url }, checked date]`. */
export function factsTableRows(topic) {
  return topic.items.map((it) => {
    const validity = [it.validFrom, it.validUntil ? `${trDate(it.validUntil)} tarihine kadar` : null].filter(Boolean).join('; ');
    return [it.label, it.value, validity || 'Kaynakta belirtilmemiş', { name: it.sourceName, url: it.sourceUrl }, trDate(it.checked)];
  });
}

// ---- hand-typed copies (check-facts) ------------------------------------------------------------------------------

// Spellings of a currency as people type it next to a figure. `words` follow the number ("11.904 euro"; may hold
// several words), `symbols` stand before or after it, `codes` before it ("EUR 11.904").
const CURRENCIES = [
  { words: ['euro', 'eur', 'avro'], symbols: ['€'], codes: ['eur'] },
  { words: ['dolar', 'usd', 'abd doları', 'abd dolar'], symbols: ['$'], codes: ['usd'] },
  { words: ['kanada doları', 'kanada dolar', 'cad'], symbols: ['CA$'], codes: ['cad'] },
  { words: ['sterlin', 'gbp'], symbols: ['£'], codes: ['gbp'] },
  { words: ['tl', 'lira'], symbols: ['₺'], codes: ['try'] },
];

/** "11.208" -> ["11.208", "11208", "11.208,00", "11208,00", "11.208,-", "11208,-"]; "2.806,50" -> ["2.806,50", "2806,50"]; else [number]. */
function numberSpellings(num) {
  const m = /^(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d+))?$/.exec(num);
  if (!m) return [num];
  const plain = m[1].replace(/\./g, '');
  const grouped = plain.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const ints = [...new Set([m[1], grouped, plain])];
  const out = [];
  for (const int of ints) {
    if (m[2] === undefined) out.push(int, `${int},00`, `${int},-`);
    else out.push(`${int},${m[2]}`);
  }
  if (m[2] !== undefined) out.push(`${plain}.${m[2]}`); // "12.21" for "12,21"
  return out;
}

/**
 * The strings a person would type for a fact's value: the value itself plus the other spellings of its currency
 * (code words, symbols before or after the number with or without a space, the code before the number) and of its
 * number (without the thousands dot, with a trailing ",00" or ",-"). Both "11.904 euro" and "£12,21" are understood.
 */
export function literalForms(item) {
  const known = formsCache.get(item.value);
  if (known) return known.slice();
  const forms = [item.value];
  const first = /^(\d[\d.,]*)\s+(.+)$/.exec(item.value);
  const symbolFirst = /^(CA\$|[€$£₺])\s?(\d[\d.,]*)$/.exec(item.value);
  let num = null;
  let cur = null;
  if (first) {
    num = first[1];
    cur = CURRENCIES.find((c) => c.words.includes(first[2].toLocaleLowerCase('tr')));
  } else if (symbolFirst) {
    num = symbolFirst[2];
    cur = CURRENCIES.find((c) => c.symbols.includes(symbolFirst[1]));
  }
  if (num && cur) {
    // The original spelling of the number comes first for each family, so the historical order of forms is kept.
    for (const w of cur.words) forms.push(`${num} ${w}`);
    forms.push(`${num} ${cur.symbols[0]}`, `${num}${cur.symbols[0]}`, `${cur.symbols[0]}${num}`);
    for (const n of numberSpellings(num)) {
      for (const w of cur.words) forms.push(`${n} ${w}`);
      for (const sym of cur.symbols) forms.push(`${n} ${sym}`, `${n}${sym}`, `${sym}${n}`, `${sym} ${n}`);
      for (const code of cur.codes) forms.push(`${code} ${n}`);
    }
  }
  const seen = new Set();
  const unique = forms.filter((f) => !seen.has(f.toLocaleLowerCase('tr')) && seen.add(f.toLocaleLowerCase('tr')));
  formsCache.set(item.value, unique);
  return unique.slice();
}

const formsCache = new Map(); // the gate asks for the forms of every value once per file

const escapeRegExp = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// One compiled regex per literal for the whole run (the gate asks for the same forms in every file).
const literalRegexes = new Map();
function regexFor(literal) {
  let re = literalRegexes.get(literal);
  if (!re) {
    const left = /^\d/.test(literal) ? '(?<!\\d)(?<!\\d[.,])' : '';
    const right = /\d$/.test(literal) ? '(?!\\d)(?![.,]\\d)' : '';
    // A space in the literal also matches a non-breaking or narrow no-break space, and runs of them.
    const body = literal.split(/\s+/).map(escapeRegExp).join('[ \\t\\u00a0\\u202f]+');
    re = new RegExp(`${left}${body}${right}`, 'iu');
    literalRegexes.set(literal, re);
  }
  return re;
}

// Cheap pre-check before the regex (the gate tries every form of every fact on every file: about 20 s of regex work
// per production build without it). Each run of digits in a literal is a whole run of digits in any match: digits
// match only themselves (also case-insensitively), a leading run may not follow a digit, a trailing run may not be
// followed by one, and an inner run is bounded by the literal's own non-digit characters. So a text whose digit runs
// do not include every run of the literal cannot match, and the result is the same as without the check.
const literalRuns = new Map();
let runsText = null;
let runsOfText = new Set();
function digitRunsOf(value, isLiteral = false) {
  if (isLiteral) {
    let runs = literalRuns.get(value);
    if (!runs) literalRuns.set(value, (runs = value.match(/\d+/g) ?? []));
    return runs;
  }
  if (value !== runsText) {
    runsText = value;
    runsOfText = new Set(value.match(/\d+/g));
  }
  return runsOfText;
}

/**
 * 1-based line numbers where `literal` occurs in `text` (case-insensitive). A literal that starts with a digit may
 * not continue a longer number ("1992 euro", "1.992 euro"); one that ends with a digit may not be followed by one
 * ("11.9045"). A literal that ends in letters may carry Turkish endings ("992 euro’sundan"). A space in the literal
 * matches any run of spaces, tabs, non-breaking and narrow no-break spaces.
 */
export function findLiteral(text, literal) {
  if (!digitRunsOf(literal, true).every((run) => digitRunsOf(text).has(run))) return [];
  const re = regexFor(literal);
  if (!re.test(text)) return []; // most files hold none of the forms: skip the line scan
  const lines = [];
  text.split(/\r?\n/).forEach((line, i) => {
    if (re.test(line)) lines.push(i + 1);
  });
  return lines;
}

// ---- due list ------------------------------------------------------------------------------------------------------

const DAY = 86400000;
const daysBetween = (fromIso, toIso) => Math.round((Date.parse(`${toIso}T00:00:00Z`) - Date.parse(`${fromIso}T00:00:00Z`)) / DAY);
const todayIso = () => new Date().toISOString().slice(0, 10);
const SEVERITY = { expired: 0, 'old-check': 1, 'expires-soon': 2 };

/**
 * Items that need a person: `expired` (validUntil passed), `old-check` (opened more than `staleDays` ago),
 * `expires-soon` (validUntil within `soonDays`). Most urgent first.
 * Returns `[{ topic, key, label, sourceUrl, checked, ageDays, validUntil?, daysLeft?, reasons: [{ kind }] }]`.
 */
export function dueItems(topics, { today = todayIso(), staleDays = 120, soonDays = 45 } = {}) {
  const out = [];
  for (const t of topics.values()) {
    for (const it of t.items) {
      const ageDays = daysBetween(it.checked, today);
      const reasons = [];
      let daysLeft;
      if (it.validUntil) {
        daysLeft = daysBetween(today, it.validUntil);
        if (daysLeft < 0) reasons.push({ kind: 'expired' });
        else if (daysLeft <= soonDays) reasons.push({ kind: 'expires-soon' });
      }
      if (ageDays > staleDays) reasons.push({ kind: 'old-check' });
      if (reasons.length === 0) continue;
      out.push({ topic: t.topic, key: it.key, label: it.label, sourceUrl: it.sourceUrl, checked: it.checked, ageDays, ...(it.validUntil ? { validUntil: it.validUntil, daysLeft } : {}), reasons });
    }
  }
  const rank = (d) => Math.min(...d.reasons.map((r) => SEVERITY[r.kind]));
  return out.sort((a, b) => rank(a) - rank(b) || `${a.topic}.${a.key}`.localeCompare(`${b.topic}.${b.key}`));
}

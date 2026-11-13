// Small shared helpers of the content engine (seo-engine plan 3): text normalisation for quote checks,
// sentence splitting of Markdown bodies, slugs, dates and JSON files. No network, no process spawning.
import { execFile, spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

/** The em-dash character, built from its code so that no source file of the engine contains it. */
export const EM_DASH = String.fromCharCode(0x2014);

const FOLD = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' };

/** "Almanya’da Öğrenci" -> "almanya-da-ogrenci": lower case, Turkish letters to ASCII, other runs to one hyphen. */
export function slugify(s) {
  return String(s ?? '')
    .toLocaleLowerCase('tr')
    .replace(/[çğıöşüâîû]/g, (c) => FOLD[c])
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** True when any string inside the value (arrays and objects are walked) holds U+2014. */
export function hasEmDash(value) {
  if (typeof value === 'string') return value.includes(EM_DASH);
  if (Array.isArray(value)) return value.some(hasEmDash);
  if (value && typeof value === 'object') return Object.values(value).some(hasEmDash);
  return false;
}

/** Today's date as YYYY-MM-DD in Istanbul time (the site and its owner work in that time zone). */
export function today(clock = () => new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul', year: 'numeric', month: '2-digit', day: '2-digit' }).format(clock());
}

/**
 * Text as compared by the quote check: Unicode compatibility form (no-break space, ligatures), soft hyphens
 * and zero-width marks removed, typographic quote marks folded to plain ones, whitespace collapsed.
 */
export function normalizeText(s) {
  return String(s ?? '')
    .normalize('NFKC')
    .replace(/[­​-‍⁠﻿]/g, '')
    .replace(/[‘’ʼ´`]/g, "'")
    .replace(/[“”„]/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

/** The passage of `text` (normalised) that shares the most words with `quote`, with some context; '' for an empty text. */
export function nearestExcerpt(text, quote, radius = 160) {
  const t = normalizeText(text);
  const words = normalizeText(quote).toLowerCase().split(/[^\p{L}\p{N},.]+/u).filter((w) => w.length > 2);
  if (!t || words.length === 0) return '';
  const span = Math.max(normalizeText(quote).length, 80);
  const lower = t.toLowerCase();
  const step = Math.max(20, Math.floor(span / 4));
  let best = { score: -1, at: 0 };
  for (let at = 0; at < Math.max(1, t.length - span + step); at += step) {
    const win = lower.slice(at, at + span);
    const score = words.reduce((n, w) => n + (win.includes(w) ? 1 : 0), 0);
    if (score > best.score) best = { score, at };
  }
  return t.slice(Math.max(0, best.at - radius), Math.min(t.length, best.at + span + radius)).trim();
}

/** Quotes shorter than this are never accepted (the facts schema asks for at least 12 characters as well). */
export const MIN_QUOTE_CHARS = 12;

/**
 * Looks for `quote` in `source` after both went through normalizeText. Returns `{ found, normalized, start, end }`
 * where `normalized` is the normalised source and start/end are positions in it (-1 when not found).
 */
export function attestQuote(source, quote) {
  const nq = normalizeText(quote);
  const normalized = normalizeText(source);
  if (nq.length < MIN_QUOTE_CHARS) return { found: false, normalized, start: -1, end: -1 };
  const start = normalized.indexOf(nq);
  return { found: start !== -1, normalized, start, end: start === -1 ? -1 : start + nq.length };
}

const MONTHS = 'Ocak|Şubat|Mart|Nisan|Mayıs|Haziran|Temmuz|Ağustos|Eylül|Ekim|Kasım|Aralık';
const ABBREVIATIONS = /\b(vb|vs|örn|ör|bkz|sn|dr|prof|no|yy|ks|mad|md|bk|krş|yaklaşık|ca)\./giu;
const DOT = '\u0001';

/** Splits one paragraph of prose into sentences; "1.500", "1 Ocak", "vb." and tokens do not end a sentence. */
function splitParagraph(text) {
  const protectedText = text
    .replace(ABBREVIATIONS, (m) => m.replace('.', DOT))
    .replace(new RegExp(`(\\d{1,2})\\.(?=\\s+(?:${MONTHS}))`, 'gu'), `$1${DOT}`);
  return protectedText
    .split(/(?<=[.!?…])\s+(?=[\p{Lu}0-9"“'‘(\[{*_])/u)
    .map((s) => s.split(DOT).join('.').trim())
    .filter(Boolean);
}

/**
 * Sentences of a Markdown body, in order. Headings, fenced code, table rows and the `[[facts:topic]]` block are
 * skipped; every list item is its own unit; soft-wrapped lines of one paragraph are joined. Markup stays in the text.
 */
export function splitSentences(body) {
  const out = [];
  let paragraph = [];
  let fence = null;
  const flush = () => {
    if (paragraph.length) out.push(...splitParagraph(paragraph.join(' ')));
    paragraph = [];
  };
  for (const raw of String(body ?? '').split(/\r?\n/)) {
    const line = raw.trim();
    const open = /^(`{3,}|~{3,})/.exec(line);
    if (fence) {
      if (open && open[1][0] === fence[0] && open[1].length >= fence.length) fence = null;
      continue;
    }
    if (open) {
      flush();
      fence = open[1];
      continue;
    }
    if (line === '' || /^#{1,6}\s/.test(line) || /^\|/.test(line) || /^\[\[facts:[a-z0-9-]+\]\]$/.test(line) || /^(-{3,}|\*{3,})$/.test(line)) {
      flush();
      continue;
    }
    const item = /^(?:[-*+]|\d+[.)])\s+(.*)$/.exec(line);
    if (item) {
      flush();
      out.push(...splitParagraph(item[1].replace(/^>\s?/, '')));
      continue;
    }
    paragraph.push(line.replace(/^>\s?/, ''));
  }
  flush();
  return out;
}

/** A sentence as compared between a body and a claim: links and emphasis removed, apostrophes folded, lower case (Turkish rules). */
export function plainSentence(s) {
  return String(s ?? '')
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/(\*{1,3}|_{1,3})(?=\S)(.+?)(?<=\S)\1/g, '$2')
    .replace(/`/g, '')
    .replace(/[‘’ʼ´]/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
    .toLocaleLowerCase('tr');
}

export function readJson(file) {
  return JSON.parse(readFileSync(file, 'utf8'));
}

export function writeJson(file, data) {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, `${JSON.stringify(data, null, 2)}\n`);
}

/**
 * The process runner steps use by default: `spawn(command, args, { cwd, env, input })` returns
 * `{ status, stdout, stderr, error }` (a synchronous child process). Tests inject a fake with the same shape.
 */
export function defaultSpawn(command, args = [], options = {}) {
  const r = spawnSync(command, args, { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024, ...options });
  return { status: r.status, stdout: r.stdout ?? '', stderr: r.stderr ?? '', error: r.error };
}

/** Like defaultSpawn but without blocking the event loop: resolves to the same { status, stdout, stderr, error } shape. */
export function asyncSpawn(command, args = [], options = {}) {
  return new Promise((resolve) => {
    execFile(command, args, { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024, timeout: 120000, ...options }, (error, stdout, stderr) => {
      resolve({ status: error ? (typeof error.code === 'number' ? error.code : null) : 0, stdout: stdout ?? '', stderr: stderr ?? '', error: error && typeof error.code !== 'number' ? error : undefined });
    });
  });
}

/** Sleeps for `ms` milliseconds (injected in tests). */
export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** A run step stops with a message a person can act on; the CLI prints it and records it in the run folder. */
export class StepStop extends Error {
  constructor(step, message, details = {}) {
    super(message);
    this.name = 'StepStop';
    this.step = step;
    this.details = details;
  }
}

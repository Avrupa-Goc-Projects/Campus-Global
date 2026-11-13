// check-keywords: every page keeps the Semrush keyword it owns (seo-engine plan 0, spec 4.6).
//
// Usage: node scripts/check-keywords.mjs [dist] [--targets file] [--year 2026] [--out report.json]
// Targets: src/data/seo/keyword-targets.json, { pages: { "/path/": { primary, volume, secondary[], year } } }.
// FAIL: the primary keyword is missing from the title, the h1 or the description, or a year-driven
//       page shows neither this year nor the next in its title and h1.
// WARN: a secondary keyword is answered by no heading, FAQ question or nearby body text; or the
//       target page is not in this build (gated page on a production build).
//
// Matching: fold both sides (lower case, Turkish letters to ASCII, punctuation to spaces); skip particles (da, de, ve, ile and a few others).
//   A keyword word is met by a page word that adds up to three inflectional suffixes; a dative or instrumental
//   ending may only close the chain, and a sound-harmony filter keeps "mal" + "ta" from reading as "malta".
//   Otherwise both words are reduced to a stem (vizesi -> vize). The spacing fallback joins whole page words
//   ("yurt dışı" / "yurtdışında"). Letter-digit hyphens are read both ways ("J-1" / "J1"). An apostrophe followed by
//   a lower-case tail of 1 to 6 letters is a suffix and is dropped ("Hamburg’ta"); an upper-case part stays ("Sant’Anna").
//   Year rule: this year or the next must stand in title or h1 as "2027" or as the academic label ending
//   in it ("2026/27"), with no digit next to it.
//
// Escape hatch: a legitimate content change that the gate blocks is resolved by editing the page's row in
// src/data/seo/keyword-targets.json together with the page's `headTerm` (or setting `year: false`, or removing
// the row). Pages with `year: true` must be relabelled when their figures move to a new year. As a temporary
// measure the gate accepts `--year <year>`.
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { Reporter, isMain, metaContent, parseArgs, parsePage } from './lib/common.mjs';

const DEFAULT_TARGETS = 'src/data/seo/keyword-targets.json';
const MAP = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' };
// Particles Semrush keeps as separate words ("ingiltere de lise", "almanya daki universiteler"); they carry no topic.
// The relative suffixes daki/deki/taki/teki are included: on the page they follow an apostrophe ("Almanya’daki") and fold() drops them.
const PARTICLES = new Set(['da', 'de', 'ta', 'te', 've', 'ile', 'icin', 'mi', 'mu', 'nin', 'in', 'daki', 'deki', 'taki', 'teki']);

/**
 * Drop a suffix written after an apostrophe, decided by the letter case of the original text: a tail of 1 to 6
 * letters that starts lower-case is a suffix ("Hamburg’ta", "ABD’ye", "Master’s" -> base only); then lower-case
 * (Turkish rules), drop any other apostrophe and keep the parts glued ("Sant’Anna" -> "santanna"), read "&" as the
 * word "and", map Turkish letters to ASCII, collapse the rest (hyphens included) to spaces.
 */
export function fold(s) {
  return String(s ?? '')
    .replace(/(?<=\p{L})[\u2019'\u02bc\u2018`\u00b4]\p{Ll}\p{L}{0,5}(?!\p{L})/gu, '')
    .toLocaleLowerCase('tr')
    .replace(/[\u2019\u2018\u02bc'`\u00b4]/g, '')
    .replace(/&/g, ' and ')
    .replace(/[çğıöşüâîû]/g, (c) => MAP[c])
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

export const tokens = (s) => fold(s).split(' ').filter((t) => t && !PARTICLES.has(t));

// Inflectional suffixes after fold(), longest first. Derivational endings (-ca/-ce, -siz/-suz, -li/-lu) are absent on purpose.
const SUFFIXES = ['ndaki', 'ndeki', 'lari', 'leri', 'daki', 'deki', 'taki', 'teki', 'ndan', 'nden', 'lar', 'ler', 'dan', 'den', 'tan', 'ten', 'nda', 'nde', 'nin', 'nun', 'da', 'de', 'ta', 'te', 'in', 'un', 'si', 'su', 'yi', 'yu', 'ni', 'nu', 'i', 'u'];
const POSSESSIVE = new Set(['i', 'u', 'si', 'su', 'lari', 'leri']);
const endsInVowel = (s) => /[aeiou]$/.test(s);

/**
 * Sound harmony: "ta/te/tan/ten/taki/teki" only follow a voiceless consonant (p t k c s f h after fold) and "si/su"
 * only follow a vowel, so "mal" + "ta" is not "malta" and "kur" + "su" is not "kursu". An empty base (no context) passes.
 */
function harmonyFits(suffix, base) {
  if (base === '') return true;
  if (suffix.startsWith('t')) return /[ptkcsfh]$/.test(base);
  if (suffix === 'si' || suffix === 'su') return endsInVowel(base);
  return true;
}

/**
 * Dative and instrumental endings a page word may add to a keyword word. They only close a chain and
 * follow the vowel rules, so "alman" + "ya" is not "almanya" and "türk" + "i" + "ye" is not "türkiye".
 * `base` is everything before the ending, `prev` the suffix right before it (null = the keyword word itself).
 */
function closes(ending, base, prev) {
  const vowel = endsInVowel(base);
  switch (ending) {
    case 'a': case 'e': case 'la': case 'le':
      return base !== '' && !vowel;
    case 'ya': case 'ye': case 'yla': case 'yle':
      return prev === null && vowel;
    case 'na': case 'ne':
      return prev !== null ? POSSESSIVE.has(prev) : /[iu]$/.test(base);
    default:
      return false;
  }
}

/** True when `rest` is empty or a chain of at most three inflectional suffixes after `base`; with `closing`, a dative or instrumental ending may end it. */
export function isSuffixChain(rest, base = '', closing = true, depth = 0, prev = null) {
  if (rest === '') return true;
  if (depth === 3) return false;
  if (closing && closes(rest, base, prev)) return true;
  return SUFFIXES.some((s) => rest.startsWith(s) && harmonyFits(s, base) && isSuffixChain(rest.slice(s.length), base + s, closing, depth + 1, s));
}

/** Strips inflectional suffixes while a stem of 4+ letters remains (3+ for a one-letter suffix). Tokens with a digit are returned unchanged. */
export function stem(token) {
  if (/\d/.test(token)) return token;
  let t = token;
  for (;;) {
    const s = SUFFIXES.find((x) => t.endsWith(x) && t.length - x.length >= (x.length === 1 ? 3 : 4) && harmonyFits(x, t.slice(0, -x.length)));
    if (!s) return t;
    t = t.slice(0, -s.length);
  }
}

// Dative and instrumental a keyword may write without the apostrophe the page uses ("kanadaya" vs "Kanada’ya", folded "kanada").
const KEYWORD_DATIVE = new Set(['ya', 'ye', 'yla', 'yle']);

/** Same word up to Turkish inflection. Digit tokens and tokens shorter than 3 letters match exactly only. */
function tokenMatch(kw, word) {
  if (kw === word) return true;
  if (/\d/.test(kw) || /\d/.test(word)) return false;
  if (kw.length < 3 || word.length < 3) return false; // "ab", "uk", "tl": exact only
  if (word.startsWith(kw) && isSuffixChain(word.slice(kw.length), kw)) return true; // page word = keyword word + endings
  if (kw.startsWith(word)) {
    // keyword word carries plural/possessive/case ("lisansı" vs "lisans"), or a dative after a vowel ("kanadaya" vs "kanada", not "kimya" vs "kim")
    const rest = kw.slice(word.length);
    if (isSuffixChain(rest, word, false) || (KEYWORD_DATIVE.has(rest) && endsInVowel(word))) return true;
  }
  return stem(kw) === stem(word);
}

/** A page word and its shorter forms that leave a valid suffix chain: "yurtdisinda" -> "yurtdisinda", "yurtdisi". */
function inflectionBases(word) {
  const out = [word];
  for (let k = word.length - 1; k >= 1; k--) if (isSuffixChain(word.slice(k), word.slice(0, k))) out.push(word.slice(0, k));
  return out;
}

/**
 * Spacing variants ("yurt dışı" / "yurtdışı", "au pair" / "aupair"): the keyword without spaces equals the
 * concatenation of a run of 1 to 5 whole page words. Any word of the run may carry a suffix chain, not only the
 * last one ("Yurtdışında eğitim" for "yurt dışı eğitim"): that extends the plain "last word inflected" rule.
 */
function squashedCovers(kws, words) {
  const kw = kws.join('');
  if (kw.length < 6 || /\d/.test(kw)) return false;
  const walk = (i, built, left) => {
    if (built === kw) return true;
    if (left === 0 || i >= words.length) return false;
    return inflectionBases(words[i]).some((base) => kw.startsWith(built + base) && walk(i + 1, built + base, left - 1));
  };
  return words.some((_, i) => walk(i, '', 5));
}

/** A string plus its reading with letter-digit hyphens (hyphen, non-breaking hyphen, en dash) closed up ("J-1" -> "J1"), when that differs. */
const readings = (s) => {
  const joined = String(s ?? '').replace(/(\p{L})[-\u2010\u2011\u2013](\d)/gu, '$1$2');
  return joined === String(s ?? '') ? [String(s ?? '')] : [String(s ?? ''), joined];
};

/** One reading of each side: every keyword word appears in the text (up to Turkish inflection), or the spacing fallback matches. */
function coversOnce(keyword, text) {
  const words = tokens(text);
  const kws = tokens(keyword);
  if (kws.length === 0) return false;
  if (kws.every((k) => words.some((w) => tokenMatch(k, w)))) return true;
  return squashedCovers(kws, words);
}

/** Every keyword word appears in the text, tolerant of Turkish inflection, of spacing variants and of letter-digit hyphens ("J-1" / "J1" / "J 1"). */
export function covers(keyword, text) {
  return readings(keyword).some((k) => readings(text).some((t) => coversOnce(k, t)));
}

function windowCoversOnce(keyword, text, win) {
  const words = tokens(text);
  const kws = tokens(keyword);
  if (kws.length === 0) return false;
  for (let i = 0; i < words.length; i++) {
    const slice = words.slice(i, i + win);
    if (kws.every((k) => slice.some((w) => tokenMatch(k, w)))) return true;
  }
  return false;
}

/** Like covers(), but all keyword words must fall inside one window of `win` consecutive words. */
export function windowCovers(keyword, text, win = 12) {
  return readings(keyword).some((k) => readings(text).some((t) => windowCoversOnce(k, t, win)));
}

const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'TEMPLATE', 'NOSCRIPT', 'SVG']);

/** Text of a node with a space around every element, so adjacent elements never glue words together. Skips script, style, template, noscript and svg. */
function spacedText(node) {
  if (node.nodeType === 3) return node.textContent ?? '';
  if (node.nodeType !== 1 || SKIP_TAGS.has(String(node.tagName).toUpperCase())) return '';
  return ` ${[...node.childNodes].map(spacedText).join('')} `;
}

/** The page's own content root: <main>, or <body> when there is no <main>. */
const contentRoot = (document) => document.querySelector('main') ?? document.body ?? document.documentElement;

/** Visible text of <main> (fallback <body>), whitespace collapsed. */
function mainText(document) {
  return spacedText(contentRoot(document)).replace(/\s+/g, ' ').trim();
}

/** Hard and soft keyword gaps of one built page. */
export function auditPage(document, target, year) {
  const title = document.querySelector('title')?.textContent ?? '';
  const h1 = document.querySelector('h1')?.textContent ?? '';
  const desc = metaContent(document, 'description') ?? '';
  const hard = [];
  const soft = [];
  if (!covers(target.primary, title)) hard.push(`primary "${target.primary}" missing in title`);
  if (!covers(target.primary, h1)) hard.push(`primary "${target.primary}" missing in h1`);
  if (!covers(target.primary, desc)) hard.push(`primary "${target.primary}" missing in description`);
  if (target.year) {
    const both = `${title} ${h1}`;
    // A year is shown as "2027" or as the academic label that ends in it ("2026/27"), both with digit boundaries.
    const hasYear = (y) => new RegExp(`(?<!\\d)(?:${y}|${y - 1}/${String(y).slice(-2)})(?!\\d)`).test(both);
    if (!hasYear(year) && !hasYear(year + 1)) hard.push(`year ${year} or ${year + 1} missing in title and h1`);
  }
  const heads = [...contentRoot(document).querySelectorAll('h2, h3, summary')].map((el) => spacedText(el));
  const body = mainText(document);
  for (const kw of target.secondary ?? []) {
    if (heads.some((h) => covers(kw, h)) || windowCovers(kw, body)) continue;
    soft.push(`secondary "${kw}" not answered by a heading, FAQ question or nearby body text`);
  }
  return { hard, soft };
}

function validTargets(data, rep, file) {
  const pages = data?.pages;
  if (!pages || typeof pages !== 'object') {
    rep.fail(file, 'targets file has no "pages" object');
    return {};
  }
  const out = {};
  for (const [path, t] of Object.entries(pages)) {
    let ok = true;
    if (!path.startsWith('/') || !path.endsWith('/')) { rep.fail(file, `${path}: path must start and end with "/"`); ok = false; }
    if (!t || typeof t.primary !== 'string' || t.primary.trim() === '') { rep.fail(file, `${path}: primary is empty`); ok = false; }
    if (t && typeof t.primary === 'string' && /\b20\d\d\b/.test(t.primary)) { rep.fail(file, `${path}: primary must not contain a year (set "year": true instead)`); ok = false; }
    if (t && t.secondary !== undefined && !Array.isArray(t.secondary)) { rep.fail(file, `${path}: secondary must be a list`); ok = false; }
    else if (t && Array.isArray(t.secondary) && !t.secondary.every((x) => typeof x === 'string' && x.trim() !== '')) { rep.fail(file, `${path}: secondary items must be non-empty strings`); ok = false; }
    if (t && t.year !== undefined && typeof t.year !== 'boolean') { rep.fail(file, `${path}: year must be true or false`); ok = false; }
    if (t && t.volume !== undefined && !(typeof t.volume === 'number' && Number.isFinite(t.volume))) { rep.fail(file, `${path}: volume must be a number`); ok = false; }
    if (ok) out[path] = { primary: t.primary, volume: Number(t.volume ?? 0), secondary: t.secondary ?? [], year: t.year === true };
  }
  return out;
}

export function run(distArg, opts = {}) {
  const dist = resolve(distArg);
  const targetsFile = resolve(opts.targets ?? DEFAULT_TARGETS);
  // A year option that is not a positive whole number (for example `--year abc`) falls back to the current year.
  const asked = Number(opts.year);
  const year = Number.isInteger(asked) && asked > 0 ? asked : new Date().getFullYear();
  const rep = new Reporter('check-keywords');
  if (!existsSync(targetsFile)) {
    rep.fail(targetsFile, 'targets file not found');
    return { rep, pages: 0, hard: 0, soft: 0, skipped: 0 };
  }
  let data;
  try {
    data = JSON.parse(readFileSync(targetsFile, 'utf8'));
  } catch {
    rep.fail(targetsFile, 'targets file is not valid JSON');
    return { rep, pages: 0, hard: 0, soft: 0, skipped: 0 };
  }
  const targets = validTargets(data, rep, targetsFile);
  if (!existsSync(dist) || !statSync(dist).isDirectory()) {
    rep.fail(dist, 'dist folder not found (did the build run?)');
    return { rep, pages: 0, hard: 0, soft: 0, skipped: 0 };
  }
  const report = {};
  let pages = 0;
  let hard = 0;
  let soft = 0;
  let skipped = 0;
  for (const [path, target] of Object.entries(targets)) {
    const file = join(dist, path, 'index.html');
    if (!existsSync(file)) {
      rep.warn(path, 'target page is not in this build (skipped)');
      skipped++;
      continue;
    }
    pages++;
    const r = auditPage(parsePage(file).document, target, year);
    r.hard.forEach((m) => rep.fail(path, m));
    r.soft.forEach((m) => rep.warn(path, m));
    hard += r.hard.length;
    soft += r.soft.length;
    report[path] = { primary: target.primary, volume: target.volume, ...r };
  }
  if (opts.out) {
    const out = resolve(opts.out);
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, `${JSON.stringify({ year, pages, hard, soft, skipped, report }, null, 2)}\n`);
  }
  return { rep, pages, hard, soft, skipped };
}

if (isMain(import.meta.url)) {
  const { flags, positional } = parseArgs(process.argv.slice(2), { strings: ['targets', 'year', 'out'] });
  const r = run(positional[0] ?? 'dist', { targets: flags.targets, year: flags.year, out: flags.out });
  process.exit(r.rep.finish(`${r.pages} page(s) checked, ${r.hard} hard gap(s), ${r.soft} soft gap(s), ${r.skipped} skipped`));
}

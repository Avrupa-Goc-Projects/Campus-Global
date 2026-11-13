// competitor: what the page that ranks for the topic covers (engine-quality pass). The backlog names the competitor
// URL of each topic; this module fetches it once with a plain GET and keeps its title, its headings in order, its word
// count and its visible text. The outline step plans a page that covers at least these headings plus something the
// competitor lacks; the copy check of the verify step compares our draft with the saved text so nothing is copied.
// The competitor's text is never given to the writer: only its headings are.
import { parseHTML } from 'linkedom';
import { USER_AGENT, htmlToText } from './research.mjs';

const SKIP_PARENTS = new Set(['NAV', 'FOOTER', 'ASIDE', 'HEADER', 'FORM']);
const MAX_HEADINGS = 60;
const MIN_WORDS = 150;

const wordsOf = (s) => (String(s).match(/[\p{L}\p{N}]+/gu) ?? []).length;

/** Headings (h1 to h4) of the content part of an HTML page, in order, without navigation, footer and sidebars. */
export function competitorOutline(html) {
  const { document } = parseHTML(html);
  const scope = document.querySelector('article') ?? document.querySelector('main') ?? document.body ?? document.documentElement;
  const headings = [];
  for (const el of scope.querySelectorAll('h1, h2, h3, h4')) {
    let p = el.parentElement;
    let skip = false;
    while (p && p !== scope) {
      if (SKIP_PARENTS.has(String(p.tagName).toUpperCase())) skip = true;
      p = p.parentElement;
    }
    const text = (el.textContent ?? '').replace(/\s+/g, ' ').trim();
    if (skip || !text || text.length > 160) continue;
    if (headings.some((h) => h.text === text)) continue;
    headings.push({ level: Number(String(el.tagName).slice(1)), text });
    if (headings.length >= MAX_HEADINGS) break;
  }
  const scopeHtml = scope.outerHTML ?? html;
  const { title } = htmlToText(html);
  const { text } = htmlToText(`<html><body>${scopeHtml}</body></html>`);
  return { title, headings, text, words: wordsOf(text) };
}

/** Fetches and reads the competitor page. Returns `{ ok, url, status, title, headings, words, text }` or `{ ok: false, error }`. */
export async function readCompetitor(url, { fetch = globalThis.fetch } = {}) {
  let res;
  try {
    res = await fetch(url, { redirect: 'follow', headers: { 'user-agent': USER_AGENT, accept: 'text/html', 'accept-language': 'tr,en;q=0.6' }, signal: AbortSignal.timeout(30_000) });
  } catch (e) {
    return { ok: false, url, status: 0, error: `network error: ${e.message}` };
  }
  if (!res.ok) return { ok: false, url, status: res.status, error: `HTTP ${res.status}` };
  const html = await res.text();
  const out = competitorOutline(html);
  if (out.words < MIN_WORDS) return { ok: false, url, status: res.status, error: `too little text (${out.words} words)` };
  if (out.headings.length < 2) return { ok: false, url, status: res.status, error: `fewer than two headings (${out.headings.length})` };
  return { ok: true, url, status: res.status, ...out };
}

/** Lower-case word sequences of `n` words (letters and digits only), for the copy check. */
export function shingles(text, n = 8) {
  const ws = String(text ?? '').toLocaleLowerCase('tr').match(/[\p{L}\p{N}]+/gu) ?? [];
  const out = new Set();
  for (let i = 0; i + n <= ws.length; i++) out.add(ws.slice(i, i + n).join(' '));
  return out;
}

/** Runs of `n` words that our text shares with the competitor's text (copied passages), at most `limit`. */
export function copiedRuns(ours, theirs, { n = 8, limit = 5 } = {}) {
  if (!theirs) return [];
  const t = shingles(theirs, n);
  const hits = [];
  for (const s of shingles(ours, n)) {
    if (t.has(s)) hits.push(s);
    if (hits.length >= limit) break;
  }
  return hits;
}

// "Fiyat listesi bekçisi", the price-list half of the weekly watcher: for every campus it re-reads the school's own
// price list (the campus pricesUrl, the sheet's sourceUrl and the extra addresses its rule names) and checks, number by
// number, that every amount of our price sheet (tuition per week band, fees, accommodation) still stands in the
// school's text. Fully deterministic: plain GETs, number matching, a SHA-256 of the text. No model is ever called and
// no price is ever changed; a person updates the sheet, the watcher only says precisely what differs.
//
// Status of a campus:
//   ok              every amount of our sheet stands in the school's text and nothing below applies
//   prices-missing  one or more of our amounts are not in the text (each with its row label); e-mails
//   new-year        the school's list names a price year newer than our priceYear near price words (heading, table,
//                   PDF name or link text), or the same address with the next year answers; e-mails
//   page-changed    the text of a source changed since the last run (added and removed amounts listed); panel only
//   unreadable      a source answered with too little text, an error or a block; panel only, never e-mails (a person
//                   then marks the source manual in scripts/watch/price-rules.mjs with the reason)
//   manual          a person checks this list by hand (price-rules.mjs); not fetched, never e-mails
import { createHash } from 'node:crypto';
import { MAX_DOWNLOAD_BYTES, fetchSource, hasPdfReader } from '../engine/fetch-source.mjs';
import { defaultSpawn, normalizeText, sleep as defaultSleep, today as todayIn } from '../engine/util.mjs';
import { politeQueue } from './core.mjs';

export const PRICE_STATUSES = ['ok', 'prices-missing', 'new-year', 'page-changed', 'unreadable', 'manual'];
/** Statuses that send the alert e-mail. */
export const PRICE_ALERT_STATUSES = ['prices-missing', 'new-year'];
/** At most this many added and this many removed amounts are kept per changed source. */
export const DIFF_CAP = 20;
/** A newer year counts only up to this many years after our priceYear (a "2035 strategy" is not a price list). */
const MAX_YEARS_AHEAD = 2;
/** How far (characters) a price word may stand from a year for the year to count as a price year. */
const PRICE_WORD_WINDOW = 32;

const SPACE = '\\u00a0\\u2009\\u202f ';
const THOUSANDS = `[.,'${SPACE}]`;

// ---- numbers -------------------------------------------------------------------------------------------------------

const money = (n) => Math.round(Number(n) * 100);

/**
 * A pattern that finds `amount` however the school prints it: thousand separators "." "," "'" or a (thin, no-break)
 * space, or none ("1.500", "1,500", "1 500", "1500"); decimals "." or "," ("27.50", "27,5", "585.00", "585,-");
 * any currency symbol or code before or after (they are letters or signs, so they never touch the digits test). The
 * number must stand on its own: no digit, and no "1." / "1," group, directly before it ("1.585" is not 585), no
 * further digits after it ("585.5", "5850" and "585,000" are not 585).
 */
export function amountPattern(amount) {
  const cents = money(amount);
  const int = Math.floor(cents / 100);
  const frac = cents % 100;
  const digits = String(int);
  const groups = [];
  for (let d = digits; d.length; d = d.slice(0, -3)) groups.unshift(d.slice(-3));
  const intPat = groups.join(`${THOUSANDS}?`);
  const fracPat = frac === 0 ? '(?:[.,]00?|[.,][-–])?' : frac % 10 === 0 ? `[.,]${frac / 10}0?` : `[.,]${String(frac).padStart(2, '0')}`;
  return new RegExp(`(?<!\\d)(?<!\\d[.,'])${intPat}${fracPat}(?![.,]?\\d)`, 'u');
}

/** Text as the number matching reads it: compatibility form (no-break and thin spaces become spaces), no zero-width marks. */
const numberText = (s) => String(s ?? '').normalize('NFKC').replace(/[­​-‍⁠﻿]/g, '');

/** True when `amount` stands in `text` in any of the formats amountPattern() accepts. */
export const amountStands = (text, amount) => amountPattern(amount).test(numberText(text));

/**
 * Canonical value of a number as printed: "1.500" and "1,500" -> "1500", "27,50" and "27.5" -> "27.50",
 * "1.500,00" -> "1500". A last separator before exactly three digits is a thousand separator, before one or two
 * digits a decimal mark.
 */
export function canonicalAmount(raw) {
  const s = String(raw).replace(new RegExp(`[${SPACE}']`, 'g'), '');
  const m = /^(.*?)(?:[.,](\d{1,2}))?$/.exec(s);
  const int = (m[1] || '0').replace(/[.,]/g, '');
  const frac = m[2] ? m[2].padEnd(2, '0') : '00';
  const n = `${Number(int)}`;
  return frac === '00' ? n : `${n}.${frac}`;
}

// A space is not read as a thousand separator here: in a table it is the gap between two columns ("300 270").
const NUM = "\\d{1,3}(?:[.,']\\d{3})+(?:[.,]\\d{1,2})?|\\d+(?:[.,]\\d{1,2})?";
const CUR = '(?:[A-Z]{1,2}\\$|[€£$¥]|\\b(?:EUR|GBP|USD|CAD|AUD|NZD|CHF|euros?)\\b)';
const CURRENCY_AMOUNT = new RegExp(`${CUR}[${SPACE}]?(${NUM})(?![\\d])|(?<![\\d.,])(${NUM})[${SPACE}]?${CUR}`, 'gu');
const ANY_NUMBER = new RegExp(`(?<![\\d.,])(${NUM})(?![.,]?\\d)`, 'gu');
const YEAR_LIKE = /^(?:19|20)\d{2}$/;

/**
 * The amounts of a text as a sorted multiset of canonical values (the fingerprint's number part): amounts printed
 * next to a currency symbol or code; for a list that prints the currency only in its headers (fewer than 5 such
 * amounts), every number of two or more digits that is not a year.
 */
export function textAmounts(text) {
  const t = numberText(text);
  const withCurrency = [];
  for (const m of t.matchAll(CURRENCY_AMOUNT)) withCurrency.push(canonicalAmount(m[1] ?? m[2]));
  if (withCurrency.length >= 5) return withCurrency.sort();
  const all = [];
  for (const m of t.matchAll(ANY_NUMBER)) {
    const raw = m[1];
    if (YEAR_LIKE.test(raw) || raw.replace(/\D/g, '').length < 2) continue;
    all.push(canonicalAmount(raw));
  }
  return all.sort();
}

/** `{ added, removed }` between two sorted multisets of amounts, each capped at DIFF_CAP (counts kept). */
export function diffAmounts(before = [], after = [], cap = DIFF_CAP) {
  const count = (list) => list.reduce((m, a) => m.set(a, (m.get(a) ?? 0) + 1), new Map());
  const b = count(before);
  const a = count(after);
  const added = [];
  const removed = [];
  for (const [v, n] of a) for (let i = (b.get(v) ?? 0); i < n; i++) added.push(v);
  for (const [v, n] of b) for (let i = (a.get(v) ?? 0); i < n; i++) removed.push(v);
  const byValue = (x, y) => Number(x) - Number(y);
  added.sort(byValue);
  removed.sort(byValue);
  return { added: added.slice(0, cap), removed: removed.slice(0, cap), addedCount: added.length, removedCount: removed.length };
}

/** `{ hash, amounts }` of a source text: SHA-256 of the normalised text (first 32 hex digits) and textAmounts(). */
export function fingerprint(text) {
  const norm = normalizeText(text);
  return { hash: createHash('sha256').update(norm).digest('hex').slice(0, 32), amounts: textAmounts(norm) };
}

// ---- our sheet -----------------------------------------------------------------------------------------------------

const weeksText = (min, max) => {
  if (min === undefined && max === undefined) return '';
  if (min !== undefined && min === max) return `${min} hafta`;
  if (max === undefined || max >= 52) return `${min ?? 1}+ hafta`;
  return `${min ?? 1}-${max} hafta`;
};

/**
 * Other numbers that prove a weekly amount when the school prints totals instead (the sheet then holds the total
 * divided by the weeks, schema.ts): the amount times the first and the last week of its range ("2 weeks 1020" for
 * 510 a week, "25 weeks 3,250" for 130). Only for ranges that start at week 2 or later and end by week 52.
 */
const totalsOf = (amount, min, max) => {
  const out = [];
  if (min >= 2) out.push(min);
  if (max !== undefined && max >= 2 && max <= 52 && max !== min) out.push(max);
  return out.map((w) => money(amount * w) / 100);
};

/**
 * Every amount of a price sheet with a Turkish row label: `[{ amount, label, alt? }]`. Week bands (and the
 * first-weeks total of a step formula), accommodation (the sheet's and a course's own), one-off and weekly fees.
 * `alt`: other numbers whose presence also proves the amount (totals, see totalsOf; for a step total that is the
 * weeks times a weekly price of the same course, that weekly price). Zero amounts (a free item) are left out: "0"
 * stands everywhere.
 */
export function sheetAmounts(sheet) {
  const out = [];
  const seen = new Set();
  const add = (amount, label, alt = []) => {
    if (!(Number(amount) > 0)) return;
    const k = `${money(amount)}|${label}`;
    if (seen.has(k)) return;
    seen.add(k);
    const others = [...new Set(alt.filter((a) => a > 0 && money(a) !== money(amount)))];
    out.push({ amount: Number(amount), label, ...(others.length ? { alt: others } : {}) });
  };
  // The weekly prices a step total may be built from ("first 12 weeks 2,400" = 12 x 200).
  const stepAlt = (after, weekly) => weekly.filter((p) => money(p * after.weeks) === money(after.total));
  const accommodation = (list, prefix) => {
    for (const a of list ?? []) {
      const w = weeksText(a.weeksMin, a.weeksMax);
      add(a.perWeek, `${prefix}${a.type}${w ? ` (${w})` : ''}: haftalık`, totalsOf(a.perWeek, a.weeksMin, a.weeksMax));
      if (a.after) add(a.after.total, `${prefix}${a.type}: ilk ${a.after.weeks} hafta toplam`, stepAlt(a.after, list.filter((x) => x.type === a.type).map((x) => x.perWeek)));
    }
  };
  for (const c of sheet.courses ?? []) {
    for (const b of c.bands ?? []) {
      add(b.pricePerWeek, `${c.course}, ${weeksText(b.weeksMin, b.weeksMax)}: haftalık`, b.after ? [] : totalsOf(b.pricePerWeek, b.weeksMin, b.weeksMax));
      if (b.after) add(b.after.total, `${c.course}: ilk ${b.after.weeks} hafta toplam`, stepAlt(b.after, c.bands.map((x) => x.pricePerWeek)));
    }
    accommodation(c.accommodation, `${c.course}, konaklama: `);
    for (const f of c.extraFees ?? []) add(f.amount, `${c.course}, ücret: ${f.name}`);
  }
  accommodation(sheet.accommodation, 'Konaklama: ');
  for (const f of sheet.extraFees ?? []) add(f.amount, `Ücret: ${f.name}`);
  for (const f of sheet.weeklyFees ?? []) add(f.amount, `Haftalık ücret: ${f.label}`);
  return out;
}

/** True when the amount of a sheet entry (`{ amount, alt? }`) or one of its alternatives stands in `text` (numberText form). */
export const entryStands = (text, entry) => [entry.amount, ...(entry.alt ?? [])].some((a) => amountPattern(a).test(text));

// ---- new price year ------------------------------------------------------------------------------------------------

const PRICE_WORDS = /(?<!\p{L})(?:prices?|pricelist|pricing|fees?|tuition|tarifs?|tariffs?|preise?|preisliste|kursgebühren|gebühren|prezzi|listino|precios|tarifas|costs?|rates)(?!\p{L})/iu;
const MONTH = '(?:jan(?:uary|uar)?|feb(?:ruary|ruar)?|mar(?:ch)?|märz|apr(?:il)?|may|mai|june?|juni|july?|juli|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|okt(?:ober)?|nov(?:ember)?|dec(?:ember)?|dez(?:ember)?)';
const DATE_BEFORE = new RegExp(`(?:\\d{1,2}\\s?[./-]\\s?|${MONTH}\\.?,?\\s+(?:\\d{1,2}(?:st|nd|rd|th)?,?\\s+)?|\\d{1,2}(?:st|nd|rd|th)?\\.?\\s+(?:of\\s+)?${MONTH}\\.?,?\\s+)$`, 'iu');
const DATE_AFTER = new RegExp(`^(?:\\s?[./-]\\s?\\d{1,2}\\s?[./-]\\s?\\d{1,2}(?!\\d)|[\\s:•·,–-]*\\d{1,2}(?:st|nd|rd|th)?\\.?\\s?${MONTH}(?!\\p{L}))`, 'iu');
/** A newer year that is only announced ("2028 fees applied when available") is not a list yet. */
const NOT_YET = /\b(?:when available|not yet (?:available|published|released)|to be (?:confirmed|announced|published|released)|tb[ac]\b|will be (?:published|available|announced|released)|coming soon)/i;
const YEAR = /(?<!\d)(20\d{2})(?:\s?[-/–]\s?(?:20)?\d{2})?(?!\d)/g;

const oneLine = (s) => String(s).replace(/\s+/g, ' ').trim();

const PRICE_WORDS_ALL = new RegExp(PRICE_WORDS.source, 'giu');

/**
 * The first place in `text` that names a price year after `priceYear`: a year (or a year range "2027/28", read as its
 * first year) that is not part of a date ("31.12.2027", "December 2027", "2027-12-31") with a price word ("price",
 * "fees", "tuition", "Preise", "prezzi", ...) at most 32 characters away and no other year between the two (in
 * "studies in 2027 received by 31 October 2026 are charged 2026 fees" the fees belong to 2026), and not only announced
 * ("2028 fees applied when available"). `{ year, snippet }` or null.
 */
export function findNewYear(text, priceYear) {
  const t = oneLine(text);
  const marks = [...t.matchAll(YEAR)].map((m) => ({ start: m.index, end: m.index + m[0].length, year: Number(m[1]) }));
  for (const c of marks) {
    if (c.year <= priceYear || c.year > priceYear + MAX_YEARS_AHEAD) continue;
    if (DATE_BEFORE.test(t.slice(Math.max(0, c.start - 24), c.start)) || DATE_AFTER.test(t.slice(c.start + 4, c.start + 20))) continue;
    if (NOT_YET.test(t.slice(c.end, c.end + 50))) continue;
    const from = Math.max(0, c.start - PRICE_WORD_WINDOW);
    const near = t.slice(from, c.end + PRICE_WORD_WINDOW);
    const tied = [...near.matchAll(PRICE_WORDS_ALL)].some((w) => {
      const ws = from + w.index;
      const we = ws + w[0].length;
      const [a, b] = ws >= c.end ? [c.end, ws] : [we, c.start];
      return !marks.some((o) => o !== c && o.start >= a && o.end <= b);
    });
    if (!tied) continue;
    const s0 = Math.max(0, c.start - 80);
    const s1 = Math.min(t.length, c.end + 80);
    return { year: c.year, snippet: `${s0 > 0 ? '...' : ''}${t.slice(s0, s1)}${s1 < t.length ? '...' : ''}` };
  }
  return null;
}

/** The first link (`[{ href, text }]`) whose text or address names a price year after `priceYear`: `{ year, snippet, link }` or null. */
export function findNewYearLink(links, priceYear) {
  for (const l of links ?? []) {
    let path = l.href;
    try {
      path = decodeURIComponent(new URL(l.href).pathname);
    } catch {
      // keep the raw address
    }
    const hay = `${l.text ?? ''} ${path.replace(/[-_+/.]+/g, ' ')}`;
    const hit = findNewYear(hay, priceYear);
    if (hit) return { year: hit.year, snippet: l.text || path, link: l.href };
  }
  return null;
}

/**
 * Addresses where the next year's list would be if the school only bumps the year in the file name: `pricesUrl` with
 * its last `priceYear` replaced, and with every one replaced. Empty when the address does not contain the year.
 */
export function nextYearUrls(url, priceYear) {
  const y = String(priceYear);
  const n = String(priceYear + 1);
  const i = url.lastIndexOf(y);
  if (i === -1) return [];
  const last = `${url.slice(0, i)}${n}${url.slice(i + y.length)}`;
  const all = url.split(y).join(n);
  return [...new Set([last, all])].filter((u) => u !== url);
}

// ---- the run -------------------------------------------------------------------------------------------------------

/** The addresses read for one campus: the price page, the sheet's own source and the rule's extra addresses. */
export const sourcesOf = (sheet) => [...new Set([sheet.pricesUrl, ...(sheet.sources ?? []), ...(sheet.watch?.also ?? [])].filter(Boolean))];
const isManual = (sheet) => sheet.watch?.mode === 'manual';
const isPdfUrl = (url) => /\.pdf(?:[?#]|$)/i.test(String(url));
/** A linked or guessed web page counts as the next year's list only when it shows prices: at least this many amounts with a currency. */
export const MIN_PRICED_AMOUNTS = 5;
const currencyAmountCount = (text) => [...numberText(text).matchAll(CURRENCY_AMOUNT)].length;
/**
 * The page text without the texts of its links that name a year: a menu entry "2027 Intake Dates & Fees" is judged
 * as a link (its page must show prices), not as a heading of this page.
 */
export function withoutLinkTexts(text, links) {
  let t = String(text);
  for (const l of links ?? []) if (l.text && /(?<!\d)20\d{2}(?!\d)/.test(l.text)) t = t.split(l.text).join(' ');
  return t;
}

/**
 * The status of one campus from what its sources gave. `reads`: `[{ url, ok, reason?, found: Set<index>, newYear?,
 * changed?: { added, removed, ... } }]`, `extraNewYear`: a next-year hit found outside the sources (a guessed address
 * or a confirmed linked page), or null.
 */
export function classifyPriceList(sheet, reads, extraNewYear = null) {
  const base = { amountsChecked: sheet.amounts.length, sources: reads.map((r) => ({ url: r.url, ok: r.ok, ...(r.ok ? {} : { reason: r.reason }) })) };
  if (isManual(sheet)) return { status: 'manual', reason: sheet.watch.reason ?? '', amountsChecked: 0, sources: [] };
  const readable = reads.filter((r) => r.ok);
  const found = new Set(readable.flatMap((r) => [...r.found]));
  const missing = sheet.amounts.flatMap((a, i) => (found.has(i) ? [] : [{ amount: a.amount, label: a.label }]));
  const newYear = readable.map((r) => r.newYear).find(Boolean) ?? extraNewYear ?? null;
  const changes = readable.filter((r) => r.changed).map((r) => ({ url: r.url, ...r.changed }));
  const detail = { ...base, ...(missing.length ? { missing } : {}), ...(newYear ? { newYear } : {}), ...(changes.length ? { changes } : {}) };
  // A source that cannot be read leaves its amounts unchecked: never an alarm, a person marks it manual.
  if (readable.length < reads.length) {
    const { missing: _unchecked, ...rest } = detail;
    return { status: 'unreadable', reason: reads.find((r) => !r.ok).reason, ...rest };
  }
  if (missing.length) return { status: 'prices-missing', ...detail };
  if (newYear) return { status: 'new-year', ...detail };
  if (changes.length) return { status: 'page-changed', ...detail };
  return { status: 'ok', ...detail };
}

export function countPriceResult(items) {
  const c = { total: 0, ok: 0, 'prices-missing': 0, 'new-year': 0, 'page-changed': 0, unreadable: 0, manual: 0, amounts: 0, missingAmounts: 0, sources: 0 };
  const urls = new Set();
  for (const it of items) {
    c.total++;
    c[it.status]++;
    c.amounts += it.amountsChecked ?? 0;
    c.missingAmounts += it.missing?.length ?? 0;
    for (const s of it.sources ?? []) urls.add(s.url);
  }
  c.sources = urls.size;
  return c;
}

/**
 * Checks every price sheet of the manifest that carries its amounts (`manifest.priceSheets[i].amounts`).
 * `previous`: `{ [url]: { hash, amounts } }` of the last run (the fingerprints), for page-changed.
 * Returns `{ startedAt, finishedAt, durationMs, today, pdfReader, items, fingerprints, counts }`; `fingerprints` holds
 * the previous entries with this run's readable sources replaced (the caller stores it for the next run).
 *
 * Requests: one per source address (shared by the campuses that use it), one per guessed next-year address, and in a
 * second round one per linked web page that names a newer price year (to see whether it shows prices). Same polite
 * queue as the figure watcher.
 */
export async function runPriceWatch(manifest, opts = {}) {
  const {
    fetch = globalThis.fetch,
    spawn = defaultSpawn,
    now = () => new Date(),
    previous = {},
    delayMs = 1500,
    retryDelayMs = 10_000,
    concurrency = 4,
    timeoutMs = 30_000,
    maxBytes = MAX_DOWNLOAD_BYTES,
    sleep = defaultSleep,
    onProgress,
    limit,
  } = opts;
  const started = now();
  const today = opts.today ?? todayIn(() => started);
  const pdfReader = opts.pdfReader ?? (await hasPdfReader(spawn));
  const all = (manifest.priceSheets ?? []).filter((s) => Array.isArray(s.amounts));
  const sheets = Number.isInteger(limit) && limit >= 0 ? all.slice(0, limit) : all;

  // One fetch per address, however many campuses share it (ELS, Oxford International: one list for many centres).
  const byUrl = new Map();
  const probeUrls = new Map(); // guessed next-year address -> campuses
  const push = (map, k, v) => (map.has(k) ? map.get(k).push(v) : map.set(k, [v]));
  for (const s of sheets) {
    if (isManual(s)) continue;
    for (const url of sourcesOf(s)) push(byUrl, url, s);
    if (!s.watch?.noProbe) for (const u of nextYearUrls(s.pricesUrl, s.priceYear)) if (!sourcesOf(s).includes(u)) push(probeUrls, u, s);
  }
  const reads = new Map(); // `${campus} ${url}` -> read
  const fingerprints = { ...previous };
  const extra = new Map(); // campus -> confirmed next-year hit outside its sources
  const linkHits = new Map(); // linked web page -> [{ campus, hit }], confirmed in round two
  let total = byUrl.size + probeUrls.size;
  let done = 0;
  const tick = () => onProgress?.(++done, total);

  const read = async (url) => {
    try {
      return await fetchSource(url, { fetch, spawn, timeoutMs, maxBytes, pdfReader, cells: true, links: true });
    } catch (e) {
      return { ok: false, status: 0, error: `could not be read: ${e.message}` };
    }
  };
  const readWithRetry = async (url) => {
    let got = await read(url);
    // One retry, later, for a network error or a busy server; never for a refusal (403) or a missing page.
    if (!got.ok && !got.noPdfReader && (got.status === 0 || got.status === 429 || got.status >= 500)) {
      await sleep(retryDelayMs);
      got = await read(url);
    }
    return got;
  };

  const sourceTask = ([url, list]) => ({
    url,
    run: async () => {
      const got = await readWithRetry(url);
      if (got.ok) {
        // The text lives only while its campuses are checked; what is kept is which amounts stood, and the fingerprint.
        const text = numberText(got.text);
        const fp = fingerprint(got.text);
        const prev = previous[url];
        const changed = prev?.hash && prev.hash !== fp.hash ? diffAmounts(prev.amounts, fp.amounts) : undefined;
        fingerprints[url] = { ...fp, at: started.toISOString() };
        const years = new Map();
        for (const s of list) {
          const found = new Set();
          s.amounts.forEach((a, i) => entryStands(text, a) && found.add(i));
          if (!years.has(s.priceYear)) {
            const inText = findNewYear(withoutLinkTexts(got.text, got.links), s.priceYear) ?? (got.title ? findNewYear(got.title, s.priceYear) : null);
            const inLink = inText ? null : findNewYearLink(got.links, s.priceYear);
            // A linked PDF named for a newer price year counts as it is; a linked web page must show prices (round two).
            years.set(s.priceYear, inText ? { ...inText, source: url } : inLink && isPdfUrl(inLink.link) ? { ...inLink, source: url } : inLink ? { pending: { ...inLink, source: url } } : null);
          }
          const y = years.get(s.priceYear);
          if (y?.pending) push(linkHits, y.pending.link, { campus: s.campus, hit: y.pending });
          reads.set(`${s.campus} ${url}`, { url, ok: true, found, newYear: y?.pending ? null : y, changed });
        }
      } else {
        for (const s of list) reads.set(`${s.campus} ${url}`, { url, ok: false, reason: got.error ?? `HTTP ${got.status}`, found: new Set() });
      }
      tick();
    },
  });
  const probeTask = ([url, list]) => ({
    url,
    run: async () => {
      const got = await read(url);
      // A redirect back to this year's list (or anywhere without the new year in it) is not a new list.
      const landed = got.finalUrl ?? url;
      for (const s of list) {
        const year = s.priceYear + 1;
        if (!landed.includes(String(year)) || landed === s.pricesUrl) continue;
        let hit = null;
        if (isPdfUrl(url)) {
          if (/pdf/i.test(got.contentType ?? '') && (got.ok || got.noPdfReader)) hit = { year, snippet: `Aynı adresin ${year} yılı dosyası var`, link: landed };
        } else if (got.ok && currencyAmountCount(got.text) >= MIN_PRICED_AMOUNTS) {
          const y = findNewYear(got.text, s.priceYear);
          if (y) hit = { ...y, link: landed };
        }
        if (hit && !extra.has(s.campus)) extra.set(s.campus, { ...hit, source: url });
      }
      tick();
    },
  });
  await politeQueue([...[...byUrl].map(sourceTask), ...[...probeUrls].map(probeTask)], { concurrency, delayMs, sleep });

  // Round two: linked web pages that name a newer year count only when they show prices.
  total += linkHits.size;
  const linkTask = ([url, hits]) => ({
    url,
    run: async () => {
      const got = await read(url);
      if (got.ok && currencyAmountCount(got.text) >= MIN_PRICED_AMOUNTS) for (const h of hits) if (!extra.has(h.campus)) extra.set(h.campus, h.hit);
      tick();
    },
  });
  await politeQueue([...linkHits].map(linkTask), { concurrency, delayMs, sleep });

  const items = sheets.map((s) => {
    const r = isManual(s) ? [] : sourcesOf(s).map((u) => reads.get(`${s.campus} ${u}`) ?? { url: u, ok: false, reason: 'not fetched', found: new Set() });
    return {
      kind: 'pricelist',
      id: `pricelist:${s.campus}`,
      campus: s.campus,
      label: s.label,
      priceYear: s.priceYear,
      currency: s.currency,
      pricesUrl: s.pricesUrl,
      pricesChecked: s.pricesChecked,
      pages: s.pages ?? [],
      ...classifyPriceList(s, r, extra.get(s.campus) ?? null),
    };
  });
  const finished = now();
  return {
    startedAt: started.toISOString(),
    finishedAt: finished.toISOString(),
    durationMs: finished.getTime() - started.getTime(),
    today,
    pdfReader,
    items,
    fingerprints,
    counts: countPriceResult(items),
  };
}

// ---- text for the CLI ----------------------------------------------------------------------------------------------

const fmtAmount = (a, currency) => `${Number(a.amount).toLocaleString('tr-TR', { minimumFractionDigits: Number.isInteger(a.amount) ? 0 : 2, maximumFractionDigits: 2 })} ${currency}`;
const pagesText = (pages) => (pages?.length ? pages.map((p) => p.path).join(', ') : 'sayfa yok');

/** The short Turkish summary of a price run (the CLI prints it after the figure summary). */
export function priceSummaryText(result, { maxRows = 40 } = {}) {
  const c = result.counts;
  const lines = [
    `Fiyat listeleri: ${c.total} kampüs, ${c.sources} kaynak, ${c.amounts} tutar`,
    `  tamam ${c.ok} · tutarı bulunamayan ${c['prices-missing']} · yeni yıl listesi ${c['new-year']} · sayfası değişen ${c['page-changed']} · okunamayan ${c.unreadable} · elle kontrol ${c.manual}`,
  ];
  if (!result.pdfReader) lines.push('  bu makinede pdftotext yok: PDF listeler okunamadı');
  const by = (s) => result.items.filter((i) => i.status === s);
  const section = (title, rows, fmt) => {
    if (!rows.length) return;
    lines.push('', `${title} (${rows.length}):`);
    for (const r of rows.slice(0, maxRows)) lines.push(...fmt(r));
    if (rows.length > maxRows) lines.push(`  ... ve ${rows.length - maxRows} tane daha (--json ile hepsi)`);
  };
  section('Tutarı okulun listesinde bulunamayan kampüsler', by('prices-missing'), (i) => [
    `- ${i.campus} (${i.priceYear}): ${i.missing.length} / ${i.amountsChecked} tutar yok; liste ${i.pricesUrl}`,
    ...i.missing.slice(0, 12).map((a) => `    ${fmtAmount(a, i.currency)}: ${a.label}`),
    ...(i.missing.length > 12 ? [`    ... ve ${i.missing.length - 12} tutar daha`] : []),
    `    sayfa: ${pagesText(i.pages)}`,
  ]);
  section('Okulun daha yeni yıl listesi var', by('new-year'), (i) => [
    `- ${i.campus}: bizde ${i.priceYear}, okulda ${i.newYear.year}${i.newYear.link ? ` (${i.newYear.link})` : ''}`,
    `    "${i.newYear.snippet}"`,
    `    sayfa: ${pagesText(i.pages)}`,
  ]);
  section('Sayfası değişen listeler (bilgi, e-posta yok)', by('page-changed'), (i) => [
    `- ${i.campus}: ${i.changes.map((ch) => `${ch.url} eklenen ${ch.addedCount ? ch.added.join(', ') : '-'}; çıkan ${ch.removedCount ? ch.removed.join(', ') : '-'}`).join(' | ')}`,
  ]);
  section('Okunamayan listeler (e-posta yok)', by('unreadable'), (i) => [`- ${i.campus}: ${i.reason}`, `    kaynak: ${i.sources.filter((s) => !s.ok).map((s) => s.url).join(', ')}`]);
  const manual = by('manual');
  if (manual.length) lines.push('', `Elle kontrol edilen listeler (${manual.length}): ${manual.map((i) => i.campus).join(', ')}`);
  return lines.join('\n');
}

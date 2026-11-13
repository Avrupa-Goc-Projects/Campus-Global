// "Rakam bekçisi", the figure watcher: for every stored fact it re-fetches the official source with a plain GET and
// checks that the stored verbatim quote still stands in it; school price lists that end soon are listed with whether
// their price page still answers. It only reports: it never edits a page or a facts file and never calls a model
// (its only imports are the plain fetch helper and the text normalisation). The CLI (scripts/watch.mjs) and the
// weekly server job (server/watch.mjs) both call runWatch() with a manifest (scripts/watch/manifest.mjs).
//
// Status of a fact:
//   ok           the quote still stands in the source (and nothing below is due)
//   changed      the source answered but the quote is not in it; the excerpt of the source nearest to the old quote
//                and the old value are kept for the person who fixes the page
//   unreachable  HTTP error, block, timeout, too large, too little text, or a PDF on a machine without pdftotext
//   due          the quote stands (or the fact is derived), but validUntil passed or ends within 30 days, or a page
//                that prints it passed its reviewBy date
//   manual       a person checks the source by hand ("elle kontrol", scripts/watch/source-rules.mjs): not fetched,
//                never counted as changed or unreachable, never in the alert e-mail (a due date still makes it due)
//
// A fact's `watch` setting (from the rules) can also name an official machine-readable copy to `read` instead of
// sourceUrl, a separator for a quote assembled from `parts`, or `pdfLayout: false`.
import { MAX_DOWNLOAD_BYTES, USER_AGENT, fetchSource, hasPdfReader } from '../engine/fetch-source.mjs';
import { attestQuote, defaultSpawn, nearestExcerpt, normalizeText, sleep as defaultSleep, today as todayIn } from '../engine/util.mjs';

export const STATUSES = ['ok', 'changed', 'unreachable', 'due', 'manual'];
/** A fact is due this many days before its validUntil. */
export const FACT_DUE_DAYS = 30;
/** A price list is listed this many days before its validUntil. */
export const PRICE_DUE_DAYS = 45;
/** Below this word overlap a changed quote is probably not on the page at all (moved, or loaded by script). */
export const LOW_OVERLAP = 0.5;

const DAY = 86_400_000;
const daysBetween = (fromIso, toIso) => Math.round((Date.parse(`${toIso}T00:00:00Z`) - Date.parse(`${fromIso}T00:00:00Z`)) / DAY);

/** Why a fact is due on `today`: `[{ kind: 'expired'|'expires-soon', validUntil, daysLeft } | { kind: 'page-review', path, reviewBy }]`. */
export function dueReasons(item, today) {
  const out = [];
  if (item.validUntil) {
    const daysLeft = daysBetween(today, item.validUntil);
    if (daysLeft < 0) out.push({ kind: 'expired', validUntil: item.validUntil, daysLeft });
    else if (daysLeft <= FACT_DUE_DAYS) out.push({ kind: 'expires-soon', validUntil: item.validUntil, daysLeft });
  }
  for (const p of item.pages ?? []) {
    if (p.reviewBy && p.reviewBy < today) out.push({ kind: 'page-review', path: p.path, reviewBy: p.reviewBy });
  }
  return out;
}

/** `{ daysLeft, expired }` when a price list ends within PRICE_DUE_DAYS or has ended, else null. */
export function priceDue(sheet, today) {
  const daysLeft = daysBetween(today, sheet.validUntil);
  return daysLeft <= PRICE_DUE_DAYS ? { daysLeft, expired: daysLeft < 0 } : null;
}

/**
 * Text for the loose quote check. Layout is not a changed figure, so it is dropped: all whitespace, table separators
 * ("|"), dot leaders of a PDF table of contents, a word broken at a line end ("Semes- ter"), and letter case. Words,
 * digits, punctuation and their order must still match exactly. Applied to the quote and the source alike.
 */
export const looseText = (s) =>
  normalizeText(s)
    .replace(/(?:\.\s*){3,}/g, ' ')
    .replace(/(\p{L})-\s+(\p{Ll})/gu, '$1$2')
    .replace(/[\s|]+/g, '')
    .toLocaleLowerCase('en');

/**
 * True when `quote` stands in `text`: verbatim after normalisation (the engine's attestation), or after looseText()
 * on both sides. Table cells are where most quotes come from, and a plain GET often glues two cells together
 * ("Applicants145,085" for the stored "Applicants 145,085") or a person wrote them with " | " between.
 */
export function quoteStands(text, quote, { parts } = {}) {
  if (parts && String(quote).includes(parts)) {
    const all = String(quote).split(parts).map((p) => p.trim());
    return all.every((p) => p.length >= 12) && all.every((p) => quoteStands(text, p));
  }
  if (String(quote).length >= 12 && String(text).includes(quote)) return true; // fast path, no copy of a large text
  if (attestQuote(text, quote).found) return true;
  const q = looseText(quote);
  return q.length >= 10 && looseText(text).includes(q);
}

/** The URL the watcher reads for a fact: the official copy its rule names, else its sourceUrl. */
export const readUrlOf = (item) => item.watch?.read ?? item.sourceUrl;
/** True when a person checks the fact's source by hand. */
export const isManual = (item) => item.watch?.mode === 'manual';

/** Share (0 to 1) of the quote's distinct words of 3+ letters that occur anywhere in the text: low = page is about something else or loads its content by script. */
export function wordOverlap(text, quote) {
  const words = [...new Set(normalizeText(quote).toLocaleLowerCase('en').split(/[^\p{L}\p{N}]+/u).filter((w) => w.length > 2))];
  if (!words.length) return 0;
  const t = normalizeText(text).toLocaleLowerCase('en');
  return Math.round((words.filter((w) => t.includes(w)).length / words.length) * 100) / 100;
}

/**
 * The status of one fact from the fetch result of its source (`got` as fetchSource returns it; ignored for a
 * derived fact). Returns `{ status, due, reason?, httpStatus?, noPdfReader?, excerpt? }`.
 */
export function classifyFact(item, got, today) {
  const due = dueReasons(item, today);
  const quiet = due.length ? 'due' : 'ok';
  if (item.derived) return { status: quiet, due };
  if (isManual(item)) return { status: due.length ? 'due' : 'manual', due, manual: true, reason: item.watch.reason ?? '' };
  if (!got?.ok) return { status: 'unreachable', due, reason: got?.error ?? 'not fetched', httpStatus: got?.status ?? 0, ...(got?.noPdfReader ? { noPdfReader: true } : {}) };
  if (quoteStands(got.text, item.quote, { parts: item.watch?.parts })) return { status: quiet, due };
  return { status: 'changed', due, excerpt: nearestExcerpt(got.text, item.quote), overlap: wordOverlap(got.text, item.quote) };
}

/** A GET that only looks at the status of a price page (the body is not read). Never throws. */
export async function probeUrl(url, { fetch = globalThis.fetch, timeoutMs = 30_000 } = {}) {
  try {
    const res = await fetch(url, { redirect: 'follow', headers: { 'user-agent': USER_AGENT, accept: 'text/html,application/pdf;q=0.9,*/*;q=0.5' }, signal: AbortSignal.timeout(timeoutMs) });
    await res.body?.cancel?.().catch(() => undefined);
    return res.status === 200 ? { ok: true, status: 200 } : { ok: false, status: res.status, error: `HTTP ${res.status}` };
  } catch (e) {
    return { ok: false, status: 0, error: `network error: ${e.message}` };
  }
}

const hostOf = (url) => {
  try {
    return new URL(url).host;
  } catch {
    return url;
  }
};

/**
 * Runs `tasks` ([{ url, run: async () => void }]) politely: one request per host at a time with `delayMs` between
 * two requests to the same host, at most `concurrency` hosts at once.
 */
export async function politeQueue(tasks, { concurrency = 4, delayMs = 1500, sleep = defaultSleep } = {}) {
  const byHost = new Map();
  for (const t of tasks) {
    const h = hostOf(t.url);
    if (!byHost.has(h)) byHost.set(h, []);
    byHost.get(h).push(t);
  }
  // Busiest hosts first, so the run is not left waiting on one long host queue at the end.
  const queues = [...byHost.values()].sort((a, b) => b.length - a.length);
  let next = 0;
  const worker = async () => {
    while (next < queues.length) {
      const queue = queues[next++];
      for (let i = 0; i < queue.length; i++) {
        if (i > 0 && delayMs > 0) await sleep(delayMs);
        await queue[i].run();
      }
    }
  };
  await Promise.all(Array.from({ length: Math.max(1, Math.min(concurrency, queues.length)) }, worker));
}

const emptyCounts = () => ({ total: 0, ok: 0, changed: 0, unreachable: 0, due: 0, manual: 0, manualSources: 0, derived: 0, noPdfReader: 0, sources: 0, prices: 0, pricesExpired: 0, pricesUnreachable: 0 });

/** Counts of a finished result (also used by the server for stored runs). */
export function countResult(items, prices) {
  const c = emptyCounts();
  const urls = new Set();
  const manualUrls = new Set();
  for (const it of items) {
    c.total++;
    c[it.status]++;
    if (it.derived) c.derived++;
    else urls.add(it.sourceUrl);
    if (it.status === 'manual') manualUrls.add(it.sourceUrl);
    if (it.noPdfReader) c.noPdfReader++;
  }
  c.sources = urls.size;
  c.manualSources = manualUrls.size;
  for (const p of prices) {
    c.prices++;
    if (p.expired) c.pricesExpired++;
    if (!p.answers?.ok) c.pricesUnreachable++;
  }
  return c;
}

/**
 * Checks every fact of the manifest (or the first `limit`) and the price lists that end soon.
 * Returns `{ startedAt, finishedAt, durationMs, today, pdfReader, manifestBuiltAt, items, prices, counts }` where
 * `items` hold every fact with its status and `prices` the due price lists with `answers` (the probe result).
 */
export async function runWatch(manifest, opts = {}) {
  const {
    fetch = globalThis.fetch,
    spawn = defaultSpawn,
    now = () => new Date(),
    limit,
    delayMs = 1500,
    retryDelayMs = 10_000,
    concurrency = 4,
    timeoutMs = 30_000,
    maxBytes = Math.min(MAX_DOWNLOAD_BYTES, 20 * 1024 * 1024),
    sleep = defaultSleep,
    onProgress,
  } = opts;
  const started = now();
  const today = opts.today ?? todayIn(() => started);
  const pdfReader = opts.pdfReader ?? (await hasPdfReader(spawn));
  const facts = Number.isInteger(limit) && limit >= 0 ? manifest.facts.slice(0, limit) : manifest.facts;

  const results = new Map();
  const byUrl = new Map();
  for (const item of facts) {
    if (item.derived || isManual(item)) {
      results.set(item.id, { ...item, ...classifyFact(item, null, today) });
      continue;
    }
    // One fetch per URL read and PDF mode (a rule may read the same PDF in reading order for some facts).
    const fetchKey = `${item.watch?.pdfLayout === false ? 'raw ' : ''}${readUrlOf(item)}`;
    if (!byUrl.has(fetchKey)) byUrl.set(fetchKey, []);
    byUrl.get(fetchKey).push(item);
  }
  const prices = [];
  for (const sheet of manifest.priceSheets ?? []) {
    const due = priceDue(sheet, today);
    if (due) prices.push({ ...sheet, kind: 'price', ...due, answers: null });
  }

  const total = byUrl.size + prices.length;
  let done = 0;
  const tick = () => onProgress?.(++done, total);
  const tasks = [
    ...[...byUrl].map(([fetchKey, items]) => ({
      url: readUrlOf(items[0]),
      run: async () => {
        const url = readUrlOf(items[0]);
        const pdfLayout = !fetchKey.startsWith('raw ');
        // The source text lives only while its own facts are checked (the server has little memory).
        const read = async () => {
          try {
            return await fetchSource(url, { fetch, spawn, timeoutMs, maxBytes, pdfReader, pdfLayout });
          } catch (e) {
            return { ok: false, status: 0, error: `could not be read: ${e.message}` };
          }
        };
        let got = await read();
        // One retry, later, for a network error or a busy server; never for a refusal (403) or a missing page.
        if (!got.ok && !got.noPdfReader && (got.status === 0 || got.status === 429 || got.status >= 500)) {
          await sleep(retryDelayMs);
          got = await read();
        }
        for (const item of items) results.set(item.id, { ...item, ...classifyFact(item, got, today) });
        tick();
      },
    })),
    ...prices.map((p) => ({
      url: p.pricesUrl,
      run: async () => {
        p.answers = await probeUrl(p.pricesUrl, { fetch, timeoutMs });
        tick();
      },
    })),
  ];
  await politeQueue(tasks, { concurrency, delayMs, sleep });

  const items = facts.map((f) => ({ kind: 'fact', ...results.get(f.id) }));
  prices.sort((a, b) => a.daysLeft - b.daysLeft || a.campus.localeCompare(b.campus));
  const finished = now();
  return {
    startedAt: started.toISOString(),
    finishedAt: finished.toISOString(),
    durationMs: finished.getTime() - started.getTime(),
    today,
    pdfReader,
    manifestBuiltAt: manifest.builtAt ?? null,
    items,
    prices,
    counts: countResult(items, prices),
  };
}

const pagesText = (pages) => (pages?.length ? pages.map((p) => p.path).join(', ') : 'sayfada token yok');
const clip = (s, n) => (String(s ?? '').length > n ? `${String(s).slice(0, n - 3)}...` : String(s ?? ''));

/** "13.11.2026 06:00" in Istanbul time. */
export const localTime = (iso, timeZone = 'Europe/Istanbul') =>
  new Date(iso).toLocaleString('tr-TR', { timeZone, day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });

/** "4 dk 12 sn" */
export function durationText(ms) {
  const s = Math.round(ms / 1000);
  return s < 60 ? `${s} sn` : `${Math.floor(s / 60)} dk ${s % 60} sn`;
}

const dueText = (d) =>
  d.kind === 'page-review' ? `${d.path} sayfasının gözden geçirme tarihi ${d.reviewBy} geçti` : d.daysLeft < 0 ? `geçerlilik ${d.validUntil} tarihinde bitti` : `geçerlilik ${d.validUntil} tarihinde bitiyor (${d.daysLeft} gün)`;

/** The short Turkish report the CLI prints. */
export function summaryText(result, { maxRows = 40 } = {}) {
  const c = result.counts;
  const lines = [
    `Rakam bekçisi: ${c.total} rakam, ${c.sources} kaynak, süre ${durationText(result.durationMs)}, başlangıç ${localTime(result.startedAt)}`,
    `  tamam ${c.ok} · değişmiş ${c.changed} · ulaşılamadı ${c.unreachable} · süresi dolan/yaklaşan ${c.due} · elle kontrol ${c.manual} (${c.manualSources} kaynak)`,
    `  fiyat listesi (${PRICE_DUE_DAYS} gün içinde bitiyor veya bitti): ${c.prices}, fiyat sayfası cevap vermiyor: ${c.pricesUnreachable}`,
  ];
  if (!result.pdfReader) lines.push(`  bu makinede pdftotext yok: ${c.noPdfReader} PDF kaynaklı rakam okunamadı`);
  const section = (title, rows, fmt) => {
    if (!rows.length) return;
    lines.push('', `${title} (${rows.length}):`);
    for (const r of rows.slice(0, maxRows)) lines.push(...fmt(r));
    if (rows.length > maxRows) lines.push(`  ... ve ${rows.length - maxRows} tane daha (--json ile hepsi)`);
  };
  const by = (s) => result.items.filter((i) => i.status === s);
  section('Değişmiş rakamlar', by('changed'), (i) => [
    `- ${i.topic}.${i.key}: ${i.value} (${i.label})`,
    `    sayfa: ${pagesText(i.pages)}`,
    `    kaynak: ${i.sourceUrl}`,
    `    eski alıntı: ${clip(i.quote, 220)}`,
    `    kaynakta en yakın: ${clip(i.excerpt, 260)}`,
    ...(i.overlap !== undefined && i.overlap < LOW_OVERLAP ? [`    not: alıntının kelimelerinin yalnız %${Math.round(i.overlap * 100)} kadarı kaynakta var; sayfa başka bir şey gösteriyor ya da içeriğini script ile yüklüyor olabilir`] : []),
  ]);
  const down = new Map();
  for (const i of by('unreachable').filter((x) => !x.noPdfReader)) {
    if (!down.has(i.sourceUrl)) down.set(i.sourceUrl, []);
    down.get(i.sourceUrl).push(i);
  }
  section('Ulaşılamayan kaynaklar', [...down.values()], (g) => [
    `- ${g[0].sourceUrl}: ${g[0].reason}`,
    `    rakam: ${g.map((i) => `${i.topic}.${i.key}`).join(', ')}`,
    `    sayfa: ${pagesText([...new Map(g.flatMap((i) => i.pages ?? []).map((p) => [p.path, p])).values()])}`,
  ]);
  const manual = new Map();
  for (const i of by('manual')) {
    if (!manual.has(i.sourceUrl)) manual.set(i.sourceUrl, []);
    manual.get(i.sourceUrl).push(i);
  }
  section('Elle kontrol (otomatik okunamayan kaynaklar; e-posta göndermez)', [...manual.values()], (g) => [
    `- ${g[0].sourceUrl}: ${g[0].reason}`,
    `    rakam: ${g.map((i) => `${i.topic}.${i.key}`).join(', ')}`,
  ]);
  section('Süresi dolan veya yaklaşan', by('due'), (i) => [`- ${i.topic}.${i.key}: ${i.value}; ${i.due.map(dueText).join('; ')}`, `    sayfa: ${pagesText(i.pages)}`]);
  section('Biten veya bitmek üzere olan fiyat listeleri', result.prices, (p) => [
    `- ${p.campus}: ${p.label}, ${p.expired ? `${p.validUntil} tarihinde bitti` : `${p.validUntil} tarihinde bitiyor (${p.daysLeft} gün)`}; fiyat sayfası ${p.answers?.ok ? '200' : `cevap vermiyor (${p.answers?.error})`}`,
    `    sayfa: ${pagesText(p.pages)}`,
  ]);
  return lines.join('\n');
}

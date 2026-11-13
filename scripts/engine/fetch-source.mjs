// Plain source fetching shared by the content engine (research, refresh) and the figure watcher (scripts/watch):
// one GET with a generic browser User-Agent, HTML turned into visible text, PDFs through `pdftotext`, CSV, JSON and
// plain text as they are, ZIP archives and Excel workbooks through scripts/engine/zip-text.mjs. No model is
// ever called here and no bot check is ever answered: a page a plain GET cannot read is a failure with a reason.
// Deliberately small in its imports (linkedom only), so the self-hosted server can bundle it.
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parseHTML } from 'linkedom';
import { defaultSpawn } from './util.mjs';
import { isZip, zipToText } from './zip-text.mjs';

export const USER_AGENT = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';
export const MIN_SOURCE_CHARS = 300;
export const MAX_DOWNLOAD_BYTES = 25 * 1024 * 1024;
const DEFAULT_TIMEOUT_MS = 40_000;

const BLOCK = new Set(['P', 'DIV', 'LI', 'UL', 'OL', 'TR', 'TABLE', 'SECTION', 'ARTICLE', 'HEADER', 'FOOTER', 'MAIN', 'NAV', 'ASIDE', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'BR', 'DT', 'DD', 'BLOCKQUOTE', 'PRE', 'FORM', 'FIGURE', 'FIGCAPTION']);
const SKIP = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEMPLATE', 'SVG', 'IFRAME', 'HEAD']);

const CELL = new Set(['TD', 'TH']);

/**
 * Title and visible text of an HTML page (with the alt text of images); block elements end a line, so the saved file
 * reads like the page. Options: `cells: true` puts a space around every table cell, so two cells never glue into one
 * number ("1-12" and "585" stay apart; the price-list watcher needs that, the figure quotes were stored without it);
 * `links: true` also returns `links: [{ href, text }]` of the page's anchors (absolute when `baseUrl` is given).
 */
export function htmlToText(html, { cells = false, links: wantLinks = false, baseUrl } = {}) {
  // "--!>" ends a comment in HTML (a browser shows what follows); linkedom would read on to the next "-->" (mfa.gov.tr).
  const { document } = parseHTML(String(html).replace(/--!>/g, '-->'));
  const title = (document.querySelector('title')?.textContent ?? '').replace(/\s+/g, ' ').trim();
  const walk = (node) => {
    if (node.nodeType === 3) return node.textContent ?? '';
    if (node.nodeType !== 1) return '';
    const tag = String(node.tagName).toUpperCase();
    if (SKIP.has(tag)) return '';
    // A chart drawn as an image often carries its figures in the alt text (nces.ed.gov College Navigator).
    if (tag === 'IMG') return node.getAttribute('alt')?.trim() ? `\n${node.getAttribute('alt').trim()}\n` : '';
    const inner = [...node.childNodes].map(walk).join('');
    if (cells && CELL.has(tag)) return ` ${inner} `;
    return BLOCK.has(tag) ? `\n${inner}\n` : inner;
  };
  // The whole document, not only <body>: linkedom leaves the rest of a page outside <html> after some broken markup
  // (tum.de), and that text is still on the page. <head> is skipped by the walker.
  const text = [...document.childNodes].map(walk).join('\n')
    .split('\n')
    .map((l) => l.replace(/[ \t ]+/g, ' ').trim())
    .filter(Boolean)
    .join('\n');
  if (!wantLinks) return { title, text };
  const links = [];
  for (const a of document.querySelectorAll('a[href]')) {
    let href = String(a.getAttribute('href') ?? '').trim();
    if (!href || /^(?:#|javascript:|mailto:|tel:)/i.test(href)) continue;
    try {
      href = baseUrl ? new URL(href, baseUrl).href : href;
    } catch {
      continue;
    }
    links.push({ href, text: (a.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 200) });
  }
  return { title, text, links };
}

function decode(buf, contentType) {
  let label = /charset=["']?([\w-]+)/i.exec(contentType ?? '')?.[1];
  if (!label) label = /charset=["']?([\w-]+)/i.exec(buf.subarray(0, 4000).toString('latin1'))?.[1];
  try {
    return new TextDecoder(label ?? 'utf-8').decode(buf);
  } catch {
    return buf.toString('utf8');
  }
}

/**
 * The body of a response, at most `maxBytes`: `{ buf }` or `{ tooLarge: true }`. A declared Content-Length over the
 * limit is refused before reading; a streamed body is cut off as soon as it passes the limit.
 */
async function readCapped(res, maxBytes) {
  const declared = Number(res.headers?.get?.('content-length'));
  if (Number.isFinite(declared) && declared > maxBytes) {
    await res.body?.cancel?.().catch(() => undefined);
    return { tooLarge: true };
  }
  const reader = res.body?.getReader?.();
  if (!reader) {
    const buf = Buffer.from(await res.arrayBuffer());
    return buf.length > maxBytes ? { tooLarge: true } : { buf };
  }
  const chunks = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > maxBytes) {
      await reader.cancel().catch(() => undefined);
      return { tooLarge: true };
    }
    chunks.push(Buffer.from(value));
  }
  return { buf: Buffer.concat(chunks) };
}

const PLAIN_TEXT = /^(?:text\/(?:plain|csv|tab-separated-values)|application\/(?:json|[\w.+-]+\+json|csv))\b/i;
const PLAIN_EXT = /\.(?:csv|tsv|txt|json)$/i;
const looksPdf = (url, contentType) => /pdf/i.test(contentType) || /\.pdf(?:[?#]|$)/i.test(url);

/**
 * One plain GET. Returns `{ ok, status, text, title, contentType, error?, noPdfReader? }`; never throws.
 * Options: `timeoutMs` (default 40 s), `maxBytes` (default 25 MB), `pdfReader` (false: a PDF is not downloaded and
 * comes back as `{ ok: false, noPdfReader: true }`, for a machine without pdftotext), `pdfLayout` (false: pdftotext
 * in reading order instead of `-layout`, for a table whose cells wrap over several lines), `cells` and `links` (passed
 * to htmlToText for an HTML page; with `links` the result carries `links`). `finalUrl` is set when a redirect led
 * elsewhere.
 */
export async function fetchSource(url, { fetch = globalThis.fetch, spawn = defaultSpawn, tmpDir = tmpdir(), timeoutMs = DEFAULT_TIMEOUT_MS, maxBytes = MAX_DOWNLOAD_BYTES, pdfReader = true, pdfLayout = true, cells = false, links = false } = {}) {
  let res;
  try {
    res = await fetch(url, {
      redirect: 'follow',
      headers: { 'user-agent': USER_AGENT, accept: 'text/html,application/xhtml+xml,application/pdf;q=0.9,*/*;q=0.5', 'accept-language': 'en,tr;q=0.8,de;q=0.6' },
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch (e) {
    const cause = e.cause?.code ?? e.cause?.message;
    return { ok: false, status: 0, error: `network error: ${e.message}${cause ? ` (${cause})` : ''}` };
  }
  if (!res.ok) {
    await res.body?.cancel?.().catch(() => undefined);
    return { ok: false, status: res.status, error: `HTTP ${res.status}` };
  }
  const contentType = res.headers.get('content-type') ?? '';
  if (!pdfReader && looksPdf(url, contentType)) {
    await res.body?.cancel?.().catch(() => undefined);
    return { ok: false, status: res.status, contentType, noPdfReader: true, error: 'PDF source, but pdftotext is not installed on this machine', ...(res.url && res.url !== url ? { finalUrl: res.url } : {}) };
  }
  let read;
  try {
    read = await readCapped(res, maxBytes);
  } catch (e) {
    return { ok: false, status: res.status, error: `network error: ${e.message}` };
  }
  if (read.tooLarge) return { ok: false, status: res.status, error: `download is larger than ${maxBytes} bytes` };
  const { buf } = read;
  const pdfMagic = buf.subarray(0, 5).toString('latin1') === '%PDF-';
  // A PDF address that answers with a web page is a block or an error page, not a broken PDF (dokuman.osym.gov.tr).
  if (!pdfMagic && /\.pdf(?:[?#]|$)/i.test(url) && /html/i.test(contentType)) {
    let pageTitle = '';
    try {
      pageTitle = htmlToText(decode(buf, contentType)).title;
    } catch {
      // the reason below is enough
    }
    return { ok: false, status: res.status, contentType, error: `the PDF address answered with a web page${pageTitle ? ` ("${pageTitle.slice(0, 80)}")` : ''}` };
  }
  const isPdf = looksPdf(url, contentType) || pdfMagic;
  if (isPdf && !pdfReader) return { ok: false, status: res.status, contentType, noPdfReader: true, error: 'PDF source, but pdftotext is not installed on this machine' };
  let title;
  let text;
  let pageLinks;
  let minChars = MIN_SOURCE_CHARS; // an HTML page this short is a script shell or a block page; data files may be short
  if (isPdf) {
    const dir = mkdtempSync(join(tmpDir, 'cg-pdf-'));
    try {
      const file = join(dir, 'source.pdf');
      writeFileSync(file, buf);
      // Awaited so an async spawn (the server's, which must not block the lead endpoint) works as well as the sync default.
      const r = await spawn('pdftotext', [...(pdfLayout ? ['-layout'] : []), file, '-']);
      if (r.error || r.status !== 0) {
        const missing = r.error?.code === 'ENOENT' || /ENOENT/.test(String(r.error?.message ?? ''));
        const why = String(r.error?.message ?? r.stderr ?? `exit ${r.status}`).trim().split('\n')[0].slice(0, 160);
        return { ok: false, status: res.status, ...(missing ? { noPdfReader: true } : {}), error: `pdftotext failed: ${why}` };
      }
      text = r.stdout;
      title = decodeURIComponent(new URL(url).pathname.split('/').filter(Boolean).pop() ?? 'document.pdf');
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  } else if (isZip(buf)) {
    try {
      text = zipToText(buf);
    } catch (e) {
      return { ok: false, status: res.status, contentType, error: `archive could not be read: ${e.message}` };
    }
    title = decodeURIComponent(new URL(url).pathname.split('/').filter(Boolean).pop() ?? 'archive.zip');
    minChars = 12;
  } else if (PLAIN_TEXT.test(contentType) || (!/html|xml/i.test(contentType) && PLAIN_EXT.test(new URL(url).pathname))) {
    text = decode(buf, contentType);
    title = decodeURIComponent(new URL(url).pathname.split('/').filter(Boolean).pop() ?? 'data');
    minChars = 12;
  } else {
    try {
      ({ title, text, links: pageLinks } = htmlToText(decode(buf, contentType), { cells, links, baseUrl: res.url || url }));
    } catch (e) {
      return { ok: false, status: res.status, contentType, error: `page could not be read as HTML: ${e.message}` };
    }
  }
  if (text.trim().length < minChars) return { ok: false, status: res.status, contentType, error: `too little text (${text.trim().length} characters; probably a script-only or blocked page)` };
  return { ok: true, status: res.status, contentType, title, text, ...(pageLinks ? { links: pageLinks } : {}), ...(res.url && res.url !== url ? { finalUrl: res.url } : {}) };
}

/** True when `pdftotext` can be started on this machine. */
export async function hasPdfReader(spawn = defaultSpawn) {
  const r = await spawn('pdftotext', ['-v']);
  return !(r.error && (r.error.code === 'ENOENT' || /ENOENT/.test(String(r.error.message))));
}

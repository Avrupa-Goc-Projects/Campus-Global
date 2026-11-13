// lighthouse: mobile lab budget check on the four template pages (plan sections 11.7 and 14, [C#24]).
//
// Usage: node scripts/lighthouse.mjs --base http://127.0.0.1:8790 [--paths /,/dil-okullari/malta/,/universite/,/iletisim/]
//        [--budget-lcp-ms 2500] [--budget-cls 0.1] [--budget-js-kb 80] [--budget-lcp-image-kb 120]
//        [--json out.json]            write the measured metrics
//        [--from-metrics file.json]   skip Chrome and judge saved metrics (used by the fixtures)
// Needs a Chrome or Chromium install (chrome-launcher finds it). It runs headless Lighthouse with the default
// mobile emulation and simulated slow-4G throttling: a lab measurement, not a UI test.
// Budgets: LCP at most 2.5 s, CLS at most 0.1, total JS at most 80 KB gzip, LCP image at most 120 KB.
import { readFileSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { Reporter, isMain, parseArgs } from './lib/common.mjs';

export const DEFAULT_PATHS = ['/', '/dil-okullari/malta/', '/universite/', '/iletisim/'];
export const DEFAULT_BUDGET = { lcpMs: 2500, cls: 0.1, jsKb: 80, lcpImageKb: 120 };

/** Judges `[{ path, lcpMs, cls, jsKbGz, lcpImageKb }]` against the budget. `null` metrics are reported as FAIL (not measured). */
export function evaluate(measured, budget = DEFAULT_BUDGET, rep = new Reporter('lighthouse')) {
  for (const m of measured) {
    const over = (value, max, label, unit) => {
      if (value === null || value === undefined) rep.fail(m.path, `${label} was not measured`);
      else if (value > max) rep.fail(m.path, `${label} ${value}${unit} is over the budget of ${max}${unit}`);
    };
    over(m.lcpMs, budget.lcpMs, 'LCP', ' ms');
    over(m.cls, budget.cls, 'CLS', '');
    over(m.jsKbGz, budget.jsKb, 'JS', ' KB gzip');
    // A text-only LCP has no image: that is `lcpImageKb: 0`, not a miss. `null` means the image could not be sized.
    if (m.lcpImageKb === null) rep.warn(m.path, 'LCP image size could not be determined');
    else over(m.lcpImageKb, budget.lcpImageKb, 'LCP image', ' KB');
  }
  return rep;
}

const walkDetails = (value, visit) => {
  if (Array.isArray(value)) value.forEach((v) => walkDetails(v, visit));
  else if (value && typeof value === 'object') {
    visit(value);
    Object.values(value).forEach((v) => walkDetails(v, visit));
  }
};

/** Pulls the LCP element's `src` out of the node snippet that the LCP audits carry. Returns null for a non-image LCP. */
export function lcpImageUrl(lhr, pageUrl) {
  for (const id of ['lcp-discovery-insight', 'lcp-breakdown-insight', 'largest-contentful-paint-element']) {
    let snippet = null;
    walkDetails(lhr.audits?.[id]?.details, (o) => {
      if (!snippet && o.type === 'node' && typeof o.snippet === 'string') snippet = o.snippet;
    });
    if (!snippet) continue;
    const src = snippet.match(/\ssrc="([^"]+)"/)?.[1];
    return src ? new URL(src, pageUrl).href : null;
  }
  return null;
}

const identity = { headers: { 'accept-encoding': 'identity' } };

/** Gzip size in KB of every script the page loaded (requests are re-fetched uncompressed and gzipped here, so a host without compression is judged fairly). */
async function jsKbGz(lhr) {
  const items = lhr.audits?.['network-requests']?.details?.items ?? [];
  const urls = [...new Set(items.filter((i) => i.resourceType === 'Script').map((i) => i.url))];
  let bytes = 0;
  for (const url of urls) {
    const res = await fetch(url, identity);
    if (res.ok) bytes += gzipSync(Buffer.from(await res.arrayBuffer())).length;
  }
  return Math.round((bytes / 1024) * 10) / 10;
}

async function imageKb(url) {
  if (url === null) return 0;
  const res = await fetch(url, identity);
  return res.ok ? Math.round(((await res.arrayBuffer()).byteLength / 1024) * 10) / 10 : null;
}

export async function measurePage(lhr, pageUrl) {
  return {
    path: new URL(pageUrl).pathname,
    lcpMs: Math.round(lhr.audits['largest-contentful-paint']?.numericValue ?? NaN) || null,
    cls: Math.round((lhr.audits['cumulative-layout-shift']?.numericValue ?? NaN) * 1000) / 1000,
    jsKbGz: await jsKbGz(lhr),
    lcpImageKb: await imageKb(lcpImageUrl(lhr, pageUrl)),
  };
}

async function measureAll(base, paths) {
  const { default: lighthouse } = await import('lighthouse');
  const chromeLauncher = await import('chrome-launcher');
  const chrome = await chromeLauncher.launch({ chromeFlags: ['--headless=new', '--no-sandbox', '--disable-gpu'] });
  const out = [];
  try {
    for (const path of paths) {
      const url = new URL(path, base).href;
      const run = await lighthouse(url, { port: chrome.port, output: 'json', logLevel: 'error', onlyCategories: ['performance'] });
      const m = await measurePage(run.lhr, url);
      out.push(Number.isNaN(m.cls) ? { ...m, cls: null } : m);
      console.log(`measured ${path}: LCP ${m.lcpMs} ms, CLS ${m.cls}, JS ${m.jsKbGz} KB gz, LCP image ${m.lcpImageKb} KB`);
    }
  } finally {
    chrome.kill();
  }
  return out;
}

if (isMain(import.meta.url)) {
  const { flags } = parseArgs(process.argv.slice(2), {
    strings: ['base', 'paths', 'json', 'from-metrics', 'budget-lcp-ms', 'budget-cls', 'budget-js-kb', 'budget-lcp-image-kb'],
  });
  if (!flags.base && !flags['from-metrics']) {
    console.error('usage: node scripts/lighthouse.mjs --base URL [--paths a,b] [--json out.json] | --from-metrics file.json');
    process.exit(2);
  }
  const budget = {
    lcpMs: Number(flags['budget-lcp-ms'] ?? DEFAULT_BUDGET.lcpMs),
    cls: Number(flags['budget-cls'] ?? DEFAULT_BUDGET.cls),
    jsKb: Number(flags['budget-js-kb'] ?? DEFAULT_BUDGET.jsKb),
    lcpImageKb: Number(flags['budget-lcp-image-kb'] ?? DEFAULT_BUDGET.lcpImageKb),
  };
  const measured = flags['from-metrics']
    ? JSON.parse(readFileSync(flags['from-metrics'], 'utf8'))
    : await measureAll(flags.base, flags.paths ? String(flags.paths).split(',') : DEFAULT_PATHS);
  if (flags.json) writeFileSync(flags.json, `${JSON.stringify(measured, null, 2)}\n`);
  process.exit(evaluate(measured, budget).finish(`${measured.length} page(s) within budget (mobile lab)`));
}

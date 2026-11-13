// check-placeholders: client-data gap report (preview) and leak gate (production). Plan section 14, decision U1.
//
// Usage: node scripts/check-placeholders.mjs [dist] [--env production|preview]
// Preview:    never fails on a gap. Collects the keys of <meta name="cg-gaps"> and of every [data-gap]
//             attribute (chrome chips and Ph both emit them), counts [data-sample] markers and sample
//             images, and writes dist/_gaps.json, the client TODO report.
// Production: fails on any gap key, any [data-gap] / [data-sample] / [data-preview] marker, any image URL that
//             contains "/sample-", any dist/_astro/sample-* file, the visible chip text "[veri:" and any
//             preview-only meta (cg-prod-robots, cg-gaps, any other cg-*).
import { readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { Reporter, htmlFiles, isMain, parseArgs, parsePage, resolveEnv, walkFiles } from './lib/common.mjs';

const SAMPLE_URL = /\/sample-[A-Za-z0-9._-]+\.(?:jpe?g|png|webp|avif|gif|svg)/g;
const SAMPLE_TEST = new RegExp(SAMPLE_URL.source);

/** Gap and sample facts of one parsed page. */
export function scanPage(document, html) {
  const metaKeys = (document.querySelector('meta[name="cg-gaps"]')?.getAttribute('content') ?? '')
    .split(',').map((k) => k.trim()).filter(Boolean);
  const attrKeys = [...document.querySelectorAll('[data-gap]')].map((el) => el.getAttribute('data-gap')).filter(Boolean);
  return {
    metaKeys,
    attrKeys,
    samples: document.querySelectorAll('[data-sample]').length,
    previewMarkers: document.querySelectorAll('[data-preview]').length,
    cgMetas: [...document.querySelectorAll('meta[name^="cg-"]')].map((m) => m.getAttribute('name')),
    sampleImages: [...new Set(html.match(SAMPLE_URL) ?? [])],
    chipText: html.includes('[veri:'),
  };
}

export function run(distArg, opts = {}) {
  const dist = resolve(distArg);
  const env = opts.env ?? resolveEnv({});
  const rep = new Reporter('check-placeholders');
  const files = htmlFiles(dist);
  if (files.length === 0) rep.fail(dist, 'no .html files found (did the build run?)');
  const keys = new Map();
  const pages = {};
  let samples = 0;
  let sampleImages = 0;
  for (const file of files) {
    const { document, html } = parsePage(file.abs);
    const scan = scanPage(document, html);
    const pageKeys = [...new Set([...scan.metaKeys, ...scan.attrKeys])].sort();
    for (const k of pageKeys) keys.set(k, [...(keys.get(k) ?? []), file.path]);
    samples += scan.samples;
    sampleImages += scan.sampleImages.length;
    if (pageKeys.length || scan.samples || scan.sampleImages.length) {
      pages[file.path] = { gaps: pageKeys, samples: scan.samples, sampleImages: scan.sampleImages };
    }
    if (env === 'production') {
      for (const k of pageKeys) rep.fail(file.rel, `gap key "${k}" in a production build`);
      if (scan.samples) rep.fail(file.rel, `${scan.samples} sample marker(s) (data-sample) in a production build`);
      if (scan.previewMarkers) rep.fail(file.rel, `${scan.previewMarkers} preview marker(s) (data-preview) in a production build`);
      for (const u of scan.sampleImages) rep.fail(file.rel, `sample image URL in a production build: ${u}`);
      for (const m of scan.cgMetas) rep.fail(file.rel, `preview-only meta "${m}" in a production build`);
      if (scan.chipText) rep.fail(file.rel, 'visible "[veri:" chip text in a production build');
    }
  }
  if (env === 'production') {
    for (const abs of walkFiles(join(dist, '_astro')).filter((f) => /\/sample-[^/]+$/.test(f))) {
      rep.fail(abs.slice(dist.length + 1), 'sample asset shipped in a production build');
    }
    for (const abs of walkFiles(dist).filter((f) => /\.(css|js|json|xml)$/.test(f))) {
      if (SAMPLE_TEST.test(readFileSync(abs, 'utf8'))) rep.fail(abs.slice(dist.length + 1), 'references a sample image');
    }
  } else if (opts.writeReport !== false) {
    const report = {
      env,
      keyCount: keys.size,
      keys: [...keys].sort(([a], [b]) => a.localeCompare(b)).map(([key, paths]) => ({ key, pages: [...new Set(paths)] })),
      sampleMarkers: samples,
      sampleImages,
      pages,
    };
    writeFileSync(join(dist, '_gaps.json'), `${JSON.stringify(report, null, 2)}\n`);
  }
  return { rep, pages: files.length, keyCount: keys.size, samples };
}

if (isMain(import.meta.url)) {
  const { flags, positional } = parseArgs(process.argv.slice(2), { strings: ['env'] });
  const env = resolveEnv(flags);
  const out = run(positional[0] ?? 'dist', { env });
  const extra = env === 'preview' ? `, ${out.keyCount} gap key(s) written to _gaps.json, ${out.samples} sample marker(s)` : '';
  process.exit(out.rep.finish(`${out.pages} page(s) checked (${env})${extra}`));
}

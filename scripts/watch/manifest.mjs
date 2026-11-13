// The figure watcher's input ("watch manifest"): every stored fact with its verbatim quote, source and watcher setting
// (scripts/watch/source-rules.mjs), every school price list with its validity, price page, price year and amounts
// (for the price-list watcher, scripts/watch/prices.mjs, rules in price-rules.mjs), and the site paths of
// the pages that print each one. Built from the source tree (facts files, price sheets, page front matter, token
// usage), so the server, which has no source tree, reads the manifest of the release it runs (server/build.mjs writes
// it next to app.mjs). No network, no model.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { FACTS_DIR, loadFacts } from '../../src/lib/facts-data.mjs';
import { campusPageOf } from '../lib/price-sheets.mjs';
import { splitPage, tokenUsage } from '../lib/facts-scan.mjs';
import { watchRuleFor } from './source-rules.mjs';
import { priceRuleFor } from './price-rules.mjs';
import { sheetAmounts } from './prices.mjs';

export const MANIFEST_VERSION = 1;
export const MANIFEST_FILE = 'watch-manifest.json';

/** Pages that never reach the public site: their usage is not reported. */
const HIDDEN_PATH = /^\/(?:fixture|dev)\//;

/** `{ path, reviewBy }` of a page file from its front matter (path null when it has none). */
export function pageInfo(text) {
  const { frontmatter } = splitPage(text);
  const path = /^path:[ \t]*['"]?([^'"\s#]+)/m.exec(frontmatter)?.[1] ?? null;
  const reviewBy = /^reviewBy:[ \t]*['"]?(\d{4}-\d{2}-\d{2})/m.exec(frontmatter)?.[1] ?? null;
  return { path, reviewBy };
}

const readJson = (file) => {
  try {
    return JSON.parse(readFileSync(file, 'utf8'));
  } catch {
    return null;
  }
};

/**
 * Reads the tree under `root` and returns the manifest. Throws when a facts file is invalid (the facts gate would
 * fail the build anyway).
 */
export function buildManifest(root = process.cwd(), { now = () => new Date() } = {}) {
  const base = resolve(root);
  const { topics, errors } = loadFacts(join(base, FACTS_DIR));
  if (errors.length) throw new Error(`facts files are invalid: ${errors.slice(0, 3).join('; ')}`);
  const usage = tokenUsage(base, topics);
  const pageCache = new Map();
  const pageOf = (rel) => {
    if (!pageCache.has(rel)) {
      const abs = join(base, rel);
      const info = existsSync(abs) ? pageInfo(readFileSync(abs, 'utf8')) : { path: null, reviewBy: null };
      pageCache.set(rel, info.path && !HIDDEN_PATH.test(info.path) ? { path: info.path, file: rel, ...(info.reviewBy ? { reviewBy: info.reviewBy } : {}) } : null);
    }
    return pageCache.get(rel);
  };
  const pagesOf = (files) => files.map(pageOf).filter(Boolean).sort((a, b) => a.path.localeCompare(b.path));

  const facts = [];
  for (const t of [...topics.values()].sort((a, b) => a.topic.localeCompare(b.topic))) {
    for (const it of t.items) {
      facts.push({
        id: `fact:${t.topic}.${it.key}`,
        topic: t.topic,
        key: it.key,
        label: it.label,
        value: it.value,
        quote: it.quote,
        sourceName: it.sourceName,
        sourceUrl: it.sourceUrl,
        checked: it.checked,
        ...(it.validUntil ? { validUntil: it.validUntil } : {}),
        ...(it.key.startsWith('calc-') ? { derived: true } : {}),
        ...((rule) => (rule ? { watch: rule } : {}))(watchRuleFor({ topic: t.topic, key: it.key, sourceUrl: it.sourceUrl })),
        pages: pagesOf(usage.get(`${t.topic}.${it.key}`) ?? []),
      });
    }
  }

  const priceSheets = [];
  const sheetsDir = join(base, 'src/content/priceSheets');
  if (existsSync(sheetsDir)) {
    for (const name of readdirSync(sheetsDir).filter((n) => n.endsWith('.json')).sort()) {
      const sheet = readJson(join(sheetsDir, name));
      const campus = sheet?.campus ? readJson(join(base, 'src/content/campuses', `${sheet.campus}.json`)) : null;
      if (!sheet || !campus || !sheet.validUntil) continue;
      const page = campusPageOf(base, sheet.campus);
      const rule = priceRuleFor({ campus: sheet.campus, pricesUrl: campus.pricesUrl });
      priceSheets.push({
        id: `price:${sheet.campus}`,
        campus: sheet.campus,
        label: `${campus.cityName}: okul fiyat listesi (${campus.priceYear})`,
        pricesUrl: campus.pricesUrl,
        pricesChecked: campus.pricesChecked,
        ...(sheet.validFrom ? { validFrom: sheet.validFrom } : {}),
        validUntil: sheet.validUntil,
        ...(campus.validityNote ? { validityNote: campus.validityNote } : {}),
        pages: page ? pagesOf([page]) : [],
        // For the price-list watcher (scripts/watch/prices.mjs): our year and every amount of the sheet with its row.
        priceYear: campus.priceYear,
        currency: campus.currency,
        ...(sheet.sourceUrl && sheet.sourceUrl !== campus.pricesUrl ? { sources: [sheet.sourceUrl] } : {}),
        amounts: sheetAmounts(sheet),
        ...(rule ? { watch: rule } : {}),
      });
    }
  }
  return { version: MANIFEST_VERSION, builtAt: now().toISOString(), facts, priceSheets };
}

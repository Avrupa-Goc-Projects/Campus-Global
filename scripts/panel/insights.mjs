// "Eksikler" insights (panel v2, contract item 5): one JSON file with what the site still lacks, read by the panel
// module server/panel/eksikler.mjs. Deterministic, no network, no model. Run by the builder after each successful
// release and by `npm run insights` locally.
//
//   node scripts/panel/insights.mjs --repo <repo> --dist <built site dir> --out <json file>
//          [--today YYYY-MM-DD] [--release <id>] [--no-keywords]
// Defaults: --repo the current folder, --dist <repo>/dist, --out <dist>/_insights.json (`npm run insights`). The
// builder runs it after each release with --dist <web>/current/site --out <DATA_DIR>/insights.json (INSIGHTS_FILE).
//
// Inputs: the repo (page front matter, FAQs, stories, facts and price sheets through the watcher manifest, keyword
// targets, src/data/videoStories.ts) and the dist (_gaps.json and _seo-report.json when the gates wrote them, every
// HTML file, RELEASE.json one level up). A production build has no _gaps.json: the content gaps then come from the
// page front matter only. Sections 1-6 come from here; section 7 (Kurulum) is added by the app at render time.
import { existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { auditPage } from '../check-keywords.mjs';
import { h1Warnings } from '../check-seo.mjs';
import { isMain, parseArgs, parsePage } from '../lib/common.mjs';
import { contentPages } from '../lib/routes.mjs';
import { buildManifest } from '../watch/manifest.mjs';
import { readDist } from './dist.mjs';
import { INSIGHTS_VERSION, SECTIONS, summarize } from './item.mjs';
import { gitHead, readFaqs, readKeywordTargets, readNames, readPages, readStories } from './repo.mjs';
import { contentGaps, faqGaps, figureGaps, seoGaps, storyGaps, videoGapItems } from './sections.mjs';

const todayIso = () => new Date().toISOString().slice(0, 10);

/** `{ videoGaps, videosFor }` from the repo's src/data/videoStories.ts (Node 24 strips the types), or null. */
export async function loadVideos(root) {
  const file = join(root, 'src/data/videoStories.ts');
  if (!existsSync(file)) return null;
  try {
    const mod = await import(pathToFileURL(file).href);
    return { videoGaps: mod.videoGaps ?? [], videosFor: mod.videosFor };
  } catch (err) {
    console.warn(`WARN insights: src/data/videoStories.ts could not be loaded (${err.message}); the Video section is empty`);
    return null;
  }
}

/** Hard and soft keyword gaps per page path, for the targets that are in this dist. */
export function keywordAudit(distInfo, targets, year) {
  const out = new Map();
  for (const [path, target] of Object.entries(targets)) {
    const page = distInfo.pages.get(path);
    if (!page) continue;
    out.set(path, auditPage(parsePage(page.abs).document, target, year));
  }
  return out;
}

/**
 * Builds the insights object. `today` (YYYY-MM-DD) makes the date rules testable; `videos` can be injected.
 * `keywords: false` skips the keyword audit (the slowest part: it parses each target page).
 */
export async function buildInsights({ repo, dist, today = todayIso(), release = null, keywords = true, videos, now = () => new Date() } = {}) {
  const root = resolve(repo ?? process.cwd());
  const pages = readPages(root);
  const faqs = readFaqs(root);
  const stories = readStories(root);
  const distInfo = dist ? readDist(resolve(dist)) : null;
  let manifest = null;
  let manifestError = null;
  try {
    manifest = buildManifest(root, { now });
  } catch (err) {
    manifestError = err.message;
  }
  const vids = videos === undefined ? await loadVideos(root) : videos;
  const year = Number(today.slice(0, 4));
  const kw = distInfo && keywords ? keywordAudit(distInfo, readKeywordTargets(root), year) : null;
  const h1 = h1Warnings(contentPages(root).filter((p) => !/[\\/]_fixtures[\\/]/.test(p.file)));
  const sheetFile = (campus) => (existsSync(join(root, 'src/content/priceSheets', `${campus}.json`)) ? `src/content/priceSheets/${campus}.json` : null);

  const built = {
    icerik: contentGaps({ pages, gaps: distInfo?.gaps ?? null }),
    rakamlar: figureGaps({ manifest, pages, today, sheetFile }),
    sss: faqGaps({ pages, faqs }),
    video: videoGapItems({ pages, videos: vids, ...readNames(root) }),
    seo: seoGaps({ pages, dist: distInfo?.pages ?? null, seoReport: distInfo?.seoReport ?? null, keywordAudit: kw, h1Warnings: h1 }),
    hikayeler: storyGaps({ pages, stories }),
    kurulum: [],
  };
  const sections = SECTIONS.map((s) => ({ id: s.id, title: s.title, items: built[s.id] }));
  const rel = distInfo?.release ?? null;
  return {
    version: INSIGHTS_VERSION,
    generatedAt: now().toISOString(),
    today,
    release: { id: release ?? rel?.release ?? null, commit: rel?.commit ?? gitHead(root), builtAt: rel?.builtAt ?? null },
    inputs: {
      pages: pages.filter((p) => !p.hidden).length,
      faqs: faqs.length,
      stories: stories.length,
      distPages: distInfo?.pages.size ?? 0,
      gapsFile: Boolean(distInfo?.gaps),
      seoReport: Boolean(distInfo?.seoReport),
      keywordAudit: Boolean(kw),
      videos: Boolean(vids),
      manifestError,
    },
    summary: summarize(sections),
    sections,
  };
}

/** Writes JSON atomically (temp file + rename), so the panel never reads half a file. */
export function writeJsonAtomic(file, data) {
  const out = resolve(file);
  mkdirSync(dirname(out), { recursive: true });
  const tmp = `${out}.${process.pid}.tmp`;
  writeFileSync(tmp, `${JSON.stringify(data, null, 1)}\n`);
  renameSync(tmp, out);
  return out;
}

if (isMain(import.meta.url)) {
  const { flags } = parseArgs(process.argv.slice(2), { strings: ['repo', 'dist', 'out', 'today', 'release'] });
  const started = Date.now();
  const repo = flags.repo ?? process.cwd();
  const dist = flags.dist ?? join(repo, 'dist');
  // Default next to the gate reports (dist/ is git-ignored); the builder passes --out <DATA_DIR>/insights.json.
  const out = flags.out ?? join(dist, '_insights.json');
  if (flags.today !== undefined && !/^\d{4}-\d{2}-\d{2}$/.test(flags.today)) {
    console.error('FAIL insights: --today must be YYYY-MM-DD');
    process.exit(2);
  }
  if (!existsSync(dist)) console.warn(`WARN insights: dist ${dist} not found; the SEO section is empty and gaps come from front matter only`);
  const data = await buildInsights({ repo, dist: existsSync(dist) ? dist : null, today: flags.today, release: flags.release ?? null, keywords: !flags['no-keywords'] });
  const file = writeJsonAtomic(out, data);
  const s = data.summary;
  const per = data.sections.map((x) => `${x.id} ${s.bySection[x.id].total}`).join(', ');
  console.log(`OK insights: ${s.total} item(s) (yüksek ${s.bySeverity.yüksek}, orta ${s.bySeverity.orta}, düşük ${s.bySeverity.düşük}); ${per}; ${file} in ${((Date.now() - started) / 1000).toFixed(1)}s`);
}

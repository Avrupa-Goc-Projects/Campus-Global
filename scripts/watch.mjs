// The figure watcher on this machine: re-fetches the source of every stored fact and checks that its quote still
// stands, lists the price lists that end soon, then checks every school price list (our amounts in the school's text,
// a newer price year, page changes since the last run) and prints a short Turkish summary. Free: plain GETs, no model.
//
//   npm run watch -- [--prices] [--json] [--limit N] [--root dir] [--today YYYY-MM-DD] [--out file.json] [--state file.json]
//
//   --prices   only the price lists (no figures)
//   --state    where the price-list fingerprints of the last run are kept (default .engine/watch-prices.json, not in
//              git); the first run only records them, later runs report page-changed against them
//
// Exit code 0 even when figures or prices changed: it is a report. A person fixes the page (see README-KURULUM.md).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { isMain, parseArgs } from './lib/common.mjs';
import { runWatch, summaryText } from './watch/core.mjs';
import { buildManifest } from './watch/manifest.mjs';
import { priceSummaryText, runPriceWatch } from './watch/prices.mjs';

export const DEFAULT_STATE = '.engine/watch-prices.json';

const readState = (file) => {
  try {
    return existsSync(file) ? (JSON.parse(readFileSync(file, 'utf8')).fingerprints ?? {}) : {};
  } catch {
    return {};
  }
};

export async function main(argv = process.argv.slice(2), { fetch = globalThis.fetch, log = console.log, err = console.error, sleep } = {}) {
  const { flags } = parseArgs(argv, { strings: ['limit', 'root', 'today', 'out', 'state'] });
  const limit = flags.limit === undefined ? undefined : Number(flags.limit);
  if (limit !== undefined && (!Number.isInteger(limit) || limit < 0)) {
    err('watch: --limit must be a whole number');
    return 2;
  }
  const root = resolve(flags.root ?? process.cwd());
  const manifest = buildManifest(root);
  const progress = (what) => (flags.json ? undefined : (done, total) => (done % 25 === 0 || done === total) && err(`watch: ${what} ${done}/${total}`));
  const today = { ...(flags.today ? { today: flags.today } : {}), ...(sleep ? { sleep } : {}) };
  const result = flags.prices ? null : await runWatch(manifest, { fetch, limit, ...today, onProgress: progress('kaynak') });

  const stateFile = resolve(root, flags.state ?? DEFAULT_STATE);
  const prices = await runPriceWatch(manifest, { fetch, limit, ...today, previous: readState(stateFile), onProgress: progress('fiyat listesi') });
  mkdirSync(dirname(stateFile), { recursive: true });
  writeFileSync(stateFile, `${JSON.stringify({ savedAt: prices.finishedAt, fingerprints: prices.fingerprints }, null, 1)}\n`);

  const out = result ? { ...result, priceLists: prices } : prices;
  if (flags.out) writeFileSync(resolve(flags.out), `${JSON.stringify(out, null, 2)}\n`);
  log(flags.json ? JSON.stringify(out, null, 2) : [result ? summaryText(result) : null, priceSummaryText(prices)].filter(Boolean).join('\n\n'));
  return 0;
}

if (isMain(import.meta.url)) process.exitCode = await main();

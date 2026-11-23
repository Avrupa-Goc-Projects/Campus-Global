// Redirect pipeline (plan 12.1), a port of Avrupa Goc YAYIN/redirects.py.
//
// Reads src/data/redirects.json (162 rows of the 301 map + 22 added 2026-11-18) and the built dist/, then writes
//   dist/_redirects           `from to 301` lines (+ a slashless twin per redirect-only path)
//   dist/_redirects-report.md counts per kind, gated and conditional rows, failures
// and exits 1 when a target is not a built page, when a redirect chain or loop exists, or when the
// data is malformed.
//
// Usage: node scripts/build-redirects.mjs [distDir] [--prod|--preview] [--strict] [--rows file.json] [--lines file.json]
// Environment: DEPLOY_ENV=production behaves like --prod (default is preview); REDIRECTS_STRICT=1 behaves like --strict.
// --strict (preview only): an unbuilt redirect target fails instead of falling back to the line hub.
// Called after `astro build` through scripts/run-if-exists.mjs (package.json "build").
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const KINDS = ['ayni', 'tasi', 'birlestir', 'kosullu'];

/**
 * @typedef {{ from: string, to: string, kind: string, status: number,
 *   condition: { country: string, line: string } | null, fallback: string, note?: string }} Row
 * @typedef {{ country: string, line: string, status: string, path: string }} CountryLine
 * @typedef {{ row: Row, outcome: string, target: string | null, reason: string }} Resolved
 */

/** Path shape of the 301 map: absolute, slashed, no query or hash. */
function isPath(value) {
  return typeof value === 'string' && /^\/([a-z0-9-]+\/)*$/.test(value);
}

/** Structural validation of the rows. Returns a list of problems (empty when fine). */
export function validateRows(/** @type {Row[]} */ rows) {
  const problems = [];
  const seen = new Set();
  rows.forEach((row, i) => {
    const at = `row ${i + 1} (${row?.from})`;
    for (const key of ['from', 'to', 'fallback']) {
      if (!isPath(row[key])) problems.push(`${at}: "${key}" is not a slashed path: ${row[key]}`);
    }
    if (!KINDS.includes(row.kind)) problems.push(`${at}: unknown kind "${row.kind}"`);
    if (row.status !== 301) problems.push(`${at}: status must be 301, got ${row.status}`);
    if (row.kind === 'kosullu' && !(row.condition?.country && row.condition?.line)) {
      problems.push(`${at}: kosullu row needs condition { country, line }`);
    }
    if (row.kind !== 'kosullu' && row.condition) problems.push(`${at}: only kosullu rows carry a condition`);
    if (row.kind === 'ayni' && row.from !== row.to) problems.push(`${at}: ayni row must have from === to`);
    if (seen.has(row.from)) problems.push(`${at}: duplicate "from"`);
    seen.add(row.from);
  });
  // Planned chains, independent of what is built: a target (or fallback hub) that is itself the
  // source of a real redirect row. A gated target must not be able to hide such a data error.
  const movers = new Set(rows.filter((r) => r.from !== r.to).map((r) => r.from));
  for (const row of rows) {
    if (row.from !== row.to && movers.has(row.to)) problems.push(`${row.from}: chain, ${row.to} is itself a redirect source`);
    if (movers.has(row.fallback)) problems.push(`${row.from}: chain, fallback ${row.fallback} is itself a redirect source`);
  }
  return problems;
}

/**
 * Resolves every row against the build (plan 12.1 steps 1 to 4).
 * `strict` (preview only) turns an unbuilt `to` into a failure instead of a hub fallback, so a typo in a
 * target cannot hide as "gated" while every planned page is expected to exist.
 * @param {{ rows: Row[], countryLines: CountryLine[], isBuilt: (path: string) => boolean, prod: boolean, strict?: boolean }} input
 * @returns {{ resolved: Resolved[], failures: string[] }}
 */
export function resolveRows({ rows, countryLines, isBuilt, prod, strict = false }) {
  const failures = validateRows(rows);
  /** @type {Resolved[]} */
  const resolved = [];
  for (const row of rows) {
    let target = row.to;
    let reason = '';
    if (row.kind === 'kosullu') {
      const cl = countryLines.find((c) => c.country === row.condition?.country && c.line === row.condition?.line);
      if (!cl) {
        failures.push(`${row.from}: no countryLines row for ${JSON.stringify(row.condition)}`);
        continue;
      }
      // 2026-11-18: the target page's own `line-confirmation` data gap is the confirmation. Once the owner
      // confirms a line its page is built and the old URL follows it; countryLines.status keeps gating only
      // the destination tiles (confirming a few lines there would show a partial grid on the home page).
      // A `none` line never resolves.
      if (cl.status === 'none' || !isBuilt(row.to)) {
        target = row.fallback;
        reason = `conditional: ${cl.country}/${cl.line} is ${cl.status}${isBuilt(row.to) ? '' : ', target not built'}`;
      }
    } else if (!isBuilt(row.to)) {
      // Step 1b: a gated target (dataGaps in production) falls back to the line hub.
      target = row.fallback;
      reason = `gated: ${row.to} is not built`;
      if (strict && !prod) failures.push(`${row.from}: target ${row.to} is not a built page (strict preview)`);
    }
    if (isBuilt(row.from)) {
      // Step 2 and 4: the old URL is itself a built page, so it needs no redirect (ayni rows return 200).
      resolved.push({ row, outcome: 'page', target: null, reason: row.kind === 'ayni' ? 'ayni: own page, 200' : 'from is a built page' });
      continue;
    }
    resolved.push({ row, outcome: reason.startsWith('gated') ? 'gated' : reason ? 'fallback' : 'redirect', target, reason });
  }

  // Step 3: every emitted target must be a built page; no loop; no chain.
  const redirects = resolved.filter((r) => r.target !== null);
  const sources = new Set(redirects.map((r) => r.row.from));
  for (const { row, target } of redirects) {
    if (target === row.from) failures.push(`${row.from}: loop, the target equals the source`);
    else if (sources.has(target)) failures.push(`${row.from}: chain, ${target} is itself a redirect source`);
    else if (!isBuilt(target)) failures.push(`${row.from}: target ${target} is not a built page`);
  }
  return { resolved, failures };
}

/** `_redirects` text: one 301 per emitted row, plus the slashless twin of each redirect-only path. */
export function renderRedirects(/** @type {Resolved[]} */ resolved) {
  const lines = [];
  const redirects = resolved.filter((r) => r.target !== null).sort((a, b) => a.row.from.localeCompare(b.row.from));
  for (const { row, target } of redirects) {
    lines.push(`${row.from} ${target} 301`);
    if (row.from !== '/' && row.from.endsWith('/')) lines.push(`${row.from.slice(0, -1)} ${target} 301`);
  }
  return [
    '# Generated by scripts/build-redirects.mjs from src/data/redirects.json. Do not edit.',
    ...lines,
    '',
  ].join('\n');
}

/** Markdown report with counts per kind and per outcome (plan 12.1 step 6). */
export function renderReport({ resolved, failures, prod, redirectLines }) {
  const count = (/** @type {(r: Resolved) => boolean} */ f) => resolved.filter(f).length;
  const out = [
    '# Redirect report',
    '',
    `Mode: ${prod ? 'production' : 'preview'}. Rows: ${resolved.length}. Lines in _redirects (with slashless twins): ${redirectLines}.`,
    '',
    '| kind | rows | 301 to the planned target | 301 to a hub (gated or conditional) | own page (200, no redirect) |',
    '|---|---|---|---|---|',
  ];
  for (const kind of KINDS) {
    const rows = resolved.filter((r) => r.row.kind === kind);
    const n = (/** @type {string} */ o) => rows.filter((r) => r.outcome === o).length;
    out.push(`| ${kind} | ${rows.length} | ${n('redirect')} | ${n('gated') + n('fallback')} | ${n('page')} |`);
  }
  out.push('', `Totals: redirect ${count((r) => r.outcome === 'redirect')}, gated ${count((r) => r.outcome === 'gated')}, ` +
    `conditional fallback ${count((r) => r.outcome === 'fallback')}, own page ${count((r) => r.outcome === 'page')}.`);
  const hubbed = resolved.filter((r) => r.outcome === 'gated' || r.outcome === 'fallback');
  if (hubbed.length) {
    out.push('', '## Resolved to a line hub', '', '| from | planned target | now | outcome | reason |', '|---|---|---|---|---|');
    for (const r of hubbed) out.push(`| ${r.row.from} | ${r.row.to} | ${r.target} | ${r.outcome} | ${r.reason} |`);
  }
  out.push('', failures.length ? '## FAILURES' : '## No failures', '');
  for (const f of failures) out.push(`- ${f}`);
  return out.join('\n') + '\n';
}

function main() {
  const args = process.argv.slice(2);
  const flag = (/** @type {string} */ name) => {
    const i = args.indexOf(name);
    return i === -1 ? null : args.splice(i, 2)[1];
  };
  const rowsFile = flag('--rows') ?? join(ROOT, 'src/data/redirects.json');
  const linesFile = flag('--lines') ?? join(ROOT, 'src/data/countryLines.json');
  const prod = args.includes('--prod') || (!args.includes('--preview') && process.env.DEPLOY_ENV === 'production');
  const dist = resolve(args.find((a) => !a.startsWith('--')) ?? join(ROOT, 'dist'));
  if (!existsSync(dist)) {
    console.error(`FAIL build-redirects: dist directory not found: ${dist}`);
    process.exit(1);
  }
  const isBuilt = (/** @type {string} */ path) =>
    existsSync(join(dist, path.endsWith('/') ? `${path}index.html` : path));
  const rows = JSON.parse(readFileSync(rowsFile, 'utf8'));
  const countryLines = JSON.parse(readFileSync(linesFile, 'utf8'));
  const strict = args.includes('--strict') || process.env.REDIRECTS_STRICT === '1';
  const { resolved, failures } = resolveRows({ rows, countryLines, isBuilt, prod, strict });
  const text = renderRedirects(resolved);
  const redirectLines = text.split('\n').filter((l) => l && !l.startsWith('#')).length;
  writeFileSync(join(dist, '_redirects-report.md'), renderReport({ resolved, failures, prod, redirectLines }));
  if (failures.length) {
    console.error(`FAIL build-redirects (${failures.length}):`);
    failures.forEach((f) => console.error(`  - ${f}`));
    process.exit(1);
  }
  writeFileSync(join(dist, '_redirects'), text);
  const gatedRows = resolved.filter((r) => r.outcome === 'gated');
  for (const r of gatedRows) console.warn(`  gated: ${r.row.from} -> ${r.target} (planned ${r.row.to} is not built)`);
  const gated = gatedRows.length;
  const fallback = resolved.filter((r) => r.outcome === 'fallback').length;
  console.log(
    `OK build-redirects (${prod ? 'production' : 'preview'}): ${rows.length} rows, ${redirectLines} lines in _redirects, ` +
      `${resolved.filter((r) => r.outcome === 'page').length} own pages, ${gated} gated, ${fallback} conditional fallbacks`,
  );
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) main();

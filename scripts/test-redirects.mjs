// test-redirects: the 301 map against a running host (plan sections 13.1 and 14).
//
// Usage: node scripts/test-redirects.mjs --base http://127.0.0.1:8790 [--dist dist] [--rows src/data/redirects.json]
//        [--concurrency 8] [--limit N]
// Local run: python3 scripts/serve-dist.py 8790 dist &  then the command above.
//
// For every row of redirects.json it requests `from`, the slashless `from` and `from?utm_source=t&ref=x`.
// Expectations come from the SAME build: dist/_redirects (the rules the host applies) and the built pages,
// so preview and production, which resolve gated rows differently, are each tested against themselves.
//   - a rule exists for `from`: 301, exactly one hop, final 200, final path equals the rule target, query kept
//   - no rule, page built (`ayni` rows): `from` answers 200 at once; the slashless form takes one hop
//     (301, 307 or 308) to `from`; the query form answers 200
//   - no rule and no page: FAIL (a live URL would 404)
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { ORIGIN, Reporter, isMain, parseArgs } from './lib/common.mjs';

const QUERY = 'utm_source=t&ref=x';
const MAX_HOPS = 6;

/** `_redirects` as Map(source -> { target, status }). Dynamic (splat) rules are not used by the 301 map and are skipped. */
export function readRules(dist) {
  const file = join(dist, '_redirects');
  if (!existsSync(file)) return null;
  const rules = new Map();
  for (const line of readFileSync(file, 'utf8').split('\n')) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;
    const [from, to, status] = t.split(/\s+/);
    if (to && !/[*:]/.test(from) && !rules.has(from)) rules.set(from, { target: to, status: Number(status ?? 301) });
  }
  return rules;
}

/** Rows of `| from | planned | now | outcome | reason |` in the redirect report (hub-resolved rows only). */
export function readReportNow(dist) {
  const file = join(dist, '_redirects-report.md');
  if (!existsSync(file)) return null;
  const now = new Map();
  for (const line of readFileSync(file, 'utf8').split('\n')) {
    const cells = line.split('|').map((c) => c.trim());
    if (cells.length >= 6 && cells[1].startsWith('/') && cells[2].startsWith('/') && cells[3].startsWith('/')) now.set(cells[1], cells[3]);
  }
  return now;
}

/** What the three requests of one row must do. `variants` = [{ name, url path, expect }]. */
export function expectations(row, ctx) {
  const rule = ctx.rules.get(row.from);
  const slashless = row.from === '/' ? null : row.from.slice(0, -1);
  const built = ctx.isBuilt(row.from);
  const out = [];
  if (rule) {
    const redirect = { kind: 'redirect', status: rule.status, target: rule.target };
    out.push({ name: 'from', path: row.from, expect: redirect });
    if (slashless) {
      const twin = ctx.rules.get(slashless);
      out.push({ name: 'slashless', path: slashless, expect: twin ? { kind: 'redirect', status: twin.status, target: twin.target } : { kind: 'missing-twin' } });
    }
    out.push({ name: 'query', path: `${row.from}?${QUERY}`, expect: { ...redirect, query: true } });
  } else if (built) {
    out.push({ name: 'from', path: row.from, expect: { kind: 'page' } });
    if (slashless) out.push({ name: 'slashless', path: slashless, expect: { kind: 'slash-hop', target: row.from } });
    out.push({ name: 'query', path: `${row.from}?${QUERY}`, expect: { kind: 'page', query: true } });
  } else {
    out.push({ name: 'from', path: row.from, expect: { kind: 'dead' } });
  }
  return out;
}

/** Compares a recorded hop list with an expectation. `hops` = [{ status, path, search }], the last one is the final response. */
export function judge(hops, expect) {
  if (expect.kind === 'dead') return 'no redirect rule and no built page: this live URL would 404';
  if (expect.kind === 'missing-twin') return 'the slashless twin is missing from _redirects';
  const final = hops[hops.length - 1];
  const redirects = hops.length - 1;
  const first = hops[0];
  if (expect.kind === 'page') {
    if (redirects !== 0) return `expected 200 at once, got ${redirects} hop(s) (first status ${first.status})`;
    if (final.status !== 200) return `expected 200, got ${final.status}`;
    return null;
  }
  if (expect.kind === 'slash-hop') {
    if (![301, 307, 308].includes(first.status) || redirects !== 1) return `expected one 301/307/308 hop, got ${redirects} hop(s) starting with ${first.status}`;
    if (final.status !== 200 || final.path !== expect.target) return `expected 200 at ${expect.target}, got ${final.status} at ${final.path}`;
    return null;
  }
  if (first.status !== expect.status) return `expected first status ${expect.status}, got ${first.status}`;
  if (redirects !== 1) return `expected exactly one hop, got ${redirects}`;
  if (final.status !== 200) return `final status ${final.status}, expected 200`;
  if (final.path !== expect.target) return `final path ${final.path}, expected ${expect.target}`;
  if (expect.query && !final.search.includes(QUERY)) return `query string lost: final URL has "${final.search}"`;
  return null;
}

/** Follows redirects by hand. Locations on the canonical host are re-based on `base`, so a preview host stays on itself. */
export async function follow(base, path) {
  const hops = [];
  let url = new URL(path, base);
  for (let i = 0; i <= MAX_HOPS; i++) {
    const res = await fetch(url, { redirect: 'manual', headers: { 'user-agent': 'cg-test-redirects/1.0' } });
    hops.push({ status: res.status, path: url.pathname, search: url.search });
    await res.arrayBuffer();
    const location = res.headers.get('location');
    if (res.status < 300 || res.status >= 400 || !location) return hops;
    const next = new URL(location, url);
    url = next.origin === ORIGIN ? new URL(next.pathname + next.search, base) : next;
  }
  return hops;
}

export async function run(opts) {
  const rep = new Reporter('test-redirects');
  const dist = resolve(opts.dist ?? 'dist');
  const rows = JSON.parse(readFileSync(resolve(opts.rows ?? 'src/data/redirects.json'), 'utf8'));
  // rulesDir: where _redirects and the report sit (a self-hosted release keeps them outside the served site).
  const rulesDir = opts.rulesDir ? resolve(opts.rulesDir) : dist;
  const rules = readRules(rulesDir);
  if (rules === null) {
    rep.fail('_redirects', `not found in ${rulesDir}; run the build first (it writes _redirects)`);
    return { rep, requests: 0 };
  }
  const report = readReportNow(rulesDir);
  if (report === null) rep.warn('_redirects-report.md', 'not found, the hub resolution is not cross-checked');
  else for (const [from, now] of report) if (rules.get(from)?.target !== now) rep.fail(from, `_redirects-report.md says ${now}, _redirects says ${rules.get(from)?.target ?? '(no rule)'}`);
  const ctx = { rules, isBuilt: (p) => existsSync(join(dist, p, 'index.html')) };
  const jobs = rows.slice(0, opts.limit ?? rows.length).flatMap((row) => expectations(row, ctx).map((e) => ({ row, ...e })));
  let index = 0;
  const worker = async () => {
    while (index < jobs.length) {
      const job = jobs[index++];
      let problem;
      if (job.expect.kind === 'dead' || job.expect.kind === 'missing-twin') problem = judge([], job.expect);
      else {
        try {
          problem = judge(await follow(opts.base, job.path), job.expect);
        } catch (e) {
          problem = `request failed: ${e.cause?.code ?? e.message}`;
        }
      }
      if (problem) rep.fail(`${job.row.from} [${job.name}]`, problem);
    }
  };
  await Promise.all(Array.from({ length: opts.concurrency ?? 8 }, worker));
  return { rep, requests: jobs.length, rows: rows.length };
}

if (isMain(import.meta.url)) {
  const { flags } = parseArgs(process.argv.slice(2), { strings: ['base', 'dist', 'rows', 'concurrency', 'limit'] });
  if (!flags.base) {
    console.error('usage: node scripts/test-redirects.mjs --base URL [--dist dist] [--rows file.json]');
    process.exit(2);
  }
  const { rep, requests, rows } = await run({
    base: flags.base, dist: flags.dist, rows: flags.rows,
    concurrency: flags.concurrency ? Number(flags.concurrency) : undefined, limit: flags.limit ? Number(flags.limit) : undefined,
  });
  process.exit(rep.finish(`${rows ?? 0} row(s), ${requests} planned request(s) against ${flags.base}`));
}

import { describe, expect, it } from 'vitest';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import rows from '@/data/redirects.json';
import countryLines from '@/data/countryLines.json';
import { renderRedirects, resolveRows, validateRows } from '../scripts/build-redirects.mjs';

const APPENDIX = join(
  process.cwd(),
  '_bmad-output/planning-artifacts/astro-build/04-cg-routes-content.md',
);
const SCRIPT = join(process.cwd(), 'scripts/build-redirects.mjs');

type Row = (typeof rows)[number];
const allRows = rows as Row[];
const everything = new Set(allRows.flatMap((r) => [r.to, r.fallback, '/']));
const builtSet = (omit: string[] = [], extra: string[] = []) => {
  const set = new Set([...everything, ...extra]);
  omit.forEach((p) => set.delete(p));
  return (path: string) => set.has(path);
};
const run = (opts: { prod?: boolean; omit?: string[]; rows?: Row[]; strict?: boolean } = {}) =>
  resolveRows({
    rows: opts.rows ?? allRows,
    countryLines,
    isBuilt: builtSet(opts.omit),
    prod: opts.prod ?? false,
    strict: opts.strict,
  });

describe('redirects.json', () => {
  // 162 rows from report 04 Appendix A, then the rows added by the live-menu migration
  // (user decision 2026-11-05). The /topluluk/referanslar-* pages are built, so they need no row.
  // 2026-11-18 SEO pass: the roots of the Feb 2026 multilingual site (/tr/, /en/, /de/, seen in the
  // Wayback Machine) answered 404 on the live site; they now go home. Then 19 old WordPress URLs that
  // Search Console still listed as 404 go to the closest new page (junk and Russia rows stay 404).
  const appendixRows = allRows.slice(0, 162);
  const addedRows = allRows.slice(162);

  it('has 162 Appendix A rows plus the documented additions', () => {
    expect(appendixRows).toHaveLength(162);
    const count = (kind: string) => appendixRows.filter((r) => r.kind === kind).length;
    expect([count('ayni'), count('tasi'), count('birlestir'), count('kosullu')]).toEqual([40, 51, 38, 33]);
    expect(addedRows.slice(0, 3).map((r) => `${r.from} ${r.to} ${r.kind}`)).toEqual(['/tr/ / tasi', '/en/ / tasi', '/de/ / tasi']);
    const gsc404 = addedRows.slice(3);
    expect(gsc404).toHaveLength(19);
    expect(gsc404.every((r) => r.kind !== 'kosullu' && r.note?.includes('Search Console'))).toBe(true);
    expect(gsc404.some((r) => /rusya|kazan|moskova|petersburg/.test(r.from + r.to))).toBe(false);
  });

  it('matches report 04 Appendix A row by row', () => {
    if (!existsSync(APPENDIX)) return; // planning folder is not part of every checkout
    const block = readFileSync(APPENDIX, 'utf8').split('## Appendix A.')[1].split('```text')[1].split('```')[0];
    const parsed = block
      .split('\n')
      .map((l) => l.match(/^(\S+)\s+->\s+(\S+)\s+(ayni|tasi|birlestir|kosullu)\b/))
      .filter((m): m is RegExpMatchArray => m !== null)
      .map((m) => ({ from: m[1], to: m[2], kind: m[3] }));
    expect(parsed).toHaveLength(162);
    expect(appendixRows.map(({ from, to, kind }) => ({ from, to, kind }))).toEqual(parsed);
  });

  it('is structurally valid, with a fallback on every row', () => {
    expect(validateRows(allRows)).toEqual([]);
    expect(allRows.every((r) => r.fallback.startsWith('/'))).toBe(true);
  });

  it('has no chain and no loop in the planned targets', () => {
    const redirectSources = new Set(allRows.filter((r) => r.from !== r.to).map((r) => r.from));
    const chained = allRows.filter((r) => r.from !== r.to && redirectSources.has(r.to));
    expect(chained.map((r) => r.from)).toEqual([]);
    const hubChained = allRows.filter((r) => redirectSources.has(r.fallback));
    expect(hubChained.map((r) => r.from)).toEqual([]);
  });

  it('kosullu conditions point at the matching countryLines row', () => {
    for (const row of allRows.filter((r) => r.kind === 'kosullu')) {
      const hit = countryLines.filter(
        (c) => c.country === row.condition?.country && c.line === row.condition?.line,
      );
      expect(hit, row.from).toHaveLength(1);
      expect(hit[0].path, row.from).toBe(row.to);
    }
  });
});

describe('resolveRows', () => {
  it('preview with every page built: ayni and same-path kosullu rows keep their own page', () => {
    const { resolved, failures } = run();
    expect(failures).toEqual([]);
    const redirects = resolved.filter((r) => r.target !== null);
    expect(redirects.every((r) => r.row.kind !== 'ayni')).toBe(true);
    expect(resolved.filter((r) => r.outcome === 'page')).toHaveLength(61);
    expect(redirects).toHaveLength(123);
  });

  it('production sends a kosullu row to the hub while its page is gated (line not confirmed)', () => {
    const { resolved, failures } = run({ prod: true, omit: ['/universite/rusya/'] });
    expect(failures).toEqual([]);
    const row = resolved.find((r) => r.row.from === '/universite/rusya-uni/');
    expect(row?.target).toBe('/universite/');
    expect(row?.outcome).toBe('fallback');
  });

  it('production follows a kosullu row to its page once the page is built (line confirmed on the page, 2026-11-18)', () => {
    const { resolved, failures } = run({ prod: true });
    expect(failures).toEqual([]);
    const moved = resolved.find((r) => r.row.from === '/universite/kanada-uni/');
    expect(moved?.target).toBe('/universite/kanada/');
    expect(moved?.outcome).toBe('redirect');
    // Same-path rows need no redirect at all: the old URL is the page.
    expect(resolved.find((r) => r.row.from === '/yuksek-lisans/polonya/')?.outcome).toBe('page');
    // countryLines still says `conditional` for these: tiles stay gated, redirects follow the page.
    expect(countryLines.find((c) => c.country === 'kanada' && c.line === 'uni')?.status).toBe('conditional');
  });

  it('production with /work-and-travel/fiyatlar/ gated resolves butce-genel to the hub', () => {
    const { resolved, failures } = run({ prod: true, omit: ['/work-and-travel/fiyatlar/'] });
    expect(failures).toEqual([]);
    const row = resolved.find((r) => r.row.from === '/work-travel/butce-genel/');
    expect(row?.target).toBe('/work-and-travel/');
    expect(row?.outcome).toBe('gated');
  });

  it('a gated ayni page whose own URL is missing gets the hub redirect', () => {
    const { resolved } = run({ prod: true, omit: ['/sertifika/kanada/'] });
    const row = resolved.find((r) => r.row.from === '/sertifika/kanada/');
    expect(row?.target).toBe('/sertifika/');
  });

  it('fails when neither the target nor the fallback hub is built', () => {
    const { failures } = run({ omit: ['/work-and-travel/sartlar/', '/work-and-travel/'] });
    expect(failures.some((f) => f.includes('/work-travel/sartlar/') && f.includes('not a built page'))).toBe(true);
  });

  it('fails on an injected missing target', () => {
    const bad: Row = { from: '/eski/', to: '/yok/', kind: 'tasi', status: 301, condition: null, fallback: '/yok-hub/' };
    const { failures } = run({ rows: [...allRows, bad] });
    expect(failures.some((f) => f.startsWith('/eski/') && f.includes('not a built page'))).toBe(true);
  });

  it('strict preview fails on an unbuilt target instead of falling back', () => {
    const { failures } = run({ omit: ['/work-and-travel/sartlar/'], strict: true });
    expect(failures.some((f) => f.includes('strict preview'))).toBe(true);
    expect(run({ omit: ['/work-and-travel/sartlar/'], strict: false }).failures).toEqual([]);
  });

  it('fails on an injected chain', () => {
    const chain: Row = {
      from: '/eski-yol/',
      to: '/dil-okullari/hub/',
      kind: 'tasi',
      status: 301,
      condition: null,
      fallback: '/dil-okullari/',
    };
    const { failures } = run({ rows: [...allRows, chain] });
    expect(failures.some((f) => f.startsWith('/eski-yol/') && f.includes('chain'))).toBe(true);
  });

  it('fails on a loop and on a duplicate source', () => {
    const loop: Row = { from: '/a/', to: '/a/', kind: 'tasi', status: 301, condition: null, fallback: '/a/' };
    const { failures } = run({ rows: [...allRows, loop, { ...allRows[10] }] });
    expect(failures.some((f) => f.startsWith('/a/') && f.includes('loop'))).toBe(true);
    expect(failures.some((f) => f.includes('duplicate'))).toBe(true);
  });
});

describe('renderRedirects', () => {
  it('writes a 301 line plus a slashless twin, and nothing for ayni rows with a built page', () => {
    const text = renderRedirects(run().resolved);
    const lines = text.split('\n').filter((l) => l && !l.startsWith('#'));
    expect(lines).toContain('/dil-okullari/hub/ /dil-okullari/ 301');
    expect(lines).toContain('/dil-okullari/hub /dil-okullari/ 301');
    expect(lines).toHaveLength(123 * 2);
    expect(lines.some((l) => l.startsWith('/dil-okullari/almanya'))).toBe(false);
    expect(lines.every((l) => /^\/\S* \/\S* 301$/.test(l))).toBe(true);
    expect(text).not.toContain(String.fromCharCode(0x2014));
  });
});

describe('build-redirects CLI', () => {
  const makeDist = (omit: string[] = []) => {
    const dist = mkdtempSync(join(tmpdir(), 'cg-redirects-'));
    for (const p of everything) {
      if (omit.includes(p)) continue;
      mkdirSync(join(dist, p), { recursive: true });
      writeFileSync(join(dist, p, 'index.html'), '<!doctype html>');
    }
    return dist;
  };
  const cli = (dist: string, ...args: string[]) =>
    spawnSync(process.execPath, [SCRIPT, dist, ...args], { encoding: 'utf8' });

  it('writes _redirects and a report when everything is built', () => {
    const dist = makeDist();
    const res = cli(dist, '--preview');
    expect(res.status).toBe(0);
    expect(readFileSync(join(dist, '_redirects'), 'utf8')).toContain('/work-travel/sartlar/ /work-and-travel/sartlar/ 301');
    expect(readFileSync(join(dist, '_redirects-report.md'), 'utf8')).toContain('No failures');
    rmSync(dist, { recursive: true });
  });

  it('exits 1 and writes no _redirects when a hub is missing', () => {
    const dist = makeDist(['/work-and-travel/sartlar/', '/work-and-travel/']);
    const res = cli(dist, '--preview');
    expect(res.status).toBe(1);
    expect(existsSync(join(dist, '_redirects'))).toBe(false);
    expect(readFileSync(join(dist, '_redirects-report.md'), 'utf8')).toContain('FAILURES');
    rmSync(dist, { recursive: true });
  });

  it('exits 1 when dist does not exist', () => {
    expect(cli(join(tmpdir(), 'cg-no-such-dist')).status).toBe(1);
  });
});

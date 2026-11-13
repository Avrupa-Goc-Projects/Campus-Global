import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  createSerialize,
  createSitemapIndex,
  readPageFrontmatter,
  sitemapFilter,
  sitemapSerialize,
  toPathname,
} from '../src/lib/sitemap-config.mjs';

const page = (path: string, extra = '') =>
  `---\npath: ${path}\ntemplate: T04\ntitle: "x"\n${extra}---\n\nBody\n`;

let dir: string;
beforeAll(() => {
  dir = mkdtempSync(join(tmpdir(), 'cg-sitemap-'));
  mkdirSync(join(dir, 'pages/dil'), { recursive: true });
  mkdirSync(join(dir, 'offices'), { recursive: true });
  const write = (rel: string, text: string) => writeFileSync(join(dir, rel), text);
  write('pages/dil/ok.md', page('/dil-okullari/malta/', 'updatedDate: 2026-11-03\ndataGaps: []\n'));
  write('pages/dil/noindex.md', page('/kvkk/', 'noindex: true\n'));
  write('pages/dil/gap-inline.md', page('/work-and-travel/fiyatlar/', 'dataGaps: [price-matrix]\n'));
  write('pages/dil/gap-block.md', page('/dil-okullari/cekya/', 'dataGaps:\n  - fees\n  - dates\nnoindex: false\n'));
  write('offices/ankara.json', JSON.stringify({ slug: 'ankara', verified: false }));
  write('offices/istanbul.json', JSON.stringify({ slug: 'istanbul', verified: true }));
});
afterAll(() => rmSync(dir, { recursive: true, force: true }));

const url = (path: string) => `https://campusglobal.com.tr${path}`;

describe('sitemap index', () => {
  it('lists indexable pages and verified offices', () => {
    const idx = createSitemapIndex({ contentDir: dir, prod: true });
    expect(idx.reasonFor(url('/dil-okullari/malta/'))).toBeNull();
    expect(idx.reasonFor(url('/ofisler/istanbul/'))).toBeNull();
    expect(idx.reasonFor(url('/'))).toBeNull();
  });

  it('excludes noindex pages, unverified offices, /dev/, /tesekkurler/, /404/ and /brand/', () => {
    const idx = createSitemapIndex({ contentDir: dir, prod: true });
    expect(idx.reasonFor(url('/kvkk/'))).toBe('noindex');
    expect(idx.reasonFor(url('/ofisler/ankara/'))).toBe('unverified office');
    for (const p of ['/dev/brand/', '/dev/kitchen/', '/tesekkurler/', '/404/', '/brand/']) {
      expect(idx.reasonFor(url(p)), p).toBe('never listed');
    }
  });

  it('excludes dataGaps pages in production only', () => {
    const prod = createSitemapIndex({ contentDir: dir, prod: true });
    const preview = createSitemapIndex({ contentDir: dir, prod: false });
    for (const p of ['/work-and-travel/fiyatlar/', '/dil-okullari/cekya/']) {
      expect(prod.reasonFor(url(p)), p).toBe('dataGaps');
      expect(preview.reasonFor(url(p)), p).toBeNull();
    }
  });

  it('lastmod comes from updatedDate only', () => {
    const idx = createSitemapIndex({ contentDir: dir });
    const serialize = createSerialize(idx);
    expect(serialize({ url: url('/dil-okullari/malta/'), changefreq: 'daily', priority: 1 })).toEqual({
      url: url('/dil-okullari/malta/'),
      lastmod: '2026-11-03',
    });
    expect(serialize({ url: url('/'), changefreq: 'daily', lastmod: '2099-01-01' })).toEqual({ url: url('/') });
  });

  it('a missing content folder is an empty index', () => {
    const idx = createSitemapIndex({ contentDir: join(dir, 'nope') });
    expect(idx.excluded.size).toBe(0);
  });
});

describe('frontmatter reader', () => {
  it('reads the supported shapes', () => {
    const fm = readPageFrontmatter(page('/a/', 'noindex: true\ndataGaps: ["a", \'b\']\nupdatedDate: 2026-01-02\n'));
    expect(fm).toEqual({ path: '/a/', noindex: true, dataGaps: ['a', 'b'], updatedDate: '2026-01-02' });
  });
  it('throws on shapes it cannot read, so a gated page is never listed by accident', () => {
    expect(() => readPageFrontmatter(page('/a/', 'dataGaps: price\n'))).toThrow(/unsupported dataGaps/);
    expect(() => readPageFrontmatter(page('/a/', 'noindex: yes\n'))).toThrow(/noindex/);
    expect(() => readPageFrontmatter('no frontmatter')).toThrow(/frontmatter/);
    expect(() => readPageFrontmatter('---\ntitle: x\n---\n')).toThrow(/path/);
  });
  it('toPathname adds the trailing slash and keeps files', () => {
    expect(toPathname('https://campusglobal.com.tr/a/b')).toBe('/a/b/');
    expect(toPathname('/robots.txt')).toBe('/robots.txt');
  });
});

describe('default filter on the real content folder', () => {
  it('never lists /dev/ pages and keeps the home page', () => {
    expect(sitemapFilter(url('/dev/brand/'))).toBe(false);
    expect(sitemapFilter(url('/'))).toBe(true);
    // lastmod comes from home.md `updatedDate` (required by the schema); priority is dropped.
    const home = sitemapSerialize({ url: url('/'), priority: 0.5 });
    expect(home.url).toBe(url('/'));
    expect(home).not.toHaveProperty('priority');
    expect(home.lastmod).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});

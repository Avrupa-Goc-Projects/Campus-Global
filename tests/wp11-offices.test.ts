// WP-11: office data helpers and the office content files (frontmatter rules, no invented facts).
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';

vi.mock('astro:content', () => ({ getCollection: async () => [] }));
// gates.ts pulls in urls.ts, which parses every page file; other packages' work in progress must not break this unit test.
vi.mock('@/lib/urls', () => ({ markNotBuilt: () => {}, href: (p: string) => p, canonical: (p: string) => p, routeIndex: new Map() }));

import { indexFacts, inCity, officeFacts, officePath, toCardData, isIndexable, localBusinessInput, OFFICE_ORDER } from '@/templates/office-data';

const ROOT = join(__dirname, '..');
const read = (rel: string) => JSON.parse(readFileSync(join(ROOT, rel), 'utf8'));
const offices = OFFICE_ORDER.map((slug) => read(`src/content/offices/${slug}.json`));

describe('office data helpers', () => {
  it('builds office routes', () => {
    expect(officePath('ankara')).toBe('/ofisler/ankara/');
  });

  it('prints an address only when the seed holds one (Ankara)', () => {
    const withAddress = offices.filter((o) => o.address !== null).map((o) => o.slug);
    expect(withAddress).toEqual(['ankara']);
    const ankara = offices.find((o) => o.slug === 'ankara');
    expect(ankara.address.street).toBe('Barbaros, Tunalı Hilmi Cad. No:81 Yavuz İş Merkezi 5. Kat D:9');
    expect(toCardData(ankara).verified).toBe(true);
    expect(toCardData(offices.find((o) => o.slug === 'izmir')).verified).toBe(false);
  });

  it('indexes only verified offices (Ankara, user answer 2026-11-04) and emits LocalBusiness only with geo', () => {
    for (const o of offices) {
      expect(o.verified).toBe(o.slug === 'ankara');
      expect(isIndexable(o)).toBe(o.verified);
      // Ankara's coordinates and hours come from its own Google Business Profile (read 2026-11-19).
      if (o.slug === 'ankara') {
        expect(o.geo).toEqual({ lat: 39.906769, lng: 32.8612151 });
        expect(localBusinessInput(o)).not.toBeNull();
      } else {
        expect(o.geo).toBeNull();
        expect(localBusinessInput(o)).toBeNull();
      }
    }
  });

  it('makes a gap cell for a missing district and falls back to the central line', () => {
    const istanbul = officeFacts(offices.find((o) => o.slug === 'istanbul'));
    expect(istanbul[0].gap).toBe('İstanbul ofisi semti');
    expect(istanbul[1].value).toBe('0212 909 20 34');
    expect(istanbul[1].label).toBe('merkezi hat, hafta içi 09:00-18:30');
    const ankara = officeFacts(offices.find((o) => o.slug === 'ankara'));
    expect(ankara[0]).toMatchObject({ value: 'Çankaya' });
    expect(ankara[0].gap).toBeUndefined();
    expect(ankara).toHaveLength(4);
  });

  it('index facts show the office count and the central phone', () => {
    const cells = indexFacts(6);
    expect(cells[0].value).toBe('6');
    expect(cells[1].value).toBe('0212 909 20 34');
    expect(cells).toHaveLength(4);
  });

  it('inflects city names', () => {
    expect(inCity('izmir')).toBe('İzmir’de');
    expect(inCity('ankara')).toBe('Ankara’da');
  });
});

describe('office content files', () => {
  const dir = join(ROOT, 'src/content/pages/offices');
  const files = readdirSync(dir).filter((f) => f.endsWith('.md'));
  const field = (src: string, key: string) => src.match(new RegExp(`^${key}:[ \\t]*(.*)$`, 'm'))?.[1].trim().replace(/^"(.*)"$/, '$1') ?? '';

  it('has the index and one page per office', () => {
    expect(files.sort()).toEqual(['adana.md', 'ankara.md', 'antalya.md', 'bursa.md', 'index.md', 'istanbul.md', 'izmir.md']);
  });

  it.each(files)('%s: single-line path, template, SEO limits, no em dash', (file) => {
    const src = readFileSync(join(dir, file), 'utf8');
    const slug = file.replace('.md', '');
    expect(field(src, 'path')).toBe(slug === 'index' ? '/ofisler/' : `/ofisler/${slug}/`);
    expect(field(src, 'template')).toBe(slug === 'index' ? 'T11H' : 'T11');
    expect(field(src, 'title').length).toBeLessThanOrEqual(60);
    const d = field(src, 'description').length;
    expect(d).toBeGreaterThanOrEqual(70);
    expect(d).toBeLessThanOrEqual(155);
    expect(src.includes(String.fromCharCode(0x2014))).toBe(false);
    expect(field(src, 'dataGaps')).toBe('[]');
  });

  it('titles and descriptions are unique', () => {
    const srcs = files.map((f) => readFileSync(join(dir, f), 'utf8'));
    expect(new Set(srcs.map((s) => field(s, 'title'))).size).toBe(files.length);
    expect(new Set(srcs.map((s) => field(s, 'description'))).size).toBe(files.length);
  });
});

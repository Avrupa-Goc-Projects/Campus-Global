// X7 application checklist: data integrity (every item has an official source, ids unique, no em-dash,
// only https official-looking URLs, ISO dates) and rendering of the Checklist block (Astro Container API).
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { parseHTML } from 'linkedom';
import { beforeAll, describe, expect, it } from 'vitest';
import Checklist from '@/components/blocks/Checklist.astro';
import { iconNames } from '@/data/icons';
import {
  checklistCountries, checklists, getChecklist, groupsForLevel, sourceNumbers, type Checklist as ChecklistData,
} from '@/data/checklists';
import countries from '@/data/countries.json';

const EM_DASH = String.fromCharCode(0x2014);
const ISO = /^\d{4}-\d{2}-\d{2}$/;
const all = Object.values(checklists) as ChecklistData[];

let container: AstroContainer;
beforeAll(async () => {
  container = await AstroContainer.create();
});
const render = async (props: Record<string, unknown>) => {
  const html = await container.renderToString(Checklist as never, { props });
  return { html, doc: parseHTML(`<!doctype html><html><body><main>${html}</main></body></html>`).document };
};

describe('checklist data', () => {
  it('starts with Italy and Germany, keyed by real country ids', () => {
    expect(checklistCountries()).toEqual(expect.arrayContaining(['italya', 'almanya']));
    const ids = new Set(countries.map((c) => c.id));
    for (const c of checklistCountries()) {
      expect(ids.has(c), c).toBe(true);
      expect(getChecklist(c)?.country).toBe(c);
    }
    expect(getChecklist('yok')).toBeUndefined();
  });

  it.each(all.map((l) => [l.country, l] as const))('%s: every item cites an existing official source', (_c, list) => {
    const sourceIds = new Set(list.sources.map((s) => s.id));
    expect(sourceIds.size).toBe(list.sources.length);
    const itemIds = new Set<string>();
    for (const g of list.groups) {
      expect(g.items.length).toBeGreaterThan(0);
      for (const it of g.items) {
        expect(itemIds.has(it.id), `duplicate item id ${it.id}`).toBe(false);
        itemIds.add(it.id);
        expect(it.src.length, it.id).toBeGreaterThan(0);
        for (const s of it.src) expect(sourceIds.has(s), `${it.id} cites unknown source ${s}`).toBe(true);
      }
    }
    for (const s of list.deadline?.src ?? []) expect(sourceIds.has(s)).toBe(true);
    // Every listed source is used by at least one item, so the "Kaynaklar" list never carries filler.
    const used = new Set([...list.groups.flatMap((g) => g.items.flatMap((i) => i.src)), ...(list.deadline?.src ?? [])]);
    for (const id of sourceIds) expect(used.has(id), `source ${id} is never cited`).toBe(true);
  });

  it.each(all.map((l) => [l.country, l] as const))('%s: sources have https URLs and ISO access dates', (_c, list) => {
    expect(list.sources.length).toBeGreaterThanOrEqual(2);
    for (const s of list.sources) {
      expect(s.url).toMatch(/^https:\/\//);
      expect(s.accessed).toMatch(ISO);
      expect(['2026-11-04', '2026-11-05']).toContain(s.accessed);
      expect(s.name.length).toBeGreaterThan(10);
    }
    expect(list.updated).toMatch(ISO);
    expect(list.reviewBy).toMatch(ISO);
    expect(list.reviewBy > list.updated).toBe(true);
  });

  it.each(all.map((l) => [l.country, l] as const))('%s: icons are known and text has no em-dash', (_c, list) => {
    for (const g of list.groups) expect(iconNames as readonly string[]).toContain(g.icon);
    expect(JSON.stringify(list)).not.toContain(EM_DASH);
  });

  it.each(all.map((l) => [l.country, l] as const))('%s: carries no Campus Global client claims', (_c, list) => {
    const text = JSON.stringify(list).toLocaleLowerCase('tr');
    for (const word of ['garanti ediyoruz', 'ortak okul', 'başarı oranı', 'öğrencimiz', 'fiyatımız']) {
      expect(text).not.toContain(word);
    }
  });

  it('filters items by level and drops empty groups', () => {
    const it = checklists.italya;
    const lisans = groupsForLevel(it, 'lisans').flatMap((g) => g.items.map((i) => i.id));
    const master = groupsForLevel(it, 'yuksek-lisans').flatMap((g) => g.items.map((i) => i.id));
    expect(lisans).toContain('yks');
    expect(lisans).not.toContain('diploma-supplement');
    expect(master).toContain('diploma-supplement');
    expect(master).not.toContain('yks');
    // Items without `levels` appear for both.
    expect(lisans).toContain('passport');
    expect(master).toContain('passport');
    const every = groupsForLevel(it).flatMap((g) => g.items.length);
    expect(every.reduce((a, b) => a + b, 0)).toBeGreaterThan(lisans.length);
    expect(sourceNumbers(it)).toMatchObject({ ank: 1, ist: 2 });
  });
});

describe('Checklist block', () => {
  it('renders checkboxes, citations and the source list without any required JS', async () => {
    const { doc } = await render({ country: 'italya', level: 'lisans', id: 'it-docs' });
    const section = doc.querySelector('section#it-docs')!;
    expect(section).not.toBeNull();
    expect(section.getAttribute('aria-labelledby')).toBe('it-docs-title');
    expect(doc.querySelectorAll('h2')).toHaveLength(1);
    const boxes = [...doc.querySelectorAll('input[type="checkbox"]')];
    const expected = groupsForLevel(checklists.italya, 'lisans').flatMap((g) => g.items).length;
    expect(boxes).toHaveLength(expected);
    // Every checkbox has a label and ids are unique.
    const ids = boxes.map((b) => b.getAttribute('id')!);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(doc.querySelector(`label[for="${id}"]`), id).not.toBeNull();
    // Citations point at real source anchors.
    for (const a of doc.querySelectorAll('.chk-src a')) {
      const target = a.getAttribute('href')!.slice(1);
      expect(doc.getElementById(target), target).not.toBeNull();
    }
    const sources = [...doc.querySelectorAll('.chk-sources-list a')];
    expect(sources).toHaveLength(checklists.italya.sources.length);
    for (const a of sources) {
      expect(a.getAttribute('href')).toMatch(/^https:\/\//);
      expect(a.getAttribute('rel')).toContain('noopener');
    }
    expect(doc.querySelector('time')?.getAttribute('datetime')).toBe('2026-11-04');
    // Level-specific items for the other level are absent.
    expect(doc.getElementById('it-docs-diploma-supplement')).toBeNull();
    expect(doc.getElementById('it-docs-yks')).not.toBeNull();
  });

  it('shows level tags only when no level is chosen, and the print button starts hidden', async () => {
    const all = await render({ country: 'almanya', id: 'de' });
    expect(all.doc.querySelectorAll('.chk-item .chk-tag').length).toBeGreaterThan(0);
    expect(all.html).toContain('Yüksek lisans');
    const btn = all.doc.querySelector('button[data-checklist-print]')!;
    expect(btn.hasAttribute('hidden')).toBe(true);
    const one = await render({ country: 'almanya', level: 'lisans', id: 'de2' });
    const tags = [...one.doc.querySelectorAll('.chk-item .chk-tag')].map((t) => t.textContent);
    expect(tags).not.toContain('Lisans');
    expect(tags).not.toContain('Yüksek lisans');
  });

  it('prints the deadline callout for Italy and renders nothing for an unknown country', async () => {
    const it = await render({ country: 'italya', id: 'it-all' });
    expect(it.doc.querySelector('.chk-deadline')?.textContent).toContain('30 Kasım 2026');
    const none = await render({ country: 'yok' });
    expect(none.doc.querySelector('section')).toBeNull();
    expect(none.html).not.toContain(EM_DASH);
  });
});

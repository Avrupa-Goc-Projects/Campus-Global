// Plan 1 data guard: reads the real school content from disk (no build, runs in about a second) and fails
// on the mistakes a data author can make: broken references, bad bands, thin indexable pages, wrong URLs,
// reserved city slugs, missing register rows, partner wording on a non-partner school, em dashes.
// Run it alone while adding schools: `fnm exec --using=v24.17.0 npx vitest run tests/schools-data.test.ts`.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import countries from '@/data/countries.json';
import register from '@/data/register.json';
import keywordTargets from '@/data/seo/keyword-targets.json';
import { campusSchema, priceRowSchema, priceSheetSchema, schoolSchema } from '@/lib/schools/schema';
import { idSlug } from '@/lib/jsonld';
import { expandPriceSheet, sheetProblems } from '@/lib/schools/sheets';
import { INDEX_PATH, RESERVED_SLUGS, brandPath, campusPath, campusesWhere, lowestWeekly } from '@/lib/schools/model';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const CONTENT = join(ROOT, 'src/content');
const EM_DASH = String.fromCharCode(0x2014);
const MIN_WORDS = 300;

const listFiles = (dir: string, ext: string): string[] =>
  existsSync(dir) ? readdirSync(dir, { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith(ext)).map((f) => join(dir, f)) : [];
const stem = (file: string) => file.slice(file.lastIndexOf('/') + 1).replace(/\.[a-z]+$/, '');
const readJson = (file: string) => JSON.parse(readFileSync(file, 'utf8'));

const schoolFiles = listFiles(join(CONTENT, 'schools'), '.json');
const campusFiles = listFiles(join(CONTENT, 'campuses'), '.json');
const sheetFiles = listFiles(join(CONTENT, 'priceSheets'), '.json');
const matrixFiles = listFiles(join(CONTENT, 'priceMatrix'), '.json');

const schools = schoolFiles.map((f) => ({ file: f, ...schoolSchema.parse(readJson(f)) }));
const campuses = campusFiles.map((f) => ({ file: f, ...campusSchema.parse(readJson(f)) }));
const sheets = sheetFiles.map((f) => ({ file: f, ...priceSheetSchema.parse(readJson(f)) }));

const scalar = (block: string, key: string): string | null => {
  const m = block.match(new RegExp(`^${key}:[ \\t]*(.*)$`, 'm'));
  if (!m) return null;
  const v = m[1].replace(/\s+#.*$/, '').trim().replace(/^(['"])(.*)\1$/, '$2');
  return v === '' || v === 'null' || v === '>' || v === '|' ? null : v;
};

interface PageFile {
  file: string;
  front: string;
  body: string;
  path: string | null;
  template: string | null;
  title: string | null;
  description: string | null;
  headTerm: string | null;
  register: string | null;
  campus: string | null;
  school: string | null;
  noindex: boolean;
}
const pageFiles: PageFile[] = listFiles(join(CONTENT, 'pages'), '.md').map((file) => {
  const text = readFileSync(file, 'utf8');
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  const front = m?.[1] ?? '';
  return {
    file,
    front,
    body: m?.[2] ?? '',
    path: scalar(front, 'path'),
    template: scalar(front, 'template'),
    title: scalar(front, 'title'),
    description: scalar(front, 'description'),
    headTerm: scalar(front, 'headTerm'),
    register: scalar(front, 'register'),
    campus: scalar(front, 'campus'),
    school: scalar(front, 'school'),
    noindex: scalar(front, 'noindex') === 'true',
  };
});
const schoolPages = pageFiles.filter((p) => p.template === 'T14' || p.template === 'T15');
const otherPages = pageFiles.filter((p) => p.template !== 'T14' && p.template !== 'T15');

/** Whitespace-separated tokens that hold a letter or digit, after dropping URLs. */
const wordCount = (markdown: string) =>
  markdown
    .replace(/https?:\/\/\S+/g, ' ')
    .split(/\s+/)
    .filter((w) => /[\p{L}\p{N}]/u.test(w)).length;

const rowsOf = (campusId: string) => {
  const sheet = sheets.find((s) => s.campus === campusId);
  const campus = campuses.find((c) => c.id === campusId);
  const school = schools.find((s) => s.id === campus?.school);
  const fromSheet = sheet && campus && school ? expandPriceSheet(sheet, campus, school) : [];
  const legacy = matrixFiles.map(readJson).flat().filter((r: { campus?: string }) => r.campus === campusId);
  return [...fromSheet, ...legacy];
};

describe('the database', () => {
  it('holds at least the St Giles London fixture', () => {
    expect(campuses.map((c) => c.id)).toContain('st-giles-londra');
    expect(schools.map((s) => s.id)).toContain('st-giles');
  });

  it('names every file after its id', () => {
    for (const s of schools) expect(stem(s.file), s.file).toBe(s.id);
    for (const c of campuses) expect(stem(c.file), c.file).toBe(c.id);
    for (const s of sheets) expect(stem(s.file), s.file).toBe(s.campus);
  });

  it('has no em dash in any school data or school page file', () => {
    for (const f of [...schoolFiles, ...campusFiles, ...sheetFiles, ...schoolPages.map((p) => p.file)]) {
      expect(readFileSync(f, 'utf8').includes(EM_DASH), f).toBe(false);
    }
  });

  it('links every campus to a brand and a countries.json country, once per brand and city', () => {
    const countryIds = new Set(countries.map((c) => c.id));
    const seen = new Set<string>();
    for (const c of campuses) {
      expect(schools.some((s) => s.id === c.school), `${c.id}: unknown school ${c.school}`).toBe(true);
      expect(countryIds.has(c.country), `${c.id}: unknown country ${c.country}`).toBe(true);
      const key = `${c.country}/${c.city}/${c.school}`;
      expect(seen.has(key), `${c.id}: duplicate ${key}`).toBe(false);
      seen.add(key);
    }
  });

  it('never uses a reserved word or a country id as a city slug', () => {
    const countryIds = new Set(countries.map((c) => c.id));
    for (const c of campuses) {
      expect(RESERVED_SLUGS.has(c.city), `${c.id}: city slug "${c.city}" is reserved`).toBe(false);
      expect(countryIds.has(c.city), `${c.id}: city slug "${c.city}" is a country id`).toBe(false);
    }
  });
});

describe('price sheets', () => {
  it('belong to an existing campus and have clean bands', () => {
    for (const sheet of sheets) {
      expect(campuses.some((c) => c.id === sheet.campus), `${sheet.file}: unknown campus`).toBe(true);
      expect(sheetProblems(sheet)).toEqual([]);
    }
  });

  it('expand into rows the calculator schema accepts, with a source link and a check date', () => {
    for (const campus of campuses) {
      for (const row of rowsOf(campus.id)) {
        const parsed = priceRowSchema.safeParse(row);
        expect(parsed.success, `${campus.id} ${row.course}: ${parsed.success ? '' : parsed.error.message}`).toBe(true);
        expect(row.sourceUrl, `${campus.id} ${row.course}`).toMatch(/^https:\/\//);
        expect(row.checked, `${campus.id} ${row.course}`).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      }
    }
  });

  it('marks part-time courses only when the course name says so, and the "from" price then skips them', () => {
    const named = /part-time|saturday|cumartesi|evening|akşam|haftada \d+ (ders|saat)/i;
    const marked: string[] = [];
    for (const sheet of sheets) {
      for (const course of sheet.courses.filter((c) => c.partTime)) {
        expect(course.course, `${sheet.campus}: "${course.course}" is marked partTime but does not say part-time, evening, Saturday or its lessons per week`).toMatch(named);
        marked.push(`${sheet.campus}: ${course.course}`);
      }
      const rows = rowsOf(sheet.campus);
      const from = lowestWeekly(rows);
      if (rows.some((r) => !r.partTime)) expect(from?.row.partTime, `${sheet.campus}: "from" price is a part-time course`).toBeUndefined();
    }
    expect(marked.length).toBeGreaterThan(0);
  });

  it('gives an accommodation entry week bounds whenever its label names a number of weeks', () => {
    // A rate printed for "1-7 weeks" or "5 weeks and more" must not price other stay lengths (code review C1).
    let banded = 0;
    for (const sheet of sheets) {
      for (const stay of [...sheet.accommodation, ...sheet.courses.flatMap((c) => c.accommodation ?? [])]) {
        if (stay.weeksMin !== undefined || stay.weeksMax !== undefined) banded++;
        else expect(stay.type, `${sheet.campus}: "${stay.type}" names weeks but has no weeksMin / weeksMax`).not.toMatch(/\d\s*hafta|hafta ve üzeri/i);
      }
    }
    expect(banded).toBeGreaterThan(0);
  });

  it('gives every course of a sheet its own JSON-LD id (names that differ only in punctuation or Turkish letters would merge two Course nodes)', () => {
    for (const sheet of sheets) {
      const ids = sheet.courses.map((c) => idSlug(c.course));
      expect(new Set(ids).size, `${sheet.campus}: two course names share one @id`).toBe(ids.length);
    }
  });

  it('lets a hand-typed priceMatrix row point only at a campus that exists', () => {
    for (const row of matrixFiles.map(readJson).flat()) {
      if (row.campus) expect(campuses.some((c) => c.id === row.campus), `unknown campus ${row.campus}`).toBe(true);
    }
  });
});

describe('school pages', () => {
  const campusPages = schoolPages.filter((p) => p.template === 'T14');
  const listPages = schoolPages.filter((p) => p.template === 'T15');

  it('give every campus exactly one T14 page at the derived path, and every T14 page a campus', () => {
    for (const c of campuses) {
      const mine = campusPages.filter((p) => p.campus === c.id);
      expect(mine, `${c.id}: needs one T14 page with "campus: ${c.id}"`).toHaveLength(1);
      expect(mine[0].path).toBe(campusPath(c));
    }
    for (const p of campusPages) expect(campuses.some((c) => c.id === p.campus), `${p.file}: unknown campus ${p.campus}`).toBe(true);
  });

  it('give the index page and a brand page for each brand with two or more campuses, and no other brand page', () => {
    const index = listPages.filter((p) => p.path === INDEX_PATH);
    expect(index, `needs one T15 page at ${INDEX_PATH}`).toHaveLength(1);
    expect(index[0].school).toBeNull();
    const brandPages = listPages.filter((p) => p.path !== INDEX_PATH);
    for (const s of schools) {
      const count = campusesWhere(campuses, { school: s.id }).length;
      const mine = brandPages.filter((p) => p.school === s.id);
      expect(mine, `${s.id}: ${count} campus(es)`).toHaveLength(count >= 2 ? 1 : 0);
      if (mine[0]) expect(mine[0].path).toBe(brandPath(s.id));
    }
    for (const p of brandPages) expect(schools.some((s) => s.id === p.school), `${p.file}: unknown school ${p.school}`).toBe(true);
  });

  it('keep a campus page out of the index unless it has a price and at least 300 words of own text', () => {
    for (const p of campusPages) {
      const priced = rowsOf(p.campus ?? '').length > 0;
      const words = wordCount(p.body);
      if (!priced || words < MIN_WORDS) {
        expect(p.noindex, `${p.path}: ${priced ? `${words} words` : 'no price row'}, so it needs "noindex: true"`).toBe(true);
      }
    }
  });

  it('use a path nobody else owns and a title, description and head term nobody else uses', () => {
    const others = (key: 'path' | 'title' | 'description' | 'headTerm') => new Set(otherPages.map((p) => p[key]).filter(Boolean));
    for (const p of schoolPages) {
      expect(others('path').has(p.path), `${p.path}: path is taken by a non-school page`).toBe(false);
      expect(schoolPages.filter((q) => q.path === p.path), `${p.path}: duplicate path`).toHaveLength(1);
      expect(p.title, `${p.file}: title`).toBeTruthy();
      expect(p.title!.length, `${p.path}: title length`).toBeLessThanOrEqual(60);
      expect(p.description!.length, `${p.path}: description length`).toBeGreaterThanOrEqual(70);
      expect(p.description!.length, `${p.path}: description length`).toBeLessThanOrEqual(155);
      for (const key of ['title', 'description', 'headTerm'] as const) {
        if (p[key]) {
          expect(others(key).has(p[key]), `${p.path}: ${key} is used by another page`).toBe(false);
          expect(schoolPages.filter((q) => q[key] === p[key]), `${p.path}: duplicate ${key}`).toHaveLength(1);
        }
      }
    }
  });

  it('are registered in register.json under the id their frontmatter names, with the same head term', () => {
    for (const p of schoolPages) {
      const row = (register as Array<{ id: string; path: string; headTerm: string }>).find((r) => r.path === p.path);
      expect(row, `${p.path}: no register.json row`).toBeTruthy();
      expect(p.register, `${p.path}: frontmatter "register:"`).toBe(row?.id);
      if (p.headTerm) expect(row?.headTerm, `${p.path}: head term differs from the register row`).toBe(p.headTerm);
    }
  });

  it('carry only keyword rows that are not year driven', () => {
    const pages = (keywordTargets as { pages: Record<string, { primary: string; year: boolean }> }).pages;
    for (const p of schoolPages) {
      const row = pages[p.path ?? ''];
      if (row) {
        expect(row.primary.length).toBeGreaterThan(2);
        expect(row.year, `${p.path}: school pages are not year driven`).toBe(false);
      }
    }
  });

  it('name the price source of the campus', () => {
    for (const p of campusPages) {
      const campus = campuses.find((c) => c.id === p.campus);
      if (campus) expect(p.front.includes(campus.pricesUrl), `${p.path}: sources must list ${campus.pricesUrl}`).toBe(true);
    }
  });

  it('use partner wording only for a partner school', () => {
    for (const p of campusPages) {
      const campus = campuses.find((c) => c.id === p.campus);
      const school = schools.find((s) => s.id === campus?.school);
      if (school && !school.partner) expect(/partner|anlaşmalı/i.test(p.front + p.body), `${p.path}: partner wording on a non-partner school`).toBe(false);
    }
  });
});

# Plan 0: Keyword Coverage Gate, Existing-Page Fixes, Story Pages

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Every existing page owns a real Semrush keyword in its title, H1 and description, a build gate keeps it that way, and each priority country gets a student-experience story page with our own videos placed inside the text.

**Architecture:** A curated map (`src/data/seo/keyword-targets.json`) says which keyword each page owns. A new gate script (`scripts/check-keywords.mjs`) reads the built HTML and fails when a page loses its keyword. Story pages are ordinary T09 guides; a small remark plugin turns a `[[video:ID|Title]]` line into the existing video card markup, and the guide template adds `VideoObject` JSON-LD for those videos.

**Tech Stack:** Astro 7 static build, Node 24 (`fnm exec --using=v24.17.0`), linkedom (already a devDependency), node:test for scripts, vitest for `tests/`, whisper-cli (`/opt/homebrew/bin/whisper-cli`) and ffmpeg/ffprobe for transcripts.

**Spec:** `_bmad-output/planning-artifacts/seo-engine/2026-11-10-seo-buyume-tasarimi.md` (sections 4.5 and 4.6, order item 0). Research inputs: `_bmad-output/planning-artifacts/research/seo-2026-11-10/10-mevcut-sayfa-denetimi.md`, `data/page-keyword-map.json`, `data/universe.json`.

## Global Constraints

- Run every npm command as `fnm exec --using=v24.17.0 npm run <script>` from the repo root `/Users/sucreistaken/Desktop/Projects/avrupa/campusglobal`. Default Node is too old for Astro.
- No commits, no deploys, no pushes. The working tree on `main` carries uncommitted work by user decision. Where a plan step would normally commit, run the listed gate instead. The preview deploy (`preview/deploy.sh`) runs only after the user says so.
- New code, identifiers and code comments in English. Page copy in Turkish.
- Never write the em-dash character (U+2014) anywhere: code, copy, docs. `check-seo` fails the build on it.
- Frontmatter limits (schema in `src/content.config.ts`): `title` max 60 characters including ` | Campus Global`; `description` 70 to 155; `h1` 10 to 90; `lead` max 220; `supportingTerms` max 12.
- `headTerm` values are unique across pages; a page's `supportingTerms` must not contain another page's `headTerm` (`check-seo` fails otherwise).
- No invented facts: no student names, quotes, results, prices or dates that are not in a transcript, a reel caption or an official source listed in the page's `sources`.
- Targeted edits only. Do not reformat files, do not touch components this plan does not name.
- Browser checks use Claude in Chrome (`mcp__claude-in-chrome__*`). Never use Playwright.
- After changing `src/content.config.ts`, delete `.astro/data-store.json` before the next build.

## Review Focus

1. A keyword typed without Turkish letters (`italya ogrenci vizesi`) against a title with them (`İtalya öğrenci vizesi`): must count as covered. Test in Task 1.
2. Upper-case `I` in acronyms (`IELTS`): Turkish lower-casing turns it into dotless `ı`; the gate must still match `ielts`. Test in Task 1.
3. A target whose page is gated out of the build (`dataGaps`, production only): the gate must report it as skipped, not crash and not fail. Test in Task 1.
4. A `[[video:ID|Title]]` line whose mp4 is missing: the build must stop with the file and id in the message, not ship a broken player. Test in Task 6.
5. A story page whose video has no upload date: the page must build and simply omit that `VideoObject`, never emit one without `uploadDate`. Test in Task 6.

---

### Task 1: Keyword coverage gate

**Files:**
- Create: `scripts/check-keywords.mjs`
- Create: `scripts/tests/check-keywords.test.mjs`
- Create: `src/data/seo/keyword-targets.json` (seed with two pages; Task 2 fills it)

**Interfaces:**
- Consumes: `Reporter`, `parseArgs`, `parsePage`, `isMain`, `metaContent`, `visibleText` from `scripts/lib/common.mjs`.
- Produces: `fold(s: string): string`, `tokens(s: string): string[]`, `covers(keyword: string, text: string): boolean`, `windowCovers(keyword: string, text: string, win?: number): boolean`, `auditPage(document, target, year: number): { hard: string[], soft: string[] }`, `run(distArg: string, opts?: { targets?: string, year?: number, out?: string }): { rep, pages, hard, soft, skipped }`.
- Targets file shape: `{ "version": 1, "source": string, "pages": { "<path with trailing slash>": { "primary": string, "volume": number, "secondary": string[], "year": boolean } } }`.

- [ ] **Step 1: Write the failing tests**

`scripts/tests/check-keywords.test.mjs`:

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { parseHTML } from 'linkedom';
import { auditPage, covers, fold, run, tokens, windowCovers } from '../check-keywords.mjs';
import { lines } from './helpers.mjs';

const page = ({ title, h1, desc, body = '' }) =>
  `<!doctype html><html lang="tr"><head><title>${title}</title><meta name="description" content="${desc}"></head><body><h1>${h1}</h1>${body}</body></html>`;
const doc = (html) => parseHTML(html).document;

function dist(pages, targets) {
  const root = mkdtempSync(join(tmpdir(), 'cg-kw-'));
  for (const [path, html] of Object.entries(pages)) {
    const file = join(root, 'dist', path, 'index.html');
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, html);
  }
  const t = join(root, 'targets.json');
  writeFileSync(t, JSON.stringify({ version: 1, source: 'test', pages: targets }));
  return { dist: join(root, 'dist'), targets: t };
}

test('fold removes Turkish letters, apostrophes and dotless i', () => {
  assert.equal(fold('İtalya’da Öğrenci Vizesi'), 'italyada ogrenci vizesi');
  assert.equal(fold('IELTS Sınavı'), 'ielts sinavi');
});

test('tokens drops Turkish particles', () => {
  assert.deepEqual(tokens('ingiltere de lise okumak için'), ['ingiltere', 'lise', 'okumak']);
});

test('covers tolerates suffixes and missing Turkish letters', () => {
  assert.equal(covers('italya ogrenci vizesi', 'İtalya öğrenci vizesi: evrak listesi'), true);
  assert.equal(covers('malta dil okulu fiyatları', 'Malta dil okulu fiyatları 2027'), true);
  assert.equal(covers('almanya dil okulu', 'Almanya’da dil okulları'), true);
  assert.equal(covers('ielts', 'IELTS sınav rehberi'), true);
  assert.equal(covers('ingiltere lise', 'İngilizce lise programı'), false);
  assert.equal(covers('almanya dil okulu', 'Almanca dil okulu'), false);
  assert.equal(covers('work and travel ücretleri', 'Work and Travel ücreti'), true);
  assert.equal(covers('lise', 'Lisans programları'), false);
});

test('windowCovers needs the words near each other', () => {
  const text = 'work and travel programı için ücretler her yıl değişir';
  assert.equal(windowCovers('work and travel ücretleri', text), true);
  assert.equal(windowCovers('work and travel ücretleri', `work and travel ${'x '.repeat(40)} ücretleri`), false);
});

test('auditPage reports hard gaps for a primary missing from title, h1, description', () => {
  const d = doc(page({ title: 'J-1 vizesi: DS-2019 ve SEVIS | Campus Global', h1: 'J-1 vizesi adımları', desc: 'DS-2019 formu, SEVIS ücreti ve konsolosluk görüşmesi için kısa rehber, belgeler ve sık yapılan hatalar.' }));
  const r = auditPage(d, { primary: 'j1 vizesi nedir', secondary: [], year: false }, 2026);
  assert.deepEqual(r.hard, ['primary "j1 vizesi nedir" missing in title', 'primary "j1 vizesi nedir" missing in h1', 'primary "j1 vizesi nedir" missing in description']);
});

test('auditPage accepts a covered primary and flags an unanswered secondary as soft', () => {
  const d = doc(page({
    title: 'Work and Travel fiyatları 2027 | Campus Global',
    h1: 'Work and Travel fiyatları: 2027 bütçe kalemleri',
    desc: 'Work and Travel fiyatları 2027: program ücreti, SEVIS, vize ve uçak bileti kalemleri ile toplam bütçe örneği.',
    body: '<h2>Program ücreti neleri kapsar?</h2><details><summary><span>Work and Travel kaç TL tutar?</span></summary></details>',
  }));
  const r = auditPage(d, { primary: 'work and travel fiyatları', secondary: ['work and travel kaç tl', 'work and travel taksit'], year: true }, 2026);
  assert.deepEqual(r.hard, []);
  assert.deepEqual(r.soft, ['secondary "work and travel taksit" not answered by a heading, FAQ question or nearby body text']);
});

test('auditPage requires the current or next year when the target is year driven', () => {
  const d = doc(page({ title: 'Malta dil okulu fiyatları | Campus Global', h1: 'Malta dil okulu fiyatları', desc: 'Malta dil okulu fiyatları: süre, sezon ve konaklamaya göre kalem kalem bütçe, vize ve sigorta masrafları.' }));
  const r = auditPage(d, { primary: 'malta dil okulu fiyatları', secondary: [], year: true }, 2026);
  assert.deepEqual(r.hard, ['year 2026 or 2027 missing in title and h1']);
});

test('run passes a covered page, fails a hard gap and skips an unbuilt target', () => {
  const ok = page({ title: 'Malta dil okulu | Campus Global', h1: 'Malta dil okulu rehberi', desc: 'Malta dil okulu seçenekleri, kurs türleri, konaklama ve başvuru adımları için kısa ve güncel rehber.' });
  const bad = page({ title: 'Budapeşte rehberi | Campus Global', h1: 'Budapeşte’de okumak', desc: 'Budapeşte şehir rehberi: okul seçenekleri, konaklama ve yaşam maliyeti hakkında kısa ve güncel bilgiler.' });
  const s = dist(
    { 'dil-okullari/malta': ok, 'dil-okullari/macaristan': bad },
    {
      '/dil-okullari/malta/': { primary: 'malta dil okulu', volume: 2900, secondary: [], year: false },
      '/dil-okullari/macaristan/': { primary: 'macaristan dil okulu', volume: 100, secondary: [], year: false },
      '/dil-okullari/letonya/': { primary: 'letonya ingilizce', volume: 1000, secondary: [], year: false },
    },
  );
  const r = run(s.dist, { targets: s.targets, year: 2026 });
  const out = lines(r.rep, `${r.pages} pages`);
  assert.equal(out.code, 1, out.text);
  assert.match(out.text, /FAIL \/dil-okullari\/macaristan\/: primary "macaristan dil okulu" missing in title/);
  assert.doesNotMatch(out.text, /FAIL \/dil-okullari\/malta\//);
  assert.match(out.text, /WARN \/dil-okullari\/letonya\/: target page is not in this build \(skipped\)/);
  assert.equal(r.skipped, 1);
});

test('run fails on a malformed targets file', () => {
  const s = dist({}, { 'dil-okullari/malta': { primary: '', volume: 0, secondary: [], year: false } });
  const out = lines(run(s.dist, { targets: s.targets, year: 2026 }).rep);
  assert.equal(out.code, 1);
  assert.match(out.text, /path must start and end with "\/"/);
  assert.match(out.text, /primary is empty/);
});
```

- [ ] **Step 2: Run the tests and see them fail**

Run: `fnm exec --using=v24.17.0 node --test scripts/tests/check-keywords.test.mjs`
Expected: FAIL, `Cannot find module '../check-keywords.mjs'`.

- [ ] **Step 3: Write the gate**

`scripts/check-keywords.mjs`:

```js
// check-keywords: every page keeps the Semrush keyword it owns (seo-engine plan 0, spec 4.6).
//
// Usage: node scripts/check-keywords.mjs [dist] [--targets file] [--year 2026] [--out report.json]
// Targets: src/data/seo/keyword-targets.json, { pages: { "/path/": { primary, volume, secondary[], year } } }.
// FAIL: the primary keyword is missing from the title, the h1 or the description, or a year-driven
//       page shows neither this year nor the next in its title and h1.
// WARN: a secondary keyword is answered by no heading, FAQ question or nearby body text; or the
//       target page is not in this build (gated page on a production build).
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { Reporter, isMain, metaContent, parseArgs, parsePage, visibleText } from './lib/common.mjs';

const DEFAULT_TARGETS = 'src/data/seo/keyword-targets.json';
const MAP = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' };
// Particles Semrush keeps as separate words ("ingiltere de lise"); they carry no topic.
const PARTICLES = new Set(['da', 'de', 'ta', 'te', 've', 'ile', 'icin', 'mi', 'mu', 'nin', 'in']);

/** Lower-case (Turkish rules), drop apostrophes, map Turkish letters to ASCII, collapse the rest to spaces. */
export function fold(s) {
  return String(s ?? '')
    .toLocaleLowerCase('tr')
    .replace(/[’'`´]/g, '')
    .replace(/[çğıöşüâîû]/g, (c) => MAP[c])
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

export const tokens = (s) => fold(s).split(' ').filter((t) => t && !PARTICLES.has(t));

/** Same word allowing Turkish suffixes: a prefix match, or (4+ letters) a shared stem that covers all but the last letter of the shorter word. */
function tokenMatch(kw, word) {
  if (word.startsWith(kw)) return true;
  const min = Math.min(kw.length, word.length);
  if (min < 4) return false;
  let i = 0;
  while (i < min && kw[i] === word[i]) i++;
  return i >= Math.max(4, min - 1);
}

/** Every keyword word appears in the text, tolerant of Turkish suffixes on either side. */
export function covers(keyword, text) {
  const words = tokens(text);
  const kws = tokens(keyword);
  return kws.length > 0 && kws.every((k) => words.some((w) => tokenMatch(k, w)));
}

/** Like covers(), but all keyword words must fall inside one window of `win` consecutive words. */
export function windowCovers(keyword, text, win = 12) {
  const words = tokens(text);
  const kws = tokens(keyword);
  if (kws.length === 0) return false;
  for (let i = 0; i < words.length; i++) {
    const slice = words.slice(i, i + win);
    if (kws.every((k) => slice.some((w) => tokenMatch(k, w)))) return true;
  }
  return false;
}

/** Hard and soft keyword gaps of one built page. */
export function auditPage(document, target, year) {
  const title = document.querySelector('title')?.textContent ?? '';
  const h1 = document.querySelector('h1')?.textContent ?? '';
  const desc = metaContent(document, 'description') ?? '';
  const hard = [];
  const soft = [];
  if (!covers(target.primary, title)) hard.push(`primary "${target.primary}" missing in title`);
  if (!covers(target.primary, h1)) hard.push(`primary "${target.primary}" missing in h1`);
  if (!covers(target.primary, desc)) hard.push(`primary "${target.primary}" missing in description`);
  if (target.year) {
    const both = `${title} ${h1}`;
    if (!both.includes(String(year)) && !both.includes(String(year + 1))) hard.push(`year ${year} or ${year + 1} missing in title and h1`);
  }
  const heads = [...document.querySelectorAll('h2, h3, summary')].map((el) => el.textContent ?? '');
  const body = visibleText(document.body ?? document.documentElement);
  for (const kw of target.secondary ?? []) {
    if (heads.some((h) => covers(kw, h)) || windowCovers(kw, body)) continue;
    soft.push(`secondary "${kw}" not answered by a heading, FAQ question or nearby body text`);
  }
  return { hard, soft };
}

function validTargets(data, rep, file) {
  const pages = data?.pages;
  if (!pages || typeof pages !== 'object') {
    rep.fail(file, 'targets file has no "pages" object');
    return {};
  }
  const out = {};
  for (const [path, t] of Object.entries(pages)) {
    let ok = true;
    if (!path.startsWith('/') || !path.endsWith('/')) { rep.fail(file, `${path}: path must start and end with "/"`); ok = false; }
    if (!t || typeof t.primary !== 'string' || t.primary.trim() === '') { rep.fail(file, `${path}: primary is empty`); ok = false; }
    if (t && t.secondary !== undefined && !Array.isArray(t.secondary)) { rep.fail(file, `${path}: secondary must be a list`); ok = false; }
    if (ok) out[path] = { primary: t.primary, volume: Number(t.volume ?? 0), secondary: t.secondary ?? [], year: t.year === true };
  }
  return out;
}

export function run(distArg, opts = {}) {
  const dist = resolve(distArg);
  const targetsFile = resolve(opts.targets ?? DEFAULT_TARGETS);
  const year = Number(opts.year ?? new Date().getFullYear());
  const rep = new Reporter('check-keywords');
  if (!existsSync(targetsFile)) {
    rep.fail(targetsFile, 'targets file not found');
    return { rep, pages: 0, hard: 0, soft: 0, skipped: 0 };
  }
  const targets = validTargets(JSON.parse(readFileSync(targetsFile, 'utf8')), rep, targetsFile);
  const report = {};
  let pages = 0;
  let hard = 0;
  let soft = 0;
  let skipped = 0;
  for (const [path, target] of Object.entries(targets)) {
    const file = join(dist, path, 'index.html');
    if (!existsSync(file)) {
      rep.warn(path, 'target page is not in this build (skipped)');
      skipped++;
      continue;
    }
    pages++;
    const r = auditPage(parsePage(file).document, target, year);
    r.hard.forEach((m) => rep.fail(path, m));
    r.soft.forEach((m) => rep.warn(path, m));
    hard += r.hard.length;
    soft += r.soft.length;
    report[path] = { primary: target.primary, volume: target.volume, ...r };
  }
  if (opts.out) writeFileSync(resolve(opts.out), `${JSON.stringify({ year, pages, hard, soft, skipped, report }, null, 2)}\n`);
  return { rep, pages, hard, soft, skipped };
}

if (isMain(import.meta.url)) {
  const { flags, positional } = parseArgs(process.argv.slice(2), { strings: ['targets', 'year', 'out'] });
  const r = run(positional[0] ?? 'dist', { targets: flags.targets, year: flags.year, out: flags.out });
  process.exit(r.rep.finish(`${r.pages} page(s) checked, ${r.hard} hard gap(s), ${r.soft} soft gap(s), ${r.skipped} skipped`));
}
```

Seed `src/data/seo/keyword-targets.json` so the file exists and is valid:

```json
{
  "version": 1,
  "source": "Semrush TR organic positions and Keyword Magic, exported 2026-11-09",
  "pages": {}
}
```

- [ ] **Step 4: Run the tests and see them pass**

Run: `fnm exec --using=v24.17.0 node --test scripts/tests/check-keywords.test.mjs`
Expected: all 9 tests pass.

- [ ] **Step 5: Gate**

Run: `fnm exec --using=v24.17.0 npm run test:scripts`
Expected: no failing test (the pre-existing suites still pass).

---

### Task 2: Curate the keyword targets

**Files:**
- Create: `scripts/seo/draft-keyword-targets.mjs`
- Modify: `src/data/seo/keyword-targets.json`

**Interfaces:**
- Consumes: `_bmad-output/planning-artifacts/research/seo-2026-11-10/data/page-keyword-map.json` (`pages[]` rows with `route`, `seo_scope`, `primary` data; inspect one row first with `python3 -I -c "import json;m=json.load(open('<file>'));print(json.dumps(m['pages'][0],ensure_ascii=False,indent=1))"` to read the exact key names for primary and secondary keywords), and `data/universe.json`.
- Produces: the filled `keyword-targets.json` in the Task 1 shape.

- [ ] **Step 1: Write the draft generator**

`scripts/seo/draft-keyword-targets.mjs` reads the map and writes a draft next to the research data (never straight into `src/`):

```js
// Draft of src/data/seo/keyword-targets.json from the 2026-11-10 page audit. The draft is reviewed
// by hand (plan 0, task 2) before anything is copied into src/.
import { readFileSync, writeFileSync } from 'node:fs';

const DATA = '_bmad-output/planning-artifacts/research/seo-2026-11-10/data';
const map = JSON.parse(readFileSync(`${DATA}/page-keyword-map.json`, 'utf8'));
const pick = (row, names) => names.map((n) => row[n]).find((v) => v !== undefined && v !== null);

const pages = {};
for (const row of map.pages) {
  if (!row.seo_scope) continue;
  const primary = pick(row, ['primary', 'primary_keyword', 'head_term_pool']);
  const kw = typeof primary === 'string' ? primary : primary?.keyword;
  if (!kw) continue;
  const secondaryRaw = pick(row, ['secondary', 'secondary_keywords']) ?? [];
  pages[row.route] = {
    primary: kw,
    volume: Number((typeof primary === 'object' ? primary.volume : row.primary_volume) ?? 0),
    secondary: secondaryRaw.map((s) => (typeof s === 'string' ? s : s.keyword)).filter(Boolean).slice(0, 8),
    year: row.year_signal?.driven === true,
  };
}
writeFileSync(`${DATA}/keyword-targets.draft.json`, `${JSON.stringify({ version: 1, source: 'draft from page-keyword-map.json', pages }, null, 2)}\n`);
console.log(`draft: ${Object.keys(pages).length} page(s)`);
```

If the key names printed in the Interfaces step differ from the candidates in `pick(...)`, replace the candidate lists with the real names before running.

- [ ] **Step 2: Run it**

Run: `fnm exec --using=v24.17.0 node scripts/seo/draft-keyword-targets.mjs`
Expected: `draft: N page(s)` with N between 150 and 220 (the audit found a pool primary for 194 of 299 pages).

- [ ] **Step 3: Review every row against these rules and write the result into `src/data/seo/keyword-targets.json`**

Keep a row only when all of these hold; otherwise fix it or drop it:

1. The keyword is something this page answers honestly. Drop trivia matches (`fransa milleti ingilizce`, `almanya nın başkenti`) and competitor brand terms.
2. The primary is the highest-volume keyword whose intent matches the page. For the `{ülke} ingilizce` family on `/dil-okullari/{ülke}/` pages keep `{ülke} dil okulu` as primary (the page sells language schools) and move `{ülke} ingilizce` to `secondary`; the audit itself rates that intent as mixed.
3. Never set a primary that is another page's `headTerm` in frontmatter. For the cannibalisation pairs in audit section 5, give the keyword to the more specific page and put a different primary on the other (Task 5 edits those pages).
4. English-only or malformed secondaries are removed (`abroad`, `gre test exam` on a Turkish page stays only if the page really is about the GRE test).
5. `year: true` only for price, fee, calendar and scholarship-deadline pages.
6. A page whose audit note says no pool keyword fits keeps its existing frontmatter `headTerm` as `primary` with `volume: 0`, so the gate still protects it.

Decisions already made for the highest-value rows (use exactly these):

| Path | primary | secondary | year |
|---|---|---|---|
| `/rehber/yurtdisi-universite-burslari/` | `yurtdışı bursları` | `ylsy bursu`, `ylsy başvuru`, `jean monnet bursu`, `daad bursu` | true |
| `/universite/mavi-diploma-faq/` | `mavi diploma veren üniversiteler` | `mavi diploma nedir`, `mavi diplomalı üniversiteler` | false |
| `/sinavlar/gre/` | `gre sınavı` | `gre test`, `gre general test` | false |
| `/rehber/yok-denkligi/` | `yök denkliği` | `denklik belgesi nedir`, `denklik belgesi nasıl alınır`, `yök denkliği olan üniversiteler` | false |
| `/sinavlar/toefl/` | `toefl` | `toefl sınavı`, `toefl kaç üzerinden` | false |
| `/universite/italya/bolumler/` | `italya üniversiteleri bölümleri` | `italya da okunacak bölümler` | false |
| `/universite/italya/milano/` | `milano üniversitesi` | `milano politeknik üniversitesi`, `milano üniversitesi bölümleri` | false |
| `/lise/ingiltere/` | `ingiltere lise eğitimi` | `ingiltere de lise okumak`, `ingiltere de lise okumak için gerekenler` | false |
| `/work-and-travel/basvuru-takvimi/` | `work and travel tarihleri` | `work and travel başvuru tarihleri`, `work and travel son başvuru tarihi` | true |
| `/work-and-travel/fiyatlar/` | `work and travel fiyatları` | `work and travel ücretleri`, `work and travel kaç tl`, `work and travel ne kadar` | true |
| `/work-and-travel/j1-vizesi/` | `j1 vizesi` | `j1 vizesi nedir`, `amerika j1 vizesi` | false |
| `/universite/lisans-tamamlama-avrupa/` | `yurtdışında lisans tamamlama` | (none) | false |
| `/dil-okullari/fiyatlar/` | `yurtdışı dil okulu fiyatları` | `yurtdışı dil eğitimi fiyatları`, `3 aylık yurtdışı dil eğitimi fiyatları` | true |
| `/dil-okullari/malta/fiyatlar/` | `malta dil okulu fiyatları` | (from draft) | true |
| `/` | `yurtdışı eğitim danışmanlığı` | `yurtdışı danışmanlık` | false |

- [ ] **Step 4: Validate the file**

Run: `fnm exec --using=v24.17.0 node -e "const t=require('./src/data/seo/keyword-targets.json');const p=Object.entries(t.pages);const prim=new Map();for(const [k,v] of p){if(prim.has(v.primary))throw new Error('duplicate primary '+v.primary+' on '+k+' and '+prim.get(v.primary));prim.set(v.primary,k)};console.log(p.length,'targets, primaries unique')"`
Expected: `<N> targets, primaries unique` with N at least 150.

- [ ] **Step 5: Baseline report**

Run: `fnm exec --using=v24.17.0 npm run build` then `fnm exec --using=v24.17.0 node scripts/check-keywords.mjs dist --out _bmad-output/planning-artifacts/research/seo-2026-11-10/data/keyword-coverage-before.json`
Expected: exit code 1 with many FAIL lines (this is the list Task 3 works through). Record the three counters from the last line.

---

### Task 3: Fix titles, H1s, descriptions and headings on existing pages

**Files:**
- Modify: the `src/content/pages/**/*.md` files named by the FAIL and WARN lines of the Task 2 baseline.
- Modify (when a secondary needs an FAQ): `src/content/faqs/<line>/*.json` (new file per question, same shape as `src/content/faqs/rehber/rehber-almanya-veli-rehberi--1.json`; add its id to the page's `sections.faqs`).

**Interfaces:**
- Consumes: `src/data/seo/keyword-targets.json`, `scripts/check-keywords.mjs`.
- Produces: a build where `check-keywords` reports 0 hard gaps.

Work in six batches, one line at a time, and run the gate after each: `dil-okullari`, `universite`, `yuksek-lisans` + `lise` + `yaz-okulu`, `sinavlar` + `work-and-travel`, `rehber` + `ulkeler`, offices + core pages.

- [ ] **Step 1: For each page with a hard gap, rewrite the three fields by these rules**

- `title`: primary keyword first, then one concrete promise, then ` | Campus Global`; at most 60 characters. Count before saving.
- `h1`: contains the primary keyword in natural Turkish; may be a question; 10 to 90 characters.
- `description`: starts with the primary keyword or has it in the first 8 words; 70 to 155 characters; says what the reader gets; no superlatives, no promises of results.
- `headTerm`: set to the target's `primary` (keeps `check-seo` and `check-keywords` in agreement). If the old `headTerm` still matters, move it into `supportingTerms`.
- `updatedDate`: today, only on pages whose visible text changed.
- Keep `cardTitle`, `cardText`, `lead`, `breadcrumb` unless they contradict the new H1.

Exact rewrites for the rows decided in Task 2 (use as written; each title is 60 characters or fewer):

| Path | title | h1 |
|---|---|---|
| `/rehber/yurtdisi-universite-burslari/` | `Yurtdışı bursları 2027: YLSY ve DAAD \| Campus Global` | `Yurtdışı bursları 2027: YLSY, DAAD, Jean Monnet ve başvuru takvimi` |
| `/universite/mavi-diploma-faq/` | `Mavi diploma veren üniversiteler ve IB \| Campus Global` | `Mavi diploma veren üniversiteler: sık sorulanlar` |
| `/sinavlar/gre/` | `GRE sınavı (GRE test): bölümler ve puan \| Campus Global` | `GRE sınavı rehberi: GRE General Test bölümleri, puan ve kayıt` |
| `/rehber/yok-denkligi/` | `YÖK denkliği: denklik belgesi nasıl alınır \| Campus Global` | `YÖK denkliği: denklik belgesi nedir, nasıl alınır?` |
| `/universite/italya/milano/` | `Milano üniversitesi: Politecnico ve Bocconi \| Campus Global` | `Milano üniversitesi seçenekleri: Politecnico di Milano ve şehir` |
| `/lise/ingiltere/` | `İngiltere lise eğitimi: A-Level, IB \| Campus Global` | `İngiltere lise eğitimi: A-Level, IB ve yatılı okul` |
| `/work-and-travel/basvuru-takvimi/` | `Work and Travel tarihleri 2027 \| Campus Global` | `Work and Travel tarihleri 2027: başvuru takvimi` |
| `/work-and-travel/fiyatlar/` | `Work and Travel fiyatları 2027 \| Campus Global` | `Work and Travel fiyatları 2027: bütçe kalemleri` |
| `/work-and-travel/j1-vizesi/` | `J1 vizesi nedir? DS-2019 ve SEVIS \| Campus Global` | `J1 vizesi nedir: DS-2019, SEVIS ve vize adımları` |
| `/universite/lisans-tamamlama-avrupa/` | `Yurtdışında lisans tamamlama: Avrupa \| Campus Global` | `Yurtdışında lisans tamamlama: Avrupa’da kredi transferi` |
| `/dil-okullari/fiyatlar/` | `Yurtdışı dil okulu fiyatları 2027 \| Campus Global` | `Yurtdışı dil okulu fiyatları 2027: ülkeye göre kalem kalem` |

In the table `\|` stands for the plain `|` character. A year in a title is allowed only when the page's own content is for that year: check the body before writing `2027`; if the body's figures are for 2026, write `2026` and leave `2027` to the next refresh.

- [ ] **Step 2: For each soft gap, answer the secondary keyword**

Add either an H2 section (when the answer needs more than three sentences) or an FAQ entry. The heading or question must be a natural Turkish sentence that contains the keyword's words, for example for `work and travel kaç tl`: FAQ question `Work and Travel kaç TL tutar?`. The answer comes from the page's existing `sources` or a new official source added to `sources` with today's `accessed` date. If no official source answers it, drop that secondary from `keyword-targets.json` instead of writing an unsourced answer. Never write headings in the pattern `X: kısa rehber`.

- [ ] **Step 3: Gate after each batch**

Run: `fnm exec --using=v24.17.0 npm run check && fnm exec --using=v24.17.0 npm run build && fnm exec --using=v24.17.0 npm run check:seo && fnm exec --using=v24.17.0 node scripts/check-keywords.mjs dist`
Expected after the last batch: `OK check-keywords: <N> page(s) checked, 0 hard gap(s), <S> soft gap(s), <K> skipped`. `check:seo` must pass after every batch (title and description limits, unique `headTerm`, no em-dash).

- [ ] **Step 4: Final report**

Run: `fnm exec --using=v24.17.0 node scripts/check-keywords.mjs dist --out _bmad-output/planning-artifacts/research/seo-2026-11-10/data/keyword-coverage-after.json`
Expected: 0 hard gaps. Write the before and after counters into the report of Task 9.

---

### Task 4: Year labels on price and calendar pages

**Files:**
- Modify: the pages whose target has `year: true` (14 price pages under `src/content/pages/dil/*-fiyatlar.md` and `src/content/pages/fiyatlar/`, plus the calendar and scholarship pages marked in Task 2).

**Interfaces:**
- Consumes: targets with `year: true`.
- Produces: pages whose title and H1 carry the year their figures are for.

- [ ] **Step 1: For each page, read the body and find the year its figures belong to**

Look for the price tables, the `Son kontrol` line and the `sources[].accessed` dates. The year in the title is the year of the figures, not the calendar year of the edit.

- [ ] **Step 2: Put that year in `title` and `h1`**

Pattern: `{Ülke} dil okulu fiyatları {yıl}: {ayırt edici} | Campus Global`. Example for Malta when its tables are 2026 tariffs: title `Malta dil okulu fiyatları 2026: süre, sezon | Campus Global`, h1 `Malta dil okulu fiyatları 2026: süre, sezon ve vize masrafı`. Do not create a second URL per year: the same page is updated when the next year's tariffs are published.

- [ ] **Step 3: Gate**

Run: `fnm exec --using=v24.17.0 npm run build && fnm exec --using=v24.17.0 node scripts/check-keywords.mjs dist`
Expected: no `year 2026 or 2027 missing` line.

---

### Task 5: Resolve the 12 cannibalisation pairs

**Files:**
- Modify: the page pairs listed in audit section 5 (`10-mevcut-sayfa-denetimi.md`, table "Çakışma").

**Interfaces:**
- Consumes: `keyword-targets.json` primaries (already unique after Task 2).
- Produces: each contested keyword owned by one page; the other page links to it.

- [ ] **Step 1: Apply these ownership decisions**

| Keyword family | Owner | Other page does |
|---|---|---|
| `dil okulu`, `dil okulları` | `/dil-okullari/` | `/dil-okullari/kurslar/` owns `dil okulu kurs türleri`; its first paragraph links to the hub |
| `italya öğrenci vizesi` | `/ulkeler/italya/vize/` | `/rehber/italya-ogrenci-vizesi-evraklari/` owns `italya öğrenci vizesi evrakları` |
| `sapienza university of rome bölümleri` | `/universite/italya/roma/` | `/universite/italya/bolumler/` links to Roma for Sapienza |
| `bocconi üniversitesi bölümleri` | `/universite/italya/milano/` | `/universite/italya/bolumler/` links to Milano for Bocconi |
| `almanya devlet üniversiteleri` | `/universite/almanya/devlet-universiteleri/` | `/universite/almanya/ucretsiz-universite/` owns `almanya ücretsiz üniversite` |
| `yurt dışında tıp okumak` | `/rehber/yurtdisinda-tip-okumak/` | `/universite/avrupada-tip-lisans/` owns `avrupa da tıp okumak` |
| `studienkolleg`, `studienkolleg nedir` | `/universite/almanya/studienkolleg/` | `/universite/almanya/studienkolleg-giris-sinavi/` owns `studienkolleg giriş sınavı` |
| `londra dil okulu fiyatları` | `/dil-okullari/ingiltere/londra/` | `/dil-okullari/ingiltere/fiyatlar/` owns `ingiltere dil okulu fiyatları` and links to Londra |
| `ingiltere dil okulu vizesi` | `/ulkeler/ingiltere/vize/` | `/dil-okullari/ingiltere/` links to it in its visa section |
| `varşova üniversitesi` | `/universite/polonya/varsova/` | `/universite/polonya/universiteler/` links to Varşova |
| `yurtdışı okul başvuruları` | `/rehber/yurtdisi-universite-basvurusu/` | `/rehber/universite-basvuru-belgeleri/` owns `üniversite başvuru belgeleri` |
| `bremen üniversitesi şartlı kabul` | `/universite/almanya/bremen/` | `/universite/almanya/sartli-kabul/` links to Bremen |

For each row: the owner has the keyword as `headTerm` (or in `supportingTerms` when its `headTerm` is broader); the other page removes it from its own `headTerm`/`supportingTerms`, and its body gets one in-text link to the owner with the keyword as anchor text. Mirror the decision in `keyword-targets.json`.

- [ ] **Step 2: Gate**

Run: `fnm exec --using=v24.17.0 npm run build && fnm exec --using=v24.17.0 npm run check:seo && fnm exec --using=v24.17.0 node scripts/check-keywords.mjs dist`
Expected: both pass; `check-seo` prints no `supportingTerms ... is the headTerm of` line.

---

### Task 6: Inline videos in guide text, with VideoObject JSON-LD

**Files:**
- Create: `src/lib/remark-inline-video.mjs`
- Create: `scripts/tests/remark-inline-video.test.mjs`
- Modify: `astro.config.mjs` (add `markdown.remarkPlugins`)
- Modify: `src/styles/line-art.css` (after the `.vw-phone` rules near line 212)
- Modify: `src/data/videoStories.ts` (two optional fields)
- Modify: `src/lib/jsonld.ts` (new builder), `tests/jsonld.test.ts` (new cases)
- Modify: `src/templates/GuidePage.astro` (emit the nodes)
- Create: `scripts/seo/fill-video-dates.mjs`

**Interfaces:**
- Consumes: `videoStories: VideoStory[]` from `src/data/videoStories.ts`; the video player module bound to `data-cg="video-wall"` (`src/scripts/video-wall.ts`, which wires every `.vw-card` with a `.vw-play` button inside the anchor).
- Produces:
  - Markdown syntax: a paragraph that is exactly `[[video:<id>|<Turkish title>]]`.
  - `remarkInlineVideo(options?: { publicDir?: string })`, `inlineVideoHtml(id: string, title: string): string`, `INLINE_VIDEO: RegExp` (global, for scanning a body).
  - `VideoStory.uploaded?: string` (`YYYY-MM-DD`) and `VideoStory.seconds?: number`.
  - `videoObject(page: GraphPage, v: { id: string; title: string; uploaded?: string; seconds?: number }): JsonLdNode | null` in `src/lib/jsonld.ts`, and `ids.video(path, id)`.

- [ ] **Step 1: Write the failing plugin tests**

`scripts/tests/remark-inline-video.test.mjs`:

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { INLINE_VIDEO, inlineVideoHtml, remarkInlineVideo } from '../../src/lib/remark-inline-video.mjs';

function publicDir(ids) {
  const root = mkdtempSync(join(tmpdir(), 'cg-vid-'));
  mkdirSync(join(root, 'videos', 'stories'), { recursive: true });
  for (const id of ids) writeFileSync(join(root, 'videos', 'stories', `${id}.mp4`), 'x');
  return root;
}
const para = (value) => ({ type: 'paragraph', children: [{ type: 'text', value }] });

test('a video line becomes the video card markup', () => {
  const tree = { type: 'root', children: [para('Önce metin.'), para('[[video:DeL_pZbx8j5|Roma’da tıp okuyor]]')] };
  remarkInlineVideo({ publicDir: publicDir(['DeL_pZbx8j5']) })(tree, { path: 'x.md' });
  assert.equal(tree.children[0].type, 'paragraph');
  assert.equal(tree.children[1].type, 'html');
  assert.match(tree.children[1].value, /<figure class="vw-inline" data-cg="video-wall">/);
  assert.match(tree.children[1].value, /src="\/videos\/stories\/DeL_pZbx8j5\.mp4"/);
  assert.match(tree.children[1].value, /poster="\/videos\/stories\/DeL_pZbx8j5\.webp"/);
  assert.match(tree.children[1].value, /aria-label="Roma’da tıp okuyor: videoyu sesli izle"/);
  assert.match(tree.children[1].value, /<figcaption>Roma’da tıp okuyor<\/figcaption>/);
});

test('a missing mp4 stops the build with the file and the id', () => {
  const tree = { type: 'root', children: [para('[[video:NOPE123|Başlık]]')] };
  assert.throws(() => remarkInlineVideo({ publicDir: publicDir([]) })(tree, { path: 'src/content/pages/rehber/a.md' }), /a\.md: \[\[video:NOPE123\]\] has no .*NOPE123\.mp4/);
});

test('titles are escaped and text that only mentions the syntax is left alone', () => {
  assert.match(inlineVideoHtml('abc', 'A <b> & "c"'), /A &lt;b&gt; &amp; &quot;c&quot;/);
  const tree = { type: 'root', children: [para('Sözdizimi [[video:abc|x]] cümlenin içinde.')] };
  remarkInlineVideo({ publicDir: publicDir(['abc']) })(tree, { path: 'x.md' });
  assert.equal(tree.children[0].type, 'paragraph');
});

test('INLINE_VIDEO finds every id in a markdown body', () => {
  const body = 'a\n\n[[video:AAA|bir]]\n\nb\n\n[[video:B-_9|iki]]\n';
  assert.deepEqual([...body.matchAll(INLINE_VIDEO)].map((m) => m[1]), ['AAA', 'B-_9']);
});
```

- [ ] **Step 2: Run and see them fail**

Run: `fnm exec --using=v24.17.0 node --test scripts/tests/remark-inline-video.test.mjs`
Expected: FAIL, module not found.

- [ ] **Step 3: Write the plugin**

`src/lib/remark-inline-video.mjs`:

```js
// Remark plugin: a paragraph that is exactly `[[video:<id>|<title>]]` becomes one video card, the
// same markup VideoWall.astro renders, so src/scripts/video-wall.ts plays it (tap = sound + controls).
// The mp4 must exist in public/videos/stories/; a missing file fails the build.
import { existsSync } from 'node:fs';
import { join } from 'node:path';

const LINE = /^\[\[video:([A-Za-z0-9_-]+)\|([^\]]+)\]\]$/;
/** Every video line of a markdown body (global; group 1 = id, group 2 = title). */
export const INLINE_VIDEO = /^\[\[video:([A-Za-z0-9_-]+)\|([^\]]+)\]\]$/gm;

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const PLAY = '<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';

export function inlineVideoHtml(id, title) {
  const t = esc(title);
  return (
    `<figure class="vw-inline" data-cg="video-wall"><div class="vw-card" data-vid="${id}"><div class="vw-phone">` +
    `<video class="vw-video" src="/videos/stories/${id}.mp4" poster="/videos/stories/${id}.webp" preload="none" playsinline muted loop></video>` +
    `<button type="button" class="vw-play" aria-label="${t}: videoyu sesli izle">${PLAY}</button>` +
    `</div></div><figcaption>${t}</figcaption></figure>`
  );
}

export function remarkInlineVideo({ publicDir = 'public' } = {}) {
  return (tree, file) => {
    const visit = (node) => {
      if (!Array.isArray(node.children)) return;
      node.children = node.children.map((child) => {
        if (child.type === 'paragraph' && child.children?.length === 1 && child.children[0].type === 'text') {
          const m = LINE.exec(child.children[0].value.trim());
          if (m) {
            const [, id, title] = m;
            const mp4 = join(publicDir, 'videos', 'stories', `${id}.mp4`);
            if (!existsSync(mp4)) throw new Error(`${file?.path ?? 'markdown'}: [[video:${id}]] has no ${mp4}`);
            return { type: 'html', value: inlineVideoHtml(id, title.trim()) };
          }
        }
        visit(child);
        return child;
      });
    };
    visit(tree);
  };
}
```

- [ ] **Step 4: Run and see them pass**

Run: `fnm exec --using=v24.17.0 node --test scripts/tests/remark-inline-video.test.mjs`
Expected: 4 tests pass.

- [ ] **Step 5: Register the plugin and style the card**

`astro.config.mjs`: add the import next to the other local imports and the `markdown` key next to `compressHTML`:

```js
import { remarkInlineVideo } from './src/lib/remark-inline-video.mjs';
```

```js
  markdown: { remarkPlugins: [remarkInlineVideo] },
```

`src/styles/line-art.css`, directly after the last `.vw-` rule of the video wall block:

```css
/* One video inside guide text (remark-inline-video.mjs): a centred phone card with its caption. */
.prose-cg .vw-inline { width: min(100%, 270px); margin: 1.75rem auto; }
.prose-cg .vw-inline .vw-card { list-style: none; }
.prose-cg .vw-inline figcaption { margin-top: 0.75rem; text-align: center; font-size: 0.875rem; color: var(--color-ink-700, #35505B); }
```

- [ ] **Step 6: Write the failing JSON-LD tests**

Append to `tests/jsonld.test.ts` (add `videoObject` to the import list at the top):

```ts
describe('videoObject', () => {
  const page: GraphPage = { title: 'x | Campus Global', description: 'd'.repeat(80), path: '/rehber/italya-ogrenci-deneyimi/' };
  it('builds a VideoObject with absolute urls, upload date and ISO duration', () => {
    const node = videoObject(page, { id: 'DeL_pZbx8j5', title: 'Roma’da tıp okuyor', uploaded: '2026-10-07', seconds: 85 });
    expect(node).toMatchObject({
      '@type': 'VideoObject',
      '@id': ids.video(page.path, 'DeL_pZbx8j5'),
      name: 'Roma’da tıp okuyor',
      uploadDate: '2026-10-07',
      duration: 'PT1M25S',
      contentUrl: 'https://campusglobal.com.tr/videos/stories/DeL_pZbx8j5.mp4',
      thumbnailUrl: ['https://campusglobal.com.tr/videos/stories/DeL_pZbx8j5.webp'],
    });
  });
  it('returns null without an upload date', () => {
    expect(videoObject(page, { id: 'abc', title: 't' })).toBeNull();
  });
});
```

Run: `fnm exec --using=v24.17.0 npx vitest run tests/jsonld.test.ts`
Expected: FAIL, `videoObject` is not exported.

- [ ] **Step 7: Implement the builder and the data fields**

`src/lib/jsonld.ts`: add to the `ids` object, after `list`:

```ts
  video: (path: string, id: string) => `${canonical(path)}#video-${id}`,
```

and after `article(...)`:

```ts
/**
 * VideoObject for a video shown on the page. Google needs name, thumbnailUrl and uploadDate, so a
 * video without a known upload date gets no node.
 */
export function videoObject(page: GraphPage, v: { id: string; title: string; uploaded?: string; seconds?: number }): JsonLdNode | null {
  if (!v.uploaded) return null;
  const s = v.seconds ? Math.round(v.seconds) : 0;
  return {
    '@type': 'VideoObject',
    '@id': ids.video(page.path, v.id),
    name: v.title,
    description: `${v.title}. ${page.description}`,
    thumbnailUrl: [absolute(`/videos/stories/${v.id}.webp`)],
    contentUrl: absolute(`/videos/stories/${v.id}.mp4`),
    uploadDate: v.uploaded,
    duration: s > 0 ? `PT${Math.floor(s / 60)}M${s % 60}S` : undefined,
    publisher: ref(ids.organization),
    inLanguage: LANG,
  };
}
```

`src/data/videoStories.ts`: add to `interface VideoStory`:

```ts
  /** Instagram upload date (YYYY-MM-DD), for VideoObject.uploadDate. */
  uploaded?: string;
  /** Length in whole seconds, for VideoObject.duration. */
  seconds?: number;
```

Run: `fnm exec --using=v24.17.0 npx vitest run tests/jsonld.test.ts`
Expected: PASS.

- [ ] **Step 8: Fill `uploaded` and `seconds` from the downloaded reels**

`scripts/seo/fill-video-dates.mjs` prints the values; paste them into `videoStories.ts` (the data file stays hand-readable):

```js
// Prints `id uploaded seconds` for every video in public/videos/stories/. The upload date comes from
// the Instagram download file name (<date>_<time>_UTC_<id>.mp4), the length from ffprobe.
import { execFileSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { join } from 'node:path';

const IG = '/Users/sucreistaken/Desktop/Projects/avrupa/campusglobal-instagram';
const dates = new Map();
for (const account of ['campusgloball', 'campus.italya']) {
  for (const f of readdirSync(join(IG, account)).filter((x) => x.endsWith('.mp4'))) {
    const m = /^(\d{4}-\d{2}-\d{2})_\d{2}-\d{2}-\d{2}_UTC_(.+)\.mp4$/.exec(f);
    if (m) dates.set(m[2], m[1]);
  }
}
for (const f of readdirSync('public/videos/stories').filter((x) => x.endsWith('.mp4')).sort()) {
  const id = f.slice(0, -4);
  const sec = Math.round(Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', join('public/videos/stories', f)], { encoding: 'utf8' })));
  console.log(`${id} ${dates.get(id) ?? '(no date: not an Instagram download)'} ${sec}`);
}
```

Run: `fnm exec --using=v24.17.0 node scripts/seo/fill-video-dates.mjs`
Expected: one line per mp4. Add `uploaded: '<date>', seconds: <n>` to each `videoStories` entry that has a date. The five videos copied from the sister brand print `(no date ...)`: give them `seconds` only.

- [ ] **Step 9: Emit the nodes on guide pages**

`src/templates/GuidePage.astro`: extend the imports

```ts
import { article, faqPage, videoObject, type ArticleAuthor } from '@/lib/jsonld';
import { videoGapsFor, videosFor, videoStories } from '@/data/videoStories';
import { INLINE_VIDEO } from '@/lib/remark-inline-video.mjs';
```

and replace the `const seo = resolveSeo(...)` call with:

```ts
// VideoObject for the videos placed in the text and the ones in the wall under the hero.
const inlineIds = [...(m.entry.body ?? '').matchAll(INLINE_VIDEO)].map((x) => x[1]);
const pageVideos = [...new Set([...inlineIds, ...videos.map((v) => v.id)])]
  .map((id) => videoStories.find((v) => v.id === id))
  .filter((v): v is NonNullable<typeof v> => !!v);
const seo = resolveSeo(m.entry, {
  ogImage: data.ogImage?.src,
  jsonld: [article(graphPage, { headline: data.h1, author: articleAuthor }), faqPage(data.path, m.faqs), ...pageVideos.map((v) => videoObject(graphPage, v))],
});
```

If the existing import line for `videoStories` helpers differs (the video placement work changed that file on 2026-11-10), keep its other names and only add `videoStories`.

- [ ] **Step 10: Gate**

Run: `fnm exec --using=v24.17.0 npm run check && fnm exec --using=v24.17.0 npm run test && fnm exec --using=v24.17.0 npm run test:scripts && fnm exec --using=v24.17.0 npm run build && fnm exec --using=v24.17.0 npm run check:seo`
Expected: all pass. Then `grep -l '"VideoObject"' -r dist | head` lists the guide pages that show videos.

---

### Task 7: Transcribe the reels that have speech

**Files:**
- Create: `scripts/seo/transcribe-reels.sh`
- Output (outside the repo): `/Users/sucreistaken/Desktop/Projects/avrupa/campusglobal-instagram/transcripts/<id>.txt`

**Interfaces:**
- Consumes: the reels in `campusglobal-instagram/{campusgloball,campus.italya}/` and the placed-video list in `_bmad-output/planning-artifacts/astro-build/70-instagram-videolar-2026-11-10.md`.
- Produces: one plain-text Turkish transcript per reel id, used as the only source of student wording in Task 8.

- [ ] **Step 1: Find the whisper model**

Run: `ls ~/.cache/whisper* ~/Library/Application\ Support/*whisper* /opt/homebrew/share/whisper-cpp 2>/dev/null; cat ~/.claude/skills/video-edit/preferences.md | head -40`
Expected: a path to a `ggml-*.bin` model (the video-edit skill records the one it uses). Use that path as `MODEL` below. If none exists, download `ggml-large-v3-turbo.bin` with `whisper-cli`'s own model script named in the skill's references, after asking the user (it is a file download of about 1.6 GB).

- [ ] **Step 2: Write the script**

`scripts/seo/transcribe-reels.sh`:

```bash
#!/bin/zsh
# Turkish transcripts of the downloaded Instagram reels (whisper.cpp). Usage: transcribe-reels.sh <model.bin>
# Skips reels that already have a transcript. Output: campusglobal-instagram/transcripts/<id>.txt
set -e
MODEL=$1
IG=/Users/sucreistaken/Desktop/Projects/avrupa/campusglobal-instagram
OUT=$IG/transcripts
mkdir -p $OUT
for f in $IG/campusgloball/*.mp4 $IG/campus.italya/*.mp4; do
  id=${${f:t:r}#*_UTC_}
  [[ -s $OUT/$id.txt ]] && continue
  wav=$(mktemp -t reel).wav
  ffmpeg -loglevel error -y -i $f -ar 16000 -ac 1 $wav
  whisper-cli -m $MODEL -l tr -nt -f $wav > $OUT/$id.txt 2>/dev/null || echo "FAILED $id"
  rm -f $wav
done
ls $OUT | wc -l
```

- [ ] **Step 3: Run it**

Run: `zsh scripts/seo/transcribe-reels.sh <MODEL path from step 1>`
Expected: the last line is the transcript count (up to 147); no `FAILED` lines. Reels with only music produce near-empty files; that is fine.

- [ ] **Step 4: Spot-check three transcripts against their videos**

Open three `.txt` files of reels where a student speaks (for example `DeL_pZbx8j5`, `DYDMggjxo5j`, `DaqL7zvAg41`) and compare with the reel's caption `.txt` in the account folder: names of cities and universities must agree. Note any reel whose transcript is clearly wrong; it must not be quoted in Task 8.

---

### Task 8: Story pages for Italy and Germany

**Files:**
- Create: `src/content/pages/rehber/italya-ogrenci-deneyimi.md`
- Create: `src/content/pages/rehber/almanya-ogrenci-deneyimi.md`
- Create: FAQ files `src/content/faqs/rehber/rehber-italya-ogrenci-deneyimi--1.json` to `--4.json`, same for `almanya`
- Modify: `src/data/register.json` (two rows), `src/data/seo/keyword-targets.json` (two targets)
- Modify: `_bmad-output/planning-artifacts/astro-build/70-instagram-videolar-2026-11-10.md` (shoot list additions)

**Interfaces:**
- Consumes: transcripts from Task 7, `[[video:ID|Title]]` syntax from Task 6, video ids present in `src/data/videoStories.ts`.
- Produces: two T09 pages at `/rehber/italya-ogrenci-deneyimi/` and `/rehber/almanya-ogrenci-deneyimi/`.

- [ ] **Step 1: Collect the material**

For each country list the reels in `videoStories.ts` with that `country` and `kind` unset or `'student'`, read their transcripts and captions, and write down per reel: who speaks (only what the reel says: city of origin, university, programme), what they say about the application, the first weeks, costs, and advice. Anything the reel does not say is not written.

- [ ] **Step 2: Add the register rows**

Append to `src/data/register.json` (ids continue after the current highest `R` number; check with `grep -o '"id": "R[0-9]*"' src/data/register.json | sort | tail -1`):

```json
{"id": "R<next>", "pri": "P1", "wave": "W5", "country": "İtalya", "path": "/rehber/italya-ogrenci-deneyimi/", "status": "new", "type": "guide", "headTerm": "italya öğrenci deneyimi"},
{"id": "R<next+1>", "pri": "P1", "wave": "W5", "country": "Almanya", "path": "/rehber/almanya-ogrenci-deneyimi/", "status": "new", "type": "guide", "headTerm": "almanya öğrenci deneyimi"}
```

Replace `R<next>` with the real numbers. If `scripts/tests/content-clusters.test.mjs` restricts `wave` or `type` values, use the closest existing value it accepts (read the test first).

- [ ] **Step 3: Write the Italy page**

`src/content/pages/rehber/italya-ogrenci-deneyimi.md`, frontmatter modelled on `src/content/pages/rehber/almanya-veli-rehberi.md`:

```yaml
---
path: /rehber/italya-ogrenci-deneyimi/
template: T09
register: R<next>
title: "İtalya’da öğrenci olmak: öğrenci deneyimi | Campus Global"
description: "İtalya’da öğrenci olmak nasıl? İtalya’da okuyan öğrencilerimizin kendi anlattıkları: başvuru, IMAT, ilk haftalar, şehir ve bütçe, videolarla."
cardTitle: "İtalya öğrenci deneyimi"
cardText: "Okuyanların kendi anlattıkları, videolarla."
h1: "İtalya’da öğrenci olmak: öğrencilerimizin deneyimi"
lead: "İtalya’da okumak kâğıt üzerinde bir plan, orada yaşamak başka bir şey. Aşağıda İtalya’daki öğrencilerimiz başvurudan ilk haftalara kadar kendi yaşadıklarını anlatıyor."
pill: "Rehber · Öğrenci deneyimi"
line: rehber
country: italya
breadcrumb:
  - ["Ana sayfa", "/"]
  - ["Rehber", "/rehber/"]
  - ["İtalya öğrenci deneyimi", "/rehber/italya-ogrenci-deneyimi/"]
priority: P1
phase: "2"
headTerm: "italya öğrenci deneyimi"
supportingTerms: ["italya da öğrenci olmak", "italya da yaşam", "italya da üniversite okumak nasıl"]
ymyl: false
updatedDate: 2026-11-10
publishedDate: 2026-11-10
sources: []
sections:
  heads:
    faq: { title: "İtalya’da öğrenci olmak hakkında sorulanlar", lead: "Öğrencilerimizin en çok sorduğu sorular." }
    related: { title: "İtalya için sıradaki adımlar", lead: "Ülke rehberi, vize, bölümler ve bütçe." }
    lead: { title: "Senin hikâyeni birlikte planlayalım", lead: "Hedefini ve takvimini yaz; hangi şehir ve bölümün sana uyduğunu birlikte bakalım." }
  videos: []
  faqs:
    - rehber/rehber-italya-ogrenci-deneyimi--1
    - rehber/rehber-italya-ogrenci-deneyimi--2
    - rehber/rehber-italya-ogrenci-deneyimi--3
    - rehber/rehber-italya-ogrenci-deneyimi--4
  related:
    - /ulkeler/italya/
    - /universite/italya/
    - /universite/italya/tip/
    - /ulkeler/italya/vize/
---
```

`sections.videos: []` keeps the wall under the hero empty so the videos appear once, inside the text. If an empty list falls back to the country's videos (read `videosFor` in `src/data/videoStories.ts`), pass the first two story ids there instead and do not repeat those two inline.

Body rules:
- Five to seven H2 sections that follow the student's path: `Neden İtalya’yı seçtiler?`, `Başvuru ve IMAT süreci nasıl geçti?`, `İlk haftalar: varış ve yerleşme`, `Şehir ve günlük yaşam`, `Bütçe: burs ve masraflar`, `İtalya’ya gitmeden önce bilmek istedikleri`.
- Each section: two or three short paragraphs in our voice that summarise what the students say, then one `[[video:ID|Title]]` line with the reel that says it (title copied from `videoStories.ts`). Four to six videos on the page.
- A student is named exactly as the reel names them (first name, city, university). No surname unless the reel caption has it.
- Direct quotes only where the transcript has the sentence; mark them with Turkish quotation marks. Otherwise paraphrase.
- Numbers (burs tutarı, kira, harç) appear only when the reel states them, written as "öğrencimizin anlattığına göre" and linked to the matching fact page (`/ulkeler/italya/yasam-maliyeti/`, `/universite/italya/burslar/` if they exist; check with `ls src/content/pages/ulkeler src/content/pages/uni | grep -i ital`).
- Every section links once to the page that covers the topic in full (vize, bölümler, IMAT).
- 900 to 1,400 words.
- Where a section has no fitting reel, leave the text and add the gap to the shoot list in Step 6 instead of forcing an unrelated video.

FAQ files (four per page), same JSON shape as existing ones, `scope` set to the page path, `source: "new"`, `reviewed: false`, `updated: "2026-11-10"`. Questions come from the secondaries (`İtalya’da öğrenci olmak zor mu?`, `İtalya’da yaşam öğrenci için pahalı mı?`); answers only from the reels and linked fact pages.

- [ ] **Step 4: Write the Germany page the same way**

`src/content/pages/rehber/almanya-ogrenci-deneyimi.md`: same frontmatter pattern with `almanya`, title `Almanya’da öğrenci olmak: öğrenci deneyimi | Campus Global`, h1 `Almanya’da öğrenci olmak: öğrencilerimizin deneyimi`, `headTerm: "almanya öğrenci deneyimi"`, `supportingTerms: ["almanya da öğrenci olmak", "almanya da yaşam", "almanya nasıl bir yer"]`, related `/ulkeler/almanya/`, `/universite/almanya/`, `/universite/almanya/studienkolleg/`, `/ulkeler/almanya/vize/`. H2 path: `Neden Almanya?`, `YKS’den Almanya’ya: başvuru nasıl ilerledi?`, `Dil hazırlığı ve Studienkolleg`, `İlk aylar: şehir, yurt ve günlük yaşam`, `Bütçe ve bloke hesap`, `Yeni başlayanlara önerileri`. Germany has eight or more student reels; use five or six.

- [ ] **Step 5: Add both pages to the keyword targets**

In `src/data/seo/keyword-targets.json`:

```json
"/rehber/italya-ogrenci-deneyimi/": { "primary": "italya da öğrenci olmak", "volume": 0, "secondary": ["italya da yaşam", "italya öğrenci deneyimi"], "year": false },
"/rehber/almanya-ogrenci-deneyimi/": { "primary": "almanya da öğrenci olmak", "volume": 0, "secondary": ["almanya da yaşam", "almanya nasıl bir yer"], "year": false }
```

Look both primaries up in `data/universe.json` and `data/magic-new.json` and write the real volume if present; leave 0 if not (the audit found this query family small in the pool; the pages exist on the user's own ranking experience with story pages).

- [ ] **Step 6: Shoot list**

Append to the "Çekilecek videolar" section of `70-instagram-videolar-2026-11-10.md`, one row per section that had no fitting reel: page, section heading, what the video should show, length (30 to 60 seconds), one-line prompt for the student.

- [ ] **Step 7: Gate and look at the pages**

Run: `fnm exec --using=v24.17.0 npm run check && fnm exec --using=v24.17.0 npm run test:scripts && fnm exec --using=v24.17.0 npm run build && fnm exec --using=v24.17.0 npm run check:seo && fnm exec --using=v24.17.0 node scripts/check-keywords.mjs dist`
Expected: all pass, both new pages counted, `dist/rehber/italya-ogrenci-deneyimi/index.html` contains `class="vw-inline"` and `"VideoObject"`.

Then start the dev server (`fnm exec --using=v24.17.0 npx astro dev --background`), open both pages in Claude in Chrome, tap one inline video (it must play with sound and controls), check the page at desktop width and in the 390 px frame, and stop the server (`npx astro dev stop`).

---

### Task 9: Wire the gate in and hand over for review

**Files:**
- Modify: `package.json` (`check:seo` script)
- Create: `_bmad-output/planning-artifacts/seo-engine/plan-0-rapor.md`

**Interfaces:**
- Consumes: everything above.
- Produces: `npm run verify` that includes the keyword gate; a Turkish report for the user.

- [ ] **Step 1: Add the gate to `check:seo`**

In `package.json`, append to the `check:seo` script value: ` && node scripts/run-if-exists.mjs scripts/check-keywords.mjs dist`.

- [ ] **Step 2: Full verification**

Run: `fnm exec --using=v24.17.0 npm run verify`
Expected: check 0 errors, vitest and node tests pass, build succeeds, all five gates print `OK`.

- [ ] **Step 3: Write the report (Turkish, no em-dash)**

`plan-0-rapor.md` with: before and after counters of `check-keywords` (from the two JSON reports); the list of pages whose title or H1 changed (old and new, from `git diff --stat` and the frontmatter diffs); the two story pages with the videos used; the cannibalisation decisions; soft gaps left open and why; the shoot list; what was checked in the browser and what was not.

- [ ] **Step 4: Stop for the user**

Tell the user the work is ready locally and ask whether to publish it to the preview (`preview/deploy.sh`, which is what "canlıya al" means for this project). Do not deploy before the answer.

---

## Self-Review Notes

- Spec 4.6 (existing-page keyword audit): Tasks 1 to 5 and 9. Spec 4.5 (story pages with videos, shoot list for gaps, no invented quotes): Tasks 6 to 8. Spec decision 5 (nothing live without review): Global Constraints and Task 9 Step 4.
- Not in this plan by design: school database and pages (plan 1), fresh-data pages (plan 2), content engine (plan 3), panel (plan 4), the 346 new-page clusters from the audit (they feed plans 1 to 3).
- Names used across tasks: `covers`, `windowCovers`, `auditPage`, `run` (Task 1); `INLINE_VIDEO`, `inlineVideoHtml`, `remarkInlineVideo` (Task 6); `videoObject`, `ids.video`, `VideoStory.uploaded`, `VideoStory.seconds` (Task 6, used in Tasks 6 and 8).

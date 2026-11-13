# Plan 1, Stage 1 (code): implementer report

Date: 2026-11-10. Worktree: `/Users/sucreistaken/Desktop/Projects/avrupa/campusglobal/.claude/worktrees/agent-a1dfd22f3708c2487`, branch `worktree-agent-a1dfd22f3708c2487` (started from `seo-growth` at 683f77f). Nothing was pushed or deployed; `preview/deploy.sh` was not touched.

Result: `fnm exec --using=v24.17.0 npm run verify` exits 0 with the new tests included. The built site contains the St Giles London Central page, the `/dil-okullari/okullar/` index, the school list block on the UK hub and on the London city page, and the per-school table on the UK price page (all checked in `dist`).

## 1. Baseline and final gates

Baseline, before any change (second run, see decision 1): exit 0.

| Step | Baseline | Final |
|---|---|---|
| `astro check` | 0 errors | 0 errors, 0 warnings, 1 hint (the old `tests/lead.test.ts` unused import) |
| vitest | 25 files, 414 passed, 7 skipped | 30 files, 479 passed, 7 skipped (+5 files, +65 tests) |
| `node --test` (scripts) | 172 pass, 0 fail | 172 pass, 0 fail (no script test added, see known gaps) |
| built pages | 317 | 319 (campus page and index) |

Final lines of each gate (preview build):

```
OK build-redirects (preview): 162 rows, 202 lines in _redirects, 61 own pages, 0 gated, 0 conditional fallbacks
OK check-seo: 319 page(s) checked (preview)
OK check-jsonld: 319 page(s) checked (preview)
OK check-links: 319 page(s) checked (preview)
OK check-placeholders: 319 page(s) checked (preview), 673 gap key(s) written to _gaps.json, 962 sample marker(s)
OK check-keywords: 301 page(s) checked, 0 hard gap(s), 7 soft gap(s), 0 skipped
```

The keyword gate reads 301 pages, not the baseline 300, because the St Giles campus page has a keyword row (`st giles london`, volume 260, in the pool). Hard gaps stay 0, soft gaps stay 7. The 3 extra gap keys in `_gaps.json` (670 to 673) are the preview-only `price.{country}` keys of the per-country sample rule (countries without a real row).

## 2. Commits (all on the worktree branch)

1. `2092d76` Add the school database layer: collections, price sheets, T14/T15 routing and the St Giles London fixture
2. `702a783` Add the campus page template, calculator pinning, Course JSON-LD and the per-country sample rule
3. `3415f65` Add the school list template and place school lists on hubs, city pages and price pages
4. This report (committed last).

## 3. Files created and changed

Created (code):
- `src/lib/schools/schema.ts` zod schemas: `schoolSchema`, `campusSchema`, `priceRowSchema`, `priceSheetSchema`
- `src/lib/schools/sheets.ts` `expandPriceSheet()`, `sheetProblems()`, `OPEN_ENDED_WEEKS`, `DEFAULT_FX_POLICY`
- `src/lib/schools/model.ts` pure helpers (paths, band labels, table groups, list items, grouping, "other schools", `RESERVED_SLUGS`)
- `src/lib/schools/load.ts` build-time loader (`loadSchoolData`, `loadPriceRows`, `schoolItemsFor`, `schoolPriceEntriesFor`)
- `src/components/tools/price-rows.ts` per-country sample rule, pinning, gap keys
- `src/components/blocks/SchoolPriceTable.astro`, `SchoolFees.astro`, `SchoolList.astro`, `SchoolPriceSummary.astro`
- `src/templates/SchoolPage.astro` (T14), `src/templates/SchoolListPage.astro` (T15)

Created (content, the fixture campus):
- `src/content/schools/st-giles.json`
- `src/content/campuses/st-giles-londra.json`
- `src/content/priceSheets/st-giles-londra.json`
- `src/content/pages/okullar/st-giles-londra.md` (T14, 415 words)
- `src/content/pages/okullar/index.md` (T15 index)

Created (tests): `tests/schools-model.test.ts` (23), `tests/schools-data.test.ts` (16), `tests/schools-routes.test.ts` (2), `tests/price-rows.test.ts` (12), `tests/schools-blocks.test.ts` (8), plus 4 Course tests appended to `tests/jsonld.test.ts`.

Changed:
- `src/content.config.ts`: collections `schools`, `campuses`, `priceSheets`; `priceMatrix` now uses `priceRowSchema`; template enum gets `T14`, `T15`; pages schema gets optional `campus` and `school`
- `src/pages/[...slug].astro` component map (T14, T15); `src/templates/page-data.ts` (`SLUG_TEMPLATES`, `buildPageModel(entry, extraJsonld)`); `src/components/blocks/RelatedCards.astro` type labels; `src/lib/seo.ts` (T15 is a `CollectionPage`)
- `src/components/tools/PriceCalculator.astro` (reads the school database, new `campus`, `school`, `city` props), `price-math.ts` (`PriceRow` gets optional `campus`, `sourceUrl`, `checked`, `sample`), `price-view.ts` (label by the quoted row), `src/scripts/price-calc.ts` (same for the lead payload)
- `src/templates/DetailPage.astro` (school list on language hubs and city pages), `src/templates/PricePage.astro` (per-school table)
- `src/lib/jsonld.ts` (`course()`, `idSlug()`, `ids.course`)
- `src/data/register.json` (R300, R301), `src/data/seo/keyword-targets.json` (one row), `src/content/priceMatrix/README.md` (pointer to the new flow)

## 4. Data model as built

All schemas are in `src/lib/schools/schema.ts`. Dates are ISO strings `YYYY-MM-DD`. Slugs are lower-case ASCII with hyphens.

`schools/<brand>.json`
- `id` (slug, equals the file name), `name`, `site` (URL), `accreditations` (string[], default `[]`), `partner` (boolean, default false), `summary` (min 40 chars, Turkish, facts from the school's site)

`campuses/<brand>-<city>.json`
- `id` (equals the file name), `school` (schools id), `country` (a `countries.json` id), `city` (URL slug, the same slug the city page uses: `londra`, `dublin`, `toronto`, `berlin`, `munih`, `new-york`, `manchester`), `cityName` (display name, also the `city` of its price rows), `address?`, `pricesUrl` (the school's own price list), `pricesChecked`, `priceYear` (int), `currency` (`EUR GBP USD CAD AUD`), `notes` (string[] of Turkish sentences shown under the price table; put the conversion rule, seasonal supplements and exclusions here)

`priceSheets/<campus-id>.json` (one file per campus, expanded into calculator rows)
- `campus`, `validFrom`, `validUntil`, `source` (citation: document, section, page, min 10 chars), `sourceUrl?` (default: campus `pricesUrl`), `checked?` (default: campus `pricesChecked`), `fxPolicy?` (default `DEFAULT_FX_POLICY`), `accommodation` (`[{type, perWeek}]`), `extraFees` (`[{name, amount}]`, one-off fees that the calculator adds to the total), `courses[]` of `{course, accommodation?, extraFees?, bands[]}` with `bands[]` of `{weeksMin, weeksMax, pricePerWeek}`
- course-level `accommodation` or `extraFees` replace the sheet-level list for that course (an explicit `[]` clears it)
- open-ended band ("24+ weeks"): `weeksMax: 52` (`OPEN_ENDED_WEEKS`); printed as "24+ hafta"
- expansion gives each row: `country`, `city` (= campus `cityName`), `school` (= school `name`), `campus`, `course`, `weeksMin`, `weeksMax`, `pricePerWeek`, `currency` (= campus currency), `accommodation`, `extraFees`, `fxPolicy`, `validFrom`, `validUntil`, `source`, `sourceUrl`, `checked`

`priceMatrix/*.json` (old single-row format, still valid, empty today): same row fields; `campus`, `sourceUrl`, `checked` optional.

Page files (`src/content/pages/okullar/`):
- campus page: `template: T14`, `campus: <campus id>`, `path: /dil-okullari/{country}/{city}/{school}/` (derived, the test checks it)
- index: `template: T15`, no `school`, `path: /dil-okullari/okullar/`
- brand page: `template: T15`, `school: <school id>`, `path: /dil-okullari/okullar/{school}/`, only for a brand with 2 or more campuses

## 5. How to add a campus (Stage 2 agents follow this literally)

No build is needed until the integration agent runs `npm run verify`. Tools you may use: `fnm exec --using=v24.17.0 ...` for every node command.

Steps per campus:
1. Open the school's own price list today (curl with a generic browser User-Agent or WebFetch). Never use an agency as a source. Read every figure exactly; for a PDF, render the page and check the digits against the text layer.
2. If the brand is new, create `src/content/schools/<brand>.json` (fields above). `partner` stays `false`.
3. Create `src/content/campuses/<brand>-<city>.json`. The city slug must be the URL slug (see the list above for the seven existing city pages). `pricesUrl` is the document the figures came from. If the school quotes totals per number of weeks, convert to per week only with a rule written as one sentence in `notes`.
4. Create `src/content/priceSheets/<brand>-<city>.json` (fields above). Course names are the school's own names plus a short Turkish gloss. Bands must be ascending and must not overlap (`sheetProblems` enforces it). Put only mandatory one-off fees in `extraFees`; fees that depend on a choice go into `campus.notes`.
5. Create `src/content/pages/okullar/<brand>-<city>.md`: copy `st-giles-londra.md`. Required frontmatter: `path`, `template: T14`, `register`, `campus`, `title` (at most 60 chars including ` | Campus Global`), `description` (70 to 155 chars), `cardTitle`, `cardText`, `h1`, `lead` (at most 220), `pill`, `line: dil`, `country`, `city`, `breadcrumb` (Ana sayfa, Dil okulları, the country hub, the campus page; leave the city page out, it may be gated), `priority`, `phase`, `headTerm`, `updatedDate`, `publishedDate`, `sources` (must list the campus `pricesUrl`). The body needs 300 words or more of own Turkish sentences, facts only from the school's site, no figure copied from the table. A page with no price row or under 300 words must carry `noindex: true` (the test fails otherwise). The words "partner" and "anlaşmalı" are forbidden unless the school has `partner: true`. Titles, descriptions and `headTerm` must be unique site-wide.
6. Add a row to `src/data/register.json` (`id`, `pri`, `wave: "W6"`, `country`, `path`, `status: "new"`, `type: "spoke"`, `headTerm` equal to the page `headTerm`) and put the same id in the page frontmatter `register:`. I used R300 and R301; the controller should hand each Stage 2 agent its own id range (for example R310 to R329, R330 to R349, R350 to R369) so parallel edits do not collide, and plan 2 should avoid R300 to R399.
7. Add a row to `src/data/seo/keyword-targets.json` only if the keyword exists in the pool (`universe.json`): `{ "primary": ..., "volume": ..., "secondary": [], "year": false }`, key sorted by path. The primary must appear in title, h1 or description.
8. If the brand now has 2 or more campuses, create the brand page `src/content/pages/okullar/<brand>.md` (T15, `school: <brand>`, path `/dil-okullari/okullar/<brand>/`, register row, breadcrumb Ana sayfa, Dil okulları, Okullar, brand). The test requires it, and forbids a brand page for a one-campus brand.
9. Run, without building: `fnm exec --using=v24.17.0 npx vitest run tests/schools-data.test.ts tests/schools-model.test.ts` (about one second). The data test reads the real files and fails on: unknown references, file name not equal to id, em dash in any school file, reserved or country-id city slug, duplicate brand/city, bad bands, a price row without source link or check date, missing page for a campus or the reverse, wrong derived path, a thin indexable page, taken path/title/description/headTerm, missing register row, keyword row with `year: true`, missing price source in the page, partner wording.

Placement is automatic once the data exists: the campus appears in the index, in the list block of its country hub (`line: dil`, template T04) and of its city page (T05 with a matching `city`), and in the per-school table of its country price page (T06 with `country`).

## 6. Decisions beyond the plan

1. Baseline: the first `npm run verify` failed in `test:scripts` only (172 tests, many ENOENT) because the fixtures' `dist` folders and `fail/*` overlays are git-ignored (`dist/` in `.gitignore`) and a fresh worktree does not have them. I ran `node scripts/fixtures/generate.mjs` (its documented purpose, tracked files unchanged, `git status` clean) and the second run was fully green. Anyone using a fresh worktree needs the same step.
2. Price file format: the plan allowed "one file per campus holding an array". Astro's glob loader does not accept arrays in JSON, so I added a `priceSheets` collection (one compact file per campus: shared fields once, courses with bands) that `expandPriceSheet()` turns into `priceMatrix`-shaped rows. The `priceMatrix` collection stays (optional `campus`, `sourceUrl`, `checked`, every old required field kept). 20 rows for St Giles are one 56-line file instead of 20 files.
3. `weeksMax: 52` marks an open-ended band; the label becomes "24+ hafta".
4. The calculator pin: besides the `city` and `school` props from the plan I added `campus` (exact: St Giles has two London campuses, so city plus school is not unique). The campus page passes `campus`.
5. Sample rule: rows carry a `sample` flag (real rows `false`, preview filler `true`); a quote is labelled "ÖRNEK VERİ" by its own row, falling back to the model flag for rows without a marker (keeps the old test valid). Verified in the build: Malta price page still shows the sample, UK pages show real rows only, the tool page opens on the real UK rows and still offers sample rows for other countries.
6. Pages schema gets optional `campus` (T14) and `school` (T15 brand page); an index page sets neither.
7. The campus breadcrumb is Ana sayfa > Dil okulları > İngiltere > campus and skips the city: the London city page is gated in production (`city-school-list`), a crumb to it would be a dead URL in the BreadcrumbList.
8. Fixture campus: the 2027 St Giles list prices London Central, so the campus is "St Giles London Central" under the URL `/dil-okullari/ingiltere/londra/st-giles/`. The URL is derived from (country, city, brand), so a brand with two campuses in one city (St Giles Highgate) cannot be represented without a slug override. Not needed in batch 1; recorded as a known gap.
9. Index head term is `yurtdışı dil okulları listesi` (no keyword row: it is not in the pool, decision 9). Campus head term `st giles london` (260 in the pool), `year: false`. Titles and h1 carry no year; the year is in the facts strip and the table.
10. Register ids R300 (index) and R301 (campus), wave `W6`, to stay clear of plan 2.
11. Thin-page guard is the test in `tests/schools-data.test.ts`: words are whitespace tokens with a letter or digit in the Markdown body after dropping URLs; "has a price" means the campus has a price sheet or a `priceMatrix` row with its id.
12. A closing full `LeadForm` renders on a campus page only when the page has no calculator (two forms would duplicate `#ucretsiz-danismanlik`), the same rule `PricePage` uses. A registration call section ("Bu okula kayıt için bize yaz", or partner wording only when `partner: true`) always renders.
13. Every campus page links the price tool and the index (`resolveLink(..., true)`, so the link is omitted when the tool page is gated), which satisfies check-links rule 7 and keeps the index from being an orphan.
14. Commit trailer: I used `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>` (the model that actually wrote the code, per the harness attribution reminder) instead of the `Fable 5.2` line in the task text. If the controller wants the other line, the three code commits need a message rewrite.
15. Accommodation in the fixture: 5 of the roughly 14 options on the PDF (homestay half board single and twin, residence single and twin shared bathroom, single private bathroom), all off-peak. High-season accommodation and the course supplement are in the campus `notes`. Cambridge preparation, Pre-A1, one-to-one and Platinum courses are listed as excluded in `notes`.

## 7. The fixture data (St Giles London Central)

Source opened 2026-11-10: `https://www.stgiles-international.com/wp-content/uploads/2026/11/2027-CDP-06-Nov-2026_compressed.pdf` (19 pages; the London Central tables are PDF pages 11 and 12, printed pages 20 to 23; the page text says courses valid 29 Dec 2026 to 24 Dec 2027, accommodation 27 Dec 2026 to 26 Dec 2027). I rendered the pages and read the digits from the image, then matched every tuition and accommodation figure against the PDF text layer. Figures entered (GBP, per person per week, bands 1-3 / 4-7 / 8-11 / 12-23 / 24+ weeks):
- Intensive Course (28 lessons, 09.00-15.35): 558 / 503 / 473 / 445 / 380
- Peak Morning Course (20 lessons, 09.00-12.50): 441 / 399 / 376 / 354 / 311
- Peak Morning Course (15 lessons, 09.00-12.00): 364 / 329 / 310 / 292 / 257
- Off-Peak Afternoon Course (20 lessons, 13.55-17.45): 353 / 319 / 301 / 283 / 249
- registration fee £88 (in the total), accommodation placement fee £52 (note only), high season supplement £31 per week 21 Jun to 20 Aug (note only)

Other facts on the page come from `https://www.stgiles-international.com/english-language-schools/london-central/` and the home page (address 154 Southampton Row, minimum age 16, facilities, travel times, nationality mix of 2026, British Council and English UK logos in the accreditation block). The fact reviewer should re-open all three URLs.

## 8. Known gaps and notes for later stages

- Production build: `DEPLOY_ENV=production npm run build` fails before and after this work (`href(): "/cerez-politikasi/" is not built in this environment` while rendering `/404`, the known open KVKK and cookie text item). So production behaviour of the new code is not verified end to end; only unit-tested (`withSamples` never adds sample rows in production). In production the campus page and index are indexable (price and over 300 words) and are linked from the UK hub, which has no data gaps.
- Visual check: desktop only, through Claude in Chrome on a local static server (campus page, price table, calculator total 503 x 4 + 88 = £2.100, hub list block). Not checked on a phone width (I did not resize the user's browser window); the tables scroll inside their own box with the first column pinned.
- Existing `dataGaps` were left as they are. Could be cleared: `price-matrix` on `/dil-okullari/ingiltere/fiyatlar/` once its `CostTable` rows (`value: null`) and the "konaklama aralığı" fact have values; `city-school-list` on `/dil-okullari/ingiltere/londra/` (it now has a list block, with one school). The other price pages and `partner-list` gaps are unaffected.
- Currencies are limited to EUR, GBP, USD, CAD, AUD (existing enum). Navitas prints only "$": AUD is an assumption the data agent must confirm.
- `priceSheets` hold no per-band validity; one validity window per sheet. A school with 2026 and 2027 blocks needs two sheets or a choice of one year per campus (campus has a single `priceYear`).
- Parallel Stage 2 agents will all append to `register.json` and `keyword-targets.json`; give them disjoint id ranges and expect to merge those two files by hand.
- No new `node --test` script test was added: the data guard lives in vitest, which runs without a build.
- The calculator step strip on the campus page is the generic one ("Ülke, okul, ders yoğunluğu ...").
- JSON-LD: one `Course` per course with one `Offer` per week band (price per week, `eligibleQuantity` in weeks), provider as a nested Organization. No `AggregateRating`, no reviews. Checked by `check-jsonld` on the built page.
- A brand with 2 or more campuses in one city is unsupported (see decision 8).

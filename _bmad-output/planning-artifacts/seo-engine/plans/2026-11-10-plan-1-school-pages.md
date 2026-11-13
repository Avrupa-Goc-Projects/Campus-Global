# Plan 1: language-school database and school pages (batch 1)

**Goal:** a school database (brands, campuses, real price rows) and school pages built from it, shown on the preview with 16 campuses of 15 brands.
**Spec:** `_bmad-output/planning-artifacts/seo-engine/2026-11-10-seo-buyume-tasarimi.md` section 4.1 (binding). **Facts about the codebase and the sources:** `plans/plan-1-inventory.md` (read Part A and Part C before writing code; Part B4 before entering data).
**Method (owner asked for speed without a quality drop):** lean plan, decisions fixed here, implementers write the code test-first; one code stage in an isolated worktree, then parallel data agents without builds, one integration build, one fact review that re-opens every price source, one code review.

## Global constraints

- Node via `fnm exec --using=v24.17.0 ...`. `npm run verify` must pass at the end of every stage that builds.
- Never write the em-dash character (U+2014), in code, comments, data or copy. Imported school text must be sanitised (the gates fail on it).
- Code, comments, file names, commit messages in English. Visitor copy in Turkish, "sen" address, no invented facts: every figure, date, accreditation and claim about a school comes from the school's own website, with the URL recorded.
- Never use a competitor agency as a price source. Never copy text from a competitor or from the school's site: facts only, own sentences.
- "Partner" wording only where `partner: true`. Batch 1 sets `partner: false` everywhere (the owner has not named partners).
- Do not weaken an existing gate to pass it. Do not touch `preview/deploy.sh`. No deploy.
- Titles at most 60 characters including ` | Campus Global`, descriptions 70 to 155, both unique site-wide; `headTerm` unique site-wide.

## Decisions (controller rulings; cost if wrong in brackets)

1. **One `pages` Markdown file per URL**, as the offices do (inventory A2, C2): `src/content/pages/okullar/<campus>.md` carries frontmatter (path, title, description, template, `campus: <id>`, headTerm, noindex) and the unique body text. Routes, sitemap, `href()` and the gates then work unchanged. [A generator can replace hand-written files later; nothing is lost.]
2. **URLs:** campus page `/dil-okullari/{country}/{city}/{brand}/`; brand page `/dil-okullari/okullar/{brand}/` only when the brand has two or more campuses in the data; index `/dil-okullari/okullar/` listing every campus grouped by country and city. City pages are not created by this plan; a campus page does not require one. Reserved second-level words (inventory C1) may never be used as a city slug: add a test. [Changing a URL pattern later means redirects.]
3. **Data:** `src/content/schools/<brand>.json` (`id, name, site, accreditations[], partner, summary`), `src/content/campuses/<brand>-<city>.json` (`id, school, country, city, cityName, address?, pricesUrl, pricesChecked, priceYear, currency, notes?`). Prices are `priceMatrix` rows (the calculator already reads them): extend that schema with optional `campus`, `sourceUrl`, `checked`; keep every existing required field. If the flat one-file-per-row folder is unworkable for 16 campuses, allow one file per campus holding an array, and say so in the report. [Schema churn in batch 2.]
4. **Thin-page guard (spec 4.1):** a test fails when a campus page lacks `noindex: true` while its campus has no price row or its body has fewer than 300 words. No runtime computation.
5. **Campus page (new template T14 `SchoolPage`):** H1; facts strip (city, lowest weekly price, price year); price table per course (week bands, per-week price, school's currency) with a visible source link and "checked on" date; registration and other fees; accommodation rows when the source gives them; the price calculator pinned to this campus (add `city` and `school` props to `PriceCalculator`); body text; "other schools in this city / country"; contact call ("Bu okula kayıt için bize yaz", or partner wording when `partner: true`); the mandatory link to `/araclar/dil-okulu-fiyat-hesaplama/`. JSON-LD: `Course` with `Offer` per course, `BreadcrumbList`. No TL conversion in batch 1 (the repo has no exchange-rate source). No generated FAQs in batch 1. [TL column and FAQs are additive later.]
6. **List template T15 `SchoolListPage`** serves the index and brand pages (`ItemList` JSON-LD).
7. **Inbound links:** a `SchoolList` block on each country hub that has campuses, on the seven existing city pages when campuses exist for that city, and a per-school price table on the country price pages (`/dil-okullari/{country}/fiyatlar/`) built from the same rows. Existing `dataGaps` on those pages stay as they are in batch 1 (report which could be cleared).
8. **Preview sample prices:** today the first real row switches the sample off everywhere (inventory A4). Change to per country: on preview a country with no real rows still shows the sample. Production behaviour unchanged.
9. **Keyword targets:** add a row to `src/data/seo/keyword-targets.json` only for a campus or brand whose keyword exists in the pool (`research/seo-2026-11-10/data/universe.json`), `year: false`. Register rows in `src/data/register.json` for every new URL.

## Stage 1: code (one implementer, isolated worktree, commits allowed on its branch)

Deliver, test-first, with the single fixture campus **St Giles London** entered from the school's official price list (inventory B4 has the URL; re-open it, quote figures exactly):
- Task 1: collections, schema extension, template enum and route plumbing for T14/T15 (inventory C2 lists the four places), the reserved-slug test, the thin-page guard test.
- Task 2: `SchoolPage`, calculator pinning, JSON-LD builders (reuse `src/lib/jsonld.ts` patterns, add tests in `tests/jsonld.test.ts` style), the per-country sample rule with a test.
- Task 3: `SchoolListPage` (index page content file included), the `SchoolList` block and its placement on hubs, city pages and price pages.
- Gate: `npm run verify` green; the St Giles page, the index and the UK hub block visible in the build; report with file list, test counts, the keyword gate line and every decision taken beyond this plan.

## Stage 2: data and copy (three agents in parallel, main tree, NO builds)

Each agent takes five brands from inventory B4 (the batch: St Giles International, The London School of English, Oxford School of English; Cork English College, Delfin English School, Galway Cultural Institute; Maltalingua, IELS Malta; ELS Language Centers, Rennert New York; ILSC with Toronto and Vancouver, Global Village; GLS Berlin, Humboldt-Institut; Navitas English). Per campus: open the official price list today, write the school and campus JSON and the price rows with `sourceUrl` and `checked`, convert totals to per-week only with the rule recorded in `notes`, write the page Markdown (300 or more words of own sentences, facts only from the school's site, sources listed), register row, keyword row if the pool has one. A brand without a readable current price list is dropped and reported, not guessed.

## Stage 3: integration and review

One integration agent: full `npm run verify`, fix what the build shows, write the batch report. Then in parallel: a fact reviewer that re-opens every `sourceUrl` and checks every figure and claim; a code reviewer on the most capable model over the whole diff. One fix wave, controller adjudicates the rest, preview deploy, owner report in Turkish.

## Deferred (recorded, not built)

TL prices; generated FAQs; city pages for new cities; brand pages for single-campus brands; clearing `price-matrix` / `city-school-list` / `partner-list` gaps; bulk import of the remaining 200+ brands (batch 2, after the owner has seen batch 1); Kaplan, ILAC and the brands with no readable public price list.

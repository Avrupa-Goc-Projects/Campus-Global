# Plan 1 inventory: language-school database and programmatic pages

Date: 2026-11-10. Read-only groundwork. Nothing under `src/`, `scripts/`, `public/` was edited; nothing was built, run, committed or deployed. All paths are relative to `/Users/sucreistaken/Desktop/Projects/avrupa/campusglobal` unless absolute. Design source: `_bmad-output/planning-artifacts/seo-engine/2026-11-10-seo-buyume-tasarimi.md` (section 4.1 lines 54-66, section 5 item 1 line 114).

Method notes (what is and is not verified):
- Part A is read from the code at the cited `file:line`. I did not run `astro build`, `vitest` or the check scripts, so "would fail" statements are derived from reading the gate code, not from a run.
- Part B3: no python xls reader is installed (`xlrd`, `pandas`, `openpyxl` all missing). I did not install anything and did not run `soffice`. A CSV conversion of the same xls already existed in the session scratchpad (`/private/tmp/claude-501/-Users-sucreistaken-Desktop-Projects-avrupa-campusglobal/c05a4a1c-ea24-45d7-bdf7-62143572351d/scratchpad/xls/out/xls6aeee2fe7230b.csv`, made earlier in this session, not by me). I read only the institution name, city, country, website, "Institutional Partnerships sought?" and description columns. That CSV contains personal contact data and should be deleted when the session is done.
- Part B4: every price figure below was read from the school's own site or PDF on 2026-11-10 with curl (generic browser User-Agent). Figures marked "image-verified" were checked against a rendered page image of the PDF. Competitor agencies were not used as a price source.

---

## Part A: codebase facts

### A1. `src/content.config.ts`

Eleven collections are exported at line 345: `pages, faqs, offices, stories, consultants, exams, priceMatrix, countries, countryLines, lines, cities`. There is no `schools` or `campuses` collection today (the design's `src/content/schools/` and `src/content/campuses/` do not exist; `ls src/content` shows consultants, exams, faqs, offices, pages, priceMatrix, stories).

| Collection | Loader (line) | Schema facts |
|---|---|---|
| `pages` | `glob({ pattern: '**/*.md', base: './src/content/pages' })` (15) | lines 16-166, see below |
| `faqs` | `glob({ pattern: '**/*.json', base: './src/content/faqs' })` (170) | `q`, `a`, `scope: string[]`, `source: 'live' or 'new'`, `reviewed: boolean default false`, `updated: date or null` (171-178). FAQ id = path under `faqs/` without extension, e.g. `dil/malta-fiyatlar-sezon`; pages reference it through `sections.faqs: reference('faqs')[]` (127). `src/content/faqs/dil/` holds 210 JSON files. |
| `priceMatrix` | `glob({ pattern: '*.json', base: './src/content/priceMatrix' })` (273): flat, not recursive | one JSON file per row (272-290): `country`, `city`, `school`, `course`, `weeksMin`, `weeksMax` (ints), `pricePerWeek` (positive), `currency: enum('EUR','GBP','USD','CAD','AUD')` (282), `accommodation: [{type, perWeek}]`, `extraFees: [{name, amount}]`, `fxPolicy` (string, required), `validFrom`, `validUntil` (required dates), `source` (free text, required). Folder contains only `README.md` today. `README.md` rules: "Never type a price by hand or copy one from a competitor"; one file per row; removing `dataGaps: ['price-matrix']` from the price pages is a manual step once rows exist. |
| `stories` | `glob({ pattern: '*.json', base: './src/content/stories' })` (205) | Instagram-story viewer data (`key`, `sub`, `slides`, `consent`, `isSample`), unrelated to schools (204-244). |
| `cities` | `file('./src/data/cities.json')` (333) | 28 rows; `id, country(ref), nameTr, lines, phase('1' or '2'), intro, weeklyPriceFrom` (332-343). Line 341 comment: `weeklyPriceFrom` "derived from priceMatrix only, never typed by hand"; all 28 values are `null` today. Only 10 rows carry `dil`: londra, dublin, toronto, berlin, munih, hamburg, koln, manchester, new-york, boston. |
| `countries` | `file('./src/data/countries.json')` (293) | 25 ids (almanya, amerika, avustralya, ... yeni-zelanda). |
| `countryLines` | `file('./src/data/countryLines.json')` (304) | 82 rows; the 21 `dil` rows are all `status: conditional` and carry the country hub path. |

`pages` schema (lines 14-167), the fields Plan 1 touches:
- `path` regex `^\/([a-z0-9-]+\/)*$` (10): lower-case ASCII, digits, hyphen only; trailing slash.
- `template` enum (9): `T01 T02 T03 T03H T04 T05 T06 T07 T08 T09 T10 T10H T11 T11H T12 T13` (no T14).
- `title` max 60 (20), `description` 70-155 (21), `h1` 10-90 (26), `lead` max 220 (27), `cardTitle` max 40 (24), `cardText` max 80 (25).
- `breadcrumb` array of `[name, path]`, min 1 (32); `country`, `city`, `line` optional strings/enums (29-31).
- `updatedDate` required (37), `publishedDate`, `author`, `reviewer` optional.
- `sources`: array of `{ name (min 3), url, accessed (date), title? }`, default `[]`; `title` is accepted as alias of `name` (43-50). Rendered as the "Kaynaklar" list by `src/components/blocks/ProseBody.astro` (lines 37-44), and only when the page has a Markdown body.
- `noindex: boolean default false` (51).
- `dataGaps: string[] default []`, comment "non-empty => preview only" (52). Production semantics: `src/lib/gates.ts:24` `pageIsBuilt(page, prod) = !prod || page.dataGaps.length === 0`; `getBuiltPages()` (83) feeds `src/pages/[...slug].astro:19`, so a gapped page is not built at all in production. Preview builds it with an amber `GapBanner`.
- `headTerm: string(min 3) | null, default null` (137): "the one head term this URL owns; non-null values unique (check-seo)" (`scripts/check-seo.mjs:218-224`).
- `supportingTerms` max 12 (141), `register: /^R\d{3}$/` (142), `ymyl` (143, no code reads it besides the schema; only a comment says 3+ sources), `reviewBy` (144).
- `sections` (53-136): `facts` max 4 (56), `heads` (58-61), `hero` (62-68), `chooser` (69-88), `destinations` (89), `topics` (90-97), `process` (98-115), `costs` (116-126: `title`, `rows[{label, note?, value: string|null, gap?, kind?: 'price'|'text'}]`, `footnote`, `icon`), `faqs` (127), `related` (128-131: max 8, and by the `superRefine` at 160-166 max 4 on every template except T10H), `stories` (132), `videos` (134).
- `ogImage: image().optional()` (158).

How the gate-related fields work together, in one line each:
- `dataGaps`: production skips the page (gates.ts:24), `sitemap-config.mjs:114` also excludes it from the production sitemap, `markNotBuilt` (urls.ts:85) makes any `href()` to it throw.
- `sources`: data only; printed on the page by ProseBody; nothing validates them except the zod shape and URL syntax.
- `headTerm`: uniqueness gate in check-seo; also protects register-planned terms (`check-seo.mjs:227-241`).
- `template`: selects the component in `[...slug].astro:33-43`.

### A2. Routing today

How a content `.md` becomes a URL:
- `src/pages/[...slug].astro` (47 lines): `getStaticPaths` (16-26) loads `getBuiltPages()`, keeps entries whose `data.template` is in `SLUG_TEMPLATES` (`src/templates/page-data.ts:77`: `T02 T03 T03H T04 T05 T06 T07 T08 T09`), and maps `data.path` to the slug. Component map (33-43): T02, T03H to `LineHubPage`; T03, T04, T05, T07 to `DetailPage`; T06 to `PricePage`; T08 to `ExamPage`; T09 to `GuidePage`.
- Other templates have dedicated files: `src/pages/ofisler/[office].astro` (requires a `pages/offices/<slug>.md` per office JSON and throws without it, lines 11-14), `src/pages/araclar/[tool].astro` (T10 pages), plus fixed pages (`index`, `kvkk`, `iletisim`, ...). Precedent: every dynamic collection route in this repo still needs one `pages` md entry per URL.
- `astro.config.mjs:76` sets `prerenderConflictBehavior: 'error'` (two routes emitting one URL fail the build); `trailingSlash: 'always'` (73).
- Route registry for `href()`: `src/lib/urls.ts` builds `routeIndex` from the DEDICATED list (13-26) plus the raw frontmatter of every `src/content/pages/**/*.md` via `import.meta.glob` (42-77). `registerRoutes()` exists (80) but has no caller outside tests (`grep registerRoutes src` returns only urls.ts). `href()` (92) throws for an unknown or not-built route; `RelatedCards` (`page-data.ts:174-206`) throws for an unknown path and warns-and-skips a path that is only in `src/data/register.json`; `itemList()` (`jsonld.ts:303`) calls `href()`.
- `src/data/register.json`: 238 rows `{id, pri, wave, country, path, status: exists|new|new-cond|legacy, type, headTerm}`; 21 rows under `/dil-okullari/`. Three register rows are planned city pages with no content file yet: `/dil-okullari/almanya/hamburg/` (R200), `/dil-okullari/almanya/koln/` (R201), `/dil-okullari/amerika/boston/` (R225). `scripts/tests/content-clusters.test.mjs:54-75` requires register rows to have unique `path` and unique `headTerm`.
- `src/data/nav.ts`: `resolveLink()` (about lines 60-85): known built route gives `href`; known gated route gives `null`; unknown route is kept as a planned link on preview and omitted (with a warning) in production. Country hub links come from `src/data/lines.json` (`hubPath`) and `src/data/megaMenu.json` (per-country `path` plus a `live` legacy path).
- `src/data/redirects.json`: 162 rows (legacy campusglobal.com.tr URLs). Under `/dil-okullari/` the non-identity `from` paths are: `bire-bir, dsh-testdaf, genel-ingilizce, hub, ielts-kurs, ingiltere-sehir, is-ingilizcesi, iskocya, konaklama-rehberi, okul-secimi, sure-planlama, toefl-kurs, yogun-genel` (a generated URL must never equal one of these; `check-links` rule 3 fails links to redirect sources).

Existing `/dil-okullari/` pages: 48 content files, all `src/content/pages/**.md`, generated from frontmatter by a read-only script on 2026-11-10 (the `headTerm` and `dataGaps` columns are copied from frontmatter, comments stripped). Country hubs are T04, city pages T05, price pages T06, guides T09, course types T07, hubs T02.

| Path | Content file | Tpl | headTerm | dataGaps |
|---|---|---|---|---|
| `/dil-okullari/` | `src/content/pages/dil/hub.md` | T02 | dil okulu | [] |
| `/dil-okullari/akademik-yil/` | `src/content/pages/dil/akademik-yil.md` | T09 | akademik yıl hazırlığı | [] |
| `/dil-okullari/almanya/` | `src/content/pages/dil/almanya.md` | T04 | almanya dil okulu | [] |
| `/dil-okullari/almanya/berlin/` | `src/content/pages/dil/almanya-berlin.md` | T05 | berlin dil okulu | [line-confirmation, partner-list] |
| `/dil-okullari/almanya/fiyatlar/` | `src/content/pages/dil/almanya-fiyatlar.md` | T06 | almanya dil okulu fiyatları | [line-confirmation, price-matrix] |
| `/dil-okullari/almanya/munih/` | `src/content/pages/dil/almanya-munih.md` | T05 | münih dil okulu | [line-confirmation, partner-list] |
| `/dil-okullari/almanya/sartlar/` | `src/content/pages/dil/almanya-sartlar.md` | T09 | almanya dil okulu şartları | [] |
| `/dil-okullari/amerika/` | `src/content/pages/dil/amerika.md` | T04 | amerika dil okulu | [] |
| `/dil-okullari/amerika/fiyatlar/` | `src/content/pages/dil/amerika-fiyatlar.md` | T06 | amerika dil okulları fiyatları | [line-confirmation, price-matrix] |
| `/dil-okullari/amerika/new-york/` | `src/content/pages/dil/amerika-new-york.md` | T05 | new york dil okulları | [line-confirmation, partner-list, price-matrix] |
| `/dil-okullari/avustralya/` | `src/content/pages/dil/avustralya.md` | T04 | avustralya dil okulu | [] |
| `/dil-okullari/avusturya/` | `src/content/pages/dil/avusturya.md` | T04 | avusturya dil okulu | [line-confirmation] |
| `/dil-okullari/belcika/` | `src/content/pages/dil/belcika.md` | T04 | belçika dil okulu | [line-confirmation] |
| `/dil-okullari/cekya/` | `src/content/pages/dil/cekya.md` | T04 | çekya dil okulu | [line-confirmation] |
| `/dil-okullari/danismanlik-destegi/` | `src/content/pages/dil/danismanlik-destegi.md` | T09 | dil okulu danışmanlık | [] |
| `/dil-okullari/dubai/` | `src/content/pages/dil/dubai.md` | T04 | dubai dil okulu | [] |
| `/dil-okullari/fiyatlar/` | `src/content/pages/fiyatlar/dil-okullari-fiyatlar.md` | T06 | yurtdışı dil okulu fiyatları | ["price-matrix"] |
| `/dil-okullari/fransa/` | `src/content/pages/dil/fransa.md` | T04 | fransa dil okulu | [] |
| `/dil-okullari/guney-afrika/` | `src/content/pages/dil/guney-afrika.md` | T04 | güney afrika dil okulu | [] |
| `/dil-okullari/guney-kore/` | `src/content/pages/dil/guney-kore.md` | T04 | kore dil okulu | [line-confirmation] |
| `/dil-okullari/hollanda/` | `src/content/pages/dil/hollanda.md` | T04 | hollanda dil okulu | [line-confirmation] |
| `/dil-okullari/ingiltere/` | `src/content/pages/dil/ingiltere.md` | T04 | ingiltere dil okulu | [] |
| `/dil-okullari/ingiltere/fiyatlar/` | `src/content/pages/fiyatlar/ingiltere-fiyatlar.md` | T06 | ingiltere dil okulu fiyatları | ["price-matrix"] |
| `/dil-okullari/ingiltere/londra/` | `src/content/pages/dil/londra.md` | T05 | londra dil okulu | ["city-school-list"] |
| `/dil-okullari/ingiltere/manchester/` | `src/content/pages/dil/ingiltere-manchester.md` | T05 | manchester dil okulu | [line-confirmation, partner-list] |
| `/dil-okullari/irlanda/` | `src/content/pages/dil/irlanda.md` | T04 | irlanda dil okulu | [] |
| `/dil-okullari/irlanda/dublin/` | `src/content/pages/dil/dublin.md` | T05 | dublin dil okulları | ["city-school-list"] |
| `/dil-okullari/irlanda/fiyatlar/` | `src/content/pages/fiyatlar/irlanda-fiyatlar.md` | T06 | irlanda dil okulu fiyatları | ["price-matrix"] |
| `/dil-okullari/ispanya/` | `src/content/pages/dil/ispanya.md` | T04 | ispanya dil okulu | [] |
| `/dil-okullari/isvicre/` | `src/content/pages/dil/isvicre.md` | T04 | isviçre dil okulu | [line-confirmation] |
| `/dil-okullari/italya/` | `src/content/pages/dil/italya.md` | T04 | italya dil okulu | [] |
| `/dil-okullari/italya/fiyatlar/` | `src/content/pages/dil/italya-fiyatlar.md` | T06 | italya dil okulları fiyatları | [line-confirmation, price-matrix] |
| `/dil-okullari/kanada/` | `src/content/pages/dil/kanada.md` | T04 | kanada dil okulu | [] |
| `/dil-okullari/kanada/fiyatlar/` | `src/content/pages/fiyatlar/kanada-fiyatlar.md` | T06 | kanada dil okulları fiyatları | ["price-matrix"] |
| `/dil-okullari/kanada/toronto/` | `src/content/pages/dil/toronto.md` | T05 | kanada toronto dil okulları | ["city-school-list"] |
| `/dil-okullari/kurslar/` | `src/content/pages/dil/kurslar.md` | T02 | yurtdışı ingilizce kursu | [] |
| `/dil-okullari/kurslar/birebir/` | `src/content/pages/dil/birebir.md` | T07 | birebir ingilizce dersi | [] |
| `/dil-okullari/kurslar/genel-ingilizce/` | `src/content/pages/dil/genel-ingilizce.md` | T07 | genel ingilizce kursu | [] |
| `/dil-okullari/kurslar/is-ingilizcesi/` | `src/content/pages/dil/is-ingilizcesi.md` | T07 | iş ingilizcesi kursu | [] |
| `/dil-okullari/macaristan/` | `src/content/pages/dil/macaristan.md` | T04 | macaristan dil okulu | [line-confirmation] |
| `/dil-okullari/malta-avantaj/` | `src/content/pages/dil/malta-avantaj.md` | T09 | malta dil okulu avantajları | [] |
| `/dil-okullari/malta/` | `src/content/pages/dil/malta.md` | T04 | malta dil okulu | [] |
| `/dil-okullari/malta/fiyatlar/` | `src/content/pages/fiyatlar/malta-fiyatlar.md` | T06 | malta dil okulu fiyatları | ["price-matrix"] |
| `/dil-okullari/ogretmen-egitimi/` | `src/content/pages/dil/ogretmen-egitimi.md` | T09 | tesol | [] |
| `/dil-okullari/polonya/` | `src/content/pages/dil/polonya.md` | T04 | polonya dil okulu | [line-confirmation] |
| `/dil-okullari/telc-hazirlik/` | `src/content/pages/dil/telc-hazirlik.md` | T09 | telc sınavına hazırlık | [] |
| `/dil-okullari/universiteye-hazirlik/` | `src/content/pages/dil/universiteye-hazirlik.md` | T09 | dil okulundan üniversiteye geçiş | [] |
| `/dil-okullari/yeni-zelanda/` | `src/content/pages/dil/yeni-zelanda.md` | T04 | yeni zelanda dil okulu | [line-confirmation] |

Shape facts that matter for Plan 1:
- Seven country price pages already own `/dil-okullari/{country}/fiyatlar/` (almanya, amerika, italya, ingiltere, irlanda, kanada, malta) plus the cross-country `/dil-okullari/fiyatlar/`. All are T06 and all carry `price-matrix` in `dataGaps`, so none builds in production today.
- Seven city pages already own `/dil-okullari/{country}/{city}/`: almanya/berlin, almanya/munih, amerika/new-york, ingiltere/londra, ingiltere/manchester, irlanda/dublin, kanada/toronto. Londra, Dublin and Toronto carry `dataGaps: ["city-school-list"]`; Berlin, Munih, Manchester and New York carry `partner-list` (so the school database is the thing that would clear those gaps). File names are inconsistent (`dil/londra.md`, `dil/dublin.md`, `dil/toronto.md` versus `dil/almanya-berlin.md`).
- `/dil-okullari/kurslar/birebir/`, `/kurslar/genel-ingilizce/`, `/kurslar/is-ingilizcesi/` have the same two-segment shape as `{country}/{city}` (see risk C1).
- Keyword rows: 48 of the 300 rows in `src/data/seo/keyword-targets.json` have a path under `/dil-okullari/` (counted by path prefix; I did not check row-by-row that every one of the 48 pages above has a row).

### A3. Templates and blocks

Country language-school pages use T04 (`DetailPage`), city pages T05 (`DetailPage`), price pages T06 (`PricePage`) (templates column in the table above; mapping at `[...slug].astro:33-43`; type labels at `src/components/blocks/RelatedCards.astro:31-34`: T04 "Ülke sayfası", T05 "Şehir sayfası", T06 "Fiyatlar").

Render order:
- `src/templates/DetailPage.astro:50-86`: GapBanner, Breadcrumbs, Hero(inner), VideoWall, Facts, ParentPath, [CostTable when `costsFirst`], SubChooser, DestinationGrid, TopicCards, ProseBody (Markdown body + "Son güncelleme" + Kaynaklar), Checklist, Process, CostTable, Faq, RelatedCards, LeadForm.
- `src/templates/PricePage.astro:39-55` (T06): GapBanner, Breadcrumbs, Hero, Facts, CostTable, `PriceCalculator` (rendered when `data.line === 'dil'`, line 37 and 47-49, passed `country`, `updated`, `template`), TopicCards, ProseBody, Process, Faq, RelatedCards; the closing `LeadForm` renders only when there is no calculator (55), because the calculator carries its own `LeadForm variant="calc"`.
- Both templates get their data from `buildPageModel()` (`page-data.ts:252`), which also assembles JSON-LD: Service for T02/T04/T07 (`SERVICE_TEMPLATES` line 81, push at 266), ItemList for hubs (267), FAQPage (268). T05 and T06 get no Service node.

Blocks Plan 1 would reuse:
- `CostTable.astro` (props 26-41): `title, lead, cardTitle, rows[], footnote, icon, updated, gapKey`. Rows are label/note/value pairs rendered as an "offer sheet" card with a hard-coded kicker "Teklif örneği" (line 71) and an `.offer-aside` call to action; "Son güncelleme" prints only when some row has a value (line 87-88 area). It is a list of single prices, not a weeks-by-course matrix, so a 2/4/8/12/24-week table needs a new block or per-duration rows. In production a `value: null` row registers a gap (line 56) and a page with gap chips is not allowed.
- `Facts.astro` (props 21-35): `items` max 4 per schema (config line 56), optional `versions`, `flag`, `country`.
- `Faq.astro` (props 18-26): items come from the `faqs` collection, filtered by `faqIsShown` (unreviewed FAQs render on preview only, `gates.ts`); each FAQ is its own JSON file.
- `RelatedCards.astro` (props 18-24): max four cards per page (config 160-166); each target must be a known built route.
- `TopicCards.astro` (props 19-29): `{icon, title, body, checks[]}`; icon names are checked against the vendored Lucide set (`page-data.ts:90-93`, throws on an unknown icon).
- No block renders "other schools in this city" or a filterable table today; the design needs new blocks for those.

### A4. `PriceCalculator.astro` and its data

- `src/components/tools/PriceCalculator.astro`, props (21-30): `title?, lead?, country?, updated?, template?, id?`. No `city`, `school` or `course` prop.
- Data (40-62): `getCollection('priceMatrix')` mapped to `PriceRow[]` (40-56); if it is empty it records the `price-matrix` gap (58) and on preview substitutes `SAMPLE_PRICE_MATRIX` from `src/components/tools/price-sample.ts` (59-60: `sample = stored.length === 0 && !isProd`); `country` filters rows (`country ? all.filter((r) => r.country === country) : all`, 61); if rows exist but none match the country it records gap `price.${country}` (62). All rows of the (filtered) set are serialised into `<script type="application/json" data-price-model>` (about line 72) and the client script `src/scripts/price-calc.ts` re-renders from it.
- `src/components/tools/price-math.ts`: `Selection = {country, city, school, course, weeks, accommodation}`; `school: 'any'` means cheapest row (`ANY_SCHOOL`); `rowsFor` (about line 92) filters by country, city, school, course; `quote()` picks the cheapest row that serves the weeks and accommodation; total = pricePerWeek x weeks + accommodation perWeek x weeks + sum(extraFees), in the row's own currency, no FX (the `fxPolicy` text is shown instead). `Currency` is the five-value enum (line 15).
- Can it be pinned to one school? Not as written. `normalizeSelection(rows, input)` already accepts a `school` and `city`, so pinning can be done by passing a pre-filtered `rows` set, but the component only exposes `country`. Plan 1 needs either new `city`/`school` props that filter at line 61, or a `rows` override. Weeks bands map directly onto `weeksMin`/`weeksMax`, so published bands such as "1-3 / 4-7 / 8-11 / 12-23 / 24+" become one row per band with the same price.
- Side effect to plan for: adding the first `priceMatrix/*.json` file turns the sample off for every calculator on every page (line 59), including `/araclar/dil-okulu-fiyat-hesaplama/` and all six existing T06 pages, and any country without rows shows the empty state.

### A5. JSON-LD (`src/lib/jsonld.ts`)

Exports (452 lines): `JsonLdNode, JsonLdGraph, GraphPage, ids, absolute, telephoneDisplay, clean, organization, website, webPage (119), breadcrumb (138), service (153), faqPage (174), webApplication (188), localBusiness (220), article (260), videoObject (282), itemList (303), buildGraph (325), serializeGraph (341), check (379)`.
- Builders that exist: `BreadcrumbList` (`breadcrumb`, 2+ items, absolute `item` URLs), `FAQPage` (`faqPage`), `ItemList` (`itemList`, requires every item path to be a built route through `href()`), `Service`, `WebApplication`, `LocalBusiness`, `Article`, `VideoObject`.
- Builders that do not exist: `Course`, `Offer` (grep: no `'@type': 'Course'` or `'Offer'`). The `ids` object (27-39) has no `course` or `offer` id helper.
- Constraints a new builder must satisfy (`scripts/check-jsonld.mjs`): exactly one JSON-LD `<script>` block per page (128-130); `@context` is `https://schema.org`; every node has `@type` and a unique absolute `@id` (48-56); the `#webpage` node must equal canonical + `#webpage` (58-62); one compact Organization off the home page (64-76); forbidden keys `aggregateRating`, `review`, `reviews`, `potentialAction` and forbidden types `AggregateRating`, `Review`, `SearchAction` (14-15, mirrored in `jsonld.ts:345-346` `check()`); `offers` is not forbidden; BreadcrumbList items need `position`, `name`, absolute `item`, and the last item must be the page canonical (85-97); every FAQPage question must be visible on the page, answers only warn (99-113); U+2014 in any string value fails (44).

### A6. Gates a new route must pass

`npm run check:seo` (package.json:16) runs, in order, `check-seo.mjs`, `check-jsonld.mjs`, `check-links.mjs`, `check-placeholders.mjs`, `check-keywords.mjs` over `dist/`.

`scripts/check-seo.mjs`
- Title: FAIL over 60 chars (102), WARN under 25 (103); `LIMITS` at line 18. Description FAIL outside 70-155 (106-109). Exactly one `<h1>` (97-98). `<html lang="tr">` (95). Canonical must be `https://campusglobal.com.tr` + page path, trailing slash, no query (110-118). Robots meta must be one of `PROD_ROBOTS` / `PREVIEW_ROBOTS` (41-42, 120-124). `og:title/description/url/image` required (127-133). Every `<img>` needs `alt` (135-137).
- Route index: a built page whose path is not in `knownRoutes()` FAILs with "is not in the route index" (155-157). `knownRoutes()` (`scripts/lib/routes.mjs:62-90`) knows only: the DEDICATED rows of urls.ts, `src/content/pages/**/*.md` frontmatter, `src/content/offices/*.json`, and an optional `dist/_routes.json` (82). Nothing in the real build writes `dist/_routes.json` (only the test fixtures `scripts/fixtures/generate.mjs:49` and `cases.mjs:89` do).
- Uniqueness: duplicate `<title>` or duplicate meta description across prod-indexable pages FAIL (203-217; "prod-indexable" is `prodIndexable()` in `scripts/lib/common.mjs`, which on preview reads the `cg-prod-robots` meta). Duplicate non-null `headTerm` FAILs (218-224). `supportingTerms` equal to another page's or a register row's `headTerm` FAIL (227-241).
- Warnings only: H1 hook rules (26-40: hook over 42 chars, unsplit H1 over 42 chars, duplicate hook across pages); word targets (166-172: T09/T03 1,100-1,800, T04/T07 at least 600, T10 at least 300; T05 and T06 have none).
- Production only: visible text `[veri:` and a `cg-gaps` meta FAIL (139-142); external hosts FAIL (144-153); any U+2014 in dist html/xml/txt/js FAILs (242-244).

`scripts/check-jsonld.mjs`: see A5.

`scripts/check-links.mjs` (rules listed in the header, lines 4-17)
- Rule 1 internal links must resolve (preview: a link to a planned-but-unbuilt route is a WARN; planned routes come from `plannedRoutes()` in routes.mjs:98-109, which also includes `register.json`, `countryLines.json` and `redirects.json` paths). Rule 2 trailing slash. Rule 3 no link to a redirect source.
- Rule 5 orphans (189-193): every built page that is indexable under production semantics needs at least one inbound link from another page, FAIL. A `noindex` page is exempt.
- Rule 6 sitemap equality (195-202): the sitemap must list exactly the indexable built pages; FAIL in both directions ("indexable page missing from the sitemap", "sitemap lists a page that is not indexable or not built").
- Rule 7 tool links (27-32, 204-215): every page under `/dil-okullari/` (prefix match) or with `line: dil` must link `/araclar/dil-okulu-fiyat-hesaplama/`; WARN on preview, FAIL in production (`soft`, line 98).

`scripts/check-placeholders.mjs`: preview never fails and writes `dist/_gaps.json`; production FAILs on any gap key, `[data-gap]`, `[data-sample]`, `[data-preview]`, any `cg-*` meta or the text `[veri:` (lines 56-63).

`scripts/check-keywords.mjs` and `src/data/seo/keyword-targets.json`
- The file has `{version, source, pages: {path: {primary, volume, secondary[], year}}}` (300 rows). Rows are optional: the script iterates only over rows (`run`, around lines 268-282), so a page with no row is not checked. A row whose page is not in the build is a WARN and skipped (276).
- Hard FAIL when the row's `primary` is not covered by title, h1 or description (the `auditPage` function, 207-210) or when `year: true` and neither this year nor next appears as a standalone `2026`/`2027` (or `2026/27`) in title and h1 (212-213). `primary` may not contain a year (235). Secondary keywords only WARN. Matching is Turkish-inflection tolerant (`covers`, `tokenMatch`).

How a page gets `noindex` and stays out of the sitemap today:
- Frontmatter `noindex: true` (config 51) goes to `resolveSeo()` (`src/lib/seo.ts`, `noindex: fm.noindex ?? false`), which yields robots `noindex,follow` in production and, on every preview build, `noindex,follow` plus a `cg-prod-robots` meta carrying the production value (`robotsContent`, seo.ts).
- The sitemap is `@astrojs/sitemap` with `filter: sitemapFilter` and `serialize: sitemapSerialize` (`astro.config.mjs:106-110`). `src/lib/sitemap-config.mjs` is plain Node and reads only two sources: the frontmatter of `src/content/pages/**/*.md` (`readPageFrontmatter` 55-90; `noindex` excluded at 113; `dataGaps` excluded only when `prod`, 114) and `src/content/offices/*.json` (unverified office excluded, 121). `NEVER_LISTED` (22) = `/dev/*`, `/tesekkurler/`, `/404/`, `/brand/`. `lastmod` comes only from `updatedDate`.
- `gates.ts` holds the production predicates: `pageIsBuilt` (24), `faqIsShown`, `storyIsShown`, `officeIsIndexable` (65), `applyPageGates` (113, tells urls.ts which routes are dropped). `pageIsBuilt` is the only mechanism that removes a page from the production build; `noindex` keeps it built but unlisted.
- `src/pages/llms.txt.ts:47-52` lists every built, non-noindex page (title, description); 200+ school pages would all appear.

### A7. Tests layout and `npm run verify`

- `vitest` (`vitest.config.ts`): includes `src/**/*.test.ts`, `tests/**/*.test.ts`, `scripts/**/*.test.ts`; 25 files in `tests/` (e.g. `seo.test.ts`, `urls.test.ts`, `gates.test.ts`, `jsonld.test.ts`, `sitemap-config.test.ts`, `wp15-tools.test.ts`, `wp11-offices.test.ts`).
- `node --test` (`package.json:15`, glob `scripts/**/*.test.mjs`): 11 files in `scripts/tests/` (`check-seo`, `check-jsonld`, `check-links`, `check-placeholders`, `check-keywords`, `cli`, `content-clusters`, `crawl-audit`, `remark-inline-video`, `serve-dist`, `tools`). They use `scripts/tests/helpers.mjs` to copy a passing fixture site (`scripts/fixtures/site-pass`, generated by `scripts/fixtures/generate.mjs`) and lay a failing overlay (`scripts/fixtures/fail/*`) over it.
- Chain (`package.json:18`): `verify = npm run check && npm run test && npm run test:scripts && npm run build && npm run check:seo`; `check = astro check`; `build = astro build && node scripts/run-if-exists.mjs scripts/build-redirects.mjs` (line 10). `deploy:preview` (`preview/deploy.sh:13`) runs the same chain before each Cloudflare preview deploy; `deploy:prod` runs it with `DEPLOY_ENV=production RUN_STRICT=1`.
- Build time and Cloudflare static-asset file-count limits were not measured or checked.

---

## Part B: data sources

### B1. Competitor teardowns (`_bmad-output/planning-artifacts/research/seo-2026-11-10/`)

School-page URL patterns (counts are sitemap counts in the teardowns):

| Competitor | Pattern | Count | Where |
|---|---|---:|---|
| academix | `/yurtdisinda-dil-okulu/{marka}` (brand) | 159 | `teardown-academix-ices.md:44-73` |
| academix | `/yurtdisinda-dil-okulu/{marka}/{sube}` (brand x branch) | 406 (151 brands) | same |
| academix | `/yurtdisinda-dil-okulu/{sehir}-dil-okullari` (city) | 200 | same |
| academix | `/yurtdisinda-dil-okulu/{ulke}-dil-okulu-fiyatlari` (country price) | 8 | same |
| gyde | `/dil-okulu/{ulke}/{sehir}/{okul}` (sitemap); live `/{ulke}-dil-okullari/{sehir}/{okul}` | 537 pages, 195 unique slugs | `teardown-gyde-atlas.md:39-70` |
| gyde | city `/dil-okulu/{ulke}/{sehir}` | 253 | same |
| gyde | country price `/{ulke}-dil-okulu-fiyatlari` | 6 countries | same (57) |
| atlas | `/dil-okullari/{ulke}/{sehir}/{okul}` | 246 (122 labels) | `teardown-gyde-atlas.md:215-241` |
| atlas | price PDFs `/atlas_fiyat_listeleri/*.pdf` | 43 | same |
| ELT | `/{ulke}-dil-okullari/{sehir}-dil-okullari/{okul}` | 276 at depth 3 | `teardown-elt-ef.md:45-78` |
| ELT | city | 85 | same |
| ICES | brand `/{marka}` (thin, "Yaz Okulu" labelled) | about 63 brands | `teardown-academix-ices.md:250-255, 303` |

On-page blocks of the competitor school pages:
- academix school x branch (`teardown-academix-ices.md:116-127`): Harita, Hakkında, Sunulan Programlar, Sosyal Aktiviteler, Konaklama Tipleri, Fotoğraf Galeri, Sokak Görüntüsü, Öğrenci Yorumları, form (twice). About 900 words, of which 340-430 are school-specific; 37-41 percent of the school text is shared template. Price is not in HTML: a "Fiyat Listesi" PDF button and a promotion-end badge (34 of 34 dated badges expired as of 2026-11-10, line 157). JSON-LD: Organization only, no BreadcrumbList, no Course/Offer.
- gyde school (`teardown-gyde-atlas.md:96-109`): title `{Okul} - {Şehir} | Global Yurtdışı Eğitim`, one fixed description; H3 skeleton (Neden {Okul}, Programları, Olanakları, Aktiviteleri, Konaklama, Konum, Uluslararası Öğrenci Oranı), tabs (info, video, map, form), "İlgili Okullar" list of 17-33 schools in the same city; no price table on the page; about 900 words; no JSON-LD. Price lives on country price pages (`131-139`): weekly, two numbers per school (tuition and accommodation, "starting from" tier), linked to the school's own PDF (about 196 PDFs on 6 pages).
- atlas school (`251-258`): H3 skeleton (Hakkında + mini table, Neden, Ayrışan Özellikler, Programlar, Dil Seviyeleri, Sosyal Aktiviteler, Akreditasyon, İmkanlar, Konaklama), 600-700 editorial words, no price on page, dirty URLs (`St--Giles-1`).
- ELT school (`teardown-elt-ef.md:170-187`): `{Okul} Dil Okulu`, `... Fiyatları`, Eğitim Programları, Video, Sosyal Etkinlikler, Konaklama, Şehir Öğrenci Hayatı, Uluslararası Öğrenci Oranı, Galeri, Harita; the page text promises a table that is not there; 97.8 percent of the 276 school pages have a pre-2026 lastmod (line 52). ELT price tables live on the country page (`96-110`, `264-278`): totals by 2/4/8/12/16/24/36 weeks in local currency, no TL, no year label, no source line, no calculator.
- Shared pattern across all five: nobody publishes price tables on the school page, nobody embeds a calculator, nobody shows source and check date next to a price (design section 3, lines 28-35).

Brand lists already captured (no merged, de-duplicated file exists; the design's "200-250 after de-duplication" at line 57 is an estimate):

| Source | Count | Location |
|---|---:|---|
| academix `/guncel-dil-okulu-promosyonlari` table | 159 brands (first 150 named, last 9 listed) | `teardown-academix-ices.md:185-187` |
| academix city list | 200 cities | `teardown-academix-ices.md:189-191` |
| ICES slug-derived brand list | 63 | `teardown-academix-ices.md:303` |
| gyde sitemap slugs | 150 brands named (of 195 slugs, about 45 more summarised) | `teardown-gyde-atlas.md:194-196` |
| atlas deduplicated labels | about 80 (122 raw labels) | `teardown-gyde-atlas.md:346` |
| ELT price-table brands, verified | 40 (UK, US, CA, DE, MT) | `teardown-elt-ef.md:503` |
| ELT slug/ItemList-derived, pages not opened | 88 | `teardown-elt-ef.md:505` |
| ELT/EF city lists | ELT 85 cities, EF 29 | `teardown-elt-ef.md:485-499` |

### B2. Keyword demand

`data/universe.json` is an object keyed by keyword: `{ "<keyword>": { v: volume, kd, intent, pos: {domain: rank}, url: {domain: url} } }`, 25,763 keys (Semrush TR, exported 2026-11-09; each competitor export is capped at 10,000 rows, so brand sums are lower bounds). I matched keywords against a brand list built from the teardowns and a city list, then removed noise by hand (people, drugs, Turkish-based schools, universities). Method: `fold()` lower-case ASCII match; the keyword must name the brand, or be "{city} dil okulu / dil okulları / dil kursu / dil okulu fiyatları".

Top 40 (volume is Semrush TR monthly; KD is the pool's keyword difficulty):

| # | Keyword | Vol | KD | Type |
|---:|---|---:|---:|---|
| 1 | londra dil okulu | 880 | 16 | city |
| 2 | londra dil okulları | 880 | 22 | city |
| 3 | kaplan dil okulları | 720 | 19 | brand Kaplan |
| 4 | ilac college | 590 | 20 | brand ILAC (Toronto) |
| 5 | kaplan dil okulu | 590 | 22 | brand Kaplan |
| 6 | kaplan international | 590 | 34 | brand Kaplan |
| 7 | st giles international | 590 | 59 | brand St Giles |
| 8 | ilac international college | 390 | 14 | brand ILAC |
| 9 | bayswater | 390 | 18 | brand Bayswater |
| 10 | st giles | 390 | 21 | brand St Giles |
| 11 | ec english | 390 | 21 | brand EC |
| 12 | oxford house college | 390 | 25 | brand OHC |
| 13 | londra dil okulu fiyatları | 390 | 29 | city + price |
| 14 | stafford house london | 320 | 20 | brand Stafford House |
| 15 | lsi | 320 | 21 | brand LSI |
| 16 | oxford house | 320 | 29 | brand OHC |
| 17 | humboldt institut | 320 | 31 | brand Humboldt (DE) |
| 18 | did deutsch institut | 320 | 42 | brand DID (DE) |
| 19 | manchester dil okulu | 260 | 14 | city |
| 20 | manchester dil okulları | 260 | 21 | city |
| 21 | elc brighton | 260 | 22 | brand ELC |
| 22 | london lsi | 260 | 23 | brand LSI |
| 23 | ec london | 260 | 25 | brand EC |
| 24 | ec malta | 260 | 26 | brand EC (Malta) |
| 25 | ese malta | 260 | 27 | brand ESE (Malta) |
| 26 | lsi london | 260 | 37 | brand LSI |
| 27 | ilsc melbourne | 260 | 41 | brand ILSC (AU) |
| 28 | st giles london | 260 | 53 | brand St Giles |
| 29 | londra dil eğitimi | 210 | 18 | city |
| 30 | ace english malta | 210 | 29 | brand ACE (Malta) |
| 31 | st giles london highgate | 210 | 30 | brand St Giles |
| 32 | oxford dil okulu | 170 | 13 | city |
| 33 | miami dil okulu | 170 | 13 | city |
| 34 | kaplan dil okulu fiyatları | 170 | 17 | brand + price |
| 35 | embassy summer | 170 | 18 | brand Embassy |
| 36 | ese malta dil okulu fiyatları | 170 | 19 | brand + price |
| 37 | stafford house | 170 | 20 | brand Stafford House |
| 38 | alpadia language schools | 170 | 21 | brand Alpadia |
| 39 | oxford dil kursu | 170 | 24 | city |
| 40 | st giles highgate | 170 | 28 | brand St Giles |

Other city + price keywords just below the cut (all 110 or less): dublin dil okulları fiyatları 110, boston dil okulu fiyatları 110, new york dil okulları 110, dublin dil okulu fiyatları 110, berlin dil okulu 110. Brand totals in the pool (lower bounds): Kaplan 61 keywords / 5,720 volume, ILAC 22 / 4,080, St Giles 12 / 1,980, Oxford House 8 / 2,140, EC English 16 / 1,590, LSI 18 / 1,350, Stafford House 6 / 700, ESE 5 / 540, Bayswater 3 / 530, Alpadia 4 / 510, ILSC 4 / 460, ACE Malta 4 / 380, GLS 1 / 140. Not usable as school demand despite matching: bare "ilac" (1,300, the drug), "kings college" (2,400, the university), "tandem", "goethe university", "international house izmir", "berlitz istanbul" (Turkey branches).

`10-mevcut-sayfa-denetimi.md` (310 pages audited; 346 uncovered clusters, section 1 table lines 7-26) for schools, cities and prices (cluster data in `data/page-keyword-map.json`, key `uncovered_clusters`):
- Brand pages (kind `okul-marka`): 13 clusters, effective volume 11,520 in total: kaplan 3,090, oxford-house 1,920, st-giles 1,760, ilac 1,510, ec-english 1,050, lsi 580, alpadia 420, ilsc 400, embassy 170, studio-cambridge 170, kings 170, gls 140, sprachcaffe 140 (examples in section 3 table rows 16, 26, 32, 38, 46, lines 74-132; list in 4.1 lines 135-160). The audit proposes the route `/okullar/{okul}/` (note at about line 131: derived from "F3 `okullar/{okul}`"), the design proposes `/dil-okullari/okullar/{marka}/`; Plan 1 has to pick one.
- Price pages (kind `program-price`): 23 clusters, effective volume 6,040. Language-school ones not yet in the repo: `/dil-okullari/avustralya/fiyatlar/` 590, dubai 390, ispanya 210, hollanda 170, japonya 140, isvec 110 (existing price pages already cover ingiltere, malta, irlanda, kanada, amerika, almanya, italya).
- City pages (kind `city`) under `/dil-okullari/`: 9 clusters, effective volume 3,110: `ingiltere/iskocya` 720, `avusturya/viyana` 590, `ingiltere/oxford` 510, `ingiltere/cambridge` 420, `polonya/varsova` 260, `amerika/boston` 220, `amerika/miami` 170, `guney-afrika/cape-town` 110, `ingiltere/brighton` 110.
- Country pages with no page yet (kind `country-line`): letonya 1,000, avrupa 730, tayland 720, belarus 590, danimarka 590, japonya 480.

### B3. ICEF file (`/Users/sucreistaken/Downloads/xls6aeee2fe7230b.xls`)

- Container: Composite Document (BIFF) xls, title "Marcom eSchedule PRO", created 2026-11-07, 1,762,304 bytes. No xls reader is installed for python3; see the method note at the top for how it was read.
- Rows: 629 data rows (one row per exhibitor entry/contact), 494 distinct institution names (case-insensitive). 41 distinct country values.
- Columns (non-personal, 26 of 32): `Name` (institution), `City`, `Country`, `Location`, `Added on`, `Department`, `Street`, `PO Box`, `Post Code`, `State/Province`, `Country Section/Locations`, `LinkedIn`, `Instagram`, `X`, `Facebook`, `Threads`, `Weibo`, `TikTok`, `Youtube`, `Website`, `Website2`, `Institutional Partnerships sought?` (381 empty, 248 "Yes"), `Description of institution`, `AIRC Membership`, plus `Messenger ID`. Personal columns that must not be copied: `Title`, `First Name`, `Last Name`, `Contact Title`, `Tel`, `Main email`, `Alternative email`.
- There is no institution-type column. Type has to be inferred from `Name` and `Description of institution`. My heuristic (name or description names a language, English, school-of-languages or course wording; excludes names with university, polytechnic, hochschule): 209 rows / 158 distinct names classified language school; 170 rows / 144 names higher education; 250 rows / 192 names unclassified (boarding schools, summer camps, education groups, and some language schools the rule missed, for example St Giles International, Kings Education, Celtica, BELS Malta, CLIC International House, Westbourne Academy, Malvern International). So 158 is a floor; the "about 383 language schools" in the design (line 56) and in the memory note was not reproduced by this rule and I cannot say which rule produced it.
- Language schools (heuristic, distinct names) per country: United Kingdom 50, Spain 22, Germany 15, Ireland 13, Malta 11, France 10, Italy 9, Canada 8, USA 5, South Africa 4, Australia 2, Switzerland 2, Belgium 1, Panama 1, United Arab Emirates 1, Thailand 1, Mexico 1, South Korea 1, Japan 1 (19 countries). 155 of the 158 have a website; 62 have "Partnerships sought? Yes".
- All entries per country (any type, rows): United Kingdom 178, Spain 63, USA 58, Germany 54, France 44, Canada 39, Ireland 26, Italy 23, Malta 23, Türkiye 18, Switzerland 17, Hungary 8, Australia 7, Cyprus 7. The `Country` column uses "USA", not "United States".
- Of the 15 brands proposed in B4, 11 appear in the ICEF list by institution name (name search on the Name column, institution names only): The London School of English (UK), St Giles International (UK), Oxford School of English (UK), CEC - Cork English College (Ireland), Delfin English School Dublin (Ireland), Galway Business School / Galway Cultural Institute (Ireland), Maltalingua School of English (Malta), IELS Malta (Malta), ILSC Education Group (Canada), GLS German Language School Berlin (Germany), Humboldt-Institut e.V. (Germany). Navitas appears only as "Navitas (Keele and Manchester Met)" in the UK (not the Australian English colleges). Not found by name: ELS Language Centers, Rennert, Global Village English Centres. Kaplan appears as "Kaplan Languages Group" and LSI as "Language Studies International (LSI Education)" (both rejected in B4).

### B4. Candidate first batch: 15 brands with public price lists

All sites opened 2026-11-10. "Per-week by city" means a named city's per-week (or per-week-band) course price is readable on the linked page. Currency symbols are as printed on the school's page.

| # | Brand (country, city) | Official site | Public price list URL | Cur | Applies to | Per-week by city? | Two example figures, quoted exactly |
|---|---|---|---|---|---|---|---|
| 1 | St Giles International (UK; Brighton, Cambridge, Eastbourne, London Central, London Highgate) | https://www.stgiles-international.com/ | HTML landing https://www.stgiles-international.com/course-dates-and-prices-2027/ , PDF https://www.stgiles-international.com/wp-content/uploads/2026/11/2027-CDP-06-Nov-2026_compressed.pdf (19 pages, InDesign, created 2026-11-06) | GBP | 2027 ("Valid for courses 29 DEC 2026 - 24 DEC 2027") | yes, one price table per centre, bands 1-3 / 4-7 / 8-11 / 12-23 / 24+ weeks | London Central, Peak Morning Course (20 lessons per week), General English Course (A1+): "£441 £399 £376 £354 £311" for 1-3 / 4-7 / 8-11 / 12-23 / 24+ weeks (PDF printed pages 20-21, image-verified). "Registration Fee: £88" (same page). |
| 2 | The London School of English (UK, London) | https://www.londonschool.com/ | https://www.londonschool.com/information/fees/ (HTML table) | GBP | 2026 and 2027 columns | yes, single site | Row "General English (24 hours per week) \| 1-4 weeks \| Every Monday \| £695 \| £720 \|" (2026, 2027 weekly fees); row "13+ weeks \| £620 \| £649 - Save 10% \|". |
| 3 | Oxford School of English (UK, Oxford) | https://oxfordschoolofenglish.com/ | https://oxfordschoolofenglish.com/wp-content/uploads/2026/09/OSE-Adult-Price-List-2027.pdf (4 pages, headed "Course Fees and Information 2027"; reached through the homepage link labelled "2027 Price List"). 2026 list: https://oxfordschoolofenglish.com/wp-content/uploads/2025/12/OSE-Price-List-2026.pdf | GBP | 2027 (and 2026) | yes, single site, bands 1-4 / 5-8 / 9-12 / 13-19 / 20-27 / 28-35 / 36+ | General English "Morning 20": "£411 £389 £371 £351 £332 £311 £280"; "Intensive 30": "£516 £491 £466 £440 £415 £390 £353" (text layer of the PDF, not image-verified). Not in the competitor lists or keyword pool; it is in the ICEF list. Kept because it is the one UK school left with a readable price list. |
| 4 | Cork English College (Ireland, Cork) | https://corkenglishcollege.com/ | https://corkenglishcollege.com/fees/ , PDF https://corkenglishcollege.com/wp-content/uploads/CEC-Cork-English-College-2026-Price-List-2.pdf (6 pages, created 2026-04-23) | EUR | 2026 (no 2027 list found) | yes, single city | "AE107 General English (20 hours per week) €295 €260 €230 €205 €195" for 1-4 / 5-11 / 12-23 / 24-35 / 36+ weeks. "Morning Course Registration Fee: €75" (fees page). |
| 5 | Delfin English School (Ireland, Dublin) | https://delfinschool.com/ | https://delfinschool.com/price-list/ , PDF https://delfinschool.com/wp-content/uploads/2026/10/Price-List-New.pdf (4 pages, created 2026-10-15, headed "PRICES 2026-27") | EUR | 2026-27; the HTML page says "Valid until 30 Nov 2026" | yes, single city | "General English / Exam Prep 15 Morning €155 €150 €145 €140 €135" for 01-05 / 06-10 / 11-15 / 16-24 / 25+ weeks (PDF). "Course Registration Fee - Non-EU €70" (HTML page). |
| 6 | Galway Cultural Institute (GBS GCI) (Ireland, Galway) | https://www.gci.ie/ | https://www.gci.ie/brochures-fees/ , PDF https://www.gci.ie/media/filer_public/74/5f/745fb4ed-1aaf-4020-9e7d-1734bf1dbc21/gci_pricelist_2027.pdf (8 pages, created 2026-08-28, "Prices valid until 31 October 2027"); 2026 list in the same page | EUR | 2027 and 2026 | yes, single city | "General English 20 ... G20 \| €290 \| €270" for 1-11 and 12-24 weeks; "General English 20 AFTERNOON ... G20PM €220 €200" (PDF). Page text: "2027 fees apply for all courses booked after 1st November 2026". |
| 7 | Maltalingua (Malta, St Julian's) | https://www.maltalingua.com/ | https://www.maltalingua.com/prices/ (HTML table "Maltalingua Adult Prices 2026") | EUR | 2026 (page also advertises a 2027 booking deposit offer) | yes; table gives TOTALS per number of weeks, not per week | Header "Weeks / Total Price \| 1 \| 2 \| 3 \| 4 \| ... \| 12 \| 24+"; row "Standard General English (20 lessons/week) \| €234 \| €450 \| €675 \| €876 \| ... \| €2,544 \| €4,968". Note "*High Season Supplement of €50 per week from 22/06/2026 until 28/08/2026". |
| 8 | IELS Malta (Malta, Sliema) | https://www.iels.school/ (ielsmalta.com redirects there by script) | https://www.iels.school/downloads ; PDF https://www.iels.school/_files/ugd/85ca0e_9c5a593aa85f4df4a671fa6e728ffb7a.pdf (title "Price List 2027", 6 pages, created 2026-07-17); 2026 list: https://www.iels.school/_files/ugd/85ca0e_36331b0c114047f899950ff408a67c9a.pdf | EUR (text says "Prices are in EUR including taxes"; the euro sign is lost in text extraction) | 2027 and 2026 | yes, single school | "General English 20 lessons (15 hours)/week \| 300 \| 275 \| 250" for 1-7 / 8-20 / 21+ weeks; "Registration: 55". Also "A high-season supplement of EUR 50 per person per week applies during the period 21 Jun - 03 Sep for 1-7 week courses." |
| 9 | ELS Language Centers (USA, multi-campus; part of ILSC Education Group) | https://www.els.edu/ | https://www.els.edu/how-to-apply/tuition-fees (HTML, headed "Fees and program availability for 2026/2027"; the `/en/` URL 404s) | USD | 2026 and 2027 blocks on one page (first block read as 2026) | no: page states "Fees apply to all ELS Campus locations" | "Intensive 1 - 11 Weeks (per week) $570, 12 - 23 Weeks $530, 24+ Weeks $500"; "Semi-Intensive $510 / $470 / $440"; "One Time Fee (non-refundable) $200". |
| 10 | Rennert International (USA, New York) | https://www.rennert.com/ | https://rennert.com/fees-and-dates/our-fees-and-dates.html ; PDF https://rennert.com/pdf/rennert-2026-fees-dates.pdf (6 pages, created 2026-02-20, "RENNERT NEW YORK 2026 FEES AND DATES"). A guessed 2027 URL returned 404. | USD | 2026 | yes, New York | American English Programs, "Prices per week", Intensive English, 20 lessons per week: "475 / 450 / 425 / 400" for 1-3 / 4-11 / 12-23 / 24+ weeks; "Registration ... 155" (image-verified, PDF page 2). |
| 11 | ILSC (Canada: Toronto, Vancouver, Montreal; also Australia and Ireland) | https://www.ilsc.com/ | one HTML page per campus: https://www.ilsc.com/language-schools/price-list/toronto (also `/vancouver`, `/montreal`, `/melbourne`, `/sydney`, `/brisbane`, `/perth`, `/adelaide`, `/dublin`, `/online`) | CAD (Toronto; page says "All fees are in Canadian Dollars (CAD)"), AUD (Melbourne) | page title "Fees and program availability for 2026/2027"; 2026 table first, 2027 table second on the same page | yes, per campus | Toronto 2026, Intensive (30 lessons per week), General English: "1 - 12 Weeks $480, 13 - 25 Weeks $460, 26+ Weeks $450"; "One Time Fee (non-refundable) $220". Melbourne (AUD), Morning (24 lessons): "1 - 11 Weeks $460, 12 - 23 Weeks $440, 24+ Weeks $420". Also covers the Australia slot. |
| 12 | Global Village English Centres (Canada: Victoria, Calgary) | https://gvenglish.com/ | PDF https://gvenglish.com/wp-content/uploads/2025/12/GV-Fees-Booklet.pdf (10 pages, "ADULT FEES 2026 VICTORIA & CALGARY", "Updated: April 14, 2026"). The site labels this link "2025 Fees - Victoria & Calgary" and a second link to `2026-GV-Tuition-Adult.pdf` returned the home page. | CAD | 2026 | one fee sheet for both campuses (no per-city difference in the table) | "General English ... Standard 20 LPW: 1-11 weeks $395, 12-23 weeks $375, 24+ weeks $355"; "Registration Fee (one time, non-refundable): $175". |
| 13 | GLS Sprachenzentrum / GLS German Language School (Germany, Berlin) | https://www.gls-berlin.de/ | https://www.gls-berlin.de/2047.html (page title "Deutschkurse für Erwachsene in Berlin" plus "Preise 2026 \| GLS"; section "Termine & Preise 2026/27") | EUR | 2026/27 | yes, Berlin | "WEEKS \| 1-9 \| 10+ \| 20+" then "Intensive \| 200€ \| 170€ \| 140€" (prices per week); "Registration: 35 €". |
| 14 | Humboldt-Institut (Germany: Berlin-Mitte, Constance, Cologne, Munich, Düsseldorf and others) | https://www.humboldt-institut.org/en/ | https://www.humboldt-institut.org/en/german-courses-in/berlin-mitte/ ; PDF https://cdn.humboldt-institut.org/wp-content/uploads/pdf/2027_Dates_and_fees-adults.pdf (3 pages, created 2026-09-18); 2026 list at the same path with `2026_` | EUR | 2027 and 2026 | yes, per location | Berlin-Mitte, "INTENSIVE COURSES (WITHOUT ACCOMMODATION)", Intensive 30: "Fee (2-9 weeks) EUR 395.- per week", "Fee (10+ weeks) EUR 360.- per week". The HTML page prints the same without-accommodation prices for both years: 2026 "390 €/week (2+ weeks)", "350 €/week (10+ weeks)"; 2027 "395 €/week (2+ weeks)", "360 €/week (10+ weeks)". |
| 15 | Navitas English (Australia: Perth, Sydney Hyde Park) | https://www.navitasenglish.edu.au/ | https://www.navitasenglish.edu.au/apply/fees/ ; PDF https://www.navitasenglish.edu.au/wp-content/uploads/tuition-fees-2026.pdf (1 page, created 2025-09-15) | "$" printed, AUD not stated in the extracted text (Australian CRICOS provider, so AUD is an assumption to confirm) | 2026 and 2027 tables on the HTML page | PDF has Perth and Sydney columns; the HTML page lists one price set | 2027: "Tuition - General English, IELTS Preparation, Cambridge Preparation: 01-10 weeks $512 per week, 11-30 weeks $490 per week, 31+ weeks $480 per week"; "Enrolment fee $250". |

Country spread: UK 3, Ireland 3, Malta 2, USA 2, Canada 2 (ILSC, Global Village), Germany 2, Australia 1 (Navitas) plus ILSC's Melbourne, Sydney, Brisbane, Perth and Adelaide pages. Criterion (a): all but Oxford School of English (ICEF list only) appear in competitor brand lists (B1) or the keyword pool (B2): St Giles, The London School of English, Delfin, Galway Cultural Institute, Cork English College, Maltalingua (academix list), IELS Malta, ELS, Rennert, ILSC, Global Village (gyde list), GLS, Humboldt-Institut, Navitas English.

Weak points to carry into the plan: IELS, Maltalingua and Delfin quote in different units (per week, totals, bands); Maltalingua gives totals per weeks, so a per-week figure has to be derived; ELS and Global Village do not differentiate by city; Navitas currency is not printed; ILSC and ELS show 2026 and 2027 blocks on the same page, so a scraper has to tell the tabs apart (the first block is 2026 in the HTML order I read, 2027 follows with higher prices).

Brands I looked at and replaced (could not open or no readable public price list):
- Kaplan International Languages: `kaplaninternational.com` answers 301 to `https://positivelylanguages.com/` (title "Learn a Language Abroad | Positively Languages"); the London page shows "Prices starting from" with no number in the HTML, and the brochure is behind `/brochure-download/form`. No public price list found. This is the top brand in demand (B2), so it is worth a second look (JS-rendered price widget) before dropping.
- ILAC (Toronto, 590+390 volume): `ilac.com`; every slug I tried (`/fees/`, `/tuition-fees/`, `/prices/`, `/price-list/` and others) returns the home page with HTTP 200; no price page found.
- ESE Malta (260 volume): downloads page has `ESE-Adult-and-Academic-Brochure-2026-Web.pdf` (36 pages) with no price table; the English course page shows only "€250 starting price per week".
- BELS Malta: `https://belsmalta.com/english-language-course-pricing/` exists, but the figures are not in the static HTML (offers only).
- ACE English Malta: no price page in the sitemap.
- Bayswater: price list is a playbook.com viewer link (not fetched as text); the `2027-global-price-list-updates` page lists changes only.
- LSI: only `https://www.lsi.edu/pdfs/2024/2024PricesandDates.pdf` is listed in the sitemap (2024, stale); guessed 2025-2027 URLs return 404; the London page links an accommodation PDF for 2026 only.
- Stafford House, Twin, Kings Education: no price link or PDF found on the pages I opened.
- DID Deutsch-Institut: `https://www.did.de/en/brochures` offers a 2025 brochure PDF only (`2025_did_deutsch-institut_EN_01.pdf`); there is also a price calculator (`/deutschkurs-preis-finden`).
- Anglo-Continental: fee calculator only (`/fee-calc/`); the dates-and-fees page has no table (first fetch failed with no response, second succeeded).
- Wimbledon School of English: `fees-dates` page shows registration and materials fees; the weekly tuition tables were not in the HTML I read.
- Oxford International English Schools: `https://www.oxfordinternationalenglish.com/useful-information/prices-payment/` links a 2026 and a 2027 price list PDF (2027: `.../2026/10/Global-Adult-English-Gross-Price-List-2027.pdf`, valid from 2027-01-01), but poppler could not parse the downloaded file (xref error, retried once), so no figures were read: could not open.
- EC English, Embassy English (HTTP 403 to curl), Impact English College (2027 intake dates page, fees not read), Alpadia, Sprachcaffe, Zoni: not resolved in this pass.

---

## Part C: risks and open points

C1. URL-pattern collisions with what already exists.
- `/dil-okullari/{country}/{city}/` is already taken by seven T05 city pages with their own `headTerm`s, keyword rows and `dataGaps` (A2). The design's pattern 1 would regenerate them. Seven price pages already own `/dil-okullari/{country}/fiyatlar/` (pattern 4), all with `year: true` keyword rows (for example `malta dil okulu fiyatları`, 1,900 volume) that require "2026" or "2027" in title and h1.
- `/dil-okullari/kurslar/birebir/`, `/kurslar/genel-ingilizce/`, `/kurslar/is-ingilizcesi/` and `/dil-okullari/{country}/sartlar/` have the `{country}/{city}` shape. A generic `[country]/[city]` dynamic route would collide; the city list has to be an explicit allow-list. Reserved second-level words today: `fiyatlar`, `sartlar`, `kurslar`, `akademik-yil`, `danismanlik-destegi`, `malta-avantaj`, `ogretmen-egitimi`, `telc-hazirlik`, `universiteye-hazirlik`, plus every `countries.json` id.
- Pattern 3 `/dil-okullari/okullar/{marka}/` introduces `okullar` as a second-level segment (no collision today) but the audit proposes `/okullar/{okul}/` (B2); pick one before writing keyword rows. The legacy 301 source `/dil-okullari/iskocya/` must not be reused (A2).
- Register rows R200, R201, R225 already reserve hamburg, koln and boston city paths and their head terms.
- Brand head terms collide with existing ones only by accident, but `headTerm` uniqueness is global: every brand page needs a distinct term (or `null`).

C2. The route index and sitemap only know `pages/*.md`.
- `scripts/lib/routes.mjs:62-90` and `src/lib/sitemap-config.mjs:110-122` read only `src/content/pages/**/*.md` and `offices/*.json`; `src/lib/urls.ts:42-77` reads the same md glob. If school/campus pages come from a new JSON collection with its own route file, then: `check-seo` fails every one of them with "not in the route index" (check-seo.mjs:155-157); a `noindex` thin page would be listed in the sitemap and `check-links` rule 6 fails ("sitemap lists a page that is not indexable"); `RelatedCards` and `itemList()` throw for them unless `registerRoutes()` (no caller today) is wired in at module load. Three ways out: write one `pages` md per campus with a generator (consistent with the offices precedent, everything existing keeps working, but 200+ generated md files in `src/content/pages`); or extend urls.ts, routes.mjs and sitemap-config.mjs to read the new collection; or have the build write `dist/_routes.json` (routes.mjs:82 already reads it, but sitemap-config and urls.ts still need changes).
- A new template code needs edits in the enum (config line 9), `SLUG_TEMPLATES` (page-data.ts:77), the component map (`[...slug].astro:33-43`) and `RelatedCards` TYPE map (line 31-34).

C3. What 200+ generated pages would trip in the gates.
- Titles: 60 characters including the ` | Campus Global` suffix leaves 45 for "{School} {City} ..." text; long names overflow (fail at check-seo.mjs:102). Titles and descriptions must be unique across prod-indexable pages (203-217), with descriptions 70-155: template strings need school-specific parts. Duplicate H1 hooks only warn (26-40) but a "School: City" pattern will produce many.
- Orphans: every indexable school page needs an inbound link (check-links.mjs:189-193); the city page list and the brand page list can provide it, but `RelatedCards` is capped at four (config 160-166), so a new "schools in this city" block is required, and its links must be to built routes.
- Rule 7: every page under `/dil-okullari/` must link `/araclar/dil-okulu-fiyat-hesaplama/` (check-links.mjs:27-32, 204-215), FAIL in production.
- `noindex` thin-page rule (design 4.1 line 65): needs a data-driven `noindex` (price present and 300+ words) in whatever generates the frontmatter; `sitemap-config.mjs` reads the literal `noindex: true` line from frontmatter, so a computed value must be written into the file (or the config must read the collection).
- Production gap rules: any `value: null` price row or gap chip fails `check-placeholders` and `check-seo` in production (`[veri:` text), so a campus without a price must carry `dataGaps` (not built) or `noindex` with no placeholder chips.
- U+2014: school names, PDF notes and "Save 10%" style strings copied from sources can contain em dashes; `check-seo.mjs:242-244` fails any em dash in dist, `jsonld.ts` and `check-jsonld.mjs:44` fail it in JSON-LD. Every imported string needs a sanitising step.
- FAQs: each FAQ is a JSON file; generated FAQs need `reviewed: true` or they vanish in production (`faqIsShown`), and FAQPage questions must be visible on the page.
- Currency: `priceMatrix.currency` allows only EUR, GBP, USD, CAD, AUD (config 282); fine for the 15 brands, not for other countries (CHF, NZD, ...). `fxPolicy`, `validFrom`, `validUntil` are required on every row; `source` is a free string, so the design's "source URL + last checked date" needs either new fields or a convention in `source`. `priceMatrix` is a flat folder (`*.json`, non-recursive), one file per row, so 15 brands x several courses x 5 bands means hundreds of files unless the loader or schema changes.
- Calculator: no school/city pinning (A4); embedding all of a country's rows on each of many pages inflates the page JSON; the first real row turns off the preview sample everywhere.
- Words and build cost: 316 pages build today; 200+ more will lengthen `npm run verify` and each `deploy:preview` (`preview/deploy.sh:13`); not measured. `llms.txt` grows by one line per indexable page.

C4. Data and policy points.
- `partner` wording: the design reserves "partner" for agreement schools (`partner: true`); existing city pages already carry `partner-list` gaps, so the gap names and the new field should be reconciled.
- Price units differ per school (per week, bands, or totals per number of weeks, B4); the schema stores `pricePerWeek` per week-range, so Maltalingua-style totals must be converted with a recorded rule.
- Two-year pages (ILSC, ELS, London School of English, Humboldt, GCI list 2026 and 2027 side by side): the data model needs a `year` or `validFrom/validUntil` split per row; the existing keyword gate demands "2026" or "2027" in title and h1 for `year: true` price pages.
- Source of truth for brand lists is not merged (B1); the ICEF file has no type column and my language-school count (158 distinct) is a floor.
- Kaplan, the top-demand brand, has no readable public price list (B4); ILAC likewise. Pages for them cannot meet the "price present" rule until a source is found.

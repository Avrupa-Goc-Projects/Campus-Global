# Plan 3 inventory: automatic content engine

Date of data: 2026-11-10. Scope: read-only groundwork for "Plan 3" (design `2026-11-10-seo-buyume-tasarimi.md` sections 4.3, 4.4, 6, 7 and section 5 item 3). No file under `src/`, `scripts/` or `public/` was changed, nothing was built, committed or deployed. The Gemini calls of Part B used the owner's key from the repo-root `.env` (`GEMINI_API_KEY`); it was read from the environment inside each command, sent only in the `x-goog-api-key` header, and never printed or written to a file (checked afterwards: `grep -rlF` for the key value over the scratch folder and over `_bmad-output/` found 0 files).

Conventions used in this file:
- "Observed" means a command was run or a file line was read in this session on 2026-11-10. Anything I infer is marked "inference". Paths are relative to `/Users/sucreistaken/Desktop/Projects/avrupa/campusglobal` unless they start with `/`.
- Node: the default shell `node` is v22.23.1, below `package.json` `engines` (`>=22.23.4`); the earlier reports and every command below use `fnm exec --using=v24.17.0` (fnm lists 22.23.1 and 24.17.0; 24.17.0 is the default).
- Scratch folder (requests, trimmed responses, scripts, bake-off texts): `/private/tmp/claude-501/-Users-sucreistaken-Desktop-Projects-avrupa-campusglobal/c05a4a1c-ea24-45d7-bdf7-62143572351d/scratchpad/plan3/`. It is outside the repo and will be lost with the session; everything the plan needs is repeated in this file.
- Today's pool numbers come from Semrush TR exports of 2026-11-09 (`research/seo-2026-11-10/`).

---

## 0. Summary for the plan writer

Models (Part B, 41 API requests, about USD 0.39 at list price by my arithmetic, 0 responses with HTTP 429):
- Writer: `gemini-3.1-pro-preview` (what `gemini-pro-latest` resolves to today). Evidence: on the same Turkish brief it produced 287 words (no sources, no figures allowed) and 258 words (two source notes), zero em-dashes, zero invented figures, plain natural Turkish; it still stated an unsourced rule as fact once (freelance work "tamamen yasaklanıyor"), so the verifier is not optional.
- Verifier: `gemini-3.8-flash` (what `gemini-flash-latest` resolves to today). Evidence: on a planted-error test with 4 claims (two wrong figures, one wrong date, one wrong unit "her ay") it labelled all of them correctly in 7.9 s and 1,459 tokens; the pro model got the same 4 of 4 in 13.6 s and 2,957 tokens. Using a different model from the writer keeps the check independent.
- `gemini-4-carbon` (Google's pricing page: "our most capable reasoning model") also works with this key and wrote comparable Turkish; it is not recommended as writer because its price doubles on 2026-12-01 and it took 41 to 51 s per text. `gemini-2.5-pro` and `gemini-2.5-flash` are listed but return HTTP 404 "no longer available to new users".
- Google Search grounding works with this key (response carries `groundingMetadata` with `groundingChunks[].web.uri/title`, `groundingSupports`, `webSearchQueries`). The URL-context tool works too, including a DAAD page that returned HTTP 403 to curl in plan 2.
- Thinking tokens count against `maxOutputTokens`: a 280-word text used 3,575 to 5,760 thinking tokens by default; one Flash call with `maxOutputTokens: 6000` was cut off at 122 words (`finishReason: MAX_TOKENS`).

What a publishable guide page must satisfy (Part A): one `.md` under `src/content/pages/` with 10 required frontmatter fields, a `headTerm` that no other page or register row owns, a `keyword-targets.json` row whose primary term is in title, H1 and description, at least one inbound link from another built page (else `check-links` fails with "orphan page"), figures only through `{{fact:topic.key}}` tokens backed by a `src/content/facts/<topic>.json` file whose every item needs a source URL, a verbatim quote and a checked date, and a Gemini-written body that still obeys the house rules.

Backlog (A.1): `page-keyword-map.json` holds 346 "new page clusters"; 313 remain after removing clusters whose primary term is already in an existing page's title, H1, headTerm or supportingTerms (6 of the audit's top rows became stale after plans 1 and 2 shipped). Of the top 30 open clusters by effective volume, 8 are `guide`, 8 are `fresh`, 14 are `money` (mostly university profile pages, a different template).

The three things that make "publish by itself" unsafe today (Part C): (1) nothing in the gates checks prose claims, and all four models stated unsourced rules as fact; (2) a fact's `quote` and `checked` are attestations, never compared with the source by any script, and sites that block curl cannot be machine-compared at all; (3) there is no remote, no CI, the production build fails (cookie page), and on 2027-01-01 the keyword gate fails 20 existing pages, which stops the `&&` chain that every publish depends on.

---

## Part A. What the engine must feed and satisfy

### A.1 Keyword pool and backlog

Files (all under `_bmad-output/planning-artifacts/research/seo-2026-11-10/data/`):

| File | Size | Shape (observed with node one-liners) |
|---|---|---|
| `universe.json` | 7.2 MB | Object, 25,763 keys. Key = the keyword string. Value `{ v, kd, intent, pos, url }`: `v` monthly volume (Semrush TR), `kd` difficulty 0-100, `intent` string such as `"Informational"` or `"Commercial, Informational"` (28 rows are `""`), `pos` = `{ "<domain>": rank }`, `url` = `{ "<domain>": "<ranking URL>" }`. Domains present: academix.com.tr 6,282 keywords, atlasedu.com 2,874, global-yurtdisiegitim.com 5,912, icesturkey.com 6,942, onedu.com.tr 4,140, ef.com.tr 6,713, endlessabroad.com.tr 5,003, elt.com.tr 5,429, campusglobal.com.tr 192. Sum of `v`: 12,328,430. Example: `"freiburg": {"v":49500,"kd":42,"intent":"Informational","pos":{"academix.com.tr":4},"url":{"academix.com.tr":"https://www.academix.com.tr/sehir-rehberi/freiburg"}}`. |
| `page-keyword-map.json` | 1.9 MB | Object with 6 keys: `meta`, `pages`, `uncovered_clusters`, `category_rank`, `parent_covered_keywords`, `campusglobal_current_top20_positions`. |
| `keyword-targets.draft.json` | | The draft that became `src/data/seo/keyword-targets.json` (script `scripts/seo/draft-keyword-targets.mjs`). |
| `magic-new.json` | 625 KB | 6,055 extra Keyword Magic rows `{ "<kw>": { v, kd, intent, seed } }`; not part of `universe.json`. |
| `keyword-coverage-before.json`, `keyword-coverage-after.json` | | Output of `check-keywords.mjs --out` (after: `{year:2026, pages:300, hard:0, soft:7, skipped:0, report:{...}}`). |

`page-keyword-map.json` parts:
- `meta`: 13 keys; `stats` has `pool_keywords 25763`, `relevant_keywords 5111`, `covered_exact_keywords 680`, `parent_covered_keywords 108`, `uncovered_keywords 967` (664,050 raw volume; 504,070 with year and spelling variants collapsed), `new_page_clusters 346`, and the excluded-class counts (`no-line 11433`, `excl:trivia 6068`, `no-ctx 1886`, ...). `meta.ev_definition`: "EV = sum over keyword families (volume * (1 - KD/100)) * weight"; `meta.weights.new_page_kind` holds the per-kind weights (okul-marka 1, city 1, country-line 1, program-price 1, guide 0.5, story 0.4, sinav 0.4, ...) and `overrides` (asgari-ucret clusters 0.15, `/rehber/erasmus/` 0.25). The weights are the audit's judgement (audit section 9).
- `pages`: 310 rows (the pages that existed on 2026-11-10 morning). Fields: `route, template, line, country, city, priority, built_in_production, data_gaps, noindex, seo_scope, title, title_len, h1, h1_len, description, desc_len, head_term, supporting_terms, body_words, total_words, h2, faq_count, updated, review_by, years_in_title, years_in_h1, years_in_desc, head_term_pool, year_signal, primary_note, cannibalisation, fix_ev, n_gaps, hard_gaps, primary, secondary, gaps, exact_keyword_families, exact_keywords, exact_volume_sum_of_families, slot_inferred`. `primary` is `null` or an object with `kw, v, kd, intent, best_competitor, ...`.
- `uncovered_clusters`: 346 rows. Fields: `route, kind, category, weight, served_country, countries, primary, primary_v, primary_kd, keyword_count, family_count, sum_volume, effective_volume, median_kd, ev_raw, ev, year_variant_volume, freshness_driven, best_competitor{domain,pos,url}, top10_competitors{domain:count}, cg_current, parent_pages, keywords[], route_exists`. Each entry of `keywords[]`: `kw, v, v_sum, kd, years{}, members, intent, best_competitor, cg, match_parent`. `route` is the audit's proposed URL, not a decision.
- `category_rank`: `{money:[50 routes], fresh:[38], story:[15], guide:[38]}`; `parent_covered_keywords`: 108 rows `{kw, v, kd, page}`; `campusglobal_current_top20_positions`: 23 rows.

Cluster inventory (computed from `uncovered_clusters`):
- 346 clusters: `kind` counts: city 94, uni-profile 63, country-line 30, country-topic 30, sinav-alt 28, program-price 23, program 19, story 15, okul-marka 13, program-disc 10, spec 9, sinav 6, program-country 4, kira 1, sinav-seviye 1. `category` counts: money 255 (effective volume 199,930), guide 38 (170,590), fresh 38 (126,270), story 15 (7,280). `served_country: true` on 315; `freshness_driven: true` on 63.
- `route_exists` is `false` for all 346: it was computed before plans 1 and 2 landed, so it is stale. Checked against the repo today (frontmatter `path` of every file under `src/content/pages/`, plus `keyword-targets.json` keys and the `DEDICATED` list in `src/lib/urls.ts`): 4 cluster routes now exist as pages (`/rehber/erasmus/`, `/ulkeler/amerika/asgari-ucret/`, `/ulkeler/almanya/asgari-ucret/`, `/ulkeler/ingiltere/asgari-ucret/`), 12 routes are register rows, and 10 cluster primaries are the `primary` of another keyword-target row. Using a looser test (the cluster's primary term covered by an existing page's title, H1, `headTerm` or `supportingTerms`, with the gate's own `covers()`), 29 more clusters are served by an existing page: 342 open by route minus 29 = 313 open.
- Stale rows in the audit's top list that plans 1 and 2 already serve: `/sinavlar/ielts/ucret/` and `/sinavlar/ielts/takvim/` (both served by `/sinavlar/ielts/ucret-ve-tarihler/`, R343), `/sinavlar/toefl/ucret/` and `/sinavlar/toefl/takvim/` (served by `/sinavlar/toefl/ucret-ve-tarihler/`, R346), `/ulkeler/almanya/daad-bursu/` (term "daad" is in `/ulkeler/almanya/burslar/`), `/universite/italya/sapienza/` (primary of `/universite/italya/roma/`).
- Not a decision: the cluster `route` strings follow the old URL habit (for example `/araclar/ingilizce-seviye-testi/` for a guide); the plan must decide the URL.

Top 30 open clusters by `effective_volume` (year and spelling variants collapsed), after the filters above. Columns: cluster route as proposed by the audit, `kind`, `category`, primary term (monthly volume), `sum_volume` (raw), `effective_volume`, number of keywords, median KD, best competitor and rank for the cluster's top keyword. Category counts in this list: money 14, guide 8, fresh 8.

| # | Proposed route | kind | category | Primary term (volume) | Raw volume | Effective volume | Keywords | Median KD | Best competitor |
|---|---|---|---|---|---|---|---|---|---|
| 1 | `/araclar/ingilizce-seviye-testi/` | sinav-seviye | guide | ingilizce seviye testi (18100) | 53,870 | 50,800 | 37 | 21 | ef.com.tr #17 |
| 2 | `/universite/amerika/harvard/` | uni-profile | money | harvard üniversitesi (14800) | 16,440 | 16,440 | 7 | 24 | onedu.com.tr #3 |
| 3 | `/sinavlar/pte/` | sinav | guide | pte (4400) | 14,430 | 13,560 | 11 | 29 | icesturkey.com #1 |
| 4 | `/universite/ingiltere/oxford/` | city | money | oxford üniversitesi (9900) | 13,350 | 12,930 | 14 | 13.5 | academix.com.tr #5 |
| 5 | `/ulkeler/fransa/asgari-ucret/` | country-topic | fresh | fransa da asgari ücret (6600) | 10,110 | 9,380 | 5 | 24 | endlessabroad.com.tr #9 |
| 6 | `/ulkeler/amerika/fulbright-bursu/` | spec | guide | fulbright (5400) | 9,860 | 9,180 | 11 | 40 | icesturkey.com #6 |
| 7 | `/universite/ingiltere/cambridge/` | city | money | cambridge üniversitesi (6600) | 6,820 | 6,820 | 3 | 19 | academix.com.tr #4 |
| 8 | `/sinavlar/gre/ornek-sorular/` | sinav-alt | guide | gre test exam (6600) | 6,600 | 6,600 | 1 | 62 | icesturkey.com #30 |
| 9 | `/ulkeler/isvicre/asgari-ucret/` | country-topic | fresh | isviçre asgari ücret (4400) | 24,090 | 6,190 | 16 | 24 | endlessabroad.com.tr #1 |
| 10 | `/sinavlar/act/` | sinav | guide | act test (5400) | 5,890 | 5,720 | 3 | 10 | elt.com.tr #32 |
| 11 | `/universite/fransa/sorbonne/` | uni-profile | money | sorbonne üniversitesi (4400) | 5,030 | 5,030 | 4 | 24.5 | onedu.com.tr #12 |
| 12 | `/universite/amerika/yale/` | uni-profile | money | yale üniversitesi (4400) | 4,540 | 4,540 | 2 | 37 | onedu.com.tr #1 |
| 13 | `/sinavlar/duolingo/` | sinav | guide | duolingo nedir (4400) | 4,510 | 4,510 | 2 | 39.5 | global-yurtdisiegitim.com #7 |
| 14 | `/universite/amerika/columbia/` | uni-profile | money | columbia üniversitesi (4400) | 4,400 | 4,400 | 1 | 42 | onedu.com.tr #4 |
| 15 | `/universite/almanya/lmu-munih/` | uni-profile | money | lmu üniversitesi (2900) | 4,380 | 4,380 | 3 | 37 | elt.com.tr #3 |
| 16 | `/universite/avusturya/viyana/` | city | money | viyana üniversitesi (3600) | 4,110 | 4,000 | 4 | 10 | icesturkey.com #2 |
| 17 | `/universite/amerika/brown/` | uni-profile | money | brown üniversitesi (3600) | 3,860 | 3,860 | 2 | 37 | onedu.com.tr #4 |
| 18 | `/sinavlar/ielts/puan/` | sinav-alt | guide | ielts 6.5 hangi seviye (720) | 5,210 | 3,500 | 18 | 9 | onedu.com.tr #1 |
| 19 | `/sinavlar/ielts/ornek-sorular/` | sinav-alt | guide | ielts sınavı örnek (880) | 4,080 | 3,490 | 8 | 12.5 | academix.com.tr #4 |
| 20 | `/universite/ingiltere/imperial/` | uni-profile | money | imperial college london (2900) | 3,600 | 3,490 | 3 | 77 | academix.com.tr #5 |
| 21 | `/ulkeler/italya/asgari-ucret/` | country-topic | fresh | italya asgari ücret (2400) | 10,240 | 3,380 | 11 | 21 | icesturkey.com #13 |
| 22 | `/ulkeler/polonya/asgari-ucret/` | country-topic | fresh | polonya asgari ücret (2900) | 14,230 | 3,220 | 10 | 20 | endlessabroad.com.tr #3 |
| 23 | `/ulkeler/belcika/asgari-ucret/` | country-topic | fresh | belçika asgari ücret (2900) | 8,780 | 3,220 | 8 | 24 | endlessabroad.com.tr #2 |
| 24 | `/ulkeler/rusya/asgari-ucret/` | country-topic | fresh | rusya asgari ücret {yıl} (1900) | 3,410 | 3,150 | 5 | 20 | endlessabroad.com.tr #20 |
| 25 | `/okullar/kaplan/` | okul-marka | money | kaplan dil okulları (720) | 3,790 | 3,090 | 14 | 29 | academix.com.tr #1 |
| 26 | `/universite/ingiltere/exeter/` | city | money | exeter üniversitesi (1900) | 3,040 | 3,040 | 3 | 25 | onedu.com.tr #4 |
| 27 | `/universite/amerika/cornell/` | uni-profile | money | cornell üniversitesi (2900) | 2,900 | 2,900 | 1 | 49 | onedu.com.tr #4 |
| 28 | `/ulkeler/almanya/ev-kiralari/` | kira | fresh | almanya'da ev kirası (1000) | 4,380 | 2,870 | 10 | 13 | endlessabroad.com.tr #19 |
| 29 | `/sinavlar/duolingo/ucret/` | sinav-alt | fresh | duolingo ücretli mi (1600) | 2,760 | 2,760 | 5 | 30 | global-yurtdisiegitim.com #18 |
| 30 | `/universite/amerika/mit/` | uni-profile | money | mit üniversitesi (2400) | 2,820 | 2,650 | 4 | 30.5 | onedu.com.tr #1 |

Notes for the `pick` step:
- The money clusters are mostly `uni-profile` and `city` pages (Harvard, Oxford, Cambridge, Sorbonne, ...). Those are profile pages that need real programme and fee data; the guide template (T09) fits the guide and fresh clusters (exam pages, minimum wage by country, scholarship explainers).
- The fresh clusters repeat plan 2's pattern ("{country} asgari ücret": France 9,380 effective, Switzerland 6,190, Italy 3,380, Poland 3,220, Belgium 3,220, Russia 3,150). The audit gave the asgari-ücret kind a 0.15 weight because the intent is partly immigrant/job market (audit section 1, finding 6); this weight is the audit's judgement.
- `keywords[]` of a cluster gives the candidate `secondary` list and the FAQ questions; `best_competitor.url` gives the competitor page that ranks (do not copy it).

### A.2 What a publishable guide page needs

#### A.2.1 Frontmatter of a T09 page (`src/content.config.ts`, collection `pages`, lines 16-173)

Required (no default, zod fails the build when missing or out of range):

| Field | Type and limit | Line |
|---|---|---|
| `path` | string matching `^\/([a-z0-9-]+\/)*$` (lower-case ASCII, trailing slash) | 12, 20 |
| `template` | enum; guide = `T09` | 11, 21 |
| `title` | string, max 60 characters, the full `<title>` including ` \| Campus Global` | 22 |
| `description` | string, 70 to 155 characters | 23 |
| `h1` | string, 10 to 90 characters | 28 |
| `lead` | string, max 220 characters | 29 |
| `breadcrumb` | array of `[label, path]` tuples, at least 1; the last is the page itself | 38 |
| `priority` | `P0` \| `P1` \| `P2` | 39 |
| `phase` | `"1"` \| `"2"` \| `"3"` (string) | 40 |
| `updatedDate` | date (coerced); feeds sitemap `lastmod`, visible "Son güncelleme" and JSON-LD `dateModified` | 43 |

Optional, with limits: `cardTitle` max 40 (26), `cardText` max 80 (27), `pill` (30), `line` enum `dil uni yl lise yaz sertifika ws wt sinav rehber arac` (10, 31), `country` (32), `city` (33), `publishedDate` (44), `author` and `reviewer` references to `consultants` (45, 46), `sources[]` = `{name (min 3 chars; `title` accepted as alias), url (valid URL), accessed (date)}`, default `[]` (49-56), `noindex` default false (57), `dataGaps` string array default `[]`, non-empty means preview only (58), `headTerm` min 3 chars or null (143), `supportingTerms` max 12 entries of min 3 chars (147), `register` matching `^R\d{3}$` (148), `ymyl` boolean (149), `reviewBy` date (150), `checklist` max 5 (153-163), `ogImage`, `legacyPaths`, `mergedFrom`.

`sections` (59-142, `.prefault({})`): `related` max 4 entries on every template except T10H (135-137 and the `superRefine` at 166-172); each entry is a path or `{path, icon?, title?, text?, action?}`; `sections.faqs` is a list of `reference('faqs')` ids; `sections.heads.related` and `sections.heads.lead` carry the custom related and form headings (both example pages use them).

Constraints that live outside the schema:
- `scripts/lib/routes.mjs` (lines 14-50) reads frontmatter with a regex-based "not a general YAML parser": `path`, `template`, `headTerm`, `line`, `h1`, `noindex` must be single-line scalars; `supportingTerms` must be a flow list `[ "a", "b" ]` or a block list of `- "a"`. A multi-line or folded scalar (`h1: >`) for those keys is read as its first line only. Both example pages follow this.
- A related path must be a known route or a register row; otherwise the build throws (`src/templates/page-data.ts`, `resolveRelated`, about line 170-195). A register-only target is skipped with a console warning.
- `prerenderConflictBehavior: 'error'` (`astro.config.mjs:77`): two pages with the same URL fail the build.
- Typographic apostrophes: in `rehber/*.md` and `pillars/*.md` bodies the curly apostrophe U+2019 occurs 1,021 times and a straight apostrophe between letters 116 times (count excludes frontmatter keys I filtered by regex; approximate). All 8 bake-off texts use only the straight apostrophe, so a post-processing step would be needed for house style (the keyword gate folds both).

#### A.2.2 The two freshest examples

- `src/content/pages/rehber/erasmus.md` (124 lines; frontmatter lines 1-41): `template: T09`, `register: R345`, `title` 60 characters, `description` 155, `ymyl: true`, `reviewBy: 2027-02-01`, `updatedDate` and `publishedDate` 2026-11-10, 4 `sources` (official, with `accessed`), `dataGaps: []`, `sections.related` 4 paths, `sections.heads.related` and `.lead`. Body: first paragraph answers the question; a `>` blockquote "Son kontrol: 10 Kasım 2026 ..." note including the "Campus Global ... aracılık yapmaz" disclaimer; H2 sections phrased as the searcher's questions; 24 fact tokens (`facts:page` output below) and one table block `[[facts:erasmus-hibe-tutarlari]]`; a "Campus Global Erasmus için ne yapar, ne yapmaz?" section; a closing "Sonraki adım" with internal links. No FAQ JSON (`sections.faqs` absent). Gate-measured size: `dist/_seo-report.json` row `{"path":"/rehber/erasmus/","titleLen":60,"descLen":155,"h1":1,"words":2459,...}`: above the 1,100-1,800 T09 target, which only WARNs.
- `src/content/pages/pillars/almanya-asgari-ucret.md` (94 lines; frontmatter 1-44): `register: R341`, `country: almanya`, 6 sources, `headTerm: "almanya asgari ücret"`, 5 `supportingTerms`, 2 inline fact tokens in the body (`hourly-2026`, `hourly-2027`) plus the block `[[facts:almanya-asgari-ucret]]`, an H2 "Campus Global bu konuda ne yapar, ne yapmaz" and "Rakamların kaynağı". Gate row: 1,353 words. The file lives under `pillars/` but its `path` is `/ulkeler/almanya/asgari-ucret/`: the folder is irrelevant to the URL.
- The first line of each file is a YAML comment `# R345 /rehber/erasmus/ (T09 guide, P1, plan 2 fresh-data page). Figures live in ...` linking the page to its facts files.

#### A.2.3 The facts mechanism (`plans/plan-2-stage-1-report.md`; code `src/lib/facts-data.mjs`, `src/lib/remark-facts.mjs`, `scripts/check-facts.mjs`, `scripts/facts-page.mjs`, `scripts/facts-due.mjs`)

Schema of `src/content/facts/<topic>.json` (strict objects; file name = `topic`; today 15 topics, 116 items):

```json
{ "topic": "pasaport-ucretleri", "title": "...", "changedAt": "2026-11-10",
  "items": [ { "key": "harc-6-ay", "label": "6 aylık pasaport: harç bedeli", "value": "2.806,50 TL",
    "amount": 2806.5, "unit": "TRY", "validFrom": "2026 yılı (...)", "validUntil": "2026-12-31",
    "sourceName": "...", "sourceUrl": "https://...", "quote": "6 Ay 2.806,50 TL 1.351,00 TL 4.157,50 TL",
    "checked": "2026-11-10", "stale": ["..."] } ] }
```

Required per item: `key` (slug), `label` (2+ chars), `value` (the exact printed string, Turkish format, unit included), `sourceName` (3+), `sourceUrl` (https), `quote` (12+ chars, verbatim, source language), `checked` (ISO date). Optional: `amount` (number; its digits must occur in the digits of `quote`), `unit`, `validFrom` (Turkish prose near the source's wording), `validUntil` (ISO), `stale[]`. `changedAt` = the edit date; every page that uses the topic must have `updatedDate` on or after it.

Tokens, in the Markdown body only: `{{fact:<topic>.<key>}}` prints `value`; a paragraph that is exactly `[[facts:<topic>]]` prints the table `Kalem | Tutar | Geçerlilik | Kaynak | Kontrol tarihi`. Unknown topic or key, malformed token, token in frontmatter, FAQ JSON, HTML, link address or image: build error and `check-facts` FAIL. No token exists for a bare number without its unit.

No-build commands (observed):
- `fnm exec --using=v24.17.0 npm run check:facts`: exit 0; last line `OK check-facts: 15 fact topic(s), 116 item(s), 16 page(s) with tokens, 2050 file(s) scanned, 199 warning(s)`; wall time 3.3 s (`time`: 2.81 s user, 0.22 s system, 3.328 s total; includes npm and fnm start-up). It scans the whole source tree, not one page.
- `fnm exec --using=v24.17.0 npm run --silent facts:page -- src/content/pages/rehber/erasmus.md`: prints `line 48  {{fact:erasmus-basvuru-sartlari.announcement-lead}}  ->  en az 20 gün` for each token and ends `OK facts-page: 24 token(s) in src/content/pages/rehber/erasmus.md`; exit 0; exit 1 on any problem (unknown key, malformed token, `updatedDate` older than `changedAt`, a render error). `--html` also prints the rendered body.
- `facts:due --json` (always exit 0). Observed output today (one item):

```json
[ { "topic": "priceSheets", "key": "delfin-english-school-dublin", "label": "Dublin: okul fiyat listesi (2026)",
    "sourceUrl": "https://delfinschool.com/price-list/", "checked": "2026-11-10", "ageDays": 0,
    "validUntil": "2026-11-30", "daysLeft": 20, "reasons": [ { "kind": "expires-soon" } ],
    "usedBy": [ "src/content/pages/okullar/delfin-english-school-dublin.md" ] } ]
```

  Shape: `topic, key, label, sourceUrl, checked, ageDays, validUntil?, daysLeft?, reasons[{kind: "expired" | "old-check" | "expires-soon"}], usedBy[repo-relative files]`, most urgent first. Flags: `--today YYYY-MM-DD`, `--days 120`, `--soon 45`, `--root`. With `--today 2027-03-15` it lists 128 items (for example `almanya-asgari-ucret.hourly-2026` with reasons `expired` and `old-check`, used by `pillars/almanya-asgari-ucret.md` and `pillars/almanya-ogrenciyken-calismak.md`). School price lists appear as topic `priceSheets` (key = campus id) only when expired or within 30 days. This is the engine's `refresh` input.

What the mechanism does not do (relevant to an engine): it never compares `quote` with the source; `checked` is an attestation that "a person opened `sourceUrl`" (report section 3). A hand-typed figure in the body is only a WARN (199 WARN lines today), never a FAIL. The cache key makes one fact edit re-render every page (report section 9, decision 6).

#### A.2.4 Register and keyword-target rows

`src/data/register.json` (array of 265 rows, sorted by `id` in the file; nothing enforces the order). Row shape: `{"id":"R345","pri":"P1","wave":"W6","country":"Cross-country","path":"/rehber/erasmus/","status":"new","type":"guide","headTerm":"erasmus başvuru"}`. Value sets in use: `pri` P0 P1 P2; `wave` W1 W2 W3 W4a W4b W4c W5 W6; `status` `exists` 50, `new` 164, `new-cond` 45, `legacy` 6; `type` pillar, guide, spoke, price, exam, tool, city, hub, comparison, list. Enforced by `scripts/tests/content-clusters.test.mjs:54-72`: `id` matches `^R\d{3}$`, `path` matches the path regex, `status` in `{exists,new,new-cond,legacy}`, no duplicate `path`, no duplicate `headTerm`, no U+2014 in `headTerm`, more than 200 rows, the seven priority country pillars present. Enforced for school pages only (`tests/schools-data.test.ts:249-255`): the page's `register:` must equal the row id and the head terms must match; no test requires a register row for a guide. What the register does at build/gate time: `check-seo.mjs:233-235` makes every register `headTerm` "owned", so a page's `supportingTerms` containing another row's head term FAILs; `scripts/lib/routes.mjs:98-109` (`plannedRoutes`), `src/lib/gated-links.mjs` and `page-data.ts:86-87` treat register paths as planned so that links to a not-yet-written page do not 404.
- Id allocation: highest id is `R348`; 83 ids below it are unused (218; 240-299; 302-309; 315-319; 325-329; 336-339; computed from the file). The 27 rows of wave `W6` (plans 1 and 2) are R300, R301, R310-R314, R320-R324, R330-R335, R340-R348. `plans/plan-1-stage-1-report.md` line 99 gave each parallel stage its own range ("plan 2 should avoid R300 to R399") so parallel edits do not collide. The pattern is three digits, so ids up to R999 exist; the next safe id is `max + 1 = R349` (do not fill the gaps: other plans may have reserved them, which I did not check).

`src/data/seo/keyword-targets.json`: `{ "version": 1, "source": "...", "pages": { "<path>": { "primary", "volume", "secondary": [..], "year": bool } } }`, 319 rows, keys sorted alphabetically in the file (no test enforces it; `draft-keyword-targets.mjs` wrote them in that order). Rules in `scripts/check-keywords.mjs:224-243` (`validTargets`, FAIL): path starts and ends with `/`; `primary` non-empty and without a year `\b20\d\d\b` (use `year: true` instead); `secondary` a list of non-empty strings; `year` boolean; `volume` a number. Gate semantics (lines 200-221, `auditPage`): HARD when `primary` is not covered by the title, the H1 or the meta description (Turkish-suffix-tolerant `covers()`), or when `year: true` and neither the current year nor the next appears in title+H1 (also as `2026/27`); SOFT (WARN) when a `secondary` term is answered by no H2/H3/summary and no 12-word window of body text. Row example: `"/rehber/erasmus/": {"primary":"erasmus başvuru","volume":5400,"secondary":["erasmus şartları","erasmus plus","erasmus hibesi ne kadar","erasmus nasıl yapılır","erasmus kaç ay"],"year":true}`. Counts: 31 rows `year: true`, 68 rows with `volume: 0`. A page without a row is simply not checked; a row without a built page is a WARN ("target page is not in this build").

Uniqueness rules a new page must pass (all in `scripts/check-seo.mjs`): duplicate `<title>` FAIL and duplicate meta description FAIL among indexable pages (213-217); duplicate non-null `headTerm` FAIL (219-224); `supportingTerms` equal to another page's or a register row's `headTerm` FAIL (229-241); U+2014 anywhere in `dist` text files FAIL (242-244); exactly one `<h1>` FAIL (97-98); title over 60 FAIL, under 25 WARN; description outside 70-155 FAIL; H1 "hook" (text after the first `Kicker:` or `Question?` split, else the whole H1) over 42 characters WARN and duplicate hooks WARN (26-40).

#### A.2.5 Inbound-link rule

`scripts/check-links.mjs:189-193` (rule 5): every built indexable page needs at least one `<a>` from another built page, else `FAIL <file>: orphan page: no inbound link from another page`. Links count from any page (body, related cards, hubs). How plan 2 satisfied it: `src/content/pages/rehber/index.md` line 107 was edited to add `[Erasmus başvuru 2026: şartlar ve hibe tutarı](/rehber/erasmus/)` (commit e042c4c touched that hub by 6 lines; the report says "one inbound link from the fitting hub"). So an engine publish needs a link-in step: edit an existing hub or sibling page body (or `sections.related`, max 4 per page) before the build. Related rules: internal body links must end with `/` (check-links FAIL on a missing slash); a body link to a typo path FAILs; a body link to a register path that is not built is unwrapped to plain text by the `gatedLinks` integration (`astro.config.mjs:53-71`, `src/lib/gated-links.mjs`) and logged `[gated-link]`; hand-typed counts on hubs go stale (the `rehber/index.md` facts card says `value: "25"` guides).

#### A.2.6 The writing guide

- The file the design calls `YAZIM-KILAVUZU` is the Avrupa Göç guide: `/Users/sucreistaken/Desktop/Projects/avrupa/17-seo/icerik/YAZIM-KILAVUZU.md` (88 lines, outside this repo; its front-matter format is the other site's). The Campus Global adaptation, which is the binding one, is `_bmad-output/planning-artifacts/astro-build/30-content-clusters-plan.md` section 6.2 "Authoring rules" (from line 449) and 6.3 "Production flow per page". A search of this repo for `YAZIM-KILAVUZU` finds only plan documents (`astro-build/02-avrupagoc-seo-infra.md`, `10-build-plan.md`, `30-content-clusters-plan.md`, and the design), no guide file.
- Binding rules (6.2, rule numbers kept): 1 answer first; 2 sourced numbers only (every fee, amount, date, rule from an official or primary source listed in `sources`; a number not found in a source is not written; facts that can change carry "(Kasım 2026 itibarıyla; başvurudan önce resmi sayfadan teyit edin)" with the real month); 3 forbidden: "%100 garanti", sure admission or visa promises, Ausbildung, job-search or placement promises, presenting "şartlı kabul" as a separate programme, invented student stories, statistics or reviews, the U+2014 character; 4 tone: plain Turkish, "sen" to the student and "siz" in parent sections, short sentences, concrete facts instead of marketing; 5 length 1,100 to 1,800 words for guides and 4 to 6 FAQ questions from the head and supporting terms (the check-seo word check is a WARN, the example pages have 1,353 and 2,459 gate words); 6 at least 3 internal links in the body, only to built register URLs; 7 body syntax: H2/H3, paragraphs, bold, links, lists, tables, note boxes, FAQ at the end, no H1 in the body, no raw HTML; 8 company data only from the client or official sources; 9 "Campus Global" at most 2 times per page, never name Avrupa Göç; 10 write from the sources, not from competitor pages; 11 medicine is YMYL, advisor review before publishing; 12 student-visa pages say what CG does and does not do and add a dated "son kontrol" banner.
- Observed conventions of the 9 plan-2 pages that are not in 6.2 but that the owner's report relies on: a "Campus Global ... ne yapar, ne yapmaz" section on every fresh-data page (owner's decision 2 in `plan-1-2-rapor.md` lists the sentences), a `>` "Son kontrol" blockquote, `ymyl: true` plus `reviewBy`.
- FAQ: FAQ answers live as JSON in `src/content/faqs/<dir>/<id>.json` (`q, a, scope[], source: "live"|"new", reviewed (default false), updated`); `src/lib/gates.ts:39-41` shows unreviewed FAQs only on preview, so a production page would show none and emit no FAQPage JSON-LD for them. Neither example page uses FAQ JSON; FAQ-style questions can be H2/H3 in the body (the keyword gate counts headings).
- Gemini follows few of these by itself: see the bake-off (B.3): straight apostrophes, no "Campus Global" mention, no sources section, no link to site pages.

### A.3 Every gate and its machine-readable output

`npm run verify` (`package.json`): `npm run check && npm run test && npm run test:scripts && npm run build && npm run check:seo`, joined with `&&` (first failure stops the chain, exit non-zero).

| Step | Command | Writes | Exit | Counts in the latest reports |
|---|---|---|---|---|
| 1 | `astro check` | `.astro/` types | non-zero on a type error; I expect it also runs the content-collection schema (via `astro sync`) but did not verify that or time it | 0 errors, 0 warnings, 1 hint (plan-2 report) |
| 2 | `vitest run` (`npm run test`) | none | non-zero on failure | 414 passed, 7 skipped at plan 2 stage 1; owner's report: "530 birim testi ve betik testleri geçti" after plans 1 and 2 |
| 3 | `node --test "scripts/**/*.test.mjs"` | none | non-zero on failure | 223 pass at plan 2 stage 1. A fresh worktree needs `node scripts/fixtures/generate.mjs` once (git-ignored fixture `dist/` folders; report section 1) |
| 4 | `astro build && node scripts/run-if-exists.mjs scripts/build-redirects.mjs` | `dist/**`, `dist/_redirects`, `dist/_redirects-report.md` (markdown, counts per kind) | non-zero on any content error: bad frontmatter, unknown fact key, unknown related path, duplicate route | Production build currently fails (`/cerez-politikasi/` not built; plan-1 report line 137) |
| 5a | `check-seo.mjs dist` | `dist/_seo-report.json`: array of `{path, titleLen, descLen, h1, words, kb, jsKbGz}` (344 rows now) | 1 on any FAIL | |
| 5b | `check-jsonld.mjs dist` | none | 1 on FAIL | |
| 5c | `check-links.mjs dist` | none | 1 on FAIL (orphans, broken links, sitemap mismatch) | |
| 5d | `check-placeholders.mjs dist` | preview only: `dist/_gaps.json` `{env, keyCount, keys:[{key,pages}], sampleMarkers, sampleImages, pages:{path:{gaps,samples,sampleImages}}}` (272 KB now) | preview never fails on a gap; production fails on any gap key or sample marker | |
| 5e | `check-keywords.mjs dist` | `--out file.json` only when passed (not wired in `package.json`): `{year, pages, hard, soft, skipped, report:{path:{primary,volume,hard[],soft[]}}}` | 1 on a hard gap | `OK check-keywords: 319 page(s) checked, 0 hard gap(s), 7 soft gap(s), 0 skipped` (run today against the existing `dist/`, read only) |
| 5f | `check-facts.mjs` (source tree) | none | 1 on FAIL | `OK check-facts: 15 fact topic(s), 116 item(s), ...` |

Common output contract (`scripts/lib/common.mjs:115-137`, `Reporter`): lines `FAIL <where>: <reason>`, `WARN <where>: <reason>`, and one final `OK <script>: <summary>` or `FAILED <script>: N problem(s). <summary>`; exit 1 when any FAIL exists. Only `_seo-report.json`, `_gaps.json`, `_redirects-report.md`, the optional keyword `--out` file and `facts:due --json` are structured; everything else must be parsed from those lines. `scripts/run-if-exists.mjs` exits 0 with a SKIP line for a missing script unless `RUN_STRICT=1`; its own usage error exits 2.

Gates that only warn (these do not stop a publish): T09 word count outside 1,100-1,800 (`check-seo.mjs:166`; Erasmus has 2,459); H1 hook length and duplicate hooks; title under 25 characters; secondary keyword not answered (7 soft gaps today); external requests on preview; planned-but-unbuilt links, mergedFrom anchors and the tool-link rule on preview (`check-links.mjs`, `soft = env === 'production' || strict ? 'fail' : 'warn'`); all of `check-facts` except FAILs listed in A.2.3 (hand-typed value, `checked` older than 120 days, `validUntil` near or past); `reviewBy` and `ymyl` are read by no script or template (grep over `src/` and `scripts/`: only `src/data/checklists.ts` has its own `reviewBy`).

Timing on this machine (only what I measured): `check:facts` 3.3 s wall as above. A full `verify` was not run (instruction: another agent may be using `dist/`). Weak inference from file times: in `dist/` the build output is stamped 18:16:43, `_seo-report.json` 18:16:51 and `_gaps.json` 18:17:03, so `check:seo` up to `check-placeholders` took roughly 20 s on the last run; the `astro build` duration and the test durations are not in any report I found.

No-build checks an engine step can run on one draft (all observed):
1. `facts:page -- <file.md>`: tokens, render, `updatedDate` against `changedAt`. Exit 0 or 1. Works for any path you pass.
2. `check:facts`: whole tree, 3.3 s, exit 0 or 1.
3. `kwcheck.mjs`: `.superpowers/sdd/2026-11-10-plan-0-keyword-coverage-and-story-pages/kwcheck.mjs` exists. `fnm exec --using=v24.17.0 node <it> /rehber/erasmus/ --all` printed title, H1, description lengths and `1 page(s) listed, 0 hard, 0 soft` in 0.41 s. Caveats: (a) `.superpowers/` is git-excluded (`.git/info/exclude:7`), so the file is not in the repository; the engine must not depend on it, promote a copy into `scripts/`; (b) it iterates over `keyword-targets.json` rows and reads only `src/content/pages`, so the target row must exist first and a draft outside that folder is not seen; (c) it never calls `process.exit`, so the exit code is 0 even with HARD lines: parse the `HARD ` lines; (d) it imports `yaml`, which is not in `package.json` (it is a transitive dependency; `node_modules/yaml` is 2.9.1); (e) it checks title, H1, description, lead, `cardTitle` limits, `headTerm` against the primary, `supportingTerms` ownership and em-dash, but not tokens, sources, links or word count.
4. `auditPage` is exported from `scripts/check-keywords.mjs:200` with signature `auditPage(document, target, year)` and needs a DOM (linkedom `document` with `<title>`, `<meta name="description">`, `<h1>`, `<main>`), not Markdown. Proof that it can run without a build: scratch script `audit-draft.mjs` renders the body with `satteri.markdownToHtml` and the real `satteriFacts` plugin, wraps it in a minimal HTML shell, and calls `auditPage`; on `rehber/erasmus.md` it returned `{"hard":[],"soft":[]}` in 0.17 s. `covers`, `windowCovers` and `fold` are exported too.
5. There is no no-build zod check of the frontmatter. The schema file imports `astro:content` and cannot be loaded in plain Node; the limits in A.2.1 would have to be copied into a small validator, or `astro check`/`astro sync` used (not timed).
6. Em-dash: a plain grep for U+2014 on the draft (check-seo only sees it after a build).

### A.4 Git and deploy facts

- Branch: `seo-growth` (HEAD `5627d9d`, 33 commits reachable from HEAD). `git status --short`: only untracked `.claude/` (two agent worktrees) and `.working/` (a 6 MB backup tarball), so an engine commit must add files by path, never `git add -A`. Branches: `main`, `seo-growth`, `worktree-agent-a0662f61eb13fe449`, `worktree-agent-a1dfd22f3708c2487`; `git worktree list` shows the two agent worktrees under `.claude/worktrees/`.
- Remote: `git remote -v` prints nothing; `git config --get-regexp '^remote\.'` prints nothing. There is no `.github/` folder. `gh auth status` reports the CLI is logged in to github.com on this machine, so creating a repository is possible but has not been done. The design (section 4.3) assumed GitHub Actions cron; section 6 already lists "uzak depo bilgisi doğrulanmadı".
- `preview/deploy.sh` (read, not run; `npm run deploy:preview` = `zsh preview/deploy.sh`):
  1. line 12: runs `npm run check && test && test:scripts && build && check:seo` in the repo root (`set -e`), so a preview deploy includes the whole verify chain;
  2. lines 15-16: empties `preview/dist` and rsyncs the repo `dist/` into it, leaving out `_redirects-report.md`, `_seo-report.json`, `_gaps.json`;
  3. lines 17-25: adds the four mock directions and the mock review hub from `_bmad-output/.../ux-campusglobal-2026-11-02/mockups/site`;
  4. lines 29-30: appends `X-Robots-Tag: noindex, nofollow` for `/*` to `_headers` and refuses to continue unless `robots.txt` has `Disallow: /`;
  5. lines 33-34: fails when any text file in the tree contains U+2014;
  6. line 36: `npx --yes wrangler@4.151.1 deploy` (or `deploy --dry-run --outdir /tmp/cg-dry` when `DRY` is set).
  Target (`preview/wrangler.jsonc`): Worker `campusglobal-onizleme`, custom domain `campusglobal.kadiray.com`, assets from `./dist`, vars `LEAD_MODE: "sink"` and `DEPLOY_ENV: "preview"`, `workers_dev: false`, `preview_urls: false`. So there is exactly one preview site and no per-branch preview URL. Wrangler login on this machine was not checked.
- Production: `npm run deploy:prod` = `DEPLOY_ENV=production RUN_STRICT=1 npm run verify && wrangler deploy -c wrangler.jsonc`. There is no `wrangler.jsonc` in the repo root (`ls wrangler*` finds nothing; only `preview/wrangler.jsonc` and `worker/wrangler.dev.jsonc`), and the production build fails today on the missing `/cerez-politikasi/` page (plan-1 report line 137; not re-run here). Production publishing is therefore not possible at the moment, whatever the engine does.
- Parallel builds: `astro.config.mjs:70-73` says "Parallel builds of one tree must not share the content-layer cache: set ASTRO_CACHE_DIR to a private folder per build". An engine build while someone else builds `dist/` in the same tree collides.

What an "approval mode" could hang on (what the code already supports):

| Mechanism | What exists | Effect | Gap |
|---|---|---|---|
| `dataGaps: ["engine-draft"]` (any non-empty list) | `src/content.config.ts:58`; `src/lib/gates.ts:24-31`: built on preview with an amber banner `[veri bekleniyor: ...]` (`GapBanner.astro:16`), not built in production; `src/lib/sitemap-config.mjs:114` excludes it from the production sitemap; links to it from other pages are unwrapped (`gated-links`); related cards omitted with a warning; 80 pages carry gaps today by a regex count (61 `line-confirmation`, 14 `price-matrix`, ...) | Needs no code change. Approval = a person (or the panel) removes the line; the next build publishes. Preview already shows the page, so the owner sees it in the same place as every page | Production gate only; on the single preview site the draft is visible to anyone with the URL (preview is `noindex`). `check-placeholders` lists the gap key in `_gaps.json` |
| `noindex: true` | `src/lib/seo.ts:150-153` (robots `noindex,follow`), `sitemap-config.mjs:113`; 3 pages use it today | Page is built and reachable by URL in production but out of the sitemap | Not private; `check-links` skips orphan check only for non-indexable pages |
| Branch per draft | Git branches and worktrees exist and agents already used them (`worktree-agent-*`) | Engine commits to `engine/<slug>`; review = look at the diff or check the branch out and run `deploy:preview` | No remote, so no pull request; preview deploy builds whatever is checked out and replaces the single preview site; each fresh worktree needs `node scripts/fixtures/generate.mjs` |
| Drafts folder | Nothing in the repo. The pages loader only reads `src/content/pages` (`content.config.ts:17`); `scripts/lib/routes.mjs:54` and `kwcheck.mjs` read the same folder | A sibling folder is ignored by Astro and by every gate | Nothing validates drafts; `facts:page` and the scratch `audit-draft.mjs` take explicit paths, `kwcheck` does not |

---

## Part B. The model (Gemini API, tested live 2026-11-10)

All calls: `https://generativelanguage.googleapis.com/v1beta/...`, header `x-goog-api-key`, helper `gem.mjs` in the scratch folder (request body and trimmed response saved per call: `<label>.request.json`, `<label>.response.json`). 41 requests in total, 0 HTTP 429. No personal data in any prompt (topic text, public figures, my own test sentences).

### B.1 Models the key can call

`GET /v1beta/models?pageSize=1000` returned status 200 in 454 ms: 62 models, 48 with `generateContent` (the other 14 are embedding, live-audio, music and AQA models). Selected rows (token limits are the API's `inputTokenLimit` / `outputTokenLimit`; the full list is in the scratch file `models-full.json`):

| model id | version field | input tokens | output tokens | thinking | tested with this key |
|---|---|---|---|---|---|
| `gemini-pro-latest` | Gemini Pro Latest | 1,048,576 | 65,536 | yes | 200, resolves to gemini-3.1-pro-preview |
| `gemini-flash-latest` | Gemini Flash Latest | 1,048,576 | 65,536 | yes | 200, resolves to gemini-3.8-flash |
| `gemini-flash-lite-latest` | Gemini Flash-Lite Latest | 1,048,576 | 65,536 | yes | not called |
| `gemini-3.1-pro-preview` | 3.1-pro-preview-01-2026 | 1,048,576 | 65,536 | yes | 200 |
| `gemini-3.1-pro-preview-customtools` | 3.1-pro-preview-01-2026 | 1,048,576 | 65,536 | yes | not called |
| `gemini-4-carbon` | 3.0 | 1,048,576 | 32,768 | yes | 200 |
| `gemini-4-argon` | 3.0 | 1,048,576 | 32,768 | yes | 200 |
| `gemini-3.8-flash` | 3.0 | 1,048,576 | 65,536 | yes | 200 |
| `gemini-3.7-flash` | 3.7-flash-08-2026 | 1,048,576 | 65,536 | yes | 200, but modelVersion in the response says gemini-3.8-flash |
| `gemini-3.6-flash` | 3.6-flash-07-2026 | 1,048,576 | 65,536 | yes | not called |
| `gemini-3.5-flash` | 3.5-flash-05-2026 | 1,048,576 | 65,536 | yes | not called |
| `gemini-3.5-flash-lite` | 3.5-flash-lite-07-2026 | 1,048,576 | 65,536 | yes | not called |
| `gemini-3.1-flash-lite` | 3.1-flash-lite-05-2026 | 1,048,576 | 65,536 | yes | not called |
| `gemini-3-flash-preview` | 3-flash-preview-12-2025 | 1,048,576 | 65,536 | yes | not called |
| `gemini-2.5-pro` | 2.5 | 1,048,576 | 65,536 | yes | 404 "no longer available to new users" |
| `gemini-2.5-flash` | 001 | 1,048,576 | 65,536 | yes | 404 "no longer available to new users" |
| `gemini-2.5-flash-lite` | 001 | 1,048,576 | 65,536 | yes | not called |
| `gemma-4-31b-it` | 001 | 262,144 | 32,768 | yes | not called |

Aliases (observed with a tiny "Reply with the single word: ok" call):
- `gemini-pro-latest` answered with `modelVersion: "gemini-3.1-pro-preview"`; `gemini-flash-latest` answered with `modelVersion: "gemini-3.8-flash"`; `gemini-flash-lite-latest` exists (not called).
- `gemini-3.7-flash` (a listed model with its own version string `3.7-flash-08-2026`) answered with `modelVersion: "gemini-3.8-flash"`: a model id can be served by a different model than its name says. The engine should log the `modelVersion` of every response.
- "Listed" is not "callable": `gemini-2.5-pro` and `gemini-2.5-flash` returned 404 `This model models/gemini-2.5-pro is no longer available to new users. Please update your code to use models/gemini-3.1-pro-preview ...`. The 404 text also recommends "the Interactions API"; I did not test that API (the design needs only `generateContent`).
- Google's pricing page describes the two Gemini 4 models as: Carbon "our most capable reasoning model", Argon "our efficient Gemini 4 frontier reasoning model ... faster responses and lower token spend per turn compared to Gemini 4 Carbon". Both answered 200. `gemini-4-carbon` and `gemini-4-argon` have `outputTokenLimit` 32,768 and no `createCachedContent` method.

### B.2 Capabilities, each proven by one call

All of these used `gemini-3.8-flash` unless stated. Saved requests and responses carry the label in brackets.

1. JSON-only output with a response schema (`cap-json-responseSchema`, `cap-json-responseJsonSchema`): both `generationConfig.responseMimeType: "application/json"` with `responseSchema` (OpenAPI-subset, upper-case types `OBJECT`, `STRING`) and with `responseJsonSchema` (plain JSON Schema with `additionalProperties:false`, `maxItems`) returned status 200, `finishReason: STOP`, valid JSON that matched the schema, for example `{"topic":"Almanya'da bloke hesap ve öğrenci vizesi mali kanıtı","audience":"...","hasNumbers":false,"keywords":["bloke hesap","öğrenci vizesi","Almanya"]}`; 73 prompt tokens, 62 to 89 output tokens, 2.7 to 3.1 s. The verifier calls in B.4 used `responseSchema` with an `enum` for the verdict and it held on all 6 calls.
2. Google Search grounding (`cap-search-grounding`): request `"tools": [{"google_search": {}}]`; status 200, 5.25 s, 42 prompt tokens, 111 output tokens; the answer said the 2026 German hourly minimum wage is 13,90 euro gross, which equals the repo fact `almanya-asgari-ucret.hourly-2026` (its BMAS quote: "Seit 1. Januar 2026 gilt ein Mindestlohn von 13,90 Euro."). Source URLs: yes. Response shape (trimmed):

```json
"candidates": [ { "content": {...}, "finishReason": "STOP", "groundingMetadata": {
  "webSearchQueries": ["Mindestlohn 2025 2026 Deutschland gesetzlich bmas", "Mindestlohn Deutschland 2026 Euro Bundesregierung bmas"],
  "groundingChunks": [ { "web": { "uri": "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQ...", "title": "bmas.de" } }, { "web": { "uri": "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQ...", "title": "bmas.de" } } ],
  "groundingSupports": [ { "segment": { "startIndex": 107, "endIndex": 316, "text": "Asgari Ücret Uyum Yönetmeliği ... 13,90 euro" }, "groundingChunkIndices": [0, 1] } ],
  "searchEntryPoint": { "renderedContent": "<html snippet>" } } } ]
```

   The `uri` values are Google redirect URLs and `title` is only the domain. Following the first redirect with curl (no key involved) returned `HTTP/2 302` with `location: https://www.bmas.de/DE/Service/Presse/Pressemitteilungen/2025/mindestlohn-steigt-zum-ersten-januar-2026.html`, so the engine must resolve each redirect itself (and soon, since redirect links may expire: I only tested within two minutes). `groundingSupports` maps answer text spans to chunk indexes, which can be used to attribute each sentence.
3. URL context / fetch-URL tool (`cap-urlcontext-govuk`, `cap-urlcontext-daad`): request `"tools": [{"url_context": {}}]` with the URL written in the prompt. gov.uk call: status 200, 4.9 s, answer "Nisan 2026 itibarıyla 12,71 £ ... (Nisan 2027 için ... 13,21 £)", `urlContextMetadata.urlMetadata[{retrievedUrl, urlRetrievalStatus: "URL_RETRIEVAL_STATUS_SUCCESS"}]`, `usageMetadata.toolUsePromptTokenCount: 2936` (the fetched page is billed as input tokens). DAAD call (the page that returned HTTP 403 to curl in plan 2): status 200, `URL_RETRIEVAL_STATUS_SUCCESS`, 2,405 tool-use tokens, and the model quoted the sentence exactly as the repo fact `almanya-finansman-kaniti.monthly-student-daad` has it: "Currently (as of 1 January 2025), you must prove that you have 992 euros per month at your disposal." Combined `url_context` + `google_search` in one request (BMAS page; `cap-urlcontext-plus-search`) also worked: status 200, 5.3 s, 8,598 tool-use tokens, quoted "Seit 1. Januar 2026 gilt ein Mindestlohn von 13,90 Euro." Not tested: how many URLs per request, PDFs, pages behind a login, retrieval failure statuses.
4. Search grounding together with JSON mode (`cap-search-plus-json`): `tools: [google_search]` plus `responseMimeType: "application/json"` returned 200 in 31.2 s with a correct value (13.90) but no `groundingMetadata` and no tool-use tokens in `usageMetadata`. I did not see an error, but the answer carries no grounding evidence; treat it as ungrounded. Use two calls: a grounded text call, then a structured call.
5. System instruction (`cap-system-instruction`): `"systemInstruction": {"parts":[{"text":"Her zaman Türkçe yanıt ver, tek cümleyle, \"sen\" diye hitap et. ..."}]}` with an English question returned one Turkish sentence with "sen" forms. All bake-off calls also used it.
6. Thinking / reasoning settings (`think-*`, same prompt each time):

| Model | Setting | Result |
|---|---|---|
| gemini-3.8-flash | none | 200, 383 thinking tokens, 6.3 s |
| gemini-3.8-flash | `thinkingLevel: "minimal"` | 400 `Thinking level MINIMAL is not supported for this model` |
| gemini-3.8-flash | `thinkingLevel: "high"`, `includeThoughts: true` | 200, 407 thinking tokens, a part with `thought: true` holding the thought summary |
| gemini-3.8-flash | `thinkingBudget: 0` | 200, no thinking tokens, 3.4 s |
| gemini-3.1-pro-preview | `thinkingLevel: "low"` | 200, 453 thinking tokens |
| gemini-3.1-pro-preview | `thinkingBudget: 0` | 400 `Budget 0 is invalid. This model only works in thinking mode.` |

   With no setting, the 280-word bake-off texts used 3,575 to 5,760 thinking tokens (B.3 table); `maxOutputTokens` includes them. Parts carry `thoughtSignature`.
7. Usage metadata fields seen: `promptTokenCount`, `candidatesTokenCount`, `thoughtsTokenCount` (absent when 0), `totalTokenCount` (= prompt + candidates + thoughts + tool use), `promptTokensDetails[{modality, tokenCount}]`, `toolUsePromptTokenCount` and `toolUsePromptTokensDetails` (with url_context), `candidatesTokensDetails` (Gemini 4 models), `serviceTier: "standard"`. `POST .../models/gemini-3.8-flash:countTokens` answered `{"totalTokens":19,...}` for a one-sentence Turkish prompt.

### B.3 Turkish writing bake-off

Brief (one real brief, run as two variants). System instruction (identical for all runs): Turkish editor for a study-abroad advice site; plain Turkish, short sentences, address the reader with "sen", no marketing language, never U+2014 (use comma, colon, parentheses or a short hyphen), do not write figures, dates, rates, fees or law article numbers that were not given, do not present unsure things as fact (send the reader to the official source), no guarantee/admission/visa/job promises, no headings, bullets or bold. User brief, variant A: topic "Almanya'da öğrenci olarak çalışma izni", reader "yurt dışında okumak isteyen öğrenci adayları ve aileleri", address "sen", 250 to 300 words, 3 or 4 paragraphs, first paragraph answers the question, "Sana hiç kaynak verilmedi: metinde hiçbir rakam, tarih ya da madde numarası geçmesin." Variant B is identical but gives two source notes and allows only their numbers: (1) DAAD: 140 full days or 280 half days a year, a working day up to 4 hours counts as a half day; (2) BMAS: from 1 January 2026 the statutory minimum wage is 13,90 euro gross per hour. (Both notes are facts already in the repo: `pillars/almanya-ogrenciyken-calismak.md:72` and fact `almanya-asgari-ucret.hourly-2026`.) Default sampling settings, default thinking, `maxOutputTokens: 6000` (one rerun with 20000).

Candidates: the strongest pro (`gemini-3.1-pro-preview`), the newest flash (`gemini-3.8-flash`), plus `gemini-4-argon` (I queued it before reading Google's pricing page) and `gemini-4-carbon` (Google's "most capable"). That is four, one more than asked; the recommendation rests on the first, second and fourth.

Machine measurements (script `bakeoff.mjs`; words = letter/digit runs):

| Run | Model | Words (250-300?) | Paragraphs | U+2014 | Digits in text | Output + thinking tokens | Time | finishReason |
|---|---|---|---|---|---|---|---|---|
| A | gemini-3.1-pro-preview | 287 yes | 4 | 0 | none | 576 + 3,575 | 29.4 s | STOP |
| A | gemini-3.8-flash | 259 yes | 4 | 0 | none | 541 + 5,204 | 48.9 s | STOP |
| A | gemini-4-argon | 230 no | 3 | 0 | none | 438 + 0 reported | 31.5 s | STOP |
| A | gemini-4-carbon | 276 yes | 4 | 0 | none | 524 + 4,342 | 41.3 s | STOP |
| B | gemini-3.1-pro-preview | 258 yes | 4 | 0 | only 140, 280, 4, 1 Ocak 2026, 13,90 | 516 + 3,638 | 30.8 s | STOP |
| B | gemini-3.8-flash (first run) | 122 no | 2 | 0 | same | 236 + 5,760 | 44.9 s | MAX_TOKENS (cut off) |
| B | gemini-3.8-flash (rerun, 20000) | 265 yes | 4 | 0 | same | 519 + 5,027 | 41.2 s | STOP |
| B | gemini-4-argon | 248 no (2 short) | 3 | 0 | same | 484 + 0 reported | 13.6 s | STOP |
| B | gemini-4-carbon | 271 yes | 4 | 0 | same | 559 + 5,389 | 51.2 s | STOP |

No output contained a heading, bullet or bold, none used "siz", none used a typographic apostrophe, none named Campus Global or linked anything.

Full outputs follow, unedited.

#### Variant A (no sources, no figures allowed)

**gemini-3.1-pro-preview (287 words)**

```text
Almanya'da üniversite eğitimi alırken yasal olarak çalışma hakkın bulunuyor. Öğrenci vizesi ile ülkeye gittiğinde sana belirli şartlara bağlı çalışma izni verilir. Bu izin sayesinde eğitimine devam ederken aynı zamanda para kazanabilirsin. Çalışma hakkı tam gün veya yarım gün olarak kullanılabiliyor. Ancak bu hakkın sınırları ve kuralları yasalarla kesin olarak belirleniyor. Amacının çalışmak değil eğitim almak olduğunu unutmaman gerekiyor. Yabancılar dairesi kayıtlı olduğun eğitim programına göre çalışma sınırlarını belirliyor.

Öğrencilerin çalışma süreleri yıl içinde belirlenmiş kotalar üzerinden hesaplanıyor. Bu kotaları ders dönemlerinde daha dikkatli kullanman gerekiyor. Tatil dönemlerinde ise daha yoğun çalışma fırsatı bulabilirsin. Eğer üniversitede asistanlık gibi akademik işlerde çalışmak istersen kurallar biraz daha esnek olabiliyor. Serbest meslek yapmak veya kendi işini kurmak ise öğrenci vizesi kapsamında tamamen yasaklanıyor. Staj yapmak istediğinde bu stajın zorunlu mu yoksa gönüllü mü olduğuna göre çalışma hakkın etkilenebiliyor. Tüm bu detaylar vize türüne göre değiştiği için en doğru bilgiyi Almanya'nın resmî göçmenlik makamlarından teyit etmelisin.

Almanya'ya vardığında ikamet iznini alırken yetkililer çalışma hakkının detaylarını oturum belgene işliyor. İşverenler bu belgeyi görmeden seni yasal olarak işe alamazlar. İş bulma süreci tamamen senin kişisel çabana, dil seviyene ve becerilerine bağlıdır. Sana kimse iş bulma garantisi sunamaz. Almanca bilmen günlük hayatta ve iş görüşmelerinde sana büyük kolaylık sağlar. Çalışırken kazandığın gelir yaşam masraflarını karşılamana yardımcı olabilir. Maaşından yapılacak vergi ve sigorta kesintileri aylık kazancına göre şekillenir. Eğitim planını aksatmadan çalışmak istiyorsan zaman yönetimini çok iyi yapmalısın.

Öğrenciyken çalışmaya başlamadan önce her zaman üniversitenin uluslararası ofisine danışabilirsin. Göçmenlik ve çalışma kuralları zaman içinde güncellenebilir veya yaşadığın eyaletlere göre farklılıklar gösterebilir. Bu yüzden güncel ve kesin şartları Almanya'nın resmî kurumlarından öğrenmen en güvenli yoldur. İlgili bakanlıkların resmi web siteleri sana gerekli tüm güncel yönergeleri sunacaktır. Lütfen hiçbir duyuma doğrudan inanma ve tüm kuralları resmî kaynaklardan doğrula.
```

**gemini-3.8-flash (259 words)**

```text
Almanya'da yükseköğrenim görürken yasal olarak çalışma hakkın bulunur. Öğrenci vizen ve oturum iznin, belirli kurallar çerçevesinde çalışmana imkan tanır. Bu yasal düzenleme, eğitimini aksatmadan yaşam giderlerine katkı sağlaman için hazırlanmıştır. Üniversiteye kayıtlıysan, ayrıca çalışma izni başvurusu yapmana gerek kalmaz. Vize şartların doğrudan bu hakkı kapsar. Ancak temel amacının her zaman derslerini başarıyla tamamlamak olduğunu unutmaman gerekir. Bu imkan, tam zamanlı kariyer yerine öğrenci bütçesini destekleme amacı taşır.

Çalışma hakkın yıl boyunca tam günler veya yarım günler üzerinden sınırlandırılmıştır. Ders dönemlerinde haftalık çalışma saatlerini dengede tutman beklenir. Tatil dönemlerinde ise çalışma zamanı konusunda daha esnek imkanlar tanınır. Üniversite bünyesinde kütüphane veya fakülte asistanı olarak görev alırsan, genel kısıtlamaların dışında tutulabilirsin. Ancak serbest meslek icra etmek, fatura kesmek ya da bağımsız girişim yönetmek öğrenci vizesiyle genellikle mümkün değildir. Bu sebeple sadece sözleşmeli personel statüsünde iş arayışına girmelisin.

İşe kabul edildiğinde vergi dairesi kaydı ve sosyal güvenlik adımlarını tamamlaman gerekir. Elde ettiğin kazanç seviyesine bağlı olarak emeklilik veya sağlık sigortası kesintileri uygulanabilir. Belirlenen sınırların ötesinde mesai yapman durumunda oturum hakkın tehlikeye girebilir. Bu nedenle imzaladığın sözleşmedeki mesai sürelerine dikkat etmelisin. İşverenine öğrenci olduğunu bildirmeli ve çalışma saatlerini ders programına göre ayarlamalısın. Aksi takdirde hem akademik başarın hem de yasal durumun olumsuz etkilenebilir.

İlgili mevzuat ve uygulama detayları dönemsel olarak güncellenebilir. Bulunduğun eyaletin yabancılar dairesi, resmî iş ajansı ve üniversitelerin uluslararası ofisleri en güvenilir başvuru noktalarıdır. İşe başlamadan önce güncel koşulları bu resmî kaynaklardan bizzat teyit etmen gerekir. Ailenle birlikte mali planlama yaparken çalışma gelirini temel bütçe olarak görmemelisin. Bu geliri yalnızca ek destek olarak değerlendirmeli, asıl odağını her zaman üniversite eğitiminde tutmalısın.
```

**gemini-4-carbon (276 words)**

```text
Almanya'da üniversite eğitimi alırken yasal olarak çalışma hakkın var. Avrupa Ekonomik Alanı dışından gelen öğrenciler, öğrenci vizesi ve oturum izni kapsamında belirli sınırlar dahilinde çalışabilir. Bu izin genellikle doğrudan oturum kartına işlenir. Böylece ek başvuruya gerek kalmadan yürürlüğe girer. Ancak sahip olduğun çalışma hakkının kapsamı, kayıtlı olduğun eğitim programının türüne göre değişir. Lisans veya yüksek lisans öğrencileri ile dil kursu öğrencileri aynı kurallara tabi değildir.

Tam zamanlı diploma programlarına kayıtlıysan yarı zamanlı işlerde yer alabilirsin. Bunun için devletin belirlediği yıllık gün sınırları içinde kalman gerekir. Dönem içinde ders programına göre daha az çalışabilirsin. Tatil dönemlerinde ise tam zamanlı çalışmayı seçebilirsin. Üniversite bünyesindeki öğrenci asistanlığı görevleri genellikle bu yasal gün sınırının dışında tutulur. Yine de bu tür akademik işlere başlamadan önce yabancılar dairesine bilgi vermen gerekir. Öğrenci statüsündeyken serbest meslek faaliyetlerinde bulunman, yani kendi hesabına fatura keserek çalışman ise kural olarak yasaktır.

Almanya'ya yalnızca dil kursu veya üniversiteye hazırlık eğitimi için gidiyorsan kurallar çok daha sıkıdır. Hazırlık ve dil okulu öğrencilerinin çalışma izni çoğu zaman sadece tatil dönemleriyle sınırlandırılır. Bazı durumlarda bu hak tamamen özel onaya bağlanır. Bu aşamada çalışmak istersen yerel yabancılar dairesinden ve federal iş ajansından önceden izin alman şarttır. İzinsiz çalışmak veya belirlenen yasal süreyi aşmak oturum izninin iptal edilmesine yol açabilir.

Çalışmaya başladığında elde edeceğin gelir, vergi ve sosyal güvenlik kesintileri açısından önem taşır. Devletin belirlediği kazanç sınırını geçmezsen bazı kesintilerden muaf olursun. Bu sınırı aşarsan maaşından düzenli kesinti yapılır. Göçmenlik yasaları ve izin kapsamları zaman içinde güncellenebilir. Bu nedenle gitmeden önce güncel çalışma süresi sınırlarını ve gelir kurallarını Almanya dış temsilciliklerinin resmî internet sitelerinden mutlaka teyit etmelisin. Ayrıca orada hemen iş bulacağını varsaymamalı, eğitim ve yaşam bütçeni ailenle birlikte buna göre planlamalısın.
```

**gemini-4-argon (230 words, extra candidate)**

```text
Almanya'da üniversite okurken yasal olarak çalışma hakkın var. Türkiye'den giden bir öğrenci olarak ulusal vizen ve oturum iznin üzerinden bu hakkı elde edersin. Öğrenci vizen onaylandığında, pasaportuna basılan etikette ya da sana verilen ek belgede çalışma izninin kapsamı açıkça yazar. Bu izin sayesinde eğitimin devam ederken hem harçlığını çıkarabilir hem de mesleki deneyim kazanabilirsin. Ancak temel amacın eğitim olduğu için bu çalışma hakkı belirli sürelerle sınırlandırılmıştır.

Yasal düzenlemeler, öğrencilerin tam gün ve yarım gün bazında çalışabileceği süreyi yıllık bir kota ile belirler. Dönem içinde derslerin varken daha az, tatil dönemlerinde ise daha fazla çalışabilirsin. Üniversitelerde araştırma görevlisi ya da öğrenci asistanı olarak yapılan işler genellikle bu yasal sınırın dışında tutulur. Serbest meslek yapmak veya kendi işini kurmak ise standart öğrenci iznine dahil değildir. Böyle bir planın varsa yabancılar dairesinden özel izin alman gerekir. Ayrıca dil kursu veya üniversite hazırlık aşamasındaysan, çalışma hakkın lisans öğrencilerine göre daha kısıtlı olabilir.

Almanya'da çalışmaya başlamadan önce vergi kimlik numarası ve sosyal güvenlik kaydı gibi bürokratik işlemleri tamamlamalısın. Kazancın devletin belirlediği yasal sınırı aşarsa vergi ve sigorta primleri ödemen gerekir. Çalışma saatlerini ve gelir sınırlarını aşmak, oturum iznini tehlikeye atabilir. Kurallar ve yasal sınırlar zamanla güncellenebilir. Bu nedenle gitmeden önce Almanya'nın Türkiye'deki dış temsilciliklerinden, Alman Akademik Değişim Servisi (DAAD) sayfasından veya gideceğin şehirdeki yabancılar dairesinden güncel kuralları mutlaka teyit etmelisin. İş bulma süreci ise tamamen senin dil becerine, niteliklerine ve başvurduğun bölgedeki iş olanaklarına bağlıdır.
```

#### Variant B (two source notes)

**gemini-3.1-pro-preview (258 words)**

```text
Almanya'da yabancı bir öğrenci olarak eğitim alırken yasal çalışma iznin bulunuyor. Öğrenci oturum iznine sahipsen belirli sınırlar içinde çalışarak bütçene katkı sağlayabilirsin. Çalışma sürelerin eğitimini aksatmamak amacıyla devlet tarafından detaylıca düzenleniyor. Öğrenci oturum izni olan yabancı öğrenciler yılda 140 tam gün ya da 280 yarım gün çalışma hakkına sahip oluyor. Günde 4 saate kadar süren bir mesai yarım çalışma günü olarak kabul ediliyor. Bu sayede ders programına en uygun çalışma düzenini kendin seçebilirsin.

Almanya'da öğrenci olarak çalışırken kazancın yasal güvence altında tutuluyor. Ülkede çalışan herkes için belirlenen taban ücret kuralları öğrenciler için de geçerli sayılıyor. 1 Ocak 2026 tarihinden beri yasal asgari ücret saat başına brüt 13,90 euro olarak uygulanıyor. Kazancın çalıştığın işin niteliğine göre değişiklik gösterebiliyor. Ancak hiçbir işveren sana yasal asgari ücretin altında bir ödeme yapamıyor. İşe girmeden önce güncel çalışma şartlarını resmî kurumlardan her zaman teyit etmelisin.

Öğrenciler genellikle restoranlarda, etkinliklerde veya üniversite kampüslerinde asistan olarak çalışmayı tercih ediyor. Ancak ülkede hemen iş bulabileceğinin veya mezuniyet sonrası istihdam edilebileceğinin bir garantisi bulunmuyor. İş bulma sürecin dil seviyene ve bulunduğun şehrin şartlarına bağlı olarak değişiyor. Almanca bilmen sana iş arama sürecinde büyük kolaylık sağlıyor. Bu yüzden iş ararken kendi çabanı ortaya koyman ve beklentilerini gerçekçi tutman gerekiyor.

Öğrenciyken elde ettiğin gelirden vergi kesilip kesilmeyeceği yıllık toplam kazancına göre değişiyor. Kurallar hakkında emin olmadığın detayları her zaman Alman devletinin resmi kayıtlarından doğrulaman gerekiyor. Ayrıca başvuruların sonucunda üniversiteden kesin kabul, vize veya oturum izni alacağının bir vaadi verilemiyor. Karar yetkisi tamamen ilgili resmi makamların inisiyatifinde kalıyor. Almanya'ya gitmeden önce bütün kuralları konsoloslukların ve resmi idarelerin kaynaklarından doğrudan okumalısın.
```

**gemini-3.8-flash, rerun with `maxOutputTokens: 20000` (265 words)**

```text
Almanya'da üniversite eğitimi alırken yasal olarak çalışma hakkın bulunur. DAAD verilerine göre öğrenci oturum iznine sahip yabancı öğrenciler, yılda 140 tam gün ya da 280 yarım gün çalışabilir. Resmi kurala göre 4 saate kadar süren bir çalışma günü yarım gün sayılır. Bu süreleri aşmadığın sürece eğitimini sürdürürken aynı zamanda bütçene destek sağlayabilirsin. Hem lisans hem de yüksek lisans sürecinde bu yasal hak geçerlidir. Bu hak, öğrencilere eğitim döneminde maddi güvence ve iş tecrübesi sağlar.

Almanya'da bir işte çalıştığın zaman alacağın taban ücret kanunlarla belirlenir. BMAS verilerine göre 1 Ocak 2026 tarihinden beri yasal asgari ücret saat başına brüt 13,90 euro olarak uygulanmaktadır. Hangi sektörde yer alırsan al, işverenlerin sana bu belirlenen asgari sınırın altında bir ücret vermesi mümkün değildir. Saatlik kazancın üzerinden eline geçecek net tutar ise yaptığın işin türüne ve çalışma sürene göre farklılık gösterebilir.

Yıl boyunca çalışabileceğin günleri planlarken dikkatli olman gerekir. İzin verilen 140 tam gün ya da 280 yarım gün sınırını aşmamalısın. Bu sınırı aşman halinde oturum izninle ilgili yasal sorunlarla karşılaşabilirsin. Çalıştığın günleri ve saatleri bir kenara not ederek kendi takibini kendin yapmalısın. Öğrencilik statünün korunması için ders devamlılığı her zaman ilk sırada gelmelidir. Ayrıca derslerini ve sınav dönemlerini aksatmamak için çalışma planını akademik takvimine göre düzenlemen önemlidir.

Öğrenci işlerinde sigorta kesintileri ya da vergi durumları kişiden kişiye değişebilir. İşe kabul edilme, vize alma ya da iş bulma süreçlerinde hiçbir durumun kesin garantisi olmadığını bilmelisin. Her adımı kendi çabanla yönetmen ve kurallara uyman gerekir. Bu nedenle sözleşme imzalamadan önce güncel mevzuatı yerel yabancılar dairesinden veya üniversitelerin uluslararası öğrenci danışma ofislerinden doğrudan teyit etmelisin. Böylece eğitim hayatını yasal güvence altında sürdürebilirsin.
```

**gemini-3.8-flash, first run, cut off by `MAX_TOKENS` (122 words; shown because it is the failure the engine must expect)**

```text
Almanya'da öğrenci olarak yasal şekilde çalışabilirsin. Almanya'da bir yükseköğrenim kurumuna kayıtlıysan ve öğrenci oturum iznin varsa çalışma hakkın bulunur. DAAD verilerine göre öğrenci oturum izni olan yabancı öğrenciler yılda 140 tam gün ya da 280 yarım gün çalışabilir. Bu yasal kural kapsamında 4 saate kadar süren bir çalışma günü yarım gün sayılır. Belirlenen gün sınırını aşmadan çalışmak yasal oturum statünü koruman açısından temel bir şarttır.

Çalıştığın işlerde elde edeceğin gelir yasal güvence altındadır. BMAS verilerine göre 1 Ocak 2026'dan beri yasal asgari ücret saat başına brüt 13,90 euro olarak uygulanır. Çalıştığın sektör veya iş türü ne olursa olsun işverenin sana bu tutarın altında bir saatlik ücret ödeyemez. Üniversite içinde ya da dışındaki işlerde çalışırken kazancını bu brüt rakam üzerinden planlayabilirsin. Elde ede
```

**gemini-4-carbon (271 words)**

```text
Almanya'da üniversite okurken yasal olarak çalışabilirsin. Öğrenci oturum iznin varsa belirli kurallar çerçevesinde iş hayatına katılma hakkın bulunuyor. Alman Akademik Değişim Servisi verilerine göre, öğrenci oturum izni olan yabancı öğrenciler yılda 140 tam gün ya da 280 yarım gün çalışabilir. Eğer mesain 4 saate kadar sürüyorsa, bu çalışma günü yarım gün sayılır. Bu süreyi aşmadan hem derslerine odaklanabilir hem de mesleki deneyim kazanabilirsin. Yasal sınırları aşmak oturum iznini riske atabileceği için çalıştığın günleri düzenli olarak takip etmelisin.

Çalışırken alacağın en düşük ücret devlet tarafından güvence altına alınmıştır. Federal Çalışma ve Sosyal İşler Bakanlığı verilerine göre, 1 Ocak 2026'dan beri ülkedeki yasal asgari ücret saat başına brüt 13,90 euro düzeyindedir. Kazandığın bu para, aylık cep harçlığını çıkarmana yardımcı olur. Yine de açıklanan bu tutarın brüt olduğunu unutmamalısın. Toplam gelir düzeyine bağlı olarak maaşından vergi veya sigorta kesintisi yapılabilir. Güncel vergi muafiyeti kurallarını öğrenmek için Almanya'daki resmî vergi kurumlarının kaynaklarını incelemelisin.

Üniversite öncesi dil kurslarında veya hazırlık sınıflarında okuyan adaylar için çalışma kuralları farklılık gösterebilir. Benzer şekilde, kendi üniversitende öğrenci asistanı olarak görev alırsan gün sınırı hesaplamaları değişebilir. Hangi kurallara tabi olduğunu net olarak görmek için pasaportuna işlenen oturum izni belgesini kontrol etmen gerekir. İzin kapsamıyla ilgili aklına takılan özel durumları doğrudan bulunduğun şehirdeki yabancılar dairesine danışarak teyit etmelisin.

Almanya'da yasal çalışma hakkının bulunması, gittiğin an iş bulacağın anlamına gelmez. İşe kabul edilme sürecin Almanca seviyene, yaşadığın şehrin olanaklarına ve kişisel yetkinliklerine göre şekillenir. Ailenle birlikte eğitim bütçesi planlarken yalnızca çalışarak elde edeceğin kazanca güvenmemelisin. Vize aşamasında yaşam masraflarını karşılayabileceğini baştan kanıtlaman beklenir. Vize ve maddi yeterlilik şartlarıyla ilgili güncel bilgileri Almanya'nın Türkiye'deki dış temsilciliklerinin resmî internet sitelerinden kontrol etmen en doğru adımdır.
```

**gemini-4-argon (248 words, extra candidate)**

```text
Almanya'da üniversite eğitimi alırken çalışma hakkın bulunuyor. Alman Akademik Değişim Servisi (DAAD) verilerine göre, öğrenci oturum iznin varsa yılda 140 tam gün ya da 280 yarım gün çalışabilirsin. Yasal düzenlemelere göre 4 saate kadar süren bir çalışma günü yarım gün olarak kabul edilir. Bu süreyi aşmamak kaydıyla hem dönem içinde hem de tatil zamanlarında kendi çalışma planını oluşturabilirsin. Çalışma günlerini doğru takip etmen, oturum izni kurallarını ihlal etmemen açısından büyük önem taşır.

Çalışırken elde edeceğin gelir, günlük yaşam masraflarına doğrudan katkı sağlar. Almanya Federal Çalışma ve Sosyal İşler Bakanlığı (BMAS) bilgilerine göre, 1 Ocak 2026'dan beri ülkedeki yasal asgari ücret saat başına brüt 13,90 euro olarak uygulanıyor. Yarı zamanlı öğrenci işlerinde çalıştığında en az bu tutar üzerinden ödeme alırsın. Ancak bu rakamın brüt olduğunu unutmamalısın. Vergi ve sosyal güvenlik kesintileri senin çalışma şekline göre değişiklik gösterebilir. Kesintiler ve net maaş hesaplamaları hakkında en doğru bilgiyi almak için Almanya'daki resmî kurumların internet sitelerini incelemen gerekir. 

Almanya'da öğrenci olarak çalışmak sana tecrübe kazandırsa da asıl amacının eğitim olduğunu unutmamalısın. Çalışma saatlerini ders programına göre ayarlaman, okul başarını koruman için önemlidir. Ayrıca kampüs içindeki akademik yardımcı pozisyonları veya zorunlu stajlar için gün sınırı kuralları farklı işleyebilir. Yabancılar dairesi, çalışma kurallarına uyup uymadığını düzenli olarak kontrol eder. Bu nedenle bir işe başlamadan önce kendi oturum izni belgendeki özel şartları okumanı öneririz. Güncel yasal durum ve olası istisnalar hakkında kesin bilgi edinmek için DAAD veya gideceğin şehrin yabancılar dairesi gibi resmî kaynakları mutlaka kontrol etmelisin. Böylece eğitim sürecini yasal bir sorun yaşamadan tamamlayabilirsin.
```

#### My scoring

Method: I read every text. Grammar and naturalness are my own reading as a careful reader, not a native-speaker editor's verdict (1 = poor, 5 = publishable without edits). "Stated as fact without a source" lists claims the brief did not supply; I checked each against the repo's own sourced pages (`pillars/almanya-ogrenciyken-calismak.md`, `pillars/almanya-asgari-ucret.md`), which are the only ground truth I could point to; a claim not found there is marked "unverified", not "wrong".

| Run | Turkish quality | Constraints | Unsourced claims stated as fact |
|---|---|---|---|
| A pro | 4. Plain, natural, short sentences. Odd: "Lütfen hiçbir duyuma doğrudan inanma" | All met: 287 words, "sen", no digits, no U+2014 | (1) "Serbest meslek yapmak veya kendi işini kurmak ise öğrenci vizesi kapsamında tamamen yasaklanıyor": the repo page says freelance work needs the foreigners office's approval (line 83), so "tamamen yasaklanıyor" overstates it. (2) "Tatil dönemlerinde ise daha yoğun çalışma fırsatı bulabilirsin": unverified. (3) "İşverenler bu belgeyi görmeden seni yasal olarak işe alamazlar": unverified. Two hedged sentences are fine ("kurallar biraz daha esnek olabiliyor") |
| A flash | 3. Grammatical but stiff and bureaucratic ("Üniversite bünyesinde", "serbest meslek icra etmek", "sözleşmeli personel statüsünde", "imkan"); longer sentences | All met: 259 words, no digits | (1) "Üniversiteye kayıtlıysan, ayrıca çalışma izni başvurusu yapmana gerek kalmaz" and "Vize şartların doğrudan bu hakkı kapsar": the repo page tells the reader to ask the foreigners office whether a separate application is needed (line 83), so this is certainty the sources do not give. (2) "Bu sebeple sadece sözleşmeli personel statüsünde iş arayışına girmelisin": advice without source |
| A carbon | 4. Smooth, clear structure | All met: 276 words | (1) "Hazırlık ve dil okulu öğrencilerinin çalışma izni çoğu zaman sadece tatil dönemleriyle sınırlandırılır ... federal iş ajansından önceden izin alman şarttır": the repo page (line 54 and the §16f section) says the language-course permit allows work up to 20 hours a week, so this contradicts the repo's sourced page. (2) "Öğrenci asistanlığı ... yabancılar dairesine bilgi vermen gerekir": consistent with the repo page. (3) "Bu izin genellikle doğrudan oturum kartına işlenir. Böylece ek başvuruya gerek kalmadan yürürlüğe girer": unverified |
| A argon | 4. Natural, slightly long sentences (13.5 words average) | Length missed: 230 words | (1) "pasaportuna basılan etikette ya da sana verilen ek belgede çalışma izninin kapsamı açıkça yazar": a specific mechanism, unverified. (2) "Türkiye'den giden bir öğrenci olarak": an assumption about the reader |
| B pro | 4 | All met: 258 words; only the two given figures and dates; attributions are generic | "Ancak hiçbir işveren sana yasal asgari ücretin altında bir ödeme yapamıyor" and "kazancın yasal güvence altında": the repo page (`almanya-asgari-ucret.md:71-82`) lists exceptions (mandatory university internships, short voluntary internships, minors without completed training), so the absolute is wrong. Also "Öğrenciler genellikle restoranlarda, etkinliklerde veya üniversite kampüslerinde asistan olarak çalışmayı tercih ediyor": invented generalisation |
| B flash (rerun) | 3. Clear, still bureaucratic ("Resmi kurala göre", "Hangi sektörde yer alırsan al") | All met: 265 words, only given figures; names DAAD and BMAS as the source of each figure | "Hangi sektörde yer alırsan al, işverenlerin sana bu belirlenen asgari sınırın altında bir ücret vermesi mümkün değildir": the same absolute (see above). "Hem lisans hem de yüksek lisans sürecinde bu yasal hak geçerlidir": consistent with the repo page (line 83) |
| B carbon | 4 | All met: 271 words, only given figures; names the agencies | "Çalışırken alacağın en düşük ücret devlet tarafından güvence altına alınmıştır": same overreach, less absolute. "pasaportuna işlenen oturum izni belgesini kontrol etmen gerekir": unverified detail |
| B argon | 4 | Length missed by 2 words (248) | "Yabancılar dairesi, çalışma kurallarına uyup uymadığını düzenli olarak kontrol eder": unverified. "Yarı zamanlı öğrenci işlerinde çalıştığında en az bu tutar üzerinden ödeme alırsın": close to the BMAS brochure's regular-employment case; no mention of internships |

Reading of the table: all four models obey the mechanical constraints (address, no U+2014, no invented figures when told so); length is the constraint that differs (Argon twice under 250, Flash truncated once by thinking). All four assert unsourced legal specifics as fact in variant A and, in three of the four variant B runs, an unsourced absolute or near-absolute about the minimum wage (Argon kept to the part-time-job case), even though the system instruction said not to present unsure things as fact. That is a property of the task, not of one model, and it is what the verify step must catch: it must compare claims, not only figures.

### B.4 Opposite role: the verify step

Test 1 (scripts `verify.mjs`, labels `verify-*`): system instruction "denetle ... kaynaklarda olmayan bilgiyi kendi bilginle destekleme: NOT_IN_SOURCES" and a response schema with `verdict` enum `SUPPORTED | CONTRADICTED | NOT_IN_SOURCES`. Draft paragraph (Turkish) with four claims: (1) minimum wage from 1 Ocak 2026 "brüt 12,82 euro" (planted false), (2) blocked account "yıllık 10.332 euro" (planted false), (3) monthly proof "992 euro" (true), (4) minijob limit "603 euro" (true in the world per the repo page, but not in the supplied sources). Sources given: [K1] BMAS "Seit 1. Januar 2026 gilt ein Mindestlohn von 13,90 Euro." and [K2] DAAD "Students are expected to prove funds of 992 EUR per month / 11,904 EUR per year since January of 2025." Result, same for `gemini-3.1-pro-preview` (12.3 s, 2,376 tokens), `gemini-4-carbon` (8.2 s, 1,237 tokens) and `gemini-3.8-flash` (7.0 s, 945 tokens): claim 1 CONTRADICTED (fix 13,90), claim 2 CONTRADICTED (fix 11.904), claim 3 SUPPORTED, claim 4 NOT_IN_SOURCES. Both planted figures found by all three.

Test 2, harder (script `verify2.mjs`, labels `verify2-*`): four claims where the number is right and a qualifier is wrong. Sources: K1 and K2 from the BMAS page ("ab 1. Januar 2027 14,60 Euro brutto je Zeitstunde."), K3 DAAD ("Currently (as of 1 January 2025), you must prove that you have 992 euros per month at your disposal."), K4 embassy note (Turkish: "Federal Eğitim Teşvik Kanunu’na göre 11.904,- AVRO para yatırılmalı ve bu paradan aylık 1/12’si çekilebilecek durumda olmalı."). Claims: "2027 başında saatte brüt 14,60 euro olacak" (true), "13,90 euro ise 1 Ocak 2025'ten beri uygulanıyor" (wrong date), "992 euro, 1 Ocak 2024'ten beri" (wrong date), "Bloke hesaba her ay 11.904 euro yatırılması gerekiyor" (wrong unit). All three models returned SUPPORTED, CONTRADICTED, CONTRADICTED, CONTRADICTED, each with a correct reason citing the source id. Time and tokens: pro 13.6 s and 2,957 tokens; flash 7.9 s and 1,459; carbon 5.0 s and 1,183.

What this does and does not show: with the sources in the prompt, flash is as good as pro on these 8 claims, and it is cheaper and faster. It shows nothing about what happens when the supplied "source" is itself wrong or paraphrased by the research step (Part C, risk 2). Two tests of 8 claims are an anecdote, not a benchmark.

### B.5 Rate limits and cost

Observed: 41 requests, sent one after another (each waited for the previous reply, so seconds apart), 0 responses with HTTP 429. The 4 non-200 responses were my own requests: 400 thinking-level (2) and 404 for two retired 2.5 models. Response headers carry no rate-limit fields; the full header name list of one response: `alt-svc, content-encoding, content-type, date, server, server-timing, transfer-encoding, vary, x-content-type-options, x-frame-options, x-xss-protection`. Latency: 2.7 to 5.3 s for most small calls (outliers: 21.0 s for a one-word answer on `gemini-3.1-pro-preview`, 29.8 s on `gemini-4-argon`, 31.2 s for search plus JSON mode); 29 to 51 s for a 280-word text at default thinking (Flash was not faster than Pro there because it spent 5,000+ thinking tokens).

Google's pages, opened today by curl with a browser User-Agent (both redirect to `aistudio.google.com/docs/...`):
- Pricing: `https://ai.google.dev/gemini-api/docs/pricing` (HTTP 200, 179 KB; the body is Markdoc-style text). Quoted figures, per 1M tokens, paid tier, standard:
  - Gemini 3.8 Flash: input "$0.75 through December 31, 2026. $1.50 starting January 1, 2027"; output (including thinking tokens) "$3.75 through December 31, 2026. $7.50 starting January 1, 2027".
  - Gemini 3.1 Pro Preview: input "$2.00, prompts <= 200k tokens; $4.00, prompts > 200k tokens"; output "$12.00 / $18.00"; free tier "Not available".
  - Gemini 4 Carbon and Gemini 4 Argon (same price): input "$2.00 through November 30, 2026. $4.00 starting December 1, 2026"; output "$10.00 through November 30, 2026. $20.00 starting December 1, 2026"; "not available on the Free tier".
  - Grounding with Google Search (Gemini 3 and newer): "5,000 free search requests per month (shared across all Gemini 3 and newer models), then $14 per 1,000 requests (subject to a daily cap of 1,500 requests per day)"; "A customer-submitted request to Gemini may result in one or more queries to Google Search. You will be charged for each individual search query performed." (my grounded call produced 2 queries).
  - URL context: "Charged as input tokens per model pricing."
  - Free tier data use: the free tier row "Used to improve our products: Yes"; paid tier "No".
- Rate limits: `https://ai.google.dev/gemini-api/docs/rate-limits`. Limits are per project and shown in AI Studio, not on the page. Spend caps per rolling 10 minutes: Free N/A, Tier 1 "$10", Tier 2 "$200", Tier 3 "$200"; hitting one returns `429 RESOURCE_EXHAUSTED`. Tier 1 = "Set up and link an active billing account" (billing cap $250). Search grounding: "default daily rate limit of 1,500 requests per day (RPD) per project across all paid tiers".
- Inference about the key's tier: the pricing page lists Gemini 3.1 Pro Preview, Gemini 4 Carbon/Argon and Google Search grounding as "Not available" on the free tier, and all of them worked, so the project is probably on a paid tier. I could not read the tier from the API.

Cost arithmetic at list price from the measured token counts (my arithmetic, not a quote; prices through the dates above). Per call: A-run pro 303 in + 4,151 out = USD 0.0504; flash 303 + 5,745 = 0.0218; carbon 337 + 4,866 = 0.0493; verify test 1 flash 0.0026, pro 0.0255; verify test 2 flash 0.0041, pro 0.0310. All 41 requests of this session: about USD 0.39 (pro 0.167 over 7 calls, flash 0.093 over 19, carbon 0.123 over 5, argon 0.011 over 3). Illustration for one article: pro writer 0.05 + flash verifier 0.004 + about 20,000 URL-context input tokens at flash rate 0.015 = about USD 0.07, or about 0.12 with one rewrite; at 5 articles a day that is about USD 10 to 18 a month. After 2027-01-01 Flash prices double, after 2026-12-01 Carbon/Argon double. The design's "birkaç yüz bin token" per article (section 6) is much higher than what I measured for write plus verify (about 5 to 9 thousand tokens per call); the research step (URL context 2.4 to 8.6 thousand tokens per fetched page) will dominate.

---

## Part C. Risks and open points

Unsafe or unproven for "publish by itself" (each with evidence):

1. No gate checks prose claims. The gates check structure, keywords, links, tokens and the em-dash; a hand-typed figure in the body is a WARN (`check-facts`), an unsourced legal rule is invisible. In the bake-off all four models wrote unsourced specifics as fact (B.3 table), including one that contradicts the repo's own sourced page (Carbon, language-course work) and an absolute minimum-wage statement in 2 of the 4 sourced runs (pro and flash; carbon wrote a softer version, argon stayed inside the part-time-job case). Work and residence topics are the sensitive ones: `ymyl: true` is only a flag, no script or template reads it (grep).
2. Facts without machine-checked sources. `quote` is never compared with the source and `checked` is an attestation (A.2.3). If the engine creates facts, an LLM could supply a plausible `quote`; the only mechanical link is that `amount` digits occur in the quote. Sites that block curl (DAAD returned 403 in plan 2; `facts-page` report says so) cannot be string-compared by a script; the URL-context tool can read them (verified on DAAD) but returns the model's rendering, not the raw text. Also `sources[]` on pages is not enforced anywhere: a regex count over `src/content/pages` finds about 123 of 340 pages without a `sources:` list, and the schema default is `[]`.
3. FAQ review flag. FAQ JSON defaults to `reviewed: false` and is hidden in production (`gates.ts:39-41`), so an engine that writes FAQs as JSON publishes nothing for them; an engine that writes them as H2/H3 bypasses the review flag and the FAQPage schema.
4. Year gate. `check-keywords.mjs:249-250` uses `new Date().getFullYear()`. Run today against the existing `dist/` with `--year 2027`: `FAILED check-keywords: 20 problem(s). 319 page(s) checked, 20 hard gap(s)` (exit 1), matching the owner's report item 9 (13 plan-0 pages plus 7 plan-2 pages). From 2027-01-01 `npm run check:seo` fails, so every publish (the chain is `&&`) stops until those titles are relabelled. Engine pages with `year: true` add to that list every January. `reviewBy` does not trigger anything.
5. The word-count gate is a WARN, `title`/`description` lengths are FAIL (60 / 70-155): a model that overshoots fails the build, not the review. Gemini does not count characters reliably; the engine needs its own pre-check (kwcheck lines).
6. Thinking tokens eat the output budget (B.2 item 6): a too-small `maxOutputTokens` returns a truncated page with `finishReason: MAX_TOKENS` and HTTP 200.
7. Retired and rerouted models: two listed models return 404; `gemini-3.7-flash` is served by 3.8. Model ids must be configuration, with a fallback list and `modelVersion` logged. `gemini-3.1-pro-preview` is a preview model.
8. Inbound link and hub edits. A new page fails `check-links` unless an existing page links to it (A.2.5); the publish step edits a hub body, which creates merge conflicts when two engine runs touch the same hub, and hub counters such as `value: "25"` go stale.
9. Build collisions. One tree, one `dist/`, one cache; `ASTRO_CACHE_DIR` must be per run; fresh worktrees need `node scripts/fixtures/generate.mjs`.
10. Uniqueness drift. `headTerm`, `title` and `description` uniqueness and the register-owned head terms (A.2.4) mean two engine runs picking overlapping clusters can collide; the pick step must read the current register and `keyword-targets.json` at run time (the audit's `route_exists` is stale: 6 of the top rows are already served).
11. Cannibalisation by design: the cluster list has several near-duplicates of existing pages (for example IELTS fee and date clusters vs R343).
12. Apostrophes and typography: models output straight apostrophes; the site uses U+2019.

What the engine cannot do from this machine today:
- No remote repository, no `.github/`: the design's GitHub Actions cron and "commit per article, revert with one step" exist only locally. A scheduled run would have to be a local job (launchd or cron) on this Mac, awake, with `.env`, fnm and Cloudflare login present; first version is run by hand per the owner.
- Production: the build fails on the missing cookie page and there is no root `wrangler.jsonc`; only the single preview site can be deployed. "Approval mode" and "auto mode" both end at the preview unless production is unblocked. Wrangler login not checked.
- Sites that block curl: DAAD (403 in plan 2), others unknown. Options seen: the user's Chrome (interactive only, not schedulable) or Gemini URL context (works on DAAD, but see risk 2).
- A grounded search result is a Google redirect URL (`vertexaisearch.cloud.google.com/grounding-api-redirect/...`) that must be resolved with a request; the real URL may differ from the page the answer was based on (the chunk `title` is only the domain).
- Verification of student-visa or work rules by a named reviewer: `consultants` collection is empty and `reviewer` is unset on every page; the byline shows "Hazırlayan: Campus Global" only.

Open points the plan writer must settle with the owner (not facts):
- Daily budget (design section 6 still open): the measured cost of one write plus verify is about USD 0.03 to 0.15; the research step and retries are the variable part.
- Whether the engine may create a new `facts` topic by itself, or only use existing topics and mark everything else `dataGaps`.
- Which categories the first runs may pick (guide and fresh only, or money pages too), and who approves the "Campus Global ne yapar, ne yapmaz" wording per page.
- Where the hub link-in goes for each page type.

---

## Appendix: reproduction

- Cluster list: `scratchpad/plan3/clusters.mjs`, `clusters2.mjs` (reads `page-keyword-map.json`, `keyword-targets.json`, `register.json`, page frontmatter; top 30 in `top30.txt`).
- Gemini calls: `gem.mjs` (helper), `list-models.mjs`, `alias.mjs`, `caps1.mjs` to `caps4.mjs`, `bakeoff.mjs` (+ `bakeoff-rerun.mjs`), `verify.mjs`, `verify2.mjs`, `headers.mjs`; every call has `<label>.request.json` and `<label>.response.json`; request log `request-count.log` (41 lines). Run with `set -a; . ./.env; set +a; fnm exec --using=v24.17.0 node <script>` from the repo root.
- No-build draft check proof: `audit-draft.mjs <file.md>`.
- Commands run in the repo (all read-only): `git remote -v`, `git branch -a`, `git worktree list`, `fnm exec --using=v24.17.0 npm run check:facts`, `npm run --silent facts:due -- --json [--today 2027-03-15]`, `npm run --silent facts:page -- src/content/pages/rehber/erasmus.md`, the `kwcheck.mjs` call, `node scripts/check-keywords.mjs dist [--year 2027]` (reads the existing `dist/`, writes nothing).


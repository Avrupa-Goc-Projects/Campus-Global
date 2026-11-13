# Plan 2: fresh-data pages (first wave)

**Goal:** figures that change (fees, amounts, dates) live in small data files with source, validity and check date; pages read them through tokens; a gate catches stale copies. First wave: one pilot on existing pages and nine new pages.
**Spec:** `_bmad-output/planning-artifacts/seo-engine/2026-11-10-seo-buyume-tasarimi.md` section 4.2 (binding). **Facts about demand, sources and the codebase:** `plans/plan-2-inventory.md` (Part C and D before writing code; Part A.4 and B before writing a page).
**Method (owner asked for speed without a quality drop):** lean plan, decisions fixed here, test-first code in an isolated worktree, then parallel content agents without builds, one integration build, one fact review that re-opens every source.

## Global constraints

- Node via `fnm exec --using=v24.17.0 ...`. `npm run verify` must pass at the end of every stage that builds.
- Never write the em-dash character (U+2014). Code, comments, file names, commit messages in English. Visitor copy in Turkish, "sen" address.
- Official sources only (government, consulate, exam body, scholarship body). A figure is written only after its source was opened on the day, with the sentence quoted verbatim in the data file. A source that cannot be opened means no figure: leave the item out and report it. Nothing from memory, nothing from agencies or news sites.
- Do not weaken an existing gate to pass it. Do not touch `preview/deploy.sh`. No deploy.
- Titles at most 60 characters including ` | Campus Global`, descriptions 70 to 155, unique; `headTerm` unique; no `supportingTerms` entry equal to another page's `headTerm`.

## Decisions (controller rulings; cost if wrong in brackets)

1. **Data:** collection `facts`, one file per topic `src/content/facts/<topic>.json`: `{ topic, title, changedAt, items: [{ key, label, value, amount?, unit?, validFrom?, validUntil?, sourceName, sourceUrl, quote, checked, stale?: string[] }] }`. `value` is the string printed to the visitor in Turkish number format; `quote` is the source sentence verbatim; `changedAt` moves only when a value really changes; `stale` lists former values that must no longer appear. [Schema churn.]
2. **Tokens in Markdown bodies** (a Satteri mdast plugin modelled on `src/lib/remark-inline-video.mjs`, new file `src/lib/remark-facts.mjs`): inline `{{fact:<topic>.<key>}}` becomes the value, anywhere in body text including table cells; a top-level paragraph that is exactly `[[facts:<topic>]]` becomes a table (label, value, valid from, source link, checked date). An unknown topic or key fails the build with the file name. Frontmatter and FAQ JSON keep literal values (no mechanism there); the gate below covers them. [If the text visitor cannot reach table cells in Satteri, fall back to the block table only and report.]
3. **Gate `scripts/check-facts.mjs`** added to `check:seo` after the keyword gate, with tests in `scripts/tests/`: FAIL when any file under `src/content/**` or `src/data/budgetPresets.ts` contains a `stale` literal of any fact; FAIL when a page that uses a token has `updatedDate` earlier than the `changedAt` of a fact it uses; WARN (list only) for files that hand-type a current value where a token could stand, and for items whose `checked` date is older than 120 days. Also `npm run facts:due` printing the due list (the content engine will consume it). [A WARN that should be a FAIL lets a stale copy through; visible in the list.]
4. **Visible dates:** the block table prints each item's own "checked" date; the page's "Son güncelleme" stays the hand-set `updatedDate` (rule in 3 keeps it honest). No change to JSON-LD code.
5. **Pilot on existing pages:** topic `almanya-finansman-kaniti` (992 euro a month, 11.904 a year, 1.091 for the language-course visa with its German-language note caveat, each with the source's own valid-from wording). Replace the literals with tokens in the bodies of the five Germany pillar pages that state them most (`pillars/almanya-bloke-hesap.md`, `almanya-vize.md`, `almanya.md`, `almanya-yasam-maliyeti.md`, `almanya-dil-kursu-vizesi.md`); every other file keeps its literal and shows up in the WARN list. Rendered text must stay word-for-word what it is today.
6. **New pages (T09 guide, each with a `facts` file, tokens, sources, a keyword-target row with `year: true`, a register row and one inbound link from the fitting hub):**

| # | URL | Primary keyword |
|---|---|---|
| 1 | `/rehber/pasaport-ucretleri/` | pasaport ücretleri |
| 2 | `/sinavlar/ielts/ucret-ve-tarihler/` | ielts sınav ücreti |
| 3 | `/sinavlar/toefl/ucret-ve-tarihler/` | toefl sınavı ücreti |
| 4 | `/ulkeler/almanya/asgari-ucret/` | almanya asgari ücret |
| 5 | `/ulkeler/amerika/asgari-ucret/` | amerika asgari ücret |
| 6 | `/ulkeler/ingiltere/asgari-ucret/` | ingiltere asgari ücret |
| 7 | `/yuksek-lisans/burslar/ylsy/` | ylsy |
| 8 | `/rehber/erasmus/` | erasmus başvuru |
| 9 | `/rehber/ogrenci-vizesi-ucretleri/` | öğrenci vize ücreti |

   Check each URL against the existing routes and `src/data/register.json` first; if a path collides or an existing page already owns the primary, keep the existing page and add the facts and tokens there instead (report it). Page 9 lists only the countries whose fee was opened at an official source today. Where sources disagree (IELTS providers, passport province pages) the page says so and names both. Keyword ownership moves named in inventory D7 are applied. Each page states plainly what Campus Global does and does not do for the topic (for passports: nothing, it is information only). [A page on a topic outside the consultancy's work may not convert; it costs one file to remove.]
7. **Year rule:** titles carry the year of the figures; from 1 January the keyword gate will demand a refresh (intended, same as Plan 0).

## Stage 1: code (one implementer, isolated worktree, commits allowed on its branch)

Test-first: the `facts` collection and schema; `remark-facts.mjs` with tests in the style of `scripts/tests/remark-inline-video.test.mjs` (inline token in a paragraph and in a table cell, block table, unknown key fails, token inside code is left alone); `check-facts.mjs` with tests and wiring; `facts:due`; the pilot of decision 5 with the facts opened at the official sources today. Gate: `npm run verify` green, the five pilot pages render the same visible text as before (diff the built HTML text of those pages before and after and show the result), report with file list, test counts, gate lines and every decision taken beyond this plan.

## Stage 2: content (three agents in parallel, main tree, NO builds)

Three pages each (1, 4, 7 / 2, 5, 8 / 3, 6, 9). Per page: open the official sources today, write the facts file with verbatim quotes, write the page (own sentences; what the figure is, who it applies to, when it changes, what to check before paying; 800 words or more where the topic carries it, never padding), sources in frontmatter, keyword row, register row, hub link. No FAQ files in this wave.

## Stage 3: integration and review

One integration agent: full `npm run verify`, fix what the build shows, batch report. A fact reviewer re-opens every `sourceUrl` and compares every value and quote; a code reviewer on the most capable model reads the plugin and the gate. One fix wave, controller adjudicates the rest, preview deploy, owner report in Turkish.

## Deferred (recorded, not built)

Token migration of the remaining Germany files and of the UK visa and IHS figures; Work and Travel official fees and dates (the State Department date chart did not open); Fulbright, Fransa asgari ücret, Jean Monnet, SAT; currency conversion; reading facts from frontmatter and FAQ JSON; automatic refresh (Plan 3).

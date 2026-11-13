# Plan 2, Stage 1 report: facts mechanism and Germany pilot

Date: 2026-11-10. Worktree branch `worktree-agent-a0662f61eb13fe449` (from `seo-growth` at 683f77f). Status: DONE, with the concerns listed at the end.

`fnm exec --using=v24.17.0 npm run verify` exits 0 with the new tests and the new gate included. The built HTML of the five pilot pages is byte-identical to the baseline build (text and markup). Nothing was pushed or deployed; `preview/deploy.sh` was not touched; no subagent was used.

## 1. Baseline and test counts

Baseline (before any change), after one environment fix:

| Item | Baseline | Final |
|---|---|---|
| `astro check` | 0 errors, 0 warnings, 1 hint | 0 errors, 0 warnings, 1 hint |
| vitest | 25 files, 414 passed, 7 skipped (421) | 25 files, 414 passed, 7 skipped (421), unchanged |
| node:test (`test:scripts`) | 172 pass, 0 fail | 223 pass, 0 fail (+51) |
| `check-seo`, `check-jsonld`, `check-links`, `check-placeholders` | OK, 317 pages (preview) | OK, 317 pages (preview) |
| keyword gate | `OK check-keywords: 300 page(s) checked, 0 hard gap(s), 7 soft gap(s), 0 skipped` | identical line |
| facts gate | n/a | `OK check-facts: 1 fact topic(s), 5 item(s), 4 page(s) with tokens, 1976 file(s) scanned, 64 warning(s)` |

New node:test files: `facts-data` 16, `remark-facts` 14, `check-facts` 18, `facts-page` 3.

Environment fix needed for the baseline: a fresh worktree has no `scripts/fixtures/*/dist` (the root `.gitignore` ignores `dist/`, and the fixture sites keep their built pages in `dist/`), so 100+ fixture-based node tests failed with ENOENT on the first `verify`. `node scripts/fixtures/generate.mjs` regenerates exactly those ignored files (`git status` stayed clean), after which the baseline was green. Any other fresh worktree needs the same command once, before `npm run verify`.

## 2. Files

Created:
- `src/lib/facts-data.mjs`: the schema (one zod schema, imported by everything), loader, token scanner, Turkish date and table rows, hand-typed spellings, due list.
- `src/lib/remark-facts.mjs`: the Satteri plugin (`satteriFacts`).
- `src/content/facts/almanya-finansman-kaniti.json`: the pilot data.
- `scripts/check-facts.mjs`: the gate. `scripts/facts-due.mjs`: the due list. `scripts/facts-page.mjs`: single-page token checker. `scripts/lib/facts-scan.mjs`: shared file scanning.
- Tests: `scripts/tests/facts-data.test.mjs`, `remark-facts.test.mjs`, `check-facts.test.mjs`, `facts-page.test.mjs`.

Changed:
- `astro.config.mjs`: `mdastPlugins: [satteriInlineVideo(), satteriFacts()]`.
- `src/content.config.ts`: `facts` collection (glob `*.json` in `src/content/facts`, schema `factsFileSchema`).
- `package.json`: `check:seo` now ends with `check-facts.mjs`; new scripts `check:facts`, `facts:due`, `facts:page`.
- Pilot bodies (tokens only, rendered output unchanged): `src/content/pages/pillars/almanya-bloke-hesap.md`, `almanya-vize.md`, `almanya-yasam-maliyeti.md`, `almanya-dil-kursu-vizesi.md`.

Commits on the branch (all end with the Co-Authored-By line): b80e0c7 data module, 107a857 plugin, a751796 gate/due/page checker, 337a82c cache key and stale spellings, fa28047 pilot, plus the commit of this report.

## 3. Facts schema as built

One file per topic, `src/content/facts/<topic>.json`. The file name (without `.json`) must equal `topic`. All objects are strict: an unknown field is an error.

```json
{
  "topic": "almanya-finansman-kaniti",
  "title": "Almanya vizesi için mali kanıt tutarları",
  "changedAt": "2026-11-10",
  "items": [
    {
      "key": "monthly-student",
      "label": "Öğrenci vizesi: aylık mali kanıt",
      "value": "992 euro",
      "amount": 992,
      "unit": "EUR/month",
      "validFrom": "1.7.2024 tarihinden itibaren",
      "validUntil": "2026-12-31",
      "sourceName": "Almanya’nın Türkiye’deki temsilcilikleri, ... bilgi notu (son güncelleme 18.08.2025)",
      "sourceUrl": "https://tuerkei.diplo.de/....pdf",
      "quote": "<the source sentence, verbatim, in the source language>",
      "checked": "2026-11-10",
      "stale": ["934 euro"]
    }
  ]
}
```

| Field | Required | Rule |
|---|---|---|
| `topic` | yes | lower-case letters, digits, hyphens; equals the file name |
| `title` | yes | free text, at least 3 characters |
| `changedAt` | yes | `YYYY-MM-DD`, a real date. The day a value in the file was last changed in the data (the first entry counts). It is an edit date, not an effective date. Every page that uses the topic must have `updatedDate` on or after it. |
| `items` | yes | at least one; `key` unique inside the topic |
| `key` | yes | lower-case letters, digits, hyphens (`monthly-student`) |
| `label` | yes | the row name in the block table |
| `value` | yes | the exact string printed to the visitor, Turkish number format, unit included (`11.904 euro`). A token prints this string and nothing else. |
| `amount` | no | the same figure as a number (`11904`; `13.9` for 13,90). When present, the digits of `amount` must occur in the digits of `quote` (formats differ: `11,904` vs `11.904,-`). |
| `unit` | no | free text for tools (`EUR/year`) |
| `validFrom` | no | what the source says about when the figure applies, in Turkish, close to the source's own wording (`1.7.2024 tarihinden itibaren`, `Ocak 2025’ten beri`). Absent when the source says nothing; the block table then prints `Kaynakta belirtilmemiş`. Sources are not harmonised. |
| `validUntil` | no | `YYYY-MM-DD`, the day after which the figure is known to be replaced. Read by `facts:due` and the gate (WARN); printed in the block table as `D Month YYYY tarihine kadar`. |
| `sourceName`, `sourceUrl` | yes | name (3+ chars) and an `https` URL |
| `quote` | yes | the source sentence, verbatim, source language (12+ chars) |
| `checked` | yes | `YYYY-MM-DD`: the day a person opened `sourceUrl` and compared `value` with `quote` |
| `stale` | no | former values (as printed, `934 euro`) that must no longer appear anywhere in the content |

Cross-file rules enforced when loading: duplicate `key`; `topic` not equal to the file name; `amount` digits missing from the quote; a `stale` entry equal to the item's own `value`; a `stale` entry equal to the current `value` of any item in any topic.

## 4. Token syntax

Two tokens, both read from the Markdown **body** (never frontmatter, never FAQ JSON).

Inline: `{{fact:<topic>.<key>}}` is replaced by the item's `value`. Allowed anywhere text can stand: a sentence, a table cell, emphasis, a link text, a list item, a heading. Lower-case letters, digits and hyphens only; no spaces.

```md
Aylık en az {{fact:almanya-finansman-kaniti.monthly-student}}, yıllık {{fact:almanya-finansman-kaniti.annual-student}} gerekir.
Öğrenci vizesinin {{fact:almanya-finansman-kaniti.monthly-student}}’sundan yüksek.      -> "992 euro’sundan" (Turkish endings after the token stay)
| Öğrenci adayı vizesi | {{fact:almanya-finansman-kaniti.monthly-student}} (yükseköğretim bilgi notu) |   -> works in table cells
```

Block: a top-level paragraph that is exactly `[[facts:<topic>]]` becomes a table of every item, columns `Kalem | Tutar | Geçerlilik | Kaynak | Kontrol tarihi` (label, value, valid-from text, source name as a link, checked date as `10 Kasım 2026`). It is an mdast table, so the HTML is the same as a hand-typed Markdown table and `.prose-cg table` styles it.

The build (and `npm run facts:page`) fails with the file name for:
- an unknown topic or key (the message lists the known keys), or a facts file that does not pass the schema;
- any malformed marker: `{{ fact:a.b}}`, `{{fact:a}}`, `{{fact:A.b}}`, `{{fact:a.b` (unterminated), `{{facts:...}}`, `[[fact:a]]`, `[[facts:a|x]]`, `[[facts:a]]` inside a sentence, a heading, a table cell, a quote or a list;
- a token inside raw HTML or an HTML comment, a link address or title, an image, a link definition, or written with backslash escapes;
- a final per-document count check: tokens in the source must equal tokens converted plus tokens that sit in code.

Left alone (so the syntax can be documented): inline code, fenced code (``` and ~~~), indented code.

## 5. Step by step: add a topic and a page (for Stage 2, no build needed)

1. Pick a topic slug (`pasaport-ucretleri`). Create `src/content/facts/<slug>.json` with `topic`, `title`, `changedAt` (today), `items`.
2. For every figure, open the official source today (curl with a browser User-Agent plus `pdftotext`, WebFetch, or the user's Chrome for sites that block curl). Copy the sentence that holds the figure into `quote` exactly as the source prints it (collapse line breaks to single spaces, keep odd apostrophes and the source language). Set `value` in Turkish format with the unit (`1.250 TL`, `13,90 euro`), `amount` as a number, `unit`, `sourceName`, `sourceUrl` (https), `checked` (today). Add `validFrom` only if the source states one, in Turkish and close to its wording; add `validUntil` when the source already publishes the next value (for example a 2027 rate). Add `stale` only for former values an official source (an archived copy counts) shows; never from memory.
3. If a source cannot be opened, leave the item out and report it (plan rule).
4. In the page body write the figure only through `{{fact:<slug>.<key>}}`; use `[[facts:<slug>]]` for a full table. The token prints `value` with its unit, so write the sentence around that (a bare number without its unit cannot be a token). Do not put figures in frontmatter (`description`, `lead`, `sections`) or in FAQ JSON where you can avoid it: they cannot take tokens, so a literal there is a hand-typed copy (the gate WARNs, and it must equal `value`).
5. Keep the page `updatedDate` on or after the topic `changedAt` (today for a new topic). Set the other frontmatter (`sources`, keyword row, register row, hub link) as the plan says; those are outside this mechanism.
6. Check without a build:
   - `fnm exec --using=v24.17.0 npm run check:facts` (about half a second; scans the whole source tree; exit 0 required). It validates the facts files, the tokens of every page, the page dates and the stale values.
   - `fnm exec --using=v24.17.0 npm run facts:page -- src/content/pages/<path>.md` lists every token with the value it prints and renders the body with the same plugin as the build (any build error shows here); add `--html` to see the rendered markup, for example the block table. Exit 1 on any problem, including `updatedDate` older than `changedAt`.
7. `npm run facts:due` shows what needs a person (see section 7). `npm run verify` stays the integration step.

When a figure changes later: edit `value`, `amount`, `quote`, `validFrom`, `checked`, `changedAt` in the one facts file, put the old value into `stale`, then raise `updatedDate` of every page that uses the topic (the gate lists them). Every page is re-rendered by the next build (section 9, decision 6).

## 6. Gate rules (`scripts/check-facts.mjs`, in `check:seo` after the keyword gate)

Reads the source tree, not `dist`. `node scripts/check-facts.mjs [--root dir] [--today YYYY-MM-DD] [--stale-days 120]`. Scanned files: everything under `src/content/**` except `src/content/facts/**` (md, json, ts, yaml, txt) plus `src/data/budgetPresets.ts`.

FAIL:
- a facts file that does not pass the schema or the cross-file rules (section 3);
- a `stale` value anywhere in the scanned files (also in the other spellings of its currency: `934 euro` finds `934 €`, `934 EUR`, `€934`; never inside a longer number, so `1.934 euro` is fine);
- a page that uses a token while its `updatedDate` is earlier than the `changedAt` of a topic it uses, or has no `updatedDate`;
- an unknown topic or key, or a malformed token, in a page body (tokens inside code are ignored);
- a token in page frontmatter or in a json/ts file (never replaced).

WARN (list only, exit stays 0):
- a file that types a current value by hand (all items that print the same `value` are one group; frontmatter hits say "no token mechanism in frontmatter", body hits say "use {{fact:...}}", json/ts say "change it by hand when the fact changes");
- a fact whose `checked` is more than 120 days old; a fact whose `validUntil` is within 45 days or past.

Output on the current content: 64 WARN lines in 42 files (below), no FAIL. A negative run on a scratch tree with the real facts file:

```
FAIL src/content/pages/rehber/demo.md: stale value "934 euro" of almanya-finansman-kaniti.monthly-student at line 7; use {{fact:...}} or the current value
FAIL src/content/pages/rehber/demo.md:7: unknown fact key "almanya-finansman-kaniti.nope"; known keys of almanya-finansman-kaniti: monthly-student, annual-student, ...
FAIL src/content/pages/rehber/demo.md: updatedDate 2026-11-09 is earlier than changedAt 2026-11-10 of fact topic "almanya-finansman-kaniti"; update the page date ...
FAILED check-facts: 3 problem(s). ...
```

The 64 current WARN lines, grouped by file (item key and place; `almanya-finansman-kaniti.` prefix omitted; "body" lines could take a token, "frontmatter", json and ts lines cannot):

```
FAQ json (no mechanism, 21 lines in 16 files):
faqs/dil/dil-okullari-almanya-sartlar--1: monthly-language-course
faqs/genel/araclar-butce-hesaplama--2: monthly-student; annual-student
faqs/rehber/ulkeler-almanya-bloke-hesap--2: monthly-student; annual-student
faqs/rehber/ulkeler-almanya-burslar--3: monthly-student
faqs/rehber/ulkeler-almanya-dil-kursu-vizesi--3: monthly-language-course
faqs/rehber/ulkeler-almanya-dil-kursu-vizesi--4: monthly-language-course
faqs/rehber/ulkeler-almanya-mi-italya-mi--2: annual-student
faqs/rehber/ulkeler-almanya-mi-italya-mi--5: monthly-student; annual-student
faqs/rehber/ulkeler-almanya-vize--3: monthly-student; annual-student
faqs/rehber/ulkeler-almanya-vize--4: monthly-student
faqs/rehber/ulkeler-almanya-yasam-maliyeti--2: monthly-student; annual-student
faqs/rehber/ulkeler-ucretsiz-universite-olan-ulkeler--5: annual-student
faqs/rehber/ulkeler-yurtdisinda-en-ucuz-universite--4: annual-student
faqs/uni/universite-almanya-ozel-universiteler--4: annual-student
faqs/uni/universite-almanya-tip--1: annual-student
faqs/uni/universite-almanya-ucretsiz-universite--4: monthly-student

pages (body = a token could stand; fm = frontmatter only place):
araclar/butce-hesaplama.md: monthly-student, annual-student [fm 29; body 97]
dil/almanya-sartlar.md: monthly-student, annual-student [body 92, 98]; monthly-language-course [body 92]
pillars/almanya-bloke-hesap.md: monthly-student, annual-student [fm 11]               (pilot page, remaining = frontmatter only)
pillars/almanya-burslar.md: monthly-student [body 51, 61, 81]                         (coincidence, see below)
pillars/almanya-dil-kursu-vizesi.md: monthly-language-course [fm 7, 11]               (pilot page, frontmatter only)
pillars/almanya-mi-italya-mi.md: monthly-student [body 65]; annual-student [body 65, 76, 101]
pillars/almanya-yasam-maliyeti.md: monthly-student [fm 45, 51]; annual-student [fm 7, 45, 51]   (pilot page, frontmatter only)
pillars/almanya.md: monthly-student [fm 52, 118]; annual-student [fm 52, 87, 118]    (pilot page, frontmatter only; no body literal exists)
pillars/okumak-icin-en-iyi-ulkeler.md: monthly-student, annual-student [body 93]
pillars/ucretsiz-universite-olan-ulkeler.md: annual-student [body 78]
pillars/yurtdisinda-en-ucuz-universite.md: annual-student [body 103]
rehber/almanya-veli-rehberi.md: monthly-student, annual-student [body 68, 72]
rehber/cocugumu-yurtdisinda-okutmak.md: monthly-student [body 84]
uni/almanya-ingilizce-programlar.md: monthly-student, annual-student [body 104]
uni/almanya-ozel-universiteler.md: monthly-student [body 75, 89]; annual-student [body 75]
uni/almanya-sartlar.md: monthly-student [body 84, 122]; annual-student [body 122]
uni/almanya-sartli-kabul.md: annual-student [body 100]
uni/almanya-studienkolleg.md: monthly-student [fm 111]
uni/almanya-tip.md: monthly-student [fm 52; body 119]; annual-student [fm 11, 52, 60; body 91, 119]
uni/almanya-ucretsiz-universite.md: monthly-student, annual-student [body 81, 103]
uni/almanya.md: monthly-student [fm 51, 107; body 131]; annual-student [fm 107; body 131]
yl/almanya-fiyatlar.md: monthly-student [fm 52, 67, 76; body 113]; annual-student [fm 67]
yl/en-iyi-ulkeler.md: monthly-student [body 76, 89]
yl/maliyetler.md: monthly-student [body 157]
yl/ucretsiz.md: monthly-student [body 74]

src/data/budgetPresets.ts: monthly-student [131, 241]; annual-student [241]
```

`pillars/almanya-burslar.md` lines 51, 61, 81 and `budgetPresets.ts:131` are coincidences, not the proof-of-funds figure: the page says the DAAD master's scholarship pays "aylık 992 euro" (a different fact with the same number; line 131 of the presets file is a doc-comment example). The gate cannot tell them apart; a person must not tokenise those.

## 7. `facts:due`

`npm run facts:due` (`node scripts/facts-due.mjs [--root] [--today] [--days 120] [--soon 45] [--json]`) prints the items that need a person, most urgent first (expired `validUntil`, then source checked more than 120 days ago, then `validUntil` within 45 days), each with the source URL and the pages that print it (item level: an inline token names its key, a block token uses every key of its topic). `--json` prints the same list as an array for the content engine (`topic, key, label, sourceUrl, checked, ageDays, validUntil?, daysLeft?, reasons[{kind}], usedBy[]`). Exit code is always 0. Today it prints `facts:due: nothing is due`; simulated with `--today 2027-05-01` it lists all five items as `old-check`, for example:

```
almanya-finansman-kaniti.annual-student   old-check  checked 2026-11-10 (172 days ago)
                                          open https://tuerkei.diplo.de/resource/blob/.../merkblatt-studium-tur-data.pdf
                                          used by src/content/pages/pillars/almanya-bloke-hesap.md, ...almanya-vize.md, ...almanya-yasam-maliyeti.md
```

## 8. The pilot (decision 5)

Topic `almanya-finansman-kaniti`, five items, `changedAt` and `checked` 2026-11-10 (all sources opened that day):

| key | value | validFrom (source's wording) | source opened |
|---|---|---|---|
| `monthly-student` | 992 euro | `1.7.2024 tarihinden itibaren` | embassy information note (PDF, 8 pages, last line `Son günceleme: 18.08.2025`; fetched with curl + pdftotext) |
| `annual-student` | 11.904 euro | none stated | same PDF |
| `monthly-language-course` | 1.091 euro | none stated | note 44F, German-language page `tuerkei.diplo.de/tr-de/service/05-visaeinreise/2725588-2725588`; sentence prints `1091 EUR` |
| `monthly-student-daad` | 992 euro | `1 Ocak 2025 itibarıyla` | DAAD costs page (read in the user's Chrome; curl gets 403) |
| `annual-student-daad` | 11.904 euro | `Ocak 2025’ten beri` | DAAD requirements overview (Chrome) |

Quotes: the three embassy quotes were checked mechanically against the fetched texts (whitespace collapsed): all appear verbatim. The two DAAD quotes were read from the page text in Chrome (and a WebFetch gave the same sentences); they were not machine-compared against a saved file.

Nuances kept as found: 992 per month is the student-applicant figure as well (the Turkish note says so for the Studienbewerber visa); 1.091 euro is only in the German version of 44F, the Turkish version (`tr-tr/.../2769658-2769658`) gives the rule "BAföG rate plus 10 percent" and no amount, so the item label says "44F notu, Almanca sürüm"; the embassy note says 1.7.2024 and DAAD says January 2025, recorded separately on purpose (two DAAD items).

`stale`: `934 euro` (monthly) and `11.208 euro` (annual). Evidence: the Internet Archive copy (snapshot 2024-02-25) of the DAAD requirements overview prints "prove funds of 934 EUR per month / 11,208 EUR per year, since January of 2023". The repo had none of these values; the schema has no field for the archive URL, so the evidence is only in this report.

Pages: tokens replaced the literals in the bodies of `almanya-bloke-hesap.md` (8 tokens), `almanya-vize.md` (3), `almanya-yasam-maliyeti.md` (6), `almanya-dil-kursu-vizesi.md` (6). `almanya.md` states the figures only in its frontmatter sections (lines 52, 87 and 118: a facts cell, a topic card and a costs row), nothing in its body, so there was nothing to tokenise without changing text; it stays literal and is in the WARN list.

Before/after: visible text and full HTML of the five built pages were saved from the baseline `dist/` and compared with the `dist/` of the final build (text extracted with linkedom, scripts/styles removed):

```
IDENTICAL text: ulkeler__almanya__bloke-hesap.txt (29023 bytes)
IDENTICAL text: ulkeler__almanya__dil-kursu-vizesi.txt (28719 bytes)
IDENTICAL text: ulkeler__almanya__vize.txt (30194 bytes)
IDENTICAL text: ulkeler__almanya__yasam-maliyeti.txt (28403 bytes)
IDENTICAL text: ulkeler__almanya.txt (33701 bytes)
(and the five .html files are byte-identical too; no "{{fact" or "[[facts" survives in any of them)
```

Left literal inside pilot bodies on purpose (a token would add the unit and change the text): `almanya-bloke-hesap.md` line 70 "11.904 ile bankanın ..." and line 112 "öğrenci vizesinde 992,". The gate does not list them (no unit next to the number).

## 9. Decisions beyond the plan

1. **One schema, shared.** `src/lib/facts-data.mjs` builds the zod schema from `astro/zod`, which resolves in plain Node, so the Satteri plugin (loaded by `astro.config.mjs`), the gate, the due list and `content.config.ts` use the same object. No second hand-written validator.
2. **`validFrom` is free text, `validUntil` an ISO date.** The plan did not type them. Wording differs per source and must not be harmonised, so `validFrom` is Turkish prose near the source's wording; `validUntil` is a date because `facts:due` computes with it.
3. **`changedAt` is an edit date** (first entry counts). Chosen so the initial entry does not need page edits that would change rendered text: the five pilot pages already carry `updatedDate: 2026-11-10`.
4. **Five items, not three.** Added the two DAAD items so the block table can show both start-date wordings with their sources when a later page cites DAAD.
5. **Pilot reaches four pages, not five** (see section 8: `almanya.md` has no body literal).
6. **Cache key (important, found by experiment).** Astro caches the rendered HTML of each Markdown entry by the entry's own file. I changed only the facts file and rebuilt: the pages still printed the old value. Astro does clear its content store when the JSON of its config changes, and a plugin's plain properties are part of that JSON, so `satteriFacts()` carries `cacheKey` (sha256 of all facts files). Verified in both directions on a real build (`992 euro` -> `992 EUR` appeared on the pages with the log lines "Astro config changed / Clearing content store"; reverted -> baseline text again). Covered by a unit test. Without this, "one edit changes every page" is false.
7. **Fail-loud extras in the plugin:** tokens inside HTML, link addresses/titles, images, definitions and escaped tokens fail (like the video plugin's placement rules), plus the per-document count check. Tokens in headings are allowed; note that a heading id is derived from the printed text, so a value change would change the anchor (`check-links` would catch a broken anchor).
8. **Gate extras beyond the plan:** schema and cross-file validation of the data; the quote must contain the amount's digits; unknown topic/key and malformed tokens FAIL in the gate too (so `check:facts` is a complete no-build check); tokens in frontmatter or json FAIL; stale values are searched in the other spellings of their currency; `validUntil` near/past is a WARN. Expired `validUntil` is a WARN, not a FAIL, to stay inside the plan's FAIL list.
9. **Extra scripts:** `check:facts` (the gate alone, no build) and `facts:page` (single-page check) for the Stage 2 agents.
10. **Fixture regeneration** for the baseline (section 1).

## 10. Known gaps

- No number-only token: a bare "992" or "11.904" (no unit) cannot be replaced without changing the text, so those stay literal and unflagged.
- Frontmatter, `sections.*` and FAQ JSON keep literals (decision 2 of the plan); 22 FAQ lines and the frontmatter lines in the WARN list are the cost. FAQ copies are `reviewed: false`, hidden in production, but visible in preview.
- The hand-typed matcher is a heuristic: it finds `992 euro`, `992 EUR`, `992 €`, `€992` but not `992,- AVRO` or `992 Euro’luk`-style phrasing beyond the Turkish endings it tolerates; it also flags coincidences (the DAAD master's stipend of 992).
- `astro dev` was not exercised. In dev a Markdown page is re-rendered when its own file changes; after editing a facts file, touch the page or restart the dev server. The production build is correct (cache key).
- Whether Astro hands the plugin the body only or the whole file as `ctx.source` was not checked directly; the per-document count check passed on the four pilot pages in a real build, so frontmatter holds no tokens there.
- DAAD pages and other bot-blocking sites (curl 403) cannot be refreshed by a script; `facts:due` only reminds a person.
- The gate reads about 2,000 files in roughly half a second; it runs on every `verify`.
- `check-facts` does not FAIL on an expired `validUntil` (WARN only); easy to tighten once a topic uses it.
- The archive evidence for the stale values is not stored in the data file.

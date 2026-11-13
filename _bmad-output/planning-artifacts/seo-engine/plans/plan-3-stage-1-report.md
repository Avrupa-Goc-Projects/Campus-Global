# Plan 3, Stage 1 report: the content engine, version 1

Date: 2026-11-11. Worktree branch `worktree-agent-af9915ddf9ff5c0c9` (from `seo-growth` at 6100a3b). Nothing was pushed or deployed; `preview/deploy.sh` was not touched; no subagent was used.

Status: DONE_WITH_CONCERNS. `fnm exec --using=v24.17.0 npm run verify` exits 0 with the new tests and with the sample article in the tree. One real article was produced by the engine and committed. The concerns (section 6) are mostly about the quality and the evidence base of that article, not about the code.

## 1. Baseline, test counts, gates

| Item | Baseline (before any change) | Final (sample article in the tree) |
|---|---|---|
| `npm run verify` | exit 0 | exit 0 |
| vitest | 31 files, 530 passed, 7 skipped | identical |
| `node --test` scripts | 230 pass, 0 fail | 383 pass, 0 fail (+153, all in `scripts/tests/engine-*.test.mjs`) |
| `check-seo`, `check-jsonld`, `check-links` | OK, 344 pages (preview) | OK, 345 pages (preview) |
| `check-placeholders` | OK, 344 pages, 676 gap keys, 980 sample markers | OK, 345 pages, 678 gap keys, 982 sample markers |
| keyword gate | `OK check-keywords: 319 page(s) checked, 0 hard gap(s), 7 soft gap(s), 0 skipped` | `OK check-keywords: 320 page(s) checked, 0 hard gap(s), 7 soft gap(s), 0 skipped` |
| facts gate | `OK check-facts: 15 fact topic(s), 116 item(s), 16 page(s) with tokens, 2050 file(s) scanned, 199 warning(s)` | `OK check-facts: 16 fact topic(s), 132 item(s), 17 page(s) with tokens, 2051 file(s) scanned, 263 warning(s)` |

Setup needed in a fresh worktree: `fnm exec --using=v24.17.0 npm ci`, then `fnm exec --using=v24.17.0 node scripts/fixtures/generate.mjs` (as in the plan 2 report). The full `verify` ran twice (baseline, final); the baseline took 45 s, the final run was not timed. All unit tests run with `GEMINI_API_KEY` unset.

The 64 new facts WARN lines are all coincidences of three generic values of the new topic (`1.500 euro`, `6 ay`, `%2`) with unrelated hand-typed text elsewhere on the site (37, 26 and 1 lines); the gate's matcher cannot tell them apart. No FAIL.

## 2. Files created

Code, `scripts/engine/` (about 2,500 lines of plain `.mjs`, no new dependency): `util.mjs` (text normalisation, quote attestation, sentence splitting, slugs, Istanbul-time date, `StepStop`), `detect.mjs` (conservative detectors), `gemini.mjs` (REST client with injected fetch, price table, call log, budget stop, one retry), `settings.mjs`, `official-hosts.mjs`, `runs.mjs`, and the steps `pick.mjs`, `research.mjs`, `write.mjs`, `checks.mjs` (deterministic layer), `verify.mjs`, `publish.mjs`, `refresh.mjs`, plus `pipeline.mjs`, `cli.mjs`, `smoke.mjs`.
Data and config: `src/data/engine/settings.json`; `package.json` (scripts `engine`, `engine:smoke`); `.gitignore` (`.engine/`).
Tests: 14 files `scripts/tests/engine-*.test.mjs` (153 tests: util 9, detect 12, gemini 18, settings 7, official-hosts 10, pick 11, runs 5, research 19, checks 18, write 8, verify 11, publish 10, refresh 5, cli 10) and the shared `scripts/tests/engine-fixtures.mjs`. Network and process spawning are injected everywhere; the publish tests use a real temporary git repository with a faked `npm run verify`.
Sample output: the article commit (section 7).

## 3. How to run

Key: `GEMINI_API_KEY` in the environment only (the program never reads a file for it). From the repo root, for model steps:

```
set -a; . ./.env; set +a
fnm exec --using=v24.17.0 npm run engine -- <command> [flags]
```

| Command | What it does | Reads | Writes |
|---|---|---|---|
| `pick [--topic X]` | next open topic of the audit backlog | audit JSON, register, keyword targets, pages | `brief.json` |
| `research [--run ID]` | grounded search, official hosts only, fetch, fact extraction, quote attestation | `brief.json` | `research.json`, `sources/<n>.txt` |
| `write [--run ID]` | writer model drafts frontmatter, body, claims | brief, research, sources | `draft.json` (`draft-rejected.json` after two refusals) |
| `verify [--run ID]` | deterministic checks, independent claim check, one rewrite round | draft, sources | `verify.json` (and `draft.json` after a rewrite) |
| `publish [--run ID]` | write files, `npm run verify`, commit on green or restore on red | all of the above | page, facts, register, keyword row, hub link, `publish.json` |
| `run [--topic X]` | all five in order | | |
| `refresh` | re-check due facts, stamp `checked` or list for a person | facts, sources | facts files, `.engine/needs-person.json` |
| `hosts` | hosts that pages cite but the allow-list does not cover | pages | stdout |
| `status` | runs and where each stopped | `.engine/runs/*/status.json` | stdout |

Flags: `--topic` (audit route, slug or primary term), `--run <id>` (default: latest run), `--mode auto|approval` (this invocation only; give it again on `publish` if it matters there), `--root`. `npm run engine -- --help` lists all of this. `npm run engine:smoke` makes one small real call and prints the model version (run live once: `gemini-flash-latest -> gemini-3.8-flash`, USD 0.0003).
Whole pipeline, approval mode, as used for the sample: `npm run engine -- run --topic /ulkeler/fransa/asgari-ucret/ --mode approval`.
Run folder `.engine/runs/<date>-<slug>/` and call log `.engine/log.jsonl` are git-ignored. The log has one line per model call (step, alias, returned `modelVersion`, token counts, search queries, duration, cost) and one line per refused answer (`event: "rejected"` with the reasons).

## 4. Settings and the official-host list

`src/data/engine/settings.json` (validated on load; unknown keys and bad values are refused with every problem named; writer and verifier must differ; `enabled: false` stops every step):
`enabled` true, `mode` auto, `dailyLimit` 3, `maxUsdPerRun` 1.5, `types` ["guide","fresh"], `blockedTopics` [], `models` { writer `gemini-pro-latest`, verifier `gemini-flash-latest`, research `gemini-flash-latest` }, `companySentence` "" (empty: the page says nothing about the company).

Official hosts, `scripts/engine/official-hosts.mjs`, plain data: 31 suffixes (government, EU, consular, ministry, statistics offices; a suffix matches the host and its subdomains, never a look-alike) and 71 exact hosts (exam and scholarship bodies, national agencies, public student services). Extend it by adding the host to `EXACT_HOSTS` or a leading-dot suffix to `OFFICIAL_SUFFIXES` and committing, so a person decides. Hosts that pages already cite in `sources` are not official by themselves (pages also cite schools, universities and rankings): `npm run engine -- hosts` prints the 143 of 244 cited hosts that the list does not cover, which is where to look for candidates. A dropped host is recorded with its reason in `research.json`.

## 5. Decisions beyond the plan

1. **Slug and fact topic keep the country.** The slug is the path without its family segment (`/ulkeler/fransa/asgari-ucret/` gives `fransa-asgari-ucret`), because the last segment alone (`asgari-ucret`) would collide across countries. Covered by a pick test.
2. **Hub link.** The engine keeps a "Yeni rehberler" list at the end of the hub body and appends one bullet per article (created on the first run). The hub is the country page for `/ulkeler/<country>/...` when it exists (France has no country page, so the sample went to `/ulkeler/`), else the family hub. The hub's `updatedDate` is not changed.
3. **Register and page fields.** Next id is max plus one (R349), never a gap; row `pri` P2, `wave` W7, `type` guide; page `priority` P2, `phase` "3", `template` T09, `line` rehber or sinav; folder by family (`rehber`, `sinav`, `pillars`). `reviewBy` is 60 days after publishing for fresh or ymyl topics, else 120.
4. **Dated banner by the engine.** The writer must not write a "son kontrol" note; `publish` inserts one sentence after the first paragraph ("Son kontrol 11 Kasım 2026: bilgiler resmî kaynaklardan alındı, başvurmadan önce ilgili kurumun sayfasından teyit et."). It is covered by the site gates, not by the claim check.
5. **Research.** The search loop wants 2 official sources (3 for a ymyl topic) and tries a second grounded search once if it has fewer; it stops below 2. Redirect resolving uses `redirect: manual` and reads the Location header only. A URL-context read counts only with status SUCCESS and at least 300 characters, and at most 3 such reads per run. Facts are checked against the facts schema as well as the quote; the whole kept set goes into the facts file.
6. **Verify.** Deterministic layer = `checkDraft` (limits, em-dash, quotes in saved sources, claim coverage, figures outside tokens, the site's own `facts:page` logic and `auditPage` on the rendered draft in a scratch folder, links to built routes only, official external hosts only, outcome promises, company mentions, structure, forbidden words). The verifier sees each claim sentence with its fact tokens already printed and a +-700 character excerpt of the saved source, in batches of 20. The verifier must answer as a different model version than the writer (checked from the returned `modelVersion`). Word count outside 1,100 to 1,800 is only a warning, as on the site.
7. **Publish.** Refuses when `verify.json` is not ok, when the daily limit is reached, when a target file exists, or when the register, keyword-target or hub file has uncommitted changes. On red it restores originals from memory and deletes new files (no `git checkout`), marks the run `stuck` with the gate lines. The engine commit message is `engine: add <path>` plus `run <id>` and carries no co-author line. The model key is removed from the environment of the gate process.
8. **Daily limit** counts commits whose subject starts with `engine: add /` (article commits). The first real run was stopped by this guard because it counted this branch's own development commits ("engine: add the pick step"); fixed with a test.
9. **Refresh** edits only the `checked` date in place (two of the 15 real facts files do not survive a JSON re-serialisation byte for byte), uses no model and no URL-context fallback (a source that blocks plain GET goes to `needs-person.json`), and lists price sheets without fetching them.
10. **Detector fixes after the first real run** (all with tests): digits inside link text, the word "süreç" matching the rule word "süre", and a word inside a fact token key ("minimum-garanti") read as a promise were false alarms. A twice-refused writer answer is kept in `draft-rejected.json`; refusal reasons go to the call log (added after the sample, so the sample's own first-attempt reasons were not recorded).

## 6. Known gaps and concerns

- **The sample page is thin and list-like.** 433 gate words (292 whitespace words) against the 1,100 to 1,800 target, three H2 sections, 15 tokens and the facts table, and three clumsy link sentences ("[Yurtdışı üniversite başvurusu: yol haritası] adımlarını takip edip çalışmaya başladığında, ..."). No check measures readability or whether a link makes sense; the independent reviewer of Stage 2 and the owner will. I did not hand-edit it.
- **Half the evidence is model-rendered.** 9 of 16 facts (sources 3 and 4, `travail-emploi.gouv.fr` and `www.info.gouv.fr`) came through the URL-context tool because a plain GET returned no usable text, so they are `attested: false`, and 10 of the 19 claims point at those two rendered sources. The verifier "supported" them against text that a model produced, which is not independent evidence (inventory risk 2). This is why the page carries `dataGaps: ["engine-review"]`; it must be re-opened by a person against the official pages before the flag is removed.
- **Spelled-out numbers escape the figure detector** ("on sekiz yaşından", "otuz beş saatlik"). Such sentences are still caught by claim coverage (they contain age, hour or rule words) and by the verifier, but there is no dedicated detector.
- **Detectors are heuristics.** `needsClaim` and `promiseSentences` are keyword lists in Turkish; a factual sentence without any listed word needs no claim. The sample showed both false alarms (fixed) and one correct catch ("35 saat" typed by hand). More real runs will move the lists.
- **Not exercised live:** `refresh` (unit tests with fake fetch and a temporary git repository only), the `pdftotext` path (faked; `pdftotext` itself was not run by the engine), the publish rollback on the real tree (proved on temporary repositories; the real publish was green at the first attempt), and `settings.enabled: false` outside tests.
- **Dropped candidates.** `mon-entreprise.urssaf.fr` (an URSSAF simulator) was dropped because only `www.urssaf.fr` is listed; whether to add `.urssaf.fr` is a person's call. One `travail-emploi.gouv.fr` page returned 0 characters and its URL-context read ended with `RECITATION` (empty answer), so it was dropped as unreadable.
- **Hub and register hygiene.** Hub counters or intro text that mention numbers of guides are not updated; the "Yeni rehberler" list sits at the end of the hub body and may need a person's placement. Wave `W7` is new.
- **Production.** The page is held back by `dataGaps` in production; the production build still fails on the missing cookie page (plan 1 finding) and the keyword gate fails 20 existing pages on 2027-01-01 (plan 0 finding). Neither was touched. I did not look at the page on the preview (no deploy).
- **Cost model.** The writer dominates: about USD 0.21 per attempt, 12,000 thinking tokens of 14,000 prompt tokens; both write invocations needed two attempts. A topic that needs a rewrite round adds a few cents.

## 7. The sample run

**Topic.** "fransa da asgari ücret" (Semrush TR volume 6,600; audit effective volume 9,380; audit rank 5 of the open clusters; type `fresh`; path `/ulkeler/fransa/asgari-ucret/`; hub `/ulkeler/`; secondaries "fransa'da asgari ücret {yıl}" and "fransa da asgari ücret ne kadar"). I chose it with `--topic` because it is a fresh-data topic with official sources; the engine's own top pick would have been the guide "ingilizce seviye testi". No page, register row or keyword target owned the term. Run id `2026-11-11-fransa-asgari-ucret`, mode approval.

**Invocations.**
1. `run`: stopped at the daily-limit guard before any model call (decision 8). Fixed and committed.
2. `run`: pick and research succeeded; the write step was refused after its retry with 4 errors: two false alarms on link sentences (digits in link text, "süreç"), one correct catch (`figure-outside-token`: "35 saat" typed by hand) and one false alarm (`promise`, caused by the token key `minimum-garanti-2026`). Detectors fixed with tests, committed.
3. `write` (resumed from the saved research): the first attempt was refused (reasons not logged at that time), the second accepted. `verify`: all supported. `publish --mode approval`: site gate green at the first attempt, commit `37ffab6`.

**Sources found, kept and dropped** (grounded search: 1 round, 2 search queries). Kept 6: `www.service-public.gouv.fr` (2 pages, plain GET, 10,907 and 6,655 characters), `www.insee.fr` (12,152), `code.travail.gouv.fr` (3,212), `travail-emploi.gouv.fr` (1,270, rendered via URL context), `www.info.gouv.fr` (1,520, rendered via URL context). Dropped as not official: `calcul-salaire-brut-en-net.fr`, `mon-entreprise.urssaf.fr`, `www.indy.fr`. Dropped as unreadable: one `travail-emploi.gouv.fr` page (0 characters by GET, URL-context read ended in RECITATION).

**Facts.** 16 extracted, 16 kept, 0 dropped by the schema or the quote check; 7 attested mechanically (quote found in the saved text of a plainly fetched source), 9 `attested: false` (rendered sources). Examples: SMIC hourly gross 12,02 euro (January 2026) and 12,31 euro (June 2026), monthly gross 1.867,02 euro, revaluation %2,41, Mayotte rate, minimum garanti 4,25 euro, penalty 1.500 euro, 6 months' experience threshold for minors. Values are exactly as the engine extracted them; the independent fact review of Stage 2 has not seen them.

**Claims and verdicts.** 19 claims (by source: 3 on source 1, 1 on source 3, 9 on source 4, 6 on source 5). Verifier `gemini-3.8-flash` (alias `gemini-flash-latest`): 19 SUPPORTED, 0 CONTRADICTED, 0 NOT_FOUND. Rewrite rounds: 0.

**Checks that failed along the way:** the daily-limit guard (decision 8), the writer's refused answers (invocation 2: uncovered-sentence twice, figure-outside-token, promise; invocation 3: first attempt, reasons not recorded). No site gate failed in the real publish.

**Models** (returned `modelVersion`): research and fact extraction `gemini-3.8-flash`; writer `gemini-3.1-pro-preview`; verifier `gemini-3.8-flash`.

**Tokens, cost, time per step** (all attempts of the run id, from `.engine/log.jsonl`):

| Step | Model calls | Prompt | Output | Thinking | Tool use | Cost (USD) | Time |
|---|---|---|---|---|---|---|---|
| research | 5 (1 search, 3 URL-context reads, 1 extraction) | 12,264 | 4,624 | 5,937 | 6,187 | 0.0814 | 112 s |
| write | 4 (2 attempts in invocation 2, 2 in invocation 3) | 57,478 | 13,593 | 47,910 | 0 | 0.8530 | 345 s |
| verify | 1 | 8,493 | 1,923 | 0 | 0 | 0.0136 | 14 s |
| publish | 0 | | | | | 0 | 37 s (site gate) |
| total | 10 | | | | | 0.9480 | 471 s of model calls plus the gate |

The successful path alone (research, the two write attempts of invocation 3, verify) cost about USD 0.52 and about 5.5 minutes. Real requests of this stage: 10 for the run plus 1 smoke call, far below the 80 allowed. The key stayed in the environment only (checked: 0 matches of the key value and of key-shaped strings in the working tree, `.engine/` and the history of the branch).

**Page produced.** `src/content/pages/pillars/fransa-asgari-ucret.md` (R349, `dataGaps: ["engine-review"]`, `ymyl: true`, `reviewBy: 2027-01-10`, 6 sources), facts `src/content/facts/fransa-asgari-ucret.json` (16 items), keyword row and register row, inbound link in `src/content/pages/pillars/index.md`. Commit `37ffab6` ("engine: add /ulkeler/fransa/asgari-ucret/", run id in the body).

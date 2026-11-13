# Content engine, quality pass: report

Date: 2026-11-11. Branch `seo-growth` (main tree), from 2af3705. Brief: `.superpowers/sdd/plans-1-2/engine-quality-brief.md`. Nothing was pushed or deployed; no subagent was used.

Status: **code DONE, articles NOT DONE.** The engine changes (points 1 to 3 of the brief) are in, tested, and `npm run verify` is green. Point 4 failed: no article passed the claim check before the model account ran out of credit (`HTTP 402: Your prepayment credits are depleted`), so nothing was published. The France sample was put back as it was (it is still held back by `dataGaps: ["engine-review"]`). Section 4 has the four runs, each with my own read of the draft.

## 1. What changed in the engine

| Brief point | What was built | Where |
|---|---|---|
| 1. pick from the backlog | `pick` reads `backlog_top150_on_mission` in backlog rank order. `--topic` also finds on-mission rows of `all_topics`. It skips topics the backlog marks `covered` or `partial`, `domestic` or off-mission topics, school topics (dil okulu, okul, lise, kolej, college, school) and price topics (fiyat, maliyet, ücretleri, kaç para; "asgari ücret" is allowed). The old ownership checks stay. The settings allow exactly `country-guide, city-guide, university-profile, program, exam, fresh`; `guide`, `university-list`, `language-school-list` and `domestic` are refused. New `--type`. The country and place come from a place table, then the topic, then the competitor URL path, then related pages. A `fresh` topic takes its country from the topic only. Paths: `/ulkeler/<country>/<city>/`, `/ulkeler/<country>/<rest or rehber>/`, `/universite/<country>/<uni>/`, `/rehber/<slug>/`, `/sinavlar/<slug>/`, plus the hub of the country in that family. Planned routes and paths of untracked pages are never proposed. Pages and routes come from git-tracked files only, so nothing links to other agents' uncommitted school pages. | `pick.mjs`, `places.mjs`, `settings.mjs`, `src/data/engine/settings.json` |
| 2. writer | New **outline** step before research. It fetches the competitor URL from the backlog with a plain GET. Only the competitor's headings reach a model; its text is kept for a copy check. It gathers our own data: school pages of the same city (with their price tables), country pages, facts pages and videos of our students in that country. It asks for an outline that follows a per-type list of reader needs (`TYPE_OUTLINES`). The answer is checked mechanically: every competitor heading must be covered or skipped with a reason, own-data ids must be known, at least one "extra" must use our own data when we have any, and there must be 2 to 8 research questions. Research searches for those questions and extracts only facts relevant to students and parents in Türkiye. Fact labels may not hold digits and a value may not be a URL. The writer gets: the outline, the competitor headings, two style references (`almanya-ogrenciyken-calismak.md`, `italya-bologna.md`, or `yok-denkligi.md` for program and exam pages), the correct spelling of the keyword ("Fransa’da asgari ücret") with the search forms to avoid, and paragraph, link and relevance rules. It sees 25 link candidates, own data first. The facts file keeps only the facts the page uses. The outline's videos go into `sections.videos`. | `outline.mjs`, `competitor.mjs`, `research.mjs`, `write.mjs`, `publish.mjs` |
| 3. readability check | Deterministic, in `checkDraft`. It fails a draft when more than half of 3 or more prose paragraphs are one sentence. It fails an internal link whose sentence shares no word stem with the linked page's title, head term or path, outside the link text and without the page's own keyword and country words. It fails a link text that copies the target's title, and the keyword's search form ("fransa da asgari") or a proper name in lower case. A draft needs 2 to 5 internal links (the old minimum was 3). It also fails an 8-word passage copied from the competitor text. | `readability.mjs`, `checks.mjs` |
| infrastructure | `publish --gate-root <worktree>` runs `npm run verify` in a clean worktree. That worktree is moved to the main tree's HEAD and gets exactly the written files, then everything back (red or green); the commit is still made in the main tree. This was needed because the main tree's `npm run verify` fails on another agent's untracked `okullar/els-san-francisco.md` (cardTitle over 40). Writer corrections now see their rejected answer. The writer gets two corrections, and corrections run with `thinkingLevel: low`. A new write invocation resumes from `draft-rejected.json`, and a CONTRADICTED verdict leaves the draft and the reasons there for the next write. | `publish.mjs`, `gemini.mjs`, `verify.mjs`, `cli.mjs`, `pipeline.mjs`, `runs.mjs` |

The safety properties are unchanged: official hosts only, mechanical quote attestation, every factual sentence claimed and checked by a different model, figures only as tokens, gates with rollback, a per-run budget, the key only in the environment, and no em-dash. Added: `www.tum.de` on the official-host list, after I opened it (`curl`: 200, title "Technical University of Munich"). Two TUM subdomains the search returned were dropped and not added (`academics.nat.tum.de`, `develop-v14.www.tum.de`).

Detector fixes found by the real runs, each with a test: "süreci" (process) is not a duration, "yaşam" (life) is not an age, "incele" is advice to check, and a sentence that only points to one of our pages or tools ("... sayfasında topladık", "aracımızla görebilirsin") needs no claim unless it holds a figure, a month or an obligation word.

## 2. Tests and gates

- Tests first, per file. The new test files are `engine-places`, `engine-readability`, `engine-outline`; pick tests were rewritten for the backlog; checks, write, verify, publish, gemini, research, detect, settings and cli were extended. Engine tests: 153 before, 186 now.
- Final `npm run verify`, once, in the clean worktree `../campusglobal-gate` at d449e0a: **exit 0**. vitest 31 files, 530 passed, 7 skipped. `node --test` 416 pass, 0 fail (stage 1 report: 383). `OK check-seo/check-jsonld/check-links: 345 page(s)`, `OK check-keywords: 320 page(s) checked, 0 hard gap(s), 7 soft gap(s)`, `OK check-facts: 16 fact topic(s), 132 item(s) ... 263 warning(s)`. These numbers are identical to the stage 1 final, as expected, since no page was added.
- The main tree's own `npm run verify` fails at `astro check` because of the untracked `src/content/pages/okullar/els-san-francisco.md`, which belongs to another agent and was not touched.
- Key check: 0 matches of the key value in `scripts`, `.engine`, `_bmad-output`, `src` and the diff of my commits, and 0 key-shaped strings.

## 3. Cost and budget

Logged model cost of this pass (price table of `gemini.mjs`, not a bill): **USD 5.06** of the USD 6 allowed. By run: France 2.73, Los Angeles 0.54, New Jersey 0.16, TUM 1.64, a one-call probe of `thinkingLevel: low` 0.001. Then the API answered HTTP 402 (prepaid credits depleted), so no further model call was possible. I do not know the account balance. The 402 means the account held less than my budget, or shared it with other use.

Where the money went: the writer's first attempts on France. Two invocations of three attempts each were refused, mostly for detector false alarms that I then fixed. A writer attempt costs USD 0.13 to 0.32. Its prompt is about 31,000 to 33,000 tokens (sources and style references), and a full-thinking attempt thinks 12,000 to 19,000 tokens. `maxUsdPerRun` was 2.5, then 2.7, for France during the pass (commits say so), and `dailyLimit` was 5. Both are back at 1.5 and 3.

## 4. The four runs

All runs used approval mode for publishing (the publish step was never reached). Run folders are in `.engine/runs/` (git-ignored).

### 4.1 France minimum wage (fresh), `/ulkeler/fransa/asgari-ucret/`

- **Competitor**: https://endlessabroad.com.tr/blog/fransa-asgari-ucret (635 words). It covers what the SMIC is, cost of living and its effect, study options in France, a conclusion, then a related-posts list (Sevilla, Dublin, Toronto).
- **Outline** (5 sections): how much the minimum wage is; how it is calculated and updated; studying and working, meaning how much a foreign student may work and earn; student budget, meaning whether the wage covers living costs; where to check the rules. 4 competitor headings were skipped (the related-posts list). Extras: the yearly hour limit for students (official) and our `/universite/fransa/` page.
- **Sources kept** (6, all plain GET): service-public.gouv.fr F2300 (en, fr), F2713 (foreign students' work), actualites A18916, insee.fr 1375188, campusfrance.org travail-etudiant. **Dropped** as not official: ismacfle.fr, meridiane.fr, info-droits-etrangers.org, skema.edu.
- **Facts**: 11 extracted, 11 attested mechanically, 0 unattested, 0 dropped. They include 12,31 euro hourly gross, 1.867,02 euro monthly gross, 1.477,93 euro net, %2,41 rise, 1 Haziran 2026, **964 saat a year for foreign students (%60 of legal time)**, 482 saat for a six-month stay, 670 and 300 hours for jobs at the university, and the 661,50 euro internship allowance. Compared with the sample: no Mayotte rate, no employer fine, no "minimum garanti", and the student work limit is now in.
- **Claims and verdicts**: the draft that was checked had 31 claims: 29 SUPPORTED, 1 NOT_FOUND, 1 CONTRADICTED. "en az 661,50 euro" was contradicted because the source says "environ" (about). Earlier rounds of the same text gave 4 and then 2 contradictions, for example "Bakanlık" where the source says "le gouvernement". So the verifier finds different things on different calls. A corrected draft exists (`draft.json`, 31 claims, 611 words) but was not verified: the run reached its USD 2.7 cap, then the credits ran out.
- **Cost and time**: USD 2.73. outline 28 s, research 214 s (two invocations), write 796 s (11 calls), verify 57 s (6 calls).
- **My read**: much better than the sample, but not publishable yet. Paragraphs have 3 to 5 sentences, the spelling is correct ("Fransa’da"), the links sit in sentences about their pages, and the student hour limit is there. Still wrong:
  - The first paragraph and the first section repeat the same four figures.
  - The "student budget" section talks about internships and never answers its own question.
  - The "where to check" section is about the employer's declaration to the prefecture.
  - "iki ayı", "iki iş günü": spelled-out numbers, which the figure detector does not catch (known gap).
  - At 611 words it is thin.
  - The thing a student most wants, "964 hours at 12,31 euro is about X a month", cannot be written, because the engine has no derived (calculated) facts.
  - The competitor is weak (635 words, little substance), so the bar to beat it is low. On substance this draft already beats it; an editor would still cut and reorder two sections.

### 4.2 Los Angeles (city-guide, backlog rank 3), `/ulkeler/amerika/los-angeles/`

- **Competitor**: https://academix.com.tr/sehir-rehberi/los-angeles (450 words). It covers getting there, transport in the city, climate, living costs, time difference to Türkiye, and what to see and do.
- **Outline** (6 sections): studying in LA (universities, community college, language schools); living costs and student housing; climate and time difference; transport; student life; the visa. All 6 competitor headings are covered. Extras use our pages `/universite/amerika/community-college/`, `/ulkeler/amerika/vize/` and `/ulkeler/amerika/asgari-ucret/`. No tracked school page exists in LA; the ELS LA page is another agent's uncommitted work and was correctly left out.
- **Sources kept** (4): wagesla.lacity.gov (home, 2024 minimum-wage poster PDF), housing.lacity.gov rent and income limits PDF (2023), huduser.gov HOME rent limits CA 2024 PDF. **Dropped** as not official: ucla.edu (2 hosts), calstatela.edu, lasc.edu, metro.net, govdocs.com, masstransitmag.com, reddit.com. metro.net is the public transit agency and a real candidate for the list; it was not opened and not added.
- **Facts**: 9, all attested: LA minimum wage 17,28, 17,87 and 18,42 dolar (2024 to 2026), plus 6 paid-sick-leave figures. Most of these do not serve a student's city guide.
- **Write**: attempt 1 refused (8 problems, mostly sentences that needed a claim). The correction got HTTP 402. No draft, no verdicts.
- **Cost and time**: USD 0.54. outline 25 s, research 76 s, write 128 s.
- **My read**: there is no draft to judge. The outline is better than the competitor's tourist page for our reader. The evidence base is poor, though: no official source on rents, transport or climate made it in, so the page would be thin where the competitor is concrete. City guides need more official hosts (transit agencies, city portals, census.gov QuickFacts). That is a decision for a person.

### 4.3 New Jersey (country-guide, backlog rank 10), `/ulkeler/amerika/new-jersey/`

- Picked as the top writable country-guide. "ingiltere" and "irlanda" are owned by `/dil-okullari/ingiltere/` and `/dil-okullari/irlanda/` (title match). "amerika eyaletleri" is owned by `/ulkeler/amerika/asgari-ucret/`, which covers "eyalet" in its title or H1, so the engine skipped it.
- **Competitor**: https://academix.com.tr/sehir-rehberi/new-jersey (464 words). It covers why New Jersey, transport, living costs, time difference, climate, and things to do.
- **Outline** (7 sections): where it is and the time; why study there; climate; transport and the trip to New York; living costs; student visa; things to do. Extras use our `/ulkeler/amerika/asgari-ucret/` and `/ulkeler/amerika/vize/`.
- **Sources kept** (4, all nj.gov): minimum-wage press releases for 2025 and 2026, prevailing wage rates, the FY2026 fair market rent PDF. **Dropped**: lsnjlaw.org, njit.edu, njtransit.com.
- **Facts**: 7, all attested: general, small-employer and tipped minimum wages for 2026 and 2027, and the 2024 general rate.
- **Write**: not reached (the credits ran out). Cost USD 0.16. outline 29 s, research 76 s.
- **My read**: no draft. A US state is a weak "country guide" for this site's reader; the backlog type fits the competitor's page, not our audience. If this topic is kept, the page needs transit and housing sources the list does not have yet.

### 4.4 Technical University of Munich (university-profile, backlog rank 9), `/universite/almanya/munih-teknik-universitesi/`

- **Competitor**: https://elt.com.tr/almanyada-universite-egitimi/munih-teknik-universitesi (3,771 words, 20 headings). It covers admission, bachelor and master applications, English programs, programs and fees, facilities, partnerships, housing, orientation, campus life, canteens, sport, health, music, a Munich city guide and a map.
- **Outline** (5 sections): programs and English programs; applying from Türkiye; dates; fees and cost of living in Munich; campus life. 12 competitor headings were skipped with reasons (facilities, canteens, sport and similar, judged not decisive for an applicant). Extras: our YKS program finder (`/araclar/yks-ile-almanya-tercih-robotu/`), our NC calculator, and the new non-EU tuition fees from TUM's own pages. Videos: 2 of our students in Germany.
- **Sources kept** (6, all www.tum.de): tuition, fees and financial aid (en and de), study financing, refunds, a scholarship PDF. **Dropped**: academics.nat.tum.de, develop-v14.www.tum.de (not on the list).
- **Facts**: 19, all attested: non-EU tuition of 2.000 to 3.000 euro (bachelor) and 4.000 to 6.000 euro (master) a semester, and the announced rise to 2.300 to 3.400 and 4.600 to 6.800 euro. Also the semester fee (97,00 euro in Munich, Garching and Weihenstephan; 82,00 euro in Straubing), enrolment deadlines (15 Mart, 15 Eylül, 15 Şubat, 15 Ağustos), and scholarships (500 to 1.800 euro, Deutschlandstipendium 300 euro).
- **Claims and verdicts**: 21 claims. Round 1: 18 SUPPORTED, 3 NOT_FOUND, which went to one rewrite round. Round 2: 20 SUPPORTED, 1 CONTRADICTED: "2027 kış döneminden itibaren", where the source says winter semester 2027/28. The draft was refused and its correction was not attempted (no credit left).
- **Cost and time**: USD 1.64. outline 34 s, research 77 s, write 341 s (6 calls over two invocations), verify 38 s plus a 27 s rewrite.
- **My read**: the most useful of the four. It has real figures a Turkish applicant needs and that the competitor page mostly lacks or has out of date (the new non-EU fees), and our own tools are placed where they help. Paragraphs read naturally. It is still not publishable:
  - The intro calls TUM "prestijli", a world-ranking leader that hosts "thousands of students every year", and the programs section repeats the ranking claim. None of these sentences has a source or a claim, because they hold no rule word or figure, so neither the deterministic layer nor the verifier ever saw them. This is the clearest example that the claim detector misses plain factual statements.
  - "on dört günlük süre" is a spelled-out number (known gap).
  - The admission section is thin: the sources held no admission-requirement page.
  - It is 836 words against the competitor's 3,771.

## 5. Honest summary and what I would do next

- Points 1 to 3 work, are tested, and showed their worth on real runs. The new check fails the old sample on all three named problems (test `engine-readability.test.mjs`, built from the sample's own paragraphs). The drafts it let through read like edited Turkish rather than a list of facts.
- Point 4 failed: 0 of 4 articles published. Two reasons. First, my early detector false alarms cost the France run about USD 1.5 before I fixed them. Second, the account's credit ran out at USD 5.06 logged, below the USD 6 allowed.
- Gaps I see now, in order of risk:
  1. A plain factual sentence without a rule word or figure needs no claim, so TUM's unsourced ranking and size claims passed every check. A broader claim rule (any sentence naming a place, institution or ranking) would close this, but it raises writer cost.
  2. The verifier is not stable from call to call (4, 2, then 1 contradiction on near-identical text).
  3. There are no derived facts, so "how much a student earns" cannot be stated.
  4. The official-host list lacks city sources (transit agencies, city portals); `metro.net` and `njtransit.com` are candidates a person should open.
  5. Spelled-out numbers escape the figure detector.
  6. Writer prompts are about 32,000 tokens; trimming the sources to the passages the outline needs would cut cost.
- To finish point 4 once credit is back, from the repo root: `npm run engine -- write --run <id>` resumes each refused draft (France and TUM start from `draft-rejected.json`). Then run `verify --run <id>`, then `publish --run <id> --mode approval --gate-root ../campusglobal-gate`. Los Angeles resumes from its refused first attempt, and New Jersey starts at `write`. Each finished run needs about USD 0.2 to 0.8. The France sample must be removed again before its replacement can publish; the revert of 9b77200 shows how.
- Left in place: the git worktree `../campusglobal-gate` (detached at d449e0a, with node_modules), which the next publish needs. `git worktree remove ../campusglobal-gate` deletes it.

## 6. Commits (branch `seo-growth`)

aac9c1c pick from the backlog and write from an outline (also commits the backlog .json/.md that pick reads); 9b77200 remove the sample for the re-run; then engine fixes found by the runs: writer corrections and false alarms, link candidates, today's date in prompts, resume from a rejected answer, contradictions back to the writer, lighter corrections and tool pointers; d449e0a restore the sample and the settings; plus this report.

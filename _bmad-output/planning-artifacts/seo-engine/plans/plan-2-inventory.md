# Plan 2 inventory: fresh-data pages

Date of data: 2026-11-10. Scope: read-only groundwork for "Plan 2" (design `2026-11-10-seo-buyume-tasarimi.md` section 4.2 and section 5 item 2). No file under `src/`, `scripts/` or `public/` was changed. Everything below is observed (a command, a file line or an opened page) unless it is marked "my inference".

Conventions used in this file:
- `S` = year-collapsed summed volume of a keyword family: year variants of one query ("... 2023", "... 2024") count once, as the largest of them. Distinct spellings of one intent ("almanya asgari ücret", "almanya'da asgari ücret") still count separately, so `S` is an upper bound on unique searches, not a forecast. Raw sums (all year variants added) are given where they differ a lot.
- `KD` and volume are Semrush TR (2026-11-09) values of the exact keyword string, taken from `universe.json` (25,763 rows, shape `{ "<keyword>": { v, kd, intent, pos: {domain: rank}, url: {domain: url} } }`). `pos` only covers the 9 competitor domains and campusglobal.com.tr in the export, so a query nobody ranks for is not in the pool (see Part D).
- "Opened" means the page text was read in this session on 2026-11-10 (curl with a browser User-Agent, `pdftotext`, or the user's Chrome for pages that block curl). Quotes are verbatim in the source language.

---

## 0. Summary for the plan writer

Proposed first 10 pages (details in A.4 and Part B):

| # | Topic | Proposed URL | Primary keyword (volume, KD) | Family S | Source opened |
|---|---|---|---|---|---|
| 1 | Pasaport ücretleri (harç, defter bedeli) | `/rehber/pasaport-ucretleri/` | pasaport ücretleri (74,000, KD71) | 504,160 | NVİ 2026 table, GİB brochure |
| 2 | ABD asgari ücret | `/ulkeler/amerika/asgari-ucret/` | amerika asgari ücret (6,600, KD19) | 27,340 | DOL (via Chrome) |
| 3 | YLSY / 1416 Bursları | `/yuksek-lisans/burslar/ylsy/` | ylsy (12,100, KD21) | 26,440 | MEB, YYEGM |
| 4 | IELTS ücret ve tarihler | `/sinavlar/ielts/ucret-ve-tarihler/` | ielts sınav ücreti (5,400, KD11) | 20,540 | IDP TR, British Council TR |
| 5 | TOEFL ücret ve tarihler | `/sinavlar/toefl/ucret-ve-tarihler/` | toefl sınavı ücreti (4,400, KD20) | 18,810 | ETS fee JSON |
| 6 | Almanya asgari ücret | `/ulkeler/almanya/asgari-ucret/` | almanya asgari ücret (8,100 as "... 2025", KD21) | 13,180 | BMAS |
| 7 | Erasmus+ başvuru ve hibe tutarları | `/rehber/erasmus/` | erasmus başvuru (5,400, KD26) | 12,990 (fact-type), 83,420 (whole erasmus pool) | TR National Agency 2026 handbook |
| 8 | Öğrenci vizesi ücretleri, ülke ülke | `/rehber/ogrenci-vizesi-ucretleri/` | öğrenci vize ücreti (320, KD27) | 10,640 (CG-country visa-fee strings) | GOV.UK, ICE, diplo.de, Italian consulate, EU |
| 9 | İngiltere asgari ücret | `/ulkeler/ingiltere/asgari-ucret/` | ingiltere asgari ücret (3,600, KD17) | 9,870 | GOV.UK |
| 10 | Work and Travel resmî harçlar ve tarihler (feeds the two existing pages) | `/work-and-travel/fiyatlar/` and `/work-and-travel/basvuru-takvimi/` (no new URL) | work and travel fiyatları (1,900, KD9) | 8,020 | ICE; State Dept (date chart is a 404) |

Reserve (next in volume): Fulbright 10,650; Fransa asgari ücret 10,140; Jean Monnet 7,550; DAAD 6,660 (existing page `/ulkeler/almanya/burslar/` owns "daad bursu"); SAT fee and dates 3,540 (SAT page already prints 68 / 43 / 38 USD).

Data-only pilots on existing pages (no new URL, large reuse): Germany proof of funds 992 / 11.904 / 1.091 euro (40 content files), UK visa fee and IHS (13 content files), Stipendium Hungaricum amounts and calendar.

Five findings the plan should not miss:
1. The design's "pasaport ücreti kümesi tek başına 1,3M aylık arama" is a raw sum: 975 keywords containing "pasaport", year variants added up (`page-keyword-map.json` meta, and my recount: raw 1,295,870). Year-collapsed it is 702,890 for all passport strings and 504,160 for fee strings. Head terms have KD 59 to 71 and the competitors in the pool rank 19 to 52 for them.
2. Student-visa-fee demand per country is almost nil: the Keyword Magic export seeded on "öğrenci vizesi" has 88 fee or date rows summing 1,390 volume, each "{ülke} öğrenci vizesi ücreti" at 20 to 30. The 10,640 figure comes mostly from year-labelled tourist-type strings ("ingiltere vize ücreti 2022" 1,600, "almanya vize ücreti 2024" 1,600, "amerika vize ücreti 2023" 1,300).
3. Living-cost queries are tiny in this pool: 24 families summing 750 ("almanya da öğrenci yaşam masrafları" 30). Germany rent is 8,260 across 24 strings, intent partly "kiralık ev" listings.
4. Source facts that change the data model: IELTS fee differs by provider (British Council 12000 TRY vs IDP TL 12,210); NVİ province mirrors disagree (Zonguldak 2.860,50 vs Edirne 2.806,50 for 6 months); the 992 euro "valid from" is 1.7.2024 in the embassy Merkblatt and "since January of 2025" at DAAD; the State Department Summer Work Travel date chart links are 404.
5. No mechanism exists today to let Markdown, frontmatter or FAQ JSON read a value from a data file (C.5). The fee tables are hand-typed in 26 pages, 13 FAQ files and `src/data/budgetPresets.ts`.

---

## Part A. Demand

### A.0 Method

- Pool: `data/universe.json`, 25,763 keywords. I grouped keywords with regexes in a node script (not committed), collapsed year variants by stripping `20\d\d` and taking the maximum volume, and read ownership from `src/data/seo/keyword-targets.json` (300 pages) and `src/content/pages/**`.
- Cross-checks: `data/page-keyword-map.json` `uncovered_clusters` (the audit already proposes some of these routes), and the Keyword Magic exports in `data/*keyword-magic*.csv` for the seeds "öğrenci vizesi" and "work and travel".
- `00-semrush-synthesis.md` lists the cluster "Pasaport/harç" as 985 keywords, 1,30M volume, median KD 46, and "Maliyet/asgari ücret" as 904 keywords, 375K. Both are raw sums.

### A.1 Family ranking (fact-type families, year-collapsed)

| Rank | Family | Keywords | Raw sum | S (collapsed) | Median KD | Existing owner |
|---|---|---|---|---|---|---|
| 1 | Pasaport ücreti/harcı/defter bedeli/fiyatı | 650 | 1,093,290 | 504,160 | 59 | none |
| 2 | Asgari ücret, all countries | 451 | 331,330 | 197,620 | 22 | none |
| 2a | of which CG countries (21 named) | 120 families | 171,350 | 95,090 | n/a | none |
| 3 | Erasmus (whole pool) | 296 | 83,450 | 83,420 | 17 | none (only mentions in `yl/burslar.md`) |
| 3a | of which fact-type (başvuru, şartlar, hibe, tarih, ücret) | 66 | 12,990 | 12,990 | 16 | none |
| 4 | Work and Travel (whole pool) | 198 | 38,710 | 38,120 | 9 | `/work-and-travel/` etc. |
| 4a | of which fee and date strings | 35 | 8,610 | 8,020 | 6 | `/work-and-travel/fiyatlar/` (1,900), `/work-and-travel/basvuru-takvimi/` (590, `year: true`) |
| 5 | Visa-requirement lists ("vize istemeyen ülkeler", "malta vize istiyor mu") | 70 | 36,690 | 36,690 | 18 | none; tourism intent |
| 6 | YLSY / MEB 1416 | 59 | 43,780 | 26,440 | 33 | `/rehber/yurtdisi-universite-burslari/` holds "ylsy bursu", "ylsy başvuru" as secondaries |
| 7 | IELTS fee, date, apply | 54 | 27,840 | 20,540 | 15 | `/sinavlar/ielts/` owns "ielts"; no fee or date page |
| 8 | TOEFL fee, date, apply | 39 | 23,890 | 18,810 | 13 | `/sinavlar/toefl/` owns "toefl"; no fee or date page |
| 9 | Salaries by profession abroad | 144 | 13,240 | 13,240 | 17 | none |
| 10 | Fulbright | 25 | 10,650 | 10,650 | 33 | none |
| 11 | Student/tourist visa fee strings for CG countries | 45 | 11,520 | 10,640 | 18 | per-country `/ulkeler/{c}/vize/` own "öğrenci vizesi" heads; Italy and Poland pages list "... öğrenci vizesi ücreti" as secondary |
| 12 | Germany rent | 24 | 8,260 | 8,260 | 13 | none |
| 13 | Jean Monnet | 22 | 7,550 | 7,550 | 24 | none |
| 14 | DAAD | 21 | 6,660 | 6,660 | 21 | `/ulkeler/almanya/burslar/` owns "daad bursu" (880) |
| 15 | SAT fee, date | 15 | 3,540 | 3,540 | 8 | `/sinavlar/sat/` owns "sat" (22,200) |
| 16 | PTE fee, date | 13 | 2,430 | 2,430 | 16 | none |
| 17 | TestDaF, Goethe, telc, ÖSD fee/date | 16 | 2,490 | 2,490 | 13 | `/sinavlar/testdaf-dsh/`, `/sinavlar/telc/`; Goethe is R202 (`new`) |
| 18 | Duolingo fee | 5 | 2,460 | 2,460 | 30 | none |
| 19 | Chevening | 7 | 1,720 | 1,720 | 18 | `/yuksek-lisans/ingiltere/chevening-bursu/` (`year: true`) |
| 20 | DSU (Italy) | 8 | 1,270 | 1,270 | 17 | `/universite/italya/dsu-bursu/` (`year: true`) |
| 21 | Bloke hesap | 9 | 1,920 | 1,920 | 13 | `/ulkeler/almanya/bloke-hesap/` owns "almanya bloke hesap" (170) |
| 22 | Stipendium Hungaricum | 6 | 680 | 680 | 31 | `/universite/macaristan/stipendium-hungaricum/` (`year: true`) |
| 23 | Student living cost strings (yaşam maliyeti, aylık gider, ...) | 24 | 750 | 750 | 10 | `/ulkeler/{almanya,amerika,ingiltere,italya}/yasam-maliyeti/` |

Families above 2,000 that are not in the brief's list: visa-requirement lists (36,690), salaries by profession (13,240), Germany rent (8,260), `yurtdışı çıkış harcı` (3,090, part of rank 1), Duolingo (2,460), PTE (2,430). Out-of-scope domestic families that would otherwise top the list: ALES, YDS, ÖSYM (314 keywords, S 247,640; head "ales" 49,500, "ales ne zaman" 40,500) and MEB school "bursluluk sınavı sonuçları" (head 60,500). The audit already classes such rows as `excl:domestic` (685 keywords, 196,510 volume in `page-keyword-map.json` meta).

### A.2 Family detail (top strings, exact volume and KD, who ranks)

**Passport fees (rank 1).** Exact strings (volume, KD; best competitor rank for that exact string):
- `pasaport ücretleri` 74,000, KD71 (endlessabroad #19, icesturkey #44, atlasedu #52)
- `pasaport ücreti` 49,500, KD70 (onedu #28, icesturkey #35)
- `pasaport fiyatları` 40,500, KD59 (onedu #5, global-yurtdisiegitim #43)
- `10 yıllık pasaport ücreti 2025` 33,100, KD58; `... 2024` 33,100, KD54; `... 2026` 27,100, KD54
- `pasaport ücretleri 2026` 27,100, KD33 (onedu #5); `pasaport ücreti 2026` 14,800, KD50
- `yeşil pasaport ücreti` 22,200, KD57; `bordo pasaport ücreti` 14,800, KD71
- `pasaport harcı ödeme` 22,200, KD72; `pasaport defter bedeli ödeme` 14,800, KD71
- `pasaport yenileme ücreti` 12,100; `pasaport harcı` 8,100 (KD66); `5 yıllık pasaport ücreti` 6,600
- Year labels in the fee family (raw volume by label): 2021 38,940; 2022 49,730; 2023 144,220; 2024 182,350; 2025 120,460; 2026 120,480; no 2027 string yet.
- The official NVİ table has no 5-year row (B.1), although "5 yıllık pasaport ücreti" strings exist (6,600 plus year variants).
- Ownership: no page in `keyword-targets.json` or `src/content/pages/**` states a passport fee (grep of "pasaport" with ücret/harç/TL found no figure).

**Minimum wage (rank 2).** CG-country S by country (distinct strings, years stripped): Amerika 27,340; Almanya 13,180; Fransa 10,140; İngiltere 9,870; İsviçre 7,870; Belçika 4,350; Polonya 4,240; İtalya 3,810; Hollanda 2,980; Kanada 2,400; Avustralya 1,410; İrlanda 1,400; İspanya 1,390; Avusturya 1,330; Macaristan 1,300; Malta 880; Litvanya 720; Yeni Zelanda 480. Non-CG countries (Norveç 14,800, Azerbaycan 5,400, Bulgaristan 3,600, Japonya 3,600, ...) add about 102,530.
- Exact strings: Amerika `amerika asgari ücret` 6,600 KD19 (endlessabroad #15), `abd asgari ücret` 2,900, `amerika da asgari ücret ne kadar` 2,900. Almanya: the un-dated string is not in the pool; the largest are `almanya asgari ücret 2025` 8,100 KD21 (endlessabroad #36), `almanya'da asgari ucret 2023` 2,400, `almanya 2024 asgari ücret` 480. İngiltere: `ingiltere asgari ücret` 3,600 KD17 (global-yurtdisiegitim #4), `ingiltere asgari ücret 2026` 1,300.
- Raw CG volume by year label: 2021 11,590; 2022 38,850; 2023 36,310; 2024 15,640; 2025 12,220; 2026 5,460 (demand is decaying on old labels; the un-labelled strings carry the current demand).
- Audit view: `page-keyword-map.json` already has `/ulkeler/amerika/asgari-ucret/` (eff 16,110, ev 2,004), `/ulkeler/almanya/asgari-ucret/` (eff 10,040), `/ulkeler/fransa/asgari-ucret/`, `/ulkeler/ingiltere/asgari-ucret/`, `/ulkeler/isvicre/asgari-ucret/` as `country-topic` clusters, and `10-mevcut-sayfa-denetimi.md` item 6 gives the weighting "niyeti göçmen/iş piyasası olduğu için EV ağırlığını 0,15 yaptım" (my reading: the audit rated the intent as weak for CG).
- Ownership: none. Germany's 13,90 euro appears only as a side fact (C.6).

**Student visa fees (rank 11).** Largest strings: `ingiltere vize ücreti 2022` 1,600 KD21 (academix #57), `almanya vize ücreti 2024` 1,600 KD13 (academix #46), `amerika vizesi ne kadar` 1,300 KD34, `amerika vize ücreti 2023` 1,300, `amerika vize başvuru ücreti` 720, `kanada vize ücreti` 590, `avustralya vize ücreti` 390, `irlanda vize ücreti` 210. Student-specific strings: `öğrenci vize ücreti` 320 KD27 (icesturkey #47), `öğrenci vizesi kaç tl` 210, `öğrenci vizesi ne kadar` 210; "{ülke} öğrenci vizesi ücreti" is 20 to 30 each in `data/renci_vizesi_keyword-magic_tr_2026-11-09.csv`. Schengen strings (30,640 for all "schengen") are mostly definitions ("schengen" 12,100, "schengen vizesi nedir" 9,900), not fees. No Canada, Ireland, Malta or Netherlands visa page exists; Italy and Poland pages carry "öğrenci vizesi ücreti" as secondary (`keyword-targets.json`, `/ulkeler/italya/vize/`, `/ulkeler/polonya/vize/`).

**Blocked account (rank 21).** `bloke hesap` 590 KD16, `bloke hesap nasıl açılır` 390, `bloke hesap nedir` 260, `sperrkonto` 170, `almanya bloke hesap` 170 KD14, `almanya bloke hesap miktarı` 30. Owner: `/ulkeler/almanya/bloke-hesap/` (R030, T09, `ymyl: true`, `reviewBy: 2027-02-01`). Low demand, but its figure is repeated in 40 files.

**Exams.**
- IELTS (S 20,540; fee-only about 10.3k, date/apply about 9.9k): `ielts sınav ücreti` 5,400 KD11; `ielts sınav tarihleri` 2,900 KD20; `ielts sınavı ne zaman` 2,900; `ielts ücreti` 1,600; `ıelts ne zaman` 1,300; `ielts fiyat` 1,000; `ielts ne kadar` 720; `ielts kaç tl` 590. Competitors on exact strings: global-yurtdisiegitim #3 to #6, elt #6 to #12, academix #7 to #9 (academix's ranked pages carry "2026 sınav tarihleri ve ücretleri" in the URL). Audit routes `/sinavlar/ielts/ucret/` (eff 9,800) and `/sinavlar/ielts/takvim/` (eff 10,500).
- TOEFL (S 18,810; fee-only about 11.6k, date about 7.1k): `toefl sınavı ücreti` 4,400 KD20; `toefl sınav ücreti` 3,600 KD17; `toefl sınavı ne zaman` 2,400; `toefl ücreti` 1,600; `toefl sınav tarihleri` 1,300. academix ranks #1 for both fee strings.
- SAT: `sat sınav ücreti` 590 KD10; `sat tarihleri` 480; `sat başvuru` 390; `sat sınavı ne zaman` 390. Total 3,540.
- TestDaF 540 total ("testdaf sınav ücreti" 140), Goethe 230, telc 1,610 ("telc sınav ücreti" 720 KD6), ÖSD ("ösd sınav tarihleri" 590), PTE 2,430 ("pte sınav ücreti" 480), Duolingo ("duolingo ücretli mi" 1,600, app intent).
- Ownership: the exam pages carry the head terms ("ielts" 22,200, "toefl" 18,100, "sat" 22,200, "testdaf" 2,400). Their cost rows for the exam fee are `null` today for IELTS and TOEFL (C.6).

**Scholarships.**
- YLSY (S 26,440): `ylsy` 12,100 KD21 (endlessabroad #10, icesturkey #25), `ylsy başvuru` 2,900 KD35 (onedu #1), `ylsy bursu` 1,600, `meb ylsy` 1,600, `ylsy duyuru` 1,300, `ylsy başvuru tarihleri` 590. Audit item 1 of the top-30 fixes already recommends making `ylsy` the primary of `/rehber/yurtdisi-universite-burslari/`.
- DAAD 6,660: `daad` 4,400 KD35, `daad bursu` 880 KD16 (global-yurtdisiegitim #1). Fulbright 10,650 (`fulbright` 5,400 KD63, icesturkey #11). Jean Monnet 7,550 (`jean monnet bursu` 3,600 KD31). Chevening 1,720 (`chevening bursu` 880). DSU 1,270 (`dsu` 480; campusglobal already ranks #39 for it). Stipendium Hungaricum 680 (`stipendium hungaricum` 260).
- Erasmus: whole pool 83,420 (`erasmus` 22,200 KD46 ef #1; `erasmus nedir` 14,800; `erasmus başvuru` 5,400 KD26 ef #2; `erasmus şartları` 2,400; `erasmus hibesi ne kadar` 480; `erasmus bursu ne kadar` 90; `erasmus staj hibesi` 70). Grant-amount strings are small; the volume is in the guide intent. ef.com.tr (a language-school brand) holds #1 and #2. Audit cluster `/rehber/erasmus/` (kind `spec`, eff 52,720, ev 8,531).

**Work and Travel.** `work and travel fiyatları` 1,900 KD9 (elt #1), `work and travel fiyat` 1,600, `work and travel ücretleri` 1,000, `work and travel tarihleri` 590 KD8 (elt #2, endlessabroad #24), `work and travel başvuru` 590, `work and travel ücreti` 260. Keyword Magic seed export: 78 fee/date rows summing 8,810. Both pages exist: `/work-and-travel/fiyatlar/` (T06, `dataGaps: ["price-matrix"]`, so not built in production) and `/work-and-travel/basvuru-takvimi/` (T07, `year: true`, title "Work and Travel tarihleri 2027").

### A.3 What the audit and the register already say (to avoid planning twice)

- `page-keyword-map.json` `uncovered_clusters` already holds routes for: `/sinavlar/ielts/ucret/`, `/sinavlar/ielts/takvim/`, `/sinavlar/toefl/ucret/`, `/sinavlar/toefl/takvim/`, `/sinavlar/sat/takvim/`, `/sinavlar/pte/`, `/sinavlar/duolingo/ucret/`, `/ulkeler/{amerika,almanya,fransa,ingiltere,isvicre}/asgari-ucret/`, `/ulkeler/amerika/fulbright-bursu/`, `/ulkeler/almanya/daad-bursu/`, `/rehber/erasmus/`, `/ulkeler/almanya/ev-kiralari/`. The audit route `/ulkeler/almanya/daad-bursu/` would collide with `/ulkeler/almanya/burslar/` (primary "daad bursu" in `keyword-targets.json`).
- `src/data/register.json` (238 rows, fields `id, pri, wave, country, path, status, type, headTerm`) has no row for passports, minimum wage, Erasmus or exam fee pages. Exam rows: R015 imat, R016 tolc, R121 testdaf (exists), R122 telc, R180 ielts (exists), R181 toefl (exists), R182 sat (exists), R202 `/sinavlar/goethe/` (new), R235 `/araclar/sinav-puani-donusturucu/`. `check-seo.mjs:233-235` makes planned register heads own their term, so a new page must not reuse them.

### A.4 Proposed first 10 pages

URL conventions observed in `keyword-targets.json` (300 paths): `/ulkeler/{ülke}/{konu}/` (35), `/rehber/{slug}/` (23), `/sinavlar/{sınav}/` (10), `/work-and-travel/{konu}/`, `/yuksek-lisans/burslar/...`, price pages end in `/fiyatlar/`. No year in any path today; `keyword-targets.json` expresses the year with `"year": true` (22 pages).

| # | Page | URL | Primary | Secondary (candidate) | New or existing |
|---|---|---|---|---|---|
| 1 | Pasaport ücretleri | `/rehber/pasaport-ucretleri/` | pasaport ücretleri | pasaport ücreti, pasaport harcı, 10 yıllık pasaport ücreti, pasaport defter bedeli, yurt dışı çıkış harcı | new |
| 2 | ABD asgari ücret | `/ulkeler/amerika/asgari-ucret/` | amerika asgari ücret | abd asgari ücret, amerika da asgari ücret ne kadar | new |
| 3 | YLSY (1416 Bursları) | `/yuksek-lisans/burslar/ylsy/` | ylsy | ylsy başvuru, ylsy bursu, meb ylsy, ylsy başvuru tarihleri | new; moves "ylsy bursu"/"ylsy başvuru" off `/rehber/yurtdisi-universite-burslari/` |
| 4 | IELTS ücret ve tarihler | `/sinavlar/ielts/ucret-ve-tarihler/` | ielts sınav ücreti | ielts sınav tarihleri, ielts ücreti, ielts sınavı ne zaman, ielts kaç tl | new child of `/sinavlar/ielts/` (audit split ucret/takvim; one page keeps one data file) |
| 5 | TOEFL ücret ve tarihler | `/sinavlar/toefl/ucret-ve-tarihler/` | toefl sınavı ücreti | toefl sınav ücreti, toefl sınavı ne zaman, toefl sınav tarihleri | new child of `/sinavlar/toefl/` |
| 6 | Almanya asgari ücret | `/ulkeler/almanya/asgari-ucret/` | almanya asgari ücret | almanya'da asgari ücret, almanya asgari ücret kaç euro | new |
| 7 | Erasmus | `/rehber/erasmus/` | erasmus başvuru | erasmus şartları, erasmus hibesi ne kadar, erasmus plus | new |
| 8 | Öğrenci vizesi ücretleri | `/rehber/ogrenci-vizesi-ucretleri/` | öğrenci vize ücreti | öğrenci vizesi kaç tl, öğrenci vizesi ne kadar, almanya vize ücreti, ingiltere vize ücreti | new; must not take "italya öğrenci vizesi ücreti" or "polonya öğrenci vizesi ücreti" (secondaries of country pages) |
| 9 | İngiltere asgari ücret | `/ulkeler/ingiltere/asgari-ucret/` | ingiltere asgari ücret | ingiltere de asgari ücret ne kadar, ingiltere asgari ücret aylık | new |
| 10 | Work and Travel resmî harçlar ve tarihler | existing `/work-and-travel/fiyatlar/`, `/work-and-travel/basvuru-takvimi/` | work and travel fiyatları (existing) | work and travel tarihleri (existing) | data feed to existing pages |

Pages 2, 6 and 9 share one template and one data schema (hourly rate, currency, valid-from, next scheduled change, source), so they cost one design.

---

## Part B. Official sources (opened 2026-11-10)

For every topic: URL, verbatim figure, applies-from as stated by the source, change pattern. "Not opened" is stated where a source blocked access.

### B.1 Passport fees (Turkey)

- Source: NVİ (Nüfus ve Vatandaşlık İşleri Genel Müdürlüğü, İçişleri Bakanlığı), province directorate pages on `nvi.gov.tr`. Opened: `https://nvi.gov.tr/edirne/2026-yili-harc-ve-hizmet-bedelleri`. Header of the table on that page: `2026 Yılı Harç ve Hizmet Bedelleri` and `01.01.2026`.
- Verbatim table (columns Süre, Harç Bedeli, Defter Bedeli, Toplam), heading `UMUMA MAHSUS PASAPORT HARÇ VE DEFTER BEDELİ`:
  - `6 Ay | 2.806,50 TL | 1.351,00 TL | 4.157,50 TL`
  - `1 Yıl | 4.103,00 TL | 1.351,00 TL | 5.454,00 TL`
  - `2 Yıl | 6.698,50 TL | 1.351,00 TL | 8.049,50 TL`
  - `3 Yıl | 9.516,00 TL | 1.351,00 TL | 10.867,00 TL`
  - `10 Yıl | 13.410,40 TL | 1.351,00 TL | 14.761,40 TL`
  - `Hususi (Yeşil) Pasaport | - | 1.351,00 TL | 1.351,00 TL`
- Same numbers on `https://www.nvi.gov.tr/samsun/2026-yili-basvuru-ucretleri` (page date `02.01.2026`; also `Hizmet (Gri) Pasaportu | Görev Süresince | - | 1.351,00 ₺` and `Uluslararası Aile Cüzdanı Bedeli 1.202,00 ₺`).
- Conflict: `https://nvi.gov.tr/zonguldak/harc-ve-hizmet-bedelleri` prints `6 Ay | 2.860,50TL | 1.351,00 TL | 4.157,50 TL` (2.860,50 + 1.351,00 does not equal 4.157,50, so 2.806,50 is the consistent value; I treat the Zonguldak cell as a typo).
- Change pattern: `https://www.nvi.gov.tr/istanbul/pasaport-islemleri` says `*Harç ve pasaport defter ücretleri her yıl Ocak ayında Maliye Bakanlığınca belirlenir.` and `Maliye Bakanlığınca her yıl belirlenen pasaport defter bedelinin ödenmesi.` Annual, 1 January. I saw no 2027 table on the pages opened.
- There is no 5-year row; demand strings for "5 yıllık pasaport" have no official counterpart on these pages.
- Not opened: the national (non-province) NVİ page, the Resmî Gazete tebliğ with the revaluation rate.
- Exit fee (adjacent): GİB brochure "Yurt Dışına Çıkış Harcı", `Mükellef Hizmetleri Daire Başkanlığı Mayıs/2026 Yayın No: 608` (PDF at `https://cdn.gib.gov.tr/api/gibportal-file/file/getFileResources?objectKey=arsiv%2Fonceki-dokumanlar%2F2026_Yurt_Disina_Cikis_Harci.pdf`): `Yurt dışına çıkış yapan Türkiye Cumhuriyeti vatandaşlarından alınacak harç tutarı 2026 yılı için 1.250 TL'dir.` and `Yeniden değerleme oranında artırılmak suretiyle hesaplanan harcın uygulanacağı yılın ocak ayının onuncu günü sonuna kadar yapılan yurt dışına çıkışlarda, bir önceki yılın sonu itibarıyla geçerli tutar üzerinden harcın ödenmiş olması durumunda, ödenmiş harç tutarı ile işlem yapılacak ve bu harç ödemeleri için fark istenmeyecektir.` The word "ÜCRETSİZDİR" on the cover refers to the brochure, not the fee. Students are not exempt: `öğrenciler de dahil olmak üzere yurt dışına çıkış yapan her Türkiye Cumhuriyeti vatandaşından yurt dışına çıkış harcı alınmaktadır.` Annual, revaluation rate, 1 January.

### B.2 IELTS fee and dates (Turkey)

- IDP Türkiye, `https://ielts.idp.com/turkey/about/book-ielts-test` (HTTP `date: Tue, 10 Nov 2026`). Verbatim block `IELTS Sınav Ücretleri`: `IELTS Academic | TL 12,210`, `IELTS General Training | TL 12,210`, `IELTS Academic UKVI | TL 13,500`, `IELTS General Training UKVI | TL 13,500`, `IELTS Life Skills | TL 10,710`. No validity date on the page.
- British Council Türkiye, `https://www.britishcouncil.org.tr/exam/ielts/book-test` redirects to `/exam/ielts/dates-fees-locations` (opened in the user's Chrome; curl gets HTTP/2 INTERNAL_ERROR or a timeout, `/exam/ielts/registration` answers "Access denied"). Session list, verbatim: `12 November 2026 IELTS Academic on computer 12000 TRY Istanbul - Europe`; `12 November 2026 IELTS General Training on computer 12000 TRY`; `12 November 2026 IELTS for UKVI Academic on computer 13220 TRY Istanbul - Asia`; `19 November 2026 IELTS for UKVI Life Skills A1 10000 TRY Izmir`.
- Consequence: the fee is per provider (12,000 vs 12,210 for the same product) and the BC page lists dates per session. Dates live in booking widgets; fees can be read per listed session.
- Change pattern: ad hoc TRY re-pricing; no schedule stated. Search-engine snippets (not opened, not citable) showed older BC values 6,000 and 8,500.
- Not opened: `ielts.org` test-centre pages; IDP `test-dates` page (marked old in a snippet).

### B.3 TOEFL iBT fee

- ETS, fee table page `https://www.ets.org/toefl/test-takers/ibt/register/fees.html` (country fee is rendered by script from `https://www.ets.org/content/dam/ets-org/s/toefl/toefl_ibt_fees_new.json`, `last-modified: Thu, 01 Oct 2026 10:01:37 GMT`). Verbatim JSON row: `{"country": "Turkey", "fee": "$185"}`. Same file: Canada `$249`, Germany `$293`, United Kingdom `$270`, United States `$280`.
- Page notes, verbatim: `TOEFL iBT Prices exclude VAT or other applicable taxes, except for EU countries.` Other fees table: `Express registration (within 7 days of the test date) US$49`, `Rescheduling US$69`, `Reinstatement of canceled scores US$20`, `Additional score reports (per institution or agency) US$29 each`, `Speaking or Writing Section score review US$80`, `Speaking and Writing Section score review US$160`, `Returned payment US$30`, `Express Scoring US$129`.
- No effective date on the page; the JSON header date is the only timestamp. Test dates are a registration-tool function, not static text (not retrieved). `WebFetch` failed on this page with "Header overflow"; curl worked.
- Change pattern: ad hoc (my inference: ETS republishes the JSON; no schedule seen).

### B.4 United States minimum wage

- US Department of Labor, `https://www.dol.gov/general/topic/wages/minimumwage` (opened in Chrome; curl gets 403; the path `/agencies/whd/minimum-wage/federal` returns "Page Not Found"). Verbatim: `The federal minimum wage for covered nonexempt employees is $7.25 per hour.` and `Many states also have minimum wage laws. In cases where an employee is subject to both the state and federal minimum wage laws, the employee is entitled to the higher of the two minimum wages.` No effective date on this page. Also on it: `A minimum wage of not less than $4.25 may be paid to employees under age 20 for their first 90 consecutive calendar days of employment`.
- Change pattern: federal figure changes only by Act of Congress (my inference from the statute reference `29 USC Chapter 8, Section 206` listed on the page); state figures differ and the DOL "State Minimum Wage Laws" map was not opened.

### B.5 Germany minimum wage

- BMAS, `https://www.bmas.de/DE/Arbeit/Arbeitsrecht/Mindestlohn/mindestlohn.html`: `Seit 1. Januar 2026 gilt ein Mindestlohn von 13,90 Euro .`
- BMAS adjustment table, `https://www.bmas.de/DE/Arbeit/Arbeitsrecht/Mindestlohn/Einfuehrung-und-Anpassungen-Mindestlohn/einfuehrung-und-anpassung-mindestlohn.html`, verbatim rows: `01.01.2025 | 12,82 Euro |`, `01.01.2026 | 13,90 Euro | Fünfte Mindestlohnanpassungsverordnung vom 05. November 2025 (BGBl. 2025 I Nr. 268)`, `01.01.2027 | 14,60 Euro |`. So the 2027 value is already published on 2026-11-10.
- Change pattern: every 1 January (commission plus ordinance). The BMAS page also lists a brochure `Mindestlohn für Studierende - Fragen und Antworten` (not opened).

### B.6 United Kingdom minimum wage

- GOV.UK, `https://www.gov.uk/national-minimum-wage-rates`: `The rates change on 1 April every year.` Table columns `21 and over`, `18 to 20`, `Under 18`, `Apprentice`; row `April 2026 | £12.71 | £10.85 | £8 | £8`; row `April 2027 | £13.21 | £11.27 | £8.31 | £8.31`; previous row `April 2025 to March 2026 | £12.21 | £10 | £7.55`. The April 2027 rates are already published.

### B.7 YLSY / 1416 Bursları (MEB)

- MEB news, `https://www.meb.gov.tr/2025-yili-1416-burslari-kapsaminda-811-ogrenci-lisansustu-ogrenim-icin-yurt-disina-gonderilecek/haber/39325/tr`, dated `18 Aralık 2025 15:52`: `"2025 Yılı 1416 Bursları" için başvurular, Bakanlık Resmî Burslu Öğrenci Sistemi (REBUS) üzerinden 19-30 Aralık 2025 tarihleri arasında alınacak.` and `başvuru tarihi bitimine kadar ilgili lisans alanlarından mezun olan, son 5 yıl içinde ALES'ten en az 75 puan alan, lisans öğrenimi ile ilgili genel akademik not ortalaması 4 üzerinden 2.50, 100 üzerinden 65 veya daha yukarı olan, yüksek lisans kadroları için 30 yaşını, doktora kadroları için 33 yaşını geçmemiş adaylar programa başvurabilecek.` and `toplam 811 kontenjan`, `45 farklı ülkede`.
- YYEGM news `https://yyegm.meb.gov.tr/www/1416039li-bursiyerlerimize-yapilacak-odemelere-iliskin-duzenleme-resmi-gazete039de-yayimlandi/icerik/1195/tr` (page `Yayın: 01.10.2026 10:55`): `yurt içi aylık burs miktarı lisans öğrencileri için 2 bin 325 liradan 4 bin liraya, lisansüstü öğrencileri için ise 4 bin 650 liradan 8 bin liraya yükseltildi.` (an ad hoc change, by Tebliğ in Resmî Gazete).
- `https://yyegm.meb.gov.tr/` on 2026-11-10 lists no 2026 call; latest 1416 items are language-course notices (`04 Eyl 2026`, `31 Ağu 2026`). The repo cites a 2024 guide using the name "YLSY" (`rehber/yurtdisi-universite-burslari.md:41`) while the 2025 call is named "1416 Bursları": the keyword and the official name differ.
- Change pattern: one call a year, December in the only observed case (2025); amounts ad hoc.

### B.8 Student visa fees by country

| Country | Source (opened) | Verbatim | Applies from |
|---|---|---|---|
| UK | `https://www.gov.uk/student-visa` | `£558 to apply for a Student visa from outside the UK`; `£558 to extend or switch to a Student visa from inside the UK` | not stated |
| UK IHS | `https://www.gov.uk/healthcare-immigration-application/how-much-pay` | `£776 per year for students, their dependants, and those on a Youth Mobility Scheme visa, for example £1,552 for a 2-year visa`; `£388 for students, their dependants or under-18 applications` (6 months or less, from inside the UK) | not stated |
| Germany | `https://tuerkei.diplo.de/tr-tr/service/05-visaeinreise/2769658-2769658` (note 44F, language course) | `Vize ücreti: Genel vize ücreti 75,00€‘dur; 0-17 yaş arası çocukların vize ücreti ise 40,00 €‘dur.` | not stated |
| Italy | `https://consistanbul.esteri.it/tr/servizi-consolari-e-visti/servizi-per-il-cittadino-straniero/visti/quanto-costa-un-visto-e-come-pagare/` | `Eğitim amaçlı Ulusal Vize (D tipi): 50 Euro`; `Schengen Vizesi (C tipi) (maks. 90 gün): 90 Euro`; `Uzun süreli ikamet için Ulusal Vize (D tipi): 116 Euro`; the fee `konsolosluk döviz kuru üzerinden üç aylık periyotlarla belirlenir ve her üç ayın başında (1 Ocak, 1 Nisan, 1 Temmuz, 1 Ekim) güncellenir` | quarterly |
| Schengen (EU) | `https://home-affairs.ec.europa.eu/policies/schengen/visa-policy/applying-schengen-visa_en` | `€90 for adults`; `€45 for children aged 6-12` | not stated |
| USA, SEVIS | `https://www.ice.gov/sevis/i901` | `I-901 SEVIS Fee F or M visa applicants (full payment) | $350`; `J visa applicants (full payment) | $220`; `special J-visa categories (subsidized payment) | $35`; page footer `Updated: 12/10/2024` | footer date only |
| USA, visa application fee | not opened: `travel.state.gov` returned a bot-verification page ("Performing security verification"), which I did not try to pass | n/a | n/a |
| Canada | `https://ircc.canada.ca/english/information/fees/fees.asp` opened (`Date modified: 2026-09-21`) but the study-permit amount sits in a collapsed section absent from the page text; the study permit page `.../study-permit/apply.html` (`2026-09-02`) gives no amount | n/a (a search-result summary quoted CAD 150; I did not see it on a page, so it is not citable) | n/a |
| Ireland, Malta, Netherlands, Poland | not opened | n/a | n/a |

- Italy fee is TRY-quoted and re-rated quarterly; the EU Schengen fee changes by regulation; UK and US change by statutory instrument or notice (ad hoc).
- German proof-of-funds (related, 40 files in the repo): DAAD `https://www.daad.de/en/studying-in-germany/requirements/overview/`: `Students are expected to prove funds of 992 EUR per month / 11,904 EUR per year since January of 2025.` Embassy Merkblatt PDF (`https://tuerkei.diplo.de/resource/blob/2730508/cac0ec3ac67784a9af9d37917a45dbeb/merkblatt-studium-tur-data.pdf`, last line `Son günceleme: 18.08.2025`): `ayda en az 992,- (1.7.2024 tarihinden itibaren) AVRO` and `Federal Eğitim Teşvik Kanunu’na göre 11.904,- AVRO para yatırılmalı ve bu paradan aylık 1/12’si çekilebilecek durumda olmalı.` Two sources give two start dates (1.7.2024 and January 2025). Auswärtiges Amt `https://www.auswaertiges-amt.de/de/sperrkonto/375488`: `Es orientiert sich an den Förderhöchstsätzen des BAföG.` The 1.091 euro (language-course visa) is not in the Turkish 44F page text I opened; the repo says it is in the German version (not opened).

### B.9 Erasmus+ grants (Turkish National Agency)

- `https://www.ua.gov.tr/media/zpvfmrzk/2026-uygulama-el-kitab%C4%B1-de%C4%9Fi%C5%9Fikliklerden-ar%C4%B1nd%C4%B1r%C4%B1lm%C4%B1%C5%9F-metin.pdf`, `ERASMUS+ ANA EYLEM 1 ... KA131 ... Yükseköğretim Kurumları için El Kitabı 2026 Sözleşme Dönemi` (PDF creation date 2026-03-31, 68 pages), section `6.1. Gidilen Ülkelere/Faaliyete Göre Aylık/Günlük Hibe Miktarları`:
  - `1. ve 2. Grup Ülkeler`: Almanya, Avusturya, Belçika, Çek Cumhuriyeti, Danimarka, Estonya, Finlandiya, Fransa, Güney Kıbrıs Rum Yönetimi, Hollanda, İrlanda, İspanya, İsveç, İtalya, İzlanda, Letonya, Lihtenştayn, Lüksemburg, Malta, Norveç, Portekiz, Slovakya, Slovenya, Yunanistan: `Aylık Hibe Öğrenim (Avro) 600`, `Aylık Hibe Staj (Avro) 750`.
  - `3. Grup Ülkeler`: Bulgaristan, Hırvatistan, Kuzey Makedonya, Litvanya, Macaristan, Polonya, Romanya, Sırbistan, Türkiye: `450` and `600`.
  - Programla ilişkili olmayan ülkeler: `1. – 3. Bölge Ülkeleri ve 5. – 12. Bölge Ülkeleri* | 700 | 700`; `13. ve 14. Bölge Ülkeleri* | 600 | 750`.
  - Short physical mobility: `Faaliyetin 14’üncü gününe kadar | Günlük 79 Avro`; `Faaliyetin 15’inci gününden 30’uncu gününe kadar | Günlük 56 Avro`.
- Applies: contract period 2026 (title of the handbook). Annual handbook, one PDF per contract year (2025, 2026 URLs exist). Amounts are per country group, not per country.

### B.10 Work and Travel (official parts only)

- ICE SEVIS table (B.8): `special J-visa categories (subsidized payment) | $35`. The page does not name which categories those are, so I cannot confirm that Summer Work Travel is the $35 case from this page.
- State Department SWT page `https://j1visa.state.gov/programs/summer-work-travel`: `Program Length: The maximum length of the program is four months` and `Returning Home: Students must return to their home country prior to the start date of their university or college.` The page links `Summer Work Travel 2024 Season Program Dates by Country`; both PDF links (`.../2024/03/2024_Program-Date-Chart-2-28-24.pdf` and `.../2023/11/2024_Program-Date-Chart.pdf`) return HTTP 404 on 2026-11-10. There is no reachable official current-season date chart. Program package prices are sponsor or agency prices, not official data.
- The visa application fee is not opened (same bot challenge as B.8).

### B.11 Other sources opened (data-only pilots)

- Stipendium Hungaricum, `https://stipendiumhungaricum.hu/about/`: `Monthly stipend – non-degree, bachelor’s, master’s and one-tier master’s level: monthly amount of HUF 43,700 (cca EUR 110)`; `HUF 40,000/month` accommodation contribution; `supplementary medical insurance for up to HUF 65,000 (cca EUR 165) a year/person`; doctoral `HUF 140,000` (first 4 semesters) and `HUF 180,000` (second phase); `The HUF/EUR exchange rate used above is of 13rd October 2025.` `https://stipendiumhungaricum.hu/apply/` still shows the 2026/27 timeline (`2026-01-15 Submitting application`, `2026-02-28`, `2026-06-30 Notification about selection results`, `2026-09-30 Arrival in Hungary`) on 2026-11-10; the 2027/28 timeline is not yet published.

---

## Part C. Codebase facts

### C.1 Frontmatter fields (`src/content.config.ts`)

- `updatedDate: z.coerce.date()` line 37, `publishedDate: z.coerce.date().optional()` line 38.
- `sources` lines 43-50: array of `{ name: string (min 3), url: z.url(), accessed: coerce.date(), title?: string }` (a `title` key is aliased to `name`, lines 45-47). Page-level only: no per-figure source, value, unit or validity date.
- `dataGaps: z.array(z.string()).default([])` line 52, comment `// non-empty => preview only`.
- `ymyl: z.boolean().default(false)` line 143 (comment "3+ sources") and `reviewBy: z.coerce.date().optional()` line 144 ("next re-check date for volatile facts"). `reviewBy` is set on 173 page files, but a grep of `src/` and `scripts/` finds no reader of `reviewBy` or `ymyl` outside the schema (the string `reviewBy` in `src/data/checklists.ts` is that file's own field, also unread). Nothing enforces a re-check date.
- `title` max 60 (line 20), `description` 70 to 155 (line 21), `headTerm` line 137, `supportingTerms` max 12 (line 141), `register: R\d{3}` optional (line 142).
- `sections.facts` (line 56): up to 4 `{ value: string, label: string, gap?, href?, title? }`. `sections.costs` (lines 116-126): `rows: { label, note?, value: string | null, gap?, kind?: 'price' | 'text' }`. Values are free strings.
- Other collections: `faqs` (lines 169-178: `q, a, scope, source, reviewed, updated`), `exams` (260-270: `slug, name, officialUrl, cgOffersCourse, cgOffersMock, relatedLines`), `priceMatrix` (272-290: includes `validFrom`, `validUntil`, `source`, `fxPolicy`; folder is empty, `src/content/priceMatrix/README.md`), `cities.weeklyPriceFrom` (line 341, comment "derived from priceMatrix only, never typed by hand").

### C.2 Templates and blocks for a fee-table page

- Route map `src/pages/[...slug].astro:33-43`: `T02, T03H -> LineHubPage`, `T03, T04, T05, T07 -> DetailPage`, `T06 -> PricePage`, `T08 -> ExamPage`, `T09 -> GuidePage`.
- `GuidePage.astro` (T09) imports (lines 10-30) Faq, Checklist, RelatedCards, GapBanner, LeadForm, BodyAside, HeroCalm; it does not import `Facts` or `CostTable`. Body is the Markdown (`<Content />`, line 84), then byline with `Son güncelleme` (line 92) and a `Kaynaklar` list from `data.sources` (lines 94-101). Guide pages carry fee tables as hand-typed Markdown tables (example `pillars/almanya-bloke-hesap.md`, table under "Almanya bloke hesap miktarı ne kadar?").
- `DetailPage.astro` (T03/T04/T05/T07): `Facts` line 55, `ProseBody` line 76, `CostTable` lines 58 and 82. `PricePage.astro` (T06): `Facts` line 43, `CostTable` lines 44-46, `ProseBody` line 51, `PriceCalculator` only when `data.line === 'dil'` (line 37). `ExamPage.astro` (T08): looks up `src/content/exams/<slug>.json` (lines 42-44), prints the `Resmi kaynak ve hazırlık planı` block with the official URL (lines 85-121), then `CostTable` (lines 130-132).
- `Facts.astro`: `FactItem { value, label, gap?, href? }` (lines 12-19), at most 4 cells (schema). `CostTable.astro`: `CostRow` lines 16-24; the card is branded `Teklif örneği` (line 71) with the button `Bana teklif hazırlayın` (line 94); `Son güncelleme` prints the page's `updatedDate` (lines 88-90), not a per-figure date; a `null` value renders `Teklifte yazılı` and calls `need()` in production (lines 56, 81).
- Current exam pages: IELTS fee row `{ label: "Sınav ücreti", note: "Resmî siteden güncel tutar", value: null, gap: "güncel sınav ücreti" }` at `src/content/pages/sinav/ielts.md:101`; TOEFL at `src/content/pages/sinav/toefl.md:96`; TestDaF at `testdaf-dsh.md:103`; telc `telc.md:98`; SAT is filled: `sinav/sat.md:107-109` (`68 USD` "College Board, 2026-2027 (Haziran 2027’ye kadar)", `43 USD`, `38 USD`).

### C.3 `dateModified` in JSON-LD

- `src/lib/seo.ts:132-133`: `publishedAt: fm.publishedDate, modifiedAt: fm.updatedDate`.
- `src/lib/jsonld.ts:119-135` `webPage()`: `datePublished: isoDate(page.publishedAt)`, `dateModified: isoDate(page.modifiedAt)`.
- `src/lib/jsonld.ts:260-269` `article()` (GuidePage only, `GuidePage.astro:57-72`): `dateModified: isoDate(page.modifiedAt ?? page.publishedAt)`.
- So `dateModified` is exactly the hand-set `updatedDate`; nothing derives it from data. The visible "Son güncelleme" uses the same field (`GuidePage.astro:92`, `ProseBody.astro` byline, `CostTable.astro:88-90`).

### C.4 Year rule

- `scripts/check-keywords.mjs:16`: "Year rule: this year or the next must stand in title or h1 as "2027" or as the academic label ending in it ("2026/27"), with no digit next to it." Implementation `auditPage` lines 209-214: for `target.year`, `hasYear(y)` matches `y` or `${y-1}/${yy}` in `title + h1`; it fails only when neither `year` nor `year + 1` is present. Body text is not checked.
- Line 235: a target `primary` containing a 4-digit year fails ("set "year": true instead"). Line 250: `year` defaults to `new Date().getFullYear()`; `--year` overrides (lines 19-22: "As a temporary measure the gate accepts `--year <year>`"). Escape hatch text lines 19-22.
- `src/data/seo/keyword-targets.json`: `{ version: 1, pages: { "<path>": { primary, volume, secondary[], year } } }`, 300 pages, 22 with `"year": true` (price pages for dil okulları, `/rehber/yurtdisi-universite-burslari/`, `/universite/macaristan/stipendium-hungaricum/`, `/work-and-travel/basvuru-takvimi/`, `/yuksek-lisans/ingiltere/chevening-bursu/`, `/universite/italya/dsu-bursu/`, others). The gate is in `npm run check:seo` (`package.json:16`) and so in `verify` (line 18) and `deploy:prod` (line 20). From 2027-01-01 a `year: true` page whose title and h1 say only "2026" fails (`plan-0-rapor.md` item 8 lists 13 such pages).
- Consequences for fresh-data pages: the gate cannot detect "title says 2027, figures are 2026" (next year is accepted); a new page needs a target row with `year: true`; the title budget is 60 characters including ` | Campus Global`, so about 44 characters of topic (`check-seo.mjs:18` `titleMax: 60`).

### C.5 Mechanisms to read a data-file value from Markdown or frontmatter

- None exists. Observed neighbours:
  - Collections backed by JSON: `faqs` (glob JSON, answers are static strings), `exams` (read by slug in `ExamPage.astro:42-44`, only name, URL and two flags), `priceMatrix` (empty, calculator only), `countries/lines/cities/countryLines` via `file()` loaders.
  - TS data modules imported by components: `src/data/budgetPresets.ts` (file header: "a number is here ONLY when an official page ... printed it and a person opened that page on the access date"; `BUDGET_ACCESSED = '2026-11-04'` line 15; Germany proof 11,904 at lines 240-241; Italy visa 50 euro and proof 10,179.85 in the Italy preset), `src/data/checklists.ts`, `src/data/tools.ts`. Used by tool components and the Checklist block, not by Markdown.
  - Page templates import only `videoStories`, `site`, `nav`, `whatsapp`, `proof`, `icons`, `countries.json` and `register.json` from `@/data` (grep of `from '@/data` in `src/templates`); none of them holds a fee, date or amount that a page body reads.
- Markdown pipeline: `astro.config.mjs:89` `markdown: { processor: satteri({ mdastPlugins: [satteriInlineVideo()] }) }`. `src/lib/remark-inline-video.mjs` is a Satteri mdast plugin with visitors `paragraph`, `text`, `html`, `before`, `after`; it converts a top-level paragraph that is exactly `[[video:<id>|<title>]]` (regex `LINE_SOURCE`, line 21) into a card via `ctx.replaceNode` (line 92), reads the file system (`existsSync(mp4)`, line 91), throws on any malformed marker, and cross-checks the ids that `GuidePage.astro:66` reads with `inlineVideoIds()`. Only top-level paragraphs are converted (line 87-88). It is a working precedent for a build-time, fail-loud shortcode, but a value shortcode inside table cells or sentences would be new code (the `text` visitor at line 96 currently only rejects stray markers).
- FAQ answers are plain strings in `src/content/faqs/**.json`; `faqIsShown` hides unreviewed ones in production (`src/lib/gates.ts:39-41`); the site has 1,623, all `reviewed: false` (`plan-0-rapor.md` item 6).

### C.6 Existing pages that already state figures the first 10 topics would own

Germany proof of funds, 992 / 11.904 euro per month / year: 26 files under `src/content/pages`, 13 under `src/content/faqs`, and `src/data/budgetPresets.ts:240-241`. 1.091 euro: 9 content files. Selected lines:
- Pages: `pillars/almanya-bloke-hesap.md:11,52,62-64`; `pillars/almanya-vize.md:90`; `pillars/almanya.md:52,87,118`; `pillars/almanya-yasam-maliyeti.md:7,45,51,83,89,93`; `pillars/almanya-dil-kursu-vizesi.md:7,11,66,87,95` (1.091); `pillars/almanya-mi-italya-mi.md:65,76`; `pillars/okumak-icin-en-iyi-ulkeler.md:93`; `pillars/ucretsiz-universite-olan-ulkeler.md:78`; `pillars/yurtdisinda-en-ucuz-universite.md:103`; `pillars/almanya-burslar.md:81` (DAAD stipend 992); `dil/almanya-sartlar.md:92-98` (1.091,20 Berlin 2026 and 992); `dil/almanya-fiyatlar.md:63,105`; `dil/almanya-berlin.md:48`; `uni/almanya.md:51,107,131`; `uni/almanya-sartlar.md:84,122`; `uni/almanya-tip.md:11,52,60,119`; `uni/almanya-ozel-universiteler.md:75,89`; `uni/almanya-ucretsiz-universite.md:81,103`; `uni/almanya-ingilizce-programlar.md:104`; `uni/almanya-studienkolleg.md:111`; `uni/almanya-sartli-kabul.md:100`; `yl/almanya-fiyatlar.md:52,67,113`; `yl/en-iyi-ulkeler.md:76`; `yl/maliyetler.md:157`; `yl/ucretsiz.md:74`; `rehber/almanya-veli-rehberi.md:68`; `rehber/cocugumu-yurtdisinda-okutmak.md:84`; `araclar/butce-hesaplama.md:29,97`.
- FAQs (examples): `faqs/rehber/ulkeler-almanya-bloke-hesap--2.json`, `ulkeler-almanya-vize--3.json`, `ulkeler-almanya-yasam-maliyeti--2.json`, `ulkeler-almanya-dil-kursu-vizesi--3.json` and `--4.json` (1.091), `faqs/dil/dil-okullari-almanya-sartlar--1.json`, `faqs/genel/araclar-butce-hesaplama--2.json`.
- Inconsistent "valid from" wording across these: "Ağustos 2025 tarihli" (embassy note, `almanya-bloke-hesap.md:52`), "1 Ocak 2025 itibarıyla" (DAAD, `uni/almanya-ucretsiz-universite.md:81`, `budgetPresets.ts:241`); the embassy PDF itself says 1.7.2024 (B.8).

UK: Student visa £558 and maintenance £1.529 / £1.171 per month: `yl/ingiltere.md:54,107,108`; `yl/ingiltere-basvuru.md:99,101`; `yl/mba.md:88-89,114`; `yl/maliyetler.md:116`; `yl/en-iyi-ulkeler.md:80`; `rehber/cocugumu-yurtdisinda-okutmak.md:87`; short-term £228 and visitor £135: `dil/ingiltere.md:126-127`; IHS £776: FAQ `faqs/rehber/ulkeler-ingiltere-vize--4.json`, `faqs/dil/dil-okullari-ingiltere-fiyatlar--2.json`, `dil/ingiltere.md:127`; the same cost table in `yl/ingiltere.md:109` has the IHS row as `value: null, gap: "güncel IHS tutarı"` (the FAQ prints £776, the table prints a gap). 13 content files contain £558 or £776.

USA: visa fee `185 $` at `dil/amerika.md:114`, `dil/amerika-fiyatlar.md:65`; SEVIS 350 dollar in FAQs `faqs/rehber/ulkeler-amerika-vize--3.json`, `ulkeler-amerika-yasam-maliyeti--4.json`, `faqs/dil/dil-okullari-amerika--4.json`, `dil-okullari-amerika-fiyatlar--4.json`. The $185 is attributed to "Dışişleri tarifesi" and I could not open that page (B.8).

Other visa fees: Germany 75 / 40 euro: `dil/almanya-fiyatlar.md:44,61,103`; `dil/almanya.md:109`; `dil/almanya-sartlar.md:82`; `pillars/almanya-vize.md:94`; `rehber/almanya-veli-rehberi.md:88`. Italy 50 euro: `pillars/italya-yasam-maliyeti.md:56`; `budgetPresets.ts` preset `it-visa-fee`. Schengen 90 euro: `fiyatlar/malta-fiyatlar.md:36`. Poland 235 USD: `pillars/polonya-vize.md:90`. Poland price page leaves the row open: `uni/polonya-fiyatlar.md:68` (`value: null, gap: "konsolosluk resmî tutarı"`).

Minimum wage: Germany 13,90 euro: `pillars/almanya-ogrenciyken-calismak.md:95` and `faqs/rehber/ulkeler-almanya-ogrenciyken-calismak--4.json`; the page sources a Minijob-Zentrale page (`pillars/almanya-ogrenciyken-calismak.md:35`), not BMAS. No UK or US minimum-wage figure in content.

Exams: IELTS and TOEFL fee rows are `null` (C.2); SAT has 68 / 43 / 38 USD (`sinav/sat.md:107-109`). No exam date figures.

Scholarships: YLSY text and 2025 call dates `rehber/yurtdisi-universite-burslari.md:88-90,111` (sources at lines 41-42 accessed 2026-11-10); Stipendium Hungaricum `uni/macaristan-stipendium-hungaricum.md:6,10,71,87,89` (title "2026/27 takvimi", row `Başvuru son tarihi | 15 Ocak 2026`, which is the expired cycle) and `rehber/yurtdisi-universite-burslari.md:75,111`; DAAD stipend `pillars/almanya-burslar.md:51,81`.

Work and Travel: `fiyatlar/work-and-travel-fiyatlar.md` carries `dataGaps: ["price-matrix"]` (line 19) and gap rows for `vize başvuru harcı ve SEVIS` ("resmî harç tutarları") and for the package price; `sert-ws-wt/wt-basvuru-takvimi.md` header comment: "Exact season dates and deadlines are gaps (client)"; its title "Work and Travel tarihleri 2027".

Passport and Erasmus: no existing figure anywhere in content.

---

## Part D. Risks and open points

1. Demand sizing. The "1,3M" figure is a raw sum over year variants; unique intent is far smaller and head terms are KD 59 to 71 with competitors at positions 19 to 52 in this export (government and news pages are not in the competitor list, so the real SERP is not visible here). Student-visa-fee demand is about 1,400 per month for the seeded keyword set. A page set chosen only by `S` over-weights passports and minimum wage, which the audit scored as weak intent (`10-mevcut-sayfa-denetimi.md` item 6, weight 0,15).
2. The pool only holds queries where the 9 competitors rank. Un-dated strings like "almanya asgari ücret", "ingiltere vize ücreti", "almanya vize ücreti" are absent, so their true volume is unknown; Keyword Magic expansion for these seeds was not done (`00-semrush-synthesis.md` "Eksikler").
3. Source reliability and access. NVİ province mirrors disagree (B.1); IELTS fee varies by provider (B.2); `britishcouncil.org.tr`, `dol.gov`, `travel.state.gov`, `canada.ca` block curl or show bot checks, so an automated refresh job cannot read them without a different method; ETS's fee comes from a script-fed JSON; the State Department date chart is a 404; sources print different start dates for the same number (992 euro: 1.7.2024 vs January 2025). A fact record needs `source`, `printedValidFrom` and `checkedOn` as separate fields, and for exams a `provider` key.
4. Change events cluster in the window the site is least ready for: NVİ table on 1 January (page dates 01.01.2026 and 02.01.2026), Germany minimum wage 1 January (2027 value 14,60 already public), UK minimum wage 1 April (April 2027 already public), BAföG-linked proof of funds (date unknown), Italy visa quarterly, MEB call in December, Stipendium Hungaricum 2027/28 not yet published. The year gate (C.4) turns red on 2027-01-01 for every `year: true` page still titled 2026.
5. Single data file vs 40+ places. Without a substitution mechanism (C.5) the fresh-data files would sit beside copies of the same numbers in 26 pages, 13 FAQ files and `budgetPresets.ts`, and the FAQ copies are hidden in production until reviewed. A shortcode plugin modelled on `remark-inline-video.mjs` is feasible but new; its `text` visitor would have to rewrite inside table cells and sentences. Open point: whether FAQ JSON also reads facts.
6. Template fit. T09 GuidePage cannot show `Facts`/`CostTable`; `CostTable` is a quote sheet ("Teklif örneği", "Bana teklif hazırlayın") and prints the page date, not the figure's check date; `dateModified` is the hand-set `updatedDate` (C.3). The design requirement "dateModified advances only when the data changes" has no code path today.
7. Cannibalisation and ownership. `check-seo.mjs:227-239` fails when a supportingTerm equals another page's headTerm (register heads included). Moves needed: "ylsy bursu" and "ylsy başvuru" leave `/rehber/yurtdisi-universite-burslari/`; the Italy and Poland pages keep "öğrenci vizesi ücreti"; the audit route `/ulkeler/almanya/daad-bursu/` conflicts with `/ulkeler/almanya/burslar/`; exam children must not reuse "ielts", "toefl" heads.
8. Production gating. Pages with `dataGaps` are not built in production (`gates.ts:24-26`); 75 pages are gated today, KVKK and çerez texts still block the production deploy (`plan-0-rapor.md`). Fresh-data pages would reach the preview only until those are cleared.
9. Terminology. Official name "1416 Bursları" (2025 call) vs query "ylsy" (12,100). Passport tables exist for 6 ay, 1, 2, 3, 10 yıl only; "5 yıllık pasaport" queries have no official row.
10. Scope and trust decisions for the user: passports and Turkish exit fee are Turkish-government facts outside the consultancy's expertise and outside the audit's own relevance filter (`excl:domestic`); the design (section 4.2) still lists them. Currency policy is not defined (official figures are EUR, GBP, USD, HUF, TRY; `budgetPresets.ts` tells visitors to convert themselves). Erasmus intent (Turkish university exchange) is adjacent to, not the same as, study abroad sales. Decision 3 of the design (publish figures even without sources) conflicts with the sourced-data model; the design's own rule is a label "yaklaşık" for unsourced figures (design section 2).
11. Not verified in this inventory: the US visa application fee ($185), Canada's study permit fee, Ireland, Malta, Netherlands and Poland visa fees, the national NVİ page and the Resmî Gazete revaluation notice, DOL state minimum wages, ETS and IELTS test dates, Stipendium Hungaricum and DAAD beyond the pages named, Fulbright. The repo's own attributions for these (for example "$185 Dışişleri tarifesi") are repeated, not confirmed.

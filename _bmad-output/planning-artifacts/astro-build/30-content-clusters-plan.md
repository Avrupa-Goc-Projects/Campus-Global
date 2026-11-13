# 30. Content clusters plan (for approval)

Date: 2026-11-04. Author: planning subagent. Status: draft for the user's approval.
Inputs: the five cluster reports in `astro-build/clusters/` (01 İtalya, 02 Almanya, 03 Polonya-Macaristan-Çekya, 04 tools and comparisons, 05 İngiltere-Amerika), all read in full; the built site under `src/content/pages` (125 page files incl. 2 `/fixture/` test pages, paths listed by script; critic recount); `src/content.config.ts`; `src/data/nav.ts`; `src/data/countryPriority.ts`; the Avrupa Göç writing guide `17-seo/icerik/YAZIM-KILAVUZU.md`.
Language: English; Turkish keywords and slugs as they are. No em-dash.

Evidence tags: **[D]** read in a file or produced by a command in this run; **[A]** taken from a cluster report, which cites its own source (not re-checked here); **[W]** a web fact a cluster report saw in a secondary search snippet (must be re-read on the official page before publishing); **[I]** my inference or my merge decision.

No search volumes exist in the data. "Y54" means Avrupa Göç `demand_band` Yüksek and `priority_score` 54 (autocomplete-derived, AG-weighted, max 81); O = Orta, D = Düşük. Semrush numbers appear only where cluster 02 quoted the one AG Semrush table [A]. I ran no web search in this step; all [W] facts come from the cluster reports' own checks on 2026-11-04.

## 1. Summary

The merged plan has **250 pages in 239 register rows** (one row stands for 12 partner-university pages): **73 P0, 109 P1, 68 P2**. Of these, **51 already exist** in the Astro build and need only an edit or a head-term change, **137 are new**, **56 are new but conditional** (they wait for a client confirmation of the country line, a partner list or a price matrix) and **6 are legacy live URLs** that must be confirmed and rewritten. By cluster: **İtalya 43** (16 P0, 21 P1, 6 P2), **Almanya 61** (17 / 29 / 15), **Polonya, Macaristan, Çekya 63** (8 / 29 / 26, of which 12 are gated `/okullar/` pages), **İngiltere and Amerika 37** (15 / 13 / 9, half of them retargets of existing pages) and **cross-country hubs, tools, comparisons and generic guides 46** (17 / 17 / 12). Every head term has exactly one CG URL (checked by script: no duplicate URL, no duplicate head term, every "exists" row matches a built file, no URL deeper than 3 levels) [D]. Rough effort is about **520 content agent-hours plus about 258 tool hours** (dev plus data collection, from cluster 04's estimates), excluding client and advisor review [I]. Wave 1 (İtalya and Almanya P0, plus the hub edits and the time-critical Stipendium Hungaricum page) is 41 pages and about 95 agent-hours.

| Cluster | P0 | P1 | P2 | Total | of which exist (edit) | new / conditional / legacy |
|---|---|---|---|---|---|---|
| 01 İtalya | 16 | 21 | 6 | 43 | 3 | 40 |
| 02 Almanya | 17 | 29 | 15 | 61 | 6 | 55 |
| 03 PL/HU/CZ | 8 | 29 | 26 | 63 | 2 | 61 |
| 05 UK/US | 15 | 13 | 9 | 37 | 18 | 19 |
| 04 + cross-country | 17 | 17 | 12 | 46 | 22 | 24 |
| **Total** | **73** | **109** | **68** | **250** | **51** | **199** |

The cluster reports proposed 263 rows in total (45 + 63 + 68 + 39 + 48); 263 minus 11 cross-cluster duplicates, minus 5 pages folded into another page, minus 3 pages held back, plus 6 rows I added (the three missing `/ulkeler/` pillars for Polonya, Macaristan, Çekya and the hub edits of `/rehber/`, `/sinavlar/`, `/dil-okullari/`) gives 250 (sections 3.1 and 3.3) [D for the report totals, I for the merge].

## 2. Decisions applied

### 2.1 Education only (user decision, 2026-11-04)

In scope and planned: university (lisans), master's (incl. MBA, doktora where the data shows it), language schools, exams, scholarships, costs and budgets, student visas and the money proof they need (bloke hesap, proof of funds), student insurance, student housing, part-time work rules **for students**, parents, high school, summer school, certificates, work and study / travel lines that already exist. **YÖK denkliği** (Turkish recognition of a foreign diploma) is education and stays on `/rehber/yok-denkligi/`, which every medicine and country page may link.

Out of scope, never targeted and never linked from cluster pages: professional denklik (anabin, ZAB, Berufsanerkennung, medical licensing steps such as STS, tescil, TUS), Ausbildung, job search and job ads, residence permits in general, Blue Card, post-study job-seeking content, company formation, tourist and Schengen visas. How the clusters applied it [A]:
- Italy: generic "italya vize ..." and "vize randevusu" rows (some Y54) are left out as tourist-mixed; only the student forms are targeted. The Italian residence permit appears only as the enrolled student's after-arrival step (`/ulkeler/italya/codice-fiscale/`, "öğrenci" in title and H1).
- Germany: the whole Denklik cluster (49 rows, incl. anabin with a Semrush volume of 5,400) and Ausbildung rows (20) are left out on purpose; anabin is cited only as a source for admission rules.
- PL/HU/CZ: "9 ay iş arama vizesi", "Mavi Diploma" and full-time work claims found in `src/data/uniMatch.ts` must be removed before the eligibility tool goes to production (risk R4 in cluster 03).
- UK/US: work visas, H-1B, green card and tourist visas are left out; F-1 and the UK Student route are in.
- One boundary family stays with a narrow scope: the student part-time work pages (`/ulkeler/{ulke}/ogrenciyken-calismak/`), which describe hour limits only and carry no job-search content. The existing `/rehber/mezuniyet-sonrasi-calisma-izni/` (post-study work permit) is a job and residence topic (the AG data files its only related row, "almanya mezuniyet sonrası iş arama vizesi", under "Ausbildung & İş (hizmet yok)" [D]) and is removed from the register by the critic (section 3.3).

### 2.2 Country priority: İtalya, Almanya, Polonya, Macaristan, Çekya, İngiltere, Amerika

- The register is sorted by priority, then in this country order; cross-country rows come last in each priority group [D, script sort].
- Waves follow the order (section 7), with one deliberate exception: the Stipendium Hungaricum page is pulled into Wave 1 because the 2027/28 portal deadline is reported as 15 January 2027 [W, cluster 03] and the page needs to be indexed by early December 2026 [I].
- Every country list on the site (tiles, matrices, related cards, form selects) uses `byPriority` from `src/data/countryPriority.ts`, which already holds exactly this order [D].

### 2.3 Original content, also for terms Avrupa Göç targets

- CG targets every relevant education keyword, including AG's (this closes open question Q23 in `10-build-plan.md`, as cluster 02 recommends) [A].
- Never copy AG text, structure or examples. Each CG page is written from the official sources named in its `sources` list, not from AG drafts or AG blog posts.
- CG-only differentiators (cluster 01, 02, 04): dated tables with a source per cell, the NC, budget and eligibility tools, Turkish step-by-step walkthroughs with CG's own screenshots, the parent ("veli") angle and CG's six offices.
- Before publishing, every page that has an AG counterpart gets an overlap check against it (n-gram or shingle similarity; any shared run of 8 or more words outside quoted official names is rewritten) [I: the threshold is my proposal].
- No contextual links between CG and AG pages, no cross-canonicals, no shared FAQ text. One neutral group mention on `/hakkimizda/` at most (user to confirm) [A, cluster 01 and 02].
- The YKS robot folder contains AG's programme mapping and AG marketing prose; only re-derived facts may be reused, never the prose (cluster 04, section 2.3) [A].

### 2.4 Merge rules I applied (override any of these if you disagree) [I]

1. **One head term, one URL.** A non-owner page may mention another page's head term only in body text and in the link anchor, never in its title, H1, first paragraph or an H2.
2. **Country-wide topics live under `/ulkeler/{ulke}/`:** visa (`vize`), living cost (`yasam-maliyeti`), scholarship overview (`burslar`), insurance, housing (`konaklama`), part-time work rules, arrival steps. **Line-specific topics live under `/{hat}/{ulke}/{konu}/`:** admission, tuition (`fiyatlar`), exams, departments, cities.
3. **Named scholarship schemes** live under the line where they are mostly used: `/universite/italya/dsu-bursu/` (exists), `/universite/macaristan/stipendium-hungaricum/`, `/yuksek-lisans/ingiltere/chevening-bursu/`, `/yuksek-lisans/amerika/fulbright-bursu/`.
4. **Every one of the 7 priority countries gets a `/ulkeler/{ulke}/` pillar** that owns the commercial "{ülke} eğitim danışmanlığı" term and routes to the line pages. This adds `/ulkeler/italya/` (Wave 1) and `/ulkeler/polonya/`, `/ulkeler/macaristan/`, `/ulkeler/cekya/` (Wave 3); the separate `/ulkeler/almanya/danismanlik/` page is folded into the existing `/ulkeler/almanya/` pillar.
5. **Country-vs-country comparison pages sit flat under `/ulkeler/`** (for example `/ulkeler/almanya-mi-italya-mi/`); profession guides across countries sit flat under `/rehber/` (for example `/rehber/yurtdisinda-tip-okumak/`).
6. **Uniform slugs:** `tip` (not `tip-fakultesi`), `fiyatlar` for tuition pages (also `/yuksek-lisans/almanya/fiyatlar/`, not `maliyet`), `vize`, `yasam-maliyeti`, `burslar`, `basvuru`, `basvuru-takvimi`, `sartlar`, `giris-sinavi`, `universiteler`, city names in ASCII. No year in any URL; the year goes in the title and the "Son güncelleme" line.
7. **PL/HU/CZ cost:** one page per country at `/universite/{ulke}/fiyatlar/` owns both tuition and living cost; no `/ulkeler/{ulke}/yasam-maliyeti/` for these three until Search Console shows separate demand (no demand data exists for them today) [D: cluster 03 found a single scored Polonya row and none for Macaristan or Çekya].

## 3. Merged page register

### 3.1 Conflicts between cluster reports and how they are resolved [I]

| # | Conflict | Reports | Resolution in the register |
|---|---|---|---|
| K1 | Germany vs Italy comparison proposed twice | 01 `/rehber/almanya-mi-italya-mi/`, 04 `/ulkeler/almanya-mi-italya-mi/` | One page, `/ulkeler/almanya-mi-italya-mi/` (rule 2.4-5), Wave 1. |
| K2 | NC calculator proposed twice with two slugs and two heads | 02 `/araclar/nc-hesaplama/`, 04 `/araclar/nc-puani-hesaplama/` | `/araclar/nc-hesaplama/`, head "almanya nc hesaplama" (Y81); "nc puan hesaplama" (Y81) is its supporting term. `/universite/almanya/nc-puani/` keeps the "nedir / nc frei" terms and links the tool once, no embedded second calculator. Fallback: if both URLs swap for one query after 8 weeks in Search Console, 301 the tool into the explainer. |
| K3 | Budget calculator proposed twice | 03 M7 `/araclar/universite-butce-hesaplama/` (P2), 04 X3 `/araclar/butce-hesaplama/` (P0) | `/araclar/butce-hesaplama/`, P0, gated on cost data. |
| K4 | Cost pages for PL/HU/CZ in two places | 03 `/universite/{ulke}/fiyatlar/`, 04 `/ulkeler/{ulke}/yasam-maliyeti/` | `/universite/{ulke}/fiyatlar/` only (rule 2.4-7); the three 04 rows are folded in. Italy, Germany, UK and US keep `/ulkeler/{ulke}/yasam-maliyeti/` (01, 02, 04, 05 agree). |
| K5 | Visa pages for PL/HU/CZ under the line | 03 `/universite/{ulke}/vize/` | `/ulkeler/{ulke}/vize/` like the other four countries (rule 2.4-2). Same for `burslar`. |
| K6 | No `/ulkeler/` pillar for PL/HU/CZ | 03 (decision C1) vs 04 (dependency: four pillars missing) and the task brief | Pillars added at P1 in Wave 3 as routers owning "{ülke} yurtdışı eğitim danışmanlığı" (autocomplete shows the phrase for Polonya and Çekya, no band) [A]; `/universite/{ulke}/` stays the ranking page for "{ülke}'da üniversite okumak". `countries.json` has `hasPillar: false` for these three today [A]. |
| K7 | Medicine comparison and medicine pillar overlap | 03 M1 and M2 | M2 (`polonya mı macaristan mı tıp`, no data) folded into M1 `/rehber/yurtdisinda-tip-okumak/` as its comparison table; split only on Search Console evidence. |
| K8 | General PL/HU/CZ comparison twice | 03 M3 `/rehber/...`, 04 C5 `/ulkeler/...` | `/ulkeler/polonya-macaristan-cekya-karsilastirma/`, P1, Wave 3. |
| K9 | UK vs US comparison twice | 04 `/ulkeler/ingiltere-mi-amerika-mi/`, 05 N20 `/rehber/...` | `/ulkeler/ingiltere-mi-amerika-mi/`, P2. |
| K10 | Italy ISEE/DSU calculator | 01 IT-23 (P1 tool) vs 04 section 2.8 (not planned: thresholds differ by region and year) | Kept, but P2 and gated; the ISEE guide `/universite/italya/isee-parificato/` ships first (Wave 1). |
| K11 | Germany consultancy page vs pillar | 02 `/ulkeler/almanya/danismanlik/` and pillar "almanya'da eğitim" (router, weak head) | Folded: the existing `/ulkeler/almanya/` owns "almanya üniversite danışmanlık" (O36) and the Y54 danışmanlık variants, the same pattern as `/ulkeler/italya/` ("italya eğitim danışmanlığı"). Local "{şehir}" variants stay on `/ofisler/*`. |
| K12 | Italy quick wins sat in P1 but in the launch wave | 01 (IT-21, IT-22, IT-39 marked P1, sequenced in wave 1) | Promoted to P0 (weak SERPs: no agency in the top 3 for "dichiarazione di valore nedir"; ISEE and codice fiscale led by small sites or a consulate) [A]. |
| K13 | Italy country-wide guides under `/rehber/` | 01 IT-24, IT-38, IT-39, IT-44 | Moved under `/ulkeler/italya/` (`burslar`, `ogrenciyken-calismak`, `codice-fiscale`, `konaklama`) like Germany (rule 2.4-2). The four student-visa child guides (evrak, hesapta para, randevu, ret) stay flat in `/rehber/` because `/ulkeler/italya/vize/` is already at level 3. |
| K14 | Generic YKS guide slug | 04 `/rehber/yurtdisinda-universite-icin-yks-sart-mi/` | `/rehber/yurtdisinda-okumak-icin-yks-sart-mi/`, the slug follows the head term "yurtdışında okumak için yks şart mı" (Y54). Country YKS questions stay with `/universite/almanya/yks-sarti/` and `/universite/italya/basvuru/`. |
| K15 | Bare "yurtdışı eğitim" in four head terms | 04 risk 8: `/`, `/ulkeler/`, `/rehber/`, `/araclar/` | Only `/` keeps it ("yurtdışı eğitim danışmanlığı", verified current value [D]); the other three are retargeted (rows in the register). |
| K16 | Master's tuition slug for Germany | 02 `/yuksek-lisans/almanya/maliyet/` | `/yuksek-lisans/almanya/fiyatlar/`, same as Italy (rule 2.4-6); the generic `/yuksek-lisans/maliyetler/` keeps "yurtdışında yüksek lisans ne kadara mal olur". |
| K17 | Same existing generic pages listed by 04 and 05 | `/yuksek-lisans/maliyetler/`, `/rehber/yurtdisi-universite-burslari/`, cost pages for UK and US | One row each. |
| K18 | `/ulkeler/` and `/araclar/` priority | 04 (P1 and P2) | Raised to P0 because the hub work in Wave 1 and 2 needs them; `/araclar/` is already in the header nav [D, `src/data/nav.ts`]. |

### 3.2 Register (all clusters, one CG URL per head term)

Sorted by priority (P0, P1, P2), then country order (İtalya, Almanya, Polonya, Macaristan, Çekya, the PL/HU/CZ school batch, İngiltere, Amerika, cross-country). Status: **exists** = a content file is built and needs an edit or retarget; **new**; **new-cond** = new, but gated by a client confirmation (country line, partner list, price matrix or reviewer) and built with `dataGaps` so a production build drops it until cleared; **legacy** = a live legacy URL with no content file, conditional in `countryLines.json`. Supporting keywords per page are in the cluster report row named in "Source row" (IT-nn, DE section, PLn, HUn, CZn, Mn, Nn/En, 04 rows); they go into the page's `supportingTerms` frontmatter (section 6). Wave codes are explained in section 7.

| ID | Pri | Wave | Country | URL | Status | Type | Head term (one owner) | Evidence (band+score, [np] = SERP-observed, no row; nd = no data; C = competitor page) | Source row |
|---|---|---|---|---|---|---|---|---|---|
| R001 | P0 | W1 | İtalya | `/ulkeler/italya/` | new | pillar | italya eğitim danışmanlığı | np (SERP-observed); danışmanlık family O36 | IT-01 |
| R002 | P0 | W1 | İtalya | `/universite/italya/` | exists | pillar | italya'da üniversite okumak | Y18 (family to Y54); headTerm change from "italya üniversite başvurusu" | IT-02 |
| R003 | P0 | W1 | İtalya | `/universite/italya/basvuru/` | new | guide | italya üniversite başvuru | Y54 | IT-03 |
| R004 | P0 | W1 | İtalya | `/universite/italya/universitaly-on-kayit/` | new | guide | universitaly | Y27 (nasıl kayıt olunur O54) | IT-04 |
| R005 | P0 | W1 | İtalya | `/universite/italya/dsu-bursu/` | exists | spoke | italya dsu bursu | Y36 family | IT-05 |
| R006 | P0 | W1 | İtalya | `/universite/italya/isee-parificato/` | new | guide | isee parificato nedir | np, weak SERP; P1 to P0 (quick win) | IT-22 |
| R007 | P0 | W1 | İtalya | `/universite/italya/dov-cimea/` | new | guide | italya dov belgesi | O36, weak SERP; P1 to P0 (quick win) | IT-21 |
| R008 | P0 | W1 | İtalya | `/universite/italya/ucretsiz-universite/` | new | guide | italya ücretsiz üniversite | np; "üniversite ücretsiz mi" Y36 | IT-10 |
| R009 | P0 | W1 | İtalya | `/universite/italya/tip/` | new | spoke | italya'da tıp okumak | Y18 (yks puanı Y36) | IT-13 |
| R010 | P0 | W1 | İtalya | `/yuksek-lisans/italya/` | new-cond | pillar | italya'da yüksek lisans | Y36 | IT-06 |
| R011 | P0 | W1 | İtalya | `/yuksek-lisans/italya/mimarlik/` | new-cond | spoke | italya yüksek lisans mimarlık | Y54 (ücretleri Y81, top of cluster) | IT-07 |
| R012 | P0 | W1 | İtalya | `/ulkeler/italya/vize/` | new | guide | italya öğrenci vizesi | Y36 | IT-08 |
| R013 | P0 | W1 | İtalya | `/ulkeler/italya/yasam-maliyeti/` | new | price | italya yaşam maliyeti | O24 (okuma maliyeti Y36) | IT-09 = 04-1D |
| R014 | P0 | W1 | İtalya | `/ulkeler/italya/codice-fiscale/` | new | guide | codice fiscale nasıl alınır | np, weak SERP; P1 to P0; moved from /rehber/ | IT-39 |
| R015 | P0 | W1 | İtalya | `/sinavlar/imat/` | new | exam | imat | Y18; Trends rising | IT-11 |
| R016 | P0 | W1 | İtalya | `/sinavlar/tolc-cent-s/` | new | exam | tolc sınavı nedir | Y27 | IT-12 |
| R017 | P0 | W1 | Almanya | `/ulkeler/almanya/` | exists | pillar | almanya üniversite danışmanlık | O36 (+ Y54 variants from merged /ulkeler/almanya/danismanlik/) | DE 1.1 + 1.3 |
| R018 | P0 | W1 | Almanya | `/universite/almanya/` | exists | pillar | almanya'da üniversite okumak | Y, AC 15; Semrush 390 [A]; headTerm change | DE 1.1 |
| R019 | P0 | W1 | Almanya | `/universite/almanya/sartlar/` | new | spoke | almanya'da üniversite okuma şartları | Y36, AC 19 | DE 1.1 |
| R020 | P0 | W1 | Almanya | `/universite/almanya/basvuru/` | new | guide | almanya üniversite başvuru | Y54 | DE 1.1 |
| R021 | P0 | W1 | Almanya | `/universite/almanya/uni-assist/` | new | spoke | uni assist | Y36; Semrush 9,900 / KD 24 [A] | DE 1.1 |
| R022 | P0 | W1 | Almanya | `/universite/almanya/yks-sarti/` | new | guide | almanya'da üniversite okumak için yks gerekli mi | Y54, AC 13 | DE 1.1 |
| R023 | P0 | W1 | Almanya | `/universite/almanya/studienkolleg/` | exists | spoke | studienkolleg nedir | "studienkolleg" Y36 (no "nedir" row) [D]; Semrush 390 / KD 9 [A] | DE 1.1 |
| R024 | P0 | W1 | Almanya | `/universite/almanya/nc-puani/` | exists | spoke | almanya nc puanı | nc puanı Y54 | DE 1.1 |
| R025 | P0 | W1 | Almanya | `/universite/almanya/ucretsiz-universite/` | new | guide | almanya üniversite ücretsiz mi | Y36, AC 16 | DE 1.1 |
| R026 | P0 | W1 | Almanya | `/yuksek-lisans/almanya/` | new-cond | pillar | almanya'da yüksek lisans | Y36 family | DE 1.2 |
| R027 | P0 | W1 | Almanya | `/yuksek-lisans/almanya/sartlar/` | new-cond | spoke | almanya da yüksek lisans şartları | Y36, AC 13 | DE 1.2 |
| R028 | P0 | W1 | Almanya | `/yuksek-lisans/almanya/fiyatlar/` | new-cond | price | almanya da yüksek lisans ücretli mi | Y54, AC 23; slug fiyatlar, not maliyet | DE 1.2 |
| R029 | P0 | W1 | Almanya | `/ulkeler/almanya/vize/` | new | guide | almanya öğrenci vizesi | Y36; Semrush 480 grouped [A] | DE 1.3 |
| R030 | P0 | W1 | Almanya | `/ulkeler/almanya/bloke-hesap/` | new | guide | bloke hesap almanya | Y36, AC 16; Semrush 170 [A] | DE 1.3 |
| R031 | P0 | W1 | Almanya | `/ulkeler/almanya/yasam-maliyeti/` | new | price | almanya yaşam maliyeti | Y36 (kaç para Y54) | DE 1.3 = 04-1D |
| R032 | P0 | W1 | Almanya | `/dil-okullari/almanya/` | exists | spoke | almanya dil okulu | Y54; Semrush 1,000 / KD 51 [A]; rewrite German-first | DE 1.4 |
| R033 | P0 | W2 | Almanya | `/araclar/nc-hesaplama/` | new | tool | almanya nc hesaplama | Y81 (nc puan hesaplama Y81); Semrush 260 [A] | DE 1.1 = 04 X2 |
| R034 | P0 | W3 | Polonya | `/universite/polonya/` | exists | pillar | polonya'da üniversite okumak | nd, C; headTerm change from "polonya üniversite başvurusu" | PL1 |
| R035 | P0 | W3 | Polonya | `/universite/polonya/tip/` | new | spoke | polonya'da tıp okumak | nd, C (elt, academix) | PL2 |
| R036 | P0 | W3 | Polonya | `/universite/polonya/fiyatlar/` | new-cond | price | polonya üniversite fiyatları | nd, C; also owns yaşam maliyeti (merges 04-1D polonya) | PL3 + 04-1D |
| R037 | P0 | W3 | Macaristan | `/universite/macaristan/` | exists | pillar | macaristan'da üniversite okumak | nd, C; headTerm change | HU1 |
| R038 | P0 | W3 | Macaristan | `/universite/macaristan/tip/` | new | spoke | macaristan'da tıp okumak | nd, C (densest competitor set) | HU2 |
| R039 | P0 | W1 | Macaristan | `/universite/macaristan/stipendium-hungaricum/` | new | guide | stipendium hungaricum | nd, C (3 competitors); deadline 15 Jan 2027 [W]; pulled into W1 | HU3 |
| R040 | P0 | W3 | Macaristan | `/universite/macaristan/fiyatlar/` | new-cond | price | macaristan üniversite fiyatları | nd, C; also owns yaşam maliyeti | HU4 + 04-1D |
| R041 | P0 | W3 | Çekya | `/universite/cekya/` | new-cond | pillar | çekya'da üniversite okumak | nd, C; legacy cekya-uni 1028w | CZ1 |
| R042 | P0 | W4b | İngiltere | `/ulkeler/ingiltere/` | exists | pillar | ingilterede eğitim | nd; retarget from "ingiltere eğitim" | E1 |
| R043 | P0 | W4b | İngiltere | `/ulkeler/ingiltere/vize/` | new | guide | ingiltere öğrenci vizesi | nd, C | N2 |
| R044 | P0 | W4b | İngiltere | `/universite/ingiltere/` | exists | spoke | ingilterede üniversite okumak | nd, C 2/6; retarget from "ingiltere üniversite başvurusu" | E3 |
| R045 | P0 | W4b | İngiltere | `/universite/ingiltere/ucas/` | new | guide | ucas başvurusu | nd, C 3/6 | N1 |
| R046 | P0 | W4b | İngiltere | `/yuksek-lisans/ingiltere/` | exists | spoke | ingiltere yüksek lisans | nd | E5 |
| R047 | P0 | W4b | İngiltere | `/yuksek-lisans/ingiltere/basvuru/` | new-cond | guide | ingiltere yüksek lisans başvurusu | nd | N5 |
| R048 | P0 | W4b | İngiltere | `/dil-okullari/ingiltere/` | exists | spoke | ingiltere dil okulu | nd | E8 |
| R049 | P0 | W4b | İngiltere | `/dil-okullari/ingiltere/fiyatlar/` | exists | price | ingiltere dil okulu fiyatları | SERP-observed (only UK/US SERP row) | E7 |
| R050 | P0 | W4b | İngiltere | `/dil-okullari/ingiltere/londra/` | exists | city | londra dil okulu | nd | E9 |
| R051 | P0 | W4b | Amerika | `/ulkeler/amerika/` | exists | pillar | amerikada eğitim | nd; retarget from "amerika eğitim" | E2 |
| R052 | P0 | W4b | Amerika | `/ulkeler/amerika/vize/` | new | guide | f1 vizesi | nd, C 4/6 | N3 |
| R053 | P0 | W4b | Amerika | `/universite/amerika/` | exists | spoke | amerikada üniversite okumak | nd; retarget | E4 |
| R054 | P0 | W4b | Amerika | `/yuksek-lisans/amerika/` | exists | spoke | amerikada yüksek lisans | nd; retarget from "abd yüksek lisans" | E6 |
| R055 | P0 | W4b | Amerika | `/dil-okullari/amerika/` | exists | spoke | amerika dil okulu | nd | E10 |
| R056 | P0 | W4b | Amerika | `/dil-okullari/amerika/fiyatlar/` | new-cond | price | amerika dil okulu fiyatları | nd; price-matrix gate | N4 |
| R057 | P0 | W1 | Cross-country | `/` | exists | hub | yurtdışı eğitim danışmanlığı | yurtdışı eğitim Y9; Trends 6.38 (largest pool); keep | 04 1C |
| R058 | P0 | W1 | Cross-country | `/universite/` | exists | hub | yurtdışında üniversite | Trends 3.19; no exact row; keep, add priority grid | 04 1C |
| R059 | P0 | W1 | Cross-country | `/yuksek-lisans/` | exists | hub | yurtdışında yüksek lisans | Y36; keep, add priority grid | 04 1C |
| R060 | P0 | W1 | Cross-country | `/ulkeler/` | exists | hub | yurtdışında okunacak ülkeler [I] | no data; retarget from "yurtdışı eğitim ülke seçimi"; P1 to P0 | 04 1C |
| R061 | P0 | W1 | Cross-country | `/rehber/` | exists | hub | yurtdışında okumak rehberi [I] | no data; retarget from "yurtdışı eğitim rehberi" (04 risk 8) | 04 s5 |
| R062 | P0 | W1 | Cross-country | `/sinavlar/` | exists | hub | yurtdışı sınav hazırlık | keep; add IMAT, TOLC/CEnT-S, telc tiles | merge |
| R063 | P0 | W1 | Cross-country | `/dil-okullari/` | exists | hub | yurtdışı dil okulu | keep; add Almanya, İtalya first in grid | merge |
| R064 | P0 | W1 | Cross-country | `/ulkeler/almanya-mi-italya-mi/` | new | comparison | almanya mı italya mı | D18 (daha kolay vize veriyor O36); merges IT-34 and 04 C2 | IT-34 = 04 C2 |
| R065 | P0 | W2 | Cross-country | `/araclar/` | exists | hub | yurtdışı üniversite hesaplama araçları [I] | absent; retarget from "yurtdışı eğitim araçları"; P2 to P0 | 04 1A |
| R066 | P0 | W2 | Cross-country | `/araclar/uygunluk-kontrolu/` | exists | tool | yurtdışı üniversite uygunluk kontrolü | absent; advisor review and UK Graduate Route fix | 04 X1 |
| R067 | P0 | W2 | Cross-country | `/araclar/butce-hesaplama/` | new-cond | tool | yurt dışında üniversite okumanın maliyeti | O24; merges 03 M7; cost-data gate | 04 X3 = M7 |
| R068 | P0 | W2 | Cross-country | `/ulkeler/okumak-icin-en-iyi-ulkeler/` | new | comparison | yurtdışında okumak için en iyi ülkeler | O36 (avrupa form Y54) | 04 C1 |
| R069 | P0 | W2 | Cross-country | `/ulkeler/ucretsiz-universite-olan-ulkeler/` | new | comparison | yurtdışında ücretsiz üniversite eğitimi veren ülkeler | Y36 | 04 C3 |
| R070 | P0 | W2 | Cross-country | `/rehber/yurtdisinda-okumak-icin-yks-sart-mi/` | new | guide | yurtdışında okumak için yks şart mı | Y54; slug aligned to head term | 04 G7 |
| R071 | P0 | W2 | Cross-country | `/rehber/yurtdisinda-yuksek-lisans-nasil-yapilir/` | new | guide | yurtdışında yüksek lisans nasıl yapılır | Y36 | 04 G6 |
| R072 | P0 | W2 | Cross-country | `/rehber/cocugumu-yurtdisinda-okutmak/` | new | guide | çocuğumu yurt dışında okutmak istiyorum | Y81 (AC 0, conversion page) | 04 G8 |
| R073 | P0 | W3 | Cross-country | `/rehber/yurtdisinda-tip-okumak/` | new | guide | yurtdışında tıp okumak | Y18 (mantıklı mı Y36, yks şart mı Y36); absorbs M2 | M1 + M2 |
| R074 | P1 | W4a | İtalya | `/universite/italya/basvuru-takvimi/` | new | guide | italya da üniversite başvuru tarihleri | O24 | IT-20 |
| R075 | P1 | W4a | İtalya | `/universite/italya/bolumler/` | new | hub | italya lisans bölümleri | Y36 | IT-17 |
| R076 | P1 | W4a | İtalya | `/universite/italya/mimarlik/` | new | spoke | italya'da mimarlık okumak | Y27 | IT-15 |
| R077 | P1 | W4a | İtalya | `/universite/italya/muhendislik/` | new | spoke | italya'da mühendislik okumak | Y27 | IT-16 |
| R078 | P1 | W4a | İtalya | `/universite/italya/ingilizce-programlar/` | new | guide | italya ingilizce üniversite | D18 (strategic) | IT-18 |
| R079 | P1 | W4a | İtalya | `/universite/italya/ozel-universiteler/` | new | guide | italya da özel üniversite fiyatları | Y54 | IT-19 |
| R080 | P1 | W4a | İtalya | `/universite/italya/en-iyi-universiteler/` | new | list | italya üniversite sıralaması | O24 | IT-30 |
| R081 | P1 | W4a | İtalya | `/universite/italya/milano/` | new | city | politecnico di milano bölümleri | Y36 | IT-25 |
| R082 | P1 | W4a | İtalya | `/universite/italya/roma/` | new | city | sapienza üniversitesi bölümleri | Y36 | IT-26 |
| R083 | P1 | W4a | İtalya | `/universite/italya/torino/` | new | city | torino üniversitesi bölümleri | O36 | IT-27 |
| R084 | P1 | W4a | İtalya | `/universite/italya/bologna/` | new | city | bologna üniversitesi bölümleri | O24 | IT-28 |
| R085 | P1 | W4a | İtalya | `/universite/italya/padova/` | new | city | padova üniversitesi bölümleri | O36 | IT-29 |
| R086 | P1 | W4a | İtalya | `/yuksek-lisans/italya/fiyatlar/` | new-cond | price | italya'da yüksek lisans ücretleri | Y54 | IT-14 |
| R087 | P1 | W4a | İtalya | `/yuksek-lisans/italya/psikoloji/` | new-cond | spoke | italya psikoloji yüksek lisans ücretleri | O54 | IT-37 |
| R088 | P1 | W4a | İtalya | `/ulkeler/italya/burslar/` | new | guide | italya burs | Y36 (burs başvuruları Y54); moved from /universite/italya/burslar/ | IT-24 |
| R089 | P1 | W4a | İtalya | `/ulkeler/italya/ogrenciyken-calismak/` | new | guide | italya dil okulu çalışma izni | Y54; moved from /rehber/ | IT-38 |
| R090 | P1 | W4a | İtalya | `/rehber/italya-ogrenci-vizesi-evraklari/` | new | guide | italya öğrenci vizesi için gerekli evraklar | Y36 | IT-31 |
| R091 | P1 | W4a | İtalya | `/rehber/italya-ogrenci-vizesi-hesapta-para/` | new | guide | italya öğrenci vizesi için hesapta ne kadar para olmalı | Y36 | IT-32 |
| R092 | P1 | W4a | İtalya | `/rehber/italya-ogrenci-vizesi-randevusu/` | new | guide | italya öğrenci vizesi randevu | O36 | IT-33 |
| R093 | P1 | W4a | İtalya | `/dil-okullari/italya/` | exists | spoke | italya dil okulu | O36 | IT-35 |
| R094 | P1 | W4a | İtalya | `/dil-okullari/italya/fiyatlar/` | new-cond | price | italya dil okulu fiyatları | Y54 (as "...2026"; year in title only) | IT-36 |
| R095 | P1 | W4a | Almanya | `/universite/almanya/basvuru-takvimi/` | new | guide | almanya üniversite başvuru tarihleri | Y54 (as "...2026") | DE 1.1 |
| R096 | P1 | W4a | Almanya | `/universite/almanya/basvuru-belgeleri/` | new | guide | almanya üniversite başvurusu için gerekli belgeler | Y54 | DE 1.1 |
| R097 | P1 | W4a | Almanya | `/universite/almanya/lise-mezunu/` | new | guide | lise mezunu almanya'da üniversite okuyabilir mi | Y54 | DE 1.1 |
| R098 | P1 | W4a | Almanya | `/universite/almanya/studienkolleg-giris-sinavi/` | new | spoke | studienkolleg sınavı | O36 | DE 1.1 |
| R099 | P1 | W4a | Almanya | `/universite/almanya/sartli-kabul/` | new-cond | guide | almanya şartlı kabul | Y36 | DE 1.1 |
| R100 | P1 | W4a | Almanya | `/universite/almanya/devlet-universiteleri/` | new | list | almanya devlet üniversiteleri | SERP-observed, no score | DE 1.1 |
| R101 | P1 | W4a | Almanya | `/universite/almanya/ozel-universiteler/` | new-cond | guide | almanya da özel üniversite fiyatları | Y54 | DE 1.1 |
| R102 | P1 | W4a | Almanya | `/universite/almanya/en-iyi-universiteler/` | new | list | almanya en iyi üniversiteler | Y54 | DE 1.1 |
| R103 | P1 | W4a | Almanya | `/universite/almanya/ingilizce-programlar/` | new | guide | almanya'da ingilizce lisans eğitimi | Y36 | DE 1.1 |
| R104 | P1 | W4a | Almanya | `/universite/almanya/bolumler/` | new | hub | almanya da hangi üniversite bölümleri var | Y36 | DE 1.1 |
| R105 | P1 | W4a | Almanya | `/universite/almanya/tip/` | new | spoke | almanya da tıp okumak ne kadar | Y36 (ücretleri Y54) | DE 1.1 |
| R106 | P1 | W4a | Almanya | `/universite/almanya/psikoloji/` | new | spoke | almanya'da psikoloji okumak | Y27 (YL şartları Y54) | DE 1.1 |
| R107 | P1 | W4a | Almanya | `/universite/almanya/muhendislik/` | new | spoke | almanya'da mühendislik okumak | Y18 | DE 1.1 |
| R108 | P1 | W4a | Almanya | `/universite/almanya/bremen/` | new | city | bremen üniversitesi | O36 (bölümleri O54) | DE 1.1 |
| R109 | P1 | W4a | Almanya | `/universite/almanya/dortmund/` | new | city | dortmund üniversitesi | O36 (bölümleri O54) | DE 1.1 |
| R110 | P1 | W4a | Almanya | `/yuksek-lisans/almanya/basvuru/` | new-cond | spoke | almanya'da yüksek lisans başvurusu | Y54 | DE 1.2 |
| R111 | P1 | W4a | Almanya | `/yuksek-lisans/almanya/ingilizce/` | new-cond | spoke | almanya ingilizce yüksek lisans | Y36 | DE 1.2 |
| R112 | P1 | W4a | Almanya | `/ulkeler/almanya/dil-kursu-vizesi/` | new | guide | almanya dil kursu vizesi | Y36 | DE 1.3 |
| R113 | P1 | W4a | Almanya | `/ulkeler/almanya/ogrenci-sigortasi/` | new | guide | almanya öğrenci sağlık sigortası | Y24 | DE 1.3 |
| R114 | P1 | W4a | Almanya | `/ulkeler/almanya/ogrenciyken-calismak/` | new | guide | almanya dil okulu çalışma izni var mı | Y24 | DE 1.3 |
| R115 | P1 | W4a | Almanya | `/ulkeler/almanya/burslar/` | new | guide | almanya bursları | Y18 (daad bursu Y18) | DE 1.3 |
| R116 | P1 | W4a | Almanya | `/rehber/almanya-veli-rehberi/` | new | guide | çocuğumu almanyada okutmak istiyorum | D27 (bloke hesap para transferi Y36) | DE 1.3 |
| R117 | P1 | W4a | Almanya | `/dil-okullari/almanya/fiyatlar/` | new-cond | price | almanya dil okulu fiyatları | Y54; Semrush 480 grouped [A] | DE 1.4 |
| R118 | P1 | W4a | Almanya | `/dil-okullari/almanya/sartlar/` | new | guide | almanya dil okulu şartları | Y36 | DE 1.4 |
| R119 | P1 | W4a | Almanya | `/dil-okullari/almanya/berlin/` | new-cond | city | berlin dil okulu | O36 | DE 1.4 |
| R120 | P1 | W4a | Almanya | `/dil-okullari/almanya/munih/` | new-cond | city | münih dil okulu | O36 | DE 1.4 |
| R121 | P1 | W4a | Almanya | `/sinavlar/testdaf-dsh/` | exists | exam | testdaf | Y18; Semrush 2,400 / KD 25 [A] | DE 1.4 |
| R122 | P1 | W4a | Almanya | `/sinavlar/telc/` | new | exam | telc | O4 (telc b2 Y6); Trends rising | DE 1.4 |
| R123 | P1 | W2 | Almanya | `/araclar/yks-ile-almanya-tercih-robotu/` | new | tool | yks puanı ile almanya'da okumak | O36; built 2026-11-05 as a port of AG's robot (user decision: MyGermanUniversity snapshot accepted, gate lifted) | 04 X5 |
| R124 | P1 | W3 | Polonya | `/ulkeler/polonya/` | new-cond | pillar | polonya yurtdışı eğitim danışmanlığı | autocomplete existence only, no band | merge decision |
| R125 | P1 | W3 | Polonya | `/universite/polonya/giris-sinavi/` | new | spoke | polonya üniversite giriş sınavı | nd, C | PL4 |
| R126 | P1 | W3 | Polonya | `/universite/polonya/dis-hekimligi/` | new | spoke | polonya'da diş hekimliği okumak | nd, C | PL5 |
| R127 | P1 | W3 | Polonya | `/universite/polonya/ingilizce-hazirlik/` | new | spoke | polonya ingilizce hazırlık | nd, C | PL8 |
| R128 | P1 | W3 | Polonya | `/universite/polonya/universiteler/` | new | list | polonya üniversiteleri | nd, C | PL9 |
| R129 | P1 | W3 | Polonya | `/universite/polonya/varsova/` | new | city | varşova'da üniversite okumak | nd, C | PL10 |
| R130 | P1 | W3 | Polonya | `/universite/polonya/krakow/` | new | city | krakov'da üniversite okumak | nd, C | PL11 |
| R131 | P1 | W3 | Polonya | `/yuksek-lisans/polonya/` | legacy | spoke | polonya yüksek lisans | nd, C; legacy 453w | PL12 |
| R132 | P1 | W3 | Polonya | `/ulkeler/polonya/vize/` | new | guide | polonya öğrenci vizesi | D4 (bloke hesap istiyor mu); moved from /universite/polonya/vize/ | PL7 |
| R133 | P1 | W3 | Polonya | `/ulkeler/polonya/burslar/` | new | guide | polonya bursu | nd; moved from /universite/polonya/burslar/ | PL6 |
| R134 | P1 | W3 | Macaristan | `/ulkeler/macaristan/` | new-cond | pillar | macaristan eğitim danışmanlığı | nd | merge decision |
| R135 | P1 | W3 | Macaristan | `/universite/macaristan/giris-sinavi/` | new | spoke | macaristan üniversite giriş sınavı | nd, C | HU5 |
| R136 | P1 | W3 | Macaristan | `/universite/macaristan/dis-hekimligi/` | new | spoke | macaristan'da diş hekimliği okumak | nd, C | HU6 |
| R137 | P1 | W3 | Macaristan | `/ulkeler/macaristan/vize/` | new | guide | macaristan öğrenci vizesi | nd, C; moved from /universite/macaristan/vize/ | HU7 |
| R138 | P1 | W3 | Macaristan | `/universite/macaristan/hazirlik-yili/` | new | spoke | macaristan ingilizce hazırlık | nd, C; split out of HU1 anchor | HU8 |
| R139 | P1 | W3 | Macaristan | `/universite/macaristan/universiteler/` | new | list | macaristan üniversiteleri | nd, C | HU9 |
| R140 | P1 | W3 | Macaristan | `/universite/macaristan/budapeste/` | new | city | budapeşte'de üniversite okumak | nd, C | HU10 |
| R141 | P1 | W3 | Macaristan | `/universite/macaristan/debrecen/` | new | city | debrecen'de üniversite okumak | nd, C | HU11 |
| R142 | P1 | W3 | Macaristan | `/universite/macaristan/szeged/` | new | city | szeged'de üniversite okumak | nd, C | HU12 |
| R143 | P1 | W3 | Macaristan | `/universite/macaristan/pecs/` | new | city | pecs'te üniversite okumak | nd, C | HU13 |
| R144 | P1 | W3 | Macaristan | `/yuksek-lisans/macaristan/` | legacy | spoke | macaristan yüksek lisans | nd, C; legacy 822w | HU14 |
| R145 | P1 | W3 | Çekya | `/ulkeler/cekya/` | new-cond | pillar | çekya yurtdışı eğitim danışmanlığı | autocomplete existence only, no band | merge decision |
| R146 | P1 | W3 | Çekya | `/universite/cekya/fiyatlar/` | new-cond | price | çekya üniversite fiyatları | nd, C; also owns yaşam maliyeti | CZ2 + 04-1D |
| R147 | P1 | W3 | Çekya | `/universite/cekya/tip/` | new-cond | spoke | çekya'da tıp okumak | nd, C | CZ3 |
| R148 | P1 | W3 | Çekya | `/universite/cekya/cekce-hazirlik/` | new-cond | spoke | çekya çekçe hazırlık | nd, C | CZ4 |
| R149 | P1 | W3 | Çekya | `/ulkeler/cekya/vize/` | new-cond | guide | çekya öğrenci vizesi | nd; no competitor page found; moved from /universite/cekya/vize/ | CZ5 |
| R150 | P1 | W3 | Çekya | `/universite/cekya/universiteler/` | new-cond | list | çekya üniversiteleri | nd, C | CZ6 |
| R151 | P1 | W3 | Çekya | `/universite/cekya/prag/` | new-cond | city | prag'da üniversite okumak | nd, C; legacy prag-baslangic 926w | CZ7 |
| R152 | P1 | W3 | Çekya | `/yuksek-lisans/cekya/` | legacy | spoke | çekya yüksek lisans | nd, C; legacy 822w | CZ8 |
| R153 | P1 | W4b | İngiltere | `/ulkeler/ingiltere/yasam-maliyeti/` | new | price | ingilterede yaşam maliyeti | nd | N6 = 04-1D |
| R154 | P1 | W4b | İngiltere | `/universite/ingiltere/foundation/` | exists | spoke | ingiltere foundation programı | nd | E11 |
| R155 | P1 | W4b | İngiltere | `/yuksek-lisans/ingiltere/chevening-bursu/` | new | guide | chevening bursu | nd, C 1/6 | N10 |
| R156 | P1 | W4b | İngiltere | `/dil-okullari/ingiltere/manchester/` | new-cond | city | manchester dil okulu | nd, C 4/6 | N12 |
| R157 | P1 | W4b | İngiltere | `/lise/ingiltere/` | exists | spoke | ingiltere lise | nd | E13 |
| R158 | P1 | W4b | İngiltere | `/lise/ingiltere/a-level/` | new | guide | a level nedir | nd, C 3/6 | N13 |
| R159 | P1 | W4b | İngiltere | `/yaz-okulu/ingiltere/` | exists | spoke | ingiltere yaz okulu | nd, C 4/6 | E15 |
| R160 | P1 | W4b | Amerika | `/ulkeler/amerika/yasam-maliyeti/` | new | price | amerikada yaşam maliyeti | nd; 04 had P2, 05 P1 | N7 = 04-1D |
| R161 | P1 | W4b | Amerika | `/universite/amerika/community-college/` | new | guide | amerikada community college | nd; open gap | N8 |
| R162 | P1 | W4b | Amerika | `/yuksek-lisans/amerika/basvuru/` | exists | guide | amerikada yüksek lisans başvurusu | nd | E12 |
| R163 | P1 | W4b | Amerika | `/dil-okullari/amerika/new-york/` | new-cond | city | new york dil okulu | nd, C 3/6 | N11 |
| R164 | P1 | W4b | Amerika | `/lise/amerika/` | exists | spoke | amerika lise | nd | E14 |
| R165 | P1 | W4b | Amerika | `/yaz-okulu/amerika/` | exists | spoke | amerika yaz kampı | nd | E16 |
| R166 | P1 | W2 | Cross-country | `/araclar/dil-okulu-fiyat-hesaplama/` | exists | tool | dil okulu fiyat hesaplama | D12 family; price-matrix gate | 04 X6 |
| R167 | P1 | W2 | Cross-country | `/rehber/universite-basvuru-belgeleri/` | exists | guide | üniversite başvuru belgeleri | DE family Y54; add checklist component X7 | 04 X7 |
| R168 | P1 | W3 | Cross-country | `/rehber/yurtdisinda-dis-hekimligi-okumak/` | new | guide | yurtdışında diş hekimliği okumak | nd, C (4 competitors) | M4 |
| R169 | P1 | W3 | Cross-country | `/rehber/yurtdisinda-eczacilik-okumak/` | new | guide | yurtdışında eczacılık okumak | yurtdışında eczacılık Y27 | M5 |
| R170 | P1 | W3 | Cross-country | `/ulkeler/polonya-macaristan-cekya-karsilastirma/` | new | comparison | polonya mı macaristan mı çekya mı | nd [I]; merges M3 and 04 C5 | M3 = 04 C5 |
| R171 | P1 | W4b | Cross-country | `/ulkeler/yurtdisinda-en-ucuz-universite/` | new | comparison | yurt dışında en ucuz üniversite | D18 | 04 C4 |
| R172 | P1 | W4b | Cross-country | `/yuksek-lisans/en-iyi-ulkeler/` | new | comparison | yurtdışında yüksek lisans için en iyi ülkeler | O36 | 04 C6 |
| R173 | P1 | W4b | Cross-country | `/yuksek-lisans/ucretsiz/` | new | guide | yurtdışında yüksek lisans ücretsiz | Y36, AC 9 | 04 C7 |
| R174 | P1 | W4b | Cross-country | `/yuksek-lisans/burslar/` | new | guide | yurtdışında yüksek lisans bursu | Y18 | 04 C8 |
| R175 | P1 | W4b | Cross-country | `/yuksek-lisans/mba/` | new | pillar | yurtdışı mba | nd, C 4/6 | 05 N9 |
| R176 | P1 | W4b | Cross-country | `/rehber/yurtdisi-universite-burslari/` | exists | guide | yurtdışı bursları | Y18 | 04 G5 = 05 E22 |
| R177 | P1 | W4b | Cross-country | `/rehber/yuksek-lisans-kabul-sartlari/` | exists | guide | yurtdışında yüksek lisans şartları | O24 | 04 G10 |
| R178 | P1 | W4b | Cross-country | `/yuksek-lisans/maliyetler/` | exists | spoke | yurtdışında yüksek lisans ne kadara mal olur | Y36 | 04 G11 = 05 E21 |
| R179 | P1 | W4b | Cross-country | `/rehber/ib-a-level-ap-karsilastirma/` | exists | comparison | ib a-level ap karşılaştırma | nd | 05 E20 |
| R180 | P1 | W4b | Cross-country | `/sinavlar/ielts/` | exists | exam | ielts nedir | nd, C 3/6; retarget from "ielts hazırlık" | 05 E17 |
| R181 | P1 | W4b | Cross-country | `/sinavlar/toefl/` | exists | exam | toefl hazırlık | nd | 05 E18 |
| R182 | P1 | W4b | Cross-country | `/sinavlar/sat/` | exists | exam | sat sınavı | nd | 05 E19 |
| R183 | P2 | W4c | İtalya | `/universite/italya/foundation/` | new-cond | spoke | italya foundation programları | O36 | IT-40 |
| R184 | P2 | W4c | İtalya | `/universite/italya/tasarim-moda/` | new-cond | spoke | italya moda tasarım okulları | O18 | IT-41 |
| R185 | P2 | W4c | İtalya | `/yuksek-lisans/italya/hukuk/` | new-cond | spoke | italya hukuk yüksek lisans şartları | O36 | IT-42 |
| R186 | P2 | W4c | İtalya | `/ulkeler/italya/konaklama/` | new | guide | italya yurt fiyatları | O36; moved from /rehber/ | IT-44 |
| R187 | P2 | W4c | İtalya | `/rehber/italya-ogrenci-vizesi-reddi/` | new | guide | italya öğrenci vizesi neden reddedilir | O24 | IT-43 |
| R188 | P2 | W4c | İtalya | `/araclar/isee-dsu-hesaplama/` | new-cond | tool | italya isee hesaplama | O36; P1 to P2 (regional thresholds, 04 s2.8) | IT-23 |
| R189 | P2 | W4c | Almanya | `/universite/almanya/munih/` | new | city | münih teknik üniversitesi dünyada kaçıncı sırada | Y36 | DE 1.1 |
| R190 | P2 | W4c | Almanya | `/universite/almanya/studienkolleg-listesi/` | new | list | studienkolleg berlin | Y36 | DE 1.1 |
| R191 | P2 | W4c | Almanya | `/universite/almanya/hochschulstart/` | new | spoke | hochschulstart | Y27 | DE 1.1 |
| R192 | P2 | W4c | Almanya | `/yuksek-lisans/almanya/hukuk/` | new-cond | spoke | almanya da yüksek lisans hukuk | Y36; critic: moved from /universite/almanya/hukuk/ (master's head on a lisans URL), master's-line gate | DE 1.1 |
| R193 | P2 | W4c | Almanya | `/yuksek-lisans/almanya/mimarlik/` | new-cond | spoke | almanya yüksek lisans mimarlık | O36; critic: moved from /universite/almanya/mimarlik/, same pattern as R011 | DE 1.1 |
| R194 | P2 | W4c | Almanya | `/universite/almanya/isletme/` | new | spoke | almanya en iyi işletme üniversiteleri | D27 | DE 1.1 |
| R195 | P2 | W4c | Almanya | `/universite/almanya/universite-turleri/` | new | guide | fachhochschule nedir | Y27 | DE 1.1 |
| R196 | P2 | W4c | Almanya | `/universite/almanya/yatay-gecis/` | new | guide | almanya üniversite yatay geçiş şartları | O36 | DE 1.1 |
| R197 | P2 | W4c | Almanya | `/universite/almanya/motivasyon-mektubu/` | new | guide | almanya motivasyon mektubu örneği | Y36 | DE 1.1 |
| R198 | P2 | W4c | Almanya | `/yuksek-lisans/almanya/doktora/` | new-cond | spoke | almanya doktora programları | Y36 | DE 1.2 |
| R199 | P2 | W4c | Almanya | `/ulkeler/almanya/konaklama/` | new | guide | almanya öğrenci yurtları | Y24 | DE 1.3 |
| R200 | P2 | W4c | Almanya | `/dil-okullari/almanya/hamburg/` | new-cond | city | hamburg dil okulu | O36 | DE 1.4 |
| R201 | P2 | W4c | Almanya | `/dil-okullari/almanya/koln/` | new-cond | city | almanya köln dil okulu | O36 | DE 1.4 |
| R202 | P2 | W4c | Almanya | `/sinavlar/goethe/` | new | exam | goethe sınavı nedir | Y6 | DE 1.4 |
| R203 | P2 | W4c | Almanya | `/rehber/almanca-seviyeleri/` | new | guide | almanca b1 | Y36 | DE 1.4 |
| R204 | P2 | W4c | Polonya | `/universite/polonya/eczacilik/` | new | spoke | polonya'da eczacılık okumak | nd, C | PL13 |
| R205 | P2 | W4c | Polonya | `/universite/polonya/wroclaw/` | new | city | wroclaw'da üniversite okumak | nd, C | PL14 |
| R206 | P2 | W4c | Polonya | `/universite/polonya/poznan/` | new | city | poznan'da üniversite okumak | nd, C | PL15 |
| R207 | P2 | W4c | Polonya | `/universite/polonya/lodz/` | new | city | lodz'da üniversite okumak | nd, C | PL16 |
| R208 | P2 | W4c | Polonya | `/universite/polonya/konaklama/` | new | guide | polonya öğrenci yurdu | nd; optional | PL17 |
| R209 | P2 | W4c | Polonya | `/dil-okullari/polonya/` | legacy | spoke | polonya dil okulu | nd, C; legacy 500w | PL18 |
| R210 | P2 | W4c | Macaristan | `/universite/macaristan/veterinerlik/` | new | spoke | macaristan'da veterinerlik okumak | nd, C | HU15 |
| R211 | P2 | W4c | Macaristan | `/universite/macaristan/eczacilik/` | new | spoke | macaristan'da eczacılık okumak | nd | HU16 |
| R212 | P2 | W4c | Macaristan | `/universite/macaristan/yatay-gecis/` | new | spoke | macaristan üniversite yatay geçiş | nd, C | HU17 |
| R213 | P2 | W4c | Macaristan | `/dil-okullari/macaristan/` | legacy | spoke | macaristan dil okulu | nd, C; legacy 480w | HU18 |
| R214 | P2 | W4c | Çekya | `/universite/cekya/brno/` | new-cond | city | brno'da üniversite okumak | nd, C | CZ9 |
| R215 | P2 | W4c | Çekya | `/ulkeler/cekya/burslar/` | new-cond | guide | çekya bursu | nd, C; moved from /universite/cekya/burslar/ | CZ10 |
| R216 | P2 | W4c | Çekya | `/universite/cekya/nostrifikasyon/` | new-cond | spoke | çekya nostrifikasyon | nd (admission-side only) | CZ11 |
| R217 | P2 | W4c | Çekya | `/dil-okullari/cekya/` | legacy | spoke | çekya dil okulu | nd; legacy 1116w | CZ12 |
| R218 | P2 | W4c | PL/HU/CZ | `/okullar/{okul}/ (12: Semmelweis, Debrecen, Szeged, Pecs, Corvinus, Budapest Metropolitan, WUM, Jagiellonian, Warsaw, Wroclaw Medical, Charles, CTU)` | new-cond | school | {üniversite adı} | nd, C; partner-list gate | U1-U12 |
| R219 | P2 | W4c | İngiltere | `/universite/ingiltere/en-iyi-universiteler/` | new | list | ingiltere en iyi üniversiteler | nd | N15 |
| R220 | P2 | W4c | İngiltere | `/universite/ingiltere/londra/` | new | city | londrada üniversite | nd | N17 |
| R221 | P2 | W4c | İngiltere | `/sertifika/ingiltere/` | exists | spoke | ingiltere sertifika programları | nd | E23 |
| R222 | P2 | W4c | İngiltere | `/araclar/ingiltere-finansal-kanit-hesaplama/` | new | tool | ingiltere öğrenci vizesi finansal kanıt | nd | N21 |
| R223 | P2 | W4c | Amerika | `/universite/amerika/en-iyi-universiteler/` | new | list | amerikanın en iyi üniversiteleri | nd | N16 |
| R224 | P2 | W4c | Amerika | `/universite/amerika/new-york/` | new | city | new york üniversiteleri | nd | N18 |
| R225 | P2 | W4c | Amerika | `/dil-okullari/amerika/boston/` | new-cond | city | boston dil okulu | nd | N14 |
| R226 | P2 | W4c | Amerika | `/yuksek-lisans/amerika/fulbright-bursu/` | new | guide | fulbright bursu | nd | N19 |
| R227 | P2 | W4c | Amerika | `/sertifika/amerika/` | exists | spoke | amerika sertifika programları | nd | E24 |
| R228 | P2 | W4c | Cross-country | `/rehber/yurtdisinda-veterinerlik-okumak/` | new | guide | yurtdışında veterinerlik okumak | D9 (the O18 is the "ekşi" variant) [D] | M6 |
| R229 | P2 | W4c | Cross-country | `/rehber/yurtdisindan-turkiyeye-yatay-gecis/` | new | guide | yurtdışından türkiye'ye yatay geçiş [I] | nd, C; critic: generic head to match the slug, "polonya'dan türkiye'ye yatay geçiş" becomes a supporting term | M8 |
| R230 | P2 | W4c | Cross-country | `/rehber/yurtdisi-universite-basvurusu/` | exists | guide | yurtdışı üniversite başvurusu | gerekenler family Y27 | 04 G12 |
| R231 | P2 | W4c | Cross-country | `/ulkeler/bloke-hesap-isteyen-ulkeler/` | new | comparison | bloke hesap hangi ülkelerde var | O24 | 04 1B |
| R232 | P2 | W4c | Cross-country | `/ulkeler/ingiltere-mi-amerika-mi/` | new | comparison | ingiltere mi amerika mı | nd; merges 05 N20 | 04 1B = N20 |
| R233 | P2 | W4c | Cross-country | `/ulkeler/almanya-mi-hollanda-mi/` | new | comparison | almanya mı hollanda mı daha iyi | O24 | 04 1B |
| R234 | P2 | W4c | Cross-country | `/araclar/basvuru-takvimi/` | new | tool | yurtdışı üniversite başvuru takvimi | absent | 04 X8 |
| R235 | P2 | W4c | Cross-country | `/araclar/sinav-puani-donusturucu/` | new | tool | ielts toefl karşılaştırma | absent | 04 X9 |
| R236 | P2 | W4c | Cross-country | `/araclar/burs-bulucu/` | new | tool | burs bulucu | absent; first as a section of /rehber/yurtdisi-universite-burslari/ | 04 X10 |
| R237 | P2 | W4c | Cross-country | `/sinavlar/gre/` | exists | exam | gre sınavı | nd | 05 E25 |
| R238 | P2 | W4c | Cross-country | `/sinavlar/gmat/` | exists | exam | gmat sınavı | nd | 05 E26 |
| ~~R239~~ | removed | n/a | Cross-country | ~~`/rehber/mezuniyet-sonrasi-calisma-izni/`~~ | exists, not targeted | guide | none (removed by critic: post-study work is job/residence, out of scope) | see 3.3 | 05 E27 |

### 3.3 Folded or held back (not in the register)

| Item | Report | Why | Trigger to revisit |
|---|---|---|---|
| `/ulkeler/almanya/danismanlik/` | 02 | Folded into `/ulkeler/almanya/` (K11) | none |
| `/rehber/polonya-mi-macaristan-mi-tip/` (M2) | 03 | Folded into `/rehber/yurtdisinda-tip-okumak/` (K7) | Search Console shows the pair query |
| `/ulkeler/{polonya,macaristan,cekya}/yasam-maliyeti/` | 04 | Folded into `/universite/{ulke}/fiyatlar/` (K4) | separate "yaşam maliyeti" impressions |
| `/dil-okullari/kurslar/italyanca/` (IT-45) | 01 | Domestic hobby courses; cluster default "do not build" | client runs Italian courses in Türkiye |
| `/dil-okullari/kurslar/almanca/` | 02 | Online or Türkiye German courses belong to the Campus German plan; CG product unverified | client confirms CG sells them (open question 7) |
| `/sinavlar/testas/` | 02 | No TestAS phrase in the AG data | a volume check or Search Console shows demand |
| Bremen and Dortmund German-course terms ("bremen dil kursu" Y81) | 02 | Local German-course demand routed to the Campus German school in the AG plan | client decision (open question 7) |
| Erasmus explainer | 02, 04 | Exchange of Turkish university students; not a CG product | client asks for it |
| `/rehber/mezuniyet-sonrasi-calisma-izni/` (was R239, exists) | 05 E27 | Critic: post-study work permits (Graduate Route, OPT) are job and residence topics, out of scope per 2.1. No headTerm work, no inbound links from cluster pages; user decides noindex, 301 to `/rehber/` or deletion | user decision |

### 3.4 Status totals

Status split [D, script]: exists 51, new 137, new-cond 56, legacy 6; 239 rows, 250 pages.
After the critic fixes (see "Critic review" at the end): exists 50, new 135, new-cond 58, legacy 6; 238 active rows, 249 pages; P0 73, P1 109, P2 67. The cross-country group drops to 45 pages (P2 11, 21 exist) and W4c to 67 pages (5 exist, 119 content agent-h); plan total about 518.5 content agent-h [D, recount of the edited register]. Tables in sections 1 and 7 still show the pre-critic figures.

## 4. Navigation, hubs and internal linking

### 4.1 Header and menu

- The desktop header and the mobile menu already carry **Araçlar = `/araclar/`** and **Blog = `/rehber/`** (commit 661d9cd; `src/data/nav.ts` lines for both menus) [D]. No change needed beyond the hub content below.
- There is no "Ülkeler" entry in the header today [D]. I do not add one here, because the header follows mock C and the user asked for targeted edits only; the seven country pillars are reached from the home destination grid, the line hubs, `/ulkeler/` and the footer. If you want an "Ülkeler" header link, it is a one-line `NavEntry` with `path: '/ulkeler/'` (your call).
- Unbuilt or gated targets never render as links in production: `resolveLink()` drops a route that is unknown or not built and warns in the build log [D, `src/data/nav.ts`]. The same rule must hold for in-content links (see 4.4, rule 9).

### 4.2 Country pillars under `/ulkeler/`

| Pillar | State | Head term | Role |
|---|---|---|---|
| `/ulkeler/italya/` | new, Wave 1 | italya eğitim danışmanlığı | Router plus commercial page: one card per line (üniversite, yüksek lisans, dil okulu, sertifika), country-wide topics (vize, yaşam maliyeti, burslar, öğrenciyken çalışmak, codice fiscale, konaklama), exams (IMAT, TOLC/CEnT-S), office block, lead form. |
| `/ulkeler/almanya/` | exists, Wave 1 retarget | almanya üniversite danışmanlık | Same pattern; absorbs the planned `/danismanlik/` page; links vize, bloke hesap, yaşam maliyeti, sigorta, çalışma, burslar, dil kursu vizesi, konaklama. |
| `/ulkeler/polonya/`, `/ulkeler/macaristan/`, `/ulkeler/cekya/` | new-cond, Wave 3 | "{ülke} yurtdışı eğitim danışmanlığı" / "macaristan eğitim danışmanlığı" | Thin routers: line cards, `vize`, `burslar`, the country `fiyatlar` page, the medicine page. Set `hasPillar: true` in `countries.json` when each is built. |
| `/ulkeler/ingiltere/`, `/ulkeler/amerika/` | exist, Wave 4b retarget | ingilterede eğitim, amerikada eğitim | Keep; add the new `vize` and `yasam-maliyeti` children. |
| `/ulkeler/` index | exists, Wave 1 retarget | yurtdışında okunacak ülkeler [I] | Plain destination index: the 7 priority pillars first (`byPriority`), then the others; links to the comparison pages (`/ulkeler/okumak-icin-en-iyi-ulkeler/`, `/ulkeler/almanya-mi-italya-mi/`, ...). No "en iyi" or "seçimi" in its H1 (that term belongs to the comparison page). |

A pillar must not use the line head terms ("{ülke}'da üniversite okumak", "{ülke}'da yüksek lisans", "{ülke} dil okulu") in its title, H1 or H2s; those belong to the line pages.

### 4.3 Line hubs and section hubs

| Hub | Change |
|---|---|
| `/` | Keeps the only bare "yurtdışı eğitim" head ("yurtdışı eğitim danışmanlığı", current value) [D]. Destination grid in priority order; tools strip (uygunluk, bütçe, NC); link to `/ulkeler/okumak-icin-en-iyi-ulkeler/`. |
| `/universite/` | Priority grid of the 7 country pages (`/universite/cekya/` only once built); "hangi yoldan" block linking the free-tuition and best-countries comparisons, the YKS guide and the eligibility tool; link to `/rehber/yurtdisinda-tip-okumak/` as "Tıp ve sağlık bilimleri". |
| `/yuksek-lisans/` | Priority grid adding italya and almanya (Wave 1), polonya, macaristan, cekya (Wave 3); links to the master's how-to, free, scholarship, best-countries and MBA pages. |
| `/dil-okullari/` | Almanya and İtalya first in the grid; links the price calculator. |
| `/sinavlar/` | Adds IMAT, TOLC/CEnT-S (Wave 1), telc (Wave 4a), Goethe (Wave 4c) next to the existing IELTS, TOEFL, SAT, GRE, GMAT, TestDaF/DSH. |
| `/araclar/` (nav "Araçlar") | One card per tool in priority relevance: uygunluk kontrolü, NC hesaplama, bütçe hesaplama, dil okulu fiyat hesaplama, YKS robotu (when built), then the P2 tools. Retarget its head term away from "yurtdışı eğitim araçları". |
| `/rehber/` (nav "Blog") | Retarget away from "yurtdışı eğitim rehberi". Group guides by the IA journey stages (karar, seçim, başvuru, vize, varış); pin the three cross-country P0 guides (YKS şart mı, yüksek lisans nasıl yapılır, çocuğumu yurt dışında okutmak) and the medicine guide. The `/rehber/` URLs stay flat (one level under the hub). |
| `/ofisler/{sehir}/` | Each office page gets a short İtalya and Almanya consultancy section linking the two pillars; the local queries ("almanya üniversite danışmanlık ankara/izmir", "italya üniversite danışmanlık ankara/izmir", O36 each [A]) are served there, not by new URLs. |

### 4.4 Internal linking rules (merged from the five reports)

1. **One owner per head term** (rule 2.4-1). After launch, check Search Console weekly for 6 weeks, then monthly: any query with impressions on two CG URLs is fixed by rewriting the non-owner page, not by redirecting [A, cluster 01].
2. **Every P0 and P1 page has at least 3 inbound internal links** from built pages; the "Linked from" columns of the cluster reports are the minimum list. Run the existing link and orphan checks after each wave [A; the 3-link floor is the clusters' target, not measured yet].
3. **Spoke to hub:** a breadcrumb plus a link to the hub in the first two paragraphs, anchor = the hub's head term or a close variant. **Hub to spokes:** topic cards in the first screen block.
4. **Journey chain:** each guide ends with one "sonraki adım" link to the next stage (karar, seçim, başvuru, vize, varış), then the standard lead block (F-kısa form, WhatsApp line per IA: WA-uni for lisans, yüksek lisans, lise and sertifika; WA-dil for dil and yaz; WA-sınav for exams).
5. **Anchors:** descriptive Turkish phrases from the target's head term; one contextual link per target per page (first mention); never the same anchor for two different targets (for example "İtalya öğrenci vizesi" always points to `/ulkeler/italya/vize/`, "vize randevusu" always to the randevu guide). Long guides carry about 6 to 12 contextual links [A, cluster 01, from the AG competitor sample].
6. **Tools:** tool links to guide and guide links to tool; never tool to tool for the same query. The NC explainer links the NC tool once as a card. Every university and master's page links the eligibility tool; every language-school page links the price calculator; every cost page links the budget calculator with the country preset.
7. **Comparisons** link down to country pages with the country name as anchor; country pages link back to a comparison only from the related block, so a comparison page never becomes the strongest page for a country term.
8. **Medicine mesh:** `/rehber/yurtdisinda-tip-okumak/` links each country `tip` page (İtalya, Almanya, Polonya, Macaristan, Çekya) and IMAT; each country `tip` page links back with the anchor "yurtdışında tıp okumak", plus its exam, cost and visa pages and its medical cities.
9. **Do not link pages that are not built or are gated** (`dataGaps`, unconfirmed `countryLines`); the production build must drop such links, as the chrome already does [D for chrome; in-content links need the same check, I].
10. **Order** every list by `byPriority` (İtalya, Almanya, Polonya, Macaristan, Çekya, İngiltere, Amerika, then the rest).
11. **Out of scope:** no links to professional denklik, Ausbildung, job, residence or company pages; `/rehber/yok-denkligi/` is the only recognition link.
12. **FAQ ownership:** each FAQ question lives on one page (for example IMAT questions on `/sinavlar/imat/`, DSU on the DSU page); other pages show a one-line answer and a link. FAQPage JSON-LD only for visible FAQs.
13. **Sister brand:** no contextual CG to Avrupa Göç links and no cross-canonicals (rule 2.3).

## 5. Tools to build

Hours are cluster 04's estimates for one developer who knows this repo (vanilla TS islands, "Astro only, no React") plus the separate data-collection line, which needs a person with source access and an advisor sign-off; copywriting is counted in the content hours of section 7 [A]. Rows marked [I] are my estimates for tools cluster 04 did not cost. Every new tool needs an entry in the `TOOLS` map of `src/pages/araclar/[tool].astro`, an island under `src/components/tools/`, a content file with `headTerm`, `dataGaps`, FAQs, the "Nasıl hesaplıyoruz", sources and "Son güncelleme" blocks, `WebApplication` JSON-LD, the `calculator_*` or `eligibility_*` events, and a result that is visible before any personal data is asked (lead form carries the calculation JSON) [A].

| Tool | URL | Pri / wave | Data needed | Data exists? | Dev h | Data h | Total |
|---|---|---|---|---|---|---|---|
| X1 Eligibility check | `/araclar/uygunluk-kontrolu/` (exists) | P0 / W2 | Advisor review of the 36 country entries in `uniMatch.ts`; UK Graduate Route text (18 months for applications from 1 Jan 2027 [W]); PL/HU/CZ language-of-instruction rules; remove job and residence claims; sort by priority | yes, unreviewed (`ELIGIBILITY_REVIEWED = false`) [A] | 4-6 | 4-6 | 8-12 |
| X2 NC calculator | `/araclar/nc-hesaplama/` | P0 / W2 | Modified Bavarian formula with user-entered Nmax, Nmin, Nd, cited from KMK and a university page; optional Turkish-diploma preset only from an official grading source | formula public; preset values not in the repo | 8-12 | 3-5 | 11-17 |
| X3 Budget calculator (7 countries, country preset) | `/araclar/butce-hesaplama/` | P0 / W2, gated | Per country: tuition by type and language, rent by city tier, food, transport, insurance, visa fee, proof-of-funds amount (Germany blocked account 11,904 EUR per year for 2026 [W]), flights, one-off costs, FX date | partial: only the USD floors in `uniMatch.ts` and AG's own Germany FAQ figures (AG's figures are not reusable as CG data) [A] | 18-26 | 21-28 | 39-54 |
| X5 YKS tercih robotu (port of AG's robot, user decision 2026-11-05) | `/araclar/yks-ile-almanya-tercih-robotu/` | P1 / W2, built | AG's field list, programme mapping and university list ported to `src/data/yks-robot/`; MyGermanUniversity snapshot copied with source and fetchedAt (user accepts it as AG does); KVKK notice line + `kvkk_notice_accepted: true` instead of a checkbox (user decision); AG's YKS to NC line kept as a placeholder in `src/data/yks-robot/nc-tables.ts` until the client sends the verified table | built; open: the client's verified NC table [A] | 32-48 | 10-16 | 42-64 |
| X6 Language-school price calculator | `/araclar/dil-okulu-fiyat-hesaplama/` (exists) | P1 / W2, gated | Client price matrix (school x city x week x accommodation, currency, validity) | no (`priceMatrix` holds only a README) [A] | 0 (built) | client | n/a |
| X7 Application checklist component | inside `/rehber/universite-basvuru-belgeleri/` and each `/universite/{ulke}/` page (no own URL) | P1 / W2 | Item lists per country from official sources (İtalya and Almanya first) | format yes, content no | 6-10 | 14-21 | 20-31 |
| X8 Deadline planner | `/araclar/basvuru-takvimi/` | P2 / W4c | Intake windows per country and level, exam dates (IMAT, TOLC/CEnT-S, SAT), Universitaly, Stipendium Hungaricum, UCAS, Common App; an owner per cycle | no | 14-20 | 8-12 | 22-32 |
| X9 Exam score converter | `/araclar/sinav-puani-donusturucu/` | P2 / W4c | Published concordance tables (IELTS, TOEFL, Duolingo, PTE, CEFR, TestDaF/DSH/Goethe/telc) with version and check date | public, not in repo | 8-12 | 4-6 | 12-18 |
| X10 Scholarship finder | first as a section of `/rehber/yurtdisi-universite-burslari/`, URL `/araclar/burs-bulucu/` later | P2 / W4c | 20-30 named schemes (country, level, funder, cover, eligibility for Turkish citizens, window, official link, check date) | no | 12-18 | 16-24 | 28-42 |
| ISEE/DSU estimator | `/araclar/isee-dsu-hesaplama/` | P2 / W4c, gated | Current regional DSU thresholds per region and year, ISEE parificato rules; "estimate only" disclaimer | no [A] | 10-14 [I] | 8-12 [I] | 18-26 [I] |
| UK proof-of-funds calculator | `/araclar/ingiltere-finansal-kanit-hesaplama/` | P2 / W4c | gov.uk maintenance amounts, London vs outside London, 28-day rule | no | 6-8 [I] | 2-4 [I] | 8-12 [I] |
| Optional comparison template T14 | n/a | optional | none | n/a | 8-12 | 0 | 8-12 |

Wave 2 total for X1, X2, X3, X5, X7 is about 120 to 178 hours (midpoint 149, used in section 7); the P2 tools in Wave 4c are about 88 to 130 hours (midpoint 109) [I, sums of the ranges above]. Not planned, on purpose: a Turkish-grade to 4.0/UK-class converter (no official conversion exists), Ausbildung, job or residence tests (out of scope) [A, cluster 04 section 2.8].

Order inside Wave 2: X2 (no data gate, highest-scored term in the Germany data) and X1 (fixes stale claims) first, then X7, then X3 once the cost data is collected, then X5 only after the licence and ownership answer (open question 8).

## 6. Content production method

### 6.1 Frontmatter per page (content collection `pages`)

The schema in `src/content.config.ts` already has the fields this plan needs [D]:

| Field (existing) | Use in this plan |
|---|---|
| `headTerm` | The register's head term, exactly one per URL. `scripts/check-seo.mjs` already fails the build on a duplicate non-null `headTerm` [D, lines 194-197]. |
| `priority`, `phase` | The register priority; phase from `10-build-plan.md`. |
| `sources: [{ name, url, accessed }]` | Every official source actually opened while writing, with the access date. Minimum 2 per page, 3 or more for YMYL pages (medicine, visa, money proof). |
| `author`, `reviewer` (references to `consultants`) | The `consultants` collection is empty until the client supplies signed people; its README forbids placeholder people [D]. Leave both unset until then (the AG equivalent `kontrol_eden` is also left blank for the firm to fill). |
| `dataGaps: string[]` | Non-empty means preview-only [D]. Use it for every client fact the page needs: `line-confirmation`, `partner-list`, `price-matrix`, `cost-data`, `reviewer`, `official-date` (a deadline or amount not yet published). |
| `updatedDate`, `publishedDate` | Bumped only when the content really changes; feeds the sitemap `lastmod` [A]. |
| `legacyPaths`, `mergedFrom` | For the legacy URLs (PL/HU/CZ YL and dil pages, `cekya-uni` to `/universite/cekya/`, `prag-baslangic` to `/universite/cekya/prag/`, `macaristan-ingilizce-hazirlik` to `/universite/macaristan/hazirlik-yili/`) [A, cluster 03 C13]. |
| `title` (max 60), `description` (70-155), `h1`, `lead` | Head term in title and H1; year only in the title, never in the URL. |
| `sections.costs`, `sections.faqs`, `sections.related` | Cost rows with `gap` instead of invented numbers; FAQs from the `faqs` collection (reuse the `source: live` items, set `reviewed: true` only after review); max 4 related cards. |

Proposed additions (small schema change, needs your OK) [I]:
- `supportingTerms: string[]` (max about 8): the cluster row's supporting keywords, used in H2s and FAQ questions. A new check in `check-seo.mjs` fails when a page's `supportingTerms` contains another page's `headTerm` (the cannibalisation guard in code form).
- `reviewBy: date`: next re-check date for volatile facts (visa rules, deadlines, amounts); a build warning lists pages past the date.
- `ymyl: boolean`: medicine, visa, money-proof and scholarship-deadline pages; when true and `reviewer` is unset, the page keeps `dataGaps: ["reviewer"]`. This means these pages render on preview only until the client names a reviewer (see open question 5). If you prefer to publish them unsigned, drop this field.

### 6.2 Authoring rules (ported from the Avrupa Göç YAZIM-KILAVUZU, adapted to CG)

Ported as they are [D, `17-seo/icerik/YAZIM-KILAVUZU.md` section 3]:
1. **Answer first.** The first paragraph answers the page's question directly; detail follows.
2. **Sourced numbers only.** Every fee, amount, date and rule comes from an official or primary source listed in `sources`. Official sources by country, from the cluster reports: DAAD, uni-assist, hochschulstart, the German Federal Foreign Office and missions, testdaf.de, KMK (Germany); universitaly.it, MUR, studiare-in-italia, cisia.it, cimea.it, the Italian consulates in İstanbul, Ankara and İzmir, the regional DSU bodies, INPS (Italy); NAWA and Study in Poland; Stipendium Hungaricum and Tempus Public Foundation; Study in Czechia and the Czech ministries; gov.uk, UCAS, Chevening; travel.state.gov, ICE Study in the States, EducationUSA, Fulbright Türkiye; ÖSYM and YÖK on the Turkish side. A number not found in a source is not written. Facts that can change carry "(Kasım 2026 itibarıyla; başvurudan önce resmi sayfadan teyit edin)" with the real month.
3. **Forbidden:** "%100 garanti", sure admission or visa promises; Ausbildung, job search or placement promises; presenting "şartlı kabul" as a separate programme (it is one route to admission); invented student stories, statistics or reviews; the em-dash character (use comma, colon, parentheses or a short hyphen).
4. **Tone:** plain Turkish, "sen" to the student, "siz" in parent sections, short sentences, concrete facts instead of marketing.
5. **Length and FAQ:** 1,100-1,800 words for guides; 4-6 FAQ questions taken from the head and supporting terms. City, list and router pages may be shorter, but never thin: at least a few facts specific to that city or list, otherwise the content stays a section of the country page [A, cluster 05 risk 7].
6. **Internal links:** at least 3 in the body, only to register URLs that are built (rule 4.4-9).
7. **Body syntax:** H2/H3, paragraphs, bold, links, lists, tables, note boxes, FAQ at the end; no H1 in the body, no raw HTML (CG's templates render the sections).

Adapted for CG:
8. **Company data:** AG's rule 3 lists AG's own verified ranges (rent, contribution, monthly cost, student income); these are AG's company facts and are **not** reused. CG uses only figures the client supplies (price matrix, fee policy) or official sources.
9. **Company mentions:** "Campus Global" at most 2 times per page, in natural places; offices are the six CG offices in the collection: Adana, Ankara, Antalya, Bursa, İstanbul, İzmir [D, `src/content/offices`]. Never name Avrupa Göç in body copy (rule 2.3).
10. **Original content:** write from the sources, not from AG or competitor pages; run the overlap check against the AG counterpart (rule 2.3); no translated competitor tables.
11. **Medicine (YMYL):** admission, exams, cost and an informational YÖK denkliği paragraph only; no STS, tescil or TUS walkthrough, no outcome claims; advisor review before publishing [A, cluster 03 R2].
12. **Student-visa pages:** say what CG does and does not do (advice vs filing; UK immigration advice is regulated, legal check pending) and add a dated "son kontrol" banner [A, clusters 01 and 05].
13. **Stale-fact sweep in Wave 1:** remove the job and residence claims in `uniMatch.ts` before X1 goes to production [A]; the UK Graduate Route line there is a post-study work claim too, so drop it or reduce it to a one-line dated fact without a work promise (critic, user to confirm). `/rehber/mezuniyet-sonrasi-calisma-izni/` is no longer a register page (3.3).

### 6.3 Production flow per page (agents) [I]

1. Brief: the register row plus the cluster report row (supporting terms, links, notes, client facts).
2. Source pass: open the official pages, record each in `sources` with today's date; anything not found becomes a `dataGaps` entry, never a guessed value.
3. Draft in the template (frontmatter, sections, body, FAQ) following 6.2.
4. Checks: the schema (title max 60, description 70-155), `check-seo` (headTerm uniqueness), `check-links` and `check-placeholders` (scripts exist in `scripts/` [D]), the overlap check against AG, an em-dash grep.
5. Human gate: client facts and, for YMYL pages, the named reviewer. Then `dataGaps` is cleared and the page renders in production.

I ran no web search for this plan; facts marked [W] come from the cluster reports' snippet checks and are all unverified at the official source.

## 7. Waves

Content agent-hours [I] use flat rates per page: new P0 page 3.0 h, new P1 2.5 h, new P2 2.0 h (official-source pass, draft, frontmatter, FAQ, links, checks), existing page edit or retarget 1.0 h; tool pages are costed in the tool column (section 5 midpoints). Excluded: client answers, advisor review, design review. Page and hour figures are computed by script from the register [D].

| Wave | Scope | P0 | P1 | P2 | Pages | of which exist | Content agent-h | Tool h | Total h | Timing constraint |
|---|---|---|---|---|---|---|---|---|---|---|
| **W1** | İtalya and Almanya P0 (32 pages, incl. 5 conditional on the master's line), hub edits (`/`, `/universite/`, `/yuksek-lisans/`, `/ulkeler/`, `/rehber/`, `/sinavlar/`, `/dil-okullari/`), `/ulkeler/almanya-mi-italya-mi/`, Stipendium Hungaricum (exception), stale-fact sweep | 41 | 0 | 0 | 41 | 14 | 95 | 0 | 95 | SH page indexed by early Dec 2026 (deadline 15 Jan 2027 [W]); Germany summer-semester deadline typically 15 Jan [W] |
| **W2** | Tools: NC, eligibility (review and fixes), budget (gated), checklist component, YKS robot (gated), `/araclar/` hub, and the cross-country decision pages that embed them (best countries, free-tuition countries, YKS şart mı, YL nasıl yapılır, çocuğumu yurt dışında okutmak) | 9 | 3 | 0 | 12 | 4 | 17 | 149 | 166 | NC tool before the Germany pages go live, so they can link it |
| **W3** | Polonya, Macaristan, Çekya P0 and P1 (pillars, medicine, cost, exams, visa, cities, YL legacy pages) plus the cross-country medicine guides and the three-country comparison | 8 | 32 | 0 | 40 | 2 | 100 | 0 | 100 | Medicine pages indexed by about May 2027 for the July peak [A, Trends proxy] |
| **W4a** | İtalya and Almanya P1: Italy visa children, money and calendar pages first, then departments, cities, scholarships, Germany calendar, documents, visas for language courses, insurance, telc | 0 | 49 | 0 | 49 | 2 | 119.5 | 0 | 119.5 | Italy money and visa pages by end of Feb 2027; Italy calendar refresh Mar and May; Germany burslar by Aug-Sep [A] |
| **W4b** | İngiltere and Amerika P0 and P1 (10 cheap P0 retargets, UCAS, the two visa pages, UK master's application, cost pages, community college, Chevening, A-Level, city language schools) plus cross-country P1 (master's free, scholarships, best countries, MBA, existing generic guides and exam pages) | 15 | 25 | 0 | 40 | 23 | 68 | 0 | 68 | UCAS main deadline 13 Jan 2027 [W]; UK and US visa facts re-checked quarterly |
| **W4c** | All P2, evidence-gated: Search Console impressions, partner lists or price data (incl. the 12 `/okullar/` pages and the five P2 tools) | 0 | 0 | 68 | 68 | 6 | 120 | 109 | 229 | Build per trigger; review after 8-12 weeks of impressions |
| **All** | | **73** | **109** | **68** | **250** | **51** | **519.5** | **258** | **777.5** | |

Notes [I]:
- The order follows your brief (W1 Italy and Germany P0, W2 tools, W3 PL/HU/CZ, W4 the rest). Because İtalya is priority 1 and its P1 money and visa pages have a February deadline, W4a can start in parallel with W3 if more than one agent runs; W3 and W4a do not share pages.
- 56 pages are `new-cond`: they can be drafted in their wave but stay preview-only until the client answers (section 8). If the master's line is not confirmed for İtalya and Almanya, the 13 `/yuksek-lisans/{italya,almanya}/*` pages (5 of them in W1; R192 and R193 moved there by the critic) fall back to the 301 plan (redirect to `/yuksek-lisans/`) and W1 shrinks to 36 pages.
- Before W3 and W4b, a 30-minute autocomplete pass per country with the AG harvest scripts (`17-seo/veri/scripts`) is cheap and would re-order the P1 pages of Polonya, Macaristan, Çekya, İngiltere and Amerika, which today rest on competitor structure, not on demand data [A, clusters 03, 04, 05]. This is the "fine-tuning later" step, not a blocker.

## 8. Open questions only the client can answer

These are facts the plan cannot invent. Each unblocks the `new-cond` rows named.

1. **Which lines CG really serves per country.** İtalya and Almanya master's (13 `/yuksek-lisans/{italya,almanya}/*` pages after the critic fixes); Polonya, Macaristan, Çekya university, master's and language school (Çekya has no page at all today); İngiltere and Amerika lines (all `countryLines.json` rows are `conditional`) [A].
2. **Partner universities and schools per country:** medical faculties (Polonya, Macaristan, Çekya, İtalya), private universities and conditional-admission partners (Almanya, İtalya), Studienkolleg and foundation partners, design and fashion academies (İtalya), community colleges (Amerika), language schools per city. This gates the city language-school pages, the private-university pages and the 12 `/okullar/` pages.
3. **Prices:** the language-school price matrix (school x city x week x accommodation, currency, validity, FX policy) and tuition and rent bands for Polonya, Macaristan, Çekya. Without them the price pages and the budget calculator stay preview-only.
4. **Service scope and fee policy:** what CG does for Universitaly pre-enrolment, DSU and ISEE, DoV/CIMEA, uni-assist, Stipendium Hungaricum applications, visa files (advice only or filing; UK advice is regulated), accommodation; whether CG has a blocked-account provider partnership or affiliate link; the exact "ücretsiz danışmanlık" wording.
5. **Named consultants** for the `author` and `reviewer` fields, at least one each for medicine, student visas and law-related pages, so YMYL pages can leave preview.
6. **Student stories with written consent** (none exist for İtalya; wanted for Debrecen, Pecs, Varşova, Prag, UK and US), for the "yorumlar / ekşi" queries.
7. **Products sold in Türkiye:** exam preparation (IMAT, CEnT-S, medicine entrance tests), German or Italian courses in Türkiye or online, and whether CG represents the Campus German school for the Bremen and Dortmund German-course terms ("bremen dil kursu" is Y81 in the data [A]).
8. **YKS robot data:** may CG reuse the department-to-programme mapping that sits in the Avrupa Göç robot folder, and does CG have a licence for the MyGermanUniversity snapshot? Without both, only the NC calculator ships.

## Critic review

Date: 2026-11-04. Reviewer: critic subagent. Scope: this plan plus the five cluster reports. Checks run by script in this step [D]: register URLs vs the `path` frontmatter of all 125 files under `src/content/pages/**/*.md`; duplicate URLs and head terms; URL shape (lowercase ASCII, trailing slash, max 3 levels, no year); every `[YOD]nn` evidence claim vs `17-seo/veri/keyword-evreni.csv` and `keyword-tum-gruplar.json` (6,443 rows); the top 25 scored rows per in-scope AG cluster vs the text of this plan and the cluster reports. Web checks (standard search, secondary sources only, still [W]): Stipendium Hungaricum 2027/28 deadline reported as 15 Jan 2027; German blocked account reported as EUR 992 per month / EUR 11,904 per year for 2026. Both match the plan; neither was read on the official page.

### C1. Fixes applied in this file

| # | Where | Problem | Fix |
|---|---|---|---|
| F1 | R239, 2.1, 3.3, 6.2-13 | `/rehber/mezuniyet-sonrasi-calisma-izni/` (post-study work permit, Graduate Route, OPT) is a job and residence topic, outside the 2026-11-04 decision; AG itself files the related row under "Ausbildung & İş (hizmet yok)" [D] | Removed from the register; listed in 3.3 with "user decides noindex, 301 or delete"; Graduate Route line in `uniMatch.ts` flagged for removal or a neutral dated fact |
| F2 | R192, R193 | Master's head terms ("almanya da yüksek lisans hukuk", "almanya yüksek lisans mimarlık") sat on lisans URLs `/universite/almanya/{hukuk,mimarlik}/`, breaking rule 2.4-2 and the Italy pattern (R011, R185) | Moved to `/yuksek-lisans/almanya/hukuk/` and `/yuksek-lisans/almanya/mimarlik/`, status new-cond (master's-line gate); 8.1 and the W1 note now say 13 master's pages |
| F3 | R228 | Evidence "O18" belonged to the "ekşi" variant; the head term itself is D9 [D] | Evidence corrected |
| F4 | R023 | "studienkolleg nedir" has no row; Y36 belongs to "studienkolleg" [D] | Evidence corrected |
| F5 | R229 | Country head ("polonya'dan türkiye'ye yatay geçiş") on a generic slug | Head made generic [I]; Polonya phrase becomes supporting |
| F6 | R180 | Built page's headTerm is "ielts hazırlık"; the register said "exists" without the retarget | Retarget noted |
| F7 | Line 4 | "123 page files" | 125 (incl. 2 fixture pages) |
| F8 | 3.4 | Totals | Post-critic totals added: 238 rows, 249 pages, P0 73 / P1 109 / P2 67, exists 50, new 135, new-cond 58, legacy 6 (script recount). Sections 1 and 7 tables still show pre-critic figures (cross-country 45 not 46, W4c 67 pages, 119 content-h, total about 518.5 h) |

Passed without change [D]: no duplicate URL, no duplicate head term, every "exists" row is a built file and no "new" row is built, no URL deeper than 3 levels or with a year; 113 of the 118 rows with a band+score claim match the AG data exactly; of the other five, R023 and R228 are fixed above, R097 matches once "almanya'da" is read as "almanya da" (Y54), and R132 and R166 cite a variant or family score that the row already labels.

### C2. High-score keywords not mapped anywhere (add as `supportingTerms`) [D for the scores, I for the target]

| Keyword (AG band+score) | Target page |
|---|---|
| yurtdışında hemşirelik yüksek lisans nasıl yapılır (Y54) | R071 `/rehber/yurtdisinda-yuksek-lisans-nasil-yapilir/` (H2 on subject routes; master's only, no nursing licensing) |
| avrupa da yüksek lisans şartları (Y36), yurtdışında psikoloji yüksek lisans şartları (O36) | R177 `/rehber/yuksek-lisans-kabul-sartlari/` |
| bremen üniversitesi kaçıncı sırada / dünyada kaçıncı sırada (O54), bremen üniversitesi şartlı kabul, başvuru tarihleri (O54), constructor university (Y27; "minors" O54) | R108 `/universite/almanya/bremen/` |
| dortmund üniversitesi dünya sıralaması, şartlı kabul, başvuru tarihleri (O54) | R109 `/universite/almanya/dortmund/` |
| almanya üniversite öğrenci adayı vizesi (O36), almanya öğrenci vizesi ücreti (O36), almanya öğrenci vizesi danışmanlık (O36) | R029 `/ulkeler/almanya/vize/` |
| almanya dil okulu vizesi nasıl alınır / kaç günde çıkar (Y36) | R112 `/ulkeler/almanya/dil-kursu-vizesi/` |
| bloke hesap nedir (Y36), almanya bloke hesap açma / fintiba / ücreti (Y36-O36), almanya bloke hesap yüksek lisans (Y36) | R030 `/ulkeler/almanya/bloke-hesap/` (no provider ranking unless the client has a partnership, 8.4) |
| yurtdışında okuyan öğrenciler yurtdışı çıkış harcı öder mi (Y36); yurtdışında yüksek lisans askerlik tecil (O24) | FAQ on R072 `/rehber/cocugumu-yurtdisinda-okutmak/` (and R071 for askerlik), no own URL |

Not mapped on purpose and already documented in 3.3: "almanca kursu {şehir}" (Y54, local German courses, open question 7) and "bremen dil okulu fiyatları" (O54).

### C3. Built pages outside the register (not duplicated, but must be wired) [D]

- `/sertifika/italya/` ("italya sertifika programları"): priority-country page missing from the register; the R001 pillar's sertifika card should point to it.
- `/rehber/yok-denkligi/`: the only allowed recognition link (4.4-11); keep its headTerm.
- Hubs `/lise/`, `/yaz-okulu/`, `/sertifika/`: not in the Wave 1 hub edits; give them the same `byPriority` grid.
- `/yaz-okulu/veli-rehberi/` ("yaz okulu veli rehberi"): near R072 and R116; keep it summer-school only and link both.
- `/dil-okullari/fiyatlar/` ("dil okulu fiyatları") sits next to the R166 calculator; the guide links the tool, never the same anchor.
- `/universite/hollanda/` is a link target for R233. Non-priority countries (Kanada, İrlanda, Malta, Avustralya, Dubai, ...), `/work-and-study/*` and `/work-and-travel/*` are in scope per the user and stay as built.

### C4. Unresolved (needs the user or Search Console)

1. Close-intent pairs that may cannibalise even with distinct head terms: R012 `/ulkeler/italya/vize/` vs R090 evrak guide; R071 "nasıl yapılır" vs R177 "şartları"; R069 free-tuition countries vs R171 cheapest university vs R173 free master's. Kept per the cluster reports; watch with rule 4.4-1.
2. R089 and R114 head terms contain "çalışma izni"; they are student hour-limit pages, but the phrase sits on the education/work boundary. Keep or rename to "öğrenciyken çalışmak" heads: user's call.
3. HU7 and CZ5 supporting terms include "öğrenci oturum izni"; acceptable only as the enrolled student's step (as for Italy), never generic residence.
4. Rule 2.4-4 says each pillar owns "{ülke} eğitim danışmanlığı", but R042 and R051 own "ingilterede / amerikada eğitim"; no demand data either way.
5. All [W] facts (SH deadline, UCAS 13 Jan 2027, blocked account, Graduate Route) are still secondary-source only.
6. PL/HU/CZ, UK and US rows rest on competitor structure, not demand data (no Polonya row except D4; no UK/US rows) [D]; the autocomplete pass in section 7 is the fix.

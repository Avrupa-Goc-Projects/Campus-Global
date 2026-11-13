# Cluster 01: Italy education (Campus Global SEO)

Author: research subagent (Sonnet 5.5), 2026-11-04. Stage: READ-ONLY research; this file is the only file written into the project tree.
Language rules: English, no em-dash. Turkish only in keywords, slugs and quoted copy.

Evidence tags: **[D]** read from a data file or page in this run, **[W]** checked by WebSearch on 2026-11-04 (standard mode; snippets only, official pages not opened), **[I]** my inference, **[V]** fact I believe but did not verify, must be checked against the official source before it is published.

Binding user decisions (2026-11-04) applied: CG targets education only (no professional denklik, Ausbildung, job search, residence, blue card, company formation); country priority starts with Italy; CG should rank for every relevant education keyword including those Avrupa Göç (AG) also targets, with original content.

## 0. Method and how to read the numbers

**Sources actually read:** `17-seo/veri/keyword-evreni.csv` (760 selected rows, 130 in cluster "İtalya"), `keyword-tum-gruplar.json` (6,443 grouped queries, 1,010 in cluster "İtalya"; about 85 more Italy-named queries sit in other AG clusters by regex match, some of them noise), `keyword-summary.json`, `trends-*.json` and `trends-yillik.json`, `serp-gozlem.csv` (2026-10-15) and `serp-gozlem-2026-10-18.csv` (16 Italy queries x 2 engines), `17-seo/plan/02-sayfa-haritasi-ve-url-kaydi.csv` (AG Italy URL plan), `17-seo/arastirma/01, 04, 05` (SERP, refresh, competitor blogs), CG `site-ia-seo-plan.md`, `astro-build/04-cg-routes-content.md`, `research/tr-competitors-report.md`, `research/tr-competitor-sitemap-urls.json` (Italy URLs of academix, elt, ef, gyde, atlas, ices), and the 125 built content files in `src/content/pages` (the Italy ones read in full: `uni/italya.md`, `uni/italya-dsu-bursu.md`, `dil/italya.md`).

**What the data is, and is not:**
- There are **no search volumes** anywhere in the data. "Band" = AG's `demand_band` (Yüksek / Orta / Düşük), derived from Google Autocomplete (AC) hit counts, best autocomplete rank, YouTube suggest and geo presence. "Score" = AG's `priority_score` = interest x intent x demand x winnability, **weighted for AG's business** (it rewards AG-winnable, commercial queries). I use it only as a relative demand/intent hint, never as volume. Notation in tables: `kw (Y36)` = band Yüksek, score 36; `O` = Orta; `D` = Düşük; `[np]` = present in the AG data as a SERP-observed query but with no row/score ("number absent").
- Google Trends files are relative indices (TR, 5 years), not volumes: they only show seasonality and direction.
- SERP observations are DuckDuckGo-lite and Brave, not Google, two snapshots (15 and 18 Oct 2026). Ranks move by engine and location.
- Zero Google Search Console data exists for CG. Every "head term" below is a hypothesis to confirm in GSC after launch.

## 1. Cluster snapshot

### 1.1 Demand shape (from the data)

| Sub-topic (AG sub_cluster) | Selected rows | All grouped rows | Strongest signal [D] |
|---|---|---|---|
| Visa and residence | 29 | 200 (133 student-specific, 67 generic/tourist/permit) | "italya öğrenci vizesi" (Y36), "...için hesapta ne kadar para olmalı" (Y36, AC 7, rank 1) |
| University, general | 14 | 162 | "italya da üniversite okumak yorumlar" (Y54), "...hangi sınava girilir" (Y36) |
| DSU and scholarships | 15 | 72 | "italya burs başvuruları" (Y54), "italya dsu bursu ne kadar" (Y36) |
| Master's | 10 | 61 | "italya'da yüksek lisans" (Y36), "...kaç yıl" (Y36) |
| Cost and housing | 8 | 31 | "italya'da yüksek lisans ücretleri" (Y54, AC 9), "italya'da üniversite ücretsiz mi" (Y36, AC 9) |
| IMAT | 2 | 91 (incl. homonym noise, see section 7) | "imat" (Y18); Trends yearly index 14.6 (2021/22) to 30.6 (2025/26) |
| Medicine | 6 | 63 | "italya'da tıp okumak için yks'den kaç puan almalıyız" (Y36) |
| Universitaly pre-enrolment | 8 | 32 | "universitaly nasıl kayıt olunur" (O54), "universitaly" (Y27), "universitaly login" (Y27) |
| Architecture / fashion / design | 6 | 20 | **"italya da mimarlık yüksek lisans ücretleri" (Y81), the highest score in the whole Italy cluster** |
| TOLC | 5 | 23 | "tolc sınavı nedir" (Y27), "tolc su sınavı" (Y27), "tolc sınavı çıkmış sorular" (Y27) |
| Application | 4 | 16 | "italya üniversite başvuru" (Y54) |
| Departments | 4 | 29 | "italya psikoloji yüksek lisans ücretleri" (O54), "italya'da mühendislik okumak" (Y27) |
| Cities | Torino 8, Padova 4, Roma 2, Milano 1 | Milano 40, Torino 32, Bologna 32, Roma 24, Padova 19 | "sapienza üniversitesi bölümleri/dünya sıralaması" (Y36 each), "politecnico di milano bölümleri" (Y36) |
| DOV / CIMEA | 1 | 20 | "italya dov belgesi" (O36), "cimea nedir" (O18) |
| Foundation | 1 | 5 | "italya foundation programları" (O36) |
| Italian-language courses (cluster "Dil Kursu") | 0 here | 46 queries mention italyanca/italienisch/italya dil okulu (30 are Turkish-language) | "italya dil okulu fiyatları 2026" (Y54), "italyanca kursu izmir/online" (Y54) |
| Comparison "Almanya mı İtalya mı" (cluster "Genel Yurtdışı Eğitim") | 0 here | 7 (six Almanya/İtalya + "politecnico di torino vs milano") | "almanya mı italya mı daha kolay vize veriyor" (O36); five more at D18 |

**Not in the data at all [D]:** Pisa, Napoli, Firenze, Perugia, Trieste, Pavia, Genova, Verona (no university query for any of them; "pisa"/"pisaedu" hits are a competitor domain). Bologna has 32 grouped rows but none in the selected 760. Do not build Pisa or Napoli city pages on demand evidence; there is none.

### 1.2 Seasonality (Trends, TR, relative index) [D]

| Series | Peak months | Note |
|---|---|---|
| "italya'da üniversite + italyada üniversite + italya üniversite" | Jul 183, Aug 136, Jun 119, Sep 114 (Nov low 55) | Strong summer peak: pre-enrolment, exam and visa season |
| "italya'da yüksek lisans + ... + italya master" | Jul 148, Sep 124, Aug 117 | Flatter than bachelor |
| "imat" | Jul 169, Sep 163, Aug 140, Oct 131 (Jan-Apr about 62-69) | Exam in late September; registration in July |
| "tolc + universitaly" | Jul 143, Sep 141, Aug 136 | Same summer shape |
| "italya öğrenci vizesi + italya vizesi öğrenci" | Jul 7.5, Dec 6.68, Jun 4.59 | Two spikes: summer and December (the second-intake/visa-news pattern, [I]) |

Consequence [I]: Italy pages must be fully indexed and updated by **May 2027** to catch the June-September 2027 peak; the 2027/28 calendar pages (IT-20, IT-04, IT-11) need a refresh in March-May.

### 1.3 SERP state for the head terms (18 Oct 2026, DDG + Brave, top 3 each) [D]

Italy SERPs are agency-dominated (about 65% of slots are agencies), AG is absent from all 16 Italy queries, and CG is absent too.

| Query | Top results | Read |
|---|---|---|
| italya'da üniversite okumak | elt, eduscala, italyadaokumak.com / elt, ekşi, ices | Strong: ELT #1 on both engines, 15 agencies in top 20, forum slots exist (ekşi, reddit, technopat) |
| italya ücretsiz üniversite | eduars, elt, italyadaegitim.net / gedu, elt, ices | Agencies only (20/20) |
| italya'da yüksek lisans | elt, ices, onedu / firenze.com.tr, ekşi, elt | Agencies, one ekşi |
| DSU bursu | elt, italyadaegitim.com, bolognaeducation / elt, italyadaegitim, pavaedu | 19 of 20 agencies; a bare tool site (iseeucalculator.com) in top 10 |
| IMAT | elt, imatbuddy, imataks / elt, wikipedia, italyadaokumak | Mixed: platforms, wikipedia, one official |
| italya'da tıp okumak | elt, italyadanismanim, gedu / milano.meb.gov.tr, pavaedu, ekşi | A MEB page ranks: medium |
| universitaly ön kayıt | uniprogroup, universitaly.it x2 / consistanbul.esteri.it, eduscala | 6 official slots of 20: a step-by-step Turkish guide can win |
| italya öğrenci vizesi | idata.com.tr x2, pisaedu / akare, pisaedu, endlessabroad | Official VAC at the top; agencies below |
| italya üniversite başvurusu | elt, eduscala x2 / gedu, pavaedu, ices | Agencies |
| italya burs | italyadanismanim, college-council, italyaburs / italyadanismanim, tev.org.tr, MEB | Mixed: official and foundation slots |
| dichiarazione di valore nedir | ambankara.esteri.it, italyancatercume.tr x2 / seslisozluk, it.wikipedia, MEB | **No agency in the top 3**: weak SERP |
| isee parificato nedir | eduscala, globalmentorluk, italyancatercume / eduscala, townedu, italyaburs | **Small niche agencies only**: weak SERP |
| cimea nedir | eduscala, italyancatercume x2 / eduscala, translate.google, wellalux | **Weak SERP** (irrelevant results at 7-10) |
| codice fiscale nasıl alınır | consistanbul.esteri.it, evimitalya, a law firm / pavaedu, italyadaokumak, firenze | Mixed, official first |
| cent-s sınavı | elt, prep-test, studylab / academix, elt, gedu | Agencies and prep platforms |
| italya'da yaşam maliyeti öğrenci | college-council, dked, italyadanismanim / italyadaegitim, hotcourses, pisaedu | Agencies |

[I] Quickest wins for a new domain: the weak-SERP technical queries (ISEE parificato, CIMEA/DoV, codice fiscale, Universitaly step-by-step, DSU calculator). The big head terms ("italya'da üniversite okumak", "italya'da yüksek lisans") need cluster depth and months; do not expect page-1 quickly.

### 1.4 Checks made on the live web (2026-11-04, WebSearch standard) [W]

| Question | What I found | Confidence / use |
|---|---|---|
| Universitaly 2027/28 non-EU dates | Not yet officially published; 2026/27 consulate notices ("IMMATRICOLAZIONE STUDENTI STRANIERI EXTRA UE", published 2026-07 on consistanbul.esteri.it, ambankara.esteri.it, consgerusalemme.esteri.it) exist but I did not open them. University-level non-EU deadlines usually fall between March and May (Polimi guessed 30 April 2027 by a secondary source). | Do not publish any 2027/28 date until read from universitaly.it and each university. Build the page as a template with "last checked" and a source link per university. |
| IMAT 2026 date | Exam on **29 September 2026**, registration early to end July 2026, results about 30 days later in the Universitaly reserved area (secondary sites medschool.it, imatbuddy.com, testbuddy.it; Bologna's notice-board title confirms an "IMAT 2026 exam date announced" post). | Page can say "2026 sitting was 29 Sep; 2027 not announced" only after the CISIA/MUR page is read. |
| CEnT-S vs TOLC | From November 2025 CISIA launched **CEnT-S**, one English test replacing the English TOLC-I/E/F (secondary source only; ELT "cent-s-sinavinda-yeni-donem" and Atlas "italya-sinav-sisteminde-buyuk-degisiklik" corroborate). | Treat as likely true, [V] on cisia.it before publishing. Matters a lot: the TOLC keywords are older than the change. The current CG page already mentions CEnT-S. |
| Student visa channel in Turkey | iDATA is shown as the application centre for the Italian Consulate General in Istanbul; consulates in Istanbul, Ankara and Izmir publish study-visa PDFs. News in Dec 2024 reported student visa applications from Turkey being stopped and backlogs (NTV, Diken, Habertürk, Hürriyet Daily News); the foreign minister said there was no policy obstacle. | **Current 2026 status not verified.** The visa pages must be written as "check the consulate/iDATA page on the day" with a dated source block, and the client must say how CG handles visa support. |

## 2. URL architecture decisions

### 2.1 CG scheme, not AG's `/italya/...` tree

AG planned a flat `/italya/{topic}/` tree (20 pages, `02-sayfa-haritasi-ve-url-kaydi.csv`). CG's binding scheme is `/{line}/{country}/{topic}/`, max 3 levels, Turkish country names, `/ulkeler/{ulke}/` as the destination pillar, `/sinavlar/`, `/rehber/{yazi}/` (flat), `/araclar/` [D, site-ia-seo-plan.md section 2]. So AG's slugs are re-homed, not copied:

| AG slug (for reference) | CG home | Why |
|---|---|---|
| `/italya/` | `/ulkeler/italya/` (pillar) + `/universite/italya/` (bachelor pillar, exists) | CG already separates destination pillar from line pillar |
| `/italya/universite-okumak`, `/universite-basvurusu` | `/universite/italya/` + `/universite/italya/basvuru/` | line = universite |
| `/italya/yuksek-lisans` | `/yuksek-lisans/italya/` | line = yuksek-lisans (conditional page in the plan) |
| `/italya/imat-sinavi`, `/tolc-sinavi` | `/sinavlar/imat/`, `/sinavlar/tolc-cent-s/` | CG keeps all exams under `/sinavlar/` (T08) |
| `/italya/ogrenci-vizesi`, `/yasam-maliyeti` | `/ulkeler/italya/vize/`, `/ulkeler/italya/yasam-maliyeti/` | the plan already reserves `ulkeler/{ulke}/vize/` and `yasam-maliyeti/` (Phase 2) |
| `/italya/sehir/milano` (4 levels in AG-style) | `/universite/italya/milano/` | 3-level cap; city names do not collide with reserved topic slugs |
| `/almanya-mi-italya-mi/` | `/rehber/almanya-mi-italya-mi/` | CG comparison guides are flat `rehber` pages |

### 2.2 Slug rules checked [D]

Lowercase ASCII, trailing slash, no year in URL, no `hub/overview/-uni/-ozet`. Reserved topic slugs used as designed: `basvuru`, `vize`, `fiyatlar`, `yasam-maliyeti`, `sartlar`. New topic slugs proposed in this cluster (to add to the reservation list so Phase 2/3 do not collide): `universitaly-on-kayit`, `basvuru-takvimi`, `dov-cimea`, `isee-parificato`, `burslar`, `ucretsiz-universite`, `ozel-universiteler`, `ingilizce-programlar`, `en-iyi-universiteler`, `bolumler`, `tip`, `mimarlik`, `muhendislik`, `tasarim-moda`, `psikoloji`, `hukuk`, `foundation`, plus the city slugs `milano roma torino bologna padova`. A city slug and a topic slug never coincide.

### 2.3 What already exists in the Astro build for Italy [D, files read]

| Route | State | Head term set in frontmatter | Words | Notes |
|---|---|---|---|---|
| `/universite/italya/` | built (WP-10, T07, P2) | "italya üniversite başvurusu" | 1,043 | Merged live `/universite/italya-sinavlar-genel/` into the `sinavlar` topic card. Covers channels, TOLC/CEnT-S/IMAT logic, calendar, DSU, documents. |
| `/universite/italya/dsu-bursu/` | built (T07, P2) | "italya dsu bursu" | 928 | Safe-budget framing, "no guarantee". |
| `/dil-okullari/italya/` | built (T04, P2) | "italya dil okulu" | 957 | Roma, Milano, Floransa, Torino. No prices. |
| `/sertifika/italya/` | built (T04, P2) | "italya sertifika programları" | 923 | No keyword in the AG data; keep, link, do not expand. |
| `/yuksek-lisans/italya/` | **not built**; live page 821w; listed as a *conditional* page (needs client confirmation, else 301 to `/yuksek-lisans/`) | n/a | n/a | `yl/hub.md` already lists `{country: italya, line: yl}` as a tile. |
| `/ulkeler/italya/` | **not built**; plan Phase 1 pillars are ingiltere, amerika, kanada, irlanda, almanya only | n/a | n/a | Italy is the user's #1 country, so promote it. |
| `/sinavlar/` | built: ielts, toefl, sat, gre, gmat, testdaf-dsh | n/a | n/a | No IMAT/TOLC page. `/sinavlar/sat/` exists (use for "SAT for Italy" private-university mentions). |
| `/rehber/` | 11 generic guides built | n/a | n/a | `yok-denkligi`, `yurtdisi-universite-burslari`, `mezuniyet-sonrasi-calisma-izni` are cross-country and overlap Italy long tails (section 5). |
| FAQs | `src/content/faqs/uni/*` has 14 Italy FAQs (imat, tolc, dsu, isee, cent-s), `yl/*` 5, `dil/*` 4, `sertifika/*` 4 | n/a | n/a | Reuse as the FAQ block of the new spokes; do not duplicate the same Q&A on two pages. |

### 2.4 Three decisions that change existing build files (flagged, not made by me)

1. **`/universite/italya/` head term.** Today "italya üniversite başvurusu". Recommended: "italya'da üniversite okumak" (broader, 14 selected keywords, Yüksek, SERP led by ELT/Eduscala), and move "italya üniversite başvuru" to the new `/universite/italya/basvuru/`. Without this, the pillar and the application spoke fight for one query (section 5, C1).
2. **Promote `/ulkeler/italya/`, `/ulkeler/italya/vize/`, `/ulkeler/italya/yasam-maliyeti/` from "unnamed Phase 2" into Phase 1** (Italy-first priority). Needs client confirmation that CG serves Italy on the university and master lines (the existing `uni/italya.md` assumes yes).
3. **`/yuksek-lisans/italya/` leaves the conditional list** (or the whole master branch below, IT-06/07/14/37/42, becomes sections of `/universite/italya/`). The master keywords are 61 grouped rows and carry the single highest score in the cluster, so I recommend asking the client to confirm now.

## 3. Page table

Legend: `Status` = *exists* (built in `src/content/pages`), *new* (no page yet), *new, conditional* (needs client confirmation). `Type`: pillar, spoke, guide, tool, comparison, city, exam (CG template code in brackets where it matters). `Linked from` = existing CG page(s) that must link to it (all exist in the build unless marked). Keyword notation as in section 0. All supporting keywords are real rows in `keyword-tum-gruplar.json` unless marked `[np]`.

Priority rule [I]: **P0** = launch-critical (Yüksek band head term or top score, or a weak-SERP quick win that the other pages depend on), **P1** = launch if capacity allows, otherwise within 3 months, **P2** = after GSC shows impressions, or blocked on client data.

### 3.1 P0 (13 pages)

| ID | URL | Status | Type | Head term | Supporting keywords (band, score) | Intent | Linked from (existing) | Notes: sources, client facts |
|---|---|---|---|---|---|---|---|---|
| IT-01 | `/ulkeler/italya/` | new (plan Phase 2 pillar, promote) | pillar [T03] | italya eğitim danışmanlığı [np] (SERP-observed: eduscala #1 DDG, pisaedu #1 Brave) | italya üniversite danışmanlık ücretleri (O36), italya yüksek lisans ücretsiz danışmanlık (O36), italya üniversite danışmanlık izmir (O36), italya üniversite danışmanlık ankara (O36), italya lisans eğitimi (Y18), italya yurtdışı eğitim (O12), italya yurtdışı danışmanlık (D18) | commercial + overview | `/ulkeler/`, `/universite/`, `/yuksek-lisans/`, `/dil-okullari/italya/`, `/sertifika/italya/`, home country tiles | Hub that routes to each CG line in Italy. Office block for the two city-modified terms links `/ofisler/izmir/` and `/ofisler/ankara/`, no separate pages. Client: which lines CG really serves in Italy, fee policy (the "ücretsiz danışmanlık" claim must match `/nasil-calisiyoruz/`), no "garanti" wording. |
| IT-02 | `/universite/italya/` | exists | pillar (bachelor) [T07] | italya'da üniversite okumak (Y18) | italya da üniversite okumak yorumlar (Y54), italya da üniversite okumak için hangi sınava girilir (Y36), italyada üniversite okumak ekşi (Y27), italya'da üniversite okumak için gerekenler (Y18), italya'da üniversite okumak zor mu (O12), italya da üniversite okumak mantıklı mı (D12) | informational + evaluation | `/universite/`, `/ulkeler/italya/`, home | **Change headTerm** from "italya üniversite başvurusu" (decision 2.4-1). "yorumlar/ekşi" queries need real, consented Italy student stories: `stories/` has de_lisans, nl_lisans, veli, **no Italy story** (client fact). Official sources: universitaly.it, studiare-in-italia.it, MUR. Keep the exam chooser; deeper TOLC/IMAT live on `/sinavlar/*`. |
| IT-03 | `/universite/italya/basvuru/` | new | guide / spoke [T07] | italya üniversite başvuru (Y54) | italya üniversite başvurusu nasıl yapılır (Y36), italya da üniversite okumak için yks gerekli mi (Y36), italya'da üniversite okuma şartları (O24), italya'da üniversite okumak için yaş sınırı var mı (O24), italya üniversite başvuru süreci (D18), italya üniversite kabul şartları (D12) | transactional / how-to | `/universite/italya/`, `/rehber/yurtdisi-universite-basvurusu/`, `/rehber/universite-basvuru-belgeleri/` | The step sequence: university portal, test, Universitaly, admission, visa, enrolment. Owns the "YKS gerekli mi" question (answer from official rules, [V]). Does not target "başvuru tarihleri" (IT-20). Client: who files what (student vs CG), document checklist, service scope. |
| IT-04 | `/universite/italya/universitaly-on-kayit/` | new | guide [T07] | universitaly (Y27) | universitaly nasıl kayıt olunur (O54), universitaly login (Y27), universitaly pre enrolment (Y27), universitaly ön kayıt nasıl yapılır (D27), universitaly kayıt (D27), universitaly başvuru (D27), portale ministeriale universitaly (D27) | how-to + navigational | `/universite/italya/` (topic card), IT-03, IT-08 | SERP: 6 of 20 slots are official, rest agencies: a dated, annotated Turkish walkthrough is the opening. Own screenshots only, never AG's. Never ask visitors for Universitaly credentials. Official: universitaly.it, consulate notices (consistanbul / ambankara / consizmir.esteri.it). 2027/28 dates not published as of 2026-11-04 [W]: template with "last checked" per university. |
| IT-05 | `/universite/italya/dsu-bursu/` | exists | spoke [T07] | italya dsu bursu (headTerm in file) / "DSU bursu" (SERP query) | italya dsu bursu ne kadar (Y36), italya dsu bursu şartları (Y36), italya dsu bursu başvuru (O36), dsu scholarship requirements (O12), dsu scholarship italy requirements (O12), italya burs başvuru tarihleri (D12) | informational + application | `/universite/italya/`, `/yuksek-lisans/italya/`, `/rehber/yurtdisi-universite-burslari/` | Already built (928w). Add regional table (the regional bodies differ by city, e.g. EDISU Piemonte, ER.GO Emilia-Romagna, ESU Veneto, DiSCo Lazio [V]), link to IT-22 and IT-23. Must not target generic "italya burs" (IT-24 owns it). 19 of 20 SERP slots are agencies: needs the calculator and the regional table to differentiate. |
| IT-06 | `/yuksek-lisans/italya/` | new, conditional (live 821w) | pillar (master's) [T07] | italya'da yüksek lisans (Y36) | italya'da yüksek lisans nasıl yapılır (Y36), italya'da yüksek lisans şartları (Y36), italya'da yüksek lisans kaç yıl (Y36), italya'da yüksek lisans yapmak (Y36), italya da yüksek lisans için ortalama kaç olmalı (O24), italya da yüksek lisans ekşi (O18), is it good to do masters in italy (O24) | informational | `/yuksek-lisans/`, `/ulkeler/italya/`, `/universite/italya/`, `/rehber/yuksek-lisans-kabul-sartlari/` | Needs client confirmation (section 2.4-3). FAQs `yl/portfoy-sart-mi-yuksek-lisans-italya`, `yl/cfu-uyumu-nedir`, `yl/ingilizce-master-yaygin-mi` exist. CFU matching, English-taught share, 2-year length [V]. Prices go to IT-14, architecture to IT-07, "başvuru tarihleri" to IT-20. |
| IT-07 | `/yuksek-lisans/italya/mimarlik/` | new | spoke [T07] | italya yüksek lisans mimarlık (Y54) | italya da mimarlık yüksek lisans ücretleri (**Y81**, top score of cluster), italya yüksek lisans iç mimarlık (O36), italya mimarlık yüksek lisans şartları (O36), italya mimarlık yüksek lisans programları (D18), politecnico di milano mimarlık yüksek lisans (D12), roma la sapienza üniversitesi mimarlık yüksek lisans (D12) | informational + price research | `/yuksek-lisans/italya/`, IT-15, IT-25, IT-26 | Highest-scored term in the cluster, so P0 even though it is a sub-topic. Portfolio/entry rules, ARCHED-type English programmes exist at Polimi (ELT news slug "politecnico-di-milano-arched-2026") [V]. Client: partner schools, fee ranges (must be sourced), portfolio support. Bachelor architecture is IT-15 (split rule in section 5, C4). |
| IT-08 | `/ulkeler/italya/vize/` | new (reserved slug) | pillar-spoke [T07-like] | italya öğrenci vizesi (Y36) | italya öğrenci vizesi nasıl alınır (Y36), italya yüksek lisans öğrenci vizesi (Y36), italya öğrenci vizesi ne kadar sürede çıkar (Y36), italya öğrenci vizesi ücreti (O36), italya öğrenci vizesi başvurusu (O36), italya öğrenci vizesi danışmanlık (O36), italya öğrenci vizesi şartları (O24) | informational + commercial | `/ulkeler/italya/`, `/universite/italya/`, `/yuksek-lisans/italya/`, IT-04 | Student-visa only (section 7 explains why generic "italya vize" is out). Secondary terms: italyada okumak için vize (O24), italya öğrenci vizesi fiyat (O36), italya öğrenci vizesi kaç günde çıkar (O24), italy student visa requirements (O12). Top of SERP is idata.com.tr: cite it, do not fight it. Highly volatile (Dec 2024 suspension news, backlog [W]); every claim dated and sourced. Seasonal peaks Jun-Jul and Dec. Client: exact visa support scope; "vize garantisi yok" line. Children: IT-31, IT-32, IT-33 (flat `rehber` guides because of the 3-level cap). |
| IT-09 | `/ulkeler/italya/yasam-maliyeti/` | new (reserved slug) | spoke [T06-like] | italya yaşam maliyeti (O24) | italya da üniversite okuma maliyeti (Y36), italyada okumak ne kadar (Y36), italya'da üniversite fiyatları (O36), italya da üniversite okumak için ne kadar para lazım (Y36), italya da üniversite eğitimi fiyatları (O36), italya yıllık üniversite ücretleri (O36), italyada okumak pahalı mı (O24), italya'da üniversite maliyeti (O24) | informational + price research | `/ulkeler/italya/`, `/universite/italya/`, `/yuksek-lisans/maliyetler/` | Total annual budget table (tuition, rent, food, insurance, visa funds). Every number needs a dated source or CG's own quote; do not publish AG's figures. City rent ranges for Milano, Roma, Torino, Bologna, Padova. Dorm detail splits out only later (IT-44). Client: price matrix, no "ucuz" claim without data. |
| IT-10 | `/universite/italya/ucretsiz-universite/` | new | guide [T07] | italya ücretsiz üniversite [np] (SERP-observed, all-agency SERP) | italya'da üniversite ücretsiz mi (Y36, AC 9, rank 1), italya'da ücretsiz üniversite okumak (Y36, AC 5, rank 1), italya devlet üniversite fiyatları (D18), study in italy for free (O12), how to study in italy for free (O12) | informational (myth-busting) | `/universite/italya/`, `/ulkeler/italya/yasam-maliyeti/`, IT-24 | The honest answer: public tuition is income (ISEE) based and not zero; DSU can exempt it [V]. Only this page owns the word "ücretsiz"; no other CG Italy title/H1 uses it. Cite 2 to 3 universities' fee regulations. |
| IT-11 | `/sinavlar/imat/` | new | exam [T08] | imat (Y18) | imat sınavı nedir (Y18), imat sınavı soruları (Y18), imat sınavı hangi dil (O24), imat sınavı hangi ülkelerde geçerli (O24), imat sınavı ne zaman (O12), imat sınav ücreti (D18), imat exam fees (O12) | informational | `/sinavlar/`, IT-13, `/universite/italya/` | Rising: yearly Trends index 14.6 to 30.6 over 2021/22 to 2025/26 [D]. 2026 sitting was 29 Sep [W, secondary]. Official: cisia.it / MUR / universitaly.it. FAQs exist (`uni/imat-kimler-icin-gerekir`, `uni/imat-sadece-tip-icin-mi`). Do not copy question banks; link official sample material. Client: does CG offer prep (T08 Course schema only if it sells one). |
| IT-12 | `/sinavlar/tolc-cent-s/` | new | exam [T08] | tolc sınavı nedir (Y27) | tolc su sınavı (Y27), tolc sınavı çıkmış sorular (Y27), tolc sınavı hangi dil (O36), tolc sınavı başvuru (D27), tolc sınavı ne zaman (O18), tolc sınavı soruları (O18), cent-s sınavı [np] | informational | `/sinavlar/`, `/universite/italya/`, IT-15, IT-16 | One page for both names because CEnT-S replaced the English TOLC-I/E/F from Nov 2025 [W, secondary; V on cisia.it] and the Turkish SERP treats them together (ELT, Academix). Split into `/sinavlar/cent-s/` only if GSC shows separate demand. FAQs exist (`uni/tolc-tek-bir-sinav-mi`, `uni/tum-bolumler-cent-s-ister-mi`, `uni/tolc-puani-her-universitede-gecerli-mi`). |
| IT-13 | `/universite/italya/tip/` | new | spoke [T07] | italya'da tıp okumak (Y18) | italya'da tıp okumak için yks'den kaç puan almalıyız (Y36), italya'da tıp okumak için gerekenler (Y18), italyada tıp okumak için girilen sınav (Y18), italyada tıp okumak mantıklı mi (O24), italya'da tıp okumak maliyeti (O24), italyada tıp okumak ekşi (O18) | informational + evaluation | `/universite/italya/`, IT-11, IT-18 | Secondary: italya da ingilizce tıp okumak (D12), study medicine in italy (O12), study medicine in italy requirements (O12), is it worth studying medicine in italy (O12). IMAT detail lives on IT-11 (this page answers the "which route" question and links). "Tıp okuyup Türkiye'de çalışabilir mi" (D12) is professional recognition: one neutral paragraph linking to `/rehber/yok-denkligi/` only (YÖK diploma denklik is in scope; practising rights are not). Client: English-taught medicine universities CG works with. |

### 3.2 P1 (26 pages)

| ID | URL | Status | Type | Head term | Supporting keywords (band, score) | Intent | Linked from (existing) | Notes: sources, client facts |
|---|---|---|---|---|---|---|---|---|
| IT-14 | `/yuksek-lisans/italya/fiyatlar/` | new, conditional on IT-06 | price spoke [T06] | italya'da yüksek lisans ücretleri (Y54, AC 9, rank 1) | italya'da yüksek lisans fiyatları (O36), is masters free in italy (O24), study in italy for free masters (O24) | price research | IT-06, `/yuksek-lisans/maliyetler/`, IT-09 | Owns master tuition wording; field-specific fee long tails (architecture, psychology) stay on their pages. Public vs private table with year-stamped sources. No AggregateOffer unless it is a real CG price. |
| IT-15 | `/universite/italya/mimarlik/` | new | spoke [T07] | italya'da mimarlık okumak (Y27) | italyada mimarlık okumak için gerekenler (Y27), italya da mimarlık okumak ekşi (O18), politecnico di milano mimarlık kabul şartları (O24), politecnico di torino mimarlık sınavı (O18), italya da ingilizce mimarlık okumak (D18), italya üniversite mimarlık (D9) | informational | `/universite/italya/`, IT-17, IT-07 | Bachelor level only; master's is IT-07. Competitors have dedicated pages (Academix "italyada-mimarlik-egitimi" and "italya-mimarlik-sinavi", Atlas "italya-da-mimarlik-egitimi"). Entry test and portfolio rules per university [V]. |
| IT-16 | `/universite/italya/muhendislik/` | new | spoke [T07] | italya'da mühendislik okumak (Y27) | italya da mühendislik okumak için gerekenler (O18), italya da mühendislik okumak ekşi (O18), italya da ingilizce mühendislik okumak (D18), italya da mühendislik okumak için hangi sınavlara girilir (D18) | informational | `/universite/italya/`, IT-17, IT-12 | Links to TOLC/CEnT-S (IT-12) and Politecnico di Milano/Torino city sections. "italya yüksek lisans mühendislik" (D18) belongs to IT-06 as a section. |
| IT-17 | `/universite/italya/bolumler/` | new | index / chooser [T02-like] | italya lisans bölümleri (Y36) | italya'da üniversite bölümleri (O24), italya'da psikoloji okumak (O18), italya da hukuk okumak için hangi sınava girilir (D18), italya'da ekonomi okumak (D9), italya'da işletme okumak (D9), italya'da hukuk okumak (D9) | informational (browse) | `/universite/italya/`, `/ulkeler/italya/` | Department chooser linking IT-13, IT-15, IT-16, plus short sections for psychology, law, economics, business until GSC justifies pages. Ties each field to its entrance route (CEnT-S, IMAT, university test, portfolio). |
| IT-18 | `/universite/italya/ingilizce-programlar/` | new | guide [T07] | italya ingilizce üniversite (D18) | italya da ingilizce üniversite okumak (D18), italya ingilizce üniversite bölümleri (D18), politecnico di milano ingilizce bölümler (O24), padova üniversitesi ingilizce lisans bölümleri (D18), sapienza üniversitesi ingilizce bölümleri (D12), bologna üniversitesi ingilizce bölümleri (D12) | informational | `/universite/italya/`, IT-13, city pages | Low band but strategic for CG's premium, "global" positioning and for students without Italian. Use the Universitaly/university program finders as the source. FAQ exists (`uni/italyada-ingilizce-lisans-yaygin-mi`). IELTS/TOEFL links to `/sinavlar/`. |
| IT-19 | `/universite/italya/ozel-universiteler/` | new | guide [T07] | italya da özel üniversite fiyatları (Y54) | italya özel üniversite ücretleri (D18), bocconi üniversitesi özel mi (O24), bocconi hangi sınavla alıyor (O24), bocconi üniversitesi kaç para (D18), bocconi nasıl okunur (O12) | commercial research | `/universite/italya/`, IT-09, IT-25 | Public vs private table; answers the many "X üniversitesi devlet mi / özel mi" long tails (D12-18 for Sapienza, Padova, Torino, Bologna). SAT acceptance at some private universities is [V]; if confirmed link `/sinavlar/sat/`. Do not name private brands CG does not work with as recommendations. |
| IT-20 | `/universite/italya/basvuru-takvimi/` | new | calendar guide [T07] | italya da üniversite başvuru tarihleri (O24) | italya lisans başvuru tarihleri (O24), italya'da yuksek lisans başvuru tarihleri (O24), italya üniversite kayıt tarihleri (D18), universitaly 2026-27 (O18), universitaly 2026 27 deadline (D18), politecnico di milano başvuru tarihleri 2026 (D12), torino üniversitesi başvuru tarihleri (D18) | informational, time-bound | IT-03, IT-04, IT-06, `/universite/italya/` | Year-agnostic URL (no year in slug), year in H1 and a "last checked" stamp. Table per university with a source link in each row; non-EU dates are earlier than EU dates (confirm per university). Refresh March and May 2027. Never publish unverified dates. |
| IT-21 | `/universite/italya/dov-cimea/` | new | guide [T07] | italya dov belgesi (O36) | cimea nedir (O18), cimea nasıl alınır (O18), cimea belgesi nedir (D18), cimea statement of comparability (O18), cimea diploma (O18), dichiarazione di valore nedir [np] | informational / how-to | `/universite/italya/`, IT-03, IT-04, `/rehber/universite-basvuru-belgeleri/` | Weak SERP: no agency in the top 3 for "dichiarazione di valore nedir", CIMEA SERP has junk at 7-10 (AG research [D]). Scope is the **admission document for study in Italy** only (education); not professional recognition. "italya üniversite denklik" (D18) is routed to `/rehber/yok-denkligi/`. Client: does CG manage DoV/CIMEA requests. Official: cimea.it, consulate pages. |
| IT-22 | `/universite/italya/isee-parificato/` | new | guide [T07] | isee parificato nedir [np] (SERP-observed, weak SERP) | italya isee belgesi (O24), isee italya (D6), italya isee hesaplama (O36, shared with IT-23) | informational | IT-05, IT-23, IT-10 | Small niche agencies lead this SERP (eduscala, globalmentorluk). Explain what the document proves, who issues what, which documents Turkish students bring; point calculation to IT-23. Accuracy risk: needs a named official source per step [V]. |
| IT-23 | `/araclar/isee-dsu-hesaplama/` | new | tool [T10] | italya isee hesaplama (O36) | italya burs hesaplama (O36), dsu uygunluk (no row) | tool / calculation | IT-05, IT-22, IT-24, `/araclar/` | No Turkish competitor has an Italy calculator (14 domains checked by AG [D]); only independents (iseeucalculator.com, iseemio.com) exist. Needs the current regional DSU thresholds from official sources, an "estimate only" disclaimer, result shown before any personal data (CG tool rule). Blocked on client/official data. |
| IT-24 | `/universite/italya/burslar/` | new | guide / hub [T07] | italya burs (Y36) | italya burs başvuruları (Y54), italya burs imkanları (Y36), italya da burslu üniversite okumak (Y36), italya lisans bursu (Y36), italya yüksek lisans burs şartları (Y36), italya da burslu yüksek lisans (Y36), italya üniversite burs başvurusu (O36) | informational + application | `/universite/italya/`, `/yuksek-lisans/italya/`, `/rehber/yurtdisi-universite-burslari/`, IT-05 | Umbrella for DSU, university merit awards, government and other schemes (e.g. Eni Medea master's scholarships, D12). DSU depth stays on IT-05. SERP "italya burs" mixes agencies, MEB, TEV, so a sourced scheme list can rank. Optional merge into IT-05 if the client lacks non-DSU content (section 5, C3). |
| IT-25 | `/universite/italya/milano/` | new | city [T05-like] | politecnico di milano bölümleri (Y36) | milano da üniversite okumak (Y18), milano'da kaç üniversite var (Y18), politecnico di milano ingilizce bölümler (O24), politecnico di milano hangi sınavla alıyor (O24), politecnico di milano master programs (O24), politecnico di milano nasıl girilir (O12) | informational | `/universite/italya/`, `/dil-okullari/italya/`, IT-07 | Covers Polimi, Bocconi, Statale, Bicocca at summary level; university-profile pages deferred (section 8). Rent and dorm notes feed IT-09. Milano vs Roma cost FAQ exists in `dil/milano-mu-roma-mi-daha-pahali`. |
| IT-26 | `/universite/italya/roma/` | new | city [T05-like] | sapienza üniversitesi bölümleri (Y36) | sapienza üniversitesi dünya sıralaması (Y36), sapienza üniversitesi (Y18), roma'da üniversiteler (Y18), sapienza üniversitesi hangi şehirde (O24), sapienza üniversitesi kabul şartları (O24), sapienza üniversitesi yurtları (O12), sapienza üniversitesi devlet mi (D12) | informational | `/universite/italya/`, `/dil-okullari/italya/`, IT-07 | Sapienza has the strongest city-page demand (two Y36). Cite the ranking source and year, state it as the source's claim. |
| IT-27 | `/universite/italya/torino/` | new | city [T05-like] | torino üniversitesi bölümleri (O36) | politecnico di torino bölümleri (O36), torino üniversitesi kabul şartları (O36), torino üniversitesi dünya sıralaması (O36), torino üniversitesi hangi şehirde (O36), politecnico di torino yüksek lisans (O36), torino üniversitesi uluslararası hukuk kabul şartları (O36), torino üniversitesi kaçıncı sırada (O36) | informational | `/universite/italya/`, `/dil-okullari/italya/`, IT-15 | Most selected rows of any city (8, all O36). One page covers UniTo and PoliTo as separate H2 blocks (split trigger in section 8). Dorm: "politecnico di torino yurt" (O18). |
| IT-28 | `/universite/italya/bologna/` | new | city [T05-like] | bologna üniversitesi bölümleri (O24) | bologna üniversitesi hangi şehirde (O24), bologna üniversitesi dünya sıralaması (O24), bologna üniversitesi kaçıncı sırada (O24), bologna üniversitesi nasıl girilir (O12), bologna üniversitesi ücretli mi (D18), bologna üniversitesi ilk üniversite mi (D12) | informational | `/universite/italya/`, `/dil-okullari/italya/` | 32 grouped rows, none in AG's selected 760, so AG never prioritised it; lower confidence. Disambiguate from the "Bologna process". Cities with no data (Pisa, Napoli) get no page. |
| IT-29 | `/universite/italya/padova/` | new | city [T05-like] | padova üniversitesi bölümleri (O36) | padova üniversitesi hangi şehirde (O36), padova üniversitesi kaçıncı sırada (O36), padova üniversitesi yorumları (D27), padova üniversitesi tıp fakültesi (O18), padova üniversitesi psikoloji (O18), padova üniversitesi devlet mi (D18) | informational | `/universite/italya/`, IT-13, IT-37 | ICES has a dedicated Padova page (competitor sitemap [D]). Medicine and psychology blocks link to IT-13 and IT-37. |
| IT-30 | `/universite/italya/en-iyi-universiteler/` | new | ranking guide [T07] | italya üniversite sıralaması (O24) | italya'da en iyi üniversite (D18), italya üniversite dünya sıralaması (D12), politecnico di torino ranking (O12), politecnico di milano ranking (D6) | evaluation | city pages, `/universite/italya/` | One cross-city table with the ranking body and year named per cell; city pages keep their own "X dünya sıralaması" lines and link here. No "best" claim without a source. |
| IT-31 | `/rehber/italya-ogrenci-vizesi-evraklari/` | new | guide / checklist [T09] | italya öğrenci vizesi için gerekli evraklar (Y36) | italya d tipi öğrenci vizesi için gerekli evraklar (O24), italya öğrenci vizesi belgeler (O24), italya öğrenci vizesi evrak listesi (O24), italya yüksek lisans vize evrakları (O24), italya öğrenci vizesi niyet mektubu örneği (O24), italya öğrenci vizesi dilekçe örneği (O24) | how-to | IT-08, IT-03 | Flat `rehber` URL because `/ulkeler/italya/vize/` already sits at level 3. Summarise and link the consulate lists; sample letters need legal review and a "no guarantee" line. Interactive checklist can reuse the UX of `/araclar/uygunluk-kontrolu/`. |
| IT-32 | `/rehber/italya-ogrenci-vizesi-hesapta-para/` | new | guide [T09] | italya öğrenci vizesi için hesapta ne kadar para olmalı (Y36, AC 7, rank 1) | italyada okumak için hesapta ne kadar para olmalı (Y36), italya da üniversite okumak için bankada ne kadar para olmalı (O24), italya öğrenci vizesi banka hesabı (O24), italya öğrenci vizesi finansal yeterlilik (O24), italya öğrenci vizesi teminat (O24), italya öğrenci vizesi sponsor (O24) | informational | IT-08, IT-09 | High-intent question with a numeric answer: the official minimum-means amount for the year must be read from the consulate/ministry source; never quote from memory or from AG. Explain sponsor option. Do not import Germany's "bloke hesap" logic (different system [V]). |
| IT-33 | `/rehber/italya-ogrenci-vizesi-randevusu/` | new | guide [T09] | italya öğrenci vizesi randevu (O36) | italya öğrenci vizesi randevu ne zaman açılıyor (O36), italya öğrenci vizesi açıldı mı (O24), italya öğrenci vizesi başvuruları ne zaman başlıyor (O24), idata italya öğrenci vizesi randevu (D18), italya öğrenci vizesi ankara (D18), italya öğrenci vizesi izmir (D18) | how-to + news | IT-08, `/yuksek-lisans/italya/` (FAQ `vize-randevusu-ne-zaman-planlanmali`) | Student-specific only (generic "italya vize randevusu ..." is tourist-mixed, section 7). Time-sensitive: owner, update rule and a dated banner. Which consulate/VAC handles which city is [V]. |
| IT-34 | `/rehber/almanya-mi-italya-mi/` | new | comparison [T09] | almanya mı italya mı [np; closest rows below] | almanya mı italya mı daha kolay vize veriyor (O36), italya mı almanya mı (D18), almanya mı daha pahalı italya mı (D18), italya mı daha ucuz almanya mı (D18), italya mı daha iyi almanya mı (D18) | comparison / evaluation | `/ulkeler/italya/`, `/ulkeler/almanya/`, `/universite/almanya/`, `/universite/italya/` | Education-only framing: tuition model, language, entry exams, student visa, scholarships, budget. Shared with the Almanya cluster: this file proposes ownership by the Italy cluster (Italy is priority #1); the Almanya cluster must link, not duplicate (section 6). Exclude "daha büyük" (geography noise). |
| IT-35 | `/dil-okullari/italya/` | exists | country page [T04] | italya dil okulu (O36) | italya ingilizce dil okulu (D18), italya yaz dil okulu (D18), italya milano dil okulu (D18), italya dil okulu vizesi (D12), italya da dil okulu ekşi (D9) | commercial | `/dil-okullari/`, `/ulkeler/italya/`, `/universite/italya/` | Built (957w). Price wording moves to IT-36. FAQ `dil/italyada-universite-hedefiyle-dil-okulu-planlanir-mi` bridges to the university funnel. Italian-language level needed for admission is a [V] fact. |
| IT-36 | `/dil-okullari/italya/fiyatlar/` | new, blocked on price matrix | price page [T06] | italya dil okulu fiyatları 2026 (Y54) | italya da dil okulu ücretleri (D18), italyanca kurs fiyatları (D18) | price research | IT-35, `/dil-okullari/fiyatlar/` | Existing price pages cover İngiltere, İrlanda, Malta, Kanada only. Requires the client price matrix (school x city x week x accommodation); without it, do not publish. |
| IT-37 | `/yuksek-lisans/italya/psikoloji/` | new, conditional on IT-06 | spoke [T07] | italya psikoloji yüksek lisans ücretleri (O54) | italya da psikoloji yüksek lisans şartları (O36), italya'da psikoloji okumak (O18), italya da psikoloji okumak için gerekenler (O18), italya yüksek lisans psikoloji (D18), padova üniversitesi psikoloji (O18) | price + eligibility | IT-06, IT-17, IT-29 | Scope: study route and admission only. Licensing/practising as a psychologist (professional recognition) is out of scope; one neutral sentence only. |
| IT-38 | `/rehber/italya-ogrenciyken-calisma/` | new | guide [T09] | italya dil okulu çalışma izni (Y54) | italya da öğrenci vizesi ile çalışmak (O24), italya öğrenci vizesi çalışma izni (O24), italya da yüksek lisans yaparken çalışmak (O24) | informational | IT-08, IT-35, `/work-and-study/` | Answers a live misconception: CG's Work and Study countries are Avustralya, Dubai, İrlanda, Kanada, Malta, so there is **no Italy work-and-study programme** to promise [I]. Student part-time hours rule and language-school visa limits are [V] against the consulate/ministry. "yüksek lisans sonrası çalışma izni" (D12) is post-study work: excluded. |
| IT-39 | `/rehber/italya-ogrenci-oturum-izni-codice-fiscale/` | new | guide [T09] | codice fiscale nasıl alınır [np] (SERP-observed, weak SERP) | codice fiscale başvuru formu (D18), codice fiscale gerekli belgeler (D18), permesso di soggiorno belgeleri (O24), permesso di soggiorno nasıl alınır (O12), italya öğrenci oturum izni nasıl alınır (D12) | how-to | IT-08, IT-44, `/universite/italya/` | After-arrival admin of an enrolled student. Titles and H1 must say "öğrenci"; do not target generic "italya oturum izni" (Y18). Official: Polizia di Stato / questura portals, Agenzia delle Entrate, consulate pages. Quick win: SERP leader is a consulate page and a housing site. |

### 3.3 P2 (6 pages)

| ID | URL | Status | Type | Head term | Supporting keywords (band, score) | Intent | Linked from (existing) | Notes: sources, client facts, trigger |
|---|---|---|---|---|---|---|---|---|
| IT-40 | `/universite/italya/foundation/` | new | spoke [T07] | italya foundation programları (O36) | italya foundation year (O18), italya üniversite hazırlık (D9), italyada hazırlık okumak (D9), italya foundation (D9) | informational | `/universite/italya/`, `/universite/hub` | CG has the pattern at `/universite/ingiltere/foundation/`. Needs named partner foundation programmes from the client; competitors list them (Academix "italyada-foundation-egitimi", Atlas "italya-da-hazirlik-egitimi-foundation"). Whether a Turkish lise diploma needs a bridge year is [V]. Trigger: client confirms partners. |
| IT-41 | `/universite/italya/tasarim-moda/` | new | spoke [T07] | italya moda tasarım okulları (O18) | italya'da tasarım okumak (D9), italyada moda okumak (D9), italya da iç mimarlık okumak (D9) | informational | IT-17, IT-07 | Private academies (design/fashion) behave differently from public universities [V]; competitors have named schools (ICES: NABA, IED; Atlas: ISD). Low data (all D/O18), build only with partner schools. |
| IT-42 | `/yuksek-lisans/italya/hukuk/` | new, conditional on IT-06 | spoke [T07] | italya hukuk yüksek lisans şartları (O36) | italya hukuk yüksek lisans (D18), italya da hukuk okumak ekşi (O18), italya da hukuk okumak için hangi sınava girilir (D18), italya'da hukuk okumak (D9) | eligibility | IT-06, IT-17, IT-27 | Torino's "uluslararası hukuk kabul şartları" (O36) is on IT-27. Language of instruction and bar-exam rules are out of scope (professional recognition). Trigger: GSC impressions or a partner programme. |
| IT-43 | `/rehber/italya-ogrenci-vizesi-reddi/` | new | guide [T09] | italya öğrenci vizesi neden reddedilir (O24) | italya öğrenci vizesi reddi (O24), italya öğrenci vizesi vermiyor (O24), italya öğrenci vizesi veriyor mu (O24), italya öğrenci vizesi almak zor mu (O24), italya öğrenci vizesi şikayet (O36), italya öğrenci vizesi sorunu (D12) | informational (fear) | IT-08, IT-31 | Sensitive: legal review, no claims about consulates' internal practice, no competitor names. Only refusal reasons that official documents state. Trigger: after IT-08 and IT-31 have impressions. |
| IT-44 | `/rehber/italya-ogrenci-yurdu-konaklama/` | new | guide [T09] | italya yurt fiyatları (O36) | italya yurt (O12), italya üniversite yurt fiyatları (D18), politecnico di torino yurt (O18), sapienza üniversitesi yurtları (O12), italya milano yurt fiyatları (D18) | price research | IT-09, city pages | Until built, the rent/dorm data lives as a section of IT-09. Needs sourced figures (regional DSU housing, city rents). |
| IT-45 | `/dil-okullari/kurslar/italyanca/` | new, **default: do not build** | spoke [T07] | italyanca kursu (O36) | italyanca kursu izmir (Y54), italyanca kursu online (Y54), italyanca kursu istanbul (O36), italyanca kursu ücretsiz (O24), italyanca dil kursu (D18), italyanca kurs fiyatları (D18) | local / hobby | `/dil-okullari/kurslar/` | These are domestic classes with hobby and free-course intent (ismek, "ücretsiz", "kuran" noise). Build only if the client actually runs or resells Italian courses in Turkey (a CG İzmir office exists, so ask); otherwise cover "İtalyanca seviyesi" as a section of IT-35/IT-03. |

### 3.4 Totals

| Priority | Pages | Of which exist already | New |
|---|---|---|---|
| P0 | 13 | 2 (`/universite/italya/`, `.../dsu-bursu/`) | 11 |
| P1 | 26 | 1 (`/dil-okullari/italya/`) | 25 |
| P2 | 6 | 0 | 6 |
| **Total** | **45** | **3** | **42** |

Existing Italy pages deliberately not re-listed as rows: `/sertifika/italya/` (no keyword evidence; link only) and `/sinavlar/sat/` (mention-only).

## 4. Internal-link plan for the cluster

### 4.1 Shape

Three hubs, one journey. The hubs are `/ulkeler/italya/` (destination, commercial), `/universite/italya/` (bachelor) and `/yuksek-lisans/italya/` (master's). Every spoke belongs to exactly one hub for breadcrumb and "up" link, and carries a "journey strip" that follows CG's five guide stages (karar, secim, basvuru, vize, varis; `site-ia-seo-plan.md` section 2):

| Stage | Pages |
|---|---|
| karar (decide) | IT-01, IT-02, IT-06, IT-09, IT-10, IT-30, IT-34 |
| secim (choose) | IT-13, IT-15, IT-16, IT-17, IT-18, IT-19, IT-25 to IT-29, IT-07, IT-37, IT-40 to IT-42 |
| basvuru (apply) | IT-03, IT-04, IT-11, IT-12, IT-20, IT-21, IT-22, IT-05, IT-23, IT-24, IT-14 |
| vize (visa) | IT-08, IT-31, IT-32, IT-33, IT-43 |
| varis (arrival) | IT-38, IT-39, IT-44, IT-35 |

### 4.2 Required links (all must exist before launch; no orphan, at least 3 inbound each)

| From | To | Placement and anchor rule |
|---|---|---|
| Home, `/ulkeler/` index, `/universite/` hub, `/yuksek-lisans/` hub, `/dil-okullari/` hub | IT-01, IT-02, IT-06, IT-35 | Country tiles. `yl/hub.md` already has an `italya` tile, so it only needs the page to exist. |
| IT-01 | IT-02, IT-06, IT-35, `/sertifika/italya/`, IT-08, IT-09, IT-11, IT-12, `/ofisler/izmir/`, `/ofisler/ankara/`, `/ofisler/istanbul/` | Line cards + "İtalya için ücretsiz danışmanlık" CTA block. Offices carry an "İtalya danışmanlığı" section that links back. |
| IT-02 | IT-03, IT-04, IT-05, IT-10, IT-13, IT-15 to IT-19, IT-20, IT-24, IT-25 to IT-30, IT-11, IT-12 | Topic cards and the exam chooser (each option links to its page). |
| IT-06 | IT-07, IT-14, IT-37, IT-42, IT-20, IT-05, IT-08 | Section links. |
| IT-03 | IT-04, IT-20, IT-11, IT-12, IT-21, IT-08 | Numbered process steps; each step links its detail page. |
| IT-04 | IT-03, IT-20, IT-08 | "Sonraki adım" block. |
| IT-05 | IT-22, IT-23, IT-24, IT-10, IT-09 | "Hesapla" button to IT-23; regional table links out to official bodies only. |
| IT-10 | IT-05, IT-24, IT-09, IT-19 | Own ISEE sentence links IT-22. |
| IT-11, IT-12 | IT-13 / IT-15 / IT-16, IT-02, IT-20 | Each exam page links the fields that use it; `/sinavlar/` index lists both. |
| IT-13, IT-15, IT-16, IT-37, IT-41 | IT-17, IT-11 / IT-12, IT-25 to IT-29 (where relevant), IT-09 | Field pages link the universities in the cities and the exam. |
| City pages IT-25 to IT-29 | IT-30, IT-19, IT-18, IT-09, IT-44, IT-17 | One line per university ranking with a link to IT-30; one line "devlet mi özel mi" with a link to IT-19. |
| IT-08 | IT-31, IT-32, IT-33, IT-43, IT-04, IT-39, IT-38, IT-09 | Child-guide cards; also `rehber` stage "vize". |
| IT-31, IT-32, IT-33 | IT-08 (up), each other, IT-03 | Sibling strip. |
| IT-34 | IT-01, `/ulkeler/almanya/`, IT-02, `/universite/almanya/`, IT-08, IT-09 | Decision table links each cell to the detail page. |
| `/rehber/yurtdisi-universite-basvurusu/` | IT-03 | "İtalya için" sentence. |
| `/rehber/universite-basvuru-belgeleri/` | IT-21, IT-31 | Document sections. |
| `/rehber/yurtdisi-universite-burslari/` | IT-24, IT-05 | Country list row. |
| `/rehber/yok-denkligi/` | IT-02 (and IT-13 for medicine) | Contains an Italy paragraph (returning graduates); IT-21 links here, not the reverse for that topic. |
| `/rehber/yuksek-lisans-kabul-sartlari/`, `/yuksek-lisans/maliyetler/` | IT-06, IT-14 | Country rows. |
| `/sinavlar/` index, `/sinavlar/sat/`, `/sinavlar/ielts/`, `/sinavlar/toefl/` | IT-11, IT-12, IT-19 (SAT), IT-18 (English tests) | The English-test pages link Italy programmes that ask for them (if confirmed). |
| `/araclar/` index, `/araclar/uygunluk-kontrolu/` | IT-23, IT-12 | Tool card. |
| `/sertifika/italya/`, `/dil-okullari/italya/` | IT-02, IT-01, IT-40 | The existing FAQs already bridge short programme to university; add the link. |

### 4.3 Anchor and density rules

- One contextual link per target per page; the first mention gets the link. Anchors are descriptive Turkish phrases built from the head term variant, never the same exact anchor for two different targets (e.g. "İtalya öğrenci vizesi" always IT-08, "vize randevusu" always IT-33).
- Competitor evidence: in the AG blog-power sample, median in-content internal links were 2 to 8 per article, with MGU at 45 [D, 05-blog-gucu]; CG should sit at 6 to 12 contextual links for these long guides, plus the structured blocks above.
- FAQ ownership (the 14 Italy FAQs under `faqs/uni`): each question lives on one page only (imat on IT-11, tolc/cent-s on IT-12, dsu on IT-05, isee on IT-22), other pages show a one-line answer plus link. FAQPage JSON-LD only for visible FAQs (CG rule).
- Do **not** cross-link CG and Avrupa Göç within these pages [I]: two sister-brand sites exchanging contextual links reads as a link scheme and merges the two brands' positioning. One neutral "group" mention in the footer/about page is the ceiling; confirm with the user.

## 5. Cannibalisation risks inside CG, and the resolution

Rule used: **one head term, one URL**. Every query below has exactly one owner; other pages may mention it once and link to the owner, but their title, H1, first paragraph and H2s must not use it. After launch, review Search Console weekly for 6 weeks: any query with impressions on two CG URLs is a defect to fix by rewriting the non-owner, not by redirecting.

| # | Queries at risk | Competing CG pages | Owner | Resolution |
|---|---|---|---|---|
| C1 | italya üniversite başvuru(su), italya'da üniversite okumak | `/universite/italya/` (headTerm today "italya üniversite başvurusu") vs IT-03 | pillar IT-02 owns "okumak"; IT-03 owns "başvuru" | Change IT-02 headTerm and H1 (decision 2.4-1). IT-02 keeps the overview and the exam chooser; IT-03 is the step sequence. |
| C2 | italya + any generic noun | `/ulkeler/italya/` vs `/universite/italya/` vs `/yuksek-lisans/italya/` vs `/dil-okullari/italya/` vs `/sertifika/italya/` | one head per page: "italya eğitim danışmanlığı", "italya'da üniversite okumak", "italya'da yüksek lisans", "italya dil okulu", "italya sertifika programları" | IT-01 must not target "üniversite okumak" or "yüksek lisans"; it links to the line pages. Same pattern CG already uses for Almanya (`pillars/almanya` "almanya eğitim" vs `uni/almanya`). |
| C3 | italya burs, dsu bursu, ücretsiz | IT-05 vs IT-24 vs IT-10 | "dsu" -> IT-05; "burs/burslu/burs imkanları" -> IT-24; "ücretsiz" -> IT-10 | Three different words, three pages. Weakest link: "italya burs başvuruları" (Y54) and "italya üniversite burs başvurusu" are ambiguous; they are assigned to IT-24, and IT-05 keeps "dsu bursu başvuru". If the client has no non-DSU scheme content, merge IT-24 into IT-05 and move its 8 keywords there. |
| C4 | italya'da mimarlık okumak vs italya mimarlık yüksek lisans | IT-15 (lisans) vs IT-07 (master) | IT-15 owns "okumak/için gerekenler"; IT-07 owns "yüksek lisans" + "ücretleri/şartları/iç mimarlık" | IT-07 never uses "okumak" in title/H1. Each page opens with a bachelor/master disambiguation line and links the other. Different CG lines (universite vs yuksek-lisans), so templates differ too. If GSC shows Google serving one URL for both intents, merge to the stronger URL. |
| C5 | cost words: ücretleri, fiyatları, maliyeti, ne kadar, ücretsiz | IT-09, IT-10, IT-14, IT-19, IT-44, IT-32 | IT-09 = bachelor total budget ("üniversite fiyatları/maliyeti/ne kadar para lazım", "yaşam maliyeti"); IT-14 = master tuition ("yüksek lisans ücretleri/fiyatları"); IT-19 = "özel üniversite fiyatları"; IT-10 = "ücretsiz"; IT-32 = visa funds ("hesapta/bankada ne kadar para"); IT-44 = dorm prices | Biggest overlap zone in the cluster. Each page shows only a summary row for the others' topics, with a link. "italya'da yüksek lisans ücretleri" (Y54) stays off IT-06 and IT-09. |
| C6 | italya öğrenci vizesi + (evrak, para, randevu, red, ücret, süre) | IT-08 vs IT-31, IT-32, IT-33, IT-43 | IT-08 = "nasıl alınır, ücreti, süre, başvurusu, şartları, danışmanlık"; IT-31 = evrak/belge/dilekçe; IT-32 = hesapta para/finansal yeterlilik; IT-33 = randevu/açıldı mı; IT-43 = red/zor mu | IT-08 summarises in 2 to 3 lines per child topic and links. Children do not target "italya öğrenci vizesi" bare. |
| C7 | tıp: yks puanı, girilen sınav, imat | IT-13 vs IT-11 vs IT-03 (YKS FAQ) | IT-13 = "tıp okumak" family; IT-11 = "imat" family; YKS question owned by IT-03 | Same YKS fact appears as one-line answers on IT-03, IT-11, IT-13; only IT-03 and IT-13 carry the long-tail query in a heading ("yks puanı" is tıp-specific, so IT-13 owns that exact phrase). |
| C8 | hangi sınavla alıyor, tolc, cent-s | IT-12 vs IT-15, IT-16, city pages (Polimi, Bocconi, Torino "hangi sınavla alıyor") | IT-12 = test family; fields/cities = "hangi sınavla alıyor" for that university | City/field pages state the required test in one line and link; they never explain what TOLC/CEnT-S is. |
| C9 | X üniversitesi sıralaması / ingilizce bölümleri / devlet mi özel mi | IT-25 to IT-29 vs IT-30, IT-18, IT-19 | city pages own university-specific forms; IT-30/18/19 own country-level forms | Never give IT-30/18/19 a single university's name in title/H1. |
| C10 | başvuru tarihleri, deadline, 2026-27 | IT-20 vs IT-04, IT-06, IT-03, IT-11 | IT-20 for all calendars; IT-11 owns "imat ne zaman/başvuru ne zaman" (exam-specific dates) | Other pages show only "next date" with a link to IT-20. |
| C11 | italya üniversite denklik, cimea, dov | IT-21 vs `/rehber/yok-denkligi/` vs `/rehber/universite-basvuru-belgeleri/` | IT-21 = Italian admission document (DoV/CIMEA); `yok-denkligi` = Turkish YÖK denklik of an Italian diploma | "italya üniversite denklik" (D18) is ambiguous and goes to `yok-denkligi` (an Italy paragraph there). IT-21 does not use the word "denklik" in title/H1. |
| C12 | isee | IT-22 vs IT-23 vs IT-05 | IT-22 = "isee parificato nedir/belgesi"; IT-23 = "isee hesaplama / burs hesaplama"; IT-05 = DSU | Shared row "italya isee hesaplama" is listed under IT-22 for context but owned by IT-23. |
| C13 | almanya mı italya mı | IT-34 vs `/ulkeler/` index (headTerm "yurtdışı eğitim ülke seçimi") vs country pillars | IT-34 | Pillars carry "İtalya ile karşılaştır" links; no second comparison page. Another cluster file (Almanya) may be tempted to create `/rehber/italya-mi-almanya-mi/`: reject. |
| C14 | dil okulu + çalışma, fiyat, italyanca | IT-35 vs IT-36 vs IT-38 vs IT-45 | IT-35 = "italya dil okulu"; IT-36 = "fiyatları (2026)"; IT-38 = "çalışma izni"; IT-45 only if built | Move "italya da dil okulu ücretleri" (D18) from IT-35 to IT-36; "italya dil okulu çalışma izni" (Y54) belongs only to IT-38 even though it contains "dil okulu". |
| C15 | local consultancy | IT-01 vs `/ofisler/izmir/`, `/ofisler/ankara/` | offices own "{şehir} yurtdışı eğitim danışmanlığı"; IT-01 owns national "italya eğitim danışmanlığı" | "italya üniversite danışmanlık izmir/ankara" (O36 each) are served by an Italy section on the office pages (linked from IT-01), no office x country pages. |
| C16 | generic CG guides vs Italy pages | `/rehber/yurtdisi-universite-burslari/`, `/rehber/mezuniyet-sonrasi-calisma-izni/`, `/rehber/yuksek-lisans-kabul-sartlari/`, `/yuksek-lisans/maliyetler/` | generic guides own the cross-country phrase | Their headTerms do not contain "italya"; keep it that way, and let their Italy rows link down. |

## 6. Overlap with Avrupa Göç and with other cluster files

### 6.1 Avrupa Göç (AG)

- AG has planned 20 Italy URLs (phases İ1 to İ3, `02-sayfa-haritasi-ve-url-kaydi.csv`) on exactly the same keywords, and the live `/italya/` URL is preserved there. AG is absent from all 16 Italy SERP queries today [D]; neither brand has authority yet, so there is no short-term competition between them, but once both rank, Google may show both for one query. That is acceptable only if the pages differ.
- Original-content protocol (user rule: never copy AG text) [I]: (1) CG pages are written from the official sources listed in section 9, not from AG drafts; (2) different structure: CG uses its template blocks (facts, chooser, process, costs, FAQ, lead) and the premium/"plan with us, no guarantee" voice already used in `uni/italya.md`; (3) CG-only assets: ISEE/DSU calculator (IT-23), dated calendar (IT-20), Turkish walkthrough screenshots, cost tables with sourced years; (4) run a text-overlap check (shingle or n-gram similarity) between every CG Italy page and its AG counterpart before publishing; target well under typical boilerplate overlap and rewrite anything above it.
- Which brand should lead which Italy head term is a decision for the user's later fine-tuning step. This file assumes CG builds the full set now, as instructed, and that AG's Italy pages are drafted separately.

### 6.2 Other cluster files (avoid re-proposing)

| Page | Owner | Other clusters should |
|---|---|---|
| `/rehber/almanya-mi-italya-mi/` (IT-34) | this file | Almanya cluster links to it; no `italya-mi-almanya-mi` twin |
| `/sinavlar/imat/`, `/sinavlar/tolc-cent-s/` | this file | An "exams" cluster file should not propose duplicates; it may add `/sinavlar/` index copy |
| `/universite/italya/burslar/`, `.../dsu-bursu/` | this file | A "scholarships/cost" cluster may own `/rehber/yurtdisi-universite-burslari/` (cross-country) but not Italy rows |
| `/yuksek-lisans/maliyetler/` | cost/master cluster | Links to IT-14 for Italy |
| `/rehber/yok-denkligi/` | recognition cluster (YÖK only) | Adds an Italy paragraph; no DoV/CIMEA content |
| `/dil-okullari/italya/` and `.../fiyatlar/` | language-school cluster | Italy language-school pricing is IT-36; keep the same URL |
| `/ofisler/*` | local cluster | Adds an Italy consultancy section, no `ofis x ülke` pages |
| `/ulkeler/almanya/` vs `/ulkeler/italya/` | each country cluster | Same template, different head terms |

## 7. Keywords deliberately left out (with reason)

Counts are grouped-query rows from `keyword-tum-gruplar.json` (cluster "İtalya") unless stated.

| Group | Examples (band, score) | Rows | Reason |
|---|---|---|---|
| Generic Italy visa, not student-specific | italya vize başvurusu (Y54), italya vize ücreti (Y54), italya vize (Y36), italya vize başvurusu için gerekli evraklar (D18), italya vize istiyor mu (D12), italya vizesi (D12) | 7 | Tourist/Schengen intent dominates and does not match education. **Note these hold some of the cluster's highest scores: "italya vize ücreti" and "italya vize başvurusu" are both Y54.** Recommendation: not a head term; IT-08 answers the student version, and GSC can later show whether students arrive through them. |
| Generic visa appointment | italya vize randevusu açıldı mı / nasıl alınır / nasıl bulunur / ne zaman açılacak / neden yok / kaç günde alınır / ne kadar sürer / izmir (O36 each), idata randevu, kapalı mı, alamıyorum (D18) | 21 | Same reason (tourist-mixed). The student form ("italya öğrenci vizesi randevu", O36) is IT-33. A "student" qualifier in IT-33's title protects its focus. |
| Residence permit, generic | italya oturum izni (Y18), italya oturum izni nasıl alınır (Y18), italya oturum izni için gerekli belgeler (Y36), italya oturum izni şartları (O24), kaç euro (O12), permesso di soggiorno nedir / check / status / kit / minori (O12) | 39 incl. permesso rows | Residence is out of scope (stays with Avrupa Göç). Only the enrolled-student permit appears in IT-39, with "öğrenci" in title/H1. |
| Work and post-study | italya çalışma vizesi (D12), italya yüksek lisans sonrası çalışma izni (D12), italya'da diş hekimi olarak çalışmak (D6), italya da mühendis olarak çalışmak (D6), italya'da polis maaşı (D6), italya'da tıp okuyup türkiye'de çalışabilir mi (D12) | 6 listed (the sub-cluster "İtalya öğrenciyken çalışma" has 15 rows, of which 4 are student-work queries kept in IT-38) | Job search and professional recognition are out of scope. Student part-time work is in (IT-38). The practising-medicine question gets one neutral link only. |
| Professional denklik | italya üniversite denklik (D18) | 1 | Ambiguous; the YÖK reading is served by `/rehber/yok-denkligi/` (in scope), the Italy-side document by IT-21. |
| Homonyms and noise | imatinib (O12), imatra (O12), imatinib nebenwirkungen (O12), imatinib 400 mg, imatec, imatinib fachinfo, imatra finnland, an unrelated Turkish defence-news query; roma'da ücretsiz müzeler (Y18), milano da ücretsiz müzeler (D6), italya fransa 2006 dünya kupası finali (Y6), italya fransa arası kaç km (D2), italya ekonomisi (D9), italya'da yaşamış antik halk (D6), italya yurtdışı turları (O12), italya fuarları 2026 (D4), italya da pilotaj okumak (D2), italya da 1 euro ya ev başvuru (D18), italya ev fiyatları (D18), italya mı daha büyük almanya mı (D18) | 8 in the IMAT group plus the others listed | Not education, wrong sense of the word, tourism or real estate. **Data-quality warning: the "IMAT" group has 91 rows, but only 38 are Turkish exam queries; 8 are homonym noise and about 45 are English.** Count only the Turkish "imat sınavı ..." rows when sizing IT-11. |
| Non-Turkish-market queries | study in italy for free for indian students (O12), masters in italy for pakistani/indian students (O24), italy student visa ratio from bangladesh (O12), medizin studieren in italien auf englisch/deutsch (O12), studieren in italien kosten (O12), italienisch sprachkurs wien/berlin/... | 262 of the 1,010 grouped rows (228 English, 34 German host-language) | CG targets Turkish students. Generic English technical terms (universitaly pre enrolment, imat exam fees, dsu scholarship requirements) are kept as secondary keywords on Turkish pages because Turkish users type them. |
| Italian courses as a hobby or domestic product | italyanca kursu istanbul/ankara/kadıköy/ismek/ücretsiz (O36 to D18), italyanca kuran meali, kız isimleri, küfür, kruvasan, kitaplar, başlangıç (D12) | about 30 Turkish rows | Not a CG product unless the client runs Italian courses in Turkey (IT-45, default not built). |
| High school and exchange | italya lise değişim programı (D12), italyada lise okumak (D1), italya da lise okumak için gerekenler (D1) | 3 | In scope in principle (CG has a lise line), but near-zero evidence and the CG lise countries are Amerika, İngiltere, İsviçre, Kanada; competitors (ICES, Academix, EF) do have Italy lise pages, so revisit only if the client sells it. |
| Cities with no data | Pisa, Napoli, Firenze, Perugia, Trieste, Pavia, Genova, Verona | 0 rows | No query exists in the data, so no page. Firenze/Roma/Milano appear only as language-school cities in `/dil-okullari/italya/`. |
| Unverifiable "ranking" and "comparison" curiosities | bologna üniversitesi mi stanford mu (O24) | 1 | Kept as a minor line on IT-28 only; not a target. |

## 8. Deferred pages (trigger-based) and sequencing

### 8.1 Deferred, not rejected

| Candidate | Trigger to build |
|---|---|
| University profile pages (Sapienza, Politecnico di Milano, Bocconi, Padova, Bologna, UniTo, PoliTo), under the plan's reserved `/okullar/{okul}/` (Phase 3 pattern; using it for public universities needs the user's OK) | GSC shows a university-name query splitting impressions from its city page, or the client signs a partnership |
| `/sinavlar/cent-s/` split from IT-12 | CEnT-S queries exceed TOLC in GSC |
| Economics/business page (Bocconi-led), law, psychology (law is IT-42) | Impressions, or partner programmes |
| Pisa, Napoli, Firenze city pages | Any data or client partner |
| Tool: Italy exam finder | Built as a component inside IT-02 and IT-12, not as a URL |
| Student-story pages (Italy) | Client supplies consented stories (plan F2 `/ogrenci-hikayeleri/`) |

### 8.2 Sequencing [I]

| Wave | When | Pages | Why |
|---|---|---|---|
| 1 | launch | IT-01, IT-02 (retitle), IT-03, IT-04, IT-05, IT-08, IT-11, IT-12, IT-22, IT-21, IT-39 | Weak-SERP technical queries first (Universitaly, ISEE, DoV/CIMEA, codice fiscale), plus the pillars they hang from |
| 2 | by end of Feb 2027 | IT-06, IT-07, IT-09, IT-10, IT-13, IT-14, IT-20, IT-23, IT-24, IT-31, IT-32, IT-33 | Money and visa pages ahead of the June to September peak |
| 3 | by end of Apr 2027 | IT-15 to IT-19, IT-25 to IT-30, IT-34, IT-35, IT-36, IT-37, IT-38 | Browse and compare layer |
| 4 | after GSC data | IT-40 to IT-45 and deferred list | Evidence-gated |

Refresh calendar: IT-20, IT-04, IT-11, IT-12 in March and May; IT-08, IT-31 to IT-33 whenever a consulate/iDATA notice changes (owner needed); rankings (IT-30) after each QS/THE release.

## 9. Client facts and official sources needed

### 9.1 Client decisions and facts

1. Confirm CG serves Italy on the university and master's lines (unblocks IT-01/06/07/14/37/42) and on language schools/certificates (already assumed by built pages).
2. Confirm the service scope: application filing, Universitaly pre-enrolment, DSU applications, visa file preparation, DoV/CIMEA handling, accommodation; and the fee statement ("ücretsiz danışmanlık" wording must match `/nasil-calisiyoruz/`).
3. Italian partner universities, foundation courses and design/fashion academies (IT-18, IT-40, IT-41, city pages).
4. Price matrix for Italian language schools (IT-36) and any CG service price (no AggregateOffer without it).
5. Italy student stories with consent (none exist in `stories/`), and a signed consultant for Italy (BlogPosting author for the `rehber` guides).
6. Whether CG offers exam prep (IMAT/CEnT-S) or Italian courses in Turkey (affects Course schema and IT-45).
7. Decisions: IT-02 headTerm change; promote `/ulkeler/italya/*` to Phase 1; unconditional `/yuksek-lisans/italya/`; ownership of IT-34; whether the generic-visa terms (section 7) should ever be targeted.

### 9.2 Official sources to cite (all [V]: addresses are the ones that appeared in AG research and search results, none opened in this run)

| Topic | Source |
|---|---|
| Pre-enrolment, programme finder, IMAT results | universitaly.it |
| Study-in-Italy portal, scholarships | studiare-in-italia.it, MUR (mur.gov.it) |
| TOLC, CEnT-S, IMAT | cisia.it (and each university's call) |
| DoV / CIMEA | cimea.it; consulate pages (consistanbul.esteri.it, ambankara.esteri.it, consizmir.esteri.it) |
| Student visa | the same three consulate pages, esteri.it, iDATA (idata.com.tr), ministry circular on student entry |
| DSU / ISEE | regional bodies (EDISU Piemonte, ER.GO Emilia-Romagna, ESU Veneto, DiSCo Lazio; names to be confirmed per city), INPS for ISEE |
| After arrival | Polizia di Stato permit portal, Agenzia delle Entrate (codice fiscale) |
| Rankings | QS, THE, ARWU (year and body named per cell) |
| Turkish side | YÖK (denklik of an Italian diploma) |

## 10. Summary counts

- 45 pages: P0 13, P1 26, P2 6 (3 exist: `/universite/italya/`, `/universite/italya/dsu-bursu/`, `/dil-okullari/italya/`; 42 new).
- Coverage: 116 of the 130 selected AG "İtalya" rows are placed on a page; the other 14 are 11 generic-visa/permit rows and 3 German-language rows (one German `studieren in italien kosten`, two `medizin studieren in italien ...`), all listed in section 7. Of the 1,010 grouped rows, 262 are English or German host-language queries and are used at most as secondary keywords.
- Open verification list: CEnT-S/TOLC transition (cisia.it), 2027/28 Universitaly and IMAT dates, student-visa status and VAC/consulate split, minimum-means amount, student work-hours rule, public tuition and ISEE rules, regional DSU bodies.

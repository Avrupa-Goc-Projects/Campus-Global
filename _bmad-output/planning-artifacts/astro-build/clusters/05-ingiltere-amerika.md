# Cluster 05: Ingiltere and Amerika education (6th and 7th country priority)

Author: SEO cluster research subagent, 2026-11-04. Stage: READ-ONLY research, this file is the only file written into the project.
Scope: CG targets education only (dil okulu, lisans, master, MBA, foundation, lise, yaz okulu, sertifika, sinavlar, burs, maliyet, ogrenci vizesi, veli). Work visas, job search, residence, denklik (professional), Ausbildung and company formation stay with Avrupa Göç.
Evidence tags: **[D]** verified by file read or command in this run, **[W]** seen in a standard web search only (secondary pages, not primary), **[I]** my inference, **[U]** not verified.

## 0. Read this first: what the data can and cannot say

1. **The Avrupa Göç keyword universe has no Ingiltere/Amerika demand data.** I scanned all 7,060 rows of `raw-autocomplete/manifest.jsonl`: 0 queries contain ingiltere, amerika, abd, londra, ucas or uk [D]. In `keyword-tum-gruplar.json` (6,443 groups) only 28 groups mention a UK/US term, and all 28 are incidental (e.g. "almanya ingilizce yüksek lisans", "uni assist usa", "almanya oturum izni ile ingiltere'ye gidilir mi") [D]. So there is **no volume, band or score for any UK/US head term** in the AG data. Where a row below shows an AG score/band, it belongs to a **country-neutral** keyword (e.g. "yurtdışında yüksek lisans ne kadara mal olur") that a UK or US page can also capture.
2. **AG scores are AG-weighted.** `priority_score` = ilgi x niyet x talep x kazanılabilirlik, built for a Germany/Italy business [D, notes column]. For CG treat score/band only as a rough proxy of autocomplete presence ("AC n" = number of autocomplete sorgu), not as CG's potential.
3. **What the UK/US priorities rest on instead:** (a) the CG SERP snapshot of 2026-11-02 (`research/tr-competitors-report.md`), (b) competitor sitemap structure (`research/tr-competitor-sitemap-urls.json`, 6 sites), (c) the CG IA plan's derived queries, which are explicitly "hacim ölçülmedi" [D]. Competitor URL presence is a **demand proxy and a gap map, not a volume**. No number below is a search volume.
4. **CG is invisible today:** not in the top 10 of any of 12 tracked queries, including "ingilterede dil okulu fiyatları" (1-5: atlas PDF, gyde, academix, elt, ef) [D, report].

### Source legend used in the table

- **AG s/band** = `keyword-tum-gruplar.json` priority_score and demand_band (Yüksek/Orta/Düşük), country-neutral keyword. Example "AG 36/Y".
- **IA** = query derived in `site-ia-seo-plan.md` section 5, volume not measured.
- **SERP** = observed in the 2026-11-02 Google.com.tr snapshot.
- **C n/6** = n of the 6 competitor sitemaps (academix, elt, ef, global, atlas, ices) have a URL of that topic. Counted by regex on `tr-competitor-sitemap-urls.json`; treat n as an approximate lower bound because slugs vary [D/I].
- **nd** = no data in any source available to me.

## 1. What CG already has (27 pages, all `src/content/pages`, all words 450-1,250) [D]

| Line | Ingiltere | Amerika |
|---|---|---|
| Pillar | `/ulkeler/ingiltere/` (1,192w) | `/ulkeler/amerika/` (1,172w) |
| Dil okulu | `/dil-okullari/ingiltere/`, `/dil-okullari/ingiltere/fiyatlar/` (524w), `/dil-okullari/ingiltere/londra/` | `/dil-okullari/amerika/` (no price page, no city page) |
| Lisans | `/universite/ingiltere/`, `/universite/ingiltere/foundation/` | `/universite/amerika/` (Common App, SAT/ACT, community college mentioned) |
| Yüksek lisans | `/yuksek-lisans/ingiltere/` (CAS, IELTS, ATAS) | `/yuksek-lisans/amerika/`, `/yuksek-lisans/amerika/basvuru/` |
| Lise | `/lise/ingiltere/` (A-Level, IB, GCSE, UCAS) | `/lise/amerika/` (F-1, I-20, SEVIS mentioned) |
| Yaz okulu | `/yaz-okulu/ingiltere/` | `/yaz-okulu/amerika/` |
| Sertifika | `/sertifika/ingiltere/` | `/sertifika/amerika/` (community college, F-1, CPT/OPT) |
| Shared | `/sinavlar/ielts/`, `/sinavlar/toefl/`, `/sinavlar/sat/` (SAT+ACT), `/sinavlar/gre/`, `/sinavlar/gmat/`, `/rehber/ib-a-level-ap-karsilastirma/`, `/yuksek-lisans/maliyetler/`, `/rehber/yurtdisi-universite-burslari/`, `/rehber/mezuniyet-sonrasi-calisma-izni/` | same |

Coverage depth checked by grep over the page sources [D]: UCAS appears only as a mention (6 pages), no dedicated page. F-1 appears only inside lise and sertifika pages, DS-160 nowhere. Chevening, Fulbright, Russell Group, Ivy, Clearing, IHS: 0 mentions. MBA: 4 pages mention it, none targets it. Manchester appears inside two UK pages, New York and Boston inside two US pages, no city page exists for any of them. `headTerm` values are in frontmatter and several are weak or clash (see section 5).

## 2. Gaps versus the competitors (from the sitemap file) [D]

| Topic | Who has a dedicated URL | Gap for CG |
|---|---|---|
| UCAS | academix, elt, ices (C 3/6) | no page |
| Ingiltere ogrenci vizesi / CAS | academix (`/yurtdisi-vize/ingiltere-vizesi`), elt (`/ingilterede-universite/ingiltere-ogrenci-vizesi`), atlas (19 news posts) | no page |
| Amerika F-1 / I-20 / vize | academix (17 vize URLs incl. `amerika-vizesi`, `i-20-belgesi-nedir`), global (`abd-f1-ogrenci-vizesi`), ices (`abd-f1-ogrenci-vizesi-nedir`) | no page |
| Yasam maliyeti UK/US | ices (both), elt (US master), academix (US review pages) | no page |
| Dil okulu fiyatlari Amerika | academix (`amerika-dil-okulu-fiyatlari`), atlas (PDF) | UK price page exists, US does not |
| City: London/Manchester/New York/Boston | academix has all four (dil okulu), EF has all four, global has Manchester and Boston | only Londra exists |
| Community college | academix (school pages only), atlas (school pages) | nobody has a guide page: **open gap** |
| A-Level | academix (`a-level-nedir`, online A-Level) | only inside lise/ingiltere and the IB/AP comparison |
| MBA | academix (`yurtdisinda-master-mba`), global (`yurtdisinda-mba`), ef (`yurtdisi-mba`), ices | no page (IA plan has `/yuksek-lisans/mba/` in F2) |
| Chevening / Fulbright | ices (`chevening-bursu`), atlas (one Fulbright post) | no page; thin competition [I] |
| Best-university lists | ices (`amerika-nin-en-iyi-universiteleri`), academix (`ivy-league-universiteleri`), elt | no page |
| UK vs US comparison | none found in the six sitemaps | open gap [I] |


## 3. Page table: NEW pages (21)

Priority meaning: **P0** = launch with the site, **P1** = first month after launch, **P2** = build only after GSC shows demand or the data (prices, official facts) is in hand. URLs follow CG rules (lowercase ASCII, trailing slash, "amerika" never "abd", max 3 levels, reserved slugs `vize`, `yasam-maliyeti`, `ucas`, `mba` from the IA plan).

| # | Pri | Proposed URL | Type | Head term | Supporting keywords (source: score/band) | Intent | Linked from (existing CG pages) | Notes: sources, client facts needed |
|---|---|---|---|---|---|---|---|---|
| N1 | P0 | `/universite/ingiltere/ucas/` | guide | ucas başvurusu | ucas nedir (IA, C 3/6); ingiltere üniversite başvurusu nasıl yapılır (nd); ucas personal statement (nd); ucas son başvuru tarihi (nd); conditional offer nedir (nd); ucas clearing (nd) | informational, pre-decision | `/universite/ingiltere/`, `/lise/ingiltere/`, `/universite/ingiltere/foundation/`, `/rehber/yurtdisi-universite-basvurusu/`, `/ulkeler/ingiltere/` | Slug already reserved in the IA plan (F2), promote to P0. Cite ucas.com for deadlines. 2027 entry: 15 Oct 2026 (Oxford, Cambridge, most medicine) and 13 Jan 2027 main deadline per a ucas.com event page and secondary pages [W]; verify on ucas.com before publish. Client: whether CG helps with UCAS (do not claim "UCAS registered centre" unless true). |
| N2 | P0 | `/ulkeler/ingiltere/vize/` | guide | ingiltere öğrenci vizesi | ingiltere student visa (nd); cas letter nedir (C 1/6 academix); ingiltere vize başvurusu (nd); ihs ücreti (nd); ingiltere öğrenci vizesi finansal kanıt (nd); ingiltere öğrenci vizesi çalışma saati (nd) | informational + transactional | `/universite/ingiltere/`, `/yuksek-lisans/ingiltere/`, `/yuksek-lisans/ingiltere/basvuru/`, `/sertifika/ingiltere/`, `/dil-okullari/ingiltere/`, `/lise/ingiltere/`, `/ulkeler/ingiltere/` | Reserved slug `vize` (IA F2), promote. Sources: gov.uk Student visa pages. Volatile facts reported by secondary sources, not primary [W]: Graduate Route 18 months for applications from 1 Jan 2027 (HC 1333), IHS GBP 1,035 per year, Graduate visa fee GBP 937. Show "last verified" date, keep numbers in data files. Dil okulu under 6 months is a visitor route, not Student route [U, verify on gov.uk]. Client: does CG file visas or only advise (UK immigration advice is regulated, ask legal) [U]. |
| N3 | P0 | `/ulkeler/amerika/vize/` | guide | f1 vizesi | abd öğrenci vizesi (C 4/6 on topic); i-20 belgesi nedir (C 1/6 academix); amerika öğrenci vizesi mülakat (nd); ds-160 (nd); sevis ücreti (nd); amerika vizesi ret (nd) | informational | `/universite/amerika/`, `/yuksek-lisans/amerika/`, `/yuksek-lisans/amerika/basvuru/`, `/lise/amerika/`, `/sertifika/amerika/`, `/dil-okullari/amerika/`, `/ulkeler/amerika/` | Sources: travel.state.gov, ICE Study in the States. DHS final rule ending Duration of Status for F-1, published 17 Jul 2026, effective 15 Sep 2026 (admission up to the I-20 end date, max 4 years); SEVIS fee USD 350 [W, from several university ISS pages; verify on ICE/Federal Register]. Must differ from `/work-and-travel/j1-vizesi/` (J-1) with a disambiguation box. Do not promise visa outcomes. |
| N4 | P0 | `/dil-okullari/amerika/fiyatlar/` | price page | amerika dil okulu fiyatları | yurtdışı dil okulu fiyatları (AG 36/Y); ingilizce dil okulu yurtdışı fiyatları (AG 24/Orta); yurtdışı dil eğitimi fiyatları (AG 18/Düşük); amerika dil okulu (IA); new york dil okulu fiyatları (nd); yurtdışı dil okulu amerika (AG 6/Düşük, SERP best rank 6) | commercial investigation | `/dil-okullari/amerika/`, `/dil-okullari/fiyatlar/`, `/araclar/dil-okulu-fiyat-hesaplama/`, `/ulkeler/amerika/` | Mirrors `/dil-okullari/ingiltere/fiyatlar/`. IA lists price pages for ingiltere malta irlanda kanada only, Amerika is missing. Competitor weakness: atlas PDF, academix long table, no calculator [D report]. **Blocked on data:** `priceMatrix` holds only a README and CG has zero currency amounts [D]; needs real partner prices in USD, per-week by city. Do not ship with invented numbers. |
| N5 | P0 | `/yuksek-lisans/ingiltere/basvuru/` | guide | ingiltere yüksek lisans başvurusu | ingiltere master şartları (nd); ingilterede yüksek lisans (IA, academix has 155 URLs under `/ingilterede-master/`); yurtdışında yüksek lisans başvurusu nasıl yapılır (AG 24/Orta); yurtdışında yüksek lisans yapmak için hangi sınava girilir (AG 24/Orta, AC 5); ingiltere master ielts şartı (nd) | informational | `/yuksek-lisans/ingiltere/`, `/yuksek-lisans/`, `/rehber/yuksek-lisans-kabul-sartlari/`, `/yuksek-lisans/maliyetler/` | Parallel of the existing `/yuksek-lisans/amerika/basvuru/` and the IA pattern `{ulke}/basvuru/`. Owns the how/when/documents, CAS, deposit and ATAS; the country page keeps the overview. Client: confirm UK master line. |
| N6 | P1 | `/ulkeler/ingiltere/yasam-maliyeti/` | guide + data | ingilterede yaşam maliyeti | ingiltere öğrenci masrafları (nd); londra yaşam maliyeti öğrenci (nd); yurt dışında üniversite okumanın maliyeti (AG 24/Orta, AC 5); yurtdışında okumak için ne kadar para gerekli (AG 24/Orta, AC 3); yurtdışında okumak için bankada ne kadar para olmalı (AG 24/Orta) | commercial investigation | `/ulkeler/ingiltere/`, `/universite/ingiltere/`, `/yuksek-lisans/ingiltere/`, `/yuksek-lisans/maliyetler/`, `/dil-okullari/ingiltere/fiyatlar/` | Reserved slug `yasam-maliyeti` (IA F2). Competitor: ices only [D]. Use gov.uk maintenance-funds figures as a sourced table, Londra vs outside Londra. Rent, transport, food as ranges with a source or an "estimate" label. |
| N7 | P1 | `/ulkeler/amerika/yasam-maliyeti/` | guide + data | amerikada yaşam maliyeti | amerikada öğrenci masrafları (nd); amerikada üniversite ücretleri (nd); new york yaşam maliyeti (nd); yurtdışında üniversite fiyatları (AG 36/Orta); yurtdışında lisans tamamlama ücretleri (AG 27/Y) | commercial investigation | `/ulkeler/amerika/`, `/universite/amerika/`, `/yuksek-lisans/amerika/`, `/lise/amerika/`, `/dil-okullari/amerika/fiyatlar/` | Competitors: ices, elt (master+yasam), academix (reviews) [D]. Cover tuition by school type (community college vs state vs private) and I-20 proof of funds. Sources: school cost-of-attendance pages, EducationUSA. |
| N8 | P1 | `/universite/amerika/community-college/` | guide | amerikada community college | community college transfer (nd); amerikada 2+2 sistemi (nd); amerikada ucuz üniversite (nd); community college f1 (nd); amerikada üniversiteye transfer (nd) | informational, high interest [I] | `/universite/amerika/`, `/sertifika/amerika/`, `/ulkeler/amerika/`, `/lise/amerika/` | Open gap: competitors list community-college school pages only, no explainer [D]. Strongest US cost angle for Turkish families [I]. Resolve overlap with `/sertifika/amerika/` (section 5, risk 3). Client: partner community colleges and transfer agreements. |
| N9 | P1 | `/yuksek-lisans/mba/` | pillar (shared) | yurtdışı mba | yurtdışında mba (C 4/6); ingilizce mba (ices); amerikada mba maliyeti (academix); gmat mba (nd); mba nedir (ices) | informational + commercial | `/yuksek-lisans/`, `/yuksek-lisans/amerika/`, `/yuksek-lisans/ingiltere/`, `/sinavlar/gmat/`, `/sinavlar/gre/` | IA slug (F2). **Shared with other country clusters**: write it country-neutral with a UK block and a US block, do not make `/yuksek-lisans/ingiltere/mba/`. Check it is not already planned by another cluster file. |
| N10 | P1 | `/yuksek-lisans/ingiltere/chevening-bursu/` | guide | chevening bursu | chevening nedir (ices); chevening başvuru şartları (nd); yurtdışında yüksek lisans bursu (AG 18/Y); yurtdışında yüksek lisans bursu nasıl alınır (AG 18/Y, AC 7); yurtdışı bursları (AG 18/Y); yurtdışında burslu üniversite okumak (AG 18/Y) | informational | `/yuksek-lisans/ingiltere/`, `/rehber/yurtdisi-universite-burslari/`, `/yuksek-lisans/maliyetler/` | Only ices has it among six competitors [D]. Official scheme, CG cannot apply for the student: say so, offer an eligibility checklist. Source: chevening.org. Verify current Turkey eligibility and deadline from the official page [U]. |
| N11 | P1 | `/dil-okullari/amerika/new-york/` | city | new york dil okulu | new york dil okulları (C 3/6: academix, ef, atlas); new york ingilizce kursu (nd); new york dil okulu fiyatları (nd); amerika dil okulu (IA); yurtdışı dil okulu amerika (AG 6/Düşük) | commercial | `/dil-okullari/amerika/`, `/dil-okullari/amerika/fiyatlar/`, `/ulkeler/amerika/`, `/yaz-okulu/amerika/` | Publish only with real partner schools and weekly prices (Course/Offer schema only with real price per IA). Pattern after `/dil-okullari/ingiltere/londra/`. |
| N12 | P1 | `/dil-okullari/ingiltere/manchester/` | city | manchester dil okulu | manchester dil okulları (C 4/6: academix, ef, global, elt); manchester ingilizce kursu (nd); ingiltere dil okulu (IA); ingiltere dil okulu fiyatları (SERP) | commercial | `/dil-okullari/ingiltere/`, `/dil-okullari/ingiltere/fiyatlar/`, `/universite/ingiltere/`, `/dil-okullari/ingiltere/londra/` | Cheaper-than-Londra angle (needs data). Same data gate as N11. |
| N13 | P1 | `/lise/ingiltere/a-level/` | guide | a level nedir | a level ders seçimi (nd); a level not sistemi (nd); ingilterede lise (IA); a level mi ib mi (nd, belongs to the existing comparison); ingilterede lise eğitimi (IA, C 3/6 incl. academix `a-level-nedir`) | informational, parents and 15-17 year olds | `/lise/ingiltere/`, `/rehber/ib-a-level-ap-karsilastirma/`, `/universite/ingiltere/foundation/`, `/universite/ingiltere/ucas/` | Differs from the comparison page by intent (definition and subject choice vs A-Level/IB/AP choice). Sources: Ofqual/UK government qualification pages, UCAS entry-requirements pages. |
| N14 | P2 | `/dil-okullari/amerika/boston/` | city | boston dil okulu | boston dil okulları (C 3/6: academix, ef, global); boston ingilizce kursu (nd); boston üniversiteleri (ices has school pages) | commercial | `/dil-okullari/amerika/`, `/universite/amerika/` | Data gate as N11. Defer until N11 performs. |
| N15 | P2 | `/universite/ingiltere/en-iyi-universiteler/` | guide | ingiltere en iyi üniversiteler | russell group nedir (nd); ingiltere üniversite sıralaması (nd); ingilterede mühendislik en iyi üniversiteler (elt); ingiltere'de hukuk okumak (ices) | informational | `/universite/ingiltere/`, `/yuksek-lisans/ingiltere/` | Ranking pages draw traffic but rarely convert [I]. Use named sources (Complete University Guide, QS, THE) with year. Do not rank CG partners as "best". |
| N16 | P2 | `/universite/amerika/en-iyi-universiteler/` | guide | amerikanın en iyi üniversiteleri | ivy league üniversiteleri (academix, ices); amerika üniversite sıralaması (nd); amerikada devlet üniversitesi mi özel mi (nd) | informational | `/universite/amerika/`, `/yuksek-lisans/amerika/` | Same caution as N15. |
| N17 | P2 | `/universite/ingiltere/londra/` | city | londrada üniversite | londradaki üniversiteler (academix `londradaki-universiteler`); londra üniversite başvurusu (nd); londra yaşam maliyeti (nd) | informational | `/universite/ingiltere/`, `/dil-okullari/ingiltere/londra/` | Academix has one; London is the largest UK demand centre [I]. Distinct from `/dil-okullari/ingiltere/londra/` (dil vs lisans). |
| N18 | P2 | `/universite/amerika/new-york/` | city | new york üniversiteleri | new york'ta üniversite (academix `new-york-universiteleri`); new york cuny (ices) | informational | `/universite/amerika/`, `/dil-okullari/amerika/new-york/` | Defer. Boston and Los Angeles university pages deliberately not proposed (section 6). |
| N19 | P2 | `/yuksek-lisans/amerika/fulbright-bursu/` | guide | fulbright bursu | amerikada burslu master (atlas post); amerika'da burs imkanları (ices); yurtdışında yüksek lisans burslu (AG 18/Y); yurtdışı burs programları (AG 18/Y) | informational | `/yuksek-lisans/amerika/`, `/rehber/yurtdisi-universite-burslari/` | Fulbright Turkey runs its own program, CG is information only. Verify the current call from the Türk-Amerikan Eğitim Komisyonu site [U]. |
| N20 | P2 | `/rehber/ingiltere-mi-amerika-mi/` | comparison | ingiltere mi amerika mı | yurtdışında okumak için en iyi ülkeler (AG 36/Orta); yurtdışında yüksek lisans için en iyi ülkeler (AG 36/Orta); ingilterede mi amerikada mı okumalı (nd) | decision | `/ulkeler/ingiltere/`, `/ulkeler/amerika/`, `/ulkeler/` | AG related SERP: ekşi thread "göç için amerika mı avrupa mı" ranks for a brand query [D serp csv], a hint of forum-led SERPs [I]. Neutral table: duration (3 vs 4 years lisans, 1 vs 2 years master), cost, post-study route. Facts as of the verify date. |
| N21 | P2 | `/araclar/ingiltere-finansal-kanit-hesaplama/` | tool | ingiltere öğrenci vizesi finansal kanıt | ingiltere vize banka hesabı ne kadar (nd); ingiltere öğrenci vizesi maintenance funds (nd); yurtdışında okumak için bankada ne kadar para olmalı (AG 24/Orta) | transactional (tool) | `/ulkeler/ingiltere/vize/`, `/ulkeler/ingiltere/yasam-maliyeti/` | Needs the official rates and the 28-day rule from gov.uk, loaded from a data file with a verified date. Build only if N2 ranks. |

## 4. Page table: EXISTING pages to retarget (27)

No new URL is needed. "Retarget" means change `headTerm`, title/H1 wording and add the listed section, nothing else. Priority = order of the retarget work.

| # | Pri | URL | Type | Head term (current -> proposed) | Supporting keywords (source: score/band) | Intent | Linked from | Notes |
|---|---|---|---|---|---|---|---|---|
| E1 | P0 | `/ulkeler/ingiltere/` | pillar | ingiltere eğitim -> ingilterede eğitim | ingilterede okumak (nd); yurtdışında ingilizce eğitim veren üniversiteler (AG 24/Orta); yurtdışında okumak için en iyi ülkeler (AG 36/Orta); ingiltere eğitim sistemi (C 1/6 ices) | informational | `/ulkeler/`, home, `/universite/ingiltere/` | Keep as the only page owning broad "ingilterede eğitim". Add links to N2, N6, N1. |
| E2 | P0 | `/ulkeler/amerika/` | pillar | amerika eğitim -> amerikada eğitim | amerikada okumak (nd); amerikan eğitim sistemi (ices); yurtdışında okumak için en iyi ülkeler (AG 36/Orta) | informational | `/ulkeler/`, home | Add links to N3, N7, N8. |
| E3 | P0 | `/universite/ingiltere/` | spoke | ingiltere üniversite başvurusu -> ingilterede üniversite okumak | ingilterede üniversite (C 2/6); ingiltere üniversite ücretleri (nd); ingilterede lisans (IA); yurtdışında üniversite fiyatları (AG 36/Orta) | informational | `/universite/`, `/ulkeler/ingiltere/` | "başvuru" moves to N1 (UCAS). Title keeps UCAS in a secondary position. |
| E4 | P0 | `/universite/amerika/` | spoke | amerika üniversite başvurusu -> amerikada üniversite okumak | amerikada üniversite (C 2/6); amerika üniversite başvurusu common app (nd); amerikada burslu üniversite (atlas post, nd volume); yurtdışında lisans tamamlama ücretleri (AG 27/Y) | informational | `/universite/`, `/ulkeler/amerika/` | Keep Common App here, no separate "başvuru" page for now. |
| E5 | P0 | `/yuksek-lisans/ingiltere/` | spoke | ingiltere yüksek lisans (keep) | ingilterede yüksek lisans (IA); ingilterede master (C 3/6); yurtdışında yüksek lisans ne kadara mal olur (AG 36/Y, AC 6); yurtdışında yüksek lisans fiyatları (AG 36/Orta); ingiltere 1 yıllık master (nd) | informational + commercial | `/yuksek-lisans/`, `/ulkeler/ingiltere/` | Overview only; move process detail to N5. |
| E6 | P0 | `/yuksek-lisans/amerika/` | spoke | abd yüksek lisans -> amerikada yüksek lisans (title keeps "ABD") | amerikada master (C 3/6); abd master (nd); yurtdışında yüksek lisans yapmak için hangi sınava girilir (AG 24/Orta); yurtdışında yüksek lisans (AG 36/Y) | informational | `/yuksek-lisans/`, `/ulkeler/amerika/` | Slug is "amerika" but the existing headTerm is "abd": make sure title and H1 carry both words so both query forms are matched. |
| E7 | P0 | `/dil-okullari/ingiltere/fiyatlar/` | price page | ingiltere dil okulu fiyatları (keep) | ingilterede dil okulu fiyatları (SERP, 1-5 atlas, gyde, academix, elt, ef); ingiltere dil okulu ücretleri (nd); londra dil okulu fiyatları (nd); yurtdışı dil okulu fiyatları (AG 36/Y); ingilizce dil okulu yurtdışı fiyatları (AG 24/Orta) | commercial | `/dil-okullari/ingiltere/`, `/dil-okullari/fiyatlar/`, `/araclar/dil-okulu-fiyat-hesaplama/` | The only UK/US term with a real SERP observation. Only 524 words and no priceMatrix data yet: the calculator plus a sourced table is the differentiator [D report: no competitor has one]. |
| E8 | P0 | `/dil-okullari/ingiltere/` | spoke | ingiltere dil okulu (keep) | ingilterede dil okulu (SERP family); ingilizce dil okulu yurtdışı (AG 24/Orta); yurtdışı dil okulu (AG 36/Y); en iyi ingiltere dil okulu şehirleri (ices, global) | commercial | `/dil-okullari/`, `/ulkeler/ingiltere/` | Avoid "fiyatları" in the title (belongs to E7). Link out to Londra, Manchester. |
| E9 | P0 | `/dil-okullari/ingiltere/londra/` | city | londra dil okulu (keep) | londra dil okulları (IA); londrada ingilizce kursu (nd); londra dil okulu fiyatları (nd) | commercial | `/dil-okullari/ingiltere/`, `/ulkeler/ingiltere/` | 999 words, no price data [D]. Add a price band section only from priceMatrix. |
| E10 | P0 | `/dil-okullari/amerika/` | spoke | amerika dil okulu (keep) | amerikada dil okulu (C 3/6); yurtdışı dil okulu amerika (AG 6/Düşük, SERP best rank 6); amerikada ingilizce öğrenmek (nd) | commercial | `/dil-okullari/`, `/ulkeler/amerika/` | Add the visitor/F-1 distinction for language courses in one short section linking to N3. |
| E11 | P1 | `/universite/ingiltere/foundation/` | spoke | ingiltere foundation programı (keep) | international year one (nd); foundation programı nedir (nd); italya foundation programları (AG 36/Orta, Italy, not this page) | informational | `/universite/ingiltere/`, N1 | Check it keeps "foundation vs A-Level vs direct entry" decision text, link to N13 and N1. |
| E12 | P1 | `/yuksek-lisans/amerika/basvuru/` | guide | abd yüksek lisans başvuru adımları -> amerikada yüksek lisans başvurusu | yurtdışında yüksek lisans başvurusu nasıl yapılır (AG 24/Orta); gre gerekli mi (nd); sop nasıl yazılır (nd); amerikada assistantship (nd) | informational | `/yuksek-lisans/amerika/` | Keep. Fulbright and funding pointers to N19 when built. |
| E13 | P1 | `/lise/ingiltere/` | spoke | ingiltere lise (keep) | ingilterede lise eğitimi (IA, C 3/6); ingilterede boarding school (nd); çocuğumu yurt dışında okutmak istiyorum (AG 81/Y, Veli cluster, shared); yurt dışında lise bitirene sınavsız üniversite (AG 18/Orta) | informational, parents | `/lise/`, `/ulkeler/ingiltere/` | Parents are the audience: keep a "veli" block. Link to N13. |
| E14 | P1 | `/lise/amerika/` | spoke | amerika lise (keep) | amerikada lise eğitimi (IA, C 3/6); amerikada lise f1 (nd); amerikada lise değişim programı (nd) | informational, parents | `/lise/`, `/ulkeler/amerika/` | F-1 for high school is limited by rules (private school, one-year public limit [U, verify]); point to N3. |
| E15 | P1 | `/yaz-okulu/ingiltere/` | spoke | ingiltere yaz okulu (keep) | ingilterede yaz okulu (IA, C 4/6); londra yaz okulu (C 2/6); oxford yaz okulu (C 2/6) | commercial, parents | `/yaz-okulu/`, `/ulkeler/ingiltere/` | City pages (oxford, londra) stay in the IA Phase 2 list, not added here. |
| E16 | P1 | `/yaz-okulu/amerika/` | spoke | amerika yaz kampı (keep) | amerikada yaz okulu (C 3/6); new york yaz okulu (academix); boston yaz okulu (academix) | commercial, parents | `/yaz-okulu/`, `/ulkeler/amerika/` | Keep "yaz okulu" in the title too: competitors use "yaz okulu", CG's headTerm uses "yaz kampı". |
| E17 | P1 | `/sinavlar/ielts/` | exam guide | ielts hazırlık -> ielts nedir (add) | yurtdışında okumak için hangi ielts (AG 6/Düşük); ielts mi toefl mi (C 1/6 academix); ielts sınavı nedir (C 3/6) | informational | `/sinavlar/`, `/universite/ingiltere/`, `/yuksek-lisans/ingiltere/` | Add a short UKVI (SELT) vs Academic note linking to N2 [U, verify gov.uk]. |
| E18 | P1 | `/sinavlar/toefl/` | exam guide | toefl hazırlık (keep) | toefl nedir (C 3/6); toefl ibt (ef); ielts mi toefl mi (C 1/6) | informational | `/sinavlar/`, `/universite/amerika/`, `/dil-okullari/amerika/` | Already contains the IELTS comparison: that is why no separate "ielts mi toefl mi" page is proposed. |
| E19 | P1 | `/sinavlar/sat/` | exam guide | sat sınavı (keep) | sat nedir (C 2/6: academix, ices); act sınavı (academix); sat test optional (nd) | informational | `/sinavlar/`, `/universite/amerika/`, `/lise/amerika/` | Verify digital SAT facts and per-school test policies before publishing. |
| E20 | P1 | `/rehber/ib-a-level-ap-karsilastirma/` | comparison | ib a-level ap karşılaştırma (keep) | ib mi a level mi (nd); ap nedir (nd); yurtdışı lise seçimi (rehber page) | informational | `/lise/`, `/lise/ingiltere/`, `/lise/amerika/` | Owns the "which one" decision only; "a level nedir" goes to N13. |
| E21 | P1 | `/yuksek-lisans/maliyetler/` | guide | yurtdışı yüksek lisans maliyeti (keep) | yurtdışında yüksek lisans ne kadara mal olur (AG 36/Y); yurtdışında yüksek lisans fiyatları (AG 36/Orta); yurt dışında özel üniversite fiyatları (AG 18/Düşük) | commercial investigation | `/yuksek-lisans/`, UK/US spokes | Country-neutral. UK/US specifics go to N6, N7, not here. |
| E22 | P1 | `/rehber/yurtdisi-universite-burslari/` | guide | yurtdışı üniversite bursları (keep) | yurtdışı bursları (AG 18/Y); yurtdışında burslu üniversite okumak (AG 18/Y); yurt dışında üniversite okuyan öğrencilere burs veren kurumlar (AG 18/Y, AC 7) | informational | `/rehber/`, UK/US spokes | Hub for N10 and N19. |
| E23 | P2 | `/sertifika/ingiltere/` | spoke | ingiltere sertifika programları (keep) | ingiltere sertifika programları (atlas price PDF, ices); ingilterede meslek yüksekokulu (nd) | commercial | `/sertifika/`, `/ulkeler/ingiltere/` | Student route and CAS text duplicates N2: keep one short paragraph and link. |
| E24 | P2 | `/sertifika/amerika/` | spoke | amerika sertifika programları (keep) | amerika sertifika programları (atlas PDF, ices) | commercial | `/sertifika/`, `/ulkeler/amerika/` | Move community college detail to N8 and link (section 5, risk 3). |
| E25 | P2 | `/sinavlar/gre/` | exam guide | gre sınavı (keep) | gre nedir (nd); gre gerekli mi (nd) | informational | `/sinavlar/`, `/yuksek-lisans/amerika/` | Cross-cluster, no UK/US retarget. |
| E26 | P2 | `/sinavlar/gmat/` | exam guide | gmat sınavı (keep) | gmat nedir (nd); gmat focus (nd) | informational | `/sinavlar/`, N9 | Link to N9 when built. |
| E27 | P2 | `/rehber/mezuniyet-sonrasi-calisma-izni/` | guide | mezuniyet sonrası çalışma izni (keep) | amerikada opt nedir (nd); graduate route nedir (nd) | informational | `/rehber/`, UK/US master pages | **Fact check needed:** UK Graduate Route reported to become 18 months for applications from 1 Jan 2027 [W]; US F-1 duration rule changed from 15 Sep 2026 [W]. Education-adjacent only, no job-search content. Re-read the page text before launch. |

## 5. Internal-link plan

Rule from the IA plan: pillar and spoke are linked by links, not by URL nesting. Every new page gets at least 3 inbound links from existing pages (listed per row above) and links out to the pillar, the line hub and its sibling in the other country where relevant. Anchor text uses the head term or a close variant, one anchor per target per page.

```text
/ulkeler/ingiltere/  (E1, pillar)                    /ulkeler/amerika/  (E2, pillar)
 |- /ulkeler/ingiltere/vize/  (N2)                    |- /ulkeler/amerika/vize/  (N3)
 |- /ulkeler/ingiltere/yasam-maliyeti/  (N6)          |- /ulkeler/amerika/yasam-maliyeti/  (N7)
 |- /dil-okullari/ingiltere/ (E8)                     |- /dil-okullari/amerika/ (E10)
 |    |- fiyatlar/ (E7) -> /dil-okullari/fiyatlar/     |    |- fiyatlar/ (N4) -> /dil-okullari/fiyatlar/
 |    |- londra/ (E9), manchester/ (N12)               |    |- new-york/ (N11), boston/ (N14)
 |- /universite/ingiltere/ (E3)                       |- /universite/amerika/ (E4)
 |    |- ucas/ (N1), foundation/ (E11)                 |    |- community-college/ (N8)
 |    |- en-iyi-universiteler/ (N15), londra/ (N17)    |    |- en-iyi-universiteler/ (N16), new-york/ (N18)
 |- /yuksek-lisans/ingiltere/ (E5)                    |- /yuksek-lisans/amerika/ (E6)
 |    |- basvuru/ (N5), chevening-bursu/ (N10)         |    |- basvuru/ (E12), fulbright-bursu/ (N19)
 |- /lise/ingiltere/ (E13) -> a-level/ (N13)          |- /lise/amerika/ (E14)
 |- /yaz-okulu/ingiltere/ (E15)                       |- /yaz-okulu/amerika/ (E16)
 '- /sertifika/ingiltere/ (E23)                       '- /sertifika/amerika/ (E24)
Shared: /yuksek-lisans/mba/ (N9), /rehber/ingiltere-mi-amerika-mi/ (N20), /araclar/ingiltere-finansal-kanit-hesaplama/ (N21)
```

Specific link rules:

1. **Visa pages are the cross-line connector.** N2 and N3 are linked from every line page of their country (dil, uni, yl, lise, sertifika) with one visa-section link each. Those line pages keep only a 2-3 sentence visa note, never a full visa section, so the head term "öğrenci vizesi" has one owner.
2. **Cost chain:** line page cost section -> country `yasam-maliyeti/` -> `/yuksek-lisans/maliyetler/` or `/dil-okullari/{ulke}/fiyatlar/` -> calculator `/araclar/dil-okulu-fiyat-hesaplama/` -> `/ucretsiz-danismanlik/`. Fiyat pages and yasam-maliyeti pages link to each other once, with distinct anchors ("haftalık okul ücretleri" vs "aylık yaşam gideri").
3. **Exam links:** `/sinavlar/ielts/` and `/sinavlar/toefl/` link to N2/N3 and to the country master pages; UK pages link to IELTS, US pages link to TOEFL, SAT, GRE, GMAT. No page links to both IELTS and TOEFL with competing anchors except the exam pages themselves.
4. **Funnel handoff:** every new page ends with the standard CTA block (F-kısa form + WhatsApp WA-uni or WA-dil per IA: lisans/yl/lise/sertifika use WA-uni, dil/yaz use WA-dil, exams WA-sınav).
5. **Sibling country:** each pillar links once to the other country pillar and to N20. N20 is linked from both pillars only, not from the header.
6. **Parent audience:** E13, E14, E15, E16 and N8, N13 link to `/yaz-okulu/veli-rehberi/` and `/lise/yatili-okullar/` (existing) because the AG data shows parent intent as the highest-scored related query ("çocuğumu yurt dışında okutmak istiyorum" AG 81/Y, country-neutral).
7. **Redirects:** `/yuksek-lisans/abd/`, `/yuksek-lisans/abd-basvuru-adimlari/`, `/lise/abd/`, `/yaz-okulu/abd/` legacy paths already map to the amerika slugs in the 301 plan [D, report 04]. No new `abd` URL is ever created; the word "ABD" lives in titles and H1s only.

## 6. Cannibalisation risks inside CG and resolutions

| # | Risk (two CG pages for one head term) | Resolution |
|---|---|---|
| 1 | `/universite/ingiltere/` (headTerm "ingiltere üniversite başvurusu") vs N1 `/universite/ingiltere/ucas/` ("ucas başvurusu"). Both would chase "ingiltere üniversite başvurusu". | E3 owns "ingilterede üniversite okumak" (overview, costs, routes). N1 owns "ucas" and the UCAS process. Change E3's `headTerm`; E3 links to N1 once in the top third. |
| 2 | `/yuksek-lisans/amerika/` ("abd yüksek lisans") vs `/yuksek-lisans/amerika/basvuru/` ("abd yüksek lisans başvuru adımları") vs `/yuksek-lisans/` (generic "yurtdışında yüksek lisans"). | Country page = overview and fit; basvuru = steps and documents; generic page never mentions a UK/US term in its title. Same split for UK (E5 vs N5). Also N9 `mba/` owns "mba" only, E6 and E5 mention MBA in one sentence linking to N9. |
| 3 | `/sertifika/amerika/` (community college, F-1, CPT/OPT) vs N8 `/universite/amerika/community-college/`. Both could rank for "amerika community college". | N8 owns "community college" (2+2 transfer to a lisans). E24 keeps "sertifika programı" (non-degree) and only one paragraph on community college with a link. Remove the repeated community-college copy from E24 and from E4. |
| 4 | `/rehber/ib-a-level-ap-karsilastirma/` vs `/lise/ingiltere/` vs N13 `/lise/ingiltere/a-level/` for "a level". | E20 = "ib mi a level mi ap mi" comparison. E13 = "ingilterede lise". N13 = "a level nedir, ders seçimi". Titles must not repeat "A-Level" as the first word on E13. |
| 5 | N3 `/ulkeler/amerika/vize/` (F-1) vs `/work-and-travel/j1-vizesi/` (J-1) for "amerika vizesi". | N3 head term "f1 vizesi" (also "amerika öğrenci vizesi"), j1 page keeps "j1 vizesi". Each opens with a 2-line disambiguation box linking to the other. Neither targets the bare "amerika vizesi" (tourist B visa is out of scope, section 7). |
| 6 | N2 `/ulkeler/ingiltere/vize/` vs visa text inside E7/E8/E5/E3/E23/E13. | One owner (N2). Line pages keep a short note and a link; check `sertifika/ingiltere` and `yl/ingiltere`, which already carry CAS/Student route text. |
| 7 | E7 `/dil-okullari/ingiltere/fiyatlar/` vs E8 `/dil-okullari/ingiltere/` vs E9 Londra vs generic `/dil-okullari/fiyatlar/` for "ingiltere dil okulu fiyatları" and "londra dil okulu fiyatları". | E7 owns "ingiltere dil okulu fiyatları". E9 may show a London weekly-price band but its title says "dil okulu" not "fiyatları". Same for N4, N11, N12. `/dil-okullari/fiyatlar/` stays country-neutral. |
| 8 | N6/N7 `yasam-maliyeti/` vs `/yuksek-lisans/maliyetler/` vs fiyatlar pages ("maliyet", "ne kadar"). | N6/N7 = living costs and total budget per country; E21 = generic master cost items; fiyatlar = language-school price lists. Different nouns in the title: "yaşam maliyeti" / "yüksek lisans maliyeti" / "dil okulu fiyatları". |
| 9 | N15/N16 "en iyi üniversiteler" vs E3/E4 and N17/N18 city pages. | List pages carry only ranking and selection guidance; E3/E4 carry no ranking list. City pages (N17, N18) keep to "{şehir}'de üniversite", no ranking list. |
| 10 | `abd` vs `amerika` inside titles: E6 title uses "ABD", E4 uses "Amerika". | Not a duplicate URL, but inconsistent. Decision for the editor: use "Amerika" in H1/URL and "ABD" in the title of E6/E12 only if the title still reads naturally; do the same on every US page so one form is not missing from the cluster. |
| 11 | **Cross-brand:** avrupagoc.com's blog (blog.avrupagoc.com) has "ingilterede-universite-okumak-detayli-basvuru-rehberi" and an UK English-learning post [D, `canli-url-envanteri.csv`]. The AG competitor sheet itself flags UK content on the AG blog as outside AG's target countries [D, `rakip-site-yapisi.csv`]. | CG pages are original text, never derived from them. This is not a same-site cannibalisation, but the sister site could hold a result for the same query. Leave the decision on those AG posts (redirect, keep, noindex) to the AG owner; do not point CG canonicals at them. |

## 7. Keywords deliberately left out

| Keyword or topic | Source | Reason |
|---|---|---|
| uni assist usa, uni assist a level requirements, a level requirements to study medicine in germany, abitur in den usa, dortmund üniversitesi amerika | AG data (rows with score 1-12) | Germany application process; belongs to the Almanya cluster. The "usa/a level" word is incidental. |
| almanya oturum izni ile ingiltere'ye / amerika'ya gidilir mi (and the italya variant, 4 rows, score 4/Düşük) | AG data | Residence-permit travel question, not education. |
| ielts requirements for masters in italy, study in italy without ielts, study mba in italy cost, italya ingilizce dil okulu | AG data | Italy cluster. |
| almanya ingilizce yüksek lisans / lisans / dil okulu, berlin/hamburg ingilizce dil okulu, almanca yds kursu | AG data | Germany cluster, the English word is the teaching language. |
| ingiltere/amerika çalışma vizesi, skilled worker, h-1b, iş bulmak, green card, diversity visa, oturum izni, vatandaşlık, aile birleşimi, şirket kurmak | not in data, my exclusion list | Job search, residence, company formation: Avrupa Göç scope per the 2026-11-04 decision. |
| ingiltere denklik (professional recognition) | n/a | Denklik is AG's. YÖK denkliği for a UK/US diploma is allowed and sits in `/rehber/yok-denkligi/`; no UK/US variant page. |
| ingiltere/amerika turist vizesi, B1/B2, ESTA, transit vizesi (ices has a transit page) | competitor URLs | Not education. Only the F-1 / Student route / visitor-study boundary is covered, inside N2 and N3. |
| teach in usa, au pair, j1 intern/trainee | IA plan Phase 2 | Work programs. `/teach-in-usa/` stays an IA open question and is not part of this cluster. |
| ielts mi toefl mi (as its own page) | academix has one | `/sinavlar/toefl/` already contains the comparison; a second page would cannibalise (E18). |
| ingilterede/amerikada tıp, hukuk, mühendislik, hemşirelik department pages | competitor depth (elt, ices) | Education but Phase 3 "~8 departments" in the IA plan; not lean. Revisit with GSC data. |
| boston/los angeles/manchester university pages, Oxford/Cambridge/Brighton/Bournemouth language-school city pages, london/oxford/boston/new york yaz okulu city pages | competitor depth | Deferred to the IA Phase 2 city list (18 dil okulu and 5 yaz okulu cities); only the four user-listed cities are proposed here. |
| spor bursu / NCAA, amerikada sporcu bursu | not in data | Needs a client capability check and a different audience; skip until confirmed. |
| yurtdışı eğitim fuarı, danışmanlık ücretleri, şikayet, ekşi brand queries | AG data | Brand or generic consultancy terms, owned by home, `/nasil-calisiyoruz/` and `/ofisler/*`. |

## 8. Counts

| | P0 | P1 | P2 | Total |
|---|---|---|---|---|
| New pages (N1-N21) | 5 | 8 | 8 | 21 |
| Existing pages to retarget (E1-E27) | 10 | 12 | 5 | 27 |

Lean build order: the 5 new P0 pages plus the 10 existing P0 retargets are the minimum to be in the race at launch (15 pages). P1 follows within a month. P2 waits for GSC.

## 9. Biggest risks

1. **No demand data for the cluster.** Zero UK/US seeds were ever run in the AG autocomplete harvest, so the table orders pages by competitor structure and the one SERP snapshot. Before building P1/P2, run a Google Keyword Planner or Trends pass for the ~25 head terms in column "Head term" and re-order. After launch GSC replaces everything.
2. **Policy-volatile facts.** The UK Graduate Route length, IHS fee, UCAS dates, US F-1 duration rule and SEVIS fee changed or are changing in 2026-2027 per the secondary pages I found [W]. Keep every figure in a data file with source URL and "son kontrol" date, and add a quarterly re-check task. A stale visa figure on a YMYL page is worse than no page.
3. **Price pages have no price data.** `priceMatrix` has only a README and CG's live pages carry zero currency amounts [D, report 04]. N4, N11, N12 and the retarget of E7/E9/E10 cannot beat atlas, academix or ef without real partner prices; shipping thin pages would hurt more than waiting.
4. **Strong incumbents.** academix has about 1,340 URLs that match UK/US patterns, atlas about 890, elt about 420 [D, regex counts, upper-ish bounds]. CG wins only on the openings the report found: no calculator, no WhatsApp on key pages, weak F-1/Student-route explainers, and two uncontested topics (community college guide, UK vs US comparison). Do not try to match them page for page.
5. **Client confirmation.** CG's `countryLines` rows for ingiltere/amerika stay `conditional` until the client signs off [D, report 04]. N2/N3 imply advice on visas: legal check on what CG may say or do (UK immigration advice is regulated) [U].
6. **Head-term inconsistency "abd" vs "amerika"** (section 6, risk 10). Cheap to fix now, expensive later.
7. **Thin or templated city pages** (N11, N12, N14, N17, N18). Publish each only with at least a few school or program facts that are specific to that city; otherwise keep the content as a section on the country page.

## 10. What I need from the client or the editor

1. Confirm CG serves Ingiltere and Amerika for: dil okulu, lisans, yüksek lisans, lise, yaz okulu, sertifika, MBA (the IA matrix has all as `conditional`).
2. Partner school lists and current weekly prices (USD/GBP) for the four cities; foundation partners; community-college partners.
3. Whether CG files visas or only advises, and who may be named as the responsible adviser on N2/N3.
4. A named reviewer for the facts on N1-N3, N10, N19, N21 (UCAS, gov.uk, ICE, Chevening, Fulbright) with a "son kontrol" date.
5. Student stories for UK/US (the `stories` collection) for E-pages and N-pages, with written consent.

## 11. Web checks I made (standard WebSearch, 3 queries, 2026-11-04)

These are **secondary pages, not the official sources**; every item must be re-read on the official site before publishing.

- UCAS 2027 entry: 15 Oct 2026 for Oxford, Cambridge and most medicine/dentistry/veterinary; main deadline 13 Jan 2027; applications open to send from 1 Sep 2026 [W; one result was a ucas.com events page].
- UK Graduate Route: reduced from 2 years to 18 months for applications from 1 Jan 2027 (Statement of Changes HC 1333, Oct 2025); PhD stays 3 years; IHS GBP 1,035 per year; Graduate visa fee GBP 937 [W, third-party pages].
- US: DHS final rule ending Duration of Status for F and J, published 17 Jul 2026, effective 15 Sep 2026, admission for the I-20 period up to 4 years; SEVIS I-901 fee USD 350 [W, several university international-office pages].
- Not checked: Chevening and Fulbright current calls, UKVI maintenance-funds amounts, SAT/ACT policies per school, the Turkish-specific rules for lise/F-1, Universitaly/IMAT (other cluster).

## 12. Files used

- Avrupa Göç: `/Users/sucreistaken/Desktop/Projects/avrupa/17-seo/veri/keyword-tum-gruplar.json`, `keyword-evreni.csv`, `keyword-summary.json`, `raw-autocomplete/manifest.jsonl`, `serp-gozlem-2026-10-18.csv`, `rakip-site-yapisi.csv`, `301-harita-taslak.csv`, `canli-url-envanteri.csv`.
- CG: `_bmad-output/planning-artifacts/research/tr-competitors-report.md`, `research/tr-competitor-sitemap-urls.json`, `site-ia-seo-plan.md`, `astro-build/04-cg-routes-content.md`, `astro-build/10-build-plan.md`, and the 27 UK/US-related files under `src/content/pages/`.
- Trends files (`trends-*.json`) contain no UK/US term (0 matches) [D].







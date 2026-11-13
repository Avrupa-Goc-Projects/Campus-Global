# 04 - Campus Global routes and content availability (Astro build)

Author: research subagent, 2026-11-03. Stage: READ-ONLY research. No existing project file was modified; this file is the only file written into the project tree.
Language rules: English, no em-dash. Turkish only inside quoted copy and URL slugs.

Legend for evidence tags: **[D]** verified today by command or file read in this run, **[P]** taken from `site-ia-seo-plan.md` and not re-verified, **[I]** my inference, **[U]** unverified.

## 0. Sources read and what I fetched

Read fully: `_bmad-output/planning-artifacts/site-ia-seo-plan.md` (437 lines, 301 map at lines 195-362), `research/intl-blueprint-report.md`, `research/tr-competitors-report.md`, `ux-designs/.../imports/routes-brief.md`, `imports/live-homepage-text.md`, the 19 built C pages under `ux-designs/ux-campusglobal-2026-11-02/mockups/site/c-hikaye/` (home + 17 inner + 404). Skimmed: AG references (`~/Desktop/Projects/Avrupa-Goc-Danismanlik/docs/ASTRO-YENIDEN-YAZIM.md`, `~/Desktop/Projects/avrupa/16-site-tasarim/yayin/redirects.py`, `redirects.json`, `17-seo/plan/02-sayfa-haritasi-ve-url-kaydi.csv` header).
`research/tr-competitor-sitemap-urls.json` (1.0 MB, competitor URLs) is not needed for routes beyond what the plan already extracted from it.

There is **no separate csv/json inventory of the 162 live pages and no standalone 301 file** in `_bmad-output`; the only 301 data is the code block in the plan (lines 195-362). I parsed it with a script: 162 rows = 40 `ayni` + 51 `tasi` + 38 `birlestir` + 33 `kosullu` [D]. I then re-crawled the live site to re-derive the inventory (below).

Live fetches made on 2026-11-03 with curl/python (polite crawl, 0.4 s delay, UA "research crawl"), all against `https://campusglobal.com.tr`:
- `GET /robots.txt`, `/sitemap.xml`, `/sitemap-index.xml`: all **404** [D].
- Root-follow crawl of internal links: **162 pages, all HTTP 200**, and the path set is **identical** to the 162 `from` paths in the plan's 301 block (set difference empty both ways) [D]. Raw HTML of each page was saved in the session scratchpad only.
- `HEAD /`: 200, `platform: hostinger`, `server: hcdn`. `http://` -> 301. `https://www.` -> **200** (duplicate host, no redirect) [D].
- Slashless `/dil-okullari/malta` -> 301 to slashed. 161 of 162 crawled paths were slashless internal links (only `/` has a slash) [D].
- The 8 section roots (`/dil-okullari/`, `/universite/`, `/yuksek-lisans/`, `/lise/`, `/yaz-okulu/`, `/sertifika/`, `/work-study/`, `/work-travel/`) return **403**; `/dil-okullari/hub/` returns 200. `/ofisler/`, `/hakkimizda/`, `/kvkk/` return 404 [D].
- Page-level measurements over the 162 saved pages: canonical present on 157/162; `FAQPage` JSON-LD on 156; `Article` on 155; exactly 1 `<form>` tag on the whole site; `dateModified` is 2026-05-01 on 123 pages (bulk generated, so useless as a freshness signal); 24 distinct `<img src>` values, of which 3 Unsplash URLs appear on 155 pages and 4 hub pages use `picsum.photos` placeholders [D]. These match the plan's section 7 numbers.
- **Zero currency amounts on any of the 162 live pages** (regex for `€ £ $` and `TL/EUR/GBP/USD/CAD/AUD` next to digits: 0 hits) [D]. Live copy is generic guidance; there is no price, no rating, no student count, no WhatsApp link except one on `/universite/hangi-universite/`.
- FAQ source: 697 Question/Answer pairs (664 unique questions) in the live FAQPage JSON-LD; 108 pages have 5, 35 have 3, 13 have 4, 6 have none. On `/dil-okullari/malta/` the 3 questions are also visible in the HTML (spot check of one page only) [D].

## 1. DECISION NEEDED: mock routes vs plan routes (conflict)

Facts:
- The C mock (and A/B/D) were built under `routes-brief.md` (2026-11-02): "routes identical to the live site", so C uses `dil-okullari/hub/`, `universite/hub/`, `lise/overview/`, `work-study/*`, `work-travel/*`, `yuksek-lisans/abd/`, `lise/abd/`, `yaz-okulu/guvenlik/` etc. [D, files exist].
- The plan (section 2 slug rules 2-4, section 6) abolishes `hub`/`overview`/`-uni`/`-ozet` suffixes and `abd`, and renames `work-travel` -> `work-and-travel`, `work-study` -> `work-and-study` [P].
- The latest stated direction (user memory note, 2026-11-03) is "CG's routes (per `site-ia-seo-plan.md`)" for the Astro build [D, memory file], which favours Option B. The user also said the mocks use live routes; both statements are true for their moment (mock phase vs build phase). I could not ask, so this is flagged for confirmation.

How the 17 built C pages relate to the plan (only 5 of 17 keep their path):

| Mock path under `/c-hikaye/` | Plan path (Option B) | 301 kind | Same? |
|---|---|---|---|
| `dil-okullari/hub/` | `/dil-okullari/` | tasi | no |
| `dil-okullari/malta/` | `/dil-okullari/malta/` | ayni | yes |
| `universite/hub/` | `/universite/` | tasi | no |
| `universite/almanya/` | `/universite/almanya/` | ayni | yes |
| `yuksek-lisans/hub/` | `/yuksek-lisans/` | tasi | no |
| `yuksek-lisans/abd/` | `/yuksek-lisans/amerika/` | tasi | no |
| `lise/overview/` | `/lise/` | tasi | no |
| `lise/abd/` | `/lise/amerika/` | tasi | no |
| `yaz-okulu/ingiltere/` | `/yaz-okulu/ingiltere/` | ayni | yes |
| `yaz-okulu/guvenlik/` | `/yaz-okulu/veli-rehberi/` | tasi | no (content type changes: a topic page becomes the parent guide page) |
| `sertifika/hub/` | `/sertifika/` | tasi | no |
| `sertifika/kanada/` | `/sertifika/kanada/` | ayni | yes |
| `work-study/overview/` | `/work-and-study/` | tasi | no |
| `work-study/malta/` | `/work-and-study/malta/` | tasi | no |
| `work-travel/overview/` | `/work-and-travel/` | tasi | no |
| `work-travel/sartlar/` | `/work-and-travel/sartlar/` | tasi | no |
| `iletisim/` | `/iletisim/` | ayni | yes |

All internal links inside the C mock point at live routes (74 distinct inner targets plus the home, every inner one present in the plan's 301 map, 0 unmapped): 37 `ayni`, 22 `tasi`, 13 `kosullu`, 2 `birlestir`; **29 of them change path under Option B** (list in appendix B). The mock nav sends "IELTS" to `dil-okullari/ielts-kurs/` (60 links) which becomes `/sinavlar/ielts/`, and sends "Yaz okulu" to `yaz-okulu/ingiltere/` because live has no yaz-okulu root; the plan creates `/yaz-okulu/` [D].

**Option A - live-identical routes (what the mocks show).** Keep all 162 URLs, build exactly the mock paths.
- Pros: no redirect work except host/slash normalisation; mock pages port 1:1; zero URL risk.
- Cons: keeps `hub`/`overview`/`abd`/`-uni`/`-ozet` slugs; keeps 38 thin or overlapping pages as separate URLs (the plan's `birlestir` set); still has to add real pages at the 8 section roots (403 today), so `/dil-okullari/` AND `/dil-okullari/hub/` would both be needed (duplicate content or a redirect anyway); contradicts the plan's slug rules and AG's "clean URL" practice; competitors target "work and travel" and the slug would stay `work-travel` [I].
- Today's SEO stake in the old URLs is small: campusglobal.com.tr ranks in the top 10 for none of the 12 researched queries, no robots/sitemap, ~150 indexed pages [P from research report]. GSC data for the live site was not available to me [U].

**Option B - plan routes (123 Phase 1 pages + 301 map).** Build the plan's URL scheme, remap the 12 renamed mock pages, redirect every live URL in one hop.
- Pros: matches the latest direction and the SEO plan; one clean scheme for all 8 lines; every folder is a real page; consolidated thin pages; AG-style single-source 301 JSON with a "target must exist in dist" gate (`redirects.py` precedent) [D, read docstring].
- Cons: real 301s need host/CDN support (static Astro `redirects` only emits meta refresh, per plan section 7 [P]); the 12 mock pages and their 29 changing hrefs need a mechanical remap; any error in the 162-row map loses whatever little equity exists.

**Recommendation: Option B, implemented so the mock stays usable.** Route table in section 2 is Option B. Keep a `legacyPath` field on every page so the same data can produce Option A paths if the user overrules (the route table below has the live source for each row). Ask the user for a one-line confirmation before Wave 1 starts; the cost of asking is low and the choice affects every file name.

## 2. Phase 1 route table (Option B, 123 pages)

Counts verified by script [D]: 123 = 91 migrated (non-conditional targets of the 301 map) + 32 new; plus 32 conditional targets (33 `kosullu` rows, because `/universite/cekya/` is reached by both `cekya-uni` and `prag-baslangic`; the plan text says 32, the table has 33 rows, both are right).
Group sizes match plan section 4: core 8, offices 7, pillars 6, dil okulu 25, universite 12, yuksek lisans 10, lise+yaz 13, sertifika+W&S+W&T 20, sinavlar 7, araclar 3, rehber 12 = 123 [D].

### 2.1 Legends

**Pri** (plan section 4 "Oncelik"): P0 / P1 / P2 as the plan lists them. `P0*` = not listed in the plan, I propose P0 because a launch or the P0 clusters cannot work without it [I]. Pages the plan does not mention at all default to `P2` in this table [I]; I would lift `/hakkimizda/`, `/sinavlar/ielts/` and the 5 `/ulkeler/*` pillars to P1 once client data exists, but that is my call, not the plan's.

**Status**: `M` = designed in C mock AND a live page exists to migrate; `L` = live page exists, migrate (light edit); `L+` = several live pages merge into it (or it is reached only by merges); `N` = new page, no live source, needs client content. The only status that implies a finished design is `M` (18 pages: home + 17 inner).

**Live source column**: `=` same URL, `>` moved here, `+` merged into here, followed by whole-HTML word count including about 150-200 words of shared header/footer boilerplate (`/iletisim/` is 204 words in total, so that is the floor) [D]. Pages with 450-600 words (e.g. `/yuksek-lisans/polonya/` 453, `/dil-okullari/avusturya/` 469) have little unique copy.

**Templates and schema** (plan section 3 [P]; Organization is declared once in the layout with a single `@id`, never per page):

| Code | Template | Schema.org types |
|---|---|---|
| T01 | Home | Organization, WebSite |
| T02 | Line hub / index (also `/sinavlar/`, `/rehber/`, `/dil-okullari/kurslar/`) | BreadcrumbList, ItemList, FAQPage, Service (`/rehber/` and `/sinavlar/` without Service [I]) |
| T03 / T03H | Destination pillar / `/ulkeler/` index | BreadcrumbList, ItemList, FAQPage |
| T04 | Product x country (dil okulu, yaz okulu, lise, sertifika, W&S country pages) | BreadcrumbList, ItemList, FAQPage |
| T05 | Product x country x city | BreadcrumbList, ItemList (EducationalOrganization); Course + Offer only with a real price |
| T06 | Price page | BreadcrumbList, FAQPage; AggregateOffer only with a real customer price + `priceValidUntil` |
| T07 | Level / topic spoke (universite and yuksek lisans country pages, W&T spokes, kurslar) | BreadcrumbList, FAQPage |
| T08 | Exam | BreadcrumbList, FAQPage; Course only if CG sells its own priced course |
| T09 | Guide | BlogPosting (author: Person), BreadcrumbList |
| T10 / T10H | Tool / `/araclar/` index | BreadcrumbList, WebApplication (index: ItemList [I]) |
| T11 / T11H | Office / `/ofisler/` index | LocalBusiness (address, geo, openingHoursSpecification, parentOrganization) only when address is verified; index: BreadcrumbList, ItemList |
| T12 | Trust (`/nasil-calisiyoruz/`, `/hakkimizda/`) | Organization, FAQPage |
| T13 | Utility | WebPage; `/iletisim/` ContactPage; `/tesekkurler/` noindex |

Rules to enforce in the build [P]: no AggregateRating anywhere; FAQPage only on a visible FAQ; no JSON-LD claim without the matching visible content.

### 2.2 The 123 pages

| # | Path | Tpl | Pri | Status | Live source(s) (301 relation, words) | C mock file under `/c-hikaye/` |
|---|---|---|---|---|---|---|
| 1 | `/` | T01 | P0 | M | `/` = 2050w | `/c-hikaye/index.html` |
| 2 | `/ucretsiz-danismanlik/` | T13 | P0* | N | - | - |
| 3 | `/tesekkurler/` | T13 | P0* | N | - | - |
| 4 | `/iletisim/` | T13 | P0* | M | `/iletisim/` = 204w | `/c-hikaye/iletisim/` |
| 5 | `/kvkk/` | T13 | P0* | N | - | - |
| 6 | `/cerez-politikasi/` | T13 | P0* | N | - | - |
| 7 | `/nasil-calisiyoruz/` | T12 | P0* | N | - | - |
| 8 | `/hakkimizda/` | T12 | P2 | N | - | - |
| 9 | `/ofisler/` | T11H | P0 | N | - | - |
| 10 | `/ofisler/istanbul/` | T11 | P0 | N | - | - |
| 11 | `/ofisler/ankara/` | T11 | P0 | N | - | - |
| 12 | `/ofisler/izmir/` | T11 | P0 | N | - | - |
| 13 | `/ofisler/bursa/` | T11 | P0 | N | - | - |
| 14 | `/ofisler/antalya/` | T11 | P0 | N | - | - |
| 15 | `/ofisler/adana/` | T11 | P0 | N | - | - |
| 16 | `/ulkeler/` | T03H | P2 | N | - | - |
| 17 | `/ulkeler/ingiltere/` | T03 | P2 | N | - | - |
| 18 | `/ulkeler/amerika/` | T03 | P2 | N | - | - |
| 19 | `/ulkeler/kanada/` | T03 | P2 | N | - | - |
| 20 | `/ulkeler/irlanda/` | T03 | P2 | N | - | - |
| 21 | `/ulkeler/almanya/` | T03 | P2 | N | - | - |
| 22 | `/dil-okullari/` | T02 | P2 | M | `/dil-okullari/hub/` > 1202w | `/c-hikaye/dil-okullari/hub/` |
| 23 | `/dil-okullari/almanya/` | T04 | P2 | L | `/dil-okullari/almanya/` = 1021w | - |
| 24 | `/dil-okullari/amerika/` | T04 | P2 | L | `/dil-okullari/amerika/` = 580w | - |
| 25 | `/dil-okullari/avustralya/` | T04 | P2 | L | `/dil-okullari/avustralya/` = 531w | - |
| 26 | `/dil-okullari/dubai/` | T04 | P2 | L | `/dil-okullari/dubai/` = 494w | - |
| 27 | `/dil-okullari/fransa/` | T04 | P2 | L | `/dil-okullari/fransa/` = 1107w | - |
| 28 | `/dil-okullari/guney-afrika/` | T04 | P2 | L | `/dil-okullari/guney-afrika/` = 515w | - |
| 29 | `/dil-okullari/ingiltere/` | T04 | P2 | L+ | `/dil-okullari/ingiltere-sehir/` +<br>`/dil-okullari/ingiltere/` = 1212w<br>`/dil-okullari/iskocya/` + | - |
| 30 | `/dil-okullari/irlanda/` | T04 | P2 | L | `/dil-okullari/irlanda/` = 602w | - |
| 31 | `/dil-okullari/ispanya/` | T04 | P2 | L | `/dil-okullari/ispanya/` = 1111w | - |
| 32 | `/dil-okullari/italya/` | T04 | P2 | L | `/dil-okullari/italya/` = 1104w | - |
| 33 | `/dil-okullari/kanada/` | T04 | P1 | L | `/dil-okullari/kanada/` = 566w | - |
| 34 | `/dil-okullari/malta/` | T04 | P0 | M | `/dil-okullari/malta/` = 777w | `/c-hikaye/dil-okullari/malta/` |
| 35 | `/dil-okullari/fiyatlar/` | T06 | P0 | N | - | - |
| 36 | `/dil-okullari/ingiltere/fiyatlar/` | T06 | P0 | N | - | - |
| 37 | `/dil-okullari/malta/fiyatlar/` | T06 | P0 | N | - | - |
| 38 | `/dil-okullari/irlanda/fiyatlar/` | T06 | P0 | N | - | - |
| 39 | `/dil-okullari/kanada/fiyatlar/` | T06 | P0 | N | - | - |
| 40 | `/dil-okullari/ingiltere/londra/` | T05 | P2 | N | - | - |
| 41 | `/dil-okullari/irlanda/dublin/` | T05 | P2 | N | - | - |
| 42 | `/dil-okullari/kanada/toronto/` | T05 | P2 | N | - | - |
| 43 | `/dil-okullari/kurslar/` | T02 | P2 | N | - | - |
| 44 | `/dil-okullari/kurslar/genel-ingilizce/` | T07 | P2 | L+ | `/dil-okullari/genel-ingilizce/` > 1211w<br>`/dil-okullari/yogun-genel/` + | - |
| 45 | `/dil-okullari/kurslar/is-ingilizcesi/` | T07 | P2 | L | `/dil-okullari/is-ingilizcesi/` > 538w | - |
| 46 | `/dil-okullari/kurslar/birebir/` | T07 | P2 | L | `/dil-okullari/bire-bir/` > 1046w | - |
| 47 | `/universite/` | T02 | P1 | M | `/universite/hub/` > 1104w | `/c-hikaye/universite/hub/` |
| 48 | `/universite/almanya/` | T07 | P0 | M | `/universite/almanya/` = 1257w | `/c-hikaye/universite/almanya/` |
| 49 | `/universite/amerika/` | T07 | P2 | L | `/universite/amerika/` = 1177w | - |
| 50 | `/universite/hollanda/` | T07 | P2 | L+ | `/universite/hollanda-uni-turleri/` +<br>`/universite/hollanda/` = 1056w | - |
| 51 | `/universite/ingiltere/` | T07 | P2 | L | `/universite/ingiltere/` = 1173w | - |
| 52 | `/universite/italya/` | T07 | P2 | L+ | `/universite/italya-sinavlar-genel/` +<br>`/universite/italya/` = 1156w | - |
| 53 | `/universite/macaristan/` | T07 | P2 | L+ | `/universite/macaristan-ingilizce-hazirlik/` +<br>`/universite/macaristan/` = 1012w | - |
| 54 | `/universite/polonya/` | T07 | P2 | L+ | `/universite/polonya-konaklama/` +<br>`/universite/polonya/` = 1062w | - |
| 55 | `/universite/almanya/studienkolleg/` | T07 | P0 | L | `/universite/tr-lise-alman-uni/` > 882w | - |
| 56 | `/universite/almanya/nc-puani/` | T07 | P0 | L | `/universite/almanya-nc-puan/` > 839w | - |
| 57 | `/universite/italya/dsu-bursu/` | T07 | P2 | L | `/universite/italya-dsu-ozet/` > 1240w | - |
| 58 | `/universite/ingiltere/foundation/` | T07 | P2 | L | `/universite/foundation-ingiltere/` > 883w | - |
| 59 | `/yuksek-lisans/` | T02 | P1 | M | `/yuksek-lisans/danismanlik-avantaji/` +<br>`/yuksek-lisans/destek-ne-iceriyor/` +<br>`/yuksek-lisans/hub/` > 1098w<br>`/yuksek-lisans/msc/` + | `/c-hikaye/yuksek-lisans/hub/` |
| 60 | `/yuksek-lisans/amerika/` | T07 | P2 | M | `/yuksek-lisans/abd/` > 1000w | `/c-hikaye/yuksek-lisans/abd/` |
| 61 | `/yuksek-lisans/avustralya/` | T07 | P2 | L | `/yuksek-lisans/avustralya/` = 909w | - |
| 62 | `/yuksek-lisans/hollanda/` | T07 | P2 | L | `/yuksek-lisans/hollanda/` = 791w | - |
| 63 | `/yuksek-lisans/ingiltere/` | T07 | P2 | L | `/yuksek-lisans/ingiltere/` = 834w | - |
| 64 | `/yuksek-lisans/irlanda/` | T07 | P2 | L | `/yuksek-lisans/irlanda/` = 818w | - |
| 65 | `/yuksek-lisans/kanada/` | T07 | P2 | L | `/yuksek-lisans/kanada/` = 486w | - |
| 66 | `/yuksek-lisans/amerika/basvuru/` | T07 | P2 | L | `/yuksek-lisans/abd-basvuru-adimlari/` > 970w | - |
| 67 | `/yuksek-lisans/maliyetler/` | T07 | P2 | L | `/yuksek-lisans/butce-kalemleri/` > 922w | - |
| 68 | `/yuksek-lisans/dil-hazirlik/` | T07 | P2 | L+ | `/yuksek-lisans/dil-hazirlik/` = 880w<br>`/yuksek-lisans/hazirlik-okulu-almanya/` + | - |
| 69 | `/lise/` | T02 | P1 | M | `/lise/overview/` > 1391w | `/c-hikaye/lise/overview/` |
| 70 | `/lise/amerika/` | T04 | P2 | M | `/lise/abd/` > 1230w | `/c-hikaye/lise/abd/` |
| 71 | `/lise/ingiltere/` | T04 | P2 | L | `/lise/ingiltere/` = 1258w | - |
| 72 | `/lise/isvicre/` | T04 | P2 | L | `/lise/isvicre/` = 1140w | - |
| 73 | `/lise/kanada/` | T04 | P2 | L | `/lise/kanada/` = 1182w | - |
| 74 | `/lise/yatili-okullar/` | T07 | P2 | L | `/lise/yatili/` > 1202w | - |
| 75 | `/yaz-okulu/` | T02 | P1 | L+ | `/yaz-okulu/dil-genel/` > 783w<br>`/yaz-okulu/etkinlikler/` +<br>`/yaz-okulu/kampus/` +<br>`/yaz-okulu/sinav/` + | - |
| 76 | `/yaz-okulu/amerika/` | T04 | P2 | L | `/yaz-okulu/abd/` > 797w | - |
| 77 | `/yaz-okulu/ingiltere/` | T04 | P2 | M | `/yaz-okulu/ingiltere/` = 741w | `/c-hikaye/yaz-okulu/ingiltere/` |
| 78 | `/yaz-okulu/irlanda/` | T04 | P2 | L | `/yaz-okulu/irlanda/` = 649w | - |
| 79 | `/yaz-okulu/kanada/` | T04 | P2 | L | `/yaz-okulu/kanada/` = 695w | - |
| 80 | `/yaz-okulu/malta/` | T04 | P2 | L | `/yaz-okulu/malta/` = 709w | - |
| 81 | `/yaz-okulu/veli-rehberi/` | T07 | P1 | M | `/yaz-okulu/grup-akisi/` +<br>`/yaz-okulu/guvenlik/` > 692w<br>`/yaz-okulu/kalite-standarti/` +<br>`/yaz-okulu/konaklama/` +<br>`/yaz-okulu/transfer/` + | `/c-hikaye/yaz-okulu/guvenlik/` |
| 82 | `/sertifika/` | T02 | P2 | M | `/sertifika/dil-meslek/` +<br>`/sertifika/hub/` > 854w<br>`/sertifika/katilim-profili/` +<br>`/sertifika/kisa-program/` +<br>`/sertifika/nedir/` + | `/c-hikaye/sertifika/hub/` |
| 83 | `/sertifika/amerika/` | T04 | P2 | L | `/sertifika/amerika/` = 1086w | - |
| 84 | `/sertifika/avustralya/` | T04 | P2 | L | `/sertifika/avustralya/` = 994w | - |
| 85 | `/sertifika/ingiltere/` | T04 | P2 | L | `/sertifika/ingiltere/` = 1002w | - |
| 86 | `/sertifika/irlanda/` | T04 | P2 | L | `/sertifika/irlanda/` = 963w | - |
| 87 | `/sertifika/italya/` | T04 | P2 | L | `/sertifika/italya/` = 1003w | - |
| 88 | `/sertifika/kanada/` | T04 | P2 | M | `/sertifika/kanada/` = 1051w | `/c-hikaye/sertifika/kanada/` |
| 89 | `/work-and-study/` | T02 | P2 | M | `/work-study/avustralya-irlanda-karsilastirma/` +<br>`/work-study/kurum/` +<br>`/work-study/mesleki/` +<br>`/work-study/overview/` > 1052w | `/c-hikaye/work-study/overview/` |
| 90 | `/work-and-study/avustralya/` | T04 | P2 | L+ | `/work-study/avustralya/` > 894w<br>`/work-study/neden-avustralya-panel/` + | - |
| 91 | `/work-and-study/dubai/` | T04 | P2 | L | `/work-study/dubai/` > 795w | - |
| 92 | `/work-and-study/irlanda/` | T04 | P2 | L | `/work-study/irlanda/` > 880w | - |
| 93 | `/work-and-study/kanada/` | T04 | P2 | L | `/work-study/kanada/` > 873w | - |
| 94 | `/work-and-study/malta/` | T04 | P2 | M | `/work-study/malta/` > 830w | `/c-hikaye/work-study/malta/` |
| 95 | `/work-and-study/sartlar/` | T07 | P2 | L | `/work-study/basvuru-sartlari/` > 830w | - |
| 96 | `/work-and-travel/` | T02 | P0 | M | `/work-travel/abd/` +<br>`/work-travel/guney/` +<br>`/work-travel/overview/` > 1070w | `/c-hikaye/work-travel/overview/` |
| 97 | `/work-and-travel/sartlar/` | T07 | P0 | M | `/work-travel/sartlar/` > 966w<br>`/work-travel/sss-ingilizce/` + | `/c-hikaye/work-travel/sartlar/` |
| 98 | `/work-and-travel/fiyatlar/` | T06 | P0 | L | `/work-travel/butce-genel/` > 902w | - |
| 99 | `/work-and-travel/j1-vizesi/` | T07 | P0 | L+ | `/work-travel/j1-vize/` > 889w<br>`/work-travel/pasaport-sevis/` + | - |
| 100 | `/work-and-travel/basvuru-takvimi/` | T07 | P0 | L+ | `/work-travel/erken-basvuru/` +<br>`/work-travel/takvim/` > 941w | - |
| 101 | `/work-and-travel/is-alanlari/` | T07 | P0 | L+ | `/work-travel/is-alanlari/` > 861w<br>`/work-travel/sss-gelir/` +<br>`/work-travel/sss-ikinci-is/` +<br>`/work-travel/sss-self-placement/` + | - |
| 102 | `/sinavlar/` | T02 | P2 | N | - | - |
| 103 | `/sinavlar/ielts/` | T08 | P2 | L | `/dil-okullari/ielts-kurs/` > 1195w | - |
| 104 | `/sinavlar/toefl/` | T08 | P2 | L | `/dil-okullari/toefl-kurs/` > 1255w | - |
| 105 | `/sinavlar/sat/` | T08 | P2 | L+ | `/universite/act-ozet/` +<br>`/universite/sat-ozet/` > 1274w | - |
| 106 | `/sinavlar/gre/` | T08 | P2 | L | `/yuksek-lisans/gre-rehber/` > 852w | - |
| 107 | `/sinavlar/gmat/` | T08 | P2 | L | `/yuksek-lisans/gmat-rehber/` > 880w | - |
| 108 | `/sinavlar/testdaf-dsh/` | T08 | P2 | L | `/dil-okullari/dsh-testdaf/` > 528w | - |
| 109 | `/araclar/` | T10H | P2 | N | - | - |
| 110 | `/araclar/dil-okulu-fiyat-hesaplama/` | T10 | P0 | N | - | - |
| 111 | `/araclar/uygunluk-kontrolu/` | T10 | P0* | L | `/universite/hangi-universite/` > 210w | - |
| 112 | `/rehber/` | T02 | P2 | N | - | - |
| 113 | `/rehber/dil-okulu-konaklama/` | T09 | P2 | L | `/dil-okullari/konaklama-rehberi/` > 961w | - |
| 114 | `/rehber/dil-okulu-secimi/` | T09 | P2 | L | `/dil-okullari/okul-secimi/` > 997w | - |
| 115 | `/rehber/dil-okulu-suresi/` | T09 | P2 | L | `/dil-okullari/sure-planlama/` > 514w | - |
| 116 | `/rehber/yok-denkligi/` | T09 | P2 | L | `/universite/yok-denklik/` > 867w | - |
| 117 | `/rehber/yurtdisi-universite-basvurusu/` | T09 | P2 | L | `/universite/basvuru/` > 969w | - |
| 118 | `/rehber/universite-basvuru-belgeleri/` | T09 | P2 | L | `/universite/belgeler/` > 978w | - |
| 119 | `/rehber/yurtdisi-universite-burslari/` | T09 | P2 | L | `/universite/burs/` > 1108w | - |
| 120 | `/rehber/ib-a-level-ap-karsilastirma/` | T09 | P2 | L+ | `/universite/ap-ozet/` +<br>`/lise/ap/` +<br>`/lise/ib-a-level/` > 1207w | - |
| 121 | `/rehber/yuksek-lisans-kabul-sartlari/` | T09 | P2 | L | `/yuksek-lisans/kabul-genel/` > 827w | - |
| 122 | `/rehber/mezuniyet-sonrasi-calisma-izni/` | T09 | P2 | L+ | `/yuksek-lisans/post-study-calisma/` > 502w<br>`/work-study/post-study/` + | - |
| 123 | `/rehber/yurtdisi-lise-secimi/` | T09 | P2 | L | `/lise/kurum-secimi/` > 1258w | - |

Status totals [D]: M 18, L 58, L+ 15, N 32. Priority totals: P0 24, P0* 7, P1 6, P2 86 (mostly defaulted).

### 2.3 What each group still needs from the client (so "live page exists" is not read as "page is ready")

Live pages carry no prices, no partner schools, no ratings (section 0), so every price, school, deadline or fee on these pages is a client dependency even where status is `L` or `M`. Mock pages show `[veri: ...]` chips exactly at those places (2-6 page-specific chips per inner page, 16 on home) [D].

| Group | Needs from client (plan section 4 and 10 [P]; chip names from C mock [D]) |
|---|---|
| Core, trust (8) | Google rating + review count, student count, 3+ consented stories, team, fee policy, contract/cancel/refund terms, post-arrival support, lawyer-approved KVKK and cookie text, ICEF profile link, WhatsApp lines |
| Offices (7) | Per office: address, phone, hours, geo/map, photo, consultant, Google Business Profile link. Only Ankara address is known [D] |
| Pillars (6) | Which lines CG really serves per country (confirmation) |
| Dil okullari (25) | Price matrix (school x city x week x accommodation, extra fees, FX policy, validity), partner schools, photos; chips seen: haftalik ucret/konaklama araligi, kayit ve materyal ucreti, ucus araligi |
| Universite (12) | Pathway/partner list, advisor sign-off on eligibility rules; chips: blokaj tutari, harc araligi, aylik kira/yasam gideri |
| Yuksek lisans (10) | Package scope, real budget lines; chips: yillik tuition, aylik gider |
| Lise, yaz okulu (13) | 2027 programmes, ages, supervision ratio, transfer, insurance, price; chips: kapsam, limitler, okul acil hatti, yas ust siniri |
| Sertifika, W&S, W&T (20) | Country confirmation; W&T sponsor, fee, 2027 calendar; chips: program ucreti, aylik tutar, ornek gelir araligi |
| Sinavlar (7) | Does CG teach or run mock exams in Turkey, price; official exam links (not verified) |
| Araclar (3) | The price matrix and eligibility rules; the only live "tool" is the 210-word `/universite/hangi-universite/` (1 form, 1 WhatsApp link) [D] |
| Rehber (12) | 2-3 signed consultants (name, title, photo, bio) for BlogPosting `author` |

### 2.4 Conditional pages (32) - build only after the client confirms service in that country

The plan rule: confirmed -> page stays (slug fixed), otherwise 301 to the hub [P]. Live word counts shown to judge reuse (all are one live page each except `/universite/cekya/`).

| New path (if confirmed) | Live source(s) |
|---|---|
| `/dil-okullari/avusturya/` | `/dil-okullari/avusturya/` 469w |
| `/dil-okullari/belcika/` | `/dil-okullari/belcika/` 1128w |
| `/dil-okullari/cekya/` | `/dil-okullari/cekya/` 1116w |
| `/dil-okullari/guney-kore/` | `/dil-okullari/guney-kore/` 1128w |
| `/dil-okullari/hollanda/` | `/dil-okullari/hollanda/` 507w |
| `/dil-okullari/isvicre/` | `/dil-okullari/isvicre/` 1117w |
| `/dil-okullari/macaristan/` | `/dil-okullari/macaristan/` 480w |
| `/dil-okullari/polonya/` | `/dil-okullari/polonya/` 500w |
| `/dil-okullari/yeni-zelanda/` | `/dil-okullari/yeni-zelanda/` 545w |
| `/universite/avustralya/` | `/universite/avustralya-uni/` 1061w |
| `/universite/cekya/` | `/universite/cekya-uni/` 1028w<br>`/universite/prag-baslangic/` 926w |
| `/universite/fransa/` | `/universite/fransa-uni/` 1079w |
| `/universite/guney-kore/` | `/universite/guney-kore-uni/` 1025w |
| `/universite/irlanda/` | `/universite/irlanda-uni/` 1042w |
| `/universite/ispanya/` | `/universite/ispanya-uni/` 1049w |
| `/universite/kanada/` | `/universite/kanada-uni/` 1086w |
| `/universite/letonya/` | `/universite/letonya-uni/` 1025w |
| `/universite/litvanya/` | `/universite/litvanya-uni/` 993w |
| `/universite/rusya/` | `/universite/rusya-uni/` 1101w |
| `/universite/ukrayna/` | `/universite/ukrayna-uni/` 1112w |
| `/yuksek-lisans/almanya/` | `/yuksek-lisans/almanya/` 930w |
| `/yuksek-lisans/cekya/` | `/yuksek-lisans/cekya/` 822w |
| `/yuksek-lisans/fransa/` | `/yuksek-lisans/fransa/` 895w |
| `/yuksek-lisans/guney-kore/` | `/yuksek-lisans/guney-kore/` 853w |
| `/yuksek-lisans/ispanya/` | `/yuksek-lisans/ispanya/` 787w |
| `/yuksek-lisans/italya/` | `/yuksek-lisans/italya/` 821w |
| `/yuksek-lisans/letonya/` | `/yuksek-lisans/letonya/` 786w |
| `/yuksek-lisans/litvanya/` | `/yuksek-lisans/litvanya/` 766w |
| `/yuksek-lisans/macaristan/` | `/yuksek-lisans/macaristan/` 822w |
| `/yuksek-lisans/polonya/` | `/yuksek-lisans/polonya/` 453w |
| `/yuksek-lisans/rusya/` | `/yuksek-lisans/rusya/` 475w |
| `/yuksek-lisans/ukrayna/` | `/yuksek-lisans/ukrayna/` 461w |

Notes [D]/[I]: 9 dil okulu + 11 universite + 12 yuksek lisans = 32. The C mock links to 13 of these old URLs from country tiles (`universite/kanada-uni/`, `universite/cekya-uni/`, `yuksek-lisans/polonya/` etc.); in the build those tiles must be generated from the `countryLines.status` flag (section 4), otherwise unconfirmed tiles become dead links or redirect loops back to hubs. The live homepage also lists "Teach in USA" as a card pointing to `/work-travel/overview` with no page behind it [P]; plan puts `/teach-in-usa/` in Phase 2 pending confirmation.

### 2.5 Phase 2 and 3 (not in this build, counts from the plan [P], not itemised there beyond what is named)

- Phase 2 (~71): 18 dil okulu city pages (oxford, brighton, st-julians, vancouver ...), 5 price pages, 7 further country pillars + `vize/` and `yasam-maliyeti/` (17 total; **the plan does not name the 7 extra pillars**, Malta is not among the 5 Phase 1 pillars although it is P0 elsewhere - worth asking), student stories and consultant (Person) pages (8), `ucas/`, NC score calculator, `mba/`, `doktora/`, 5 yaz okulu city pages, 3 courses, `/teach-in-usa/`, 10 guides, `/yaz-okulu/fiyatlar/`.
- Phase 3 (~86): ~50 partner school pages, ~8 departments, ~6 scholarships, ~10 lise schools, ~12 "1/3/6 month price" pages, `/etkinlikler/`.
- Slug reservations to make now so Phase 2/3 do not collide: `fiyatlar`, `kurslar`, `vize`, `basvuru`, `sartlar`, `yasam-maliyeti`, `ucas`, `mba`, `doktora`, `okullar`, `ogrenci-hikayeleri` [P rule 5].

### 2.6 Non-content routes and system files the build must also emit

| Route / file | Purpose | Status |
|---|---|---|
| `/404.html` (real 404 status, hat links + form) | Error page | Designed in C mock (`404.html` is "page not in preview", must be rewritten as a real 404) [D] |
| `/robots.txt` | `Allow: /` + `Sitemap: https://campusglobal.com.tr/sitemap-index.xml`; do not block `/tesekkurler/` | Missing live (404) [D] |
| `/sitemap-index.xml` (+ `sitemap-0.xml`) | `@astrojs/sitemap` is already in `package.json` and `astro.config.mjs` [D]; filter out `/tesekkurler/` and any placeholder-office noindex pages | Missing live |
| `_redirects` (or host equivalent) | 162 rows + `www` -> apex | Section 3 |
| lead endpoint | form POST (live comment says Make.com webhook, endpoint not tested [P]); a static Astro site needs a function/worker | Open decision [U] |
| `/login`, `portal.*` | Not part of this site; portal needs `X-Robots-Tag: noindex` on its own server (plan section 7) | Out of scope [P] |

`astro.config.mjs` today has `site` and the `react` + `sitemap` integrations only; the plan's `trailingSlash: 'always'` and `build.format: 'directory'` are **not set yet** [D, file read].

## 3. The 301 redirect map (live -> new)

### 3.1 Is the data complete? Yes, for the 162 live URLs

The plan's block (lines 195-362) is a complete one-hop map for every crawlable live page. I re-derived the live inventory today and the 162 `from` paths equal the 162 live pages exactly [D]. The full map is reproduced in **Appendix A**, so this report is self-contained. Checks I ran on it [D]:

| Check | Result |
|---|---|
| Rows | 162 (`ayni` 40, `tasi` 51, `birlestir` 38, `kosullu` 33) |
| Unique targets | 123 = 91 non-conditional + 32 conditional, no overlap |
| Redirect chains (a target that is itself a redirected source) | 0 |
| Targets that are not in the Phase 1 route table of section 2 | 0 (all 91 non-conditional targets are in the 123; all 32 conditional targets are in section 2.4) |
| Per section (rows) | dil-okullari 34, universite 36, yuksek-lisans 30, yaz-okulu 14, work-travel 14, work-study 12, sertifika 11, lise 9, `/` 1, iletisim 1 |

Conditional rows resolve at build time: the `kosullu` row's target = the new page if `countryLines.status == confirmed`, else the line hub named in the plan's parentheses (`/dil-okullari/`, `/universite/`, `/yuksek-lisans/`).

### 3.2 Issues and gaps in the map I found

1. **15 of 38 `birlestir` rows point to a line hub** (3 yuksek-lisans, 3 yaz-okulu, 4 sertifika, 3 work-study, 2 work-travel; list in Appendix A). The plan itself warns that mass redirects to a hub are a soft-404 risk and says merge targets must be topically equivalent [P]. This is acceptable only if each merged page's substance is actually moved into the hub as a section/FAQ. Build rule: a merge row is not "done" until its content block exists on the target page (check by a script that looks for a stable anchor per merged page).
2. **Slashless variants.** Live internal links are slashless and 301 to the slashed URL (161 of 162) [D]. The map is written for slashed URLs; the host must also send the slashless request to the final target in **one** hop. Whether Cloudflare's static-asset handling does that automatically for redirect rules is [U]; test it, do not assume.
3. **`www`** serves a 200 duplicate today [D]; add `www` -> apex 301 (plan section 6 [P]).
4. **Query strings**: `ref`, `utm_*`, `gclid`, `fbclid` must survive redirects for the lead attribution (`cg-ref-persist.js`) [P]. Cloudflare `_redirects` preserves query strings by default [U, not verified here]; confirm in the staging test.
5. **No GSC data.** The crawl is link-reachable pages only. `site:` showed about 150 pages [P]; pages not linked from the root could exist. Compare against the GSC Pages export before launch (client must grant access) [U].
6. **Mock paths are not live URLs**: the `/c-hikaye/...` preview is `noindex` on `campusglobal.kadiray.com` (memory note) and needs no redirects.
7. **Real 301 needs host support.** Astro `redirects` on static output without an adapter emits a meta-refresh page, not an HTTP 301 (plan section 6, read from the Astro docs on 2026-11-02 [P]). Current host Hostinger is called out as a risk in the plan's open questions; the preview already runs on a Cloudflare Worker (`preview/wrangler.jsonc`, `preview/deploy.sh` exist [D, listing only]).

### 3.3 Method (reuse the Avrupa Göç pattern)

AG already solved this: `~/Desktop/Projects/avrupa/16-site-tasarim/yayin/redirects.py` takes a draft CSV plus the built `dist/`, **fails the release if any target page does not exist in `dist/`**, and emits `redirects.json` (host-neutral source of truth, rows `{host, from, to, status, reason}`), a Cloudflare/Netlify-syntax `dist/_redirects`, and a report [D, docstring and JSON head read]. Proposed for CG:

1. Create `src/data/redirects.json` (or `.csv`) from Appendix A: `{ "from": "/work-travel/sartlar/", "to": "/work-and-travel/sartlar/", "kind": "tasi", "status": 301, "condition": null }`; `kosullu` rows carry `"condition": {"country": "cekya", "line": "universite"}, "fallback": "/universite/"`.
2. A build-time script (port of `redirects.py`) resolves conditions from the `countryLines` collection, asserts every `to` is a real built route, asserts no chain and no loop, and writes `dist/_redirects` (+ `www` rule, + slashless variants if the host does not normalise).
3. Use `redirects.json` as the single source also for a staging test script (crawl old URLs, assert 301 + single hop + final 200), and run it again on production after launch (plan section 7 checklist [P]).
4. Do not use Astro `redirects` config as the production mechanism (meta refresh only), but it is acceptable as a dev-time fallback.

Sample rows (full list in Appendix A):

```text
/work-travel/overview/        -> /work-and-travel/                 tasi
/work-travel/j1-vize/         -> /work-and-travel/j1-vizesi/       tasi
/dil-okullari/hub/            -> /dil-okullari/                    tasi
/dil-okullari/ielts-kurs/     -> /sinavlar/ielts/                  tasi
/yuksek-lisans/abd/           -> /yuksek-lisans/amerika/           tasi
/universite/tr-lise-alman-uni/-> /universite/almanya/studienkolleg/ tasi
/yaz-okulu/transfer/          -> /yaz-okulu/veli-rehberi/          birlestir
/universite/kanada-uni/       -> /universite/kanada/ (else /universite/)  kosullu
```

## 4. Shared data entities and content-collection schemas

Installed: Astro 7.4.4 (`node_modules/astro/package.json`), `glob` and `file` loaders are exported from `astro/loaders`, and `astro/zod` is exported [D, `package.json` exports and `dist/content/loaders/index.d.ts` read]. The project has no `src/content.config.ts` and no content dir yet [D]. Code in English (global rule); Turkish only in data values. Config file would be `src/content.config.ts`.

Design principle: **every unknown is `null`, never a guessed value, and a build-time gate refuses to emit the dependent feature while it is `null`** (e.g. no LocalBusiness JSON-LD without address; no price table without `priceMatrix` rows; no review block without consent).

### 4.1 Singleton: `src/data/site.ts` (not a collection)

```ts
export const site = {
  name: 'Campus Global',
  url: 'https://campusglobal.com.tr',            // apex, https, trailing slash
  phone: { display: '0212 909 20 34', tel: '+902129092034' },   // live [D]
  email: 'info@campusglobal.com.tr',                            // live [D]
  hours: { days: 'Mon-Fri', opens: '09:00', closes: '18:30' },  // live footer "Hafta ici 09:00 - 18:30" [D], applies site-wide; per-office hours unknown
  icef: { iasId: '7081', profileUrl: null, badge: '/icef-agency-badge-7081.jpeg' }, // id + badge file live [D]; profile URL unknown
  whatsapp: { dil: null, uni: null, sinav: null, genel: null },  // plan: 4 lines [P]; no number known (live has one wa.me link: +902129092034 on /universite/hangi-universite/ [D])
  social: { instagram: null, youtube: null, tiktok: null, google: null },
  legal: { companyName: null, taxId: null, verbis: null },
};
```

### 4.2 `offices` (6 records, `glob` over `src/content/offices/*.json`)

```ts
const offices = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/offices' }),
  schema: z.object({
    slug: z.enum(['istanbul','ankara','izmir','bursa','antalya','adana']),
    cityName: z.string(),                       // 'Istanbul' with Turkish diacritics in value
    district: z.string().nullable(),            // Ankara: 'Cankaya' [D]; Istanbul unknown, see note
    isHeadquarters: z.boolean().nullable(),     // unknown
    address: z.object({ street: z.string(), postalCode: z.string().nullable(), locality: z.string(), region: z.string() }).nullable(),
    geo: z.object({ lat: z.number(), lng: z.number() }).nullable(),
    phone: z.string().nullable(),               // office-specific; null => use site.phone
    openingHours: z.array(z.object({ days: z.string(), opens: z.string(), closes: z.string() })).nullable(),
    mapUrl: z.string().url().nullable(),
    googleBusinessUrl: z.string().url().nullable(),
    googleRating: z.object({ value: z.number(), count: z.number(), retrievedAt: z.coerce.date() }).nullable(), // text only, never AggregateRating
    photo: image().nullable(),
    consultants: z.array(reference('consultants')).default([]),
    verified: z.boolean().default(false),       // true only when address+phone+hours confirmed by client
  }),
});
```

Pseudo-code: `image()` and `reference()` come from the schema function argument / `astro:content`; adapt to the exact Astro 7 API when writing the file [U, not compiled].

Rules: LocalBusiness JSON-LD and "Yol tarifi" only when `verified && address && geo`; office pages with `verified: false` are built (routes are P0) but `noindex` and excluded from the sitemap until data arrives [I; plan says only "no LocalBusiness on an address-less office"].

Known office facts [D, live `/iletisim/` today]:

| Slug | Live label | Address | Notes |
|---|---|---|---|
| istanbul | "Istanbul . Merkez" | unknown | "Merkez" sits where the other rows show a district; it may mean HQ rather than a district. Plan asks "which is the HQ" [P]. Do not publish a district until confirmed |
| ankara | "Ankara . Cankaya" | `Barbaros, Tunali Hilmi Cad. No:81 Yavuz Is Merkezi 5. Kat D:9 06660 Cankaya/Ankara` (copy from live with Turkish diacritics) | the only address anywhere on the live site |
| izmir | "Izmir . Alsancak" | unknown | |
| bursa | "Bursa . Nilufer" | unknown | |
| antalya | "Antalya . Konyaalti" | unknown | |
| adana | "Adana . Seyhan" | unknown | Live **home footer lists only 5 branches (no Adana)**; `/iletisim/` lists 6 [D]. Confirm Adana is open |

The C mock prints `0212 909 20 34` as the phone of all six offices and "Hafta ici 09:00-18:30" for all; the number is the central line and the hours are the site-wide footer text, so in data they are `phone: null` / `openingHours: null` per office with a site-level fallback until the client confirms per-office values [I].

### 4.3 `lines` (program lines; 8 live + new ones), `src/data/lines.json` via `file()` loader

```ts
z.object({
  id: z.enum(['dil','uni','yl','lise','yaz','sertifika','ws','wt','sinav','rehber','arac']),
  title: z.string(), hubPath: z.string(),            // '/dil-okullari/'
  legacyHubPath: z.string().nullable(),              // '/dil-okullari/hub/'
  whatsappLine: z.enum(['dil','uni','sinav','genel']),   // plan mapping [P]: dil: dil+yaz+ws+wt; uni: uni+yl+lise+sertifika; sinav; genel
  ageBands: z.array(z.string()).default([]),          // yaz okulu / lise only (EF pattern [P]); values unknown
  priority: z.enum(['P0','P1','P2']),
  navOrder: z.number(),
})
```

Live nav order (8 hats): Dil okullari, Universite, Yuksek lisans, Work & Study, Yurtdisinda lise, Yaz okulu, Sertifika, Work & Travel [D, live header].

### 4.4 `countries` and `countryLines` (the single source for pillars, hub grids, conditional pages and 301 resolution)

```ts
countries: z.object({
  slug: z.string(),                 // 'ingiltere' (never 'abd')
  nameTr: z.string(), flag: z.string(),            // ISO 3166 alpha-2, e.g. 'GB'
  hasPillar: z.boolean(),           // Phase 1: ingiltere amerika kanada irlanda almanya
  summary: z.string().nullable(),
})
countryLines: z.object({           // one row per (country, line)
  country: reference('countries'), line: z.string(),
  status: z.enum(['confirmed','conditional','none']),     // 'confirmed' needs client sign-off
  path: z.string(),                // new URL
  legacyPath: z.string().nullable(),
  phase: z.enum(['1','2','3']),
})
```

Seed matrix derived from the plan (`P` = Phase 1 page, `C` = one of the 32 conditional pages, `-` = no live or planned page); 25 countries, 7 line columns. This says a page is planned, **not** that CG serves the country: all rows start `conditional` until the client confirms [P section 10 "32 conditional" and "per-country line confirmation" for pillars].

| Country | dil | uni | yl | lise | yaz | sert | ws |
|---|---|---|---|---|---|---|---|
| almanya | P | P | C | - | - | - | - |
| amerika | P | P | P | P | P | P | - |
| avustralya | P | C | P | - | - | P | P |
| avusturya | C | - | - | - | - | - | - |
| belcika | C | - | - | - | - | - | - |
| cekya | C | C | C | - | - | - | - |
| dubai | P | - | - | - | - | - | P |
| fransa | P | C | C | - | - | - | - |
| guney-afrika | P | - | - | - | - | - | - |
| guney-kore | C | C | C | - | - | - | - |
| hollanda | C | P | P | - | - | - | - |
| ingiltere | P | P | P | P | P | P | - |
| irlanda | P | C | P | - | P | P | P |
| ispanya | P | C | C | - | - | - | - |
| isvicre | C | - | - | P | - | - | - |
| italya | P | P | C | - | - | P | - |
| kanada | P | C | P | P | P | P | P |
| letonya | - | C | C | - | - | - | - |
| litvanya | - | C | C | - | - | - | - |
| macaristan | C | P | C | - | - | - | - |
| malta | P | - | - | - | P | - | P |
| polonya | C | P | C | - | - | - | - |
| rusya | - | C | C | - | - | - | - |
| ukrayna | - | C | C | - | - | - | - |
| yeni-zelanda | C | - | - | - | - | - | - |

Work & Travel has no country axis (US J-1 only, `/work-travel/abd/` merges into the hub [P]).

### 4.5 `cities` (Phase 1: londra, dublin, toronto; Phase 2: 18 dil okulu cities + 5 yaz okulu cities)

```ts
z.object({ slug: z.string(), country: reference('countries'), nameTr: z.string(),
  lines: z.array(z.string()), phase: z.enum(['1','2']), intro: z.string().nullable(),
  weeklyPriceFrom: z.number().nullable() /* from priceMatrix only, never typed by hand */ })
```

### 4.6 `exams` (6: ielts, toefl, sat, gre, gmat, testdaf-dsh)

```ts
z.object({ slug: z.string(), name: z.string(), officialUrl: z.string().url().nullable() /* unverified */,
  thresholds: z.array(z.object({ context: z.string(), minScore: z.string(), source: z.string() })).default([]),
  cgOffersCourse: z.boolean().nullable(),          // plan open question; gates Course schema
  cgOffersMock: z.boolean().nullable(),
  relatedLines: z.array(z.string()) })
```
Live seeds: `/dil-okullari/ielts-kurs/` 1195w, `/dil-okullari/toefl-kurs/` 1255w, `/universite/sat-ozet/` 1274w (+ `act-ozet` 875w), `/yuksek-lisans/gre-rehber/` 852w, `/yuksek-lisans/gmat-rehber/` 880w, `/dil-okullari/dsh-testdaf/` 528w [D]. No score thresholds, test fees or dates were checked.

### 4.7 `faqs` (reusable Q&A, rendered visibly, then emitted as FAQPage)

```ts
z.object({ q: z.string(), a: z.string(), scope: z.array(z.string()) /* route prefixes or tags */,
  source: z.enum(['live','new']), reviewed: z.boolean().default(false), updated: z.coerce.date().nullable() })
```
Seed: 697 Q/A pairs, 664 unique questions, extracted from live JSON-LD (the extraction script is in the session scratchpad; re-run in the build). Pair count per page: 5 on 108 pages, 3 on 35, 4 on 13 [D]. Do not copy blindly: live wording is the old site's, and the mock brief says rewrite in the C voice. Gate: `reviewed: false` FAQs render in staging only.

### 4.8 `stories` (student/parent stories + review facts)

```ts
z.object({ displayName: z.string(), ageOrRole: z.string().nullable(), city: z.string().nullable(),
  country: reference('countries').nullable(), line: z.string().nullable(),
  quote: z.string(), photo: image().nullable(), videoUrl: z.string().nullable(),
  source: z.enum(['google','direct','video']),
  consent: z.object({ written: z.boolean(), date: z.coerce.date().nullable(), ref: z.string().nullable() }),
  isSample: z.boolean().default(false) })
```
Build gate: `isSample: true` or `consent.written == false` entries never leave staging. Today there are zero real records. The C mock home contains a full sample set (see section 5) that must not ship.

### 4.9 `consultants` (authors for BlogPosting, office staff)
`{ slug, name, title, photo, bio, offices: reference[], sameAs: url[] }`; Phase 1 needs 2-3 (plan [P]); none exist.

### 4.10 `guides` (rehber) and `pages` (migrated and new long-form)

```ts
// one markdown/MDX file per route; frontmatter is the contract with templates
z.object({ title: z.string().max(60), description: z.string().max(155),
  path: z.string(),                       // canonical, trailing slash
  template: z.enum(['T01','T02','T03','T04','T05','T06','T07','T08','T09','T10','T11','T12','T13']),
  line: z.string().optional(), country: z.string().optional(), city: z.string().optional(),
  priority: z.enum(['P0','P1','P2']), phase: z.enum(['1','2','3']),
  legacyPaths: z.array(z.string()).default([]),      // feeds redirects.json
  mergedFrom: z.array(z.string()).default([]),
  updatedDate: z.coerce.date(), publishedDate: z.coerce.date().optional(),
  author: reference('consultants').optional(),
  faqs: z.array(reference('faqs')).default([]),
  related: z.array(z.string()).default([]),          // 1 pillar + 1-3 spokes (plan link rules)
  noindex: z.boolean().default(false),
  dataGaps: z.array(z.string()).default([]),         // e.g. ['price-matrix','office-address']; non-empty blocks production build
})
```
`updatedDate` drives the sitemap `lastmod` and the visible "Son guncelleme" (plan [P]); do not seed it from live `dateModified` (123 pages share 2026-05-01 [D]). For guides add `stage: z.enum(['karar','secim','basvuru','vize','varis'])`.

### 4.11 `priceMatrix` (the differentiator, entirely unknown today)

```ts
z.object({ country: reference('countries'), city: z.string(), school: z.string(), course: z.string(),
  weeks: z.number(), accommodation: z.string().nullable(), pricePerWeek: z.number(), currency: z.enum(['EUR','GBP','USD','CAD','AUD']),
  extraFees: z.array(z.object({ name: z.string(), amount: z.number() })).default([]),
  fxPolicy: z.string(), validFrom: z.coerce.date(), validUntil: z.coerce.date(), source: z.string() })
```
The calculator (`/araclar/dil-okulu-fiyat-hesaplama/`), the 5 price pages, and `Course`/`AggregateOffer` JSON-LD all read this one collection. Zero rows => calculator and price pages build in "needs data" state and are blocked from production (`dataGaps`). The AG NC robot tool lives at `~/Desktop/Projects/avrupa/16-site-tasarim/site/araclar/nc/` as a pattern for tool islands (contents not reviewed here [U]).

### 4.12 `redirects`: see section 3.3 (`src/data/redirects.json`).
## 5. Facts confirmed vs placeholders

Rule for the build: only the "Confirmed" rows may appear as fact. Everything else is a placeholder component that renders a visible "needs data" state in staging and fails the production build.

### 5.1 Confirmed today (live site, fetched 2026-11-03) [D]

| Fact | Value | Where it is on the live site |
|---|---|---|
| Brand name, domain | Campus Global, `campusglobal.com.tr` | everywhere |
| Phone | `0212 909 20 34` (`tel:+902129092034`) | header, footer, `/iletisim/` |
| E-mail | `info@campusglobal.com.tr` | footer, `/iletisim/` |
| Hours | "Hafta ici 09:00 - 18:30" (site-wide text, not per office) | footer, `/iletisim/` |
| Ankara address | `Barbaros, Tunali Hilmi Cad. No:81 Yavuz Is Merkezi 5. Kat D:9 06660 Cankaya/Ankara` | footer, `/iletisim/`, home, `/dil-okullari/malta/` (only these pages checked) |
| Branch list | Istanbul (Merkez), Ankara (Cankaya), Izmir (Alsancak), Bursa (Nilufer), Antalya (Konyaalti), Adana (Seyhan) on `/iletisim/`; home footer shows 5 (no Adana) | `/iletisim/`, home footer |
| ICEF | live text "ICEF akrediteli acenteyiz"; badge image `/icef-agency-badge-7081.jpeg` (HTTP 200) and `data-account-id="7081"`; link points to generic `https://www.icef.com/ias-directory/` | footer on all 162 pages |
| 8 program lines and nav order | see 4.3 | header |
| Live URL inventory | 162 pages, section 0 | crawl |
| Logo files | `/campus-global-logo.png`, `/Campus%20Global%20Logo%20Tek.png` | live (not downloaded by me) |
| Brand colors, logo transparency | teal #03D6BA / #00A29B, red #F61E00 (CTA #D71900), ink #041A24 | project memory note only; not re-checked [P] |

Not verified by me even though they appear in the plan: the ICEF IAS #7081 entry in the official ICEF directory itself (the directory is a JS widget; I only confirmed the id/badge are on the live site); that the six branches are all currently operating; "danismaniniz ayni gun doner" (live homepage claim; plan open question 10) [U].

### 5.2 Placeholders and fabricated sample data in the C mock (must not ship)

The C mock home (`c-hikaye/index.html`) contains invented proof, labelled "Rakamlar ve yorumlar: ornek" [D]:
- `12.500+` students, `%96` acceptance rate, Google `4,9 / 5`, `1.240` reviews;
- 5 named student reviews (Ece K. Izmir, Mert A. Ankara, Ayse H. Bursa, Burak Y. Antalya, Elif S. Adana) with invented quotes and "3 hafta once" timestamps;
- a Turkey map and story-ring rail content built from those samples.
None of these is a client fact. The plan forbids AggregateRating and requires written consent for student photos/stories [P]. In the Astro build these live in `stories` with `isSample: true` and are excluded from production.

Page-specific `[veri: ...]` chips in the 17 inner mocks (2-6 each, 16 on home) mark every missing price, deadline, limit and office address [D]. Global chips on every page: WhatsApp line/number, ICEF IAS link, Instagram, YouTube, TikTok (57 + 19 + 38 + 19 + 19 + 19 occurrences across 19 files) [D]. The C iletisim page states "Su an dogrulanmis adres yalnizca Ankara icin var" and prints `[veri: ... ofisi adresi]` for the other five [D].

### 5.3 Data the client must supply (merged from plan section 10 and the chips) [P]/[D]

Ratings and review counts per office (GBP links); student count and founding year; at least 6 consented stories (photo, country, program); price matrix (England, Malta, Ireland, Canada first), extra fees, FX policy, validity, CG service fee; partner schools + logo permission; service confirmation for 32 conditional pages and for the pillar countries; WhatsApp lines (per service or one number) and after-hours handling; six office addresses, phones, geo, photos, consultants; HQ designation; ICEF profile link and certificate image; legal texts (KVKK notice, cookie policy, consent texts, trade name, VERBIS); lead flow (Make.com vs CRM, office assignment rule); whether CG teaches exam prep; W&T sponsor, 2027 calendar, fee; Teach in USA yes/no; yaz okulu 2027 (programs, ages, supervision, group-leader, insurance); signed consultants; GA4, GSC, Meta access; social profiles; new hosting with real 301 support.

### 5.4 Images
The live inner pages reuse 3 identical Unsplash photos (155 pages) and `picsum.photos` seeds on 4 hubs [D]. None is a CG-owned asset. The C mock uses its own photo cards (not inspected for licence in this run [U]). Photos for the build need to be sourced per line/country or provided by the client; alt text policy: Turkish, at most 125 characters, empty alt for decorative, missing alt fails the build (plan section 7 [P]).

## 6. Recommended build order of routes

Principle: ship the template once with a mocked P0 page, then fan out through content collections; P0 pages whose content is blocked by client data are built as templates first and kept `dataGaps`-gated. Redirect map and sitemap are built from Wave 1 and verified at the end, not left for last.

**Wave 0 - foundation (no route count)**: `astro.config.mjs` (`trailingSlash: 'always'`, `build.format: 'directory'`), one link helper that always emits slashed paths, layout with Organization `@id`, SEO components (title <= 60, description <= 155, canonical, OG, one H1, JSON-LD builder with a test), content collections + seed files from section 4, `redirects.json` + resolver script, sitemap/robots, lead form component with F-kisa fields + KVKK checkbox + hidden fields (`page_path`, `template`, `utm_*`, `gclid`, `influencer_ref`), mobile sticky bar (Ara | WhatsApp | Ucretsiz danismanlik), analytics events behind consent, `<img>` without alt = build error. Port the C mock shell (header, footer, rings, process, proof) as components.

| Wave | Routes | Why now | Mock | Blockers |
|---|---|---|---|---|
| 1 Conversion shell | `/`, `/iletisim/`, `/ucretsiz-danismanlik/`, `/tesekkurler/` (noindex), `/404`, `/kvkk/` and `/cerez-politikasi/` as staging stubs | Every other page links to them; proves form, sticky bar, events, schema, sitemap | `/`, `/iletisim/` designed | KVKK/cookie text from lawyer; WhatsApp lines; strip sample proof |
| 2 P0 template proofs (mocked) | `/dil-okullari/malta/`, `/universite/almanya/`, `/work-and-travel/`, `/work-and-travel/sartlar/`, `/nasil-calisiyoruz/` (lift the home chat-style process) | Highest SERP opportunity (plan section 4) and 3 template families (T04, T07, T02) already designed | all except `nasil-calisiyoruz` | Prices as `dataGaps`; W&T sponsor/fee |
| 3 P0 data-led pages | `/ofisler/` + `/ofisler/ankara/` (verified address) then 5 other offices as data arrives (office pages are P0 but their design and data are missing); `/dil-okullari/fiyatlar/`, `/dil-okullari/{ingiltere,malta,irlanda,kanada}/fiyatlar/`, `/araclar/` + `/araclar/dil-okulu-fiyat-hesaplama/`; `/work-and-travel/{fiyatlar,j1-vizesi,basvuru-takvimi,is-alanlari}/`; `/universite/almanya/{studienkolleg,nc-puani}/`; `/araclar/uygunluk-kontrolu/` | Differentiators (no competitor has a calculator, plan section 4); Almanya and W&T clusters; local SEO | none designed except the T11/T06/T10 templates the plan lists as next UX screens | price matrix, office data, uygunluk rules; designs for office, price, tool pages do not exist yet |
| 4 Hubs and P1 | `/dil-okullari/`, `/universite/`, `/yuksek-lisans/`, `/lise/`, `/yaz-okulu/`, `/sertifika/`, `/work-and-study/`, `/dil-okullari/kanada/`, `/yaz-okulu/ingiltere/`, `/yaz-okulu/veli-rehberi/`, `/yuksek-lisans/amerika/`, `/lise/amerika/`, `/sertifika/kanada/`, `/work-and-study/malta/` | Remaining mocked pages; merged `birlestir` content must land on hubs here | all designed | confirm Option A/B (section 1); veli-rehberi content type change |
| 5 Fan-out of migrated pages | other 10 `/dil-okullari/{ulke}/`, `/dil-okullari/kurslar/` + 3, other `/universite/*` (6 countries + `dsu-bursu`, `foundation`), other `/yuksek-lisans/*` (5 countries + `amerika/basvuru`, `maliyetler`, `dil-hazirlik`), other `/lise/*` (3 + `yatili-okullar`), other `/yaz-okulu/*` (4), other `/sertifika/*` (5), other `/work-and-study/*` (4 + `sartlar`), `/sinavlar/` + 6, `/rehber/` + 11 | Generated from collections with existing templates; mostly light edits (plan: 77 pages) | not designed, templates reused | client price/fee data, signed authors for guides |
| 6 New authority pages | `/ulkeler/` + 5 pillars, 3 city pages (`/dil-okullari/ingiltere/londra/`, `/dil-okullari/irlanda/dublin/`, `/dil-okullari/kanada/toronto/`), `/hakkimizda/` | Need confirmed lines per country, team, real city/school data | not designed | country confirmation, team, partners |
| 7 Conditional | 32 conditional pages | Only after confirmation; unconfirmed ones stay as 301 to hub | tiles exist in mock | client confirmation |
| Release gate | Crawl staging with the same script as section 0: 0 broken links, 0 chains; run 162-row redirect test; `robots.txt`/sitemap check; Lighthouse CI per plan CWV budget | | | host with real 301 |

Counting check (script, [D]): Wave 1 = 6 pages, Wave 2 = 5, Wave 3 = 21, Wave 4 = 14, Wave 5 = 67, Wave 6 = 10; total 123. Mocked pages: 2 in Wave 1, 4 in Wave 2, 12 in Wave 4 (18 in total, 0 mocked pages outside these waves). Wave 7 adds the 32 conditional pages.

## 7. Still unverified or open (collected)

- User decision between Option A and B (section 1).
- GSC indexed-URL list vs the 162 crawled pages [U]; hosting choice and whether the host normalises slashless URLs in one hop, preserves query strings, and supports 162+ rules in `_redirects` [U].
- ICEF directory entry for #7081; that Adana is an operating office; per-office phones and hours; HQ designation; lead endpoint (Make.com) [U].
- Plan per-page rewrite effort ("46 heavy, 77 light") was not re-assessed; I did not read the 162 live pages one by one beyond the structural metrics [U].
- Competitive query claims and the 22 derived queries come from the research report; I did not re-run SERP checks [P].
- AG tool code (NC robot etc.) not reviewed here; another stage should evaluate reuse.
## Appendix A. Full 301 map (162 rows, copied from plan lines 200-361 by script, then checked against the live crawl)

Columns: old path (slashed form; the slashless form goes to the same target), new path, kind, note. Host rule: `http://*` and `https://www.*` -> `https://campusglobal.com.tr/*`. `kosullu`: the new path if the client confirms the country/line, otherwise the fallback shown.

```text
/                                              -> /                                                  ayni       
/iletisim/                                     -> /iletisim/                                         ayni       
/dil-okullari/almanya/                         -> /dil-okullari/almanya/                             ayni       
/dil-okullari/amerika/                         -> /dil-okullari/amerika/                             ayni       
/dil-okullari/avustralya/                      -> /dil-okullari/avustralya/                          ayni       
/dil-okullari/avusturya/                       -> /dil-okullari/avusturya/                           kosullu    (onay yoksa -> /dil-okullari/)
/dil-okullari/belcika/                         -> /dil-okullari/belcika/                             kosullu    (onay yoksa -> /dil-okullari/)
/dil-okullari/bire-bir/                        -> /dil-okullari/kurslar/birebir/                     tasi       
/dil-okullari/cekya/                           -> /dil-okullari/cekya/                               kosullu    (onay yoksa -> /dil-okullari/)
/dil-okullari/dsh-testdaf/                     -> /sinavlar/testdaf-dsh/                             tasi       
/dil-okullari/dubai/                           -> /dil-okullari/dubai/                               ayni       
/dil-okullari/fransa/                          -> /dil-okullari/fransa/                              ayni       
/dil-okullari/genel-ingilizce/                 -> /dil-okullari/kurslar/genel-ingilizce/             tasi       
/dil-okullari/guney-afrika/                    -> /dil-okullari/guney-afrika/                        ayni       
/dil-okullari/guney-kore/                      -> /dil-okullari/guney-kore/                          kosullu    (onay yoksa -> /dil-okullari/)
/dil-okullari/hollanda/                        -> /dil-okullari/hollanda/                            kosullu    (onay yoksa -> /dil-okullari/)
/dil-okullari/hub/                             -> /dil-okullari/                                     tasi       
/dil-okullari/ielts-kurs/                      -> /sinavlar/ielts/                                   tasi       
/dil-okullari/ingiltere-sehir/                 -> /dil-okullari/ingiltere/                           birlestir  
/dil-okullari/ingiltere/                       -> /dil-okullari/ingiltere/                           ayni       
/dil-okullari/irlanda/                         -> /dil-okullari/irlanda/                             ayni       
/dil-okullari/is-ingilizcesi/                  -> /dil-okullari/kurslar/is-ingilizcesi/              tasi       
/dil-okullari/iskocya/                         -> /dil-okullari/ingiltere/                           birlestir  (F2: /dil-okullari/ingiltere/edinburgh/)
/dil-okullari/ispanya/                         -> /dil-okullari/ispanya/                             ayni       
/dil-okullari/isvicre/                         -> /dil-okullari/isvicre/                             kosullu    (onay yoksa -> /dil-okullari/)
/dil-okullari/italya/                          -> /dil-okullari/italya/                              ayni       
/dil-okullari/kanada/                          -> /dil-okullari/kanada/                              ayni       
/dil-okullari/konaklama-rehberi/               -> /rehber/dil-okulu-konaklama/                       tasi       
/dil-okullari/macaristan/                      -> /dil-okullari/macaristan/                          kosullu    (onay yoksa -> /dil-okullari/)
/dil-okullari/malta/                           -> /dil-okullari/malta/                               ayni       
/dil-okullari/okul-secimi/                     -> /rehber/dil-okulu-secimi/                          tasi       
/dil-okullari/polonya/                         -> /dil-okullari/polonya/                             kosullu    (onay yoksa -> /dil-okullari/)
/dil-okullari/sure-planlama/                   -> /rehber/dil-okulu-suresi/                          tasi       
/dil-okullari/toefl-kurs/                      -> /sinavlar/toefl/                                   tasi       
/dil-okullari/yeni-zelanda/                    -> /dil-okullari/yeni-zelanda/                        kosullu    (onay yoksa -> /dil-okullari/)
/dil-okullari/yogun-genel/                     -> /dil-okullari/kurslar/genel-ingilizce/             birlestir  
/universite/act-ozet/                          -> /sinavlar/sat/                                     birlestir  
/universite/almanya-nc-puan/                   -> /universite/almanya/nc-puani/                      tasi       
/universite/almanya/                           -> /universite/almanya/                               ayni       
/universite/amerika/                           -> /universite/amerika/                               ayni       
/universite/ap-ozet/                           -> /rehber/ib-a-level-ap-karsilastirma/               birlestir  
/universite/avustralya-uni/                    -> /universite/avustralya/                            kosullu    (onay yoksa -> /universite/)
/universite/basvuru/                           -> /rehber/yurtdisi-universite-basvurusu/             tasi       
/universite/belgeler/                          -> /rehber/universite-basvuru-belgeleri/              tasi       
/universite/burs/                              -> /rehber/yurtdisi-universite-burslari/              tasi       
/universite/cekya-uni/                         -> /universite/cekya/                                 kosullu    (onay yoksa -> /universite/)
/universite/foundation-ingiltere/              -> /universite/ingiltere/foundation/                  tasi       
/universite/fransa-uni/                        -> /universite/fransa/                                kosullu    (onay yoksa -> /universite/)
/universite/guney-kore-uni/                    -> /universite/guney-kore/                            kosullu    (onay yoksa -> /universite/)
/universite/hangi-universite/                  -> /araclar/uygunluk-kontrolu/                        tasi       
/universite/hollanda-uni-turleri/              -> /universite/hollanda/                              birlestir  
/universite/hollanda/                          -> /universite/hollanda/                              ayni       
/universite/hub/                               -> /universite/                                       tasi       
/universite/ingiltere/                         -> /universite/ingiltere/                             ayni       
/universite/irlanda-uni/                       -> /universite/irlanda/                               kosullu    (onay yoksa -> /universite/)
/universite/ispanya-uni/                       -> /universite/ispanya/                               kosullu    (onay yoksa -> /universite/)
/universite/italya-dsu-ozet/                   -> /universite/italya/dsu-bursu/                      tasi       
/universite/italya-sinavlar-genel/             -> /universite/italya/                                birlestir  
/universite/italya/                            -> /universite/italya/                                ayni       
/universite/kanada-uni/                        -> /universite/kanada/                                kosullu    (onay yoksa -> /universite/)
/universite/letonya-uni/                       -> /universite/letonya/                               kosullu    (onay yoksa -> /universite/)
/universite/litvanya-uni/                      -> /universite/litvanya/                              kosullu    (onay yoksa -> /universite/)
/universite/macaristan-ingilizce-hazirlik/     -> /universite/macaristan/                            birlestir  
/universite/macaristan/                        -> /universite/macaristan/                            ayni       
/universite/polonya-konaklama/                 -> /universite/polonya/                               birlestir  
/universite/polonya/                           -> /universite/polonya/                               ayni       
/universite/prag-baslangic/                    -> /universite/cekya/                                 kosullu    (birlestir; onay yoksa -> /universite/)
/universite/rusya-uni/                         -> /universite/rusya/                                 kosullu    (onay yoksa -> /universite/)
/universite/sat-ozet/                          -> /sinavlar/sat/                                     tasi       
/universite/tr-lise-alman-uni/                 -> /universite/almanya/studienkolleg/                 tasi       
/universite/ukrayna-uni/                       -> /universite/ukrayna/                               kosullu    (onay yoksa -> /universite/)
/universite/yok-denklik/                       -> /rehber/yok-denkligi/                              tasi       
/yuksek-lisans/abd-basvuru-adimlari/           -> /yuksek-lisans/amerika/basvuru/                    tasi       
/yuksek-lisans/abd/                            -> /yuksek-lisans/amerika/                            tasi       
/yuksek-lisans/almanya/                        -> /yuksek-lisans/almanya/                            kosullu    (onay yoksa -> /yuksek-lisans/)
/yuksek-lisans/avustralya/                     -> /yuksek-lisans/avustralya/                         ayni       
/yuksek-lisans/butce-kalemleri/                -> /yuksek-lisans/maliyetler/                         tasi       
/yuksek-lisans/cekya/                          -> /yuksek-lisans/cekya/                              kosullu    (onay yoksa -> /yuksek-lisans/)
/yuksek-lisans/danismanlik-avantaji/           -> /yuksek-lisans/                                    birlestir  
/yuksek-lisans/destek-ne-iceriyor/             -> /yuksek-lisans/                                    birlestir  
/yuksek-lisans/dil-hazirlik/                   -> /yuksek-lisans/dil-hazirlik/                       ayni       
/yuksek-lisans/fransa/                         -> /yuksek-lisans/fransa/                             kosullu    (onay yoksa -> /yuksek-lisans/)
/yuksek-lisans/gmat-rehber/                    -> /sinavlar/gmat/                                    tasi       
/yuksek-lisans/gre-rehber/                     -> /sinavlar/gre/                                     tasi       
/yuksek-lisans/guney-kore/                     -> /yuksek-lisans/guney-kore/                         kosullu    (onay yoksa -> /yuksek-lisans/)
/yuksek-lisans/hazirlik-okulu-almanya/         -> /yuksek-lisans/dil-hazirlik/                       birlestir  
/yuksek-lisans/hollanda/                       -> /yuksek-lisans/hollanda/                           ayni       
/yuksek-lisans/hub/                            -> /yuksek-lisans/                                    tasi       
/yuksek-lisans/ingiltere/                      -> /yuksek-lisans/ingiltere/                          ayni       
/yuksek-lisans/irlanda/                        -> /yuksek-lisans/irlanda/                            ayni       
/yuksek-lisans/ispanya/                        -> /yuksek-lisans/ispanya/                            kosullu    (onay yoksa -> /yuksek-lisans/)
/yuksek-lisans/italya/                         -> /yuksek-lisans/italya/                             kosullu    (onay yoksa -> /yuksek-lisans/)
/yuksek-lisans/kabul-genel/                    -> /rehber/yuksek-lisans-kabul-sartlari/              tasi       
/yuksek-lisans/kanada/                         -> /yuksek-lisans/kanada/                             ayni       
/yuksek-lisans/letonya/                        -> /yuksek-lisans/letonya/                            kosullu    (onay yoksa -> /yuksek-lisans/)
/yuksek-lisans/litvanya/                       -> /yuksek-lisans/litvanya/                           kosullu    (onay yoksa -> /yuksek-lisans/)
/yuksek-lisans/macaristan/                     -> /yuksek-lisans/macaristan/                         kosullu    (onay yoksa -> /yuksek-lisans/)
/yuksek-lisans/msc/                            -> /yuksek-lisans/                                    birlestir  
/yuksek-lisans/polonya/                        -> /yuksek-lisans/polonya/                            kosullu    (onay yoksa -> /yuksek-lisans/)
/yuksek-lisans/post-study-calisma/             -> /rehber/mezuniyet-sonrasi-calisma-izni/            tasi       
/yuksek-lisans/rusya/                          -> /yuksek-lisans/rusya/                              kosullu    (onay yoksa -> /yuksek-lisans/)
/yuksek-lisans/ukrayna/                        -> /yuksek-lisans/ukrayna/                            kosullu    (onay yoksa -> /yuksek-lisans/)
/lise/abd/                                     -> /lise/amerika/                                     tasi       
/lise/ap/                                      -> /rehber/ib-a-level-ap-karsilastirma/               birlestir  
/lise/ib-a-level/                              -> /rehber/ib-a-level-ap-karsilastirma/               tasi       
/lise/ingiltere/                               -> /lise/ingiltere/                                   ayni       
/lise/isvicre/                                 -> /lise/isvicre/                                     ayni       
/lise/kanada/                                  -> /lise/kanada/                                      ayni       
/lise/kurum-secimi/                            -> /rehber/yurtdisi-lise-secimi/                      tasi       
/lise/overview/                                -> /lise/                                             tasi       
/lise/yatili/                                  -> /lise/yatili-okullar/                              tasi       
/yaz-okulu/abd/                                -> /yaz-okulu/amerika/                                tasi       
/yaz-okulu/dil-genel/                          -> /yaz-okulu/                                        tasi       
/yaz-okulu/etkinlikler/                        -> /yaz-okulu/                                        birlestir  
/yaz-okulu/grup-akisi/                         -> /yaz-okulu/veli-rehberi/                           birlestir  
/yaz-okulu/guvenlik/                           -> /yaz-okulu/veli-rehberi/                           tasi       
/yaz-okulu/ingiltere/                          -> /yaz-okulu/ingiltere/                              ayni       
/yaz-okulu/irlanda/                            -> /yaz-okulu/irlanda/                                ayni       
/yaz-okulu/kalite-standarti/                   -> /yaz-okulu/veli-rehberi/                           birlestir  
/yaz-okulu/kampus/                             -> /yaz-okulu/                                        birlestir  
/yaz-okulu/kanada/                             -> /yaz-okulu/kanada/                                 ayni       
/yaz-okulu/konaklama/                          -> /yaz-okulu/veli-rehberi/                           birlestir  
/yaz-okulu/malta/                              -> /yaz-okulu/malta/                                  ayni       
/yaz-okulu/sinav/                              -> /yaz-okulu/                                        birlestir  
/yaz-okulu/transfer/                           -> /yaz-okulu/veli-rehberi/                           birlestir  
/sertifika/amerika/                            -> /sertifika/amerika/                                ayni       
/sertifika/avustralya/                         -> /sertifika/avustralya/                             ayni       
/sertifika/dil-meslek/                         -> /sertifika/                                        birlestir  
/sertifika/hub/                                -> /sertifika/                                        tasi       
/sertifika/ingiltere/                          -> /sertifika/ingiltere/                              ayni       
/sertifika/irlanda/                            -> /sertifika/irlanda/                                ayni       
/sertifika/italya/                             -> /sertifika/italya/                                 ayni       
/sertifika/kanada/                             -> /sertifika/kanada/                                 ayni       
/sertifika/katilim-profili/                    -> /sertifika/                                        birlestir  
/sertifika/kisa-program/                       -> /sertifika/                                        birlestir  
/sertifika/nedir/                              -> /sertifika/                                        birlestir  
/work-study/avustralya-irlanda-karsilastirma/  -> /work-and-study/                                   birlestir  
/work-study/avustralya/                        -> /work-and-study/avustralya/                        tasi       
/work-study/basvuru-sartlari/                  -> /work-and-study/sartlar/                           tasi       
/work-study/dubai/                             -> /work-and-study/dubai/                             tasi       
/work-study/irlanda/                           -> /work-and-study/irlanda/                           tasi       
/work-study/kanada/                            -> /work-and-study/kanada/                            tasi       
/work-study/kurum/                             -> /work-and-study/                                   birlestir  
/work-study/malta/                             -> /work-and-study/malta/                             tasi       
/work-study/mesleki/                           -> /work-and-study/                                   birlestir  
/work-study/neden-avustralya-panel/            -> /work-and-study/avustralya/                        birlestir  
/work-study/overview/                          -> /work-and-study/                                   tasi       
/work-study/post-study/                        -> /rehber/mezuniyet-sonrasi-calisma-izni/            birlestir  
/work-travel/abd/                              -> /work-and-travel/                                  birlestir  
/work-travel/butce-genel/                      -> /work-and-travel/fiyatlar/                         tasi       
/work-travel/erken-basvuru/                    -> /work-and-travel/basvuru-takvimi/                  birlestir  
/work-travel/guney/                            -> /work-and-travel/                                  birlestir  
/work-travel/is-alanlari/                      -> /work-and-travel/is-alanlari/                      tasi       
/work-travel/j1-vize/                          -> /work-and-travel/j1-vizesi/                        tasi       
/work-travel/overview/                         -> /work-and-travel/                                  tasi       
/work-travel/pasaport-sevis/                   -> /work-and-travel/j1-vizesi/                        birlestir  
/work-travel/sartlar/                          -> /work-and-travel/sartlar/                          tasi       
/work-travel/sss-gelir/                        -> /work-and-travel/is-alanlari/                      birlestir  
/work-travel/sss-ikinci-is/                    -> /work-and-travel/is-alanlari/                      birlestir  
/work-travel/sss-ingilizce/                    -> /work-and-travel/sartlar/                          birlestir  
/work-travel/sss-self-placement/               -> /work-and-travel/is-alanlari/                      birlestir  
/work-travel/takvim/                           -> /work-and-travel/basvuru-takvimi/                  tasi       
```

## Appendix B. C mock internal links whose target path changes under Option B (29 of 74 distinct inner targets)

Mock link occurrences are counted over the 19 built C files. A scripted rewrite is enough; no link points to an unmapped route [D].

| Mock href (under `/c-hikaye/`) | Occurrences | New path | Kind |
|---|---|---|---|
| `/dil-okullari/hub/` | 65 | `/dil-okullari/` | tasi |
| `/dil-okullari/ielts-kurs/` | 60 | `/sinavlar/ielts/` | tasi |
| `/dil-okullari/iskocya/` | 1 | `/dil-okullari/ingiltere/` | birlestir |
| `/lise/abd/` | 5 | `/lise/amerika/` | tasi |
| `/lise/kurum-secimi/` | 1 | `/rehber/yurtdisi-lise-secimi/` | tasi |
| `/lise/overview/` | 63 | `/lise/` | tasi |
| `/sertifika/hub/` | 101 | `/sertifika/` | tasi |
| `/universite/avustralya-uni/` | 1 | `/universite/avustralya/` | kosullu |
| `/universite/cekya-uni/` | 1 | `/universite/cekya/` | kosullu |
| `/universite/fransa-uni/` | 1 | `/universite/fransa/` | kosullu |
| `/universite/guney-kore-uni/` | 1 | `/universite/guney-kore/` | kosullu |
| `/universite/hub/` | 66 | `/universite/` | tasi |
| `/universite/kanada-uni/` | 2 | `/universite/kanada/` | kosullu |
| `/work-study/avustralya/` | 1 | `/work-and-study/avustralya/` | tasi |
| `/work-study/dubai/` | 1 | `/work-and-study/dubai/` | tasi |
| `/work-study/irlanda/` | 1 | `/work-and-study/irlanda/` | tasi |
| `/work-study/kanada/` | 2 | `/work-and-study/kanada/` | tasi |
| `/work-study/malta/` | 4 | `/work-and-study/malta/` | tasi |
| `/work-study/overview/` | 66 | `/work-and-study/` | tasi |
| `/work-travel/j1-vize/` | 1 | `/work-and-travel/j1-vizesi/` | tasi |
| `/work-travel/overview/` | 62 | `/work-and-travel/` | tasi |
| `/work-travel/sartlar/` | 3 | `/work-and-travel/sartlar/` | tasi |
| `/work-travel/takvim/` | 1 | `/work-and-travel/basvuru-takvimi/` | tasi |
| `/yaz-okulu/abd/` | 2 | `/yaz-okulu/amerika/` | tasi |
| `/yaz-okulu/guvenlik/` | 2 | `/yaz-okulu/veli-rehberi/` | tasi |
| `/yaz-okulu/konaklama/` | 1 | `/yaz-okulu/veli-rehberi/` | birlestir |
| `/yuksek-lisans/abd/` | 26 | `/yuksek-lisans/amerika/` | tasi |
| `/yuksek-lisans/gre-rehber/` | 2 | `/sinavlar/gre/` | tasi |
| `/yuksek-lisans/hub/` | 63 | `/yuksek-lisans/` | tasi |

End of report.
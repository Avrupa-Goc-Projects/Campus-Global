# Routes and landing pages vs competitors

Lens: routes-vs-competitors. Report only, no project files changed. Date: 2026-11-04.

## How this was checked

- CG routes: `path:` frontmatter of all 260 `src/content/pages/**/*.md` (fixtures excluded) plus `src/pages/` (araclar, ofisler, legal, core pages). Built output in `dist/` (265 pages) used for link counts and click depth (BFS from `/` over internal `href`s).
- Production gating: `dataGaps` read from every page's frontmatter (a page with gaps is skipped in a `DEPLOY_ENV=production` build, `src/lib/gates.ts` `pageIsBuilt`).
- Competitor home pages fetched with curl on 2026-11-04: ef.com.tr, idp.com/turkey, kaplaninternational.com/tr (now redirects to positivelylanguages.com/tr), academix.com.tr, global-yurtdisiegitim.com (gyde), atlasedu.com, elt.com.tr, icesturkey.com, avrupagoc.com, live campusglobal.com.tr. Extracted: title, H1/H2 order, nav links, WhatsApp / tel / form counts, JSON-LD types.
- Sitemap sizes and SERP positions come from `research/tr-competitors-report.md` (2026-11-02), not re-measured.
- Not checked: JS-rendered menus (EF, IDP mega menus load partly client side, so their nav lists may be incomplete), competitor mobile layouts, search volumes.

## 1. CG route inventory (preview build)

| Section | Pages | Pattern | Prod-gated pages |
|---|---|---|---|
| `/universite/` | 77 | `/universite/{ulke}/{konu}/` | 10 (Çekya line, some partner lists) |
| `/ulkeler/` | 35 | `/ulkeler/{ulke}/{konu}/`, flat comparisons | 8 (hub + 6 pillars + cekya/vize) |
| `/dil-okullari/` | 33 | `/dil-okullari/{ulke}/{sehir or fiyatlar}/`, `/kurslar/` | 15 (all price pages, city lists) |
| `/yuksek-lisans/` | 28 | `/yuksek-lisans/{ulke}/{konu}/` | 13 (incl. italya, almanya hubs) |
| `/rehber/` | 22 | flat `/rehber/{yazi}/` | 0 |
| `/sinavlar/` | 10 | `/sinavlar/{sinav}/` | 0 |
| `/lise/`, `/yaz-okulu/`, `/work-and-study/`, `/sertifika/` | 7 each | `/{hat}/{ulke}/` | 0 |
| `/work-and-travel/` | 6 | `/work-and-travel/{konu}/` | 1 (fiyatlar) |
| `/araclar/` | 6 | `/araclar/{arac}/` | 2 (bütçe, dil okulu fiyat) |
| `/ofisler/` | 7 | `/ofisler/{sehir}/` | 0 (noindex until verified) |
| Core | 8 | `/hakkimizda/`, `/iletisim/`, `/nasil-calisiyoruz/`, `/ucretsiz-danismanlik/`, legal | 2 (legal texts) |

Depth: max 3 path segments. Click depth from home: 37 pages at 1 click, 208 at 2, 11 at 3, 1 at 4. The 3-click pages include all six `/ofisler/{sehir}/` pages.

51 of 260 pages are gated in production (39 by `line-confirmation`, 14 by `price-matrix`).

## 2. Competitor structure at a glance

| Site | Top nav model | URL pattern (country pages) | Price hook | Conversion on home |
|---|---|---|---|---|
| EF | 4 items (Programlar, Ofisler, Hakkımızda, Kariyer) + age tabs | programme first: `/pg/dil-okullari/{ulke}/{sehir}/` | "from" prices, quote configurator, free catalogue | no WhatsApp, 3 tel, no form on home |
| IDP Turkey | Ülkeler, Bölüm, Burslar, Üniversite bul, IELTS, stage guides | country pillar: `/study-abroad/study-in-uk/` | cost of living calculator | 4 WhatsApp, office finder |
| Kaplan / Positively Languages | mega menu: country > city, 30+ schools | `/tr/{ulke}-dil-okullari/{sehir}` | "Fiyat Teklifi Hesaplayın" | no WhatsApp, 2 tel |
| Academix | 10 programmes flat (Dil okulu ... Vize) | programme first: `/yurtdisinda-universite/{ulke}...` | "2026 Dil Okulu Fiyat Listeleri" link on home | 1 form (newsletter), no WhatsApp |
| gyde | programme > country lists in nav | flat: `/ingiltere-dil-okullari`, `/ingiltere-yaz-okulu` | discounted schools block | 1 WhatsApp, 4 forms |
| Atlas | "Fiyat Bilgileri" first menu (PDF price lists), Ülke Rehberi, Okul Rehberi | `/dil-okullari/{ulke}/`, `/okullar/{ulke}/` | PDF price list per country | 3 WhatsApp, 13 tel, 2 forms |
| ELT | Dil okulları / Üniversite / ... each with Ülkeler + Bilgi Bankası submenus, BLOG, GİDENLER ANLATIYOR | flat keyword slugs: `/ingiltere-dil-okullari`, `/italyada-universite` | "Kampanyalı dil okulları", NC calculator | 13 WhatsApp, 13 tel, 2 forms, sticky bar |
| ICES | Üniversite programmes with 25 country links, Dil okulları by country | flat: `/almanya-universiteleri` | none on home | 9 WhatsApp, 4 forms |
| Avrupa Göç | Başarı Hikayeleri, Bizi Tanıyın, Blog, İletişim + programme cards | country first: `/almanya/`, `/italya/universite-okumak/`, `/almanya/yuksek-lisans/` | tools in nav and home (YKS robot, bütçe) | 2 WhatsApp, 3 tel |
| Live CG | 7 programme lines + İletişim | `/dil-okullari/{ulke}`, `/universite/hub` | "örnek fiyat bantları" section | 0 WhatsApp, 2 tel |
| New CG (preview) | 6 lines + Araçlar + Blog + Diğer | programme first `/{hat}/{ulke}/` plus `/ulkeler/{ulke}/` pillars | none on home; all price pages gated | WhatsApp in hero + sticky bar, lead form, side form |

Home H1 lengths: IDP "Yurt dışı eğitim maceranızı başlatın" (5 words), Avrupa Göç "Hayalindeki Üniversiteye Avrupa Göç ile Ulaş" (6), ELT "Yurtdışı eğitim, 26 yıldır ile." (5), Positively "Yurt dışında dil öğrenin" (4), EF none. CG: "Yurtdışı eğitim danışmanlığı: gidenlerden dinle, planını birlikte yazalım." (9 words, 4 highlighted lines on desktop) directly under an eyebrow that says "Yurtdışı eğitim danışmanlığı" again.

Home section order:

- Avrupa Göç: hero > programmes > "Hangi ülkede okumak istiyorsun?" > fit chooser > process > services > parents > stories > Google reviews > tools > most-asked guides > webinars > FAQ > form.
- IDP: hero search > IELTS > trust > need-to-know > six countries > services > community.
- ELT: H1 > programmes > why ELT > dil okulları > üniversite > sınav > kampanyalar > YL > news > FAQ > şubeler.
- EF: programme finder > categories > destinations > resources > why EF.
- New CG: hero (stories, CTA, WhatsApp) > results ticker > lane chooser + side form > proof (Turkey map) > process > Gidenler anlatıyor > destinations (7th) > tools > mini proof > lead form.

## 3. Verdict on the URL scheme: keep it

CG's programme-first tree (`/universite/italya/`, `/dil-okullari/ingiltere/londra/`) plus country pillars (`/ulkeler/italya/`) is the same model as EF (programme > country > city) and IDP (country pillar linking to spokes). It is shallower and more consistent than gyde (`/dil-okulu/{ulke}/{sehir}/{okul}`) and cleaner than ELT/ICES flat keyword slugs, which cannot express hierarchy. Avrupa Göç is country first (`/almanya/...`) because it serves two countries; CG serves 7 priority countries x 8 lines, where programme first scales better.

Recommendation: no route renames, no new 301s. Every fix below is navigation, internal linking or gating. This avoids churn on top of the 162-row map (235 lines in `dist/_redirects`).

## 4. Findings

### RC-01 (high, ia-route) `/ulkeler/` hub and 6 country pillars disappear in production while their children ship

- Where: `src/content/pages/pillars/index.md` (`dataGaps: [line-confirmation]`), and the pillars `ingiltere.md`, `irlanda.md`, `kanada.md`, `polonya.md`, `macaristan.md`, `cekya.md`.
- Problem: in a production build `/ulkeler/` and those pillars are skipped, but `/ulkeler/ingiltere/vize/`, `/ulkeler/ingiltere/yasam-maliyeti/`, `/ulkeler/polonya/vize/`, `/ulkeler/polonya/burslar/`, `/ulkeler/macaristan/vize/` and the flat comparisons (`/ulkeler/almanya-mi-italya-mi/`, `/ulkeler/polonya-macaristan-cekya-karsilastirma/`, `/ulkeler/okumak-icin-en-iyi-ulkeler/`, ...) are built. Their breadcrumb middle item "Ülkeler" / "Polonya" turns into plain text (Breadcrumbs.astro renders unbuilt crumbs as `<span>`), the footer "Ülke rehberleri" link drops out, and the pillar that should own "{ülke} eğitim danışmanlığı" (cluster plan rule 4) does not exist for 4 of 7 priority countries.
- Fix: remove `line-confirmation` from `pillars/index.md` and have the hub list only built pillars (filter through `resolveLink(path, true)`, as `destinations.ts` already does). For the six pillars, gate the unconfirmed line cards inside the page instead of the whole page (the page is a router; its lines can be hidden individually), or, if the page must stay gated, gate its child pages with it so no orphan subtree ships. No URL change.

### RC-02 (high, ia-route) No country entry point in the header or mobile menu

- Where: `src/data/nav.ts` `headerMain`, `headerMore`, `mobileMenu`.
- Problem: CG's stated priority is country led (İtalya, Almanya, Polonya, Macaristan, Çekya, İngiltere, Amerika) and 9 `/ulkeler/{ulke}/` pillars exist, but the nav is programme only. `/ulkeler/italya/` has 11 inbound pages, `/ulkeler/polonya/` 6, `/ulkeler/irlanda/` and `/ulkeler/kanada/` 1 each. Every competitor that ranks for country terms exposes countries in nav: IDP "Ülkeler" (6 country pillars), ELT "Ülkeler" submenu under each programme, ICES 25 country links under Üniversite, Atlas "Ülke Rehberi", Avrupa Göç `/almanya/`, `/italya/`. The live CG home also lists countries per line; the new site dropped that.
- Fix: add an "Ülkeler" dropdown to the header, built like the existing `details.nav-more`: the 7 priority countries with flags (from `COUNTRY_PRIORITY`), each linking `/ulkeler/{ulke}/` when built, else `/universite/{ulke}/`, plus "Tüm ülkeler" to `/ulkeler/`. Add the same as one row in `mobileMenu` (icon `globe`). To keep the desktop row from overflowing at the `xl` breakpoint, move "Work & Travel" into "Diğer" (it is the line furthest from the premium education focus); confirm this swap with the user first. No URL change.

### RC-03 (high, ia-route) Hakkımızda, İletişim, Nasıl çalışıyoruz and Ofisler are not in the header or footer

- Where: `src/components/chrome/Footer.astro`, `src/data/footer.ts`, `src/data/nav.ts`.
- Problem: in `dist/`, `/hakkimizda/` is linked from 1 page (`/ucretsiz-danismanlik/`), `/iletisim/` from 10, `/nasil-calisiyoruz/` mainly via the "Veliler için" anchor. The footer's "İletişim" column is a heading with NAP data, not a link to `/iletisim/`. For a premium consultancy, "who are you" is a trust page: EF has Hakkımızda in its 4-item nav, Avrupa Göç "Bizi Tanıyın" in nav, Academix a "Kurumsal" menu, ELT a "KURUMSAL" footer column, the live CG header has İletişim.
- Fix: add a footer column "Kurumsal" (or append to the Rehberler column): Hakkımızda `/hakkimizda/`, Nasıl çalışıyoruz `/nasil-calisiyoruz/`, Ofislerimiz `/ofisler/`, İletişim `/iletisim/`. Make the footer "İletişim" h3 a link to `/iletisim/`. Add "Hakkımızda" to `mobileMenu` under the line list. No URL change.

### RC-04 (medium, ia-route) City office pages are 3 clicks deep with 1 to 2 inbound links

- Where: footer "Şubeler" list (`Footer.astro`, `li.branch` rows are plain spans); `src/components/sections/ProofPanel.astro` line 36 (`officesHref = /iletisim/#ofisler` for every city pin on the Turkey map); `src/components/blocks/OfficeCards.astro` on `/iletisim/` (no link to `/ofisler/{slug}/`); `src/components/chrome/TopBar.astro` ("6 şehirde ofis, istersen online" is a `<span>`).
- Problem: `/ofisler/istanbul/`, `/ofisler/bursa/`, `/ofisler/antalya/`, `/ofisler/adana/` each have 1 inbound page, `/ofisler/izmir/` and `/ofisler/ankara/` 2. The research report lists "{şehir} yurtdışı eğitim danışmanlığı" x 6 as a local opportunity; Atlas (15 şube pages linked from home), Academix (18 şube) and ELT ("Şubeler" in the sticky bar) all link branch pages sitewide.
- Fix: link each footer branch row to `/ofisler/{slug}/`; set each map pin href in ProofPanel to `/ofisler/{slug}/` (keep the "Ofisler" heading link to `/ofisler/`); add a "Ofis sayfası" link per card in OfficeCards; wrap the top bar office text in `<a href="/ofisler/">`. Pages stay noindex until verified, the links cost nothing. No URL change.

### RC-05 (medium, bug) Home country tiles link to a single line, and the line filter does not change the link

- Where: `src/components/sections/defaults.ts` `homeDestinations` (`hrefLine`), `src/components/sections/destinations.ts` line 71, `src/scripts/filter.ts`.
- Problem: the İtalya tile is tagged "Dil okulu, Üniversite, Yüksek lisans" but always opens `/universite/italya/`; Amerika opens `/yuksek-lisans/amerika/`, İngiltere `/dil-okullari/ingiltere/`. With the "Yüksek lisans" filter chip active, clicking İtalya still opens the lisans page, because `filter.ts` only hides `li` items and never touches `href`. The pillars that exist for exactly this "which line in this country" choice (`/ulkeler/italya/`, `/ulkeler/almanya/`, `/ulkeler/amerika/`) get no link from the home grid. IDP's country tiles open the country pillar.
- Fix: in the "Hepsi" state link a multi-line tile to `/ulkeler/{ulke}/` when that pillar is built (strict `resolveLink`), else keep `hrefLine`. Render `data-href-{mockKey}` on each tile for every shown line, and in `filter.ts` set `a.dest.href` to the matching `data-href-*` when a line chip is active, restoring the default on "Hepsi". No URL change.

### RC-06 (medium, ux) The lane chooser has no way into the chosen line

- Where: `src/components/sections/LaneChooser.astro` (home `#yolunu-sec`), `.poll-detail` blocks.
- Problem: each option opens a detail with one link, "Bu yolu danışmana sor" (`#soru`). There is no link to `/universite/`, `/dil-okullari/`, etc., and the country names in `.pd-places` ("İtalya, Almanya, Polonya, ...") are plain text. On competitor homes the programme block is the main navigation (Avrupa Göç programme cards to `/programlar/{x}/`, ELT programme sections, EF categories). The phone user who picks "Üniversite" has to open the menu to go further.
- Fix: add a secondary text link per option, "{Hat} sayfasına git", to the line's `hubPath` (from `lines.json`), next to the existing ask link; render `.pd-places` country names as links to `/{hat}/{ulke}/` when built. Keep the ask link as the primary action. No new copy blocks, so the low-text phone layout stays.

### RC-07 (medium, content) Home links almost none of the cluster content and hides the best tool

- Where: home `#ilgili` "Görüşmeden önce kendin bak" (`src/content/pages/core/home.md` related cards).
- Problem: the home links 3 tools and 1 guide. `/araclar/butce-hesaplama/` is gated in production, so production shows 2 tools + 1 guide. The YKS tercih robotu (Avrupa Göç's flagship, in its nav and footer as "YKS Tercih Robotu") has 4 inbound pages and is not on the home. None of the Italy/Germany P0 cluster pages is linked from the home; Avrupa Göç has a "Almanya ve İtalya'da en çok sorulanlar" block with 6 direct links, ELT a "Bilgi Bankası" per programme.
- Fix: tools row = YKS ile Almanya tercih robotu, Almanya NC hesaplama, Uygunluk kontrolü, plus Dil okulu fiyat hesaplama once the price matrix lands. Below it add one compact chip row (links only, no body text) "En çok okunanlar": `/universite/italya/`, `/universite/almanya/`, `/ulkeler/almanya/bloke-hesap/`, `/ulkeler/italya/vize/`, `/universite/polonya/tip/`, `/ulkeler/almanya-mi-italya-mi/`.

### RC-08 (medium, ux) Destinations sit 7th on the home; competitors put the country/programme choice 2nd or 3rd

- Where: `src/templates/HomePage.astro` section order, `#ulkeler` after `#gidenler`.
- Problem: on phone the "Nereye gitmek istersin?" grid comes after ticker, chooser, proof map, process and reviews, i.e. many screens down. Avrupa Göç ("Hangi ülkede okumak istiyorsun?" 3rd), IDP (countries 5th but search in hero), EF (destinations 3rd) and ELT (programmes 2nd) expose the choice early.
- Fix: move `DestinationGrid` directly after the lane chooser (before `ProofPanel`). Order change only, no restyle, motion and components untouched.

### RC-09 (medium, copy) Home eyebrow and H1 repeat the same keyword; H1 is twice competitor length

- Where: `src/content/pages/core/home.md` (`h1`), `src/components/sections/Hero.astro` line 99 (eyebrow `p.cg-eyebrow`).
- Problem: the eyebrow says "Yurtdışı eğitim danışmanlığı", then the H1 starts "Yurtdışı eğitim danışmanlığı: ...", rendered as 4 white `.hl` lines on desktop (user's screenshot). Competitor home H1s are 4 to 6 words.
- Fix: keep the keyword in the H1 but drop the duplicate: render the eyebrow inside the H1 as an unhighlighted block span, `<h1><span class="cg-eyebrow">Yurtdışı eğitim danışmanlığı</span><span class="hl">Gidenlerden dinle, planını birlikte yazalım.</span></h1>`, and remove the separate `<p class="cg-eyebrow">` on home. Title tag already carries the term. The highlight drops to 2 to 3 lines.

### RC-10 (medium, content) No price route survives in production; competitors lead with price

- Where: `src/content/pages/fiyatlar/*.md`, `dil/*-fiyatlar.md`, `araclar/dil-okulu-fiyat-hesaplama.md` (all `dataGaps: ["price-matrix"]`).
- Problem: all 14 price pages and the language school price calculator are dropped in production. Atlas's first menu is "Fiyat Bilgileri", Academix links "2026 Yurtdışı Dil Okulu Fiyat Listeleri" from home, Positively Languages has "Fiyat Teklifi Hesaplayın", EF shows "from" prices; the research found no competitor with a week + city + accommodation calculator, which is CG's clearest differentiator.
- Fix: treat the client price matrix as a launch blocker for the dil okulu line. Once it exists, add a "Fiyatlar" link inside the Dil okulu hub hero and the tools row (RC-07). No route change; the routes already exist.

### RC-11 (low, ia-route) Footer "Rehberler" column ignores the country priority and mislabels a link

- Where: `src/data/footer.ts` `footerGuides`.
- Problem: "İngiltere'de dil okulu fiyatları" links `/dil-okullari/ingiltere/` (not the price page `/dil-okullari/ingiltere/fiyatlar/`), so the anchor text promises prices the page does not hold. The column has no Italy page (priority 1), and gives sitewide links to IELTS and ABD YL instead of the P0 clusters.
- Fix: replace with İtalya'da üniversite `/universite/italya/`, Almanya'da üniversite `/universite/almanya/`, Polonya'da üniversite `/universite/polonya/`, YKS tercih robotu `/araclar/yks-ile-almanya-tercih-robotu/`, Ülke rehberleri `/ulkeler/` (after RC-01), Veliler için. If the İngiltere row stays, point it at `/dil-okullari/ingiltere/fiyatlar/` with the label kept, and fall back to "İngiltere'de dil okulu" + `/dil-okullari/ingiltere/` when the price page is not built.

### RC-12 (low, ux) Mobile menu has no Sınav hazırlık row

- Where: `src/data/nav.ts` `mobileMenu`.
- Problem: desktop shows Sınav hazırlık under "Diğer"; the mobile menu does not list it, so on phones `/sinavlar/` (10 pages, IELTS/TOEFL/IMAT/TOLC) is reachable only from the footer. Academix and ELT keep exam prep in the main menu.
- Fix: add `{ label: 'Sınav hazırlık', line: 'sinav', icon: 'clipboard-check' }` after Diploma & sertifika.

### RC-13 (low, ux) Araçlar and Blog never show as the current section

- Where: `src/data/nav.ts` `headerMain` (entries without `line`), `Header.astro` `aria-current` check.
- Problem: on `/araclar/*` and `/rehber/*` no nav item is marked current (checked in `dist/`: only line pages get `aria-current="page"`). `lines.json` already defines `arac` and `rehber`.
- Fix: give the two entries `line: 'arac'` and `line: 'rehber'`, and make sure those templates pass `program` = `arac` / `rehber` to `BaseLayout`.

### RC-14 (low, copy) One section, three names: Blog, Rehber, Rehberler

- Where: `nav.ts` label "Blog" for `/rehber/`; breadcrumb "Rehber" on 22 pages; footer column "Rehberler"; hub H1 "Yurtdışında okumak rehberi".
- Problem: the label changes between nav, breadcrumb and footer. Competitors split it (Avrupa Göç Blog + Rehberler, ELT BLOG + Bilgi Bankası) or use one word.
- Fix: pick one word for the visible label. "Rehber" matches URL, breadcrumb and H1 with no other edits; "Blog" was a user decision on 2026-11-04, so ask the user. No URL change either way.

### RC-15 (low, copy) Araçlar hub is titled "üniversite" but holds a language school tool

- Where: `src/content/pages/araclar/index.md` (title and H1 "Yurtdışı üniversite hesaplama araçları").
- Problem: one of the five cards is "Dil okulu fiyat hesaplama aracı".
- Fix: H1 "Hesaplama araçları: NC, YKS tercih, bütçe ve dil okulu fiyatı", title "Yurtdışı eğitim hesaplama araçları | Campus Global" (not the bare home head term, so K15 still holds).

### RC-16 (low, content) No review or student story route

- Problem: Academix (395 öğrenci + 223 danışman yorumu), ELT (330 "gidenler anlatıyor"), ICES (`/yorumlar`) rank story pages per school and country. CG stories live only in components and are all samples.
- Fix: none now. When real consented stories exist (Phase 2 in the IA plan), add `/gidenler/` with `/gidenler/{ulke}-{hat}/` entries linked from each line/country page. New route, no 301 needed.

## 5. What CG already does better than the field

- One sticky bar (Ara | WhatsApp | Ücretsiz danışmanlık) like ELT's, and WhatsApp in the hero; EF, Academix and Positively have no WhatsApp at all.
- Short forms (side form on home) versus EF 10 fields, ICES 8.
- Calculators (NC, YKS robot, uygunluk): among the outside competitors only ELT (NC) and IDP (cost) have anything similar; Avrupa Göç is the sister site with the same tools.
- Consistent, shallow, hierarchical URLs with a complete 301 map; competitors mix flat keyword slugs and legacy paths.
- Google review cards and the Turkey office map as trust signals; of the sites checked only Avrupa Göç also shows Google reviews on the home, and Academix shows a self-declared 4.9 with no source.

## 6. 301 impact

None of the findings changes a URL. RC-16 adds new routes later. The 162-row redirect map stays as is.

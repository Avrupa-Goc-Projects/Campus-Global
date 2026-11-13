# UX audit (airbnb-ux lens): Campus Global Astro preview

Date: 2026-11-04. Mode: Audit (implemented UI vs. principles). Report only, no project files edited.

Scope: `/`, `/universite/`, `/universite/italya/`, `/ulkeler/italya/`, `/rehber/yurtdisinda-tip-okumak/`,
`/araclar/yks-ile-almanya-tercih-robotu/`, `/araclar/`, `/iletisim/` on http://localhost:8942/.

## How this was checked (evidence, and what was not checked)

- Read the screenshots in `scratchpad/ux-shots` (desk-*, phone-*, user-feedback-hero.png).
- Fetched every page with curl and extracted the H1/H2/H3 outline, section order and visible text.
- Measured page height, H1 line count (`.hl` client rects) and hero CTA position by loading each page in a
  390px and a 1440px same-origin iframe inside Claude in Chrome (the user's Chrome). Numbers below come
  from that run.
- Read the templates and chrome: `src/templates/{DetailPage,GuidePage,ToolPage,ContactPage}.astro`,
  `src/components/chrome/{Header,Footer,MobileMenu,TopBar,StickyBar}.astro`, `src/components/sections/{Hero,ProofStrip}.astro`,
  `src/components/blocks/Facts.astro`, `src/data/{nav,footer}.ts`, `src/content/pages/uni/italya.md`, `src/content/pages/pillars/italya.md`.
- Competitor comparison: WebFetch summaries of the live campusglobal.com.tr home, avrupagoc.com home and
  /italya/, and idp.com/turkey. These are model summaries of the pages, not a manual walkthrough; treat
  the competitor details as indicative.
- Not checked: interactive behaviour (story player, chooser, form validation), production build output
  (statements about production come from reading the gate code, not from a production build).

### Measured page lengths

| Page | 390px height | phone screens (844px) | H1 lines at 390 | H1 lines at 1440 |
|---|---|---|---|---|
| `/` | 9 983 px | 11.8 | 5 | 4 |
| `/universite/` | 12 108 px | 14.3 | 4 | 3 |
| `/universite/italya/` | 16 535 px | 19.6 | 4 | 3 |
| `/ulkeler/italya/` | 11 963 px | 14.2 | 3 | 3 |
| `/rehber/yurtdisinda-tip-okumak/` | 12 933 px | 15.3 | 4 | 3 |
| `/araclar/yks-ile-almanya-tercih-robotu/` | 10 840 px | 12.8 | 5 | 3 |
| `/araclar/` | 6 900 px | 8.2 | 2 | - |
| `/iletisim/` | 8 560 px | 10.1 | 2 | - |

Section heights at 390px on `/universite/italya/`: hero 553, proof strip 215, facts 383, chooser+form 1164,
"İtalya'ya özel olanlar" 1896, prose body 4767, process 1674, cost table 941, FAQ 820, related 788, lead form 1471.

## 1. Primary user job

- Student (17-25): "Show me that people like me went to this country/program, and tell me the next step"; the job ends in a call request or WhatsApp.
- Parent: "Can I trust this agency with my child's plan and money?"; ends in a call request, often via the Veliler path.
- Researcher (SEO landing on a guide or tool): "Answer my specific question (tıp, NC, YKS), then show me what to do next."

One conversion action site-wide: "Ücretsiz danışmanlık al" (form) with WhatsApp/phone as the secondary path.

## 2. Current UX problems (ranked)

### High

**H1. Long SEO H1s stacked in white highlight boxes (all heroes).** Home H1 is 4 lines at 1440 and 5 at 390,
each line in its own white `.hl` box (user screenshot). The home eyebrow "Yurtdışı eğitim danışmanlığı"
repeats the first three words of the H1 directly above it. Tool H1 is 5 lines at 390; guide 4 lines.
The largest element on screen carries the keyword, not the promise.

**H2. Country pages show stories and proof that are not about the country.** `/universite/italya/` and
`/ulkeler/italya/` set `stories: [veli]`, so the rail shows only "Veli gözüyle" + "Sıra sende" and the desktop
player shows a generic parent face. The proof strip on `/universite/italya/` lists "Ece K. TU München kabulü"
and "Elif S. Hollanda lisans kabulü": a Germany and a Netherlands result on the Italy page. Root cause:
`src/content/stories/` has no Italy, Poland, Hungary or Czechia story at all (files: de, gb, ie, mt, nl, us, veli, yaz),
while those are CG's top-priority countries. The home rail order is Almanya, Malta, İngiltere, Yaz okulu,
Hollanda, İrlanda, Amerika, Veli: priority #1 İtalya is absent. Avrupa Göç's /italya/ page (per the WebFetch
summary) shows only Italy-specific student testimonials; this is the bar the user is comparing against.

**H3. Designed empty states are missing for the production gate (no samples).** `getVisibleStories()` and
`showSamples()` drop every sample in production, so:
- every inner hero loses its rail and player, and the hero grid `lg:grid-cols-[minmax(0,1fr)_340px]` keeps an
  empty 340px column (already visible on the guide and `/araclar/` screenshots: text left, blank right);
- `ProofStrip` falls back to a white box containing only the "ICEF IAS #7081" pill (preview already shows this
  84px near-empty strip on `/ulkeler/italya/`), duplicating the ICEF line in the hero trust row right above.

**H4. Phone pages are far longer than the mock's "photo-led, low-text" phone layout.** `/universite/italya/` is
19.6 phone screens; its prose body alone is 4 767px (5.6 screens) of uncollapsed text, then process (1 674px)
and lead form (1 471px). `/universite/`, `/ulkeler/italya/` and the tıp guide are 14-15 screens. The user
explicitly rejected long phone pages.

**H5. Duplicated sections on the Italy pages (same topic told 3-4 times).**
- `/universite/italya/`: the exam question appears as the facts tile "Sınav", the chooser "Hangi değerlendirme
  yoluna yakınsın?" (Sınavlı / İngilizce tıp / Sınavsız), the topic card "Sınav mantığı: TOLC, CEnT-S, IMAT", and
  the prose H2 "İtalya'da üniversite okumak için hangi sınava girilir" (plus FAQ). "Sonraki adım" prose H2, the
  related cards and the lead form are three consecutive "next step" blocks. "İtalya için adım adım" and
  "İtalya'yı adım adım derinleştir" reuse the same phrase.
- `/ulkeler/italya/`: the five topic cards (Öğrenci vizesi, Yaşam maliyeti, Burslar, Varışta idari adımlar,
  Öğrenciyken çalışma) are followed by prose H2s on the same topics (Vize ve mali kanıt, Bütçe ve burs, Varıştan
  sonra); the chooser "Hangi yol seni ilgilendiriyor?" is followed by prose "Eğitim yolları ve sınavlar" listing the same paths.

**H6. Navigation IA hides the country axis and orphans core pages.**
- Header (`src/data/nav.ts` headerMain) has 8 flat items + "Diğer" + CTA; no "Ülkeler". `/ulkeler/` is reachable
  only from one footer link ("Ülke rehberleri"), which `footer.ts` notes is dropped in production. Avrupa Göç
  and IDP Türkiye both put "Ülkeler" in the top nav (per WebFetch summaries).
- No chrome link anywhere to `/iletisim/`, `/hakkimizda/` or `/ofisler/` (checked: header, mobile menu and footer
  hrefs on the home HTML). The footer "Şubeler" column renders city/district as plain `<span>`s, not links to the
  7 existing `/ofisler/<city>/` pages. Footer also has no `/araclar/` or `/rehber/` link.

### Medium

**M1. `/ulkeler/italya/` and `/universite/italya/` look like the same page.** Same hero layout, same parent story,
same "İtalya'ya özel olanlar" heading, same "İtalya için adım adım", "İtalya hakkında sorulanlar", "İtalya için
planını yazalım". A visitor cannot tell the country hub from the university page.

**M2. Tool page: the hero CTA competes with the tool.** On `/araclar/yks-ile-almanya-tercih-robotu/` the filled
"Ücretsiz danışmanlık al" sits above the robot (robot top at 655px on phone, 786px desktop). The section H2
"YKS puanınla Almanya'da hangi üniversitelere gidebilirsin?" repeats the H1 question. Copy conflict: `/araclar/`
says "sonucu görmek için kişisel bilgi vermen gerekmez", the robot says "Liste kilitli. Formu doldur, hepsi açılsın."

**M3. `/araclar/` hub: tools sit below a second hero.** The hero (with a danışmanlık CTA) is followed by a second
mint panel holding the 5 tool cards (the `RelatedCards` "ilgili" block), each with the generic label "Sayfaya git";
5 cards in a 4-column grid leave an orphan row. The H1 "Yurtdışı üniversite hesaplama araçları" excludes the
"Dil okulu fiyat hesaplama aracı" that is on the page.

**M4. `/iletisim/` has three lead paths and two forms.** Hero CTA, the chooser "Seni nasıl arayalım?" with its own
"Seni arayalım" form, and the full LeadForm at the bottom. "Bize ulaşmanın dört yolu" (facts) and the chooser
list the same four channels. Offices block (1 771px on phone) repeats the same phone and hours six times and
shows 5 "[veri: adres]" chips; its lead "Şu an doğrulanmış adres yalnızca Ankara için var; diğer ofislerin adresi
eklenecek." is built in `ContactPage.astro` lines 53-58 and is not gated, so it ships to production. Sample story
rail, sample proof strip and program cards ("Görüşmeden önce göz at") add noise to a contact page.

**M5. Guide: no table of contents and an empty right column.** `/rehber/yurtdisinda-tip-okumak/` has 13 H2s in a
46rem column (`GuidePage.astro` `max-w-[46rem]`), leaving about 40% of the desktop width blank; there is no
"Bu sayfada" list on any page (0 matches). Phone length 15.3 screens.

**M6. Mixed breadcrumb hierarchy.** `/rehber/italya-ogrenci-vizesi-evraklari/` shows "Ana sayfa > Rehber > İtalya
öğrenci vizesi > Vize evrakları" where crumb 3 links to `/ulkeler/italya/vize/`; the trail jumps from the Rehber
tree into the Ülkeler tree.

**M7. Facts tiles used for words, and an empty cell.** `Facts.astro` renders `stat-num` big type; on
`/universite/italya/` the "numbers" are "Portal", "Universitaly", "Sınav", "DSU"; on `/ulkeler/italya/` only 3
items exist so the 4-column `dl.stats` shows an empty tinted 4th cell (screenshot desk-ulkeler-italya).

**M8. Cost table is all placeholders while the prose has sourced numbers.** "İtalya bütçesi, kalem kalem" shows
five "[veri: ...]" values; 900px above it the prose cites Bologna 157,04 euro and ER.GO 7.171,11 euro.

**M9. Proof repeated on the same page.** Home: "12.500+ öğrenci · 4,9" in the hero, the full "Kanıt panosu"
(12.500+, %96, 4,9, 6 ofis), then `cg-mini` "Göndermeden önce, arkanda kimin olduğunu bil" with the same figures
again before the form. "IAS #7081" appears 3-7 times per page (topbar, hero trust, strip pill, cg-mini, process
parent box, footer).

### Low

**L1.** Header label "Blog" points to `/rehber/`, whose H1 is "Yurtdışında okumak rehberi", breadcrumb "Rehber",
footer "Rehberler". **L2.** Mobile menu omits Sınav hazırlık, Ülkeler, İletişim, Ofisler. **L3.** `/universite/`
"Önce yolunu seç" prose (1 680px on phone) is a link wall that repeats the chooser and the destination grid above
it. **L4.** Home on phone has two forms (QuestionForm next to the lane chooser, LeadForm at the end), 1 275 + 1 427px.
**L5.** FAQ `content/faqs/core/ne-kadar-surede-donuyorsunuz.json` says "iletişim sayfasındaki telefon" and is
shown on the contact page itself.

## 3. Relevant Airbnb principles (and how they map)

- Content first, chrome stingy (`adaptation-playbook.md` 1.2): the photo and the story are the decision material.
  CG mapping: the H1 highlight boxes and repeated badges are chrome competing with the story rings; shorter H1,
  fewer repeats.
- One primary CTA per screen (`adaptation-playbook.md` 1.2, `visual-design-system.md` #10): on the tool and
  `/araclar/` pages the tool is the primary action; danışmanlık drops to secondary.
- Progressive disclosure, short first (`adaptation-playbook.md` 1.3; `listing-detail.md` #7 "show more"):
  collapse long prose on phones; keep it in the DOM for SEO.
- Web/mobile parity of meaning, different mechanics (`adaptation-playbook.md` 1.4; `listing-detail.md` #4 bottom
  sticky bar): the existing `.mbar` already does this right; keep it.
- No dead ends (`adaptation-playbook.md` 1.9): but also no triple dead-end stacks ("Sonraki adım" + related + form);
  one next step per page end.
- Trust signals small, sparse and verifiable (`adaptation-playbook.md` 1.5): ICEF once in the topbar and once in
  context, with the verify link; not 5-7 times.
- Breadcrumbs only where the tree is real (`navigation-ia.md` #9): CG does have a real tree (line > country >
  topic), so keep breadcrumbs, but each trail must follow one tree.

## 4. Patterns that should NOT be used here

- Search-first IA (`navigation-ia.md` #1): CG has about 260 pages in two clear axes (program, country); a search
  pill would be noise. Use program and country menus instead.
- Marketplace trust stack (Superhost-style badges, verification layers, `adaptation-playbook.md` sec. 3): CG has
  one real credential (ICEF IAS) and Google reviews; more badges would read as fake.
- Review-score inflation mechanics: do not add star badges on every card; the Google review cards the user liked are enough.
- Heavy multi-step checkout: the lead form must stay 4 short fields; no "review and confirm" step.
- Bottom tab bar: a content site with one conversion does not need app-style tabs; the existing `.mbar` is right.

## 5. Recommended adaptation (remove first, then add)

### Home `/`
Remove: the eyebrow when it repeats the H1 start; `cg-mini` (the proof panel already sits above); one of the two
phone forms (collapse the QuestionForm until a lane is chosen on phone).
Change: H1 to max about 45 characters, 2 lines desktop, for example "Gidenlerden dinle, planını birlikte yazalım."
with "Yurtdışı eğitim danışmanlığı" kept as the eyebrow (the keyword stays in title/eyebrow/lead). Reorder the
rail by country priority: İtalya, Almanya, Polonya, Macaristan, Çekya, İngiltere, Amerika, then dil/yaz/veli.
Add: preview sample stories `it_lisans`, `pl_lisans`, `hu_lisans`, `cz_lisans` in `src/content/stories/` (same
schema and sample flag) so the priority countries have rings.

### Line hub `/universite/`
Remove: the "Önce yolunu seç" + "Ülkelere göre üniversite rehberleri" link walls as standalone prose; fold the
per-country links into the "Nereye gitmek istersin?" tiles (each tile: country page + 2-3 sublinks) or into a
collapsed "Tüm üniversite rehberleri" disclosure. Keep: chooser, destination grid, process, Google proof.

### Country line page `/universite/italya/`
Remove: the facts block (word "numbers") or rewrite it as 4 real figures (e.g. "%20 fazla ön kayıt", "30 Kasım
vize son günü", "157 euro Bologna sabit harç", "7.171 euro ER.GO bursu", all already sourced in the prose);
the prose H2 "hangi sınava girilir" (covered by chooser + topic card + FAQ); the prose "Sonraki adım" H2.
Change: rail and player to Italy stories only; when a page has fewer than 2 stories matching its `country`,
hide the rail and use the fallback in "Shared" below. Filter `ProofStrip` results by the page's country (pass
`country` to `<ProofStrip>`, keep only results whose `flag` matches; show stats only when no result matches).
Fill the cost table from the sourced prose numbers or drop it and link `/ulkeler/italya/yasam-maliyeti/`.
Rename related to "İtalya rehberleri" (drop the second "adım adım").
Add: on phone, clamp `ProseBody` after the first section with a "Devamını oku" button (content stays in the DOM).
Target: 10 phone screens or fewer.

### Country pillar `/ulkeler/italya/`
Make it a country hub, not a second university page: hero followed directly by 4 photo tiles for the paths
(Lisans, Yüksek lisans, Dil okulu, Sertifika) linking to the line pages, then country-wide topics as link cards
(Vize, Yaşam maliyeti, Burslar, Codice fiscale, Çalışma) that link to the child pages. Remove the duplicate prose
H2s that restate the cards, the empty-proof strip, and the duplicated process block (link to the line page's
process instead). Give Facts 4 items or let the grid size to its count.

### Guide `/rehber/yurtdisinda-tip-okumak/`
Add a sticky "Bu sayfada" TOC (H2 list) and a compact CTA card in the empty right column from `lg`; on phone, a
collapsed "Bu sayfada" disclosure under the hero. Shorten H1 to 2 lines ("Yurtdışında tıp okumak: 5 ülke
karşılaştırması"). Keep the comparison table high; it is the page's answer.

### Tool `/araclar/yks-ile-almanya-tercih-robotu/`
Pass `cta={{ label: 'Puanını gir', href: '#tercih-robotu' }}` to the Hero in `ToolPage.astro` (or drop the hero CTA
row on tool pages) so the robot is the only primary action above the fold. Drop the section H2 that repeats the
H1. Align copy: `/araclar/` card and lead should say what is free without data (first results) and what needs the
form (full list).

### Tools hub `/araclar/`
Move the 5 tool cards into the hero area (or directly under it without a second panel), replace "Sayfaya git" with
action labels ("NC'ni hesapla", "Robotu aç", "Ülkeleri gör", "Bütçeni çıkar", "Fiyatı gör"), use a 3-column or
5-column grid without an orphan, rename H1 to cover all tools (e.g. "Ücretsiz yurtdışı eğitim araçları").

### Contact `/iletisim/`
One form only: keep the chooser as the 4 channels (Ara, WhatsApp, Ofis, Online) and drop the "dört yolu" facts
block; drop either the chooser's QuestionForm or the bottom LeadForm. Show offices as a compact grid
(city, district, "Yol tarifi" or "Adres için ara"), phone and hours once above the grid. Gate the "adresi
eklenecek" lead to preview only. Remove the sample rail, sample proof strip and program cards from this page.

### Shared (chrome and templates)
- Header: add "Ülkeler" (dropdown: the 7 priority countries + "Tüm ülkeler") once `/ulkeler/` is confirmed for
  production; rename "Blog" to "Rehber". Option to reduce load: group the 6 program links under "Programlar"
  (Avrupa Göç model) so the bar reads Programlar, Ülkeler, Araçlar, Rehber, Veliler + CTA. This is an IA change,
  not a restyle; confirm with the user since mock C had the flat list.
- Mobile menu: add Ülkeler, Sınav hazırlık, İletişim/Ofisler.
- Footer: link "Şubeler" rows to `/ofisler/<city>/`; add a "Kurumsal" mini list (Hakkımızda, İletişim, Nasıl
  çalışıyoruz, Araçlar).
- Hero without stories: when `stories.length === 0`, render a single-column hero (no empty 340px column) or a
  designed fallback card in that column (country or line photo with one Google review card), so production heroes do not look unfinished.
- `ProofStrip` fallback: render nothing instead of the ICEF-only box.
- ICEF: topbar + footer + one contextual mention per page.
- Breadcrumbs follow one tree: for the Italy visa sub-guides use "Ana sayfa > Ülkeler > İtalya > Vize > Evraklar"
  (URLs can stay where they are for SEO).

## 6. Final recommendation (developer version)

1. Shorten every H1 to 2 lines desktop / 3 lines phone; keyword moves to title, eyebrow and lead; remove eyebrow repeats.
2. Country pages show only that country's stories and results; add Italy/Poland/Hungary/Czechia sample stories; reorder the home rail by priority.
3. Design the no-story and no-proof states (single-column hero or fallback card; no ICEF-only strip).
4. Cut duplicates on country pages (facts, prose repeats, triple next step) and clamp prose on phone; target 10 phone screens.
5. Add "Ülkeler" to nav, link İletişim/Hakkımızda/Ofisler from the chrome, rename "Blog" to "Rehber".
6. Tool pages: tool is the primary action; `/araclar/` puts tools first with action labels.
7. Contact page: one form, one channel list, compact offices, no internal notes in production copy.
8. Guides: sticky TOC + CTA card in the empty right column.

What stays unchanged and why: mock C motion, story rings and autoplay player (the user liked them; only their
data changes); the Google review cards and the Turkey office map; the logo-assembly process section (keep, but
it should appear once per page); the phone `.mbar` bottom bar (already the right mobile mechanic); Figtree and the
teal/red palette; the 4-field lead form; breadcrumbs (CG has a real tree).

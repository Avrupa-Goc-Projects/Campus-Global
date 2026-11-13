# UX review: lead decisions (Sally chairs)

Date: 2026-11-04. Inputs: `sally-visual.md` (V*), `ux-audit.md` (UX-*), `routes-vs-competitors.md` (RC-*), `copy-placeholders.md` (CP-*), the user's hero screenshot and the `ux-shots/` set. The lead re-checked the key facts in source before deciding: `.hl` CSS (`src/styles/global.css:159`, same as mock C), `Hero.astro` grid and eyebrow/pill logic (lines 97-101), `ProofStrip.astro` fallback branch (lines 46-55), the story files (no İtalya, Polonya, Macaristan or Çekya story; `uni/italya.md` and `pillars/italya.md` use `stories: [veli]`), the home grid (16 tiles, `.dest-grid` 5 columns at lg), `CostTable.astro` (production drops gap rows), `ContactPage.astro:53-58` (office lead not gated). No project file was edited.

Guardrails for every item: keep mock C (Figtree, motion, rings, autoplay player, white `.hl` on the H1, pale teal panels, red CTA, review cards, office map, logo assembly). No new fonts, no dark slabs, no broad restyle.

## 1. Diagnosis in one paragraph

The "things behind the font" are the white `.hl` boxes. Their CSS is unchanged from mock C; the overnight SEO pass made the H1s long (home 74 chars, 4 boxes; median 57; mock 29 to 47). Long H1s turn the mock's 2-line sticker into a jagged white staircase that reads as a smudge on teal-50. The colour noise around it comes from preview-only material: amber `[veri: ...]` chips (1,847 on 265 pages), a black "örnek" badge on every ring, the "koşullu" chip, plus a neon teal-400 used as large surfaces. The second class of "nonsense" is broken-looking states: an empty 340px hero column on 169 pages, a white strip that holds only an ICEF pill, grey empty cells in Facts, orphan cards, and Italy pages whose only story is a generic parent while the strip shows Munich and Holland results.

## 2. Dedupe map

| Merged item | Sources |
|---|---|
| A1 H1 split, kicker + short highlighted hook | V1, V16, UX-H1, RC-09, CP-01, CP-02, CP-08, CP-09, CP-15 (spelling part), RC-15, UX-M3 (H1 part) |
| A2 `.hl` alignment, radius, H2 highlights | V2, V3 |
| A3 Gap chips behind `?gaps=1` | CP-05, V14 (koşullu), CP-04 (player part), UX-M4 (office lead part) |
| A4 One "örnek" label per block | V14, CP-11 |
| A5 Proof strip | V4, UX-H3 (strip part), CP-07, V5, CP-06 (country filter part), UX-H2 (strip part) |
| A6 Stories: relevance, rail/player gating, sample text | UX-H2, CP-03, CP-04, V13 |
| A7 Hero right column without player | V6, UX-H3 (hero part) |
| A8 Long body desktop balance | V7, UX-M5 (desktop part) |
| A9 Grid orphans and empty cells | V8, V9, V10, UX-M7 (grid part), CP-14 (facts part) |
| A10 Stacked mint slabs, tools block | V11, UX-M3, RC-07 (tool swap only) |
| A11 Section spacing | V12 |
| A12 Colour: teal-400 large surfaces | V15 |
| A13 Small copy and bug fixes | CP-10, CP-14, UX-L5, UX-M2, UX-M8, CP-13 (values), RC-11/CP-16 (label and relink only), RC-13, RC-05 (chip filter bug), UX-M4 (office lead) |
| N1 to N12 | needs approval, section 4 |

## 3. Apply now (fully specified)

### A1. Hero H1: small kicker line plus a 2-line highlighted hook
- `src/components/sections/Hero.astro`: derive the split from the existing `h1` string, no new frontmatter field.
  ```ts
  const m = h1 ? h1.match(/^(.{8,60}?[:?])\s+(.+)$/s) : null;
  const kicker = m ? m[1].replace(/:$/, '') : null;
  const hook = m ? m[2].charAt(0).toLocaleUpperCase('tr') + m[2].slice(1) : h1;
  ```
  Render: `<h1 id="hero-title" class="h1">{kicker && <span class="h1-kw">{kicker}<span class="sr-only">{kicker.endsWith('?') ? ' ' : ': '}</span></span>}<span class="hl">{hasH1Slot ? <slot /> : hook}</span></h1>`. When `kicker` is set, do not render the home eyebrow `<p class="cg-eyebrow cg-hero-eyebrow">` nor the inner `<p class="pill mb-4">`. The full SEO text stays inside the `<h1>`.
- `src/styles/global.css` (components layer, after `.h1`): `.h1-kw { display:block; margin-bottom:0.45rem; font-size:clamp(0.9375rem, 0.85rem + 0.4vw, 1.25rem); line-height:1.3; font-weight:750; letter-spacing:0; color:var(--color-teal-800); }`
- Copy rule for every `h1` in `src/content/pages/**`: format `<kicker>: <hook>` (or `<question?> <hook>`). Kicker keeps the head term. Hook 26 to 42 characters, 2 lines at 1440px, ends with `.` or `?`. No hook reused on another page.
- Exact rewrites: apply the 20-row table in `copy-placeholders.md` lines 55-76 (kicker + big line), written into `h1` as `Kicker: Big line`. Home: `Yurtdışı eğitim danışmanlığı: Gidenlerden dinle, sonra kendi planını yap.` (the hook is the mock C H1 verbatim). `/araclar/butce-hesaplama/` kicker spelled `Yurtdışında üniversite okumanın maliyeti`.
- Grammar fixes in kickers (CP-08): `/ulkeler/almanya/` `Almanya üniversite danışmanlığı`; `/universite/almanya/basvuru/` `Almanya üniversite başvurusu`; `/universite/italya/basvuru/` `İtalya üniversite başvurusu`; `yl/italya-mimarlik` `İtalya’da mimarlık yüksek lisansı`; `/ulkeler/polonya/` `Polonya eğitim danışmanlığı`; `/ulkeler/cekya/` `Çekya eğitim danışmanlığı`; `Uni assist nedir?` to `uni-assist nedir?`; the dangling `...ücretsiz üniversite eğitimi veren ülkeler: koşullarıyla` gets hook `Koşulları ülke ülke burada.`
- `/araclar/` H1: `Yurtdışı eğitim hesaplama araçları: Görüşmeden önce kendin hesapla.` (title unchanged).
- Spelling: the 3 H1s with `Yurt dışı` (`/rehber/cocugumu-yurtdisinda-okutmak/`, `/araclar/butce-hesaplama/`, `/ulkeler/yurtdisinda-en-ucuz-universite/`) use `Yurtdışı`/`Yurtdışında`.
- Remaining pages: the fixer runs a one-off script over `src/content/pages/**/*.md` that applies the regex and lists every hook over 42 characters, every page without a split whose H1 is over 42 characters, and every duplicated hook. Each listed hook is rewritten from that page's own `lead` under the rule above (the 4 country hubs sharing `yolunu seç, takvimi kur.` each get their own). Add the same check as a warning (not a failure) to `scripts/check-seo.mjs`.

### A2. Highlight box details
- `global.css`: `.hl { border-radius: 0.2em; }` (was 0.26em) and `.h1 .hl, .h2 .hl { margin-inline-start: -0.2em; }` so the glyphs line up with eyebrow, lead and CTA.
- Only the H1 and the process H2 (`#how-title`) keep `.hl`. `TopicCards.astro:28` default `highlight = false`; `OfficeCards.astro:73` plain `{title}`; remove any `highlight` prop passed to `DestinationGrid` in templates.

### A3. Gap chips off by default on preview
- `src/layouts/BaseLayout.astro` `<head>`, preview only (`!isProd`): inline script: read `?gaps=1` / `?gaps=0` from `location.search`, store in `sessionStorage['cg-gaps']`, and when on add `cg-gaps` to `document.documentElement.classList`. Wrap storage in try/catch.
- `global.css`: `html:not(.cg-gaps) .ph, html:not(.cg-gaps) [data-gap-host], html:not(.cg-gaps) [data-gap-banner] { display: none !important; }`
- Add `data-gap-host` to the element production drops, so no orphan text remains: Hero trust `<li>` with `t.gap` (home "Google’da"), Footer "Kaydı doğrula" `<p>`, WhatsApp `<p>`, social block, address `<p>`; `StoryCards.astro` lines 54, 82, 83; `LaneChooser` pd-places gap; `CostTable` gap rows (and the whole section when every row is a gap); the veli-list ICEF sentence; `DestinationGrid.astro:45` "koşullu" `<p>` and the per-tile `cg-ornek` "koşullu" span; the `/iletisim/` office lead (A13).
- `GapBanner` keeps its own `data-gap-banner` so `?gaps=1` shows the full gap view. Production output unchanged.

### A4. One sample label per block
- `StoryRail.astro`: remove the per-ring `.ring-badge` "örnek"; keep the rail caption "Görseller örnektir".
- `ProofPanel.astro`: remove per-card `SampleBadge`; keep the panel footer note. Player header "örnek" pill stays (one per player).

### A5. Proof strip
- `ProofStrip.astro`: delete the fallback branch (lines 46-55); render nothing when there is no strip.
- Country relevance: add prop `country?: string` (ISO code), passed by `DetailPage`/pillar templates from page data. Results = `strip.results.filter(r => r.flag === country)` when `country` is set; if none match, render the strip without the results row (stats and ICEF pill only).
- `src/styles/cg-extra.css:633-638`: prefix each selector with `.cg-ticker ` (e.g. `.cg-ticker .cg-res .cg-res-t { display:none }`), so strip chips on phones keep their text.

### A6. Stories that match the page
- `Hero.astro`: `const showRail = stories.length >= 2; const showPlayer = (player ?? true) && stories.some(s => !s.parent);`. Use `showRail` in place of `hasRail` for the rail. A page whose only story is `veli` gets no rail and no player (A7 card instead).
- New preview sample stories (same schema as `de_lisans.json`, `isSample: true`, `consent.written: false`, `parent: false`): `it_lisans` (İtalya, lisans, flag `it`), `it_yl` (İtalya, yüksek lisans), `pl_tip` (Polonya, tıp), `hu_tip` (Macaristan, tıp), `cz_lisans` (Çekya, lisans). Photos: 3 per story from Unsplash (free licence, commercial use, no attribution), 720x1280 q80, saved as `src/assets/samples/sample-it1..it3.jpg`, `it4..it6` for it_yl, `pl1..3`, `hu1..3`, `cz1..3`; add the photo ids to `src/assets/samples/README.md`. Subjects: a student on a street or campus in Bologna/Milano/Roma, Kraków/Warszawa, Budapeşte, Prag; no landmarks only shots.
- Wiring: Italy line pages `[it_lisans, veli]`; `/ulkeler/italya/` `[it_lisans, it_yl, veli]`; `/yuksek-lisans/italya/` and its 3 subpages `[it_yl, veli]`; `/universite/italya/dsu-bursu/` `[it_lisans]`; Polonya pages `[pl_tip, veli]`; Macaristan `[hu_tip, veli]`; Çekya `[cz_lisans, veli]`. For `/dil-okullari/italya|almanya|amerika/` and the 3 lise pages, use the nearest existing line story if one exists, else leave the list as is (A6 gating then hides the lone parent story).
- Home rail order (`homeOrder`): it_lisans 0, de_lisans 1, pl_tip 2, hu_tip 3, gb_yl 4, us_wt 5, mt_dil 6, yaz 7, veli 8; set `nl_lisans` and `ie_dil` to `null`.
- Slide text: add optional `sampleText` per slide and `sampleMention` per story to the schema (`src/content.config.ts`, `stories.ts`). `story-player.ts` (around lines 157-162) shows `sampleText` unless `html.cg-gaps` is set, and shows the mention sticker only when `sampleMention` exists or `cg-gaps` is set. Gap reporting keeps reading `text`. Sentences: first person or parent voice, 40 to 70 characters, no figures, no acceptance rates, no school names beyond those already in sample data. Example for `de_lisans` last slide: "Her adımı anneme ve bana sırayla gösterdiler." Mentions like "Ece K., 19, İzmir".

### A7. Hero right column when there is no player
- `Hero.astro`, when `!showPlayer`: the right column renders a white sticker card (`border-radius:26px; box-shadow:var(--shadow-sticker); background:#fff; padding:1.25rem 1.4rem`).
  - Page has H2 headings (new prop `toc?: {id:string; text:string}[]`, filled by `GuidePage`, `UtilityPage`, `ToolPage`, `DetailPage` from `render(entry).headings` depth 2): title "Bu rehberde", up to 6 anchor rows with `.step-num` teal-400 dots; when more, a last row "+N başlık daha" linking `#icerik` (the article id).
  - Else, page has Facts: title "Kısaca", first 3 facts as rows.
  - Else: grid `lg:grid-cols-1`, text column `max-w-[46rem]`.
- Card hidden below lg (unchanged phone layout).

### A8. Long body balance at desktop
- `GuidePage.astro` 64-87 and `ProseBody.astro`: wrap in `<div class="lg:grid lg:grid-cols-[minmax(0,46rem)_280px] lg:gap-16">`; the article gets `id="icerik"`; add `<aside class="hidden lg:block"><div class="sticky top-28">` with a white sticker card: red `btn btn-primary` "Ücretsiz danışmanlık al" (`localHref('lead')`), soft WhatsApp button (`data-wa`), micro line "ICEF akrediteli acente, IAS #7081". Phones unchanged.

### A9. Grid orphans and empty cells
- Facts (`global.css:431-432`): `@media (min-width:1024px){ .stats:has(> .stat:nth-child(3):last-child){ grid-template-columns:repeat(3,minmax(0,1fr)); } }` and `.stats > .stat:last-child:nth-child(odd){ grid-column:1/-1; }` reset to `auto` at min-width 1024px.
- TopicCards (`TopicCards.astro:42`, CSS in `src/styles/inner.css`): at lg `grid-template-columns:repeat(6,1fr)`, children `grid-column:span 2`; last row of two (`:nth-last-child(2):nth-child(3n+1)`, `:last-child:nth-child(3n+2)`) span 3; single last card (`:last-child:nth-child(3n+1)`) spans 6 with icon left (flex row). At md, `:last-child:nth-child(odd)` spans `1/-1`.
- RelatedCards: 5 cards use the same 6-track pattern instead of `lg:grid-cols-4`.
- Home `.dest-grid` (`global.css:446`): `repeat(4, minmax(0,1fr))` at 1024px (16 tiles, clean 4x4).
- Chooser (`QuestionForm.astro`): `.qopts > :last-child:nth-child(odd){ grid-column:1/-1 }` below 768px.

### A10. Tools block without the second mint slab
- `RelatedCards.astro`: prop `panel?: boolean` (default true); `panel={false}` renders a white `.section`. Use it on home (`HomePage.astro:56-62`) and `/araclar/` (`UtilityPage.astro`).
- Card action label: optional `action` per card replacing "Sayfaya git": "NC’ni hesapla", "Robotu aç", "Uygunluğunu gör", "Bütçeni çıkar", "Fiyatı gör"; default stays "Sayfaya git".
- Home tools row (`core/home.md`): YKS ile Almanya tercih robotu, Almanya NC hesaplama, uygunluk kontrolü, plus the existing guide. Replaces the prod-gated bütçe tool.
- `/araclar/` lead (`araclar/index.md:9` and line 37): "Araçlar ücretsiz. Çoğu sonucu kişisel bilgi vermeden görürsün; tercih robotunun tam listesi için kısa bir form var."

### A11. Spacing
- `global.css` after `.section`: `@media (min-width:768px){ .section + .section { padding-top:3rem; } }`.

### A12. Colour
- `global.css:353` `.qbox-head` and `inner.css:29` `.cost-head`: `background:var(--color-teal-100); color:var(--color-teal-900);`. Teal-400 stays for small accents (pills, step dots, FAQ bubbles). Nothing dark.

### A13. Small copy and bug fixes
- `QuestionForm.astro:69`: "Danışmanın seni arar. Yazmayı mı seversin?" followed by the existing WhatsApp link.
- `/yuksek-lisans/` facts (yl hub lines 49-50): value `4` for "program yönü: taught master, research, MBA ve uzmanlık"; "4 adım: hedef, kısa liste, dosya, kabul".
- `uni/italya.md:60` question "Hedef bölümün nasıl öğrenci alıyor?"; line 41 chooser title "Bölümün hangi yolla öğrenci alıyor?"; line 131 "üç şey belirler: bölümün giriş yolu, ön kayıt ile vize takvimi, belge setin."
- `uni/italya.md` cost row Harç: `value: "Bologna örneği: 157,04 € sabit kalem, üstü gelire göre"` (source already cited in the prose, line 159).
- `faqs/core/ne-kadar-surede-donuyorsunuz.json`: "iletişim sayfasındaki telefon" to "bu sayfadaki telefon ya da WhatsApp hattı".
- `ContactPage.astro:53-58`: production lead "Randevu ve yol tarifi için bizi ara."; the internal "Şu an doğrulanmış adres yalnızca ..." sentence only on preview, marked `data-gap-host`.
- Tool page (`ToolPage.astro` for the robot): Hero `cta={{label:'Puanını gir', href:'#tercih-robotu'}}`; robot H2 (`tool-yks-ile-almanya-tercih-robotu.astro:48`) becomes "Puanını gir, listeni gör" (keeps heading order, removes the H1 repeat).
- `src/data/footer.ts:31-34`: label "İngiltere’de dil okulu" (target `/dil-okullari/ingiltere/` unchanged, the price page is gated); "Almanya’da üniversite başvurusu" to `/universite/almanya/basvuru/` through `resolveLink(path, true)` with fallback to `/universite/almanya/`.
- `nav.ts`: `line: 'arac'` on Araçlar and `line: 'rehber'` on Blog; templates pass `program` so `Header.astro` sets `aria-current` (labels unchanged).
- Home grid filter bug (`DestinationGrid.astro`, `src/scripts/filter.ts`): render `data-href-{lineId}` per shown line on each tile; on chip change set `a.dest.href` to the matching `data-href-*`, restore the default on "Hepsi". Default hrefs unchanged.

## 4. Needs approval

- N1 Navigation (UX-H6, RC-02, RC-03, RC-04, UX-L1, UX-L2, RC-12, RC-14, RC-11/CP-16 swap): "Ülkeler" dropdown with the 7 priority countries; footer "Kurumsal" column (Hakkımızda, Nasıl çalışıyoruz, Ofislerimiz, İletişim) and İletişim heading as a link; footer branch rows, map pins, TopBar office text and OfficeCards linking `/ofisler/<city>/`; mobile menu rows Sınav hazırlık, Ülkeler, İletişim ve ofisler; footer "Rehberler" swap to İtalya/Almanya/Polonya + YKS robotu; "Work & Travel" into "Diğer". "Blog" vs "Rehber" label: the user chose "Blog" on 2026-11-04, so only ask.
- N2 Production gating of `/ulkeler/` hub and 6 pillars (RC-01).
- N3 Country hub vs line page (UX-M1): photo tiles for Lisans/YL/Dil/Sertifika on `/ulkeler/italya/`, drop process there; home tiles in "Hepsi" linking `/ulkeler/{ülke}/` (RC-05 second half).
- N4 Phone length (UX-H4, UX-M5 phone part, UX-L4): "Devamını oku" clamp, Process opens only step 1, lead form steps in a disclosure, QuestionForm collapsed on phone, "Bu sayfada" disclosure. Target 10 phone screens.
- N5 Content dedupe (UX-H5, UX-L3, CP-13 order): delete repeated prose H2s on the Italy pages, fold `/universite/` link wall, move the prose block after the cost table.
- N6 Home structure (RC-08, UX-M9, CP-12, RC-06, RC-07 chip row): DestinationGrid right after the chooser; remove MiniProofBar and the StoryCards stats row on home; fewer ICEF repeats; line links inside the chooser; "En çok okunanlar" chip row.
- N7 Acceptance-rate claims (CP-06): three different % values and round volumes next to "Kabul garantisi vermeyiz"; remove % until the client gives a real defined rate.
- N8 `/iletisim/` simplification (UX-M4): one channel list, one form, compact office grid, no rail/strip/program cards.
- N9 Breadcrumb tree for the Italy visa guides (UX-M6).
- N10 Price matrix as a launch blocker for dil okulu, plus a "Fiyatlar" entry once it lands (RC-10).
- N11 Remove `/dev/kitchen/` and `/fixture/detail/` from the public preview deploy (CP-17).
- N12 Facts with real figures instead of words on Italy pages (UX-M7 content), "Amerika" vs "ABD" display (CP-15), `/gidenler/` route later (RC-16, no action now).
- N13 If the white H1 box still feels wrong at 2 lines after A1, alternative: drop the box on inner pages and keep it only on home.

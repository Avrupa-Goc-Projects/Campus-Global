# UX review: visual lens (Sally)

Date: 2026-11-04. Scope: preview build at http://localhost:8942/ (dist of 265 pages), screenshots in the session scratchpad `ux-shots/`, source in `src/`. Compared against mock C (`_bmad-output/planning-artifacts/ux-designs/ux-campusglobal-2026-11-02/mockups/site/c-hikaye`).

Method: read every screenshot; measured headings, grids and gaps in the built HTML with scripts; checked a few pages live in Claude in Chrome (my own tab, closed afterwards); tried two fixes live in the page with injected CSS/markup only (home H1 split, `.hl` alignment). No project file was edited.

Rule for every fix below: keep mock C (Figtree, motion, rings, player, white `.hl` highlight, pale teal panels, red CTA). These are targeted edits, not a restyle.

---

## 1. What the user's screenshot shows ("fonttaki o arkadaki şeyler")

The "things behind the font" are the white `.hl` boxes (`src/styles/global.css:159`, the same CSS as the mock). The CSS did not change. The text did:

- Mock H1s are 30 to 57 characters and wrap to 2 lines (`Gidenlerden dinle, sonra kendi planını yap.`).
- Built H1s average 56 characters, 83 pages are over 60, 8 are over 70 (max 77, `work-and-study`). The home H1 is 74 characters and wraps to **4 boxes** at 1920px (measured box widths 438 / 400 / 527 / 667 px). Four boxes of very different widths make a jagged staircase of white blocks.
- White `#FFFFFF` on the panel `#ECFAF7` (teal-50) has about 1.06:1 contrast. At 2 lines it reads as a deliberate sticker. At 4 lines it reads as a rendering smudge.
- The home eyebrow above the H1 says "Yurtdışı eğitim danışmanlığı", and the H1 then opens with the same words. Same words twice in a row.

Fix (tested live on home, desktop and 390px): split the H1 at its first `: ` (or `? `) into a small keyword line plus the hook, and highlight only the hook. 206 of 265 H1s have a colon. The hook after the colon averages 31 characters (max 53), which is mock length. The full SEO H1 text stays inside the `<h1>`.

```astro
// Hero.astro
const m = h1.match(/^(.{8,60}?[:?])\s+(.+)$/);
const kw = m?.[1]; const hook = m ? m[2].charAt(0).toLocaleUpperCase('tr') + m[2].slice(1) : h1;
<h1 id="hero-title" class="h1">{kw && <span class="h1-kw">{kw}</span>}<span class="hl">{hook}</span></h1>
// home: drop the eyebrow when kw exists (it repeats it)
```
```css
/* global.css, components layer */
.h1-kw { display: block; margin-bottom: 0.45rem; font-size: clamp(0.9375rem, 0.85rem + 0.4vw, 1.25rem); line-height: 1.3; font-weight: 750; letter-spacing: 0; color: var(--color-teal-800); }
.h1 .hl, .h2 .hl { margin-inline-start: -0.2em; } /* glyphs line up with the lead; the box bleeds left (verified in Chrome: 392 -> 379px, lead at 392) */
.hl { border-radius: 0.2em; } /* was 0.26em: smaller notch where two line boxes meet */
```
Result: home hero shows "Yurtdışı eğitim danışmanlığı" as a small teal line, then 2 white boxes. At 1512x806 the whole hero, including the story rail, fits in the first screen. On a 390px phone the hook takes 3 lines (it was already 3 lines there).

Also remove `.hl` from H2s, except the process H2 (`how-title`, mock signature). Today H2s carry it on `spec-title` (TopicCards default `highlight = true`), OfficeCards and DestinationGrid. That brings it down to one or two boxes per page. The mock had the box on the spec and how H2s too, but the user asked for this to be toned down, so this is a deliberate deviation.

## 2. Findings by area

### Typography and headings
- **H1 length** (all templates): see section 1. Also make H1 endings consistent: 132 end with `.`, 100 have no final mark, 33 end with `?`. Rule: hooks end with `.` or `?`, never bare.
- **`.hl` glyph indent**: the H1/H2 text starts 0.2em to the right of the eyebrow, lead and CTA column (13px at 64px type). It shows on every hero and every highlighted H2 (the screenshot `desk-universite-italya-2`, "İtalya'ya özel olanlar"). Fix: the `margin-inline-start: -0.2em` above.

### Hero layout
- **Empty right column on 169 of 265 heroes** (all guides, tools, utilities, sub-pages without stories): `Hero.astro` always sets `lg:grid-cols-[minmax(0,1fr)_340px]`, even when `showPlayer` is false. That leaves a blank 340px column plus an 80px gap inside the pale panel (`desk-rehber-tip`, `desk-araclar`). Fix: when `!showPlayer`, render a white "sticker" card in that column (`.cost`-style radius 26px, `--shadow-sticker`) titled "Bu rehberde", with the page's H2s as anchors (from `render(entry).headings`) and teal-400 number dots (`.step-num`). Pages without a body get a 3-row "Kısaca" card from their Facts items. If neither exists, use `lg:grid-cols-1` and `max-w-[46rem]`.
- **Thin story rail** (18 pages, e.g. `ulkeler/italya`, `universite/italya`): the rail holds 1 story plus "Sıra sende", which looks unfinished. On a phone it also sits above the pill. Fix in `Hero.astro`: render `StoryRail` only when `stories.length >= 3`. The desktop player still shows the single story.

### Proof strip under the hero (`ProofStrip.astro`)
- **Strip with only an ICEF chip.** If a line has no strip data, the fallback branch (lines 49-55) renders a full-width white card that holds just one "ICEF IAS #7081" pill (`desk-ulkeler-italya`). Preview already shows this on 25 pages. In production the samples are hidden, so all 168 strip pages render it. The hero trust line and the top bar already say ICEF on the same screen. Fix: delete the fallback branch (render nothing). If a strip is wanted later, make it real facts in one row ("ICEF IAS #7081 · 6 şehirde ofis · İlk görüşme ücretsiz").
- **Empty chips on phones.** The phone ticker rule `.cg-res .cg-av, .cg-res .cg-flag, .cg-res .cg-res-t { display:none }` (`cg-extra.css:633`) also hits the strip's `.cg-res-sm` chips, which have no `.cg-res-s` short text. On `universite/*` at 390px the strip shows two bare check-mark circles next to the ICEF pill. This bug came from the mock CSS (line 621 there). Fix: scope the selectors in lines 633-638 to `.cg-ticker .cg-res`.

### Grids with orphans or empty cells
- **Facts row** (`Facts.astro`, `.stats` in `global.css:431-432`): 50 pages have 3 cells in a 4-column grid. The 4th cell is empty and shows the `ink-100` grid background as a grey block (`desk-ulkeler-italya`, "İtalya'da eğitim, kısaca"). On phones, 3 cells in 2 columns leave a grey hole. Fix:
  ```css
  @media (min-width:1024px){ .stats:has(> .stat:nth-child(3):last-child){ grid-template-columns: repeat(3, minmax(0,1fr)); } }
  .stats > .stat:last-child:nth-child(odd){ grid-column: 1 / -1; } @media (min-width:1024px){ .stats > .stat:last-child:nth-child(odd){ grid-column: auto; } }
  ```
- **TopicCards "X'e özel olanlar"** (`TopicCards.astro`, `md:grid-cols-2 lg:grid-cols-3`): the mock always had 6 cards (a full 3x2 grid). The build has 4 cards on 76 pages (3+1 orphan), 5 on 38 pages (3+2 with an empty cell, `desk-universite-italya-2`), and 8 on 1 page. Fix: use a 6-track grid with spans.
  ```css
  .topic-grid { display:grid; gap:1rem; }
  @media (min-width:768px){ .topic-grid{ grid-template-columns:repeat(2,1fr);} .topic-grid > :last-child:nth-child(odd){ grid-column:1/-1; } }
  @media (min-width:1024px){ .topic-grid{ grid-template-columns:repeat(6,1fr);} .topic-grid > *{ grid-column:span 2;}
    .topic-grid > :nth-last-child(2):nth-child(3n+1), .topic-grid > :last-child:nth-child(3n+2){ grid-column:span 3;}
    .topic-grid > :last-child:nth-child(3n+1){ grid-column:span 6;} }
  ```
  When a card spans the full width (n = 4, 7), lay it out as a row: icon left, text right (`display:flex; gap:1rem`).
- **RelatedCards**: `araclar` has 5 cards in `lg:grid-cols-4` (4+1 orphan, `desk-araclar`). Use the same 6-track pattern, or map 5 to `lg:grid-cols-3` with the last two spanning 1.5 (6-track).
- **Destination grid on home**: 16 tiles in 5 columns leave "Güney Afrika" alone on row 4. Fix: `lg:grid-cols-4` (4x4), or keep 5 columns and drop or merge the last-priority tile.
- **Chooser options on phones** (`universite/italya` "Hedef bölümün nasıl değerlendiriliyor?"): 3 options in a 2-column grid leave the third one alone. Fix: same `:last-child:nth-child(odd){grid-column:1/-1}` rule.

### Section rhythm and stacked panels
- **Two white sections in a row** (`.section` padding 5.5rem top and bottom): the gap is 176px between short blocks (measured on `universite/italya`: facts to chooser 176px, cost to FAQ 176px). Below a one-row facts box this reads as a hole. Fix: `@media (min-width:768px){ .section + .section { padding-top: 3rem; } }`. Spacing inside panels stays the same.
- **Stacked pale panels on home**: Destination grid (soft-panel), then "Görüşmeden önce kendin bak" (RelatedCards, soft-panel), then the mini proof bar touching the bottom edge (`HomePage.astro:56-62`). The mock had no tools panel there. Fix: add a `panel={false}` prop to `RelatedCards` and render the home tools block as a white `.section`, or move it up to sit after the white "Sen hangi yoldasın?" section.
- **Araçlar hub**: the hero panel is followed directly by the tools panel (two mint slabs, 1rem apart). Fix: put the tool cards inside the hero (in the right-column card slot from the hero fix above), or render them as a white section.

### Long guides and detail bodies (desktop column balance)
- `GuidePage.astro:64-87` and `ProseBody.astro`: `article.max-w-[46rem]` sits left in a 1200px container. That leaves about 430px empty on the right for the whole length of the guide (`desk-rehber-tip`, `desk-uni-assist-mid`). Fix: `<div class="lg:grid lg:grid-cols-[minmax(0,46rem)_280px] lg:gap-16">`, with the article and an `<aside class="hidden lg:block"><div class="sticky top-28">`. The aside holds a white sticker card: "Ücretsiz danışmanlık al" (red btn), "WhatsApp'tan yaz" (soft btn), and the ICEF line. If the hero card is not used, add the H2 table of contents above it. Phones stay unchanged.

### Colour
- **Low-contrast highlight**: white `.hl` on teal-50 is about 1.06:1. Keep the token. Reduce how often it appears (section 1), so the hero box carries the signature again.
- **Accent noise in the hero (preview)**: red CTA, neon teal-400 pill, amber `[veri]` chips, nine black "örnek" ring badges, a black "örnek" in the player, a "koşullu" chip. The ring badges are mock design. However, the user judges the site on the preview. Fix (preview only, production already hides them): drop the per-ring `.ring-badge`, because the rail caption already says "Görseller örnektir". Move the lone "koşullu" chip under "Nereye gitmek istersin?" (`DestinationGrid.astro:45`) into the GapBanner list.
- **Large neon fills**: teal-400 `#03D6BA` is used as a big surface on `.qbox-head` (the lead form header on every page) and `.cost-head`, and on every FAQ question bubble. Keep it on small accents (pill, step numbers, rings, "me" chat bubbles). Optional and low risk: change `.qbox-head` and `.cost-head` to `background: var(--color-teal-100); color: var(--color-teal-900)`. Do not move them to dark ink; the user rejected dark slabs.
- No contrast failures found in body text. Lead `ink-700` on teal-50 and `teal-700` links match the mock ratios.

### Phone first screen
- Home phone (`phone-home.jpg`): rings, H1, photo cards and CTA fit, which is good and should be kept. With the H1 split, the hook stays at 3 lines and the keyword line adds about 20px.
- Inner phones (`phone-universite-italya.jpg`): a 1-ring rail sits above the pill and a 4-line H1 follows. The rail threshold fix and the H1 split together bring it back to the mock order: pill, 2 to 3 line hook, lead, CTA.
- Guides on phones (`phone-rehber-tip.jpg`) are fine. They have no rail and no photo, which is acceptable for long-form pages.

## 3. Regression vs mock design

| Item | Mock C | Build | Verdict |
|---|---|---|---|
| `.hl` CSS | same | same | not a regression; H1 copy length is |
| H1 length | 30-57 chars, 2 lines | avg 56, up to 77, 3-4 lines | regression (SEO pass) |
| Hero without player | never happens | 169 pages | new template gap |
| Topic cards | always 6 | 4/5/8 | regression (orphans) |
| Facts | 4 cells | 3 cells on 50 pages | regression (grey cell) |
| ICEF-only strip | n/a | 25 preview / 168 prod | new, broken look |
| Strip chips empty on phone | same bug | same bug | inherited bug |
| Home tools soft-panel after dest | absent | present | regression (stacked slabs) |
| Ring "örnek" badges, mint form header | present | present | mock design, optional tune |

## 4. Priority order for the fix pass
1. H1 split plus `.hl` alignment and radius, and remove the home eyebrow (Hero.astro, global.css).
2. Remove the ICEF-only strip fallback; scope the phone chip rule to `.cg-ticker`.
3. Count-aware grids: Facts, TopicCards, RelatedCards, Destination grid, chooser.
4. Hero right column when there is no player; guide body sticky aside.
5. Rail threshold (3 or more stories); home tools block made white; `.section + .section` spacing.
6. Fewer `.hl` H2s; preview chip cleanup; optional mint header tune.

What I did not verify: Safari rendering of the negative margin with `box-decoration-break: clone` (I tested it only in Chrome). Exact production rendering (I reasoned it from the `isProd` and `showSamples()` branches in the source; I did not run a production build).

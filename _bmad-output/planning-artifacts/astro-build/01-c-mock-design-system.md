# 01 - Mock direction C ("Hikaye") reverse-engineered into a buildable design system

Stage: read-only research. Nothing in the project was modified except this report.
Date of reading: 2026-11-03. Language: English. No em-dash character is used anywhere in this file.

Conventions in this report:
- "Verified" means I read the file/line or ran a command and saw the output.
- "Not verified" / "inference" means I did not render or run it, or I am relying on general knowledge.
- HP = `index.html` of the C mock (homepage). Line numbers are for that file unless another file is named.
- I did not open a browser. No Chrome pass was done in this stage, so every statement about how things look at a given width comes from reading CSS, not from a screenshot.

---------------------------------------------------------------------------

## 0. Source map (all verified by listing)

Root: `/Users/sucreistaken/Desktop/Projects/avrupa/campusglobal/_bmad-output/planning-artifacts/ux-designs/ux-campusglobal-2026-11-02/`

| What | Path | Size |
|---|---|---|
| Homepage | `mockups/site/c-hikaye/index.html` | 166,677 B (1804 lines) |
| 17 inner pages | `mockups/site/c-hikaye/{dil-okullari/hub,dil-okullari/malta,universite/hub,universite/almanya,yuksek-lisans/hub,yuksek-lisans/abd,lise/overview,lise/abd,yaz-okulu/ingiltere,yaz-okulu/guvenlik,sertifika/hub,sertifika/kanada,work-study/overview,work-study/malta,work-travel/overview,work-travel/sartlar,iletisim}/index.html` | 89,759 to 101,718 B each |
| 404 | `mockups/site/c-hikaye/404.html` | 62,014 B |
| Shared CSS (add-only layer) | `mockups/site/c-hikaye/assets/cg-extra.css` | 51,145 B (693 lines) |
| Inner-page + homepage behaviour | `mockups/site/c-hikaye/assets/site.js` | 33,623 B (derived from the homepage inline script) |
| Proof/motion JS | `.../assets/cg-extra.js` | 10,851 B |
| Mobile JS (ribbon + step selector) | `.../assets/cg-mobile.js` | 3,952 B |
| Logo-assembly JS | `.../assets/cg-process.js` | 1,151 B (loaded on the homepage only; verified by grep) |
| Generator | `.working/gen-c/{build.py,lib.py,proof.py,mobile.py,process.py,pg_*.py}` | lib.py 54 KB |
| Decision log | `.memlog.md` | 23,678 B |
| Mobile/critique notes | `imports/mobile-spec.md`, `imports/sally-critique.md`, `imports/routes-brief.md` | |
| Existing Astro scaffold | `/Users/sucreistaken/Desktop/Projects/avrupa/campusglobal/src/` (BaseLayout.astro, global.css, brand.astro, ui/button.tsx) | |

There is no `fonts/`, `images/` or `logo` folder in the mock. Every image, logo and font is hotlinked (section 6).

Key line map of HP (verified by grep):
- Head: 1-13 meta/fonts/CDN, `<style type="text/tailwindcss">` 14-481 (38,430 bytes of CSS), Inter-for-lira link 482, `cg-extra.css` 483, `cg-js` class script 484.
- `@theme static` 49; `@layer base` 107; `@layer components` 128-468; keyframes 469-470; reduced-motion 472-476; font swap 478-481.
- Body: ribbon 298, top bar 306, header 520, mobile menu (`#mnav`) ~548-572, `<main>` 574, hero 577, ticker 654, chooser 667, proof panel `#kanit` 791, process `#nasil-calisiyoruz` 866, "Gidenler anlatıyor" `#gidenler` 982, destinations `#ulkeler` 1047, mini proof bar 1080, full lead form `#ucretsiz-danismanlik` 1094, footer 1198, mobile sticky bar `#mbar` 1264, WhatsApp sheet `#wa-sheet` 1271, story viewer `#viewer` 1290.
- Inline script: 1297-1799 (31,857 chars). Then 3 deferred external scripts 1800-1802.

---------------------------------------------------------------------------

## 1. Design tokens

All values below are copied from HP lines 49-105 (`@theme static`) and the component CSS. The same color scale is already present in the Astro scaffold `src/styles/global.css` lines 20-84 (verified by reading both: identical hex values for teal/red/amber/ink/charcoal).

### 1.1 Color

Brand source (memlog): sampled from the logo PNG. Teal #03D6BA / #00A29B, red #F61E00 / #FF4A33, wordmark charcoal #434041. Site-only: ink #041A24 / #063242, amber #FFB703.

| Token | Hex | Role in C |
|---|---|---|
| teal-50 | #ECFAF7 | Soft panel surface (hero, process, destinations, footer, count cards, review cards), `theme-color` meta |
| teal-100 | #D7F4ED | Hairlines on soft panels, poll fill, map land, icon-dot bg |
| teal-200 | #A6EBDD | Outlines (`btn-soft`, `fchip`), text selection bg, dashed separators |
| teal-300 | #69DFCD | Accent text on ink (ribbon bold, quote icon, verified badge on photo cards) |
| teal-400 | #03D6BA | Story ring start, question-sticker header, student chat bubble, kicker pill, step number (ink text on it) |
| teal-500 | #00A29B | Ring, focus ring (3px outline), progress ring stroke |
| teal-600 | #00877C | Active carousel dot |
| teal-700 | #006D65 | Teal text and links (6.22:1 on white per source comment) |
| teal-800 | #00534E | Small teal text on soft panels |
| teal-900/950 | #003C38 / #002524 | Defined, barely used in C |
| red-400 | #FF4A33 | Ring end, logo piece |
| red-500 | #F61E00 | Ring, map pins, live dot, logo piece |
| red-600 | #D71900 | PRIMARY CTA background with white text (5.21:1 per source) |
| red-700 | #AF1200 | CTA hover, error text |
| red-50 | #FFF4F2 | Invalid field fill |
| red-100 | #FFE7E2 | Avatar variant 2 bg |
| amber-300 | #FFB703 | Star icons only |
| amber-500 | #B78200 | Dashed outline of `[veri: ...]` placeholders |
| amber-50 | #FDF6E9 | Placeholder fill |
| amber-800 | #604100 | Placeholder text |
| amber-100 | #FAEBCF | Avatar variant 3 bg |
| ink-50 | #F3F8FA | Neutral fills, counsellor chat bubble, poll option bg, sheet option bg |
| ink-100 | #E4EFF3 | Hairlines on white |
| ink-200 | #C8DFE8 | Input borders, watched (seen) story ring |
| ink-300/400/500 | #ABCEDC / #97C0D1 / #6C94A4 | Defined; 300 = dashed logo-slot stroke in first version |
| ink-600 | #547B8B | Placeholder text of inputs, small unit text |
| ink-700 | #416372 | Secondary text (6.45:1 on white per source) |
| ink-800 | #2F4C59 | Carousel control icon |
| ink-900 | #063242 | Photo fallback bg, review quote text |
| ink-950 | #041A24 | Body text, ribbon, dark chips ("örnek" label), active tab, ICEF pill |
| charcoal | #434041 | Logo wordmark; dot piece in the step-mark SVG |
| white | #FFFFFF | Page background (`body { background: #FFFFFF }`, line ~112) |

Other literal colors in CSS (not tokens): step-mark slot stroke `#7FB5C4` with fill `rgb(127 181 196 / 0.14)` (cg-extra.css line ~369); output bubble bg `#ECFAF7`, ring `#A6EBDD`; Google "G" conic gradient `#EA4335 #4285F4 #34A853 #FBBC05` (cg-extra.css ~line 98); ICEF badge jpeg bg `#F5F5F5`; ring conic gradient `conic-gradient(from 200deg, #03D6BA, #00A29B 28%, #F61E00 58%, #FF4A33 80%, #03D6BA)` (HP line ~31); `.cg-seg` segment colors per step `#03D6BA, #00A29B, #F61E00, #FF4A33, #434041`.

Semantic mapping that already exists in the scaffold (`global.css` 105-130): primary = red-600, brand = teal-700, secondary = teal-50, muted = ink-50, border = ink-100, input = ink-200, ring = teal-500, radius = 0.75rem. These shadcn roles are NOT what C's custom classes use (C uses raw `var(--color-*)`), so shadcn Button's default look will not match `.btn`. Decide per component: either restyle shadcn variants with C's values or port `.btn` as a plain Astro component (recommended, section 8).

Dark mode: none, deliberately. `<meta name="color-scheme" content="only light">` on every page (HP line 6) and `:root { color-scheme: only light; }` (cg-extra.css line 9). Scaffold `.dark` token block (global.css) is unused by C and must not be activated (user rejected dark surfaces, section 9).

### 1.2 Typography

- Family: Figtree, variable, wght 300..900 (Google Fonts, latin + latin-ext). HP line 11. Fallback stack: `"Figtree", "Inter", ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif` (line 51).
- Inter is loaded only for the lira sign: `https://fonts.googleapis.com/css2?family=Inter:wght@400..800&text=%E2%82%BA&display=swap` (line 482). Reason in memlog: Figtree has no U+20BA (checked there with fontTools, not re-run by me). I confirmed the Google Figtree subsets' unicode-range (latin: U+20AC, U+2122, ...; latin-ext: U+20A0-20AB, U+20AD-20C4, ...). U+20BA is inside the latin-ext range as written ("U+20AD-20C4" covers 20BA) but the memlog says the glyph is absent; I did not reconcile this. Treat as: keep Inter fallback for the lira, test `₺` rendering explicitly.
- Weights actually declared in CSS (grep of the page CSS + cg-extra.css): 500, 560, 600, 620, 640, 650, 680, 700, 720, 740, 750, 780, 800. So C uses fine-grained variable weights; a static-weight font file will flatten them. Self-host the variable file with the full 300-900 axis.
- `font-stretch` values 80/85/86/88/90% appear on headings and numerals (h1 86%, h2 88%, .h3 none, .poll-q 90%, .stat-num 85%, .story-title 80%, .cg-num 85%). VERIFIED: Figtree on Google Fonts has only a `wght` axis (a request for `wdth,wght` axes returned HTTP 400), so these `font-stretch` declarations have no effect today. They are leftovers from the previous font (Bricolage Grotesque). They can be dropped without visual change, or kept harmlessly. Do not add a width axis expecting to "restore" something.
- `font-feature-settings: "ss01" 1` on h1-h3 (line 479). The source comment says it gives a single-storey "a". Not verified whether Figtree exposes ss01.
- `font-variant-ligatures: no-common-ligatures` on body (line 480). `-webkit-font-smoothing: antialiased`, `font-optical-sizing: auto` (no-op for Figtree, inference).
- Scale:

| Class | Size | Weight | Line height | Letter spacing |
|---|---|---|---|---|
| body | 1.0625rem (17px) | 400 | 1.55 | normal |
| `.h1` | `clamp(2.375rem, 1.45rem + 3.7vw, 4rem)` (38px to 64px) | 800 | 1.2 | -0.028em |
| `.h2` | `clamp(1.875rem, 1.35rem + 2vw, 2.75rem)` (30px to 44px) | 780 | 1.08 | -0.022em |
| `.h3` | 1.3125rem (21px) | 720 | 1.25 | -0.012em |
| `.lead` | 1.0625rem, 1.1875rem from 768px | 400 | 1.55 | max-width 38em, color ink-700 |
| `.micro` | 0.9375rem | | | ink-700 |
| `.poll-q` | 1.3125rem | 800 | 1.25 | stretch 90% |
| `.stat-num` | 1.625rem | 800 | 1.15 | -0.01em |
| `.cg-num` | `clamp(2.5rem, 1.6rem + 2.4vw, 3.75rem)` | 800 | 1 | -0.015em, tabular-nums |
| `.story-title` | 1.75rem | 800 | 1.24 | -0.01em |
| Phone H1 override | `clamp(2rem, 8.8vw, 2.25rem)` lh 1.12 (cg-extra.css ~303) | | | |

- Headings: `text-wrap: balance`; p/li: `text-wrap: pretty` (lines 121-122).
- Signature text effect `.hl` (line ~138): white box behind each wrapped line, `padding: 0.02em 0.2em 0.06em; border-radius: 0.26em; box-decoration-break: clone` (Instagram caption style). Used on the H1 and on some H2s in soft panels. Sally critique C9 notes it looks ragged on phones; the mock was not changed.
- Small text rule from mobile pass: text never under 12px (`.cg-ornek, .cg-av, .msg-avatar, .out-label, .ph { font-size: .75rem }` at max-width 767px).

### 1.3 Spacing and layout

- Container: `mx-auto max-w-[1200px] px-5 md:px-8` (20px side padding, 32px from 768px). Used 272 times. Hero uses `px-4 sm:px-6 md:px-8`.
- Section rhythm: `.section { padding-block: 3.5rem }` (56px), `md: 5.5rem` (88px). Soft-panel sections use `py-14 md:py-20` (56 / 80). Phones (max 767): 44px for `.section`, `[class~="py-14"]`, `.cg-proof-in` (cg-extra.css ~318-322).
- `.soft-panel`: teal-50 bg, `border-radius: 28px`, `margin-inline: 0.75rem`; from 768px radius 40px, margin 1.5rem. Two adjacent soft panels get `margin-top: 1rem` (inner pages CSS).
- Footer: `margin-top: 1.5rem; border-radius: 32px 32px 0 0` on teal-50.
- Header heights: `h-16` (64px), `md:h-[72px]`. Sticky only from 1024px (`.site-header` position relative below).
- Body bottom padding on phones: `calc(78px + env(safe-area-inset-bottom))` to clear the sticky bar (line 118).
- Scroll padding: `scroll-padding-top: 16px`, 96px from 1024px.
- Common gaps used by utilities: gap-2/3/4/5/6/8/10, mt-3/4/5/6; grids use `minmax(0, Xfr)` pairs (section 7).

### 1.4 Radii

999px (pills, buttons, avatars; 56 declarations), 40 (soft panel desktop), 32 (footer top), 28 (soft-panel mobile, poll, qbox, chat, lead-card, player, sheet card top, cg-car, cg-map), 26 (cost, cg-count-card, cg-icef), 24 (pcard, topic, office, cg-mini-box, cg-strip-box), 22 (rel, note-card, alt-contact), 20 (dest, msg bubble `20px 20px 20px 6px`, faq summary `20px 20px 6px 20px`), 18 (story-btn focus, poll-opt, wa-opt), 16 (mbar items, poll-detail), 14 (inputs, qbox-program), 12 (nav-menu links), 6 (bubble tails). Rounded-corner scale is "soft and chunky", no square corners anywhere.

### 1.5 Shadows

| Token / pattern | Value |
|---|---|
| `--shadow-sticker` | `0 18px 40px -22px rgb(4 26 36 / 0.38)` (poll, qbox, chat, lead-card, cost, cg-map, cg-car, cg-icef, sheet) |
| `--shadow-lift` | `0 24px 36px -22px rgb(0 109 101 / 0.55)` (hover of pcard, dest, rel, res) |
| hairline ring | `0 0 0 1px var(--color-ink-100)` or `var(--color-teal-100)` on soft panels (used as `box-shadow`, not `border`) |
| primary button | `0 12px 24px -14px rgb(215 25 0 / 0.8)`; hover `0 16px 28px -14px rgb(215 25 0 / 0.85)` |
| player | `0 40px 70px -40px rgb(4 26 36 / 0.65)` |
| mbar | `0 -1px 0 ink-100, 0 -14px 26px -20px rgb(4 26 36 / 0.45)` |
| focus | `outline: 3px solid teal-500; outline-offset: 3px` on `:focus-visible`; input focus `0 0 0 4px rgb(3 214 186 / 0.25)` |

### 1.6 Motion tokens

- `--ease-soft: cubic-bezier(0.2, 0.8, 0.2, 1)` (page) and `--cg-ease` (same value, cg-extra.css line 9).
- Durations: hover 0.2-0.25s, ring 0.25s/0.3s, reveal 0.7s (proof section 0.9s, `translateY(10px)`), bar fill 5200ms linear, ticker `--cg-dur` (min 24s, computed `scrollWidth/2/55` s), carousel auto-advance 5500 ms, counters 1300 ms (1700 ms when > 1000), progress ring 1.6s, logo assembly 0.55-0.8s.
- Keyframes (names): `bar-fill`, `rise`, `cg-rise`, `cg-float`, `cg-pulse`, `cg-pulse-add`, `cg-march`, `cg-live`, `cg-ping`, `cg-star`, `cg-ripple`.
- Only opacity/transform/scale/translate are animated (no layout properties). Everything motion-related is wrapped in `@media (prefers-reduced-motion: no-preference)`; the reduce branch gives the finished state.

### 1.7 Breakpoints

No custom breakpoints. The mock relies on Tailwind v4 defaults: sm 640, md 768, lg 1024, xl 1280. Hand-written media queries: `min-width 1024` (15x), `max-width 767` (12x, phone pass), `min-width 768` (9x), `min-width 640` (6x), `max-width 1023` (2x), one `min-width 900` (cg-mini-box). So "phone" = max 767, "desktop layout" = 1024+, nav switches at xl (1280): `xl:block` desktop nav, `xl:hidden` menu button; header CTA `md:inline-flex`.

### 1.8 Z-index ladder (verified from CSS)

`.site-header` 40, `.mbar` 50, `.nav-menu` 60, `.mnav` 90, `.sheet` 95, `.viewer` 100, `.skip` 200; inside player: tap 3, top 4, body 4, stickers 4, end card 6.

### 1.9 Existing scaffold vs. what C needs

Scaffold `global.css` already has: the full palette; shadcn semantic roles; `@theme inline { --font-sans: 'Geist Variable' }` (must change to Figtree); `.dark` block (unused). Missing: `--shadow-sticker`, `--shadow-lift`, `--ease-soft`, Figtree font, the `@layer base/components` blocks, `cg-extra.css`. `BaseLayout.astro` has `theme-color #041A24` (C uses #ECFAF7), no `color-scheme` meta, no viewport-fit=cover. `src/pages/index.astro` is still the Astro default stub (verified).

---------------------------------------------------------------------------

## 2. Component catalogue

Legend: HP = homepage, IN = the 17 inner pages, 404.
CSS approach key: **Cust** = custom class in `@layer components` (HP lines 128-468); **Util** = Tailwind utilities in markup; **Extra** = `assets/cg-extra.css` (unlayered, loaded after).

### C01 Skip link
- Pages: all. Markup: `<a class="skip" href="#main">İçeriğe geç</a>`. Cust `.skip` (off-screen top -4rem, focus -> 1rem, ink-950 pill, z 200).
- JS none. Data none.

### C02 Review ribbon ("Yön C · Hikâye: ...")
- Pages: all 19. Markup `#ribbon.ribbon > .ribbon-inner > p + button#ribbon-close`. Ink-950 bar, 13px text.
- JS: HP line 1381 removes it on click; `cg-mobile.js` remembers closing in `sessionStorage['cg-ribbon-closed']` and on phones turns the `<p>` into a one-line toggle (role=button, `is-open`).
- This is a REVIEW AID for the mock (HP comment line 297: "Review aid for the orchestrator"). DO NOT port to production. Also drop the `| Yön C: Hikâye` suffix from every `<title>` (lib.py shell line ~848).

### C03 Thin top bar
- Pages: all. Markup: `.topbar` > flex row: left "ICEF akrediteli acente, IAS #7081" (badge-check) and "6 şehirde ofis, istersen online" (md+); right "Veliler için" link (`data-parent-link`), phone link `tel:+902129092034` (md+), "Hafta içi 09:00-18:30" (lg+).
- Cust `.topbar .tb-item .tb-link`; Util for layout. JS: `[data-parent-link]` click switches the process tab and the form "who" toggle to parent (HP line 1689); on pages without a process section (`has_process` false) the generator rewrites the href to `/c-hikaye/#nasil-calisiyoruz` (lib.py shell, verified).
- Data: phone, hours, ICEF text, office count (single site-config object).

### C04 Header + desktop nav
- Pages: all. Markup: `header.site-header#top` > logo link (`<img src=".../campus-global-logo.png" width=500 height=166 class="h-9 md:h-10 w-auto">`), `nav[aria-label=Programlar]` (xl+) with `ul > li > a.nav-link[data-program]` for Dil okulu, Üniversite, Yüksek lisans, Lise, Yaz okulu, Work & Travel, then `details.nav-more` "Diğer" (summary `.nav-link`, panel `.nav-menu`) with Work & Study, Diploma & sertifika, Teach in USA, Sınav hazırlık; header CTA `a#header-cta.btn.btn-primary.btn-sm` (md+); menu button `#menu-btn` (below xl).
- CSS: Cust `.site-header` (white 94% + `backdrop-filter: saturate(1.4) blur(10px)`), `.nav-link` (pill hover teal-50), `.nav-menu` (absolute right, 250px, radius 18, shadow-sticker), `.header-cta.is-quiet` (fades out when a form is on screen), `.menu-btn`.
- JS: `details.nav-more` closes on outside click (HP line 1399-1402). CTA fade is driven by the IntersectionObserver in C19/J13. Inner pages mark the current line with `aria-current="page"` (generator `shell()`, `nav` key; Diğer uses the summary).
- Data: nav tree (label, href, `data-program` key, icon for mobile).

### C05 Mobile / tablet menu (`#mnav`)
- Pages: all. Full-screen `div.mnav[hidden][role=dialog][aria-modal]` fixed inset 0, z 90, white. Contains logo, close `#mnav-close`, `ul.mnav-list` (9 links each with a Lucide icon: languages, graduation-cap, book-open, school, sun, plane, briefcase, file-text, users), then primary CTA and phone button.
- JS (HP 1385-1403): open/close with `aria-expanded`, scroll lock via `html.is-locked`, focus to close button, focus trap (`trapTab`), Escape, closes when any link inside is clicked.
- Port: native `<dialog>` with `showModal()` would replace the manual trap (inference; behaviour differences not tested).

### C06 Breadcrumbs (IN only)
- Markup `nav.crumbs.mx-auto.max-w-[1200px].px-5.pt-4 > ol > li` with Lucide chevron-right separators and `aria-current="page"` on the last item. First crumb "Ana sayfa". Cust (inner CSS) `.crumbs`: 13px, links teal-700 weight 650.
- No JSON-LD in the mock (verified: grep for `ld+json`, `canonical`, `og:title`, `hreflang`, `robots` finds nothing in any C file). BreadcrumbList schema must be added in the Astro build (SEO stage).
- Data: ordered `[label, href]` list from the route tree. Phone: link tap area padded to 44px.

### C07 Hero (HP and IN, same skeleton)
- Section `section.soft-panel[aria-labelledby="hero-title"]` (CSS selectors depend on that attribute, section 9). Inner grid `lg:grid-cols-[minmax(0,1fr)_340px] xl:gap-20`.
- Left column order (DOM): optional `.pill` (IN) or `.cg-eyebrow.cg-hero-eyebrow` (HP: "Yurtdışı eğitim danışmanlığı"), `h1#hero-title.h1 > span.hl`, phone-only proof blocks (`.cg-hero-proof` text card, hidden by C9 CSS; `.cg-hv` photo-card row, shown on phones), `p.lead` (HP has `.cg-l-long` / `.cg-l-short` variants; phones hide the lead entirely, C8), CTA row (`a#hero-cta.btn.btn-primary.btn-lg` + `button.btn-soft[data-wa]` from sm), `p.micro`, `ul.trust` (Google placeholder + ICEF; hidden on phones), then the story rail (C08) which has `order-first` on mobile so rings appear before the H1 block, `lg:order-none lg:mt-9` on desktop.
- Right column (lg+): `#hero-player.player-inline` (340px wide, auto-margin-left): the inline story player (C09). Not rendered below 1024.
- Phone first screen (cg-extra.css C6/C8/C9, user-tuned 2026-11-03): rings 74px, no rail caption, no ring-sub, lead hidden, trust hidden, a swipeable row of 118x148 photo cards (`.cg-hv-row`, 4 items) with name and result, one line "12.500+ öğrenci · ★ 4,9 örnek". The HTML for the old text proof card is kept but `display: none` on phones; both blocks exist in the DOM (duplicate content to remove in the port: keep one).
- IN heroes differ only by: `.pill` text (e.g. "Üniversite · Lisans"), H1, lead, trust items (two `li`, program-specific icon + ICEF), rail title (e.g. "Üniversiteye gidenlerin hikâyeleri"), and 2 to 4 story rings instead of 8 (counted per page: hubs 3-4, detail pages 2-3).
- JS: hero entrance animation is CSS only (`cg-rise` staggered, backwards fill). Parallax (cg-extra.js, desktop only, `scrollY*0.07` clamped 0-38px) on the player wrapper. Scroll-in float animation on the player (`cg-float` 7s).
- Data: eyebrow/pill, h1, lead (+short), rail story keys, trust items, micro text, rail title, `CG_PAGE` {program, country}.

### C08 Story rail (rings)
- `div.rail-block` > `.rail-cap` (title + camera-icon note "Görseller örnektir") + `.rail-wrap` > `ul#rail.rail` (flex, overflow-x auto, `scroll-snap-type: x proximity`, scrollbar hidden) of `li > button.story-btn[data-story=N]` + final `a.story-btn.ring-add#ring-add` ("Sıra sende", plus icon) + desktop arrows `#rail-prev/#rail-next` (hidden unless `(min-width:1024px) and (hover:hover)`).
- Ring: `.ring` 74px (56px at phone before C6/C8; final phone value 74px), conic gradient border (3px), inner white-ish circle with 200x200 photo, `.ring-badge` "örnek" pill (hidden on phones), label + sub-label. States: `.is-playing` (scale 1.07, teal label), `.is-seen` (grey ring #C8DFE8), hover scale 1.05, idle "breathing" `cg-pulse` 3.4s with staggered delays (nth-child 2n/3n), add-ring pulse 2.6s.
- JS: arrows scrollBy +/-280 with show/hide at scroll ends (HP 1656-1669); click on `[data-story]` opens the viewer at that story (HP 1624); seen/playing classes set from player callbacks.
- Data: 8 stories on HP (Almanya lisans, Malta dil okulu, İngiltere yüksek lisans, Yaz okulu, Hollanda lisans, İrlanda dil okulu, Amerika Work & Travel, Veli gözüyle); 2 to 4 on IN (program-relevant, defined in `lib.py reg(...)`, about 20 story keys). Thumbnail = first slide photo cropped 200x200 (Malta uses focal point `fp-x=0.72&fp-y=0.66`).

### C09 Autoplay story player (inline hero + full-screen viewer)
- Structure (built by `playerMarkup()`, HP 1437-1475): `.player` (aspect 9/16, radius 28, ink-900 bg) > `img.player-img` (fades in on `load`), `.player-shade` gradient, `.player-top` > `.bars` (one `.bar > i` per slide, 3px high) + `.player-head` (avatar logo mark 24px, name "Campus Global", `player-sub`, "örnek" chip, pause button, expand or close button), invisible `.tap-prev` (left 32%) / `.tap-next` (right 68%) zones, `.player-stickers` (white rotated `sticker-loc` pill with round flag + place, mention placeholder), `.player-body` (kicker pill teal-400, `.story-title > span` white highlight boxes, `.story-ph` placeholder paragraph, CTA button on the last slide, "Bu yolu danışmana sor" reply bar on others), `.player-end` end card ("Hepsini izledin. Sıra sende." + "Baştan izle"), a `sr-only` live region.
- Behaviour (class `StoryPlayer`, HP 1477-1568): 5200ms per slide using a CSS animation on the active bar and `animationend` to advance; reduced motion = static (no autoplay, `is-static`). Pause reasons are a `Set` (`user`, `hold`, `hover`, `focus`, `offscreen`, `hidden`, `viewer`, `closed`, `end`) so independent causes do not fight. Press-and-hold >= 230 ms on a tap zone pauses and the following click is swallowed. Next/prev cross story boundaries. `loop: true` on the hero, ends with the end card in the viewer. Preloads the next slide image. Announces "<sub>, i / n" for screen readers only in the viewer.
- Hero instance: created only when `matchMedia('(min-width:1024px)')` matches (also on `change`), so phones never download it; paused until `IntersectionObserver(threshold .35)` says visible; pause on mouseenter/focusin; pause on `document.hidden`; "expand" button opens the viewer at the current slide.
- Viewer (HP 1583-1626): `#viewer` fixed full-screen ink-950 94% overlay, player fills it on phones, centered `min(100dvh - 48px, 780px)` high at 640+ with side arrows `#viewer-prev/#viewer-next` (story-level). Keys: Esc close, left/right slide, space toggles pause (when focus not on an interactive element), Tab trapped. Focus returns to the triggering element. Scroll locked via the shared layer counter.
- CTA wiring (`storyAction`, HP 1575): story's `formProgram`/`formCountry`/`parent` set the shared form state (J3), close the viewer, then smooth-scroll to `#ucretsiz-danismanlik` (CTA) or `#soru` (reply) and focus the name field (`#f-name`/`#q-name`).
- Data per story: `{sub, place, flag, formProgram, formCountry, parent?, slides:[{img, alt, kicker, title, ph, end?}]}`. Slide copy is always the same three beats: "Başlarken / İlk endişesi neydi?", "Süreçte / Neyi birlikte çözdük?", "Şimdi / Bugün ne diyor?" with `[veri: ...]` placeholders. Images 720x1280 Unsplash. This is the biggest piece of REAL content the site does not yet have: real consented student stories (photo/video, quote, name, city).
- Port: see section 4 (recommend a vanilla TS module or React island loaded only where needed).

### C10 Result ticker (HP only)
- `section.cg-ticker#sonuclar` > label (red live dot with ping, "Son sonuçlar", "örnek", pause button) + `.cg-marquee[data-cg-marquee]` (edge mask gradient) > `ul.cg-track` of 10 `li.cg-res` chips: initials avatar `.cg-av-1..5`, hidden-on-desktop photo avatar `.cg-av-ph` (phone), round flag `.cg-flag`, long text `.cg-res-t` (desktop) and short text `.cg-res-s` (phone), verified badge icon.
- JS (cg-extra.js): duplicates the items once with `aria-hidden="true"`, sets `--cg-dur`, `animation: cg-march` translateX 0 to -50%; pause button toggles `.is-paused`; pauses on hover/focus-within and when off screen (IO). Reduced motion: no animation, marquee becomes horizontally scrollable, pause button hidden.
- Data: 10 items `[initials, colorIndex 1-5, flag, name, text]`. All names invented ("Ece K.", "Mert A.", ... ) and labelled "örnek". Not real. Must be replaced by real consented results or removed before launch (see section 9).

### C11 Program chooser "poll" + short form "question sticker"
- HP `#yolunu-sec`: grid `lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]`. Left `.poll[role=group]` with `p.poll-q` and `ul.poll-list` of 6 `button.poll-opt[data-program][aria-pressed][aria-controls]` (icon circle, name, hint, check circle) each followed by `div.poll-detail[hidden]` (paragraph, `p.pd-places` with map-pin, "Bu yolu danışmana sor" `a[data-ask]`). Below: `p.poll-more` with 4 links (Work & Study, Diploma & sertifika, Teach in USA, sınav hazırlığı). Fill animation: `.poll-opt::before` width 0 to 100% (0.45s) on `aria-pressed=true`.
- Right: `form#soru.qbox[data-hide-cta][novalidate]` (teal-400 header with avatar half-overlapping the top edge, program chip `#q-program` showing the chosen lane + "Değiştir", fields name/phone, KVKK checkbox, submit "Beni arayın", WhatsApp link, hidden `#q-done` success panel).
- Phone (cg-extra.css ~"PHONES: program chooser"): `.poll-list` becomes a 2-column tile grid, hints hidden except for the selected option, the open detail spans both columns (`li:has(.poll-detail:not([hidden])) { grid-column: 1 / -1 }`).
- IN: same visual, but a generic sub-chooser: `.poll[data-choices]` with `button.poll-opt[data-choice]` (toggle: only one open, click again closes); next to the same `form#soru`. No `data-program`, so it does not touch the shared program state.
- Data (HP): 6 lanes `{key, icon, name, hint, detailText, places}` where places are either text or `[veri: ...]`. IN: `chooser(qid, question, options[(icon, name, hint, detail_html)])`.

### C12 Proof panel "Kanıt panosu" (HP only, `#kanit`, `.cg-proof`)
- Head: eyebrow, H2 "Sözümüz değil, kanıtlarımız konuşsun.", lead (hidden on phones), ICEF card `.cg-icef` (real badge image, clipped by a `clip-path` polygon so the jpeg's grey corners are cut; "ICEF akrediteli acente", "IAS #7081", placeholder link).
- Counters `dl.cg-counters`: 4 `.cg-count-card` (teal-50, radius 26): "12.500+ öğrenci yola çıktı" (with 4 initials avatars), "%96 kabul oranı" (SVG progress ring r=15.9155 `pathLength=100`, `--off:4`), "4,9 / 5 Google puanı" (5 star icons), "6 şehirde ofis" (6 red pips). Numerals animate with `data-cg-count`, `data-prefix`, `data-suffix`, `data-decimals`.
- Lower grid `.cg-lower` (`lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]`): (a) Google-style review carousel `.cg-car[data-cg-car]`: header with a "G" glyph in conic gradient text, "4,9 / 5", stars, "1.240 yorum", prev/next/pause controls; `ul.cg-car-track` (scroll-snap x mandatory, masked edges) of 5 `li.cg-rev` cards (initials avatar, name, "İzmir · Almanya, lisans", stars + "3 hafta önce", quote; phone variant shows a 132px photo with gradient and a one-line quote); dots row `.cg-dots`. (b) Turkey office map `.cg-map[data-cg-watch]`: heading "6 şehirde ofis" + link to `/iletisim/#ofisler`, `svg.cg-map-svg viewBox="0 0 920 400"` with a single `path.cg-land` (teal-100 fill, teal-200 stroke; path data is in `.working/gen-c/extra/turkey_path.txt`, 3,920 bytes, smoothed outline traced from the earlier dotted map) and 6 absolutely positioned `a.cg-pin` links with percentage `left/top` (`İstanbul 17.37/19.2 t`, `Bursa 17.62/31.5 l`, `Ankara 37.04/35.7 t`, `İzmir 7.87/58.2 b`, `Antalya 26.05/81.0 b`, `Adana 49.55/79.5 b`), a red dot with white ring and a 2.6s ping pseudo-element, label pill placed above (t), below (b) or left (l).
- One discreet note: "Rakamlar ve yorumlar örnektir (ofis ve ICEF hariç)." (phones: "Rakamlar ve yorumlar: örnek").
- JS: counters (rAF ease-out cubic, `toLocaleString('tr-TR')`), reveal-on-scroll, ring fill via CSS transition triggered by `.is-in`, star pop `cg-star`, pins fade/drop with stagger `--i`, carousel (auto-advance 5.5s, pauses on hover/focus/touch/off-screen/hidden/user pause, arrow keys on the track, dots with `aria-current`).
- Data: ICEF IAS 7081 (real per memlog), office list (real: İstanbul Merkez, Ankara Çankaya, İzmir Alsancak, Bursa Nilüfer, Antalya Konyaaltı, Adana Seyhan), counters 12,500 / 96 / 4.9 / 6 and 5 reviews (SAMPLE, invented), "1.240 yorum" (invented).
- Phone version (C10, user 2026-11-03): no lead, ICEF as a pill, numbers in ONE 4-column band (`1.3fr .95fr .9fr .65fr`) with divider lines, reviews as photo-led cards (flex-basis `min(52vw, 200px)`), map smaller with the link as its title. #kanit height 1024px to 763px (memlog).

### C13 Process "Nasıl çalışıyoruz?" (HP and IN, different depth)
- Shell: `section#nasil-calisiyoruz.soft-panel` > `.how-grid` (3 areas intro/chat/notes; from 1024: two columns, left column `.how-side` is `position: sticky; top: 96px`; below 1024 `.how-side { display: contents }`).
- Left: H2, lead, segmented tabs `div.tabs[role=tablist]` ("Öğrenciysen" / "Veliyseniz"), note card (student: "Ailen de sürece katılsın mı?" with "Veli gözüyle oku"; parent: "Veliler için dört güvence" list with 4 guarantees + CTA "Veli olarak görüşme isteyin").
- Right: `.chat` card: header (logo mark, "Campus Global", subtitle toggled by `[data-for]`), `ol.thread#panel-student` and `ol.thread#panel-parent[hidden]` of 5 `li.step`, each: separator pill, student bubble (right, teal-400), Campus Global bubble (left, ink-50), and on HP an "attachment" bubble `.msg-out` ("Elinize geçen: Yazılı ön plan / Kısa liste ve maliyet tablosu / Başvuru takip dosyası / Vize evrak kontrolü / Varış rehberi ve destek hattı"). Student thread ends with `li.msg-assure` ("Baştan yazılı, sonradan sürpriz yok.").
- HP-only extras (added by `process.py`, `mobile.py`): in each step's separator a mini logo SVG `svg.step-mark` (viewBox `84 72 332 356`; step N shows pieces 1..N filled: p1 #03D6BA, p2 #00A29B, p3 #F61E00, p4 #FF4A33, step 5 adds the charcoal #434041 dot circle r=35 at (328,165.5); dashed slot outlines underneath). Assembly animation: newest piece starts offset (`--dx/--dy`) and transitions in when the mark enters view (`cg-process.js`, IO threshold .6, `.is-armed` then `.is-built`). A 5-segment selector `div.cg-stepper` + prev/next buttons `div.cg-stepnav`: on phones (max 767) only the current step is visible; segment colors follow the logo colors; counter "n / 5".
- IN pages have the OLDER version of this section: numbered pill (`.sep-num`) separators, no mini logos, no `msg-out`, no stepper, no assure bubble, and `cg-process.js` is not loaded (verified: step-mark count is 0 on IN pages; script tag absent). Sally critique C7 flags this inconsistency. Port as ONE component with props (steps, withMarks).
- JS: ARIA tabs (arrow keys cycle, `tabindex` roving), `[data-for]` visibility, "switch to parent" actions (HP 1671-1692); stepper (cg-mobile.js); assembly (cg-process.js); chat messages fade in one by one while scrolling (`cg-rv-msg` added by cg-extra.js).
- Data: per step: label, student question, answer, parent question, parent answer, output chip name. HP has 5 steps (texts verified in HTML). IN pages have 4 steps per panel (5 on `universite/hub` and `work-travel/overview`), counted from the HTML; `iletisim` has no process section.
- Note: the HP content describes service promises (written contract, itemised budget, visa file check, arrival guide). These are the agency's claims, from the brief, not verified facts; client must confirm before launch (memlog also lists sample facts "to confirm with the client" for direction A: 9.500 TL file fee, 18:30 call-back, 45-minute meeting; not necessarily in C).

### C14 "Gidenler anlatıyor" photo story cards + facts (HP only, `#gidenler`)
- Header row with link "Google yorumlarını oku" (placeholder URL), note `.cg-block-note` (phones only), `ul.proof-grid` of 4 `li > button.pcard[data-story]`: 3:4 card (4:5 on phones), full-bleed 720x1280 photo with gradient `.pcard-shade`, top row (white pill "flag + Almanya, lisans" and "örnek" chip), body (quote icon + `[veri: öğrenci yorumu]`, `[veri: öğrenci adı, yaşı, şehri]`, "Hikâyeyi izle" with play circle). Opens the viewer at that story.
- Layout: below 1024 a horizontal snap rail (`grid-auto-flow: column; grid-auto-columns: 78%` / 46% from 640 / `min(70vw, 270px)` on phones, `scroll-snap-type: x mandatory`, bleeds with `margin-inline: -1.25rem`), at 1024+ `grid-template-columns: repeat(4, 1fr)`.
- Facts `dl.stats` (4 cells in 2 cols, 4 cols at lg): "[veri: öğrenci sayısı] öğrenci bizimle yola çıktı", "[veri: Google puanı]", "6 şehir", "IAS #7081". Plain number cells in `.stat-num` are auto-wrapped by cg-extra.js for count-up (regex `^([1-9]\d{0,4})(\+)?(\s+[^\d]*)?$`, minimum value 3).
- Sally critique C4 recommends merging this with C12 (same proof repeated on 4 surfaces). Not done in the mock. Open decision.

### C15 Destinations "location stickers" (HP and 8 IN hubs)
- `section#ulkeler.soft-panel`: filter chips `div[role=group] > button.fchip[data-filter][aria-pressed]` ("Hepsi 15", "Dil okulu 12", "Üniversite 6", "Yüksek lisans 6"; counts are computed in JS from the tiles, so the printed numbers are placeholders) and `ul#dest-grid.dest-grid` of `li[data-programs="dil universite ..."] > a.dest` (round 40px flag `fi fis flag-round fi-xx`, name, tags). Grid 2 cols, 3 from 640, 5 from 1024. Phone: chip row becomes a single horizontal scroller.
- 15 destinations on HP: Almanya, İngiltere, Malta, İrlanda, Kanada, Amerika, Hollanda, İtalya, Polonya, Macaristan, Avustralya, Dubai, Fransa, İspanya, Güney Afrika. IN hubs show a per-program set (flags used overall: ae au ca ch cz de es fr gb gb-sct hu ie it kr mt nl nz pl us za = 20 codes).
- IN pages have the tile grid but no filter chips (`country_tiles()` has none; verified in lib.py). Many tile hrefs point to routes that are NOT built in the mock (218 unbuilt live routes land on the 404).

### C16 Mini proof bar (HP) and inner proof strip (IN)
- HP `section.cg-mini` before the form: shield icon + "Göndermeden önce, arkanda kimin olduğunu bil." + "örnek" + three figures (%96 kabul oranı, 4,9 Google puanı, IAS #7081).
- IN `section.cg-strip` right after the hero (injected by `proof.inject_after_hero`): title (e.g. "Üniversite yolundan örnek sonuçlar") + "örnek" label, 3 counters (program-specific, e.g. universite: 2.100+ başvuru, %93 kabul, 4,9 Google), 2 result chips (flag + invented name + result) + ICEF pill (`.cg-icef-pill`, ink-950). Per-program data in `proof.py STRIP` (9 keys: dil, universite, yukseklisans, lise, yazokulu, diploma, workandstudy, workandtravel, iletisim).
- Data is entirely invented sample data.

### C17 Full lead form (HP and IN, `#ucretsiz-danismanlik`)
- Two columns `lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]`. Left: H2, lead ("Dört kısa soru..."), H3 "Formu gönderince ne olur?" + 3 numbered steps (`.next-steps`, `.step-num` teal circle), `.alt-contact` card (phone `tel:`, WhatsApp button, mailto). Right: `form#lead-form.lead-card[novalidate]`: header with the "Formu kim dolduruyor?" segmented toggle (`.seg`, `Öğrenciyim` / `Veliyim`, `data-who`), fields: name `#f-name`, phone `#f-phone`, program select `#f-program` (11 options), country select `#f-country` (15 countries + "Henüz karar vermedim"), KVKK checkbox `#f-kvkk`, submit `.btn-primary.btn-lg.w-full`, footnote. Labels switch between "sen" and "siz" via `data-l-student` / `data-l-parent`. Success panel `#lead-done` replaces the form.
- Fields (exact): name (autocomplete=name), phone (type=tel, inputmode=tel, autocomplete=tel, placeholder "05XX XXX XX XX"), program, country, KVKK consent. No email, no message, no city field. `name` attributes exist (name, phone, program, country) but there is no `action`/`method`: the form is a front-end demo (HP 1721-1750: `submit` just swaps panels, no fetch). A real endpoint, spam protection and CRM mapping are all missing.
- Inputs: `.input/.select` min-height 54px (48 on phone), radius 14, border 1.5px ink-200; invalid state via `aria-invalid="true"` (red-600 border + red-50 fill); `.err` message with circle-alert icon. Select arrow is an inline SVG data-URI background.
- Memlog/Sally K1 (fixed): forms must open EMPTY and neutral (an earlier version prefilled "0532 12" with an error). Errors show on blur (phone) or submit only.

### C18 Footer (all)
- `footer.site-footer#iletisim[data-hide-cta]` (teal-50, top radius 32): 5-column grid at lg (`lg:grid-cols-[1.3fr_1fr_1fr_1fr_1.3fr]`): brand (logo on a white `.logo-tile`, one-line description, ICEF line, "Kaydı doğrula" placeholder), Programlar (10 links), Rehberler (5 links), Şubeler (6 `li.branch` rows: city + district, dashed separators), İletişim (`address`: the Ankara address, phone, email, WhatsApp placeholder, hours; "Bizi takip et" three placeholders: Instagram, YouTube, TikTok). Bottom bar: copyright "© 2026 Campus Global. Tüm hakları saklıdır.", KVKK aydınlatma metni (anchor to itself, `id="kvkk"`), Çerez politikası (anchor to `#iletisim`), Başa dön.
- The phone number 0212 909 20 34 appears as every office's phone (in `iletisim`), which is the one national number from the live site (memlog).
- Phone: links get 44px min height, branches in a 2-column grid.

### C19 Mobile sticky action bar (all)
- `nav.mbar#mbar` fixed bottom (below 1024 only): two 74px square action buttons ("Ara" `tel:`, "WhatsApp" `[data-wa]`) + flex-1 red CTA "Ücretsiz danışmanlık". Safe-area padding. 
- JS (J13): hidden (`is-hidden`, translateY 115%) when any `[data-hide-cta]` element (footer, `#soru`, `#ucretsiz-danismanlik`) is >= 15% visible, and, on phones, also while the hero CTA `#hero-cta` is in view (so there is never more than one red button on screen). The header CTA gets `.is-quiet` (opacity 0) at the same time (desktop).

### C20 WhatsApp line chooser (all)
- `div.sheet#wa-sheet[hidden]` bottom sheet on phones / centered dialog from 640: title "Hangi konuda yazmak istersin?", three options (Dil okulu ve yaz okulu; Üniversite ve yüksek lisans; Veli olarak bilgi almak istiyorum), each with a `[veri: WhatsApp hattı]` placeholder and `href="#iletisim"` (no real wa.me link). Opened by every `[data-wa]` button. JS: HP 1751-1781 (focus return, Esc, trap, scroll lock).
- Concept (memlog/competitor research): service-specific WhatsApp lines. Real numbers do not exist yet.

### C21 Inner-only content blocks (lib.py + INNER_CSS, verified by reading)
- `facts()` `dl.stats` (4 cells: big value + label; values like "2", "NC", or `[veri: blokaj tutarı]` placeholder).
- `topics()` `.topic` cards (icon circle, H3, paragraph, optional check list) in `md:grid-cols-2 lg:grid-cols-3` (the "…ya özel olanlar" spec section, detail pages only).
- `costs()` `.cost` table: ink header strip teal-400 with receipt icon, rows `cost-row` (label + note, value usually `[veri: tutar]`), footer line with badge-check. This is the "price band" container; ALL prices are placeholders in the mock.
- `faq_section()`: a `.chat` card containing `details.faq-item`; summary is the user bubble (teal-400, right aligned, rounded `20 20 6 20`), answer `.faq-a` a left bubble with the logo avatar. Native `<details>`, no JS (the chevron rotates in CSS). Section id `sss`.
- `related()` `.rel` cards with arrow (soft panel, `id="ilgili"`, `lg:grid-cols-2..4` depending on count).
- `office` cards (iletisim `#ofisler`): 6 cards, `dl` with Adres/Telefon/Saat. Only Ankara has a real address.
- No FAQ schema, no price schema, no Course/EducationalOrganization markup anywhere in the mock.

### C22 404
- Same shell. Content: hero `soft-panel` with pill "404 · Önizlemede yok", H1 "Bu sayfa henüz önizlemede yok.", lead, 2 buttons (home, iletisim), and a decorative chat bubble (lg+); then a "Önizlemedeki 17 sayfa" grid of `.topic` cards linking to the 17 pages. The copy is preview-specific ("preview" wording) and must be rewritten for production (a real 404: search/links to the 6 hubs, popular countries, call button). No hero-player/viewer on the 404 (hero rail absent).

---------------------------------------------------------------------------

## 3. Page templates (ordered section lists, verified by scripted extraction of all 19 files)

Shared chrome on every page, in DOM order: skip link, ribbon (drop), top bar, header, `#mnav`, `<main id="main">`, footer, `#mbar`, `#wa-sheet`, `#viewer`, scripts.

### 3.1 Home (`/`)
1. Hero (C07) with 8-ring rail + inline player (lg+)
2. Result ticker `#sonuclar` (C10)
3. Lane chooser + short form `#yolunu-sec` (C11)
4. Proof panel `#kanit` (C12)
5. Process `#nasil-calisiyoruz` (C13, full version with marks and stepper)
6. "Gidenler anlatıyor" `#gidenler` (C14)
7. Destinations `#ulkeler` with filter (C15)
8. Mini proof bar (C16)
9. Full lead form `#ucretsiz-danismanlik` (C17)
Then footer, mbar, sheet, viewer.
(Memlog: user reviewed this exact order and wanted it kept; Sally critique C4 suggested merging 4+6, not applied.)

### 3.2 Line hub / section page (7 mock pages)
`dil-okullari/hub`, `universite/hub`, `yuksek-lisans/hub`, `lise/overview`, `sertifika/hub`, `work-study/overview`, `yaz-okulu/ingiltere` (acts as hub; its destinations section is titled "Başka ülkelerde de yaz okulu var").
1. Breadcrumbs (C06)
2. Hero with pill + 4-ring rail (C07)
3. Proof strip `cg-strip` (C16)
4. Facts `facts-title` (C21, 4 cells)
5. Sub-chooser + short form `#yolunu-sec` (C11 inner)
6. Destinations `#ulkeler` (C15 tiles, no filter chips)
7. Process (C13 older version)
8. Costs `cost-title` (C21)
9. FAQ `#sss`
10. Related `#ilgili`
11. Full lead form `#ucretsiz-danismanlik`
Variant: `work-travel/overview` replaces 6 with a "Programın kapsamı" `spec` topic section (so it behaves like a detail page).

### 3.3 Product x country / topic detail (9 mock pages)
`dil-okullari/malta`, `universite/almanya`, `yuksek-lisans/abd`, `lise/abd`, `sertifika/kanada`, `work-study/malta`, `work-travel/sartlar`, `yaz-okulu/guvenlik`, plus `work-travel/overview` (variant above).
Order: breadcrumbs, hero, proof strip, facts, sub-chooser + short form, **spec topic cards** (`spec-title`, e.g. "Almanya’ya özel olanlar"), process, costs, FAQ, related, lead form.
Page config: `CG_PAGE = {program, country}` (e.g. `{"program":"universite","country":"Almanya"}`) preselects the form's program/country on load; `CG_STORIES` = 4 program-relevant stories for rail and viewer.
This is the template that maps to the SEO plan's "product x country (x city)" pages. The mock has no city level and no school/price-calculator page.

### 3.4 İletişim (`/iletisim/`)
Breadcrumbs, hero (pill "İletişim", trust = phone + ICEF, 4-ring rail), proof strip (`iletisim` key), "Bize ulaşmanın dört yolu" facts (6 şehir, phone, e-posta, online), "Seni nasıl arayalım?" chooser (Beni arayın / WhatsApp / Ofise geleyim / Online) + short form, "Ofislerimiz" `#ofisler` (6 office cards), FAQ, related, full lead form.

### 3.5 404
See C22. Two sections after shared chrome.

Checked on HP and 4 inner pages (dil hub, malta, lise/abd, iletisim): exactly one `<h1>`, 6 to 8 `<h2>`, 0 images without `alt`. Checked on all 17 inner pages: one `form#soru` each. No page contains JSON-LD, canonical, OG, hreflang or a robots meta (verified by grep).

---------------------------------------------------------------------------

## 4. JavaScript behaviours and how to port them to Astro

Mock facts: one inline classic script on HP (31,857 chars, `'use strict'` IIFE, vanilla, no framework) which was cloned and patched into `assets/site.js` for IN pages (generator `lib.build_site_js()` applies 12 guarded string patches: `window.CG_STORIES` override, `askTarget()` fallback so inner pages without `#soru` fall back to the full form, `parentIdx()`, `[data-choices]` sub-choosers, `window.CG_PAGE` prefill, null guards for missing viewer/menu, IntersectionObserver polyfill stub). Plus three deferred files. Lucide 1.66.0 UMD from unpkg (`window.lucide.createIcons()` replaces every `<i data-lucide>` after load).

| # | Behaviour | Where (HP lines / file) | DOM contract | Recommended port |
|---|---|---|---|---|
| J1 | Ribbon close, sessionStorage | 1381 / cg-mobile.js | `#ribbon`, `#ribbon-close` | Drop (review aid) |
| J2 | Mobile menu, scroll lock, focus trap, Esc | 1385-1403, helpers 1361-1380 | `#menu-btn[aria-expanded]`, `#mnav[hidden]`, `#mnav-close` | Vanilla `<script>` in Header.astro; or `<dialog>`. Needs the shared lock counter (J2/J6/J12 all use one `layers` counter and `html.is-locked`) |
| J2b | "Diğer" `details` closes on outside click | 1399 | `details.nav-more` | Vanilla, 5 lines |
| J3 | Shared selection state: program, country, who (student/parent) | 1405-1436 | `.poll-opt[data-program]`, `a[data-program]`, `[data-ask]`, `#lead-form [data-who]`, `a[data-who]`, `#f-program`, `#f-country`, `#q-program-text`, `#q-program-change`, `[data-l-student/parent]` | Tiny shared store module (nanostores or a module singleton + CustomEvent). Cross-component: rail/viewer CTAs, chooser, both forms, nav links. Note it is NOT persisted across page loads; clicking a hub link in nav (`data-program`) sets state on a page that is about to unload (inference from the code). If cross-page prefill is wanted, use query string or `sessionStorage` (design decision, not in the mock) |
| J4 | StoryPlayer class | 1437-1568 | markup built from a string | Own module `story-player.ts` (vanilla class works as is). React rewrite is possible but adds hydration for little gain because state is a plain imperative machine driven by CSS animation events |
| J5 | Rings seen/playing | 1570-1573 | `.story-btn[data-story]` | Same module |
| J6 | Full-screen viewer | 1583-1626 | `#viewer`, `#viewer-player`, `#viewer-prev/next` | Same module; lazy: instantiate on first open (the mock already does this: `ensureViewer()`) |
| J7 | Hero inline player (>= 1024 only, IO + hover/focus/visibility pause) | 1628-1655 | `#hero-player` | `client:media="(min-width: 1024px)"` equivalent: dynamic `import()` guarded by `matchMedia` |
| J8 | Rail arrows | 1656-1669 | `#rail`, `#rail-prev`, `#rail-next` | Vanilla, in Rail component |
| J9 | Process tabs (ARIA, roving tabindex, `[data-for]`) | 1671-1692 | `[role=tab]`, `[role=tabpanel]`, `[data-for]` | Vanilla in Process component |
| J10 | Destination filter (counts computed) | 1694-1705 | `.fchip[data-filter]`, `#dest-grid > li[data-programs]` | Vanilla. Counts can be computed at build time (they are derivable) and the script only toggles `hidden` |
| J11 | Form validation (name required, KVKK required, phone rule) | 1706-1750 | `#soru` and `#lead-form` with `-err` siblings | Keep progressive enhancement: real `<form method="post" action=...>` that works without JS, script adds inline validation. Phone rule: strip non-digits, strip leading `90` when 12 digits, strip leading `0` when 11 digits, then must be 10 digits starting 2-5 (so landlines pass too). Submission currently fake. Endpoint/CRM/spam protection undecided |
| J12 | WhatsApp sheet | 1751-1781 | `#wa-sheet`, `[data-wa]`, `[data-close]` | Vanilla (or `<dialog>`) |
| J13 | Sticky CTA visibility | 1782-1792 | `[data-hide-cta]`, `#hero-cta`, `#mbar`, `#header-cta` | Vanilla IO, ~20 lines |
| J14 | Icons: `lucide.createIcons()` | 1794 | `<i data-lucide="name">` | Replace with build-time inline SVG (see below) |
| J15 | cg-extra.js: auto counters, scroll reveal, ticker, review carousel, hero parallax, button ripple | whole file | `[data-cg-count]` (+ `data-prefix`, `data-suffix`, `data-decimals`), `.stat-num`, `main > section`, `[data-cg-marquee]`, `[data-cg-car]`, `[data-cg-watch]`, `#hero-player` | Port file nearly as is as a module loaded on pages that have those elements. Counters write the FINAL text into the DOM at load (`el.textContent = finalText`) and only animate when in view, so the HTML can ship the final numbers (SEO safe) |
| J16 | cg-mobile.js: phone step selector | whole file | `[data-cgs-stepper]`, `[data-cgs-go]`, `[data-cgs-prev/next]`, `.chat`, `.thread .step` | Vanilla in Process component |
| J17 | cg-process.js: logo assembly | whole file | `.step-mark`, `.is-armed`, `.is-built` | Vanilla; CSS in cg-extra.css `step-mark` rules |
| J18 | Inner sub-choosers + page prefill | site.js patches | `.poll[data-choices]`, `[data-choice]`, `window.CG_PAGE` | Props: `<Chooser>` + page frontmatter program/country; no globals |

Island strategy (recommendation, based on reading; not tested):
- Pure static (zero JS): header/top bar/footer markup, breadcrumbs, hero text, facts, topic cards, cost table, FAQ (native `<details>`), related cards, office cards, destination tiles, lead form HTML, ticker markup, review markup, map SVG.
- One small shared client bundle per page (vanilla TS): menu, sheet, forms, CTA visibility, tabs, chooser, filter, rail arrows, reveal/counters/ticker/carousel, process stepper/assembly. For scale: today's inline HP script is 31,857 characters (it includes the 8 story definitions and the player), plus cg-extra.js 10,851 B, cg-mobile.js 3,952 B, cg-process.js 1,151 B. Load each module only when its anchor element exists (they are already guarded).
- Story player + viewer: separate lazy chunk, triggered by first click or (>= 1024) idle/visible. React is NOT required. If the team insists on React for the player (project has `@astrojs/react`), use `client:media="(min-width: 1024px)"` for the hero instance and `client:load` on first interaction for the viewer, and bridge the rail buttons with a custom event, because the rail buttons (static HTML) and the viewer must talk to each other and to the form state.
- Do not let React own the forms unless there is a reason: they need to work without JS and are the conversion path. The scaffold only has `ui/button.tsx` from shadcn, so there is no Input/Select/Checkbox to reuse yet.
- Icons: 81 distinct Lucide icon names appear in markup and JS strings (list in section 6). `lucide-react` is installed in the project (verified in `node_modules`), but it renders React components. For static Astro pages use build-time inline SVG (for example an Astro Lucide package or copying the 81 SVG nodes into a sprite). Which package to use was not checked. Inline SVG removes the runtime `createIcons()` swap, which currently causes a layout shift because `<i>` is replaced after load (inference; the mock's `.lucide` rule sizes the SVG at `1.15em`).
- The player builds markup with `<i data-lucide>` strings and calls `createIcons()` after; in a vanilla port, inline the 7 icons it needs (pause, play, maximize-2, x, send, plus chevrons for viewer arrows).

---------------------------------------------------------------------------

## 5. Rendering/SEO-relevant facts of the mock's markup (for the Astro build)

- Semantic structure is good: one H1, section headings with `aria-labelledby`, `nav[aria-label]`, `address`, `dl` for stats, `ol` for steps, real links for destinations, real `button`s for interactions, `[hidden]` + `aria-controls` for disclosure, `role=tab`/`tabpanel`, `role=dialog aria-modal` for menu/sheet/viewer.
- Content that is in the DOM but initially hidden: all poll details (`hidden`), parent process panel (`hidden`), parent note card, lead "done" panels, the unselected process steps on phones (`display:none` via CSS). Whether Google gives full weight to `hidden`-attribute text is general knowledge I have not verified here; for SEO-critical copy (country detail text, FAQ answers) prefer visible content or native `<details>`.
- Hidden duplicates on HP: `.cg-hero-proof` (hidden on phones by C9; desktop hidden by default), `.cg-l-long`/`.cg-l-short` lead variants, `.cg-res-t`/`.cg-res-s` ticker text variants, `.cgp-rev-qs` vs `.cg-rev-q` review quote variants, `.cgp-nl`/`.cgp-ns` note variants. They exist to serve desktop vs phone with CSS only. For production, choose one text per block (responsive copy via CSS duplicates doubles words in the HTML).
- Ticker clones are `aria-hidden`, created by JS (so not in crawled HTML).
- HP HTML = 164,946 characters (166,677 bytes); each IN page ~95-100 KB, of which ~43.8 KB is the inline Tailwind CSS block repeated per page (HP: 38.4 KB CSS and a 31.9 KB inline script). In Astro both become cached external assets.

---------------------------------------------------------------------------

## 6. Asset inventory

### 6.1 Brand images (all hotlinked from the live client site; verified reachable with `curl -I`: HTTP 200)
| File | Used in | Dimensions / size (downloaded and measured with `sips`) |
|---|---|---|
| `https://campusglobal.com.tr/campus-global-logo.png` | Header logo (`h-9 md:h-10 w-auto`), mobile menu, footer logo tile | 500x166, 16,682 B, PNG with transparency (memlog: 62.5% fully transparent; charcoal wordmark needs a light surface) |
| `https://campusglobal.com.tr/Campus%20Global%20Logo%20Tek.png` | Favicon link, story avatars (24 px), chat avatars (30/36 px), qbox avatar (40 px), FAQ avatars, `CUBE` constant in JS | 500x500, 11,841 B (the mark alone) |
| `https://campusglobal.com.tr/icef-agency-badge-7081.jpeg` | Proof panel ICEF card (`width=650 height=762`, shown at 88px / 40-46px phone, clipped with `clip-path`) | 650x762, 92,384 B JPEG with grey corners (`#F5F5F5` bg) |

For production: copy these into `public/` or `src/assets` (the client owns them; the live site hosts them today, so hotlinking would break when the old site is replaced). A real SVG of the logo would be better than the PNG (not verified to exist). The `step-mark` SVG is a hand-drawn reconstruction of the mark (hexagon of triangles with the upper-right two missing, plus a dot; memlog: "per renderer B" the mark is 6 triangles, not a cube).

### 6.2 Photos (all Unsplash hotlinks, 23 unique photo IDs, verified by regex over all 19 pages + JS)
URL pattern: `https://images.unsplash.com/<photo-id>?auto=format&fit=crop&w=<W>&h=<H>&q=<75|80>` (+ `&crop=focalpoint&fp-x=0.72&fp-y=0.66` for the Malta thumb).
Sizes requested (occurrence counts): 720x1280 (208: story slides, photo cards), 200x200 (60: ring thumbs), 72x72 (10: ticker avatars), 420x300 (5: review photos on phones), 240x300 (4: hero photo cards on phones), 96x96 (3: hero avatars).
Photo IDs by role (from `lib.py PHOTO` + `proof.py`): de1 `photo-1560969184-10fe8719e047`, de2 `photo-1657804121031-d309818fd20c`, de3 `photo-1642764984351-0bc68da72f5a`, mt1 `photo-1736531966731-13a77c33b61b`, mt2 `photo-1736531966511-181b82f3c238`, mt3 `photo-1603287208750-496eec1bd190`, gb1 `photo-1686002359940-6a51b0d64f68`, gb2 `photo-1784359065403-93da31c36115`, gb3 `photo-1470215645605-f2afbb72eedb`, su1 `photo-1563902242731-bcde8ffa1d36`, su2 `photo-1571260899304-425eee4c7efc`, su3 `photo-1758272960336-e304478e50de`, nl1 `photo-1541687664971-639c2f8b63f3`, nl2 `photo-1584003564911-a7a321c84e1c`, nl3 `photo-1588777930357-fb171e43f7ae`, ie1 `photo-1788108621597-1b88834d2adb`, ie2 `photo-1779551252876-28ec710ed5b9`, ie3 `photo-1776109205667-087e5e19bae2`, us1 `photo-1522199873717-bc67b1a5e32b`, us2 `photo-1790337430830-2b53a4697f72`, us3 `photo-1528916451049-e5d097b61db2`, pa1 `photo-1534818113099-dbe2b2e800ae`, pa2 `photo-1687992176093-6417a93fa3d0`.
Alt texts are Turkish and each begins "Örnek görsel: ..." (scene descriptions). I did not open the photos to confirm the descriptions match.
Licensing: the memlog only says "verified Unsplash photos" and that they are "labelled örnek". It records no license review. From general knowledge (not re-verified today): the Unsplash License permits free commercial use without attribution. The real issue is not the license: these are strangers' photos presented as Campus Global students/parents in story, testimonial and review contexts. They are placeholders for the mock and must be replaced by real, consented photos/videos before a public launch (also an SEO/trust risk: fake reviews). Do not hotlink Unsplash in production; download, resize (AVIF/WebP) and serve from the site if any stock image stays (use for generic country scenery only).

### 6.3 Fonts
Figtree (Google Fonts CSS2, `wght@300..900`, display=swap; woff2 files v9 from fonts.gstatic.com, verified by fetching the CSS); Inter (lira sign only). Not installed locally: `node_modules/@fontsource-variable` contains only `geist` (verified). To self-host: add `@fontsource-variable/figtree` and a lira-only Inter subset (package choice not verified).

### 6.4 Icons and flags
- Lucide 1.66.0 UMD from `https://unpkg.com/lucide@1.66.0/dist/umd/lucide.min.js`. 81 icons used: anchor, arrow-left, arrow-right, arrow-up, award, badge-check, bed-double, bike, book-marked, book-open, briefcase, building-2, calendar-days, calendar-range, camera, chart-line, check, chevron-down, chevron-left, chevron-right, circle-alert, clipboard-check, clock, compass, file-badge, file-check, file-text, flag, flame, folder-check, globe, graduation-cap, heart-handshake, heart-pulse, home, id-card, landmark, languages, layers, list-checks, lock, mail, map, map-pin, maximize-2, menu, message-circle, microscope, pause, pen-line, phone, plane, play, plus, quote, receipt, refresh-cw, route, scale, school, send, shield-check, shuffle, signpost, smartphone, sparkles, star, stethoscope, store, sun, target, trophy, umbrella, user-check, users, utensils, video, wallet, waves, wrench, x. (Extracted by regex from markup + JS; the list may include icons used by the generator only on a subset of pages.)
- flag-icons v7 (`https://cdn.jsdelivr.net/gh/lipis/flag-icons@7/css/flag-icons.min.css`), "1x1" square set via `fi fis fi-<cc>`: 20 codes used (ae au ca ch cz de es fr gb gb-sct hu ie it kr mt nl nz pl us za). Round crop done in CSS (`border-radius: 999px; background-size: cover`). Ship only these 20 SVGs rather than the full CSS.

### 6.5 Other generated artifacts
- Turkey outline path: `.working/gen-c/extra/turkey_path.txt` (3,920 B; moves to a component constant).
- Review-hub thumbnails exist (`mockups/site/thumbs/c-desktop.jpg`, `c-mobile.jpg`), not needed for the site.
- No video files, no PDFs.

---------------------------------------------------------------------------

## 7. Tailwind usage (C loads `@tailwindcss/browser@4`, deferred)

### 7.1 How the mock uses Tailwind
- `<script defer src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4">` and one `<style type="text/tailwindcss">` (38,430 B on HP; 43,829 B on every IN page = home CSS + inner CSS, measured; the memlog's 44-57 KB figure was about direction A) holding: `@theme static { ... }`, `@layer base`, `@layer components` (all custom component classes written as plain CSS using `var(--color-*)`), keyframes, and a reduced-motion block. Utilities (the 127 distinct non-custom class tokens below) are generated by the CDN compiler at runtime.
- `cg-extra.css` is a normal stylesheet linked AFTER, NOT inside any `@layer`, so it overrides both utilities and layered component rules. The phone-pass depends on that (for example `section [class~="py-14"] { padding-block: 44px }` is meant to beat the `py-14` utility). In a compiled build, keep `cg-extra.css` unlayered and imported after `@import "tailwindcss"`; if you move it into `@layer components` or `@layer utilities` several phone overrides will silently stop winning (inference from cascade rules; not tested).
- `@theme static` is used so every token is always emitted as a CSS variable (the custom CSS references `var(--color-ink-700)` etc. directly, and Tailwind v4 normally emits only theme variables it sees used; general knowledge, not tested here).
- Sizing/layout is mostly Tailwind utilities; look-and-feel (stickers, rings, bubbles) is custom CSS.

### 7.2 What must be in the Astro CSS entry (copy plan)
1. `@import "tailwindcss"` (already in `global.css`). The scaffold also imports `tw-animate-css` and `shadcn/tailwind.css`; neither is needed by C. Their preflight/base additions (`@apply border-border outline-ring/50` on `*`) change default border and outline colors; C's focus ring is `3px solid teal-500`, so reconcile.
2. `@theme static`: palette (already present) + add `--font-sans: "Figtree Variable", "Inter", ui-sans-serif, ...`, `--shadow-sticker`, `--shadow-lift`, `--ease-soft`.
3. HP lines 107-482 as is: `@layer base` (html scroll behavior, `html.is-locked`, body font/background/size, heading `text-wrap`, `:focus-visible`, `::selection`) and `@layer components` (all classes in section 2), keyframes `bar-fill`, `rise`, reduced-motion block, `h1,h2,h3 { font-feature-settings: "ss01" }`, `body { font-variant-ligatures }`.
4. INNER_CSS block from `lib.py` lines 111-175 (crumbs, pill, sec-head, topic, cost, faq, rel, office, step-strip).
5. `cg-extra.css` unlayered, last.
6. Tailwind v4 preflight provides `[hidden]` display none; many components rely on the `hidden` attribute (menu, sheet, viewer, poll details, error messages, parent panel), so do not disable preflight (general knowledge; the mock works because the CDN build includes preflight).

### 7.3 Utility patterns to be compiled (all 127 non-custom class tokens, with page counts; counts are total occurrences across the 19 pages)
Layout/container: `mx-auto`(272) `max-w-[1200px]`(272) `px-5`(254) `md:px-8`(272) `px-4`(18) `sm:px-6`(18) `py-14`(52) `md:py-20`(53) `py-12`(21) `md:py-16`(20) `py-1.5` `py-5` `pt-3`(18) `pt-4`(17) `pb-7`(18) `md:pt-9`(18) `md:pb-12`(18) `lg:py-12`(18) `-mx-4`(18) `sm:-mx-6` `md:mx-0` `md:ml-0` `ml-auto`(57) `xl:ml-3` `w-full` `w-auto` `h-9`(57) `h-16` `md:h-10` `md:h-[72px]` `min-w-0`(237) `max-w-[22rem]` `max-w-[40rem]` `max-w-[44rem]` `max-w-[46rem]` `max-w-[52rem]`.
Flex/grid: `flex`(265, also a non-prefixed token) `grid`(241) `inline-flex`(114) `inline-block` `block`(57) `hidden`(133) `items-center`(265) `items-start`(90) `md:items-center` `md:items-end` `sm:items-center` `sm:items-end` `justify-between`(75) `md:justify-between` `flex-col`(75) `md:flex-row`(20) `sm:flex-row` `flex-wrap`(57) `shrink-0`(39) `order-first`(18) `lg:order-none` `grid-cols-2` `sm:grid-cols-2` `md:grid-cols-2` `md:grid-cols-1` `lg:grid-cols-3`(11) `lg:grid-cols-4`(17) `sm:col-span-2`(36).
Arbitrary grid templates (must be kept, Tailwind v4 compiles underscores to spaces): `lg:grid-cols-[minmax(0,1fr)_340px]`(hero), `lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]`(chooser), `lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]`(lead), `lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]`(FAQ), `lg:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)]`(404), `lg:grid-cols-[1.3fr_1fr_1fr_1fr_1.3fr]`(footer).
Gaps: `gap-0.5` `gap-1`(37) `gap-1.5` `gap-2`(172) `gap-3`(75) `gap-4`(104) `gap-5`(38) `gap-6`(18) `gap-8`(18) `gap-10`(55) `gap-x-4` `gap-x-5` `gap-y-2` `lg:gap-8` `lg:gap-12` `lg:gap-14` `lg:gap-16` `xl:gap-20`.
Margins: `mt-1`(55) `mt-1.5` `mt-2`(28) `mt-3`(352) `mt-4`(166) `mt-5`(38) `mt-6`(74) `mt-7` `md:mt-6` `md:mt-8` `lg:mt-9` `mb-4`(18) `mb-6`(18) `lg:mb-0`.
Type/color: `text-sm`(172) `text-xs`(18) `text-[0.98rem]`(144) `text-[0.95rem]`(95) `text-[0.9375rem]` `text-[0.8125rem]`(61) `font-bold`(163) `font-semibold`(137) `leading-tight`(35) `text-center` `not-italic` `hover:underline`(57) `text-ink-700`(328) `text-ink-950` `text-teal-700`(224) `text-teal-800` `border-t` `border-teal-100`.
Breakpoint visibility: `md:inline-flex` `sm:inline-flex` `sm:hidden` `lg:block` `lg:inline-flex` `xl:block` `xl:hidden` `sm:inline`.
Accessibility: `sr-only`(289).
Color utilities rely on the theme names `teal-*`, `ink-*` (custom names, so they only exist if the palette is in `@theme`; the scaffold has them).
Note `text-[0.98rem]` (144x) and `text-[0.95rem]` (95x) are repeated arbitrary sizes; promote to named tokens or `.text-body-sm` classes when porting.

### 7.4 Inline styles and runtime custom properties (cannot be compiled; keep as props/attributes)
- Map pins: `style="left:17.37%;top:19.20%;--i:0"`.
- Reveal stagger `--cg-d` (set by JS), counters `style.minWidth` (JS), ticker `--cg-dur` (JS), progress ring `style="--off:4"`, logo pieces `style="--i:0;--dx:-40px;--dy:-60px"`.
- Selectors that couple to utility class names (fragile, rewrite when porting): `section [class~="py-14"]`, `#ulkeler [role="group"]` (filter row), `.soft-panel .rail-block`, `[aria-labelledby="hero-title"] .lead + div`, `.stats.mt-8`, `.site-footer > .grid`, `.site-footer ul.grid`, `.site-footer p.flex a`, `.site-footer ul:has(> .branch)`, `.poll-list > li:has(.poll-detail:not([hidden]))`, `[aria-labelledby="hero-title"]:has(.cg-hero-proof)`, `.alt-contact`. Give these explicit classes in the Astro components so Tailwind refactors do not break them.
- `:has()` is used in ~7 selectors (modern browsers only; general knowledge, not tested: Safari before 15.4 lacks `:has()`).

---------------------------------------------------------------------------

## 8. Suggested Astro decomposition (inference, derived from the above)

Layout: `BaseLayout.astro` (head, fonts, meta, schema slot, skip link, Header, `<slot/>`, Footer, StickyBar, WhatsAppSheet, StoryViewer). Components (static unless noted):
`TopBar`, `Header` (+menu script), `MobileMenu`, `Breadcrumbs`, `Hero` (variants home/line/country/contact), `StoryRail`, `StoryPlayer` (island, lazy), `ResultTicker` (script), `LaneChooser` (home, script), `SubChooser` (inner, script), `QuestionForm` (`#soru`), `LeadForm` (`#ucretsiz-danismanlik`), `ProofPanel` (counters, `ReviewCarousel` script, `OfficeMap` svg), `ProofStrip`, `MiniProofBar`, `Process` (props: steps, variant full|basic; script for tabs/stepper/assembly), `StoryCards`, `DestinationGrid` (optional filter), `Facts`, `TopicCards`, `CostTable`, `Faq` (chat style, native details), `RelatedCards`, `OfficeCards`, `StickyBar` (script), `WhatsAppSheet` (script), `Footer`.
Content: one site-config (phone, hours, ICEF number, offices, nav), content collections for line hubs, country pages, FAQs, stories, reviews, costs. All the generator data shapes are visible in `lib.py` signatures (`hero(...)`, `facts(items)`, `chooser(...)`, `country_tiles(tiles)`, `chat_section(steps)`, `costs(rows)`, `faq_section(items)`, `related(cards)`, `reg(story)`).

---------------------------------------------------------------------------

## 9. Known gotchas, phone-first tuning, and rejected things

### 9.1 Gotchas found in the sources
1. **Defer the Tailwind browser script** (memlog, verified in code: `<script defer ...>` on all pages). Cause (memlog, observed on direction A): the CDN compiler threw `CssSyntaxError: Missing closing } at .quote-mark` because it compiled the 44-57 KB inline `text/tailwindcss` block while it was still streaming; the local server was fast enough to hide it. `.quote-mark` does not exist in C (grep), but C has the same 38-44 KB inline block, so the same race applies; the `defer` fix was applied to gen-a, gen-b and gen-c. Moot after a build-time Tailwind v4 compile.
2. **`only light` color scheme** on every page: `<meta name="color-scheme" content="only light">` after the viewport meta + `:root { color-scheme: only light }`. Cause: phones in system dark mode auto-darkened C (no `prefers-color-scheme` CSS exists anywhere). Keep both in BaseLayout.
3. **Viewport**: `width=device-width, initial-scale=1, viewport-fit=cover` + `env(safe-area-inset-*)` used on sticky bar, viewer, sheet, body padding. The scaffold BaseLayout lacks `viewport-fit=cover`.
4. **Figtree has no lira sign**: always include the Inter fallback for `₺`. Prices are shown as `[veri: ...]` placeholders in the mock, so the lira glyph is currently never rendered; test it once real prices exist. Figtree has no width axis, so `font-stretch` is inert.
5. **Selector coupling**: the phone pass targets `[aria-labelledby="hero-title"]`, ids `#hero-player`, `#ulkeler`, `#rail`, `#kanit`, and structure (`main > section`, `:scope > .mx-auto` in cg-extra.js reveal). Keep these ids/attributes and the "section > .mx-auto > blocks" nesting or the reveal and phone CSS break.
6. **Reveal flash risk (inference)**: `.cg-rv` (opacity 0) is added by deferred JS after first paint, so content can paint visible and then hide before fading in. Mitigate by SSR-adding the class with a `noscript` fallback, or use CSS scroll-driven animation. Reduced-motion users never get the class.
7. **Runtime icon swap** (`createIcons`) and **hotlinked images** hurt CLS/LCP; use inline SVG and explicit `width/height` + `loading`/`fetchpriority` (the mock sets `loading="lazy"` on 20 of 52 HP images, none on IN pages; hero rings 1-4 eager, 5-8 lazy).
8. **Hero inline player is desktop only** (>= 1024) so phones never download its photos; rail thumbnails and viewer still load on tap.
9. **Duplicate ids/anchors**: `#kvkk` and `#iletisim` are placeholders pointing at themselves (no KVKK page, no cookie page). `Çerez politikası` links to `#iletisim`. Real legal pages are required (KVKK text is mandatory for the lead form).
10. **Unbuilt routes**: nav/footers/tiles link to routes beyond the 17 built (for example `/dil-okullari/ielts-kurs/`, `/dil-okullari/ingiltere/`, `/universite/hollanda/`); the preview serves the C 404 for them (218 live routes unbuilt per memlog).
11. **Forms are fake** (no action, no network). **WhatsApp numbers are placeholders** (`href="#iletisim"`).
12. **Sample data everywhere**: the numbers 12.500+, %96, 4,9, "1.240 yorum", ticker names, review authors and quotes, per-program strip counters (3.400+, 2.100+, ...), student names, "Ece K. TU München" are all invented. Memlog rule: dummy content is allowed in the mock only, with one discreet disclosure, never presented as verified. For production DO NOT ship Review/AggregateRating schema or any visible "4,9 / 1.240 yorum" unless real Google data is wired in. Only these are real per memlog: ICEF IAS #7081, phone 0212 909 20 34, info@campusglobal.com.tr, six branch cities, Ankara address (Tunalı Hilmi Cad. No:81, Yavuz İş Merkezi 5. Kat D:9, 06660 Çankaya/Ankara), hours "Hafta içi 09:00-18:30" (from the live site; hours are used in several places and I did not independently verify them).
13. **Placeholder syntax**: `[veri: ...]` rendered as `.ph` dashed amber chips. Build a typed "missing data" component so the build can FAIL or warn on any unresolved placeholder in production.
14. **Process on inner pages is the older variant** (no marks, no stepper): decide one component.
15. **Hidden duplicate content for phone vs desktop** (section 5): pick one string per block.
16. **Shadcn/Radix scaffold conflict**: `components.json` uses style `radix-nova`; `Button` from shadcn will not look like `.btn` (pill, 48px min height, red-600). Either restyle or ignore shadcn for C components.

### 9.2 Phone-first tuning that must survive the port (memlog + Sally; user-driven)
- Phone first screen: one primary CTA, rings first (74px), no lead sentence, no trust list, swipeable photo cards with one line `12.500+ öğrenci · ★ 4,9 örnek` (placeholder numbers), CTA reachable at y ~532-586 on 390x844 (memlog verified in Chrome by the orchestrator; I could not re-verify).
- Phone sections: 44px vertical rhythm; chooser as 2-column tiles; destination filter as a one-row scroller; `#kanit` compact band; process one step at a time with 60px mini logos; footer branches in two columns; 44px touch targets (`.cg-dot`, pause buttons, links padded `13px`), form input min-height 48px.
- Total page length targets from memlog: C mobile homepage 11,349 px (before) to 10,085 to 9,252 px after the compact chooser/proof passes; #kanit 1,024 to 763 px.
- Forms open empty and neutral on every page, errors only after blur/submit (Sally K1).
- Sticky bottom bar hides when forms/footer are on screen or the hero CTA is visible.

### 9.3 Things the user rejected (must not come back) - from `.memlog.md`
1. **Fonts**: the original direction fonts (Newsreader/Schibsted, League Spartan/Instrument Sans, Bricolage Grotesque for C) were rejected. C = Figtree (+ Inter for the lira sign) is the decided font.
2. **The "polish/cleanup" round** ("bok etmişsin"): removing animations, trimming the feel, stripping placeholders and "örnek" badges was rejected completely; the homepages were restored with only the new fonts. Rejected files live in `mockups/_polished-2026-11-02-rejected/`. Do not simplify or "clean" the motion, rings, player, hl highlight, poll, chat or sticker language. The routes brief says the approved homepage is "the design system".
3. **Dark surfaces**: "dark surfaces are not cheerful" (B and D feedback, and the C phone dark-mode complaint). C stays light/soft; the proof panel's dark slab was replaced by a light surface; the `.dark` shadcn block must not be used for C sections. The proof ribbon, ICEF pill and "örnek" chip are small dark chips, which is accepted.
4. **AI-looking proof panel** ("too AI-looking"): decorative icons, 4 icon tiles, glow, dotted map, pills, avatars/stars on cards were removed, then in v3 the user said they liked v1's Turkey map and Google-review cards, big numbers and the real ICEF badge on C's light palette with less text. Current C12 is the accepted state.
5. **Desktop hero-fit change** (vh-aware sizing) rejected ("kötü, bir öncekine al"): the C desktop hero stays at the previous sizing (player width 340px, `lg:py-12`). Rejected version kept in `mockups/_rejected-c-hero-fit/`.
6. **Touching B when asked to work on C**: not a design point, but the user was annoyed; B stays dark. Irrelevant to the C build except: do not import B/D styles (zigzag, bevel corners, hexagon lattices). The B logo-assembly idea in C's light, soft style IS wanted (C13).
7. **Long mobile pages**: user screenshots said C feels too long (program chooser with 6 tall rows, proof section). Hence the compact chooser/proof/steps; do not regress.
8. **Prefilled forms with an error state** on open (Sally K1 P0).
9. **More than one red CTA** on the first phone screen (D had this; Sally P0).
10. Rule from the user (2026-11-02): mock routes must match the live site; Turkish only (no 3-language idea). In the production URL scheme this is still the live-site path layout (`/dil-okullari/malta/`, `/universite/almanya/`, ...), not `/c-hikaye/...` prefixes.

### 9.4 Items I could not verify or did not do
- No browser rendering or screenshots; widths and heights quoted come from the memlog or CSS reading.
- I did not run `build.py`; I read the generator and the generated files only.
- I did not confirm the glyph coverage of Figtree for U+20BA; the memlog claims it is missing, the Google subset ranges I fetched look like they would cover it. Test in the browser.
- I did not check each Unsplash photo's content or license page.
- I did not verify any client facts (prices, student counts, ratings, hours beyond the memlog).
- I did not verify package names for self-hosted fonts / SVG icon sets / flag SVGs for Astro.
- Service-promise copy in the process chat (written contract, itemised budget, arrival support line) is mock copy and needs client confirmation.

# Orchestrator review notes (Chrome, Claude in Chrome)

Method: `review.html?f=<file>&w=1440&s=0.38` (desktop layout scaled to fit the 558px window) and `review.html?f=<file>&w=390` (mobile). The Chrome window could not be resized wider than 558px, so desktop is checked through the scaled iframe.

## Direction A · Net Rota (checked 2026-11-02)

Passes:
- Desktop 1440: page height 6971px, no horizontal overflow, 0 broken images, fonts loaded (Newsreader, Schibsted Grotesk), no em-dash in the DOM, 20 visible `[veri: ...]` placeholders.
- Mobile 390: no horizontal overflow (scrollWidth 390), sticky bar Ara / WhatsApp / Ücretsiz danışmanlık visible.
- Strongest idea: the 5-step route table with a "Ne ödersiniz" row (payment per step). Directly answers the hidden-cost fear.
- Footer lists all 6 offices; branch correction applied.

To fix if A is chosen:
- Mobile header CTA wraps to two lines at 390px and, after scroll, two red CTAs are on screen at once (header + sticky bar). Hide the header CTA below the md breakpoint or shorten it.
- Mobile first screen: the sticky bar covers the hero CTA at the fold.
- Mobile page height 13,313px; consider trimming the lane cards to a compact list on phones.
- 6 Unsplash IDs were recalled from memory, not searched (all return 200 and were visually checked by the renderer). Acceptable for a mock; production uses client photos.

## Direction C · Hikâye (checked 2026-11-02)

Passes:
- Desktop 1440: page height 5957px, no horizontal overflow, 0 broken images (29 images), font Bricolage Grotesque loaded, no em-dash in the DOM, 21 visible `[veri: ...]` placeholders.
- Mobile 390: scrollWidth 390 (elements past the edge sit inside the horizontal story rail), page height 9965px (shorter than A's 13,313px).
- Strongest ideas: story rail as the first thing on mobile; "Nasıl çalışıyoruz" written as a chat (student questions, Campus Global answers) with Öğrenciysen / Veliyseniz tabs; poll-style program chooser next to a 2-field "Beni arayın" form; Öğrenciyim / Veliyim toggle on the main form.
- Sticky mobile bar appears only after the hero CTA leaves the screen and hides near forms (fixes A's double-CTA issue).

To fix if C is chosen:
- Desktop header CTA looks faded (half-visible) while the hero CTA is on screen; reads like a disabled button. Hide it fully or keep it solid.
- Desktop "Nasıl çalışıyoruz": large empty area in the left column between the tabs and the parents card.
- WhatsApp lines per topic are an assumption; numbers are `[veri]`.

## Direction B · Küp (checked 2026-11-02)

Passes:
- Desktop 1440: page height 6682px, no horizontal overflow, 0 broken images (only 3 photos on the page), fonts League Spartan + Instrument Sans loaded, no em-dash in the DOM, 17 visible `[veri: ...]` placeholders. `corner-shape: bevel` is supported in this Chrome (154), so the cut corners render.
- Strongest ideas: the logo pieces assemble step by step in "Nasıl çalışıyoruz" and the dot lands at "Varış" ("son parça sensin"); 10 lanes grouped in three families with audience tabs (Liseliyim / Üniversiteliyim / Mezunum, çalışıyorum / Çocuğum için); flags on logo-proportioned cubes; service-specific WhatsApp lines next to the form.

Bugs found (sent back to the renderer for a fix):
- Mobile 390: document scrollWidth 728px (horizontal scroll). Culprits: stats grid and quote figure in #hikayeler (quote 696px wide), office list items in #iletisim (right edge 426px).
- Mobile first screen: sticky bar covers the hero CTA.
- Hero: charcoal logo dot on top of the photo reads as a dark blob.

Observations:
- Very few photos (3) and many zigzag dividers: strongest brand recognition of the three, but the coldest and most "tech" in feel.

## Direction A · re-review after the renderer's fixes (2026-11-02)

The renderer ran its own Claude in Chrome pass and fixed 5 issues. Orchestrator re-check at 390px:
- scrollWidth 390 (no overflow), page height 11,531px (was 13,313px).
- Header CTA hidden on phones; hero CTA fully visible at the fold; sticky bar hidden on first load and shown after scrolling.
- Lane cards are compact thumbnail rows on phones.
The three mobile findings in the first A review above are resolved.

## Direction B · re-review after the fix (2026-11-02)

- scrollWidth equals the viewport at 360 (360), 390 (390) and 430 (430); desktop 1440 also clean. Page height 10,824px at 390.
- Sticky bar hidden on first load at 390px; hero CTA fully visible.
- Hero: dot is now white in the open corner above the photo (reads as a reversed logo, no blob).
All B bugs from the first review are resolved.

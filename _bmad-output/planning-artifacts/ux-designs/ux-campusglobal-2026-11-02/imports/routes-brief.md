# Routes brief: 17 inner pages per direction (orchestrator, 2026-11-02)

## What the user asked

- The mock must have the same routes as the live site campusglobal.com.tr, with sample pages from every section: 2 per section. Turkish only (the user dropped the 3-language idea). All three directions A, B, C get the pages.
- Earlier today a "cleanup" pass removed the animations and the feel of the homepages; the user rejected it hard and had everything reverted. The homepages as they are now (previous version + new fonts) are APPROVED. Treat them as the design system. Do not "improve", simplify or clean anything.

## Hard rules (breaking any of these fails the task)

1. The homepage `mockups/site/<dir>/index.html` stays as it is. The ONLY allowed change is `href` values of internal links (nav, lane cards, country tiles, footer links) so they point to the new routes. Prove it at the end with a diff: every changed line must be an href change, and every `<script>` block must be byte-identical.
2. Inner pages reuse the homepage's own header (including its top ribbon and top bar), footer, mobile sticky bar, fonts, colors, radii, shadows, icon set, buttons, form and motion language. Copy the homepage CSS and the reusable JS into `mockups/site/<dir>/assets/` (or inline), guard JS so it never throws on pages that lack a homepage element.
3. Carry the signature feel onto the inner pages:
   - A · Net Rota: calm editorial layout, large documentary photo, the route table with "Ne yapıyoruz / Elinize geçen / Ne ödersiniz" adapted to each program, the soft load fade.
   - B · Küp: the logo-as-system (facets, open corner, dot), zigzag dividers, the logo assembling step by step in each process section, flags on logo-proportioned cubes, the floating facets in heroes.
   - C · Hikâye: highlighted headline boxes, the story ring rail with program-relevant stories and the autoplaying story player, the chat-style Q&A process, the poll-style chooser where it fits, the student / parent (sen / siz) duality.
4. Content conventions are the same as the approved homepages: Turkish with correct diacritics, `[veri: ...]` chips for data we do not have (same chip style as the homepage), "örnek" labels where the homepage uses them. Facts come from the live page of the same route (fetch it with curl, for example `curl -sL https://campusglobal.com.tr/dil-okullari/malta/`) plus the live homepage text in `imports/live-homepage-text.md`. Never invent official facts (visa fees, blocked-account amounts, deadlines, school or university names, legal terms). Rewrite facts in the direction's own voice; do not copy the live wording.
5. Never use the em-dash character (U+2014) anywhere. `<html lang="tr">` on every page.
6. Every page works at 360 to 1920px with no horizontal overflow.

## Routes (identical to the live site, under the direction prefix)

Every path below exists on campusglobal.com.tr today. Build them as `mockups/site/<dir>/<path>index.html`, for example `mockups/site/a-net-rota/dil-okullari/malta/index.html`, served at `/a-net-rota/dil-okullari/malta/`.

| Section | Page 1 (section page) | Page 2 (detail page) |
|---|---|---|
| Dil okulları | `dil-okullari/hub/` | `dil-okullari/malta/` |
| Üniversite | `universite/hub/` | `universite/almanya/` |
| Yüksek lisans | `yuksek-lisans/hub/` | `yuksek-lisans/abd/` |
| Lise | `lise/overview/` | `lise/abd/` |
| Yaz okulu | `yaz-okulu/ingiltere/` | `yaz-okulu/guvenlik/` |
| Sertifika | `sertifika/hub/` | `sertifika/kanada/` |
| Work & Study | `work-study/overview/` | `work-study/malta/` |
| Work & Travel | `work-travel/overview/` | `work-travel/sartlar/` |
| İletişim | `iletisim/` | |

Plus `mockups/site/<dir>/404.html`: a page in the direction's design that says this page is not part of the preview yet, with links to the homepage and to the 17 pages. The preview host serves the nearest 404.html for any route that is not built, so links to other live routes (for example `/a-net-rota/dil-okullari/kanada/`) may use their real path and will land on it.

## Linking

- All internal links are absolute and prefixed: `/a-net-rota/...`, `/b-kup/...`, `/c-hikaye/...`. Homepage = `/<dir>/`.
- Nav items map to the section pages above (Yaz okulu nav goes to `yaz-okulu/ingiltere/`). Country tiles link to the matching live route where one exists (the live route list is in section 6 of `../../site-ia-seo-plan.md`); everything else to the section page.
- Each inner page has breadcrumbs (Ana sayfa > Bölüm > Sayfa) and at least two links to sibling pages.

## Page anatomy (adapt to the direction, keep the direction's rhythm)

- Section page: hero for the program, who it is for, countries offered (from the live site), the process for this program, cost or requirement overview with `[veri]` where needed, a short FAQ, the same lead form as the homepage with the program preselected.
- Detail page (country or topic): hero, what is specific to this country or topic, practical facts from the live page, process or checklist, related pages, lead form preselected.
- İletişim: the 6 offices (İstanbul Merkez, Ankara Çankaya, İzmir Alsancak, Bursa Nilüfer, Antalya Konyaaltı, Adana Seyhan; only the Ankara address is known: Tunalı Hilmi Cad. No:81, Çankaya), phone 0212 909 20 34, info@campusglobal.com.tr, hours, the lead form.

## How to work

- Build a small generator (for example Python in `.working/gen-<dir>/`) from templates plus a content file, so the 17 pages stay consistent. Keep generator files out of `mockups/site/`.
- Local preview server: `http://127.0.0.1:8793/` serves `mockups/site/`. Width checks: `http://127.0.0.1:8793/_review.html?f=/a-net-rota/dil-okullari/malta/&w=390` and `...&w=1440&s=0.6`.
- Browser checks only with Claude in Chrome in your own tab (never Playwright, never resize the window, never touch other tabs; close your tab at the end). Check every page at 390 and 1440 at least.
- Other designers are building the other two directions in parallel. Write only inside `mockups/site/<your dir>/` and your own `.working/gen-<dir>/`.

## Return

Only: the list of files written, the homepage diff summary (number of href lines changed, scripts identical yes/no), the widths and pages you checked in Chrome, and any route where the live page had too little content to use.

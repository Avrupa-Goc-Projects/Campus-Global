# Polish brief: make A, B and C ready to send (orchestrator, 2026-11-02)

## Why

The user liked all three directions ("everything except the fonts is OK") and will send ALL THREE to other people through a hub page at https://campusglobal.kadiray.com (noindex preview). Each page must look finished and human: no review aids, no visible placeholders, no "AI slop". The user also rejected every font used so far.

## Inputs (read fully)

- `../.memlog.md` (decisions), `directions-brief.md` (original rules, still valid unless overridden here)
- `../.working/slop-audit.md`: 56 findings with locators and rewrites, a sample story set, sample quotes and the disclosure line. Apply every P0 and P1 finding that concerns YOUR file. Its 12 rules were written for a merged mock; see "Rule adaptations" below.
- `../../../research/font-research.md`: font evidence (what leading sites use)
- `../.working/review-notes.md`: orchestrator review findings per direction

## Keep (the user approved these ideas; polish them, do not remove them)

- A · Net Rota: editorial calm, large documentary photo, the 5-step route table with the "Ne ödersiniz" row, the "Tümü / Çocuğum için / Kendim için" filter.
- B · Küp: the logo-as-system idea (hexagon facets, open corner, dot), the logo assembling step by step in "Nasıl çalışıyoruz", the three lane families with audience tabs, flags on logo-proportioned cubes.
- C · Hikâye: the story ring rail and story viewer, the student / parent duality (Öğrenciyim / Veliyim, sen for students and siz for parents), the process told as questions and answers.

## Fonts (decided by the orchestrator from the research; glyphs verified with fontTools on the Google Fonts files)

| Direction | Font | Why | Note |
|---|---|---|---|
| A | Inter (variable, use `opsz` and tight tracking for display sizes) | Common open-licence choice of the verified leaders (IDP Türkiye, Wise, Notion, Preply) | Has ₺ and all Turkish letters |
| B | Plus Jakarta Sans (700-800 for display) | Used by Studyportals; geometric roots match the logo wordmark | Has ₺ and all Turkish letters |
| C | Figtree (body and display) | Preply uses it for its Turkish pages; friendly and light | Figtree has NO ₺ glyph: load Inter only for U+20BA (Google Fonts `&text=₺` or a `unicode-range` face) and put it second in the stack |

Rules for every page: `<html lang="tr">`; `font-variant-ligatures: no-common-ligatures` wherever a font could merge "fi" and drop the dot of i; Turkish number format (4,6 and 1.150 €). Support a URL parameter `?font=inter|jakarta|figtree` that swaps the family through CSS variables, with no visible UI (the orchestrator uses it to compare). Default = the font above.

## Rule adaptations (slop-audit rules 1-12, for three separate pages)

- Rule 1 (one draft trace): remove ribbons, notes panels, "örnek" badges and chips, "Görseller örnektir", "Örnek görsel" prefixes in alt and aria-label, and every `[veri: ...]` chip. Keep exactly one disclosure line in the footer, wording from the audit: "Bu sayfa bir tasarım taslağıdır. Öğrenci hikâyeleri, fotoğraflar, puanlar, ücretler ve rakamlar örnek içeriktir." Form success state says: "Bu taslakta form gönderilmez, arama yapılmaz." Remove direction names from `<title>` and source comments aimed at reviewers.
- Rule 2 (dummy content limits): applies as written. Dummy only for Campus Global's own data (stories, rating, counts, service fee, example totals). Never invent official facts (visa fees, blocked-account amounts, deadlines, legal terms) or real school or university names. No Google logo, no "doğrulanmış" badge, no five full stars, no fake phone numbers, handles or addresses. Use the audit's sample set.
- Rule 3 (photos): applies. No landmark postcards (Brandenburg Kapısı, Big Ben, double-decker bus), no cap throwing, no arms-wide-open, no smiling-at-camera groups; dummy people with faces not recognisable; each photo once per page. Reuse Unsplash IDs already verified in the three files where they fit; any new photo must be a real, verified URL (curl -sI 200) found through normal search. Do not try to get around bot protection on any site; if you cannot find a good photo, use fewer photos.
- Rule 4 (motion): one signature motion per page at most. A: none beyond a subtle load fade. B: the logo assembly, once, short, static under prefers-reduced-motion. C: the story viewer never autoplays; it starts on the first frame and moves only on tap or click. No hover translate or scale, no fading CTAs.
- Rule 5 (one form, one action name): applies. One form per page; main action everywhere "Ücretsiz danışmanlık al"; at most one red button on screen at a time.
- Rule 6 (no card kit): applies. Three radius steps (controls 12px, media 20px, pill only for buttons and story rings); shadows only on overlays; no rounded teal-50 slabs, no box in box, no zebra rhythm.
- Rule 7 (icons carry information): applies.
- Rule 8: applies to C only (Instagram language only in the story rail and viewer; the program chooser becomes a plain list, no poll, no "Sıra sende" ring, no tilted labels).
- Rule 9 (process section): one process section per page. A: its route table, where every "Ne ödersiniz" cell says who is paid, when, and an example amount (dummy allowed for Campus Global's own fee; official fees say "ülkeye göre değişir, görüşmede yazılı veririz"). B: its assembly steps with the written output per step. C: the question-and-answer format, with concrete answers; drop duplicate reassurance blocks (for example a second "what happens next" list if it repeats the process).
- Rule 10 (reassurance once, with proof): applies. Banned words and phrases from the audit do not appear.
- Rule 11 (voice): A and B use "siz". C uses "sen" for students and "siz" for parents, written naturally, without cute or fake-friendly phrasing. No semicolons, no em-dash, no rhetorical question headlines, no "dokun, seç, izle" instructions under headings.
- Rule 12 (each section does a new job): applies. Headings say the content ("Öğrenci gönderdiğimiz 15 ülke"). Avoid headings shared across directions ("Gidenler anlatıyor", "Nereye gitmek istersin?").

## Known bugs to fix

- A: at wide screens (1600px and up) the hero photo bleeds to the right edge of the window while the header and content stop at the container; the user flagged it with a screenshot ("sağ taraf"). Keep the photo inside the same container grid as the header (right edge aligned with the header CTA), media radius 20px, caption not overlapping awkwardly. Also the step-5 logo marker in `#rota` is a 36x36 image inside a 28x16 box.
- B: none open (mobile overflow fixed and verified).
- C: header CTA looks faded while the hero CTA is visible (hide it fully or keep it solid); large empty area in the left column of the process section on desktop.

## Output and checks

- Write a NEW file in `../mockups/` (create the folder if needed): `a-net-rota.html`, `b-kup.html` or `c-hikaye.html`. Start from your direction's file in `../.working/` and do not modify the `.working/` file.
- Zero U+2014 characters, `lang="tr"`, no `[veri` string anywhere, every external URL returns 200.
- You may check the page in Chrome with Claude in Chrome only (never Playwright): open your own new tab, never resize the window, never touch other tabs, and use the review harness, for example `http://127.0.0.1:8790/review.html?f=../mockups/a-net-rota.html&w=390` and `...&w=1440&s=0.6`. Check 360, 390, 768, 1024, 1280, 1440, 1728 and 1920px for horizontal overflow and alignment. Close your tab when done.

## Return

Only: the output path, the font used, the list of audit findings you applied (IDs), anything you chose not to apply and why, and the widths you verified.

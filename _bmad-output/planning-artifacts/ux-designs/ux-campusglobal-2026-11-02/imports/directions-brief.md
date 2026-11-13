# Design directions brief (shared by all direction renderers)

Orchestrator brief, 2026-11-02. Decisions so far live in `../.memlog.md`; read it first.

## Product

Campus Global (campusglobal.com.tr): Turkish study-abroad consultancy, sister brand of Avrupa Göç / Campus German.
- 6 branches (live site list): İstanbul (Merkez), Ankara (Çankaya), İzmir (Alsancak), Bursa (Nilüfer), Antalya (Konyaaltı), Adana (Seyhan). The footer address shown is Ankara (Tunalı Hilmi Cad. No:81, Çankaya); which office is HQ is unknown, so do not label one as HQ.
- Phone 0212 909 20 34, info@campusglobal.com.tr. ICEF accredited agency (IAS #7081).
- Program lanes: Dil okulları, Üniversite (lisans), Yüksek lisans (MSc, MBA, doktora), Yurtdışında lise, Yaz okulu, Diploma & sertifika, Work & Study, Work & Travel, Teach in USA.
- Language-school countries on the live site: Amerika, İngiltere, Malta, İrlanda, Kanada, Avustralya, Dubai, Güney Afrika, Almanya, Fransa, İtalya, İspanya.
- University countries on the live site: Almanya, İngiltere, İtalya, Polonya, Hollanda, Macaristan.
- Exam prep: IELTS, TOEFL iBT, SAT, GRE / GMAT.
- Full live homepage text: `live-homepage-text.md` (same folder). Reuse its facts, not its wording.

## Goal of the new site

Conversion first: every page drives to one action, a free counselling request (form), with phone and WhatsApp as alternates. SEO second but close: the site will grow into country x program pages and guides (structure comes later from the SEO blueprint research; treat homepage sections below as provisional).

## Audience (working assumptions, not validated)

- Ece, 17, lise son sınıf in İzmir, wants a bachelor's in Germany or the Netherlands; her parents pay and decide with her.
- Mert, 24, fresh graduate in Ankara, wants an MSc in the UK, worried about IELTS and budget.
- Ayşe Hanım, 44, mother in Bursa, looking for a safe summer or language school for her 15-year-old.
- Burak, 28, works in Antalya, wants a language school in Malta or Ireland with a work option.

Their shared fears: hidden costs, visa rejection, choosing the wrong school, being left alone after paying.

## Brand tokens (fixed, use these hex values)

Logo colors: teal-400 #03D6BA, teal-500 #00A29B, red-400 #FF4A33, red-500 #F61E00, wordmark charcoal #434041.
Site extras: ink-950 #041A24, ink-900 #063242, amber-300 #FFB703.
Scales (50..950) are in `src/styles/global.css` at the project root; copy what you need.

Contrast rules (WCAG AA):
- White text on red: use red-600 #D71900 (5.21), not #F61E00 (4.11).
- Teal text on white: use teal-700 #006D65 (6.22). teal-400/500 are fills only, with ink text on teal-400.
- Ink text on amber-300 is fine (10.2); never white on amber.

Primary CTA color is red-600 by default (pending user confirmation). Amber is a small highlight only (stars, badges).

Logo files (hotlink is fine in mocks):
- Full logo: https://campusglobal.com.tr/campus-global-logo.png (500x166, white background, not transparent)
- Cube icon: https://campusglobal.com.tr/Campus%20Global%20Logo%20Tek.png (500x500)
The cube is isometric: teal top, red lower faces. It is the strongest brand shape we have.

## Content rules

- All visible copy in Turkish with correct diacritics (ç ğ ı İ ö ş ü). Turkish uppercase needs `lang="tr"` on `<html>` so i becomes İ.
- Never use the em-dash character (U+2014) anywhere in the file, copy or comments. Use commas, colons, parentheses or a plain hyphen.
- No lorem ipsum. Write real, specific Campus Global copy.
- Never invent numbers, ratings, reviews, student names or partner logos as facts. Where real data is needed, show a visible placeholder in this exact form: `[veri: Google puanı]`, `[veri: öğrenci sayısı]`, `[veri: öğrenci yorumu]`, styled with a dashed amber outline so nobody mistakes it for real data. ICEF #7081, branches, phone, programs and countries are real and may be shown.
- Avoid the live site's all-caps 900-weight headline style unless your direction deliberately argues for it.

## Technical rules for each mock

- One self-contained HTML file. Allowed network: Tailwind browser build `https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4` (put tokens in `<style type="text/tailwindcss">@theme { ... }</style>`), Google Fonts (the family must include the latin-ext subset for Turkish; check the family's subsets before choosing), Lucide icons (`https://unpkg.com/lucide@latest/dist/umd/lucide.min.js` + `lucide.createIcons()`), flag-icons (`https://cdn.jsdelivr.net/gh/lipis/flag-icons@7/css/flag-icons.min.css`), Unsplash photos via `https://images.unsplash.com/photo-...?...&w=1600&q=80`.
- Check every external URL you use with `curl -sI` and keep only ones returning 200. Unsplash photos must be real IDs you found, never guessed.
- Do not hand-draw illustrations. Exception: simple geometric shapes derived from the logo cube (rhombus facets in brand colors) are allowed.
- Small inline JS is fine for menus, tabs, or an accordion. No frameworks.
- Responsive. It will be reviewed at 1440px and 390px wide. Mobile must have a sticky bottom action bar (Ara, WhatsApp, Ücretsiz danışmanlık).
- Code, class names and comments in English. Put a comment at the top of `<style>` listing the hex values and fonts used.
- Do not open a browser and do not use Playwright. The orchestrator reviews every file in Chrome.

## What each mock shows (same skeleton for all directions, so they compare fairly)

1. Thin top bar + header with navigation to the program lanes and a header CTA.
2. Hero: value proposition, primary CTA "Ücretsiz danışmanlık al", secondary action, one trust line (ICEF + `[veri: Google puanı]`).
3. Program lane chooser (dil okulu, üniversite, yüksek lisans, lise, yaz okulu, work & travel at minimum).
4. "Nasıl çalışıyoruz": 5 steps (ön görüşme, ülke ve okul seçimi, başvuru ve kabul, vize, varış ve sonrası).
5. Proof section: student story slots and numbers, all as `[veri: ...]` placeholders, plus ICEF.
6. Popular destinations grid using flag-icons.
7. Lead form block: ad soyad, telefon, ilgilendiği program (select), hedef ülke (select), KVKK onayı checkbox, submit. Show one validation error state on the phone field.
8. Footer with branches, contact, program links.

At the very top of the page add a slim, dismissible ribbon: "Yön X · <direction name>: <one-sentence rationale>".

## Reference worth skimming

`../../../../../../16-site-tasarim/V7-RAPOR.md` (relative to this folder; absolute: `/Users/sucreistaken/Desktop/Projects/avrupa/16-site-tasarim/V7-RAPOR.md`): what worked for the sister brand Avrupa Göç (student stories as Instagram-style rings, form placed after value, sticky CTA that hides near the form, rating next to the main button). Borrow the psychology, not the look.

## Return to the orchestrator

Only: the file path, a one-line personality summary, fonts used, and any URL that failed. Do not paste HTML back.

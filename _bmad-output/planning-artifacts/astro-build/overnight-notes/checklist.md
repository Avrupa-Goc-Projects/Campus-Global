# Checklist block (tool X7): usage notes for the Wire stage

Unit `tool-checklist`, 2026-11-04. Not inserted into any page; the Wire stage / integrator does that.

## Files

| File | What |
|---|---|
| `src/components/blocks/Checklist.astro` | The block. Server-rendered, native checkboxes, no JS needed to tick or to print the page. |
| `src/data/checklists.ts` | Types, helpers (`getChecklist`, `groupsForLevel`, `sourceNumbers`, `checklistCountries`) and the data for `italya`, `almanya`, `polonya`, `macaristan`, `cekya`. |
| `tests/checklist.test.ts` | 25 vitest cases: data integrity (each item cites an opened official source, ids unique, https URLs, ISO access dates, no em-dash, known icons, no client claims) and rendering via the Astro Container API. |

## Usage

```astro
---
import Checklist from '@/components/blocks/Checklist.astro';
---
<Checklist country="italya" level="lisans" id="italya-belgeler" />
```

| Prop | Meaning |
|---|---|
| `country` | countries.json id with a list: `italya`, `almanya`, `polonya`, `macaristan`, `cekya`. Unknown id renders nothing (no error). |
| `level` | `lisans` or `yuksek-lisans`. Limits the list to that level; items without `levels` always show. Without it every item shows and level-specific items carry a "Lisans" / "Yüksek lisans" tag. |
| `title`, `lead` | Section H2 and lead. Defaults: "Başvuru belgeleri kontrol listesi" and the list's own lead. |
| `id` | Must be unique on the page (prefixes heading, checkbox and source anchor ids). Default `chk-<country>[-<level>]`. |

The block is one `section.section` with one H2 and the `.cost` sticker look (teal head strip, dashed rows). It adds no JSON-LD (a checklist is not a HowTo we want to claim; keep the host page's schema as is).

Each item carries numbered citations that jump to the "Resmî kaynaklar" list at the card foot (name, link, access date). The card ends with "Son güncelleme" and a plain-language disclaimer. Italy and Hungary also show an amber deadline line (the cycle deadline printed by the official page).

## Printing

- Plain Ctrl/Cmd+P works with no JS: print CSS removes shadows, keeps groups together, draws square boxes and prints the source URLs after the links.
- A "Yazdır" button is rendered `hidden` and revealed by a tiny bundled script. It marks its own card, hides everything else with `visibility` and calls `window.print()`; the marks are removed on `afterprint`. Not exercised in a browser tonight (no browser allowed): please click it once in Chrome on the preview. The page may print one extra blank trailing page, because hidden content keeps its layout space.

## Suggested placement (Wire / integrator decision)

The plan says: inside `/rehber/universite-basvuru-belgeleri/` and each `/universite/{ulke}/` page. Content is Markdown and cannot hold an Astro component, so the clean way is an optional frontmatter field handled by the templates (templates and `content.config.ts` are not mine):

1. `src/content.config.ts`: add `checklist: z.object({ country: z.string(), level: z.enum(['lisans','yuksek-lisans']).optional() }).array().optional()`.
2. `GuidePage` / `DetailPage`: after `ProseBody`, `{data.checklist?.map((c) => <Checklist country={c.country} level={c.level} id={`belgeler-${c.country}${c.level ? '-' + c.level : ''}`} />)}`.
3. Frontmatter examples: `/universite/italya/` gets `checklist: [{ country: italya, level: lisans }]` and the master page `yuksek-lisans`; the guide `/rehber/universite-basvuru-belgeleri/` gets one entry per country (it shows five cards, so give it a short intro and anchors, or pick two).

Matching pages by country: lists exist for İtalya, Almanya, Polonya, Macaristan, Çekya. There is none yet for İngiltere and Amerika (UCAS, Common App and F-1 need their own official-source pass).

## What is in each list and where it comes from (all opened 2026-11-04)

- İtalya: Italian Embassy Ankara and Consulate General Istanbul study-enrolment visa document lists (July 2026 PDFs; both read in full, they agree), Ankara pages on the Declaration of Value and on translation and apostille. The İzmir consulate PDF was not read; the list is written for Ankara and Istanbul. Universitaly itself returned no text, so pre-enrolment is cited only where the consular lists mention it.
- Almanya: uni-assist (plan, standard procedure, certificates and translations, language, other documents, Türkiye country page), DAAD (requirements overview, application process, enrolling), tuerkei.diplo.de (Eğitim Amaçlı İkametler), Auswärtiges Amt (financing proof, blocked account).
- Polonya: study.gov.pl "how to apply" and "visa application" (raw HTML read).
- Macaristan: Stipendium Hungaricum apply page and FAQ, partner country list (Türkiye is in it), and the official "Documents for all applicants" PDF of the 2026/27 call. Scholarship route only.
- Çekya: studyin.gov.cz "how to apply" and "visas and permits" (raw HTML read).

## Updating

Edit only `src/data/checklists.ts`. Rules at the top of the file: every item names its source ids; amounts and dates only inside notes and only when the page prints them; bump `updated` and `reviewBy`. The tests fail if an item has no source, cites an unknown id, a source is never cited, a date is malformed or a list contains the em-dash. Review dates: İtalya 2027-03-01 (the 30 Kasım 2026 visa deadline and the amounts are cycle specific), Macaristan 2027-01-15 (new call), others 2027-02-01.

## Things Wire / content authors must know

- The Stipendium Hungaricum FAQ explicitly tells applicants not to apply through unknown agencies or pay for application services. Do not word any CG page as if CG submits SH applications for a fee.
- Italy figures printed in the list (yıllık 10.179,85 euro, 30.000 euro insurance, 15 months passport validity, 30 Kasım 2026 deadline) are from the July 2026 consular PDFs. They are cycle specific; refresh from the same URLs for the next intake.
- Germany: the blocked-account amount is deliberately not printed (the Federal Foreign Office page says it follows the BAföG maximum rate and must be taken from the mission's page). The visa document list lives in the consular services portal (digital.diplo.de), which returned no readable text, so only items stated on the opened official pages are listed.
- Poland and Czechia lists are general on purpose (admission is per university). Their official pages do not state apostille or diploma-recognition specifics for Turkish certificates beyond what is listed.

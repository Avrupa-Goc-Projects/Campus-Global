# 40. Overnight conventions for content and tool agents

Date: 2026-11-04. Author: Prep agent. Binding for every content batch, fact-checker and tool agent of the
overnight run. Where this file and plan 30 differ on mechanics (file names, frontmatter keys, commands),
this file wins; on scope and facts, plan 30 section 2 and the run brief win.

Language rule: code, comments and frontmatter keys are English; every user-facing string (title,
description, h1, lead, sections, body, FAQ) is natural Turkish with correct characters (ç ğ ı İ ö ş ü,
the typographic apostrophe ’ as in the existing pages, or a plain ' if you prefer, but be consistent
inside one page). Never the em-dash character (U+2014) anywhere: use a comma, colon, parentheses or a
short hyphen. `check-seo` fails the build on it.

## 0. What Prep changed (so you can rely on it)

| Change | File | What it gives you |
|---|---|---|
| Register as data | `src/data/register.json` | All 237 register rows (id, pri, wave, country, path, status, type, headTerm). Planned paths are known to the build and the checks. |
| Optional Markdown body on every content template | `src/components/blocks/ProseBody.astro`, used by `DetailPage` (T03, T04, T05, T07), `PricePage` (T06), `LineHubPage` (T02, T03H) | A Markdown body under the frontmatter renders after the TopicCards block in a `.prose-cg` column, with "Son güncelleme" and the "Kaynaklar" list. T08 (exam) and T09 (guide) already rendered the body. Pages without a body are unchanged. |
| Schema fields | `src/content.config.ts` | `supportingTerms` (max 12), `register` (`"R009"`), `ymyl` (bool), `reviewBy` (date); `sources[]` accepts `title` as an alias of `name`. All optional. |
| Gated content links | `src/lib/gated-links.mjs` + integration `cg-gated-links` in `astro.config.mjs` | After the build, a Markdown link to a planned page that this build does not contain (not written yet, or dropped in production by `dataGaps`) is unwrapped to plain text and logged as `[gated-link]`. A link to a path that is neither built nor planned stays and `check-links` fails on it (typo guard). |
| Related cards to planned pages | `src/templates/page-data.ts` `resolveRelated()` | A `sections.related` path that is a register row without a content file yet is skipped with a warning instead of failing the build. Any other unknown path still fails. |
| Planned routes in checks | `scripts/lib/routes.mjs` `plannedRoutes()` | `check-links` on preview treats register paths as planned (WARN, not FAIL, while unbuilt). |
| Cannibalisation guard | `scripts/check-seo.mjs` | FAIL when a page's `supportingTerms` contains the `headTerm` of another content page or of another register row (case-insensitive, Turkish locale). |
| Private build cache | `astro.config.mjs` | `ASTRO_CACHE_DIR` env var sets Astro's `cacheDir`, so parallel builds of the same tree do not share `data-store.json`. Always set it (section 9). |
| Shared data | `src/data/countries.json` (`hasPillar: true` for the 7 priority countries), `src/data/cities.json` (25 new cities), `src/content/exams/{imat,tolc-cent-s,telc,goethe}.json` | Every register row has its data. `countryLines.json` already had every country/line pair the register needs, all `conditional` (unchanged). |
| Tool routing without a shared registry | `src/pages/araclar/[tool].astro`, `src/templates/ToolPage.astro` | A T10 content file `araclar/<slug>.md` renders the island `src/components/tools/tool-<slug>.astro` (section 12). |
| Tests | `scripts/tests/content-clusters.test.mjs` | gated links, supportingTerms parsing, register shape. |

## 1. Ownership and file location

- You own only the content files of your register rows (Appendix A, column "Owner"), their FAQ files
  (section 5) and, for exam rows, the exam JSON of your exam (you may set `officialUrl` after you opened
  the official page; nothing else in it).
- Do not edit: hubs (`/`, `/universite/`, `/yuksek-lisans/`, `/ulkeler/`, `/rehber/`, `/sinavlar/`,
  `/dil-okullari/`, `/araclar/`), any page of another batch, `src/data/*`, `src/content.config.ts`,
  `src/lib/*`, `src/templates/*`, `src/components/*`, `scripts/*`, `astro.config.mjs`, nav, footer,
  `redirects.json`. Put needs in `sharedDataRequests` of your result.
- File location rule (Appendix A lists the exact file for every row):
  - folder by the first URL segment: `universite` to `uni/`, `yuksek-lisans` to `yl/`, `dil-okullari` to
    `dil/`, `ulkeler` to `pillars/`, `rehber` to `rehber/`, `sinavlar` to `sinav/`, `lise` and
    `yaz-okulu` to `lise-yaz/`, `sertifika` to `sert-ws-wt/`, `araclar` to `araclar/`;
  - file name: the remaining segments joined with `-` (`/universite/italya/tip/` is `uni/italya-tip.md`,
    `/ulkeler/italya/` is `pillars/italya.md`, `/ulkeler/almanya-mi-italya-mi/` is
    `pillars/almanya-mi-italya-mi.md`); for `lise-yaz/` and `sert-ws-wt/` keep the first segment as a
    prefix (`/lise/ingiltere/a-level/` is `lise-yaz/lise-ingiltere-a-level.md`);
  - an existing page keeps its current file, even if the rule would name it differently (Appendix A
    shows the real file for every `exists` row).
- The URL is the `path` frontmatter (lowercase ASCII, trailing slash). Never change the path of an
  existing page.

## 2. Template per register type

| Register type | Template | Component | Frontmatter blocks the page needs | Notes |
|---|---|---|---|---|
| pillar `/ulkeler/{ulke}/` | T03 | DetailPage | `facts` (3), `chooser` with `link` per line page, `topics` (4-6, country-wide topics), `process`, `faqs`, `related` (4), short body | Router plus commercial page. No `line`. Line head terms ("{ülke}'da üniversite okumak", "{ülke} dil okulu") never in its title, H1 or H2s (plan 4.2). |
| pillar `/{hat}/{ulke}/` (uni, yl) | T04 (new) / existing template | DetailPage | `facts`, `chooser`, `topics`, `process`, optional `costs`, `faqs`, `related`, body | `line` and `country` set. Existing `/universite/{ulke}/` pages are T07: keep T07. |
| pillar cross-country (`/yuksek-lisans/mba/`) | T07 | DetailPage | as spoke | |
| spoke `/{hat}/{ulke}/` (legacy YL and dil pages) | T04 | DetailPage | as above | |
| spoke `/{hat}/{ulke}/{konu}/` | T07 | DetailPage | `facts`, `topics` (3-6), optional `chooser`, `process`, `costs`, `faqs`, `related`, body (main copy) | Topic detail, Service JSON-LD. |
| guide | T09 | GuidePage | `faqs`, `related`, body (main copy), `sources` | Article JSON-LD, byline. No facts/topics blocks are rendered. |
| list (`en-iyi-universiteler`, `universiteler`, `devlet-universiteleri`) | T09 | GuidePage | as guide; the list is a Markdown table or H3 per item | Rankings only with the ranking body, edition and year named in the text and in `sources`. No CG partner claims. |
| comparison | T09 | GuidePage | as guide; at least one Markdown comparison table | No new template was needed: `.prose-cg` styles tables (dashed teal rows). |
| city | T05 | DetailPage | `city` (cities.json id), `facts`, `topics`, `faqs`, `related` (country page first), body | Must carry city-specific facts (universities in the city, official city or university pages). |
| price | T06 | PricePage | `facts`, `costs` (rows with `value: null` + `gap` when no official figure), `topics`, `faqs`, `related`, body | `line: dil` embeds the price calculator automatically. Client prices never typed (they are `price-matrix` gaps). |
| exam | T08 | ExamPage | exam JSON `src/content/exams/<last path segment>.json`, `facts`, `topics`, `process`, `faqs`, `related`, body | Exam JSON exists for imat, tolc-cent-s, telc, goethe, testdaf-dsh, ielts, toefl, sat, gre, gmat. |
| hub | existing T01/T02/T03H/T10H; new `bolumler` hubs T07 | - | - | Wire stage only (section 11). |
| school `/okullar/{okul}/` | T07, `dataGaps: [partner-list]` | DetailPage | as spoke | P2, not built tonight. |
| tool | T10 | `src/pages/araclar/[tool].astro` | content file in `araclar/` | Tool agents only (plan 5). |

Section order is fixed by each template (do not try to reorder). Every block is optional and renders only
with data. `sections.heads` overrides the default section headings; give every block you use a Turkish
heading and lead that fits the page (the defaults are generic).

## 3. Frontmatter rules (all types)

Required by the schema (`src/content.config.ts`, the build fails without them): `path`, `template`,
`title`, `description`, `h1`, `lead`, `breadcrumb`, `priority`, `phase`, `updatedDate`.

| Field | Rule |
|---|---|
| `path` | Register path, exactly. |
| `template` | Section 2. |
| `title` | Max 60 characters **including** the suffix ` \| Campus Global` (16 chars), so the topic part is max 44. Head term (or its natural Turkish form) first. Year only here, never in the URL ("... 2026"). Unique site-wide (`check-seo`). |
| `description` | 70-155 characters, unique, answers the query, no year unless the title has it. |
| `h1` | 10-90 characters, contains the head term naturally; one H1 per page (the template renders it; never `#` in the body). |
| `lead` | Max 220 characters: the direct answer to the page question (answer first, plan 6.2-1). |
| `pill` | Short label, `"Üniversite · İtalya"`, `"Rehber · Vize"`, `"Sınav · İtalya"`. |
| `line` | Appendix A column "line" (uni, yl, dil, sinav, rehber, lise, yaz, sertifika); none for `/ulkeler/{ulke}/` pillars. `/ulkeler/...` sub-pages use `rehber`. |
| `country` | countries.json id (`italya`, `almanya`, `polonya`, `macaristan`, `cekya`, `ingiltere`, `amerika`), none for cross-country pages. |
| `city` | cities.json id on T05 pages (`milano`, `roma`, `torino`, `bologna`, `padova`, `bremen`, `dortmund`, `berlin`, `munih`, `varsova`, `krakow`, `budapeste`, `debrecen`, `szeged`, `pecs`, `prag`, `manchester`, `new-york`, ...). |
| `breadcrumb` | `["Ana sayfa", "/"]` first, the page itself last (exact path). Middle items: the line hub, then the country page of that line (`/universite/italya/`), or for `/ulkeler/` pages `["Ülkeler", "/ulkeler/"]` then the country pillar. Breadcrumb links to unbuilt pages render as text, so a planned parent is fine. |
| `priority`, `phase` | Register priority (`P0`/`P1`/`P2`); `phase: "1"` for W1-W2 rows, `"2"` for W3-W4 rows (quoted string). |
| `headTerm` | Register head term, exactly as in `register.json` (lowercase, Turkish characters, no `[I]`). For an `exists` row whose current headTerm differs, replace it with the register value (that is the retarget). Unique: `check-seo` fails on duplicates. |
| `supportingTerms` | 3-8 supporting keywords from the cluster report row (column "Source row" in plan 3.2), flow style on one line: `supportingTerms: ["imat sınavı", "imat puanı", "imat 2026 tarihi"]`. Use them in H2/H3s and FAQ questions. Never another page's head term (check-seo FAIL; look the term up in `src/data/register.json`). |
| `register` | The row id, `register: R015`. |
| `updatedDate`, `publishedDate` | `2026-11-04` for pages written tonight (new pages set both). Existing pages: set `updatedDate` to today only when you really changed the content. |
| `sources` | Section 8. Min 2 per page, 3+ when `ymyl: true`. |
| `ymyl` | `true` for medicine/dentistry/pharmacy/veterinary, student visa, money proof (bloke hesap, proof of funds), scholarship-deadline pages. It does not gate the page; it raises the source floor and the fact-checker's care. |
| `reviewBy` | Optional date for volatile facts (visa amounts, deadlines, exam dates): usually the next intake or 3 months ahead, e.g. `reviewBy: 2027-02-01`. |
| `dataGaps` | Section 4 (gating). Never invent a value to avoid a gap. |
| `cardTitle`, `cardText` | Short card copy when another page links here (max 40 / 80 chars). Write both on every new page: hubs and the Wire stage use them. |
| `legacyPaths` | Only if the register row says the page replaces a live legacy URL **and** `src/data/redirects.json` has no row for it yet (otherwise leave it: redirects are Wire's job). Tonight: leave empty unless told. |
| `mergedFrom` | Only for an `exists` page that already has it. Do not add new rows (Wire handles the redirect map). |
| `sections.faqs` | FAQ ids (section 5), 4-6 per page. |
| `sections.related` | Max 4 paths: built pages or register paths (a register path without a file yet is skipped with a warning). Object form `{ path, title, text, icon }` allowed. |
| `sections.stories` | Optional. Only existing story keys (`de_lisans`, `gb_lisans`, `gb_yl`, `gb_dil`, `us_yl`, `nl_lisans`, `nl_yl`, `lise_gb`, `lise_us`, `yaz_gb`, `veli`, ...). They are samples (preview only). Do not invent stories. For İtalya, Polonya, Macaristan, Çekya there is none: use `[veli]` or omit. |
| `noindex` | Leave default (`false`). |
| `ogImage` | Omit. |

Icons (`facts`, `topics`, `chooser`, `hero.trust`, related): only these 81 names, any other fails the build:
anchor arrow-left arrow-right arrow-up award badge-check bed-double bike book-marked book-open briefcase
building-2 calendar-days calendar-range camera chart-line check chevron-down chevron-left chevron-right
circle-alert clipboard-check clock compass file-badge file-check file-text flag flame folder-check globe
graduation-cap heart-handshake heart-pulse home id-card landmark languages layers list-checks lock mail
map map-pin maximize-2 menu message-circle microscope pause pen-line phone plane play plus quote receipt
refresh-cw route scale school send shield-check shuffle signpost smartphone sparkles star stethoscope
store sun target trophy umbrella user-check users utensils video wallet waves wrench x

Block shapes (same as the existing pages, see `src/content/pages/uni/almanya-nc-puani.md`):
- `facts`: max 4 items `{ value, label }`; `value` is a short token ("2 tur", "Eylül", "C1"), a number
  only when sourced. Unknown: `{ value: "", label: "...", gap: "kısa açıklama" }`.
- `chooser`: `qid` (lowercase id, unique on the page), `question`, 2-6 `options` `{ icon, name, hint,
  detail, link?: { label, path } }`. A `link` to an unbuilt page is dropped automatically.
- `topics`: `{ title, items: [{ icon, title, body, checks: [..] }] }`, 3-6 items; `id` only for a
  mergedFrom anchor.
- `process`: `variant: basic`, 4-5 `steps` `{ label, studentQ, studentA, parentQ, parentA }` ("sen" to
  the student, "siz" to the parent). Describe what the student and CG do, never promise outcomes.
- `costs`: `{ title, rows: [{ label, note?, value: string|null, gap?, kind?: price|text }], footnote }`.
  A value only from an official source cited in `sources` (e.g. a university fee page); else
  `value: null` + `gap: "resmi ücret sayfası"` (preview chip, production omits the value).
- `hero.trust`: max 1 item `{ icon, text }` (the ICEF item is added by the template).

## 4. Gating: `new-cond` and `legacy` rows

- A row with status `new-cond` or `legacy` gets `dataGaps` with at least `line-confirmation` (the client
  has not confirmed that CG serves this country/line; plan 8.1). Add the other real gaps of the row:
  `partner-list`, `price-matrix`, `cost-data`, `official-date` (a deadline or amount not published yet).
  Example: `dataGaps: [line-confirmation, price-matrix]`.
- Effect: preview builds the page with the amber gap banner; a `DEPLOY_ENV=production` build drops it,
  and links to it (chrome, related cards, chooser links, Markdown links) are dropped too.
- `new` rows have no `dataGaps` unless a core fact is missing; a missing secondary number is handled
  inside the page (null value with a `gap`, or the sentence written without the number), not by gating
  the whole page.
- Do not add `reviewer` to `dataGaps`: the consultants collection is empty, the guide byline already
  shows the reviewer gap on preview. `author` and `reviewer` stay unset (no placeholder people).
- `countryLines.json` rows stay `conditional` (client answer Q5); do not touch them.

## 4b. Full examples per type

These examples were built and checked by Prep (as temporary fixtures, then removed): they pass the schema,
`check-seo`, `check-jsonld` and `check-links`. They show the **shape only**. Every sentence must be
rewritten for the real page, and every source entry marked "(örnek giriş)" is a placeholder: list only
pages you opened yourself. The structured blocks are deliberately short here; real pages fill them as
the existing pages do (`src/content/pages/uni/almanya-nc-puani.md` is a good full reference).
Types without their own example: **list** and **comparison** use the T09 example (body with tables);
**hub** (Wire) and **tool** (tool agents) follow the existing files `pillars/index.md` and
`araclar/uygunluk-kontrolu.md`; **school** is not built tonight.

### Spoke, T07 (the most complete example)

```yaml
---
# R009 /universite/italya/tip/ (T07 spoke, P0, W1). Batch İtalya-universite-2.
path: /universite/italya/tip/
template: T07
register: R009
title: "İtalya’da tıp okumak: sınav, dil ve plan | Campus Global"
description: "İtalya’da tıp okumak isteyenler için İngilizce ve İtalyanca programlar, giriş sınavı, başvuru takvimi ve bütçe planı. Resmi kaynaklarla adım adım."
cardTitle: "İtalya’da tıp"
cardText: "İngilizce programlar, giriş sınavı ve takvim."
h1: "İtalya’da tıp okumak: sınav takvimi her şeyi belirler."
lead: "İtalya’da devlet üniversitelerinde tıp, merkezi bir giriş sınavıyla başlar. Sınavın dilini, tarihini ve kontenjanları baştan bilirsen planın netleşir."
pill: "Üniversite · İtalya"
line: uni
country: italya
breadcrumb:
  - ["Ana sayfa", "/"]
  - ["Üniversite", "/universite/"]
  - ["İtalya", "/universite/italya/"]
  - ["Tıp", "/universite/italya/tip/"]
priority: P0
phase: "1"
headTerm: "italya'da tıp okumak"
supportingTerms: ["italya tıp fakültesi", "italya tıp yks puanı", "italya ingilizce tıp"]
ymyl: true
reviewBy: 2027-03-01
updatedDate: 2026-11-04
publishedDate: 2026-11-04
sources:
  - { name: "Universitaly, resmi başvuru portalı", url: "https://www.universitaly.it/", accessed: 2026-11-04 }
  - { name: "CISIA, TOLC ve CEnT sınavları", url: "https://www.cisiaonline.it/", accessed: 2026-11-04 }
sections:
  heads:
    facts: { title: "İtalya’da tıp, kısaca" }
    topics: { title: "Tıp başvurusunda bakılanlar", lead: "Sınav, dil, kontenjan ve belge: dört başlıkta özet." }
    process: { title: "Tıp planı adım adım", lead: "Dört adımda ne olacağını, sorularınla birlikte anlatalım." }
    faq: { title: "İtalya’da tıp hakkında sorulanlar" }
    related: { title: "Tıp planına devam et" }
    lead: { title: "Tıp hedefini birlikte planlayalım", lead: "Not durumunu, dil seviyeni ve takvimini paylaş; gerçekçi bir sınav ve başvuru planı çıkaralım." }
  hero:
    trust:
      - { icon: scale, text: "Kabul garantisi vermeyiz, takvimi ve riski birlikte planlarız" }
  facts:
    - { value: "Sınav", label: "devlet üniversitelerinde tıp, merkezi bir giriş sınavıyla başlar" }
    - { value: "2 dil", label: "İngilizce ve İtalyanca programlar ayrı yollarla başvurur" }
    - { value: "Ön kayıt", label: "vize öncesi Universitaly ön kaydı gerekir" }
  topics:
    title: "Tıp başvurusunda bakılanlar"
    items:
      - { icon: clipboard-check, title: "Giriş sınavı", body: "Programın diline göre sınav ve takvim değişir; resmi duyuruyu takip et.", checks: ["Sınav sayfası: /sinavlar/imat/"] }
      - { icon: languages, title: "Dil", body: "İngilizce programlarda dil belgesi istenebilir; İtalyanca programlarda seviye şartı ayrıca okunur.", checks: [] }
      - { icon: file-check, title: "Belgeler", body: "Diploma, transkript ve tanıma belgeleri erken hazırlanır.", checks: ["DoV ya da CIMEA belgesi"] }
  process:
    variant: basic
    steps:
      - { label: "Profil", studentQ: "Tıp için hazır mıyım?", studentA: "Notlarını, dil seviyeni ve hedef programları birlikte okuruz.", parentQ: "Gerçekçi mi?", parentA: "Kesin sonuç söyleyemeyiz; seçenekleri gerekçeleriyle gösteririz." }
      - { label: "Sınav", studentQ: "Hangi sınava gireceğim?", studentA: "Program diline göre sınavı ve resmi takvimi netleştiririz.", parentQ: "Hazırlık ne kadar sürer?", parentA: "Takvimi sınav tarihinden geriye doğru kurarız." }
      - { label: "Başvuru", studentQ: "Ön kaydı nasıl yaparım?", studentA: "Universitaly adımlarını ve belgeleri birlikte kontrol ederiz.", parentQ: "Belgeleri kim takip eder?", parentA: "Kontrol listesini biz kurarız." }
      - { label: "Vize", studentQ: "Vize ne zaman?", studentA: "Ön kayıt sonrası öğrenci vizesi dosyasını hazırlarız.", parentQ: "Mali belge ne olmalı?", parentA: "Konsolosluğun güncel listesine göre hazırlarız." }
  faqs:
    - uni/universite-italya-tip--1
    - uni/universite-italya-tip--2
    - uni/universite-italya-tip--3
    - uni/universite-italya-tip--4
  related:
    - /sinavlar/imat/
    - /universite/italya/
    - /rehber/yurtdisinda-tip-okumak/
    - /araclar/uygunluk-kontrolu/
---
İtalya’da tıp okumak isteyen bir öğrencinin ilk sorusu genellikle şudur: hangi sınava, ne zaman gireceğim? (Answer first: 2-3 sentences that answer the head-term question, then the detail.)

## İngilizce ve İtalyanca tıp programları

Body copy here: H2 per supporting term, short paragraphs, sourced facts only. Link the hub and siblings with descriptive anchors: [İtalya’da üniversite okumak](/universite/italya/), [IMAT sınavı](/sinavlar/imat/), [uygunluk kontrolü](/araclar/uygunluk-kontrolu/).

| Program dili | Giriş sınavı | Resmi kaynak |
|---|---|---|
| İngilizce | IMAT | Universitaly ve üniversite duyurusu |
| İtalyanca | Ulusal sınav düzeni | MUR ve üniversite duyurusu |

> Not: Sınav ve başvuru tarihleri her yıl yeniden duyurulur (Kasım 2026 itibarıyla; başvurudan önce resmi sayfadan teyit edin).

## Sonraki adım

Bir sonraki aşama için [İtalya üniversite başvurusu](/universite/italya/basvuru/) rehberine geç.
```

### Guide, T09 (also list and comparison)

```yaml
---
# R012 /ulkeler/italya/vize/ (T09 guide, P0, W1). Batch İtalya-ulkeler-1. Same shape for list and comparison rows.
path: /ulkeler/italya/vize/
template: T09
register: R012
title: "İtalya öğrenci vizesi: belgeler ve adımlar | Campus Global"
description: "İtalya öğrenci vizesi (tip D) için kimler başvurur, hangi belgeler istenir, randevu nasıl alınır? Konsolosluk kaynaklarıyla güncel adımlar."
cardTitle: "İtalya öğrenci vizesi"
cardText: "Belgeler, randevu ve mali kanıt, adım adım."
h1: "İtalya öğrenci vizesi: dosyayı ön kayıtla birlikte kur."
lead: "İtalya’da okumak için uzun süreli öğrenci vizesi gerekir. Başvuru, üniversite ön kaydından sonra yapılır; belge listesini ve randevuyu erkenden planla."
pill: "Rehber · Vize"
line: rehber
country: italya
breadcrumb:
  - ["Ana sayfa", "/"]
  - ["Ülkeler", "/ulkeler/"]
  - ["İtalya", "/ulkeler/italya/"]
  - ["Öğrenci vizesi", "/ulkeler/italya/vize/"]
priority: P0
phase: "1"
headTerm: "italya öğrenci vizesi"
supportingTerms: ["italya öğrenci vizesi ücreti", "italya d tipi vize", "italya öğrenci vizesi kaç günde çıkar"]
ymyl: true
reviewBy: 2027-02-01
updatedDate: 2026-11-04
publishedDate: 2026-11-04
sources:
  - { name: "Konsolosluğun resmi vize sayfası (örnek giriş)", url: "https://consistanbul.esteri.it/", accessed: 2026-11-04 }
  - { name: "Universitaly, resmi ön kayıt portalı (örnek giriş)", url: "https://www.universitaly.it/", accessed: 2026-11-04 }
  - { name: "Italian Ministry of Foreign Affairs visa portal (örnek giriş)", url: "https://vistoperitalia.esteri.it/", accessed: 2026-11-04 }
sections:
  heads:
    faq: { title: "İtalya öğrenci vizesi hakkında sorulanlar", lead: "Belge, süre ve mali kanıt üzerine kısa cevaplar." }
    related: { title: "Vize dosyasına devam et", lead: "Belgeler, mali kanıt ve randevu rehberleri." }
    lead: { title: "Vize dosyanı birlikte kontrol edelim", lead: "Ön kayıt durumunu ve belgelerini paylaş; eksikleri randevudan önce görelim." }
  faqs:
    - rehber/ulkeler-italya-vize--1
    - rehber/ulkeler-italya-vize--2
    - rehber/ulkeler-italya-vize--3
    - rehber/ulkeler-italya-vize--4
  related:
    - /rehber/italya-ogrenci-vizesi-evraklari/
    - /rehber/italya-ogrenci-vizesi-hesapta-para/
    - /universite/italya/universitaly-on-kayit/
    - /ulkeler/italya/
---
İtalya’da bir yükseköğretim programına kayıt olacaksan uzun süreli (D tipi) öğrenci vizesine başvurursun. (Answer first, then detail.)

> Son kontrol: Kasım 2026. Vize kuralları ve ücretler değişebilir; başvurudan önce konsolosluğun resmi sayfasından teyit edin. Campus Global dosyanı hazırlamana yardım eder; vize kararını yalnızca konsolosluk verir.

## Kimler başvurur

...

## Sonraki adım

Belgeler hazırsa [italya öğrenci vizesi randevusu](/rehber/italya-ogrenci-vizesi-randevusu/) rehberine geç.
```

### Country pillar, T03

```yaml
---
# R001 /ulkeler/italya/ (T03 country pillar, P0, W1). Batch İtalya-ulkeler-1. No `line`.
path: /ulkeler/italya/
template: T03
register: R001
title: "İtalya eğitim danışmanlığı: yol haritası | Campus Global"
description: "İtalya’da üniversite, yüksek lisans, dil okulu ve sertifika: hangi yol kime uyar, vize, burs ve yaşam maliyeti nasıl planlanır? İtalya ülke rehberi."
cardTitle: "İtalya"
cardText: "Üniversite, yüksek lisans, dil okulu ve vize."
h1: "İtalya eğitim danışmanlığı: yolunu seç, takvimi kur."
lead: "İtalya’da okumanın dört yolu var: lisans, yüksek lisans, dil okulu ve sertifika. Hangisinin sana uyduğunu, vize ve bütçeyle birlikte burada görürsün."
pill: "Ülke rehberi · İtalya"
country: italya
breadcrumb:
  - ["Ana sayfa", "/"]
  - ["Ülkeler", "/ulkeler/"]
  - ["İtalya", "/ulkeler/italya/"]
priority: P0
phase: "1"
headTerm: "italya eğitim danışmanlığı"
supportingTerms: ["italya üniversite danışmanlık", "italya'da okumak için ne gerekir"]
updatedDate: 2026-11-04
publishedDate: 2026-11-04
sources:
  - { name: "Universitaly, resmi portal (örnek giriş)", url: "https://www.universitaly.it/", accessed: 2026-11-04 }
  - { name: "Study in Italy, resmi tanıtım sitesi (örnek giriş)", url: "https://studyinitaly.esteri.it/", accessed: 2026-11-04 }
sections:
  heads:
    facts: { title: "İtalya’da eğitim, kısaca" }
    chooser: { title: "Hangi yol seni ilgilendiriyor?", lead: "Birine dokun; ilgili sayfaya oradan geçebilirsin." }
    topics: { title: "İtalya’ya özel olanlar", lead: "Vize, burs, yaşam maliyeti ve varış adımları." }
    process: { title: "İtalya için adım adım" }
    faq: { title: "İtalya hakkında sorulanlar" }
    related: { title: "İtalya’yı adım adım gez" }
  stories: [veli]
  facts:
    - { value: "Ön kayıt", label: "üniversite yolu Universitaly ön kaydıyla başlar" }
    - { value: "Burs", label: "bölgesel DSU bursu gelir belgesine göre değerlendirilir" }
    - { value: "Vize", label: "uzun süreli öğrenci vizesi kayıttan sonra alınır" }
  chooser:
    qid: itulke
    question: "İtalya’da hangi yola bakıyorsun?"
    options:
      - { icon: graduation-cap, name: "Üniversite (lisans)", hint: "Devlet ve özel üniversiteler", detail: "Başvuru, ön kayıt ve tanıma belgesi birlikte planlanır.", link: { label: "İtalya üniversite sayfası", path: /universite/italya/ } }
      - { icon: book-open, name: "Yüksek lisans", hint: "İngilizce programlar", detail: "Program seçimi ve ön kayıt takvimi lisansla benzer adımlar izler.", link: { label: "İtalya yüksek lisans sayfası", path: /yuksek-lisans/italya/ } }
      - { icon: languages, name: "Dil okulu", hint: "İtalyanca hazırlık", detail: "Kısa ya da uzun süreli İtalyanca kursları.", link: { label: "İtalya dil okulu sayfası", path: /dil-okullari/italya/ } }
  topics:
    title: "İtalya’ya özel olanlar"
    items:
      - { icon: id-card, title: "Öğrenci vizesi", body: "Ön kayıttan sonra konsolosluğa başvurulur.", checks: [] }
      - { icon: wallet, title: "Yaşam maliyeti", body: "Şehre göre değişir; resmi kaynaklı tablo ayrı sayfada.", checks: [] }
      - { icon: award, title: "Burslar", body: "DSU ve diğer burs seçenekleri.", checks: [] }
  process:
    variant: basic
    steps:
      - { label: "Yol", studentQ: "Hangi yol bana uyar?", studentA: "Hedefini ve profilini birlikte okuruz.", parentQ: "Kaç yıl sürer?", parentA: "Programa göre değişir; takvimi baştan yazarız." }
      - { label: "Başvuru", studentQ: "Nereden başlarım?", studentA: "Üniversite başvurusu ve ön kayıtla.", parentQ: "Belgeler?", parentA: "Kontrol listesini biz kurarız." }
      - { label: "Vize", studentQ: "Vize ne zaman?", studentA: "Ön kayıttan sonra.", parentQ: "Mali belge?", parentA: "Konsolosluk listesine göre." }
      - { label: "Varış", studentQ: "Varınca ne yaparım?", studentA: "Codice fiscale ve oturum adımları.", parentQ: "Konaklama?", parentA: "Seçenekleri birlikte inceleriz." }
  faqs:
    - genel/ulkeler-italya--1
    - genel/ulkeler-italya--2
    - genel/ulkeler-italya--3
    - genel/ulkeler-italya--4
  related:
    - /universite/italya/
    - /ulkeler/italya/vize/
    - /ulkeler/italya/yasam-maliyeti/
    - /ulkeler/almanya-mi-italya-mi/
---
Short router body (300-450 words; the structured blocks above already carry about 900 visible words): one answer-first paragraph, then one H2 per country-wide topic with a link to its page.

## İtalya’da hangi yol kime uyar

...
```

### Country-line page (pillar or legacy spoke), T04, gated

```yaml
---
# R131 /yuksek-lisans/polonya/ (legacy row, T04 country-line page, P1, W3). Gated: line-confirmation.
path: /yuksek-lisans/polonya/
template: T04
register: R131
title: "Polonya yüksek lisans: programlar ve başvuru | Campus Global"
description: "Polonya’da yüksek lisans: İngilizce programlar, başvuru belgeleri, dil şartı, öğrenim ücreti ve vize adımları. Resmi kaynaklarla Polonya yüksek lisans rehberi."
cardTitle: "Polonya yüksek lisans"
cardText: "İngilizce programlar, başvuru ve vize."
h1: "Polonya yüksek lisans: İngilizce programlarla bir seçenek"
lead: "Polonya’da birçok üniversite İngilizce yüksek lisans programı sunuyor. Başvuru belgeleri, dil şartı ve vize adımlarını tek sayfada topladık."
pill: "Yüksek lisans · Polonya"
line: yl
country: polonya
breadcrumb:
  - ["Ana sayfa", "/"]
  - ["Yüksek lisans", "/yuksek-lisans/"]
  - ["Polonya", "/yuksek-lisans/polonya/"]
priority: P1
phase: "2"
headTerm: "polonya yüksek lisans"
supportingTerms: ["polonya ingilizce yüksek lisans", "polonya yüksek lisans şartları"]
updatedDate: 2026-11-04
publishedDate: 2026-11-04
dataGaps: [line-confirmation]
sources:
  - { name: "Study in Poland / NAWA, resmi tanıtım sitesi (örnek giriş)", url: "https://study.gov.pl/", accessed: 2026-11-04 }
  - { name: "NAWA, resmi site (örnek giriş)", url: "https://nawa.gov.pl/", accessed: 2026-11-04 }
sections:
  heads:
    facts: { title: "Polonya’da yüksek lisans, kısaca" }
    topics: { title: "Polonya’ya özel olanlar" }
    faq: { title: "Polonya yüksek lisans hakkında sorulanlar" }
  facts:
    - { value: "İngilizce", label: "programlar üniversitelerin resmi listelerinde" }
    - { value: "Vize", label: "kabulden sonra ulusal öğrenci vizesi" }
  topics:
    title: "Polonya’ya özel olanlar"
    items:
      - { icon: file-check, title: "Belgeler", body: "Diploma, transkript ve dil belgesi.", checks: [] }
      - { icon: wallet, title: "Ücret", body: "Üniversitenin resmi ücret sayfasından.", checks: [] }
      - { icon: id-card, title: "Vize", body: "Ayrıntı ülke vize sayfasında.", checks: [] }
  faqs:
    - yl/yuksek-lisans-polonya--1
    - yl/yuksek-lisans-polonya--2
    - yl/yuksek-lisans-polonya--3
    - yl/yuksek-lisans-polonya--4
  related:
    - /universite/polonya/
    - /ulkeler/polonya/vize/
    - /yuksek-lisans/
    - /araclar/uygunluk-kontrolu/
---
Body 500-900 words. Link [uygunluk kontrolü](/araclar/uygunluk-kontrolu/) (check-links rule for every /yuksek-lisans/ page).
```

### City, T05

```yaml
---
# R081 /universite/italya/milano/ (T05 city, P1, W4a). Batch İtalya-universite-3+universite-4.
path: /universite/italya/milano/
template: T05
register: R081
title: "Politecnico di Milano bölümleri ve Milano | Campus Global"
description: "Politecnico di Milano bölümleri, İngilizce programlar ve Milano’da öğrenci hayatı: başvuru, sınav ve konaklama planı için resmi kaynaklı özet."
cardTitle: "Milano"
cardText: "Politecnico di Milano ve Milano’da öğrenci hayatı."
h1: "Politecnico di Milano bölümleri ve Milano’da okumak"
lead: "Milano, İtalya’nın mühendislik, mimarlık ve tasarım merkezlerinden biri. Bölümleri, giriş yolunu ve şehirde yaşamayı tek sayfada özetledik."
pill: "Üniversite · Milano"
line: uni
country: italya
city: milano
breadcrumb:
  - ["Ana sayfa", "/"]
  - ["Üniversite", "/universite/"]
  - ["İtalya", "/universite/italya/"]
  - ["Milano", "/universite/italya/milano/"]
priority: P1
phase: "2"
headTerm: "politecnico di milano bölümleri"
supportingTerms: ["milano'da üniversite okumak", "politecnico di milano ingilizce bölümler"]
updatedDate: 2026-11-04
publishedDate: 2026-11-04
sources:
  - { name: "Politecnico di Milano, resmi program listesi (örnek giriş)", url: "https://www.polimi.it/", accessed: 2026-11-04 }
  - { name: "Universitaly, resmi portal (örnek giriş)", url: "https://www.universitaly.it/", accessed: 2026-11-04 }
sections:
  heads:
    facts: { title: "Milano, kısaca" }
    topics: { title: "Milano’da bakılanlar" }
    faq: { title: "Milano hakkında sorulanlar" }
    related: { title: "İtalya’da diğer şehirler" }
  facts:
    - { value: "Teknik", label: "mühendislik, mimarlık ve tasarım odaklı üniversiteler" }
    - { value: "İngilizce", label: "bazı programlar İngilizce yürütülür (resmi listeden kontrol)" }
  topics:
    title: "Milano’da bakılanlar"
    items:
      - { icon: building-2, title: "Üniversiteler", body: "Şehirdeki devlet ve özel üniversiteler.", checks: [] }
      - { icon: bed-double, title: "Konaklama", body: "Yurt ve özel kiralık seçenekleri.", checks: [] }
      - { icon: route, title: "Ulaşım", body: "Öğrenci aboneliği ve şehir içi ulaşım.", checks: [] }
  faqs:
    - uni/universite-italya-milano--1
    - uni/universite-italya-milano--2
    - uni/universite-italya-milano--3
    - uni/universite-italya-milano--4
  related:
    - /universite/italya/
    - /universite/italya/roma/
    - /universite/italya/torino/
    - /araclar/uygunluk-kontrolu/
---
City body: 400-700 words with facts specific to this city (programmes from the official university list, the city’s DSU body, housing options). No generic country text: link [İtalya’da üniversite okumak](/universite/italya/) instead.
```

### Price, T06

```yaml
---
# R013 /ulkeler/italya/yasam-maliyeti/ (T06 price, P0, W1). Batch İtalya-ulkeler-1.
path: /ulkeler/italya/yasam-maliyeti/
template: T06
register: R013
title: "İtalya yaşam maliyeti: öğrenci bütçesi | Campus Global"
description: "İtalya’da öğrenci olarak aylık yaşam maliyeti: kira, yemek, ulaşım, sağlık sigortası ve vize için istenen mali kanıt. Resmi kaynaklı bütçe tablosu."
cardTitle: "İtalya yaşam maliyeti"
cardText: "Kira, yemek, ulaşım ve mali kanıt tablosu."
h1: "İtalya yaşam maliyeti: bütçeyi şehirle birlikte kur."
lead: "İtalya’da aylık gider en çok şehre ve konaklama türüne göre değişir. Resmi kaynaklı kalemleri ve vize için istenen mali kanıtı tek tabloda topladık."
pill: "Bütçe · İtalya"
line: rehber
country: italya
breadcrumb:
  - ["Ana sayfa", "/"]
  - ["Ülkeler", "/ulkeler/"]
  - ["İtalya", "/ulkeler/italya/"]
  - ["Yaşam maliyeti", "/ulkeler/italya/yasam-maliyeti/"]
priority: P0
phase: "1"
headTerm: "italya yaşam maliyeti"
supportingTerms: ["italya'da okumanın maliyeti", "italya öğrenci aylık gider"]
ymyl: true
updatedDate: 2026-11-04
publishedDate: 2026-11-04
sources:
  - { name: "Konsolosluğun öğrenci vizesi mali kanıt sayfası (örnek giriş)", url: "https://vistoperitalia.esteri.it/", accessed: 2026-11-04 }
  - { name: "Bölgesel DSU kurumunun resmi sayfası (örnek giriş)", url: "https://www.universitaly.it/", accessed: 2026-11-04 }
sections:
  heads:
    facts: { title: "İtalya bütçesi, kısaca" }
    costs: { title: "Aylık bütçe, kalem kalem", lead: "Rakamlar resmi kaynaklardan; kaynağı olmayan kalem boş bırakılır." }
    topics: { title: "Bütçeyi değiştirenler" }
    faq: { title: "İtalya yaşam maliyeti hakkında sorulanlar" }
  facts:
    - { value: "Şehir", label: "kira, toplam giderin en büyük kalemi" }
    - { value: "Mali kanıt", label: "vize için istenen tutar resmi olarak duyurulur" }
  costs:
    title: "Aylık öğrenci bütçesi"
    icon: wallet
    rows:
      - { label: "Vize için mali kanıt (yıllık)", value: null, gap: "konsolosluk resmi tutarı", kind: price }
      - { label: "Kira", note: "şehre ve konaklama türüne göre", value: null, gap: "resmi kaynak", kind: price }
      - { label: "Para birimi", value: "EUR", kind: text }
    footnote: "Tutarlar dönemsel güncellenir; başvurudan önce resmi sayfadan teyit edin."
  topics:
    title: "Bütçeyi değiştirenler"
    items:
      - { icon: home, title: "Konaklama türü", body: "Yurt, paylaşımlı daire ya da stüdyo.", checks: [] }
      - { icon: map-pin, title: "Şehir", body: "Büyük şehirlerde kira daha yüksektir.", checks: [] }
      - { icon: award, title: "Burs", body: "DSU bursu bazı giderleri karşılayabilir.", checks: [] }
  faqs:
    - rehber/ulkeler-italya-yasam-maliyeti--1
    - rehber/ulkeler-italya-yasam-maliyeti--2
    - rehber/ulkeler-italya-yasam-maliyeti--3
    - rehber/ulkeler-italya-yasam-maliyeti--4
  related:
    - /ulkeler/italya/
    - /universite/italya/dsu-bursu/
    - /rehber/italya-ogrenci-vizesi-hesapta-para/
    - /araclar/butce-hesaplama/
---
Body 500-900 words: how each line of the table is computed, where the official figure comes from, what changes it. A figure in the body must have its source in `sources`.
```

### Exam, T08

```yaml
---
# R015 /sinavlar/imat/ (T08 exam, P0, W1). Batch İtalya-rehber-1+sinavlar-1. Exam JSON: src/content/exams/imat.json.
path: /sinavlar/imat/
template: T08
register: R015
title: "IMAT sınavı: format, tarih ve hazırlık | Campus Global"
description: "IMAT nedir, kimler girer, sınav nasıl bir formatta yapılır ve İtalya’da İngilizce tıp başvurusunda nasıl kullanılır? Resmi kaynaklarla IMAT rehberi."
cardTitle: "IMAT"
cardText: "İtalya’da İngilizce tıp için giriş sınavı."
h1: "IMAT: İtalya’da İngilizce tıbbın giriş sınavı"
lead: "IMAT, İtalya’daki devlet üniversitelerinin İngilizce tıp ve diş hekimliği programlarına giriş sınavıdır. Formatı, takvimi ve hazırlık planını burada bulursun."
pill: "Sınav · İtalya"
line: sinav
country: italya
breadcrumb:
  - ["Ana sayfa", "/"]
  - ["Sınavlar", "/sinavlar/"]
  - ["IMAT", "/sinavlar/imat/"]
priority: P0
phase: "1"
headTerm: "imat"
supportingTerms: ["imat sınavı nedir", "imat sınav tarihi", "imat puanı"]
ymyl: true
reviewBy: 2027-03-01
updatedDate: 2026-11-04
publishedDate: 2026-11-04
sources:
  - { name: "Universitaly, IMAT duyurusu (örnek giriş)", url: "https://www.universitaly.it/", accessed: 2026-11-04 }
  - { name: "MUR, sınav kararnamesi (örnek giriş)", url: "https://www.mur.gov.it/", accessed: 2026-11-04 }
sections:
  heads:
    facts: { title: "IMAT, kısaca" }
    topics: { title: "IMAT’ta neler var?" }
    process: { title: "IMAT’a hazırlık adım adım" }
    faq: { title: "IMAT hakkında sorulanlar" }
  facts:
    - { value: "İngilizce", label: "sınav dili" }
    - { value: "Yılda 1", label: "sınav dönemi (tarih her yıl duyurulur)" }
  topics:
    title: "IMAT’ta neler var?"
    items:
      - { icon: microscope, title: "Bölümler", body: "Resmi müfredattaki konu başlıkları.", checks: [] }
      - { icon: calendar-days, title: "Takvim", body: "Kayıt ve sınav tarihleri resmi duyuruda.", checks: [] }
      - { icon: chart-line, title: "Puanlama", body: "Puanlama ve sıralama kuralları resmi kararnamede.", checks: [] }
  process:
    variant: basic
    steps:
      - { label: "Hedef", studentQ: "Hangi üniversiteler?", studentA: "Tercih listesini birlikte kurarız.", parentQ: "Kaç üniversite?", parentA: "Resmi kurallara göre." }
      - { label: "Hazırlık", studentQ: "Ne çalışmalıyım?", studentA: "Resmi müfredatla başlarız.", parentQ: "Ne kadar sürer?", parentA: "Sınav tarihinden geriye plan." }
      - { label: "Kayıt", studentQ: "Nasıl kayıt olurum?", studentA: "Resmi portal adımlarını birlikte izleriz.", parentQ: "Ücret?", parentA: "Resmi duyuruda." }
      - { label: "Sonuç", studentQ: "Sonuçtan sonra?", studentA: "Sıralama ve kayıt adımları.", parentQ: "Vize?", parentA: "Kayıttan sonra." }
  faqs:
    - sinav/sinavlar-imat--1
    - sinav/sinavlar-imat--2
    - sinav/sinavlar-imat--3
    - sinav/sinavlar-imat--4
  related:
    - /universite/italya/tip/
    - /rehber/yurtdisinda-tip-okumak/
    - /sinavlar/tolc-cent-s/
    - /universite/italya/
---
Exam body 600-1,000 words: what the exam is, who takes it, format (only from the official decree or exam page), calendar with "(Kasım 2026 itibarıyla; başvurudan önce resmi sayfadan teyit edin)", how scores are used, a preparation plan. CG course or mock exam offers are client facts: do not claim them.
```

### FAQ file (section 5)

`src/content/faqs/sinav/sinavlar-imat--1.json`:

```json
{
  "q": "IMAT sınavına kimler girebilir?",
  "a": "Kısa, kendi kelimelerinle yazılmış ve resmi kaynakla uyumlu bir cevap (2-4 cümle, düz metin, bağlantı yok).",
  "scope": ["/sinavlar/imat/"],
  "source": "new",
  "reviewed": false,
  "updated": "2026-11-04"
}
```

## 5. FAQ files

- One JSON file per question: `src/content/faqs/<folder>/<page-slug>--<n>.json`, n = 1..6.
  - `<folder>` = the page's `line` (`uni`, `yl`, `dil`, `sinav`, `rehber`, `lise`, `yaz`, `sertifika`);
    `/ulkeler/{ulke}/` pillars (no line) use `genel`.
  - `<page-slug>` = all path segments joined with `-`: `/universite/italya/tip/` is
    `universite-italya-tip`, `/ulkeler/italya/vize/` is `ulkeler-italya-vize`, `/ulkeler/italya/` is
    `ulkeler-italya`, `/sinavlar/imat/` is `sinavlar-imat`.
  - The id you put in `sections.faqs` is `<folder>/<page-slug>--<n>` (e.g. `uni/universite-italya-tip--1`).
    Verified by Prep: the build resolves these ids.
- Shape: `{ "q", "a", "scope": ["<page path>"], "source": "new", "reviewed": false, "updated": "2026-11-04" }`.
  `reviewed` stays `false` (client review; production shows no unreviewed FAQ, preview shows all).
- `q`: a real search question from the cluster row (head or supporting term phrased as a question).
  `a`: 2-4 sentences, plain text (no Markdown, no links, no HTML), consistent with the body and its sources.
  No numbers that the body does not source.
- 4-6 FAQs per page. FAQ ownership (plan 4.4-12): a question lives on one page only; do not copy another
  page's question. Existing pages keep their FAQ ids; on a retarget you may add new files with this scheme
  and reorder `sections.faqs`, but do not edit FAQ files you did not create (other pages may use them).
- No FAQ answer may contain a guarantee ("kesin kabul", "%100").

## 6. Body (Markdown) and word targets

- Body syntax: `##` and `###` headings, paragraphs, **bold**, lists, Markdown tables, `>` note boxes
  (rendered as a teal note: use for "Son kontrol" and caution notes), links. No `#` H1, no raw HTML, no
  images, no inline styles, no code blocks.
- First paragraph answers the head-term question in 2-3 sentences (answer first). Then one H2 per
  supporting term or user question; finish with `## Sonraki adım` and one link to the next journey stage
  (karar, seçim, başvuru, vize, varış; plan 4.4-4). The template adds FAQ, related cards and the lead form.
- Tone: "sen" to the student, "siz" in parent sections; short sentences; concrete facts instead of
  marketing; warm and premium, not salesy. "Campus Global" at most 2 times in the body. Never name Avrupa
  Göç or competitors. No invented stories, student counts, success rates, ratings, partner schools or CG
  prices. No guarantee wording. "Şartlı kabul" is a route to admission, not a separate programme.
- Dated facts carry the month: "(Kasım 2026 itibarıyla; başvurudan önce resmi sayfadan teyit edin)".
- Visa pages (plan 6.2-12): a `>` note "Son kontrol: Kasım 2026 ..." near the top, and a sentence on what
  CG does and does not do (CG helps prepare the file; the decision is the consulate's; for the UK,
  immigration advice is regulated, so CG gives general information only).
- Medicine pages (plan 6.2-11): admission, exams, cost and one informational YÖK denkliği paragraph that
  links `/rehber/yok-denkligi/`; no STS, tescil or TUS walkthrough, no outcome claims.
- Out of scope everywhere: professional denklik (anabin as a recognition step, ZAB, Berufsanerkennung),
  Ausbildung, job search, residence permits in general, Blue Card, company formation, tourist visas.
  Student part-time hour limits and post-study options may appear as one-paragraph information inside an
  education page, without job-search content.

Word targets. `check-seo` counts the visible words of `<main>` (template blocks included) and only WARNs.
Template blocks alone give roughly: T09 about 400-450 words, T03/T04/T07 with full blocks 800-1,300, T05
and T06 about 450-800, T08 about 650-1,100. Write the Markdown body to these targets:

| Type (template) | Markdown body | check-seo window (visible words) |
|---|---|---|
| guide, list, comparison (T09) | 900-1,300 words (YMYL and comparison pages toward 1,300) | 1,100-1,800 (warns outside) |
| pillar `/ulkeler/` (T03) | 250-450 words; keep structured blocks lean | 1,100-1,800 (warns outside) |
| spoke (T07) | 600-1,000 words | at least 600 |
| country-line page (T04) | 500-900 words | at least 600 |
| city (T05) | 400-700 words, city-specific facts | none |
| price (T06) | 500-900 words | none |
| exam (T08) | 600-1,000 words | none |

## 7. Internal links (plan 4.4, applied)

- At least 3 contextual links in the body, 6-12 on long guides; one link per target per page (first
  mention); anchor = a descriptive Turkish phrase from the target's head term (`src/data/register.json`),
  never "tıkla", "burada". The same anchor never points at two different targets.
- Link targets: built pages and register paths only. A register path that is not built in a given build
  is unwrapped to plain text automatically (`[gated-link]` in the build log), so you may link sibling
  pages that another batch writes tonight and gated (`new-cond`) pages. Anything else (a typo, a URL
  outside the register) fails `check-links`.
- Always a trailing slash, never a full `https://campusglobal.com.tr/...` URL, never a link to a legacy URL
  (a redirect source in `redirects.json`).
- Spoke to hub: the breadcrumb plus a link to the country page of its line in the first two paragraphs
  (`/universite/italya/` for an Italy university spoke, `/ulkeler/italya/` for an Italy country topic).
- Tools (`check-links` rule 7 and plan 4.4-6): every `/universite/` and `/yuksek-lisans/` page links
  `/araclar/uygunluk-kontrolu/`; every `/dil-okullari/` page links `/araclar/dil-okulu-fiyat-hesaplama/`
  (body link or a related card); Germany university pages link `/araclar/nc-hesaplama/` once (it is being
  built tonight; unbuilt means unwrapped); cost pages link `/araclar/butce-hesaplama/`.
- Medicine mesh (plan 4.4-8): each country `tip` page links `/rehber/yurtdisinda-tip-okumak/` with the
  anchor "yurtdışında tıp okumak", its exam page, cost and visa pages; the cross-country guide links every
  country `tip` page and `/sinavlar/imat/`.
- Comparisons link down to country pages with the country name as anchor; country pages do not link
  comparisons in the body (Wire adds a related card where it fits).
- Recognition: `/rehber/yok-denkligi/` is the only recognition link. No links to Avrupa Göç, no
  denklik/Ausbildung/job/residence pages.
- Lists everywhere follow the country priority: İtalya, Almanya, Polonya, Macaristan, Çekya, İngiltere,
  Amerika, then the rest.
- `sections.related`: 4 cards; the first is the parent (country page or hub), then siblings, a guide or a
  tool. `chooser` options may carry `link: { label, path }` (dropped when the target is not built).

## 8. Facts and sources

- Public facts (fees set by universities or governments, exam dates and formats, visa amounts and rules,
  deadlines, scholarship rules) only from an official page you opened with WebFetch in this run:
  university, ministry, Universitaly, MUR, CISIA, CIMEA, DSU bodies, consulates and `esteri.it`, DAAD,
  uni-assist, hochschulstart, the Federal Foreign Office and German missions, testdaf.de, telc.net,
  Goethe-Institut, KMK; NAWA and study.gov.pl; Stipendium Hungaricum and Tempus Public Foundation; Study in
  Czechia and the Czech ministries; gov.uk, UCAS, Chevening; travel.state.gov, ICE Study in the States,
  EducationUSA, Fulbright Türkiye; ÖSYM and YÖK.
- `sources` entry: `{ name: "<Kurum>, <sayfa konusu>", url: "<exact page URL you opened>", accessed: 2026-11-04 }`
  (or 2026-11-05). `name` in Turkish or the official name; `title` is accepted as an alias. Min 2 per page,
  3+ when `ymyl: true`. The list renders under the body as "Kaynaklar".
- Cannot confirm a number officially? Write the sentence without it ("tutar her yıl konsoloslukça
  duyurulur"), or use `value: null` + `gap` in `costs` / `facts`, and list it in your `factsUnverified`.
  Never copy a number from a blog, an agency or a cluster report snippet ([W] facts in plan 30 are
  unverified until you open the official page).
- Client facts are never written: CG prices, partner schools, student counts, success rates, ratings,
  services CG sells (exam courses, filing services). If the page needs one, add the right `dataGaps` key
  or leave the sentence general.
- Original text only: never copy or translate Avrupa Göç pages (`~/Desktop/Projects/avrupa/17-seo/icerik`,
  avrupagoc.com) or competitor text; no shared run of 8+ words outside official names.

## 9. Build and check commands (per batch)

Run from the project root. `<unit>` = your batch key with non-alphanumerics replaced by `-`.

```sh
SCR=/private/tmp/claude-501/-Users-sucreistaken-Desktop-Projects-avrupa-campusglobal/22e88ebf-4714-47a3-930e-f2054bfc167f/scratchpad
ASTRO_CACHE_DIR=$SCR/cache-<unit> npx astro build --outDir $SCR/b-<unit> > $SCR/b-<unit>.log 2>&1; echo $?
node scripts/build-redirects.mjs $SCR/b-<unit>
node scripts/check-seo.mjs $SCR/b-<unit>
node scripts/check-jsonld.mjs $SCR/b-<unit>
node scripts/check-links.mjs $SCR/b-<unit>
node scripts/check-placeholders.mjs $SCR/b-<unit>
grep -n "$(printf '\xe2\x80\x94')" <your page and FAQ files>   # em-dash check, must print nothing
```

- Never build into `dist/`; always set `ASTRO_CACHE_DIR` (parallel builds sharing the default cache can
  corrupt it or serve stale renders). No dev server, no browser, no git commands that change state.
- Fix every FAIL that names your files. WARNs about planned routes not built yet, `[related] ... card
  omitted` and `[gated-link]` lines are expected tonight. Word-count WARNs on your pages: fix them.
- If the build fails because of another unit's in-progress file, note it in your result and continue
  (do not edit their file). A schema error message names the file and the field.
- `npm run check` (astro check) and `npx vitest run` are the integrator's gate; run them only if you
  changed something they cover (you should not).

## 10. Existing pages (`exists` rows)

- Edit in place (Appendix A gives the file). Keep `path`, `template`, `legacyPaths`, `mergedFrom` and
  topic `id`s (they are redirect anchors). Change `headTerm` to the register value, then align `title`,
  `h1`, `lead` and `description` with it; add `supportingTerms`, `register`, a Markdown body, `sources` you
  opened and new FAQs. Remove stale or unsourced claims you find (and any job/residence promise).
- Existing `/universite/{ulke}/` pages are T07 and `/ulkeler/{ulke}/` pillars are T03: keep them.
- `/rehber/mezuniyet-sonrasi-calisma-izni/` stays an education guide (binding decision of this run); no
  batch owns it tonight.
- Hubs listed in section 11 are not edited by batches even when one of your rows is a hub.

## 11. What the Wire stage does later (so batches do not)

The Wire agent runs alone after all batches and tools. Batches leave these untouched:
- Hubs and their head-term retargets: `/` (R057), `/universite/` (R058), `/yuksek-lisans/` (R059),
  `/ulkeler/` (R060), `/rehber/` (R061), `/sinavlar/` (R062), `/dil-okullari/` (R063), `/araclar/` (R065,
  tool agent "nc"), and the new hubs `/universite/italya/bolumler/` (R075) and
  `/universite/almanya/bolumler/` (R104, both T07).
- Priority grids and tiles on hubs, links from hubs and pillars to every new page (no orphans), related
  cards on pages of other batches, the "comparison" related cards on country pages.
- Inserting the X7 checklist component into the İtalya and Almanya application pages and
  `/rehber/universite-basvuru-belgeleri/`.
- Critic items C2 (extra supporting terms) and C3 (wiring built pages outside the register, e.g.
  `/sertifika/italya/`).
- `redirects.json` changes: `/universite/prag-baslangic/` should move to `/universite/cekya/prag/` and
  `/universite/macaristan-ingilizce-hazirlik/` to `/universite/macaristan/hazirlik-yili/` once those pages
  exist (plan 6.1 legacyPaths note); today both point at the country page.
- Nav and footer (an "Ülkeler" footer entry if it fits), `countries.json`, `countryLines.json`.
- Known production-only failures that exist before tonight (Prep ran the production build with the legal
  text simulated): `check-links` orphans for `/dil-okullari/guney-afrika/`, `/sertifika/{amerika,
  ingiltere,irlanda,italya}/`, `/yuksek-lisans/kanada/` (their only inbound links are destination tiles,
  hidden in production while every countryLines row is `conditional`) and the missing mergedFrom anchor
  `#sss` on `/yuksek-lisans/`. Wire or the integrator fixes them with plain links.

If you need any of this for your page, write it in `sharedDataRequests` (one line each: file, change,
reason).

## 12. Tool agents

Follow plan 5 and your tool task. Prep made tool routing registry-free so the parallel tool agents never
edit the same file:
- Content file: `src/content/pages/araclar/<slug>.md`, `template: T10`, `headTerm` from the register,
  `sources`, `topics` ("Nasıl hesaplıyoruz"), body (300+ words; ToolPage renders it), FAQs as
  `genel/araclar-<slug>--<n>.json` (there is no `arac` FAQ folder). `line: uni` (or `dil`) preselects the
  lead form program; `line: arac` leaves it empty. Budget calculator (`new-cond`): `dataGaps: [cost-data]`.
- Island: `src/components/tools/tool-<slug>.astro` (e.g. `tool-nc-hesaplama.astro`,
  `tool-butce-hesaplama.astro`), default export, props `{ entry, template }`, renders its own LeadForm
  (variant `calc`, with the calculation JSON). `src/pages/araclar/[tool].astro` maps every T10 content file
  whose slug is not one of the two WP-15 tools to that island, and `ToolPage` throws if the island file is
  missing. Do not edit `[tool].astro` or `ToolPage.astro`.
- Client code: `src/scripts/<name>.ts` with `export default function init(els, ctx)`, anchored by
  `data-cg="<name>"` in your island; `boot.ts` loads it by glob (never edit boot.ts).
- No `urls.ts` edit is needed: content files register their routes. The `/araclar/` hub content
  (`araclar/index.md`) belongs to the "nc" tool agent tonight (R065); the hub page itself is
  `src/pages/araclar/index.astro`.
- Eligibility tool: `src/data/uniMatch.ts` is owned by the "eligibility" agent; checklist: its own files.

## 13. Prep decisions recorded

- No new template: comparison and list pages use T09 (tables in `.prose-cg`); the T14 comparison template
  of plan 5 stays optional.
- `ymyl: true` does not gate a page (no reviewer exists yet; gating would hide every medicine and visa
  page). Reviewer stays a preview chip on guides.
- `/ulkeler/` sub-pages use `line: rehber` (no Service JSON-LD, neutral lead form).
- Exam JSON `officialUrl`: `tolc-cent-s` = https://www.cisiaonline.it/ (opened: CISIA runs TOLC and
  CEnT), `telc` = https://www.telc.net/ (opened: telc gGmbH). `imat` and `goethe` are `null`: Universitaly
  returned an empty page to WebFetch and goethe.de returned 403, so the exam writer sets them only after
  opening the official page.
- `countries.json` `hasPillar: true` for the 7 priority countries (the pillars are written tonight; the
  flag is not read by any component today). Cities: 25 rows added for the register's city pages (P1 and
  P2); `intro` and `weeklyPriceFrom` stay null.

## Appendix A. Register rows: file, template, line, owner

"Owner" is the batch key from the run arguments; "Wire" and "tools" rows are not written by batches;
"later" rows (P2) are not part of tonight's batches. `line` and template apply to new files; existing
files keep theirs (shown as found in the tree). Gate: `new-cond` and `legacy` rows get
`dataGaps: [line-confirmation, ...]` (section 4).

| ID | Status | Type | Path | File (`src/content/pages/`) | Template | line | country | Owner |
|---|---|---|---|---|---|---|---|---|
| R001 | new | pillar | `/ulkeler/italya/` | `pillars/italya.md` | T03 | (none) | italya | İtalya-ulkeler-1 |
| R002 | exists | pillar | `/universite/italya/` | `uni/italya.md` | T07 | uni | italya | İtalya-universite-1 |
| R003 | new | guide | `/universite/italya/basvuru/` | `uni/italya-basvuru.md` | T09 | uni | italya | İtalya-universite-1 |
| R004 | new | guide | `/universite/italya/universitaly-on-kayit/` | `uni/italya-universitaly-on-kayit.md` | T09 | uni | italya | İtalya-universite-1 |
| R005 | exists | spoke | `/universite/italya/dsu-bursu/` | `uni/italya-dsu-bursu.md` | T07 | uni | italya | İtalya-universite-1 |
| R006 | new | guide | `/universite/italya/isee-parificato/` | `uni/italya-isee-parificato.md` | T09 | uni | italya | İtalya-universite-1 |
| R007 | new | guide | `/universite/italya/dov-cimea/` | `uni/italya-dov-cimea.md` | T09 | uni | italya | İtalya-universite-1 |
| R008 | new | guide | `/universite/italya/ucretsiz-universite/` | `uni/italya-ucretsiz-universite.md` | T09 | uni | italya | İtalya-universite-2 |
| R009 | new | spoke | `/universite/italya/tip/` | `uni/italya-tip.md` | T07 | uni | italya | İtalya-universite-2 |
| R010 | new-cond | pillar | `/yuksek-lisans/italya/` | `yl/italya.md` | T04 | yl | italya | İtalya-yuksek-lisans-1 |
| R011 | new-cond | spoke | `/yuksek-lisans/italya/mimarlik/` | `yl/italya-mimarlik.md` | T07 | yl | italya | İtalya-yuksek-lisans-1 |
| R012 | new | guide | `/ulkeler/italya/vize/` | `pillars/italya-vize.md` | T09 | rehber | italya | İtalya-ulkeler-1 |
| R013 | new | price | `/ulkeler/italya/yasam-maliyeti/` | `pillars/italya-yasam-maliyeti.md` | T06 | rehber | italya | İtalya-ulkeler-1 |
| R014 | new | guide | `/ulkeler/italya/codice-fiscale/` | `pillars/italya-codice-fiscale.md` | T09 | rehber | italya | İtalya-ulkeler-1 |
| R015 | new | exam | `/sinavlar/imat/` | `sinav/imat.md` | T08 | sinav | italya | İtalya-rehber-1+sinavlar-1 |
| R016 | new | exam | `/sinavlar/tolc-cent-s/` | `sinav/tolc-cent-s.md` | T08 | sinav | italya | İtalya-rehber-1+sinavlar-1 |
| R017 | exists | pillar | `/ulkeler/almanya/` | `pillars/almanya.md` | T03 | (none) | almanya | Almanya-ulkeler-1+ulkeler-2 |
| R018 | exists | pillar | `/universite/almanya/` | `uni/almanya.md` | T07 | uni | almanya | Almanya-universite-1 |
| R019 | new | spoke | `/universite/almanya/sartlar/` | `uni/almanya-sartlar.md` | T07 | uni | almanya | Almanya-universite-1 |
| R020 | new | guide | `/universite/almanya/basvuru/` | `uni/almanya-basvuru.md` | T09 | uni | almanya | Almanya-universite-1 |
| R021 | new | spoke | `/universite/almanya/uni-assist/` | `uni/almanya-uni-assist.md` | T07 | uni | almanya | Almanya-universite-1 |
| R022 | new | guide | `/universite/almanya/yks-sarti/` | `uni/almanya-yks-sarti.md` | T09 | uni | almanya | Almanya-universite-1 |
| R023 | exists | spoke | `/universite/almanya/studienkolleg/` | `uni/almanya-studienkolleg.md` | T07 | uni | almanya | Almanya-universite-1 |
| R024 | exists | spoke | `/universite/almanya/nc-puani/` | `uni/almanya-nc-puani.md` | T07 | uni | almanya | Almanya-universite-2 |
| R025 | new | guide | `/universite/almanya/ucretsiz-universite/` | `uni/almanya-ucretsiz-universite.md` | T09 | uni | almanya | Almanya-universite-2 |
| R026 | new-cond | pillar | `/yuksek-lisans/almanya/` | `yl/almanya.md` | T04 | yl | almanya | Almanya-yuksek-lisans-1 |
| R027 | new-cond | spoke | `/yuksek-lisans/almanya/sartlar/` | `yl/almanya-sartlar.md` | T07 | yl | almanya | Almanya-yuksek-lisans-1 |
| R028 | new-cond | price | `/yuksek-lisans/almanya/fiyatlar/` | `yl/almanya-fiyatlar.md` | T06 | yl | almanya | Almanya-yuksek-lisans-1 |
| R029 | new | guide | `/ulkeler/almanya/vize/` | `pillars/almanya-vize.md` | T09 | rehber | almanya | Almanya-ulkeler-1+ulkeler-2 |
| R030 | new | guide | `/ulkeler/almanya/bloke-hesap/` | `pillars/almanya-bloke-hesap.md` | T09 | rehber | almanya | Almanya-ulkeler-1+ulkeler-2 |
| R031 | new | price | `/ulkeler/almanya/yasam-maliyeti/` | `pillars/almanya-yasam-maliyeti.md` | T06 | rehber | almanya | Almanya-ulkeler-1+ulkeler-2 |
| R032 | exists | spoke | `/dil-okullari/almanya/` | `dil/almanya.md` | T04 | dil | almanya | Almanya-dil-okullari-1+rehber-1+sinavlar-1 |
| R033 | new | tool | `/araclar/nc-hesaplama/` | `araclar/nc-hesaplama.md` | T10 | arac | almanya | tools |
| R034 | exists | pillar | `/universite/polonya/` | `uni/polonya.md` | T07 | uni | polonya | Polonya-universite-1 |
| R035 | new | spoke | `/universite/polonya/tip/` | `uni/polonya-tip.md` | T07 | uni | polonya | Polonya-universite-1 |
| R036 | new-cond | price | `/universite/polonya/fiyatlar/` | `uni/polonya-fiyatlar.md` | T06 | uni | polonya | Polonya-universite-1 |
| R037 | exists | pillar | `/universite/macaristan/` | `uni/macaristan.md` | T07 | uni | macaristan | Macaristan-universite-1 |
| R038 | new | spoke | `/universite/macaristan/tip/` | `uni/macaristan-tip.md` | T07 | uni | macaristan | Macaristan-universite-1 |
| R039 | new | guide | `/universite/macaristan/stipendium-hungaricum/` | `uni/macaristan-stipendium-hungaricum.md` | T09 | uni | macaristan | Macaristan-universite-1 |
| R040 | new-cond | price | `/universite/macaristan/fiyatlar/` | `uni/macaristan-fiyatlar.md` | T06 | uni | macaristan | Macaristan-universite-1 |
| R041 | new-cond | pillar | `/universite/cekya/` | `uni/cekya.md` | T04 | uni | cekya | Çekya-universite-1+yuksek-lisans-1 |
| R042 | exists | pillar | `/ulkeler/ingiltere/` | `pillars/ingiltere.md` | T03 | (none) | ingiltere | İngiltere-ulkeler-1 |
| R043 | new | guide | `/ulkeler/ingiltere/vize/` | `pillars/ingiltere-vize.md` | T09 | rehber | ingiltere | İngiltere-ulkeler-1 |
| R044 | exists | spoke | `/universite/ingiltere/` | `uni/ingiltere.md` | T07 | uni | ingiltere | İngiltere-universite-1+yaz-okulu-1 |
| R045 | new | guide | `/universite/ingiltere/ucas/` | `uni/ingiltere-ucas.md` | T09 | uni | ingiltere | İngiltere-universite-1+yaz-okulu-1 |
| R046 | exists | spoke | `/yuksek-lisans/ingiltere/` | `yl/ingiltere.md` | T07 | yl | ingiltere | İngiltere-yuksek-lisans-1 |
| R047 | new-cond | guide | `/yuksek-lisans/ingiltere/basvuru/` | `yl/ingiltere-basvuru.md` | T09 | yl | ingiltere | İngiltere-yuksek-lisans-1 |
| R048 | exists | spoke | `/dil-okullari/ingiltere/` | `dil/ingiltere.md` | T04 | dil | ingiltere | İngiltere-dil-okullari-1+lise-1 |
| R049 | exists | price | `/dil-okullari/ingiltere/fiyatlar/` | `fiyatlar/ingiltere-fiyatlar.md` | T06 | dil | ingiltere | İngiltere-dil-okullari-1+lise-1 |
| R050 | exists | city | `/dil-okullari/ingiltere/londra/` | `dil/londra.md` | T05 | dil | ingiltere | İngiltere-dil-okullari-1+lise-1 |
| R051 | exists | pillar | `/ulkeler/amerika/` | `pillars/amerika.md` | T03 | (none) | amerika | Amerika-ulkeler-1+universite-1+yaz-okulu-1+yuksek-lisans-1 |
| R052 | new | guide | `/ulkeler/amerika/vize/` | `pillars/amerika-vize.md` | T09 | rehber | amerika | Amerika-ulkeler-1+universite-1+yaz-okulu-1+yuksek-lisans-1 |
| R053 | exists | spoke | `/universite/amerika/` | `uni/amerika.md` | T07 | uni | amerika | Amerika-ulkeler-1+universite-1+yaz-okulu-1+yuksek-lisans-1 |
| R054 | exists | spoke | `/yuksek-lisans/amerika/` | `yl/amerika.md` | T07 | yl | amerika | Amerika-ulkeler-1+universite-1+yaz-okulu-1+yuksek-lisans-1 |
| R055 | exists | spoke | `/dil-okullari/amerika/` | `dil/amerika.md` | T04 | dil | amerika | Amerika-dil-okullari-1+lise-1 |
| R056 | new-cond | price | `/dil-okullari/amerika/fiyatlar/` | `dil/amerika-fiyatlar.md` | T06 | dil | amerika | Amerika-dil-okullari-1+lise-1 |
| R057 | exists | hub | `/` | `core/home.md` | T01 | (none) |  | Wire |
| R058 | exists | hub | `/universite/` | `uni/hub.md` | T02 | uni |  | Wire |
| R059 | exists | hub | `/yuksek-lisans/` | `yl/hub.md` | T02 | yl |  | Wire |
| R060 | exists | hub | `/ulkeler/` | `pillars/index.md` | T03H | rehber |  | Wire |
| R061 | exists | hub | `/rehber/` | `rehber/index.md` | T02 | rehber |  | Wire |
| R062 | exists | hub | `/sinavlar/` | `sinav/index.md` | T02 | sinav |  | Wire |
| R063 | exists | hub | `/dil-okullari/` | `dil/hub.md` | T02 | dil |  | Wire |
| R064 | new | comparison | `/ulkeler/almanya-mi-italya-mi/` | `pillars/almanya-mi-italya-mi.md` | T09 | rehber |  | Cross-country-ulkeler-1 |
| R065 | exists | hub | `/araclar/` | `araclar/index.md` | T10H | arac |  | tools |
| R066 | exists | tool | `/araclar/uygunluk-kontrolu/` | `araclar/uygunluk-kontrolu.md` | T10 | arac |  | tools |
| R067 | new-cond | tool | `/araclar/butce-hesaplama/` | `araclar/butce-hesaplama.md` | T10 | arac |  | tools |
| R068 | new | comparison | `/ulkeler/okumak-icin-en-iyi-ulkeler/` | `pillars/okumak-icin-en-iyi-ulkeler.md` | T09 | rehber |  | Cross-country-ulkeler-1 |
| R069 | new | comparison | `/ulkeler/ucretsiz-universite-olan-ulkeler/` | `pillars/ucretsiz-universite-olan-ulkeler.md` | T09 | rehber |  | Cross-country-ulkeler-1 |
| R070 | new | guide | `/rehber/yurtdisinda-okumak-icin-yks-sart-mi/` | `rehber/yurtdisinda-okumak-icin-yks-sart-mi.md` | T09 | rehber |  | Cross-country-rehber-1 |
| R071 | new | guide | `/rehber/yurtdisinda-yuksek-lisans-nasil-yapilir/` | `rehber/yurtdisinda-yuksek-lisans-nasil-yapilir.md` | T09 | rehber |  | Cross-country-rehber-1 |
| R072 | new | guide | `/rehber/cocugumu-yurtdisinda-okutmak/` | `rehber/cocugumu-yurtdisinda-okutmak.md` | T09 | rehber |  | Cross-country-rehber-1 |
| R073 | new | guide | `/rehber/yurtdisinda-tip-okumak/` | `rehber/yurtdisinda-tip-okumak.md` | T09 | rehber |  | Cross-country-rehber-1 |
| R074 | new | guide | `/universite/italya/basvuru-takvimi/` | `uni/italya-basvuru-takvimi.md` | T09 | uni | italya | İtalya-universite-2 |
| R075 | new | hub | `/universite/italya/bolumler/` | `uni/italya-bolumler.md` | T07 | uni | italya | Wire |
| R076 | new | spoke | `/universite/italya/mimarlik/` | `uni/italya-mimarlik.md` | T07 | uni | italya | İtalya-universite-2 |
| R077 | new | spoke | `/universite/italya/muhendislik/` | `uni/italya-muhendislik.md` | T07 | uni | italya | İtalya-universite-2 |
| R078 | new | guide | `/universite/italya/ingilizce-programlar/` | `uni/italya-ingilizce-programlar.md` | T09 | uni | italya | İtalya-universite-2 |
| R079 | new | guide | `/universite/italya/ozel-universiteler/` | `uni/italya-ozel-universiteler.md` | T09 | uni | italya | İtalya-universite-3+universite-4 |
| R080 | new | list | `/universite/italya/en-iyi-universiteler/` | `uni/italya-en-iyi-universiteler.md` | T09 | uni | italya | İtalya-universite-3+universite-4 |
| R081 | new | city | `/universite/italya/milano/` | `uni/italya-milano.md` | T05 | uni | italya | İtalya-universite-3+universite-4 |
| R082 | new | city | `/universite/italya/roma/` | `uni/italya-roma.md` | T05 | uni | italya | İtalya-universite-3+universite-4 |
| R083 | new | city | `/universite/italya/torino/` | `uni/italya-torino.md` | T05 | uni | italya | İtalya-universite-3+universite-4 |
| R084 | new | city | `/universite/italya/bologna/` | `uni/italya-bologna.md` | T05 | uni | italya | İtalya-universite-3+universite-4 |
| R085 | new | city | `/universite/italya/padova/` | `uni/italya-padova.md` | T05 | uni | italya | İtalya-universite-3+universite-4 |
| R086 | new-cond | price | `/yuksek-lisans/italya/fiyatlar/` | `yl/italya-fiyatlar.md` | T06 | yl | italya | İtalya-yuksek-lisans-1 |
| R087 | new-cond | spoke | `/yuksek-lisans/italya/psikoloji/` | `yl/italya-psikoloji.md` | T07 | yl | italya | İtalya-yuksek-lisans-1 |
| R088 | new | guide | `/ulkeler/italya/burslar/` | `pillars/italya-burslar.md` | T09 | rehber | italya | İtalya-ulkeler-1 |
| R089 | new | guide | `/ulkeler/italya/ogrenciyken-calismak/` | `pillars/italya-ogrenciyken-calismak.md` | T09 | rehber | italya | İtalya-ulkeler-1 |
| R090 | new | guide | `/rehber/italya-ogrenci-vizesi-evraklari/` | `rehber/italya-ogrenci-vizesi-evraklari.md` | T09 | rehber | italya | İtalya-rehber-1+sinavlar-1 |
| R091 | new | guide | `/rehber/italya-ogrenci-vizesi-hesapta-para/` | `rehber/italya-ogrenci-vizesi-hesapta-para.md` | T09 | rehber | italya | İtalya-rehber-1+sinavlar-1 |
| R092 | new | guide | `/rehber/italya-ogrenci-vizesi-randevusu/` | `rehber/italya-ogrenci-vizesi-randevusu.md` | T09 | rehber | italya | İtalya-rehber-1+sinavlar-1 |
| R093 | exists | spoke | `/dil-okullari/italya/` | `dil/italya.md` | T04 | dil | italya | İtalya-dil-okullari-1 |
| R094 | new-cond | price | `/dil-okullari/italya/fiyatlar/` | `dil/italya-fiyatlar.md` | T06 | dil | italya | İtalya-dil-okullari-1 |
| R095 | new | guide | `/universite/almanya/basvuru-takvimi/` | `uni/almanya-basvuru-takvimi.md` | T09 | uni | almanya | Almanya-universite-2 |
| R096 | new | guide | `/universite/almanya/basvuru-belgeleri/` | `uni/almanya-basvuru-belgeleri.md` | T09 | uni | almanya | Almanya-universite-2 |
| R097 | new | guide | `/universite/almanya/lise-mezunu/` | `uni/almanya-lise-mezunu.md` | T09 | uni | almanya | Almanya-universite-2 |
| R098 | new | spoke | `/universite/almanya/studienkolleg-giris-sinavi/` | `uni/almanya-studienkolleg-giris-sinavi.md` | T07 | uni | almanya | Almanya-universite-2 |
| R099 | new-cond | guide | `/universite/almanya/sartli-kabul/` | `uni/almanya-sartli-kabul.md` | T09 | uni | almanya | Almanya-universite-3 |
| R100 | new | list | `/universite/almanya/devlet-universiteleri/` | `uni/almanya-devlet-universiteleri.md` | T09 | uni | almanya | Almanya-universite-3 |
| R101 | new-cond | guide | `/universite/almanya/ozel-universiteler/` | `uni/almanya-ozel-universiteler.md` | T09 | uni | almanya | Almanya-universite-3 |
| R102 | new | list | `/universite/almanya/en-iyi-universiteler/` | `uni/almanya-en-iyi-universiteler.md` | T09 | uni | almanya | Almanya-universite-3 |
| R103 | new | guide | `/universite/almanya/ingilizce-programlar/` | `uni/almanya-ingilizce-programlar.md` | T09 | uni | almanya | Almanya-universite-3 |
| R104 | new | hub | `/universite/almanya/bolumler/` | `uni/almanya-bolumler.md` | T07 | uni | almanya | Wire |
| R105 | new | spoke | `/universite/almanya/tip/` | `uni/almanya-tip.md` | T07 | uni | almanya | Almanya-universite-3 |
| R106 | new | spoke | `/universite/almanya/psikoloji/` | `uni/almanya-psikoloji.md` | T07 | uni | almanya | Almanya-universite-4 |
| R107 | new | spoke | `/universite/almanya/muhendislik/` | `uni/almanya-muhendislik.md` | T07 | uni | almanya | Almanya-universite-4 |
| R108 | new | city | `/universite/almanya/bremen/` | `uni/almanya-bremen.md` | T05 | uni | almanya | Almanya-universite-4 |
| R109 | new | city | `/universite/almanya/dortmund/` | `uni/almanya-dortmund.md` | T05 | uni | almanya | Almanya-universite-4 |
| R110 | new-cond | spoke | `/yuksek-lisans/almanya/basvuru/` | `yl/almanya-basvuru.md` | T07 | yl | almanya | Almanya-yuksek-lisans-1 |
| R111 | new-cond | spoke | `/yuksek-lisans/almanya/ingilizce/` | `yl/almanya-ingilizce.md` | T07 | yl | almanya | Almanya-yuksek-lisans-1 |
| R112 | new | guide | `/ulkeler/almanya/dil-kursu-vizesi/` | `pillars/almanya-dil-kursu-vizesi.md` | T09 | rehber | almanya | Almanya-ulkeler-1+ulkeler-2 |
| R113 | new | guide | `/ulkeler/almanya/ogrenci-sigortasi/` | `pillars/almanya-ogrenci-sigortasi.md` | T09 | rehber | almanya | Almanya-ulkeler-1+ulkeler-2 |
| R114 | new | guide | `/ulkeler/almanya/ogrenciyken-calismak/` | `pillars/almanya-ogrenciyken-calismak.md` | T09 | rehber | almanya | Almanya-ulkeler-1+ulkeler-2 |
| R115 | new | guide | `/ulkeler/almanya/burslar/` | `pillars/almanya-burslar.md` | T09 | rehber | almanya | Almanya-ulkeler-1+ulkeler-2 |
| R116 | new | guide | `/rehber/almanya-veli-rehberi/` | `rehber/almanya-veli-rehberi.md` | T09 | rehber | almanya | Almanya-dil-okullari-1+rehber-1+sinavlar-1 |
| R117 | new-cond | price | `/dil-okullari/almanya/fiyatlar/` | `dil/almanya-fiyatlar.md` | T06 | dil | almanya | Almanya-dil-okullari-1+rehber-1+sinavlar-1 |
| R118 | new | guide | `/dil-okullari/almanya/sartlar/` | `dil/almanya-sartlar.md` | T09 | dil | almanya | Almanya-dil-okullari-1+rehber-1+sinavlar-1 |
| R119 | new-cond | city | `/dil-okullari/almanya/berlin/` | `dil/almanya-berlin.md` | T05 | dil | almanya | Almanya-dil-okullari-1+rehber-1+sinavlar-1 |
| R120 | new-cond | city | `/dil-okullari/almanya/munih/` | `dil/almanya-munih.md` | T05 | dil | almanya | Almanya-dil-okullari-1+rehber-1+sinavlar-1 |
| R121 | exists | exam | `/sinavlar/testdaf-dsh/` | `sinav/testdaf-dsh.md` | T08 | sinav | almanya | Almanya-dil-okullari-1+rehber-1+sinavlar-1 |
| R122 | new | exam | `/sinavlar/telc/` | `sinav/telc.md` | T08 | sinav | almanya | Almanya-dil-okullari-1+rehber-1+sinavlar-1 |
| R123 | new-cond | tool | `/araclar/yks-ile-almanya-tercih-robotu/` | `araclar/yks-ile-almanya-tercih-robotu.md` | T10 | arac | almanya | tools |
| R124 | new-cond | pillar | `/ulkeler/polonya/` | `pillars/polonya.md` | T03 | (none) | polonya | Polonya-ulkeler-1 |
| R125 | new | spoke | `/universite/polonya/giris-sinavi/` | `uni/polonya-giris-sinavi.md` | T07 | uni | polonya | Polonya-universite-1 |
| R126 | new | spoke | `/universite/polonya/dis-hekimligi/` | `uni/polonya-dis-hekimligi.md` | T07 | uni | polonya | Polonya-universite-1 |
| R127 | new | spoke | `/universite/polonya/ingilizce-hazirlik/` | `uni/polonya-ingilizce-hazirlik.md` | T07 | uni | polonya | Polonya-universite-1 |
| R128 | new | list | `/universite/polonya/universiteler/` | `uni/polonya-universiteler.md` | T09 | uni | polonya | Polonya-universite-2+yuksek-lisans-1 |
| R129 | new | city | `/universite/polonya/varsova/` | `uni/polonya-varsova.md` | T05 | uni | polonya | Polonya-universite-2+yuksek-lisans-1 |
| R130 | new | city | `/universite/polonya/krakow/` | `uni/polonya-krakow.md` | T05 | uni | polonya | Polonya-universite-2+yuksek-lisans-1 |
| R131 | legacy | spoke | `/yuksek-lisans/polonya/` | `yl/polonya.md` | T04 | yl | polonya | Polonya-universite-2+yuksek-lisans-1 |
| R132 | new | guide | `/ulkeler/polonya/vize/` | `pillars/polonya-vize.md` | T09 | rehber | polonya | Polonya-ulkeler-1 |
| R133 | new | guide | `/ulkeler/polonya/burslar/` | `pillars/polonya-burslar.md` | T09 | rehber | polonya | Polonya-ulkeler-1 |
| R134 | new-cond | pillar | `/ulkeler/macaristan/` | `pillars/macaristan.md` | T03 | (none) | macaristan | Macaristan-ulkeler-1 |
| R135 | new | spoke | `/universite/macaristan/giris-sinavi/` | `uni/macaristan-giris-sinavi.md` | T07 | uni | macaristan | Macaristan-universite-1 |
| R136 | new | spoke | `/universite/macaristan/dis-hekimligi/` | `uni/macaristan-dis-hekimligi.md` | T07 | uni | macaristan | Macaristan-universite-1 |
| R137 | new | guide | `/ulkeler/macaristan/vize/` | `pillars/macaristan-vize.md` | T09 | rehber | macaristan | Macaristan-ulkeler-1 |
| R138 | new | spoke | `/universite/macaristan/hazirlik-yili/` | `uni/macaristan-hazirlik-yili.md` | T07 | uni | macaristan | Macaristan-universite-2+yuksek-lisans-1 |
| R139 | new | list | `/universite/macaristan/universiteler/` | `uni/macaristan-universiteler.md` | T09 | uni | macaristan | Macaristan-universite-2+yuksek-lisans-1 |
| R140 | new | city | `/universite/macaristan/budapeste/` | `uni/macaristan-budapeste.md` | T05 | uni | macaristan | Macaristan-universite-2+yuksek-lisans-1 |
| R141 | new | city | `/universite/macaristan/debrecen/` | `uni/macaristan-debrecen.md` | T05 | uni | macaristan | Macaristan-universite-2+yuksek-lisans-1 |
| R142 | new | city | `/universite/macaristan/szeged/` | `uni/macaristan-szeged.md` | T05 | uni | macaristan | Macaristan-universite-2+yuksek-lisans-1 |
| R143 | new | city | `/universite/macaristan/pecs/` | `uni/macaristan-pecs.md` | T05 | uni | macaristan | Macaristan-universite-2+yuksek-lisans-1 |
| R144 | legacy | spoke | `/yuksek-lisans/macaristan/` | `yl/macaristan.md` | T04 | yl | macaristan | Macaristan-universite-2+yuksek-lisans-1 |
| R145 | new-cond | pillar | `/ulkeler/cekya/` | `pillars/cekya.md` | T03 | (none) | cekya | Çekya-ulkeler-1 |
| R146 | new-cond | price | `/universite/cekya/fiyatlar/` | `uni/cekya-fiyatlar.md` | T06 | uni | cekya | Çekya-universite-1+yuksek-lisans-1 |
| R147 | new-cond | spoke | `/universite/cekya/tip/` | `uni/cekya-tip.md` | T07 | uni | cekya | Çekya-universite-1+yuksek-lisans-1 |
| R148 | new-cond | spoke | `/universite/cekya/cekce-hazirlik/` | `uni/cekya-cekce-hazirlik.md` | T07 | uni | cekya | Çekya-universite-1+yuksek-lisans-1 |
| R149 | new-cond | guide | `/ulkeler/cekya/vize/` | `pillars/cekya-vize.md` | T09 | rehber | cekya | Çekya-ulkeler-1 |
| R150 | new-cond | list | `/universite/cekya/universiteler/` | `uni/cekya-universiteler.md` | T09 | uni | cekya | Çekya-universite-1+yuksek-lisans-1 |
| R151 | new-cond | city | `/universite/cekya/prag/` | `uni/cekya-prag.md` | T05 | uni | cekya | Çekya-universite-1+yuksek-lisans-1 |
| R152 | legacy | spoke | `/yuksek-lisans/cekya/` | `yl/cekya.md` | T04 | yl | cekya | Çekya-universite-1+yuksek-lisans-1 |
| R153 | new | price | `/ulkeler/ingiltere/yasam-maliyeti/` | `pillars/ingiltere-yasam-maliyeti.md` | T06 | rehber | ingiltere | İngiltere-ulkeler-1 |
| R154 | exists | spoke | `/universite/ingiltere/foundation/` | `uni/ingiltere-foundation.md` | T07 | uni | ingiltere | İngiltere-universite-1+yaz-okulu-1 |
| R155 | new | guide | `/yuksek-lisans/ingiltere/chevening-bursu/` | `yl/ingiltere-chevening-bursu.md` | T09 | yl | ingiltere | İngiltere-yuksek-lisans-1 |
| R156 | new-cond | city | `/dil-okullari/ingiltere/manchester/` | `dil/ingiltere-manchester.md` | T05 | dil | ingiltere | İngiltere-dil-okullari-1+lise-1 |
| R157 | exists | spoke | `/lise/ingiltere/` | `lise-yaz/lise-ingiltere.md` | T04 | lise | ingiltere | İngiltere-dil-okullari-1+lise-1 |
| R158 | new | guide | `/lise/ingiltere/a-level/` | `lise-yaz/lise-ingiltere-a-level.md` | T09 | lise | ingiltere | İngiltere-dil-okullari-1+lise-1 |
| R159 | exists | spoke | `/yaz-okulu/ingiltere/` | `lise-yaz/yaz-okulu-ingiltere.md` | T04 | yaz | ingiltere | İngiltere-universite-1+yaz-okulu-1 |
| R160 | new | price | `/ulkeler/amerika/yasam-maliyeti/` | `pillars/amerika-yasam-maliyeti.md` | T06 | rehber | amerika | Amerika-ulkeler-1+universite-1+yaz-okulu-1+yuksek-lisans-1 |
| R161 | new | guide | `/universite/amerika/community-college/` | `uni/amerika-community-college.md` | T09 | uni | amerika | Amerika-ulkeler-1+universite-1+yaz-okulu-1+yuksek-lisans-1 |
| R162 | exists | guide | `/yuksek-lisans/amerika/basvuru/` | `yl/amerika-basvuru.md` | T07 | yl | amerika | Amerika-ulkeler-1+universite-1+yaz-okulu-1+yuksek-lisans-1 |
| R163 | new-cond | city | `/dil-okullari/amerika/new-york/` | `dil/amerika-new-york.md` | T05 | dil | amerika | Amerika-dil-okullari-1+lise-1 |
| R164 | exists | spoke | `/lise/amerika/` | `lise-yaz/lise-amerika.md` | T04 | lise | amerika | Amerika-dil-okullari-1+lise-1 |
| R165 | exists | spoke | `/yaz-okulu/amerika/` | `lise-yaz/yaz-okulu-amerika.md` | T04 | yaz | amerika | Amerika-ulkeler-1+universite-1+yaz-okulu-1+yuksek-lisans-1 |
| R166 | exists | tool | `/araclar/dil-okulu-fiyat-hesaplama/` | `araclar/dil-okulu-fiyat-hesaplama.md` | T10 | arac |  | tools |
| R167 | exists | guide | `/rehber/universite-basvuru-belgeleri/` | `rehber/universite-basvuru-belgeleri.md` | T09 | rehber |  | Cross-country-rehber-1 |
| R168 | new | guide | `/rehber/yurtdisinda-dis-hekimligi-okumak/` | `rehber/yurtdisinda-dis-hekimligi-okumak.md` | T09 | rehber |  | Cross-country-rehber-1 |
| R169 | new | guide | `/rehber/yurtdisinda-eczacilik-okumak/` | `rehber/yurtdisinda-eczacilik-okumak.md` | T09 | rehber |  | Cross-country-rehber-2 |
| R170 | new | comparison | `/ulkeler/polonya-macaristan-cekya-karsilastirma/` | `pillars/polonya-macaristan-cekya-karsilastirma.md` | T09 | rehber |  | Cross-country-ulkeler-1 |
| R171 | new | comparison | `/ulkeler/yurtdisinda-en-ucuz-universite/` | `pillars/yurtdisinda-en-ucuz-universite.md` | T09 | rehber |  | Cross-country-ulkeler-1 |
| R172 | new | comparison | `/yuksek-lisans/en-iyi-ulkeler/` | `yl/en-iyi-ulkeler.md` | T09 | yl |  | Cross-country-yuksek-lisans-1 |
| R173 | new | guide | `/yuksek-lisans/ucretsiz/` | `yl/ucretsiz.md` | T09 | yl |  | Cross-country-yuksek-lisans-1 |
| R174 | new | guide | `/yuksek-lisans/burslar/` | `yl/burslar.md` | T09 | yl |  | Cross-country-yuksek-lisans-1 |
| R175 | new | pillar | `/yuksek-lisans/mba/` | `yl/mba.md` | T04 | yl |  | Cross-country-yuksek-lisans-1 |
| R176 | exists | guide | `/rehber/yurtdisi-universite-burslari/` | `rehber/yurtdisi-universite-burslari.md` | T09 | rehber |  | Cross-country-rehber-2 |
| R177 | exists | guide | `/rehber/yuksek-lisans-kabul-sartlari/` | `rehber/yuksek-lisans-kabul-sartlari.md` | T09 | rehber |  | Cross-country-rehber-2 |
| R178 | exists | spoke | `/yuksek-lisans/maliyetler/` | `yl/maliyetler.md` | T07 | yl |  | Cross-country-yuksek-lisans-1 |
| R179 | exists | comparison | `/rehber/ib-a-level-ap-karsilastirma/` | `rehber/ib-a-level-ap-karsilastirma.md` | T09 | rehber |  | Cross-country-rehber-2 |
| R180 | exists | exam | `/sinavlar/ielts/` | `sinav/ielts.md` | T08 | sinav |  | Cross-country-sinavlar-1 |
| R181 | exists | exam | `/sinavlar/toefl/` | `sinav/toefl.md` | T08 | sinav |  | Cross-country-sinavlar-1 |
| R182 | exists | exam | `/sinavlar/sat/` | `sinav/sat.md` | T08 | sinav |  | Cross-country-sinavlar-1 |
| R183 | new-cond | spoke | `/universite/italya/foundation/` | `uni/italya-foundation.md` | T07 | uni | italya | later (not tonight) |
| R184 | new-cond | spoke | `/universite/italya/tasarim-moda/` | `uni/italya-tasarim-moda.md` | T07 | uni | italya | later (not tonight) |
| R185 | new-cond | spoke | `/yuksek-lisans/italya/hukuk/` | `yl/italya-hukuk.md` | T07 | yl | italya | later (not tonight) |
| R186 | new | guide | `/ulkeler/italya/konaklama/` | `pillars/italya-konaklama.md` | T09 | rehber | italya | later (not tonight) |
| R187 | new | guide | `/rehber/italya-ogrenci-vizesi-reddi/` | `rehber/italya-ogrenci-vizesi-reddi.md` | T09 | rehber | italya | later (not tonight) |
| R188 | new-cond | tool | `/araclar/isee-dsu-hesaplama/` | `araclar/isee-dsu-hesaplama.md` | T10 | arac | italya | later (not tonight) |
| R189 | new | city | `/universite/almanya/munih/` | `uni/almanya-munih.md` | T05 | uni | almanya | later (not tonight) |
| R190 | new | list | `/universite/almanya/studienkolleg-listesi/` | `uni/almanya-studienkolleg-listesi.md` | T09 | uni | almanya | later (not tonight) |
| R191 | new | spoke | `/universite/almanya/hochschulstart/` | `uni/almanya-hochschulstart.md` | T07 | uni | almanya | later (not tonight) |
| R192 | new-cond | spoke | `/yuksek-lisans/almanya/hukuk/` | `yl/almanya-hukuk.md` | T07 | yl | almanya | later (not tonight) |
| R193 | new-cond | spoke | `/yuksek-lisans/almanya/mimarlik/` | `yl/almanya-mimarlik.md` | T07 | yl | almanya | later (not tonight) |
| R194 | new | spoke | `/universite/almanya/isletme/` | `uni/almanya-isletme.md` | T07 | uni | almanya | later (not tonight) |
| R195 | new | guide | `/universite/almanya/universite-turleri/` | `uni/almanya-universite-turleri.md` | T09 | uni | almanya | later (not tonight) |
| R196 | new | guide | `/universite/almanya/yatay-gecis/` | `uni/almanya-yatay-gecis.md` | T09 | uni | almanya | later (not tonight) |
| R197 | new | guide | `/universite/almanya/motivasyon-mektubu/` | `uni/almanya-motivasyon-mektubu.md` | T09 | uni | almanya | later (not tonight) |
| R198 | new-cond | spoke | `/yuksek-lisans/almanya/doktora/` | `yl/almanya-doktora.md` | T07 | yl | almanya | later (not tonight) |
| R199 | new | guide | `/ulkeler/almanya/konaklama/` | `pillars/almanya-konaklama.md` | T09 | rehber | almanya | later (not tonight) |
| R200 | new-cond | city | `/dil-okullari/almanya/hamburg/` | `dil/almanya-hamburg.md` | T05 | dil | almanya | later (not tonight) |
| R201 | new-cond | city | `/dil-okullari/almanya/koln/` | `dil/almanya-koln.md` | T05 | dil | almanya | later (not tonight) |
| R202 | new | exam | `/sinavlar/goethe/` | `sinav/goethe.md` | T08 | sinav | almanya | later (not tonight) |
| R203 | new | guide | `/rehber/almanca-seviyeleri/` | `rehber/almanca-seviyeleri.md` | T09 | rehber | almanya | later (not tonight) |
| R204 | new | spoke | `/universite/polonya/eczacilik/` | `uni/polonya-eczacilik.md` | T07 | uni | polonya | later (not tonight) |
| R205 | new | city | `/universite/polonya/wroclaw/` | `uni/polonya-wroclaw.md` | T05 | uni | polonya | later (not tonight) |
| R206 | new | city | `/universite/polonya/poznan/` | `uni/polonya-poznan.md` | T05 | uni | polonya | later (not tonight) |
| R207 | new | city | `/universite/polonya/lodz/` | `uni/polonya-lodz.md` | T05 | uni | polonya | later (not tonight) |
| R208 | new | guide | `/universite/polonya/konaklama/` | `uni/polonya-konaklama.md` | T09 | uni | polonya | later (not tonight) |
| R209 | legacy | spoke | `/dil-okullari/polonya/` | `dil/polonya.md` | T04 | dil | polonya | later (not tonight) |
| R210 | new | spoke | `/universite/macaristan/veterinerlik/` | `uni/macaristan-veterinerlik.md` | T07 | uni | macaristan | later (not tonight) |
| R211 | new | spoke | `/universite/macaristan/eczacilik/` | `uni/macaristan-eczacilik.md` | T07 | uni | macaristan | later (not tonight) |
| R212 | new | spoke | `/universite/macaristan/yatay-gecis/` | `uni/macaristan-yatay-gecis.md` | T07 | uni | macaristan | later (not tonight) |
| R213 | legacy | spoke | `/dil-okullari/macaristan/` | `dil/macaristan.md` | T04 | dil | macaristan | later (not tonight) |
| R214 | new-cond | city | `/universite/cekya/brno/` | `uni/cekya-brno.md` | T05 | uni | cekya | later (not tonight) |
| R215 | new-cond | guide | `/ulkeler/cekya/burslar/` | `pillars/cekya-burslar.md` | T09 | rehber | cekya | later (not tonight) |
| R216 | new-cond | spoke | `/universite/cekya/nostrifikasyon/` | `uni/cekya-nostrifikasyon.md` | T07 | uni | cekya | later (not tonight) |
| R217 | legacy | spoke | `/dil-okullari/cekya/` | `dil/cekya.md` | T04 | dil | cekya | later (not tonight) |
| R219 | new | list | `/universite/ingiltere/en-iyi-universiteler/` | `uni/ingiltere-en-iyi-universiteler.md` | T09 | uni | ingiltere | later (not tonight) |
| R220 | new | city | `/universite/ingiltere/londra/` | `uni/ingiltere-londra.md` | T05 | uni | ingiltere | later (not tonight) |
| R221 | exists | spoke | `/sertifika/ingiltere/` | `sert-ws-wt/sertifika-ingiltere.md` | T04 | sertifika | ingiltere | later (not tonight) |
| R222 | new | tool | `/araclar/ingiltere-finansal-kanit-hesaplama/` | `araclar/ingiltere-finansal-kanit-hesaplama.md` | T10 | arac | ingiltere | later (not tonight) |
| R223 | new | list | `/universite/amerika/en-iyi-universiteler/` | `uni/amerika-en-iyi-universiteler.md` | T09 | uni | amerika | later (not tonight) |
| R224 | new | city | `/universite/amerika/new-york/` | `uni/amerika-new-york.md` | T05 | uni | amerika | later (not tonight) |
| R225 | new-cond | city | `/dil-okullari/amerika/boston/` | `dil/amerika-boston.md` | T05 | dil | amerika | later (not tonight) |
| R226 | new | guide | `/yuksek-lisans/amerika/fulbright-bursu/` | `yl/amerika-fulbright-bursu.md` | T09 | yl | amerika | later (not tonight) |
| R227 | exists | spoke | `/sertifika/amerika/` | `sert-ws-wt/sertifika-amerika.md` | T04 | sertifika | amerika | later (not tonight) |
| R228 | new | guide | `/rehber/yurtdisinda-veterinerlik-okumak/` | `rehber/yurtdisinda-veterinerlik-okumak.md` | T09 | rehber |  | later (not tonight) |
| R229 | new | guide | `/rehber/yurtdisindan-turkiyeye-yatay-gecis/` | `rehber/yurtdisindan-turkiyeye-yatay-gecis.md` | T09 | rehber |  | later (not tonight) |
| R230 | exists | guide | `/rehber/yurtdisi-universite-basvurusu/` | `rehber/yurtdisi-universite-basvurusu.md` | T09 | rehber |  | later (not tonight) |
| R231 | new | comparison | `/ulkeler/bloke-hesap-isteyen-ulkeler/` | `pillars/bloke-hesap-isteyen-ulkeler.md` | T09 | rehber |  | later (not tonight) |
| R232 | new | comparison | `/ulkeler/ingiltere-mi-amerika-mi/` | `pillars/ingiltere-mi-amerika-mi.md` | T09 | rehber |  | later (not tonight) |
| R233 | new | comparison | `/ulkeler/almanya-mi-hollanda-mi/` | `pillars/almanya-mi-hollanda-mi.md` | T09 | rehber |  | later (not tonight) |
| R234 | new | tool | `/araclar/basvuru-takvimi/` | `araclar/basvuru-takvimi.md` | T10 | arac |  | later (not tonight) |
| R235 | new | tool | `/araclar/sinav-puani-donusturucu/` | `araclar/sinav-puani-donusturucu.md` | T10 | arac |  | later (not tonight) |
| R236 | new | tool | `/araclar/burs-bulucu/` | `araclar/burs-bulucu.md` | T10 | arac |  | later (not tonight) |
| R237 | exists | exam | `/sinavlar/gre/` | `sinav/gre.md` | T08 | sinav |  | later (not tonight) |
| R238 | exists | exam | `/sinavlar/gmat/` | `sinav/gmat.md` | T08 | sinav |  | later (not tonight) |

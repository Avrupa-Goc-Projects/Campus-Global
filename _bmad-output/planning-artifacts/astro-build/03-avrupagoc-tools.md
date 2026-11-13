# 03. Avrupa Göç tools and conversion components, and what Campus Global should build

Date: 2026-11-03. Stage: read-only research (no project file was modified; this report is the only file written).
Tags: **[V]** verified in this session by reading the file or running a command. **[I]** my inference. **[U]** not verified / could not be verified.

## 0. Summary

1. Avrupa Göç (AG) has **no reusable tool code in Astro**. Every tool lives inside a custom "dc runtime" single page app (hash router `#/maliyet-hesapla`, template tags `sc-if` / `sc-for`, `support.js` 69,150 B) and is shipped to Google as a prerendered snapshot plus a JS "boot bridge" (`ag-boot.js`). That template layer cannot be copied into Astro. What is reusable is (a) the small pure-JS logic blocks, (b) the data tables, (c) the lead pipeline `ag-lead.js` (plain vanilla JS, 6,775 B), and (d) the SEO wrapper pattern (indexable page with real text and `WebApplication` JSON-LD around a noindex app). [V]
2. AG's own Astro rewrite plan (`~/Desktop/Projects/Avrupa-Goc-Danismanlik/docs/ASTRO-YENIDEN-YAZIM.md`, Faz 5 "Araçlar (islands)") reaches the same conclusion: tools are islands, `/araclar/` stays noindex, heavy JSON lazy-loaded. Only an SEO/layout skeleton (355 lines in `src/`) exists in that repo; **no tool has been ported there yet**. [V]
3. The most valuable thing to copy is the **lead system** (queue, attribution, payload shape, consent record), but **not its WhatsApp-first completion model**. AG's lead is only "complete" when the visitor sends the WhatsApp message; CRM delivery is a best-effort browser POST. CG's plan (site-ia-seo-plan.md section 8) wants server-confirmed `generate_lead` and a `/tesekkurler/` page, so the CG form must be server-first.
4. Production AG sends leads to a same-origin `/api/lead` which nginx proxies to `127.0.0.1:3010/api/webhooks/leads` with `Host: portal.campusglobal.com.tr` and an injected secret. So AG and CG already share one CRM (the Campus Global portal). CG can post to the same endpoint. The exact body the CRM accepts is **[U]**: the CRM source is not on this machine; the only CRM contract I found is in `Apply2Campus/lib/campus-crm-referral.ts` (camelCase body, Bearer secret), which differs from AG's `ag-lead.js` payload.
5. CG's live site already has one real tool: **UniMatchTool** (React island, `/universite/hangi-universite/`, 18 countries, 38 budget-gated entries), posting straight to Make.com hooks from the browser. That is the base of the planned `/araclar/uygunluk-kontrolu/`.
6. Recommended CG launch tools: shared lead platform (form, sticky bar, WhatsApp line sheet, thank-you), `/araclar/dil-okulu-fiyat-hesaplama/` (needs the client price matrix), `/araclar/uygunluk-kontrolu/` (port of live UniMatchTool), `/araclar/` hub. Phase 2: NC calculator (small), YKS tercih robotu as a branded noindex app, checklist component. Estimated launch scope 87 to 123 h (section 9).

## 1. Sources inspected

| Source | What it is | Key facts |
|---|---|---|
| `~/Desktop/Projects/avrupa/16-site-tasarim/site/` | Dev build of the AG site (V7) | `index.html` 627,167 B, `site-data.js` 307,876 B, `site-data-v6.js` 1,973,435 B, `ag-lead.js` 6,775 B, `ag-config.js` 747 B, `ag-story.js` 17,143 B, `support.js` 69,150 B, `araclar/nc/` |
| `~/Desktop/Projects/avrupa/16-site-tasarim/LEAD-WEBHOOK.md` | Official lead webhook contract (Turkish) | Payload example, CORS rules, retry policy, form keys |
| `~/Desktop/Projects/avrupa/16-site-tasarim/build/` | Python generators for the dev build | `leadmag.py` (checklist, budget, parent guide, tools section), `lead.py` (patches that wire forms to `agSendLead`), `v7.py`, `waflow.py` |
| `~/Desktop/Projects/avrupa/16-site-tasarim/yayin/` (`build-prod/`, `dist/`, `README.md`) | Release pipeline and release output | `dist/_headers` sets `X-Robots-Tag: noindex` on `/araclar/*` and `/app-shell.html`; `build-prod/` equals `site/` without version pickers; dist sitemap has 137 `<loc>` |
| `~/Desktop/Projects/Avrupa-Goc-Danismanlik/` | The repo that serves the live AG (Astro skeleton + deploy scripts + 2026-10-19 release package) | `deploy/avrupagoc.com.nginx`, `deploy/ag-config.production.js`, `docs/ASTRO-YENIDEN-YAZIM.md`, `avrupagoc-yayin-paketi-2026-10-19/site/` (newer than 16-site-tasarim: has `/form/`, `kvkk-aydinlatma-metni`, `cerez-politikasi`, `ag-influencer-form.js`) |
| `~/Desktop/Projects/YKS Puanıyla Almanya'da Tercih Robotu-2/` (and the sibling folder with `%20` in its name, which only holds `dist/data`) | Source of the NC / tercih robot | `YKS Tercih Robotu.dc.html` 288,254 B, `scripts/sync-mygu-data.mjs`, `scripts/build.mjs`, `dist/` 400 KB |
| `~/Desktop/Projects/Apply2Campus/lib/campus-crm-referral.ts` | A third site posting to the CRM | Only written contract for `POST /api/webhooks/leads` |
| CG plan `site-ia-seo-plan.md` | Wanted tools and form spec | Sections 3, 8, 9 |
| CG mock C `c-hikaye.html` (130,203 B) | The chosen design | Already has `#soru` short form, `#lead-form`, `.mbar`, `#wa-sheet` (UI only, no submit) |
| Live CG site (curl, 2026-11-03) | `https://campusglobal.com.tr/universite/hangi-universite/` and its JS | UniMatchTool, `cg-ref-persist.js`, `webhook.*.js` |

Not found anywhere on disk: the CRM server source, the contents of `/etc/nginx/snippets/avrupagoc-lead-secret.conf`, the source repo of the live CG site (only its minified bundles were read). [V that they are absent from the folders I searched; U whether they exist elsewhere]

## 2. Tool inventory (AG)

AG's header menu "Araçlar" and the home "tools section" (`leadmag.py` lines 160-178) list: YKS Tercih Robotu, Kontrol Listesi, Bütçe Hesaplayıcı, Veli Rehberi. The `Ausbildung uygunluk testi` and the `Program bulucu` (finder modal) also exist in the code. `route-meta.json` marks `tool-ausbildung-testi` as `hidden` and `17-seo/plan/00-seo-ana-plan.md` (T0 item 3) plans a 301 from `/ausbildung-uygunluk-testi/` to `/almanya/` because AG dropped Ausbildung.

### Overview table

| # | Tool | Public URL (release) | Tech | Size | Indexable? | Lead capture | Reuse for CG |
|---|---|---|---|---|---|---|---|
| T1 | Yaşam maliyeti / bütçe hesaplayıcı | `/almanya-ogrenci-maliyeti-hesapla/` | dc template + ~15 lines of JS in `leadmag.py` | page 124,078 B (dist) | index,follow; WebPage+BreadcrumbList+WebApplication | Sticky side form `lm2` (name, phone, email opt, KVKK), WhatsApp + webhook | Pattern only, rebuild (use as the model for the fee calculator) |
| T2 | Başvuru kontrol listesi | `/almanya-basvuru-kontrol-listesi/` | dc template + data array `CL` | 131,767 B | index,follow; WebPage+BreadcrumbList (no WebApplication) | Side form `lm1` | Adapt (data array + logic copy, UI rebuild) |
| T3 | NC puan hesaplama / YKS tercih robotu | `/nc-puan-hesapla/` wraps iframe `/araclar/nc/app.html?layout=panel` | Separate dc app in an iframe | wrapper 115,460 B; app 288,254 B + `support.js` 69,150 B + snapshot 44,163 B | Wrapper index,follow (WebPage+BreadcrumbList+WebApplication); app noindex via `_headers` | Own lead gate inside the app, own webhook prop (not `ag-lead.js`) | Adapt: engine and data reuse, or iframe with rebrand (Germany only) |
| T4 | Veli rehberi | `/almanya-veli-rehberi/` | dc template, FAQ `<details>` + form `lm3` | 129,735 B | index,follow; WebPage+BreadcrumbList+Article | Form `lm3` with extra `child` select | Content page, not a tool; template only |
| T5 | Program bulucu (finder modal) | none (modal on every page) | dc template + `FINDER_Q` + `recommend()` (index.html L2400, L2676) | in `index.html` | Not a page | Form key `finder` (answers merged into fields) | Adapt as the homepage lane chooser (mock C already has a poll chooser) |
| T6 | Ausbildung uygunluk testi | removed (301 to `/almanya/`) | `AT_Q` + `atResult()` (index.html L2516, L2722) | n/a | Removed | Was `testi` + WhatsApp | Do not reuse (CG has no Ausbildung) |
| T7 | Ücretsiz plan formu (V7 `plan7`) | modal/panel on all pages | dc template, 3 steps | in `index.html` | Not a page | `plan7`, `placement` field | Pattern for the multi-step lead form (CG mock already has its own) |
| T8 | Influencer / partner landing form | `/ahmetaydeniiz/` etc. (noindex,follow, not in sitemap) | Vanilla, generated by `yayin/influencer.py`; `ag-influencer-form.js` (6,030 B) in the release package | small | noindex | `influencer` form key; adds `influencer_ref` | Reuse the `ref` mapping idea; CG already has `cg-ref-persist.js` |
| T9 | Fuar başvuru formu | `/form/` (noindex,nofollow) | Vanilla, 23,067 B | small | noindex | form key `fuar` | Not needed for launch |

Live CG existing tool for comparison:

| # | Tool | URL | Tech | Size | Indexable | Lead capture |
|---|---|---|---|---|---|---|
| C1 | UniMatchTool "Hangi üniversite bana uygun?" | `/universite/hangi-universite/` (canonical has no trailing slash; robots `index, follow`) | Astro page + React island `UniMatchTool.BwbrVygQ.js` | 38,062 B download (minified) | Yes | Inline form + popup, direct `fetch` to Make.com hook, see 2.7 |

### 2.1 T1 Bütçe hesaplayıcı (AG)

- **Purpose:** show a 1-year Germany student budget and how much the family must cover, then convert to a lead. Source of numbers: AG's own FAQ text (July 2026) plus the publicly reported 2026 blocked account (11,904 EUR/year, 992 EUR/month). `build/leadmag.py` header docstring; page footnote says so. [V]
- **UX flow:** one screen, no steps. Chips: city tier (2 options), semester fee (80 / 150 / 300 EUR), language prep (free vs 550 EUR per semester), a 0-20 h/week range slider. Three stat cards update live (monthly cost, yearly total, income from working), a bar, the blocked account note, then the sticky lead form in the right column (desktop `position:sticky; top:96px`). Result is visible without giving any personal data (good, matches CG rule "sonuç kişisel veri istemeden görünür"). [V]
- **Logic (all of it):** `leadmag.py` `apply()` vals block (L274-277 of `build/leadmag.py`; rendered into `site/index.html` L2562-2565 and L2885): `monthly = tier.v + fee*2/12 + lang*2/12`; `income = hours/20 * [800, 1200]`; `family = max(0, monthly - income_high) .. max(0, monthly - income_low)`; `bar = min(100, monthly/1100*100)`. Defaults `state.bd = { tier:'alt', fee:150, lang:0, hours:8 }`. Constants: `BD_TIERS` 700 / 800 EUR, `BD_FEES = [80,150,300]`, `BD_LANGS` 0 / 550. Number format `toLocaleString('tr-TR') + ' €'`. [V]
- **Data source and format:** hardcoded JS constants in the Python generator; no external file. [V]
- **Tech / size:** dc template; the whole page needs the dc runtime + `site-data.js` (308 KB) + app shell. Release page HTML is 124,078 B. [V]
- **SEO:** prerendered at `/almanya-ogrenci-maliyeti-hesapla/`, 261 words in the snapshot, H1 "Almanya'da bir yıl ne kadar tutar?", title and meta set, `WebApplication` JSON-LD (`17-seo/teknik/jsonld.mjs` L154: `applicationCategory: EducationalApplication`, `isAccessibleForFree: true`, `provider @id`). No FAQ block, no "last updated" on the page (the plan wants it on price pages). [V]
- **Lead capture:** form key `lm2` ("Bütçe hesaplayıcı"), fields `name`, `phone`, `email` (optional), `kvkk`. **The calculator state is not attached to the lead** (no `bdTier`, `bdFee`, monthly total in fields). The state is exposed to the template (`clTopic` exists for the checklist but there is no equivalent for budget). That is the main thing CG must do better: F-hesap must carry the calculation JSON. [V]
- **Reuse verdict for CG:** **rebuild** as `dil-okulu-fiyat-hesaplama` using this UX skeleton (chips, live totals, sticky lead card, result before PII). Effort in section 9.

### 2.2 T2 Başvuru kontrol listesi (AG)

- **Purpose:** progress checklist of Germany application documents; pushes the lead form with "N items left".
- **UX flow:** 3 groups (Akademik belgeler, Kimlik/mali/sigorta, Başvuru/vize/varış), 12 items, toggle each; progress bar `done/total`, `%pct`, message variants (0, partial, all). State only in memory (`state.cl`); it is lost on reload (no localStorage). [V]
- **Data:** array `CL` in `leadmag.py` (id, title `t`, description `d`, `ag` boolean = "AG handles it"). Items include blocked account 2026 amounts. Content is AG-branded ("Hukuk ekibimiz...", "Almanya ekibimiz"). [V]
- **Lead capture:** form `lm1`; topic string `clTopic = 'Kontrol listesi · X/12 hazır'` is computed in `renderVals`, but whether it reaches the CRM payload is **[U]** (I did not find it being merged into `fields` in `form()`; `vx` only merges `lead` and `finder` extras). So the checklist progress most likely does not reach the CRM. [I]
- **SEO:** prerendered, 322 words, three H2s, JSON-LD is only `WebPage` + `BreadcrumbList`. [V]
- **Reuse verdict:** **adapt**. Copy the item model and progress math into a generic `Checklist.tsx` that takes a per-page items array (CG spokes have "belge listesi" in the template table, plan section 3). Content must be CG's own. Persist state in `localStorage` (wrapped in try/catch).

### 2.3 T3 NC puan hesaplama / YKS Tercih Robotu (AG)

There are **two different NC implementations** and the site only exposes one:

1. Legacy native calculator inside `site/index.html` (`NC_SCALES` L2524, `ncCalc` L2738). `g = clamp(1..4, ((nmax - n) / (nmax - nmin)) * 3 + 1)` with arbitrary bounds: YKS `nmax 560, nmin 180` (accepted input 100-560), diploma grade `4 / 2`. Route `#/nc-hesapla` exists but in V7 it renders the iframe instead (V7-RAPOR.md "NC sayfası (18 Ekim)"; iframe tag at `index.html` L1868). [V]
2. **YKS Tercih Robotu** (the live one), `site/araclar/nc/app.html`, byte-identical to `YKS Puanıyla Almanya'da Tercih Robotu-2/dist/app.html` (diff clean). [V]

**Purpose:** a Turkish YKS student enters year, score type and score, gets an approximate NC, picks up to 3 target fields, and sees a ranked list of German universities and the Turkish departments that match, with most of the list gated behind a lead form.

**UX flow** (`renderVals` step flags L4410-4415): step 1 YKS year + score type (SAY...) + score (validation 100-560, "YKS yerleştirme puanı 100 ile 560 arasında olmalı."); step 2 NC computed with animation; step 3 result; step 4 field selection (12 field chips from `FIELDS` L1448: Bilgisayar, Mühendislik, İşletme, ..., "Henüz karar vermedim"); step 5 result rows (Turkish departments to list on the YKS preference form, German universities, language-school universities). First 3 university cards are free, the rest locked until the lead form (`var free = 3`, `langFree = 3`, `app.html` L3780). Lead form is 2 sub-steps: (1) role (Öğrenciyim / Velisiyim) + name + phone, (2) e-mail, high school type, English level, then a 5-question quiz ("research duration", "previous consultation", "acquisition source", "intended start", "wants free consultation"). "Bu üniversiteyi sor" on a card sends a second `university_interest` request. [V]

**Inputs / outputs:** in: `year`, `type`, `score`, up to `maxFields` (prop, default 3) fields, contact data, quiz. Out: `nc` (one decimal), TR department list (`m.tr`), unis (`m.de`), language unis (`m.lang`). [V]

**Engine:** weighted match "40% field, 25% score type, 20% NC proximity, 10% recognition, 5% conditional-admission advantage" in the comment at `app.html` L1556-1557, with a bucket sort (full field match, adjacent field, none) then prestige tier then score (`sortUnis` L1710). `FIELD_NEAR` gives adjacent fields half weight. [V]

**Data and format (all embedded in `app.html`):**
- `PROGRAMS` (L1937): 61 program entries `{id, de, tr, field, src:[[trDepartment, scoreType, wild]], unis:[...]}`, derived from AG's "Almanya Üni - YKS Tercih Rehberi" (53 pages, `uploads/rehber.txt`). One known source error is guarded: `SRC_BROKEN = ['psychologie']` (the PDF pasted the law list under psychology). [V]
- `UNIS` (L3076): 99 universities `{id,name,city,state,type,tier,badges,fields,fee,lang}`. [V]
- `NC_TABLES` (L1477): **a placeholder**: `{ default: { points: [[180,4.0],[560,1.0]] } }` and the code comment says "bu resmi bir donusum tablosu degildir. Musteri dogrulanmis tabloyu verdiginde sadece burasi degisir." So the NC shown is a straight line, not a real conversion. [V]
- `data/mygermanuniversity.snapshot.json` (44,163 B): `source "MyGermanUniversity public JSON endpoints"`, `fetchedAt 2026-08-02T10:36:46Z`, 528 remote / 94 matched / 5 unmatched; per-university `{sourceName, sourceUrl, type, students, programs, tuition, tags, ranking}`. Produced by `scripts/sync-mygu-data.mjs` from `api.mygermanuniversity.com`. **Licence and terms of use of that data are [U]**; the code carefully avoids showing numeric rankings except labels (comment at L1829: "THE / QS / ARWU / CHE siralamalarinin hicbiri yeniden dagitilabilir degil"), but the snapshot still stores a ranking field. [V]

**Tech / size:** dc app, runs in an iframe; `app.html` 288,254 B + `support.js` 69,150 B + snapshot 44,163 B (about 400 KB, matches `dist` 400K). Fonts from Google (Manrope). Props: `logoUrl` (points to `avrupagoc.com/wp-content/uploads/2025/09/4.png.webp`), `layout`, `ctaUrl` (default `https://universite.avrupagoc.com`), `freeCards`, `maxFields`, `leadWebhookUrl`, `whatsappUrl`, `dataUrl`, `imageBaseUrl`, `showLogos`. [V]

**SEO handling:** exactly the pattern CG should copy. The indexable wrapper `/nc-puan-hesapla/` (release copy checked, 2026-10-30 package) has H1 "NC puanı hesaplama: YKS puanını Alman not sistemine çevir", two H2s ("Robotun sonucu ile resmî notun farkı", "Resmî not nasıl hesaplanır?"), the official modified Bavarian formula `Not = 1 + 3 x (Nmax - Nd) / (Nmax - Nmin)` with KMK and Uni Heidelberg sources and access date 18.10.2026, a plain disclaimer that the robot's number is "yaklaşık bir tahmindir, resmî bir dönüşüm tablosu değildir", `WebApplication` JSON-LD, and links to the YKS guide and uni-assist guide. The iframe (`.v7-nc-frame`, `height: calc(100svh - 120px); min-height: 640px`, no `loading="lazy"`) points to `/araclar/nc/app.html?layout=panel`, served with `X-Robots-Tag: noindex` (`yayin/dist/_headers`, nginx `location ^~ /araclar/`). `robots.txt` does not block `/araclar/` (so Google can see the noindex). [V]

**Lead capture (important differences from the rest of AG):**
- The robot does **not** use `ag-lead.js`. It has its own `sendLead(url, payload)` (L1793): `fetch` with `mode:'no-cors'`, `Content-Type: text/plain;charset=UTF-8`, `keepalive`, fallback `sendBeacon`, fallback localStorage queue `ag_lead_queue` (max 20, **never retried**: nothing reads the queue back, only `queueLead` writes it) [V by grep: `ag_lead_queue` appears only in `queueLead` L1787-1789].
- Webhook: prop `leadWebhookUrl`. In the dev copy (`16-site-tasarim/site/araclar/nc/app.html`) the default is **empty**, so leads only go to the local queue. In the release package (`Avrupa-Goc-Danismanlik/avrupagoc-yayin-paketi-2026-10-19/site/araclar/nc/app.html`, 288,312 B) the default is a **Make.com webhook** (`hook.eu2.make.com/o84d...`, truncated here). So the production robot posts to Make, not to the CRM `/api/lead`. [V]
- Payload (`leadPayload` L3747): `role, fullName, phone, email, city, highSchoolType, englishLevel, yksYear, scoreType, yksScore, ncScore, selectedFields[], interestedUniversity, researchDuration, previousConsultation, acquisitionSource, intendedStartPeriod, wantsFreeConsultation, shownTurkishDepartments[], shownUniversities[], shownLanguageUniversities[], kvkkConsent: true, createdAt, pageUrl` plus `utmSource, utmMedium, utmCampaign, utmContent, utmTerm, gclid, fbclid` from the **iframe's own URL** (`readUtm` L1734), which is `?layout=panel`, so UTMs of the parent page are lost. [V; the UTM loss is my inference from the iframe src having only `layout=panel`]
- **KVKK:** the checkbox was removed; `kvkkConsent` is hard-coded `true` ("Onay kutucugu ... musteri talebiyle kaldirildi; onay formu gondermekle veriliyor sayiliyor", L3763-3764). This conflicts with the CG plan (explicit KVKK checkbox, separate commercial-message consent). Do not copy. [V]
- Returning visitors: `saveProfile` writes `ag_profile` (role, name, phone, email, city, lise, ingilizce, `unlocked`) to localStorage for 30 days and unlocks the list without a form. Personal data in localStorage in clear text; the AG KVKK page (`yayin/legal.py` L67) lists only `ag-lead-queue`, not `ag_profile` / `ag_lead_queue` [I; I only grepped the `ag-lead-queue` line]. [V for the code]
- Analytics: `track()` (L1723) pushes to `window.dataLayer` / `gtag` for ~20 events (`wizard_started`, `yks_data_submitted`, `nc_calculated`, `field_selected`, `result_generated`, `locked_card_clicked`, `lead_step1_completed`, `lead_completed`, `consultation_requested`, `university_asked`, `tr_department_clicked`, `external_redirect_clicked`, ...). The AG site has no `gtag`, GTM or `fbq` (grep count 0 in `index.html`, `ag-lead.js`, `ag-story.js`, `ag-config.js`), and the events fire inside an iframe whose `dataLayer` is separate from the parent's. So **none of these events is collected today**. [V grep; the iframe isolation is standard browser behavior]

**Reuse verdict for CG:** Germany-only and AG-branded, so it fits CG only as `/universite/almanya/nc-puani/` (plan phase 2). Three options:
- A. **Iframe as-is with rebrand** (change logo URL, `ctaUrl`, `whatsappUrl`, `leadWebhookUrl` to the CG endpoint, remove hard-coded consent, pass UTMs via postMessage or query): **adapt**, 6 to 10 h. Keeps the dc runtime and 400 KB payload.
- B. **Rebuild the engine as a React island** (extract `FIELDS`, `FIELD_NEAR`, `PROGRAMS`, `UNIS`, `sortUnis`, match code to typed modules + JSON): 40 to 60 h. Not recommended before launch.
- C. **Ship only the NC calculator** (Bavarian formula with user-entered Nmax / Nmin / Nd and the YKS estimate clearly labelled), 6 to 10 h, no data licence risk. Recommended for phase 2 start.

### 2.4 T4 Veli rehberi (AG)

Content page (726-word snapshot, 12 verbatim FAQ answers picked from AG's FAQ JSON `uni-faq.json`, 3 benefit cards, `<details>` accordion, `Article` JSON-LD) plus form `lm3` with an optional `child` select (Lise öğrencisi, YKS'ye girdi, Üniversite öğrencisi, Mezun). Not an interactive tool. For CG it maps to `/yaz-okulu/veli-rehberi/` as content, and to the "siz" (parent) path already in mock C. **Reuse:** template and the "parent form variant" only. [V]

### 2.5 T5 Program bulucu / finder (AG)

`FINDER_Q` (index.html L2400): 5 single-choice questions (goal, country, education, language level, start period). `recommend(a)` (L2676) maps goal to a program slug and country to `almanya|italya`, adds a rule "no German yet + Lisans + Almanya -> şartlı kabul", returns 2 cards (program, country). Opens as a modal; lead form key `finder` merges the answers `fAns` into `fields`. Pure client logic, about 25 lines. **Reuse:** adapt as the homepage "yolunu seç" lane chooser (CG mock C `#yolunu-sec`). The answers should be written into the lead (AG does that, good). [V]

### 2.6 T6 to T9, shorter

- **Ausbildung test:** 4 questions, score sum of points (age 20/15/5, language 40/30/15/5/0, education 30/25/0, experience 10/0), thresholds 80 / 50, zero when education is 0. Dead (removed by client 2026-10-15). Do not port. [V]
- **plan7:** 3-step lead panel (Program, Ülke, İletişim), chips for program (`Üniversite, Yüksek lisans, Dil okulu, Denklik, Kariyer, Kararsızım`) and country (`Almanya, İtalya, İsviçre, Avusturya, İspanya`), "Ben öğrenciyim / Ben veliyim" switch, a `data-place` attribute written to `fields.placement`, country page pre-selects the country and starts at step 3. It opens from hero button, story end card, mobile bar, floating pill, parent strip, and a 30 s timed pop-up (`ag-story.js` `POP_MS = 30000`, once per session, postponed while typing or while another modal is open). [V]
- **Influencer pages:** generated at old WordPress URLs, noindex,follow, not in sitemap; name, copy, form; the lead gets `influencer_ref` (path slug, lower-cased, with `almanca-` prefix stripped and 3 Ahmet Aydeniz slugs normalized to `ahmetaydeniiz`), `influencer_name`, `page_slug`, `campaign_page`. One partner (Ahmet Aydeniz) is additionally POSTed to a Make hook for a Google Sheet. [V in `ag-influencer-form.js`]
- **Fuar form (`/form/`):** event-specific, noindex,nofollow; adds labels `school_type`, `english`, `german`. Out of scope. [V]

### 2.7 C1 Live CG UniMatchTool (for the CG uygunluk-kontrolu)

Read from the minified bundle `https://campusglobal.com.tr/_astro/UniMatchTool.BwbrVygQ.js` (36,835 characters) and `webhook.Dpil68PQ.js` (1,589 B) on 2026-11-03. [V]

- **Purpose:** tell a Turkish student which countries fit, from education level, YKS result, GPA, field, language and level, and yearly budget (USD bands: 5-10k, 10-20k, 20-40k, 40k+).
- **UX flow:** progressive disclosure, one question block at a time (HTML shows only "1. Eğitim durumunuz nedir?" with 7 options: Lise okuyorum, Lise mezunuyum YKS'ye girdim / girmedim, Ön lisans okuyorum / mezunuyum, Lisans okuyorum / mezunuyum). Next blocks depend on previous answers (YKS status, GPA band, field group like "Tıp, hemşirelik, psikoloji, veterinerlik", language, level, budget). Result appears with **no personal data asked**: ranked country cards with badge LİSANS / YÜKSEK LİSANS / both, text, and a `languageNote` per country (e.g. "A0/A1 Almanca ile Şartlı Kabul alarak ... başlayabilirsiniz"). Special results: `early` (high-school student, plan early) and `empty` (no standard route). Then an inline form ("Sonucu danışmanla değerlendir"; Ad Soyad, Şehir, WhatsApp/Telefon, E-posta, privacy checkbox) and a popup version that opens 10 s after the result (or 15 s after typing in the inline form). Form `source` is `"Üniversite Seçim Form"` or `"Üniversite Seçim Popup"`. After a popup submit it closes after 4 s.
- **Data:** hardcoded in the island: 18 countries (Almanya, Amerika, Avustralya, Fransa, Güney Kore, Hollanda, Kanada, Letonya, Litvanya, Macaristan, Polonya, Rusya, Ukrayna, Çekya, İngiltere, İrlanda, İspanya, İtalya), 38 entries with `min_budget` / `max_budget` and `desc` text (bachelor and master entries per country), a few `req_yks` flags, callouts for associate-degree holders (credit transfer, top-up degree). Country order function `Ke(lang)`.
- **Payload to Make (`He()`)**: `adSoyad, eposta, sehir, telefon, email, not` (multi-line summary of answers and result: "Eğitim: ...\nYKS: ...\nNot: ...\nAlan: ...\nDil: ...\nSeviye: ...\nBütçe: ...\nÜlkeler: ..."), `program: "Üniversite"`, `programId: "universite"`, `kaynak`, `page_url`, `influencer_ref`, `referrer` (`"<kaynak> - influencer: <ref>"` when ref exists), `tarih` (ISO), `utm_source/medium/campaign/term/content`. Posted by `g(e, hook)` as `fetch` JSON, `mode: "cors"`, errors **swallowed** (`catch{}`), no queue, no retry, no server confirmation. Two public Make hook URLs are in the bundle (`hook.eu2.make.com/gi9l...` default, `.../m3d9...` used by this tool; truncated here). [V]
- **Gaps against the CG plan:** no `lead_id` for dedupe, no consent text version or timestamp, privacy link goes to the home page (the plan's "Bugün [D]" paragraph notes this), email is required on this form (plan says e-mail is collected in the first call), no GA4 / Pixel events, success is shown regardless of delivery.
- **Reuse verdict:** **adapt**. Port the decision logic and data to typed modules (`src/data/uniMatch.ts`), keep "result before PII", replace the Make call with the shared lead lib, add `eligibility_start / eligibility_complete`. Because the source repo is not on disk, the port starts from a de-minified bundle, which adds time.

## 3. Lead form system (`ag-lead.js` and the form code in `index.html`)

### 3.1 Files and wiring

- `ag-config.js` (747 B): `window.AG_CONFIG = { leadWebhook:'', leadHeaders:{}, leadContentType:'application/json', debug:false }`. Dev builds leave `leadWebhook` empty. Production (`Avrupa-Goc-Danismanlik/deploy/ag-config.production.js`) sets `leadWebhook: '/api/lead'` (same origin, secret injected by nginx) and also forces the default hero background to video via localStorage. [V]
- `ag-lead.js` (6,775 B dev, 6,904 B in the 2026-10-19 package) exposes `window.agSendLead(formKey, fields, whatsappUrl)`, `window.AG_FORM_LABELS`, `window.AG_FIELD_LABELS`. Every form calls it right before opening WhatsApp. `build/lead.py` patches the generated `index.html` (anchors asserted), and `index.html` `form(key)` (L2636-2674) is the shared handler for keys `hero, hero1, hero5, lead, side, svc, contact, finder, lm1-lm6, partner, plan7`. [V]

### 3.2 Form fields and validation (shared handler, `index.html` L2642-2655)

| Field | Rule and message |
|---|---|
| `name` | required, trimmed length >= 2: "Lütfen adınızı ve soyadınızı yazın." |
| `phone` | required, digits count >= 10: "Lütfen geçerli bir telefon numarası girin." (no mask, no Turkish mobile prefix check) |
| `email` | optional on most forms; if present `^\S+@\S+\.\S+$`: "E-posta adresi geçerli görünmüyor." |
| `hero1` only | `age` 10-99, `city`, `school`, `field` required, e-mail required |
| `kvkk` | required checkbox: "Devam etmek için KVKK metnini onaylamanız gerekiyor." Link text "KVKK aydınlatma metnini okudum, kabul ediyorum" points to `#/gizlilik` (release: `/gizlilik-politikasi/`; separate `/kvkk-aydinlatma-metni/` exists in the 2026-10-19 package) |
| extras by form | `program, country, topic, countries[], services[], start, edu, lang, goal, message, who, placement, child, age, city, school, field, dreams, note` (labels in `AG_FIELD_LABELS`) |

Single error line at a time (first failure wins), not per field. Error element has `role="alert"`. Validation runs only on submit. [V] The CG mock C already does better (per-field errors, `aria-invalid`, `phoneOk` accepting `+90`/`0` prefix and requiring a leading 2-5, live clearing, focus on first error) and should be the validation model.

### 3.3 Webhook payload (exact shape, `ag-lead.js` L119-L140 and LEAD-WEBHOOK.md)

```json
{
  "lead_id": "<crypto.randomUUID() or l-<ts36>-<rand>>",
  "created_at": "<ISO>",
  "source": "avrupagoc.com",
  "site_version": "<html data-site-version attr>",
  "form": "plan7",
  "form_label": "Ücretsiz plan formu (V7)",
  "fields": { "program": "...", "country": "...", "name": "...", "phone": "...", "placement": "Ana sayfa · Programlar sonrası", "who": "Öğrenci" },
  "consent": { "kvkk_notice_accepted": true, "at": "<ISO>" },
  "page": { "url": "...", "route": "#/...", "title": "..." },
  "attribution": { "landing_page": "...", "referrer": "...", "first_seen": "<ISO>", "utm_source": "...", "gclid": "..." },
  "whatsapp_opened": true,
  "user_agent": "..."
}
```

Cleaning rules: `kvkk` is removed from `fields` and moved to `consent`; empty / null / empty arrays dropped; arrays joined with ", ". `source` is hard-coded `avrupagoc.com` (CG must change it, and add a `site`/`brand` field). The consent record has no text version and no exact label shown. [V]

### 3.4 UTM / ref capture

`captureAttribution()` (L47-65): once per tab session in `sessionStorage['ag-attribution']`: `landing_page` (full URL), `referrer`, `first_seen`, plus any of `utm_source, utm_medium, utm_campaign, utm_term, utm_content, gclid, gbraid, wbraid, fbclid, ttclid, msclkid`. It is **first-touch per session, not persisted across sessions** (a lead who returns later via a different channel gets the new channel; a lead generated in a new tab loses the old). It does **not** capture `ref` / `influencer` (AG handles that only on influencer landing pages via the path slug). CG already has `cg-ref-persist.js` (4,036 B: `?ref=`, `?influencer=`, `?utm_ref=` stored in session + localStorage under `cg_influencer_ref`, sanitized `^[a-zA-Z0-9À-ɏ._-]{1,80}$`, and it monkey-patches `window.fetch` to add `influencer_ref` into bodies sent to `hook.*make.com`). In Astro, replace the fetch monkey-patch with a first-party function that reads the stored ref and writes `attribution.influencer_ref`. [V]

### 3.5 Queue, delivery, retry

- Write to `localStorage['ag-lead-queue']` **before** sending (survives the jump to WhatsApp). `slice(-20)` cap; entries older than 7 days (`MAX_AGE`) or with `retry >= 5` are dropped on read. [V]
- `post()`: `fetch(url, {method:'POST', headers, body, keepalive:true, mode:'cors', credentials:'omit'})`; non-2xx throws and stays queued (retry++). In `text/plain` mode it uses `mode:'no-cors'` and counts a sent request as delivered (cannot read the response). [V]
- Retry only on the **next page load** (`window load`, 1.5 s delay, sequential, oldest first). If the visitor never returns the lead never reaches the CRM; LEAD-WEBHOOK.md says so openly and notes the KVKK implication (data stays in the visitor's browser up to 7 days; the privacy text must say so). `lead_id` is for server-side dedupe. [V]
- All storage access is wrapped (`store()` probes with a `getItem`), so private mode does not throw. This part is worth copying verbatim. [V]

### 3.6 Thank-you flow

No thank-you URL. After a successful validation the form (a) calls `agSendLead`, (b) `window.open('https://wa.me/903129119663?text=...','_blank')` (fallback `location.href` if popup blocked), (c) swaps the form for a "sent" card: green check, "WhatsApp mesajını göndererek başvurunu tamamla.", sub-text "WhatsApp'ta açılan mesajı gönderdiğinde danışmanımız sana dönüş yapacak.", a green "WhatsApp'ı aç" button with the same prefilled URL, and "Yeni talep oluştur". The text was changed from "Harika! Talebin alındı." by `wa-flow.json` (0 occurrences of the old text remain, 10 of the new in `site/index.html`). The WhatsApp message is `Avrupa Göç web sitesi başvurusu\nForm: <form_label>\n<Field label>: value...` built from `AG_FORM_LABELS` / `AG_FIELD_LABELS`. [V]

Consequences for CG: conversion measurement is impossible (no URL, no event), and a visitor who closes the WhatsApp tab is still counted as "sent" by the UI. CG plan section 8 already specifies the fix (`generate_lead` on server 2xx, `/tesekkurler/` noindex).

### 3.7 Sticky bar and floating buttons (AG V7)

- **Mobile bottom bar** (`site/index.html` L2040-2048 area, `isMobile` only): fixed bottom, `z-index:75`, white, `padding:10px 12px`: primary button "Ücretsiz Ön Görüşme" (`barAction` opens the plan panel with `planFrom:'bar'` -> `fields.placement = 'Plan penceresi · mobil alt çubuk'`) + "Ara" `tel:+903129119663`. It does **not** hide near forms; a 72 px spacer sits in the footer. WhatsApp round FAB `z-index:80`, `right:20px`, `bottom:84px` on mobile / `24px` on desktop, visible on the home page only after `scrollY > 80` (`fabOpacity`). [V]
- **Desktop floating pill** "Ücretsiz planını al" (`ag-story.js` `updatePill()` L319): shown only at width >= 968 px, after the hero has scrolled out, hidden while the plan panel or story viewer is open and while any `.v7-plan-sec .v7-card`, `.v7-cx-col .v7-card`, `.g-cta` or the footer is in view. [V]
- **Release hot-fix:** `Avrupa-Goc-Danismanlik/deploy/fix-remove-mobile-bottom-bar.sh` strips the mobile bar and 72 px spacer that were frozen into the desktop prerender (it was visible on first paint on desktop). Lesson for Astro: never bake viewport-specific chrome into HTML; render with CSS (`@media (min-width:1024px){.mbar{display:none}}`, as mock C does). [V for the script header comment; I did not run it]
- **CG mock C already specifies the better behavior** (`c-hikaye.html` L451-458, L1645-1660): `.mbar` Ara | WhatsApp | Ücretsiz danışmanlık, hidden (`translateY(115%)`) while a `[data-hide-cta]` form is >= 15% visible or while the hero CTA is in view; the header CTA fades (`is-quiet`) near forms; IntersectionObserver-based. Port that, not the AG one. [V]

### 3.8 WhatsApp lines

- AG uses **one** primary WhatsApp number `+90 312 911 96 63` (`wa.me/903129119663`, 16 occurrences in `site/index.html`, same number as `tel:`), plus Germany phone `+49 1573 5610475` (tel only), plus two extra WhatsApp contacts: `wa.me/905491194764` (a team member card in the contact page) and `wa.me/908503035486` (Adana office, "Görüşme desteği", 4 occurrences). No topic-based lines, no business-hours handling, no page code in the message. [V]
- CG mock C already defines the chooser sheet (`#wa-sheet`: "Dil okulu ve yaz okulu", "Üniversite ve yüksek lisans", "Veli olarak bilgi almak istiyorum", numbers marked `[veri: WhatsApp hattı]`), and the plan wants lines WA-dil, WA-uni, WA-sınav, WA-genel plus a page code like `[DO-MALTA]` in the prefilled message. Live CG has one link `wa.me/902129092034?text=Merhaba%2C%20bilgi%20alabilir%20miyim%3F`. Open client question (plan section 10): one number per service or a single number. [V]

### 3.9 CRM side

- Production AG: `deploy/avrupagoc.com.nginx` `location = /api/lead` (POST only) includes the secret snippet, `proxy_pass http://127.0.0.1:3010/api/webhooks/leads`, `Host: portal.campusglobal.com.tr`. Also `/araclar/` and `/form/` get `X-Robots-Tag: noindex`. [V]
- The only written CRM contract: `Apply2Campus/lib/campus-crm-referral.ts` posts `Authorization: Bearer <CAMPUS_CRM_WEBHOOK_SECRET>`, header `x-make-scenario`, body `{ firstName, lastName, fullName, phone (+90 normalized), email, source:"REFERRAL", formKind:"WEB_FORM", formSite:"Apply2Campus", referrer, scenario, message, pageUrl }`, response `{ ok, leadId, duplicate }`, 200 + `duplicate:true` for repeats. AG's `ag-lead.js` body is a different shape. **Whether the CRM maps AG's shape or whether AG production silently relies on a transform is [U].** `ag-influencer-form.js` comments "CRM User.influencerSlug ile eşleşecek ref", so the CRM does have an influencer slug concept. [V for comments, U for mapping]
- Action before building: get the CRM owner to confirm the accepted body for site leads (field names, `formSite` allowed values, dedupe key, rate limit, whether CG needs a new `formSite: "CampusGlobal"`), and run one test POST with the secret server-side.

## 4. SEO handling summary of the AG pattern (what to copy)

1. Each tool has an **indexable page with its own URL, H1, title (<= 60), description (<= 155), canonical, 200 to 700 words of real text** (what it calculates, how, sources, disclaimer). Snapshot word counts: budget 261, checklist 322, NC wrapper 237, parent guide 726. [V]
2. JSON-LD: `WebPage` + `BreadcrumbList` + `WebApplication` (`@id` `<url>#app`, `applicationCategory: EducationalApplication`, `operatingSystem: Any`, `isAccessibleForFree: true`, `inLanguage: tr-TR`, `provider -> #organization`). Generated by `17-seo/teknik/jsonld.mjs` L154. The checklist has no `WebApplication` (arguably correct: it is not an application). [V]
3. The heavy app is **separate and noindex**: `/araclar/*` with `X-Robots-Tag: noindex` header, not blocked in robots.txt. CG can skip the iframe for small tools (React island on the indexable page) and keep this pattern only for the optional NC robot.
4. Honest-numbers copy: dated sources ("erişim 18.10.2026"), "yaklaşık / tahmindir" wording, formula shown. AG's route-meta description for the NC page still says "Bavyera formülüyle yaklaşık NC değerinizi hemen hesaplayın" in `route-meta.json` (dev) while the robot uses a linear placeholder; do not reproduce that claim in CG. [V]
5. Tools are linked from the header "Araçlar" menu, a homepage tools section (5 cards with CSS-only animations, `tl-grid`, "Ücretsiz · N dk" badge), rehberler (`GUIDE_TOOLS` map at `index.html` L2533 links each guide to a related tool), and the footer. CG plan section 5 wants the same (calculator linked from all language school pages, eligibility linked from all university/YL pages). [V]
6. AG's own SEO plan (`17-seo/plan/00-seo-ana-plan.md` L154-159) wants tools that differentiate (ISEE/DSU estimate, Germany vs Italy budget, application calendar, short eligibility check tied to yes/no pages) because "NC hesaplayıcı herkeste var". For CG the equivalent differentiator is already in the plan: a week x city x accommodation price calculator that no TR competitor has. [V]

## 5. Technology constraints for the port

- CG repo: Astro `^7.4.4`, `@astrojs/react ^7.1.2`, Tailwind v4, shadcn/radix, lucide-react, `site: https://campusglobal.com.tr`, no adapter (static output). `src/` has only `components/ui/button.tsx`, `layouts/BaseLayout.astro`, `pages/{index,brand}.astro`. [V `astro.config.mjs`, `package.json`, `ls src`]
- Static output has **no server endpoint**. A same-origin `/api/lead` therefore needs either an SSR adapter (Cloudflare adapter) or a separate Worker / Pages Function. The preview already runs on a Cloudflare Worker (`preview/wrangler.jsonc`, `campusglobal.kadiray.com`), but production hosting is undecided (plan section 10: "Yeni hosting (gerçek 301 desteği şart)"). Design the lead client with a configurable endpoint; keep the server part tiny and host-agnostic. [V + I]
- Do not hardcode secrets in the client (`ag-config.js` itself warns). Make.com hooks currently sit in public JS on the live CG site; the new proxy should replace them. [V]
- Consent gating: plan section 8 says analytics and Pixel run only after cookie consent; `track()` in the robot pushes unconditionally, so a CG version needs a consent check. [V]
- Fonts / icons: AG tools use Google Fonts Poppins / Manrope and Material Symbols (a 2.3 MB full font is requested by the app-shell, release uses a subset). CG uses Figtree and lucide; no AG asset carries over. [V]

## 6. Gaps and defects found in the AG tools (do not inherit)

1. Calculator state not sent with the lead (budget `lm2`, and probably checklist `lm1`). [V budget / I checklist]
2. NC value is a straight-line placeholder; the native calculator uses invented YKS bounds 180 and 560 inside the Bavarian formula. [V]
3. NC robot: hard-coded `kvkkConsent: true`, no retry for failed leads, `ag_profile` in localStorage, UTMs lost in the iframe, events never collected. [V]
4. Dev copy of the robot has an empty webhook while the release copy has a Make hook: two different truths for the same file. The `Avrupa-Goc-Danismanlik` repo copy is the deployed one. [V]
5. First-touch attribution only per tab session; no `ref`. [V]
6. No analytics at all on the AG site. [V grep]
7. Hash-router bridge: `{{ mc.flag }}` template placeholders request non-existent URLs on load (admitted in `yayin/README.md`); mobile bar baked into prerender. [V]
8. Single error message, no per-field a11y state, phone check only digits >= 10. [V]
9. MyGermanUniversity data: terms of use not checked. [U]

## 7. Component specs for CG (equivalents to build)

### 7.1 Shared platform

| ID | Component | Notes |
|---|---|---|
| P1 | `src/lib/lead.ts` | Port of `ag-lead.js` logic: safe storage wrapper, `lead_id`, queue with 7 d / 5 tries kept as a fallback only, attribution (utm + gclid, gbraid, wbraid, fbclid, ttclid, msclkid + `influencer_ref` + landing page + referrer), payload builder with `site: "campusglobal.com.tr"`, `form`, `placement`, `page.path`, `template`, `calc` (JSON of the tool result), `consent {kvkk_text_version, accepted_at, marketing:false}`. Fire `generate_lead` only on server 2xx. Persist first-touch attribution in localStorage (30 d), not only sessionStorage. |
| P2 | `LeadForm.tsx` | Variants F-kısa (name, phone, program, country, KVKK, optional marketing consent unchecked), F-hesap / F-uygunluk (same + attached result), F-ofis (+ office + day). Per-field errors, `aria-invalid`, phone normalization to `+90` (reuse mock C `phoneOk`), honeypot, program and country prefilled from page props. |
| P3 | `/api/lead` | Proxy: validates, adds secret, forwards to the CRM `/api/webhooks/leads`, returns `{ok, leadId, duplicate}`. Optional Turnstile. Retry/backoff on 5xx. |
| P4 | `StickyBar.tsx` + `WaSheet.tsx` | Port from mock C; IntersectionObserver hiding rules; WA lines config in `src/data/whatsapp.ts` with page code in the prefilled text. |
| P5 | `/tesekkurler/` | noindex page, `generate_lead` after redirect (or fire on 2xx and then navigate), WhatsApp follow-up button, "bu arada" links. |
| P6 | `ToolShell.astro` | Page template: breadcrumb, H1, intro, island slot, "Nasıl hesaplıyoruz" text, sources, "Son güncelleme", FAQ (visible only, FAQPage JSON-LD), related links, JSON-LD builder (`WebApplication` only for real apps). |
| P7 | Events | `calculator_start/complete`, `eligibility_start/complete`, `form_start`, `form_error`, `generate_lead`, `whatsapp_click`, `phone_click` per plan section 8, behind consent. |

### 7.2 Tools

| ID | Tool | Source to copy | Build notes |
|---|---|---|---|
| X1 | Dil okulu fiyat hesaplama | AG T1 UX | Inputs: country, city, school or "any partner", weeks, course intensity, accommodation, extras, currency/kur date. Output: weekly price, total, band, note. Data in `src/data/language-prices.json` (matrix from client, with `validUntil`). Result visible before PII; F-hesap carries the selection and result JSON. Also embeddable in country and city pages with preset props. |
| X2 | Uygunluk kontrolü | CG C1 | Port questions, 18-country data, budget gating; add events and shared lead lib. Embeddable in `/universite/almanya/` etc. with the lane preselected. |
| X3 | NC hesaplayıcı (phase 2) | AG T3 option C | Official modified Bavarian formula with Nmax / Nmin / Nd inputs, plus a labelled YKS estimate; link to the YKS guide and anabin. |
| X4 | Tercih robotu (phase 2, optional) | AG T3 option A | `/araclar/nc/` noindex iframe app behind a CG-branded wrapper page `/universite/almanya/nc-puani/`; requires licence check on the snapshot data and a rebrand. |
| X5 | Checklist component | AG T2 | Generic items prop; localStorage progress; lead form with `checklist_progress`. |
| X6 | Lane chooser | AG T5 + mock C `#yolunu-sec` | Home only. |

## 8. Reuse verdicts (per tool)

| Tool | Verdict | Why |
|---|---|---|
| AG lead pipeline (`ag-lead.js`) | **Adapt** (port to TS, change delivery model) | Good queue / attribution / safe-storage code, but WhatsApp-first completion and next-load retry do not meet CG's measurement goals |
| AG T1 budget calculator | **Rebuild** using its UX | Logic is 15 lines of Germany constants; CG needs a different model (weeks x city x accommodation) |
| AG T2 checklist | **Adapt** | Item model and progress math reusable; content must be CG's |
| AG T3 NC robot | **Adapt (iframe) or skip at launch** | Germany-only, AG-branded, placeholder NC table, consent and data-licence issues |
| AG NC calculator (native) | **Do not reuse** | Invented bounds; build the proper formula instead |
| AG T4 veli rehberi | **Template only** | It is a content page |
| AG T5 finder | **Adapt** as lane chooser | 25 lines, answers go into the lead |
| AG Ausbildung test | **Drop** | Removed by AG itself |
| AG influencer form | **Idea only** | CG has `cg-ref-persist.js` |
| CG UniMatchTool | **Adapt** (port and harden) | Already CG's content and flow |

## 9. Effort estimates (hours, one developer who knows Astro and React; excludes copywriting, legal text, client data collection, design review)

| Item | Hours | Assumptions |
|---|---|---|
| P1 lead lib | 8-12 | Includes tests of queue and attribution |
| P2 LeadForm variants | 12-16 | Four variants, one component |
| P3 `/api/lead` proxy | 6-10 | +4 if the CRM needs a payload transform; host undecided |
| P4 StickyBar + WaSheet | 6-8 | Design already in mock C |
| P5 thank-you + P7 events + consent gating | 8-12 | GA4 and Pixel ids not yet provided |
| P6 ToolShell + JSON-LD + hub | 8-11 | Hub `/araclar/` included |
| X1 fiyat hesaplama | 22-32 | Blocked on the client price matrix |
| X2 uygunluk kontrolü | 18-26 | De-minify live bundle, retype data, harden |
| **Launch total** | **88-127** | P1-P7 + X1 + X2 |
| X3 NC calculator | 6-10 | Phase 2 |
| X4 robot as iframe (rebrand) | 6-10 | Phase 2; +8 for the data licence check and consent rework |
| X4 robot rebuilt as React | 40-60 | Not recommended |
| X5 checklist component | 8-12 | + content per spoke |
| X6 lane chooser | 8-12 | Home |
| Veli rehberi template | 4-6 | Content separate |

These are my estimates, not measured. [I]

## 10. Recommended CG tools list for launch

**Launch (Faz 1)**
1. Shared lead platform: F-kısa on home, hubs, country and city pages, `/ucretsiz-danismanlik/`, `/iletisim/`, offices; F-hesap and F-uygunluk with the result attached; mobile sticky bar (Ara | WhatsApp | Ücretsiz danışmanlık); WhatsApp line sheet (WA-dil, WA-uni, WA-sınav, WA-genel); `/tesekkurler/`; `cg-ref-persist` behaviour inside the lead lib.
2. `/araclar/dil-okulu-fiyat-hesaplama/` (X1) plus embedded variants on `/dil-okullari/{ulke}/` and `/dil-okullari/{ulke}/fiyatlar/`. This is the plan's differentiator. If the price matrix is late, launch with the calculator on the countries that have confirmed data and an HTML price table with "son güncelleme" on the rest.
3. `/araclar/uygunluk-kontrolu/` (X2), replacing `/universite/hangi-universite/` (301 already planned in site-ia-seo-plan.md line 249).
4. `/araclar/` hub (indexable, `CollectionPage`).

**Phase 2 (launch + 1 to 3 months)**
5. `/universite/almanya/nc-puani/` NC calculator (X3).
6. Checklist component on Germany, Netherlands, UK spokes (X5).
7. Lane chooser polish (X6) if not already part of the home build.
8. YKS tercih robotu as noindex app (X4) only if the client wants it and the data licence is cleared.

**Do not carry over:** Ausbildung test, AG hash-router/dc runtime, the AG native NC calculator, hard-coded consent, WhatsApp-only completion, iframe for small tools.

## 11. Open questions (blocking or affecting scope)

1. CRM contract for site leads (accepted body, `formSite` value for CG, dedupe, secret location). [U, blocking P3]
2. Production hosting for CG and therefore where `/api/lead` lives. [U]
3. Price matrix and kur policy for the calculator (plan section 10). [U, blocking X1 data]
4. Is the Make.com flow staying (plan says leads go to Make today, endpoint untested)? If yes, the proxy can fan out to both during migration. [U]
5. WhatsApp: numbers per line and out-of-hours reply. [U]
6. Legal: KVKK clarification text, separate commercial-message consent (İYS), retention note for `localStorage` queue. [U]
7. Rights to reuse the MyGermanUniversity snapshot and AG's Tercih Rehberi content on a CG page. [U]
8. Does the user want the Germany robot on CG at all, given CG covers 18 countries? [U]

## 12. What I did not verify

- I did not run any AG or CG page in a browser; behavior is read from source and from curl of the live CG site.
- I did not execute `fix-remove-mobile-bottom-bar.sh` or any deploy script.
- I did not call any webhook or the CRM.
- The live CG UniMatchTool logic was read from a minified bundle; the 38 entries' text and thresholds were counted but not individually reviewed.
- I did not check whether `ag_profile` / `ag_lead_queue` are listed in AG's cookie policy page (only `yayin/legal.py` line 67 for `ag-lead-queue`).
- I did not confirm whether the checklist topic (`clTopic`) reaches the CRM payload.
- Word counts are from the release snapshot (`#ag-prerender` text), not from a rendered page.

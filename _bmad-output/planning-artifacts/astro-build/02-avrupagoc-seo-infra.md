# 02. Avrupa Göç SEO practice and infrastructure, mapped for the CG Astro port

Date: 2026-11-03. Mode: read-only research. Nothing in any source project was modified. Temporary experiments ran only in the session scratchpad.

Labels: **[V]** verified today by running a command or reading the file/line. **[D]** documented by AG's own docs, not re-run by me. **[I]** my inference. **[?]** not verified.

Source roots (abbreviated below):
- `SEO/` = `~/Desktop/Projects/avrupa/17-seo/`
- `YAYIN/` = `~/Desktop/Projects/avrupa/16-site-tasarim/yayin/`
- `AGR/` = `~/Desktop/Projects/Avrupa-Goc-Danismanlik/` (git repo, 12 commits, last 2026-10-31)

---

## 0. Read this first (the five findings that change the port plan)

1. **AG's real SEO infrastructure is NOT Astro.** The release candidate for avrupagoc.com is a static-HTML package produced by `YAYIN/release.sh` (prerender of a hash-routed React "dc" app via headless Chrome, 158 pages in `YAYIN/dist`) [V: `find`/parse of dist]. The Astro repo `AGR/` is a **skeleton** (one placeholder template, no real layout, no content) whose only substantive part is `docs/ASTRO-YENIDEN-YAZIM.md`, a plan dated 2026-10-27. The SEO knowledge is in `SEO/teknik/*.mjs|py` and the markdown rule files. Port the **rules and tools**, not the Astro code.
2. **The Astro SEO component is too thin to copy as-is and contradicts AG's own rules** (details in section 3): it emits `SearchAction` (AG's `jsonld.mjs` says obsolete since Nov 2024), puts Organization+WebSite on every page, has no BreadcrumbList/FAQ/LocalBusiness, no `max-image-preview`-style per-type logic, `hreflang` self-referencing tr + x-default on every page, and `site.ts` contains a **CG e-mail** (`info@campusglobal.com.tr`, `AGR/src/config/site.ts:11`) inside the AG config. I built it in the scratchpad: 101 placeholder pages, including the lorem-ipsum `/portfolio/*`, `/urun/deneme-paket/`, `/wpwbot-mobile-app/` and `/tesekkurler/` **all in the sitemap and indexable** [V].
3. **The most reusable assets are the pure-Node/Python tools** that need only a URL list or a route table: `canli-denetim.py` (crawler), `indexnow.mjs`, `jsonld.mjs` (after parametrizing), `sitemap-robots.mjs` (after parametrizing), `redirects.py` pattern, `nobetci.py`. I ran `canli-denetim.py` against 3 live CG URLs today and it worked unchanged [V] (results in section 2).
4. **AG's JSON-LD puts the full Organization node only on the home page** (1 of 158 dist pages [V]); other pages reference it by `{"@id": ".../#organization"}` only. Google's handling of cross-page `@id` references is not something AG verified. Inference [I]: for CG, include a compact Organization node in every page graph, the way the Astro skeleton does.
5. **FAQPage is planned but never emitted.** `route-meta.json` lists FAQPage on 32 routes, but `prerender.mjs` calls `buildGraph(route, {post})` without `ctx.faq`, so `dist` contains **0** FAQPage nodes [V: type counter over all dist pages]. (This is consistent with AG's own finding that FAQ rich results were removed June 2026, [D] `SEO/arastirma/03-teknik-seo.md:408`, but the doc/route-meta and the output disagree.)

---

## 1. The rules and checklist AG enforces

### 1.1 Per-page head (the "meta set")

Source of truth for the shape: `SEO/teknik/prerender.mjs:51-77` (function `head()`), output verified on `YAYIN/dist/index.html` [V].

```
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{<=60 chars}</title>
<meta name="description" content="{<=155 chars}">
<link rel="canonical" href="https://avrupagoc.com{path}">        # absolute, self, trailing slash, no params
<meta name="robots" content="index,follow,max-image-preview:large">   # or "noindex,follow" when route.indexable=false
[<link rel="alternate" hreflang=... >]                                # only when route.alternates exists (none today)
<meta property="og:type" content="website|article">                   # article only for blog posts
<meta property="og:locale" content="tr_TR">
<meta property="og:site_name" content="Avrupa Göç">
<meta property="og:title|og:description|og:url|og:image">             # og:image = site-wide /assets/img/og-cover.jpg
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" ... 32.png> <link rel="apple-touch-icon" ... 180.png>
<script type="application/ld+json">{one @graph}</script>
```

Notes:
- Title format: `{Topic}: {qualifier} | Avrupa Göç` (e.g. `Almanya'da Üniversite ve Dil Okulu | Avrupa Göç`). Home title is 57 chars.
- AG's only robots meta values are `index,follow,max-image-preview:large` and `noindex,follow` (prerender.mjs:56). The Astro skeleton uses a different string, `follow, index, max-snippet:-1, max-video-preview:-1, max-image-preview:large` (copied from WordPress RankMath), and `noindex, nofollow` (`AGR/src/components/seo/BaseHead.astro:40-47`). Two inconsistent conventions inside AG.
- No `twitter:title/description/image` in the prerender head (Astro skeleton does emit them). OG image is one global file, not per page [V].
- `hreflang`: **none** on any of the 158 dist pages [V]. Decision [D] `SEO/arastirma/03-teknik-seo.md` section 5.3: no hreflang until a full translation exists; EN/DE switcher is only a notice banner; Turkish pages for Germany-based Turks are separate-intent pages, not `tr-DE` clones.
- `<html lang="tr">` always.

### 1.2 Validation limits enforced by `meta-dogrula.mjs` (`SEO/teknik/meta-dogrula.mjs:16-34`)

Hard errors (exit 1) for each indexable route:
- title > 60 chars; description > 155 chars
- duplicate title; duplicate description; duplicate path
- last breadcrumb item must equal the page path
- path must match `^/([a-z0-9-]+/)*$` (lowercase ASCII, trailing slash) for **every** route
- any em dash (U+2014) anywhere in the route record
- (coverage) a build route that is missing from `route-meta.json`
Warnings: title < 25, description < 70, breadcrumb parent without a route.
Current actual maxima [V]: 148 indexable routes, max title 60, max description 154.

### 1.3 H1 / content rules
- **Exactly one H1 per page.** Enforced at build time by `prerender.mjs` (reports `h1 != 1`; last release log: "pages with h1 != 1: 0") and again by the crawler [V: 0 of 158 dist pages violate it].
- A route that silently renders the home page (hidden/removed screen) must **not** be written under another URL; it is skipped and reported (`prerender.mjs:140-149`). Origin of this rule: tool run on 2026-10-15 caught hidden routes rendering home = duplicate/soft-404 [D, `03-teknik-seo.md:593`].
- Content file rules (`SEO/icerik/YAZIM-KILAVUZU.md`, translated):
  1. Answer first: first paragraph answers the question directly (`kisa_cevap`, 2-3 sentences).
  2. Every number (fee, amount, date, rule) must come from an official/primary source and be listed in `kaynak:` lines (`Name | URL | access date`); only pages actually opened. Unfindable numbers are not written. Volatile facts carry "(as of Oct 2026; confirm on the official page before applying)".
  3. Only verified firm data ranges may be used (dorm 250-350 EUR/mo etc.).
  4. Forbidden: "100% guarantee"/guaranteed admission or visa; services the firm does not offer (Ausbildung, job placement); presenting "conditional admission" as a separate program; invented student stories/statistics/reviews; the em dash.
  5. Tone: plain Turkish, "sen" to students, "siz" for parents; brand mentioned max 2 times per page.
  6. Length 1,100-1,800 words; FAQ 4-6 questions taken from target keywords.
  7. Internal links: at least 3 per body, only to URLs in the URL register CSV.
  8. Front matter fields: `seo_baslik` (<=60), `aciklama` (<=155), `kisa_cevap`, `ulke`, `anahtar_kelimeler`, `ilgili_arac`, `ilgili` (2-4 sibling URLs), `kontrol_eden` (expert reviewer, left EMPTY for the firm to fill), `guncelleme`, `okuma_dk`, repeated `kaynak`.
- E-E-A-T byline plan [D] `plan/00-seo-ana-plan.md:152`: "Prepared by: Avrupa Göç content team (AI-assisted draft) - Reviewed by: Name, title, date". The person who did not write the draft is never shown as author. Status: **all 13 first guides had `kontrol_eden` empty** (`07-...md:45`); blog posts have no named author.
- One head term -> one URL. The URL register `SEO/plan/02-sayfa-haritasi-ve-url-kaydi.csv` (107 rows; columns `faz,hafta,url,durum,bas_terim,sayfa_tipi,kume,niyet,ana_kelimeler,kelime_sayisi,yuksek_bant,max_skor,not_`) is "the single source"; "if the same head term is written to two pages, file generation stops" [D `00-seo-ana-plan.md:43,246`]. Winning URL is never moved (the Bremen post, Google #3, is strengthened in place).

### 1.4 URL rules ([D] `03-teknik-seo.md:340-366`)
Readable Turkish words transliterated to ASCII, hyphens, lowercase, **trailing slash**, no year in URL (yearly content updates in place, e.g. "bloke hesap 2026" lives at `/almanya/bloke-hesap/`), no params, no fragments. Keep working live URLs; hierarchy is expressed by breadcrumb not by URL. Pagination: own URL and own canonical per page (`/blog/sayfa/2/`), no rel=next/prev. Faceted finder: only curated clean paths are indexable; the rest uses `?param` and is blocked in robots (`Disallow: /universiteler/*?`).

### 1.5 JSON-LD types and exact shapes

Generator: `SEO/teknik/jsonld.mjs` (194 lines). One `@graph` per page. `clean()` (line ~38) strips `null` and empty arrays, so TODO fields are emitted as `null` and vanish. Validator `check()` (`jsonld.mjs:164-173`) flags: LocalBusiness without name+address, malformed Breadcrumb items, Article without headline, any `aggregateRating`/`review`, any `WebSite.potentialAction`. Ran `node jsonld.mjs --all <scratch>`: wrote 148 graphs, 0 PROBLEM lines [V].

`@id` scheme (all absolute, origin `https://avrupagoc.com`):

| Node | `@id` | Where emitted |
|---|---|---|
| Organization | `{origin}/#organization` | full node on home only; referenced by `{"@id"}` elsewhere |
| WebSite | `{origin}/#website` | full node on home only; `isPartOf` reference elsewhere |
| WebPage / AboutPage / ContactPage / CollectionPage | `{url}#webpage` | every page |
| BreadcrumbList | `{url}#breadcrumb` | every page with >= 2 breadcrumb items |
| Service | `{url}#service` | country/program/service pages (11 in dist) |
| BlogPosting / Article | `{url}#article` | posts (BlogPosting, 77) / guides (Article, 34) |
| WebApplication | `{url}#app` | tools (2 in dist) |
| FAQPage | `{url}#faq` | code exists, **never fed data** (0 in dist) |
| LocalBusiness | `{origin}{officePath}#office` | office pages only (4 in dist; Istanbul pending) |
| VideoObject | `{origin}/#video-{id}` | home only (5 story reels) |

Exact shapes (from `jsonld.mjs`):

```jsonc
// Organization (jsonld.mjs:40-56) - home only
{ "@type":"Organization", "@id":"https://avrupagoc.com/#organization",
  "name":"Avrupa Göç", "alternateName":"Avrupa Göç Danışmanlık",
  "url":"https://avrupagoc.com/",
  "logo":{"@type":"ImageObject","url":".../assets/img/logo.png","width":512,"height":512},
  "email":"info@avrupagoc.com", "telephone":"+90 850 303 54 86",
  "sameAs":[instagram, youtube, linkedin, facebook],
  "knowsAbout":[...], "areaServed":[{"@type":"Country","name":"Türkiye"},{"@type":"Country","name":"Almanya"}],
  "department":[{"@id":".../ofislerimiz/ankara/#office"}, ...] }   // legalName: null (TODO from firm)

// WebSite (line 75) - NO SearchAction
{ "@type":"WebSite","@id":".../#website","url":".../","name":"Avrupa Göç","alternateName":"Avrupa Göç Danışmanlık",
  "inLanguage":"tr-TR","publisher":{"@id":".../#organization"} }

// WebPage (line ~105-118)
{ "@type":"WebPage|AboutPage|ContactPage|CollectionPage","@id":"{url}#webpage","url":"{url}","name":"{title}",
  "description":"{desc}","inLanguage":"tr-TR","isPartOf":{"@id":".../#website"},
  "breadcrumb":{"@id":"{url}#breadcrumb"}, "about":{"@id":".../#organization"} /* home only */ }

// BreadcrumbList (line 79-89): plain strings, item = absolute URL string
{ "@type":"BreadcrumbList","@id":"{url}#breadcrumb",
  "itemListElement":[{"@type":"ListItem","position":1,"name":"Ana Sayfa","item":"https://avrupagoc.com/"}, ...] }

// LocalBusiness per office (line 58-73) - own page, own node
{ "@type":"LocalBusiness","@id":".../ofislerimiz/bremen/#office","name":"Avrupa Göç Bremen Ofisi","url":"...",
  "image":".../assets/img/og-cover.jpg" /* TODO real photo */, "telephone":..., "email":"info@avrupagoc.com",
  "address":{"@type":"PostalAddress","streetAddress","addressLocality","addressRegion","postalCode","addressCountry"},
  "geo":{"@type":"GeoCoordinates","latitude","longitude"} /* null today: all geo TODO */,
  "openingHoursSpecification":[{Mon-Fri 09:00-18:00},{Sat 09:00-13:00}],
  "parentOrganization":{"@id":".../#organization"} }

// BlogPosting / Article (line ~128-145)
{ "@type":"BlogPosting|Article","@id":"{url}#article","headline":"{h1 or title minus ' | Avrupa Göç'}",
  "description":"{desc}","image":["{post image or og-cover}"],"datePublished":..,"dateModified":..,
  "author": {"@type":"Person","name","url","jobTitle"} | {"@id":".../#organization"} /* current fallback */,
  "publisher":{"@id":".../#organization"},"mainEntityOfPage":{"@id":"{url}#webpage"},"inLanguage":"tr-TR","articleSection":.. }

// Service (line ~120-128)
{ "@type":"Service","@id":"{url}#service","name":"{last breadcrumb}","serviceType":"Yurtdışı eğitim ve göç danışmanlığı",
  "description","url","provider":{"@id":"...#organization"},"areaServed":[TR, DE],"availableLanguage":["tr","de","en"] }

// WebApplication (line 147-149)
{ "@type":"WebApplication","@id":"{url}#app","name":"{last breadcrumb}","url","applicationCategory":"EducationalApplication",
  "operatingSystem":"Any","isAccessibleForFree":true,"inLanguage":"tr-TR","provider":{"@id":"...#organization"} }

// FAQPage (line 150-152) - only when ctx.faq given
{ "@type":"FAQPage","@id":"{url}#faq","mainEntity":[{"@type":"Question","name":q,"acceptedAnswer":{"@type":"Answer","text":a}}] }
```

Rules written in the header comment of `jsonld.mjs:7-11` ([D], "Google Search Central checked 2026-10-15"):
- Organization on home; offices as separate LocalBusiness nodes on their own pages.
- **No `SearchAction`** (sitelinks search box retired Nov 2024).
- **No AggregateRating/Review** on own Organization/LocalBusiness (self-serving reviews ineligible).
- FAQPage only if the Q&A is visible on the page; no rich result expected.
- TODO values confirmed by the firm before launch, emitted as null.
- Not used: `EducationalOrganization` (consultancy is not a school), `ProfessionalService` (deprecated on schema.org), `Course`.
- Sample outputs: `SEO/teknik/jsonld-ornekler/*.json` (10 files).

Known bugs/gaps in the AG shapes [V unless noted]:
- Blog `author` falls back to the Organization (no Person yet).
- `dateModified` falls back to `datePublished`; dist posts get dates from `site-data.js` only.
- Organization `logo` is `/assets/img/logo.png` 512x512; the 2026-10-15 research notes the TODO "export a >=112px square PNG" [D].
- The Astro skeleton variant uses a different Breadcrumb item shape: `item: {"@id","name"}` (`AGR/src/lib/seo.ts:104-116`) instead of Google's `name` + `item` URL. Use the `jsonld.mjs` shape.

### 1.6 Indexability rules
- `noindex` only on deliberate pages: `/app-shell.html` (X-Robots-Tag header), `/araclar/*` (embedded NC robot), `/form/*`, influencer landing pages (noindex,follow, outside sitemap), thank-you page, hidden/withdrawn routes. 21 of 158 dist pages carry meta noindex [V].
- **noindex pages are NOT disallowed in robots.txt** (crawler must fetch to see the tag) [D `sitemap-robots.mjs:6`].
- Withdrawn pages with no replacement -> 410, never "redirect everything to home" (Google treats mass-redirect to home as soft 404) [D `03-teknik-seo.md:475`].

---

## 2. Script-by-script inventory

Legend for CG reuse: **R** = reusable now, **A** = reusable after parametrizing (origin/brand/routes), **L** = AG-specific, take the idea only.

| # | Tool (path) | What it does | Inputs -> outputs | CG verdict |
|---|---|---|---|---|
| 1 | `SEO/teknik/route-meta.json` (4,712 lines) | Single source of truth per route: `id, hash, path, type, status(build/planned/hidden), title, description, breadcrumb[[name,path]], schema[], priority, changefreq, indexable, officeId?, mergedInto?, note(s)`. 155 routes (139 build). `site` block: `origin, brand, legalName, defaultLocale, ogImage, trailingSlash`. | hand-written -> consumed by every other tool | **A**: keep the schema, regenerate for CG. In Astro this becomes content-collection frontmatter or a `routes.ts`. `hash` field is AG-bridge-only, drop it. `priority`/`changefreq` are stored but never emitted (Google ignores them). |
| 2 | `meta-dogrula.mjs` (74 lines) | Lints route-meta (section 1.2) + checks coverage against the build's hash routes. | route-meta + `16-site-tasarim/site/index.html` + `site-data.js` -> console, exit 1 on errors | **A**: lint half is portable (about 25 lines). Coverage half is tied to the dc app. **Today it fails with 8 errors** ("build route not covered: #/blog/...") because the build moved on [V]: a living example of why coverage must be derived from the real build, not a stale table. |
| 3 | `prerender.mjs` (199 lines) | Headless Chrome over CDP renders each hash route, writes `<path>/index.html` with real head + JSON-LD, rewrites hash links, subsets the icon font, adds `ag-boot.js`. | route-meta + running dev server -> `dist/` + `_rapor.json` (`id,path,titleLen,descLen,h1,h1Text,words,unresolvedHashLinks,kb`) | **L**. Bridge for a SPA; Astro makes it unnecessary. Keep two ideas: the `_rapor.json` per-page report and the "skip pages that fall back to home" guard. |
| 4 | `ag-boot.js` (169 lines) | Boots the SPA over the snapshot (hash set temporarily, clicks -> full page loads, removes snapshot). Mode `interaction` or `idle`. | -> | **L**. AG's own plan retires it (`ASTRO-YENIDEN-YAZIM.md` section 1.3.2, phase 7). Do not port. |
| 5 | `jsonld.mjs` (194 lines) | See section 1.5. Exports `organization, office, website, buildGraph, check`; CLI `node jsonld.mjs <routeId>` or `--all <dir>`. | route-meta (+ `ctx.post`, `ctx.faq`) -> `@graph` JSON | **A, high value**. Hard-coded: `OFFICES` (5), `HOURS`, `STORY_VIDEOS`, brand strings, countries. Parametrize into a TS module with the same `@id` scheme and `check()` rules. |
| 6 | `sitemap-robots.mjs` (94 lines) | Writes `sitemap.xml`, `robots.txt`, `_headers`, `llms.txt`. Sitemap includes only indexable, non-merged routes that **exist in the output dir**; `<lastmod>` only when a real date exists; no priority/changefreq. | route-meta (+ site-data.js dates) -> 4 files in `dist/` | **A**. Logic is 15 lines; in Astro replace with `@astrojs/sitemap` plus a `filter`/`serialize` honoring noindex and real `lastmod`. Keep robots text policy (section 5). |
| 7 | `canli-denetim.py` (228 lines, stdlib + curl) | JS-less bot crawl, 6 workers. Per URL: final status, redirect chain `[[status,location]]`, TTFB, title, meta description/robots, og:title/image, canonical, hreflang, all H1s, JSON-LD blocks/types/invalid count, word count, images without alt, script/stylesheet counts, link hosts, selected response headers. Input: text file (one URL/line) or JSON sitemap list. Output JSONL. | `urls.txt out.jsonl [--workers N]` | **R**. **I ran it on CG live today** [V]: `/` 200, title present, **no canonical**, 1 H1, JSON-LD `FAQPage` only; `/dil-okullari/malta/` 200, canonical `https://campusglobal.com.tr/dil-okullari/malta` (no trailing slash), 9 schema types; `/robots.txt` 404. Matches the baseline in CG's `site-ia-seo-plan.md` section 7. |
| 8 | `envanter-ve-301.py` (329 lines) | From the crawl JSONL builds `canli-url-envanteri.csv` and the draft 301 map `301-harita-taslak.csv` (`old_url,new_url,reason,confidence`), plus `redirects/_redirects` and `redirects/blog-htaccess.txt`. Rules: SAME-path dict, CAMPAIGN list, MAIN_MAP chain-shortening, 410 for demo/test. | `veri/canli-tarama-ham.jsonl` -> CSVs + redirect files | **A**: reuse the structure (CSV with confidence column) not the dictionaries. |
| 9 | `serve-test.py` (72 lines) | Static host emulator: `/x` -> 301 `/x/`, CSV redirects 301/410, fallback to the build dir for assets. | -> localhost | **L**, superseded by `YAYIN/serve.py` (see 12). |
| 10 | `boot-test.mjs` (89 lines) | CDP test per page x {412x915 mobile, 1366x768}: snapshot removed, same H1 before/after, URL clean, no hash links, missing icons, console errors, **CLS and LCP via PerformanceObserver** installed before page scripts (`Page.addScriptToEvaluateOnNewDocument`), plus a link-click navigation check. Prints `OK/FAIL` per page and `ALL OK`. | `--base URL [paths]` -> exit 1 on any FAIL | **A**: strip SPA-boot checks, keep the CLS/LCP/console-error harness; or replace with Lighthouse CI (CG plan already wants that). |
| 11 | `indexnow.mjs` (30 lines) | POST to `https://api.indexnow.org/indexnow` with `{host,key,keyLocation,urlList<=10000}`. Dry run unless `--send`. Key regex `^[a-zA-Z0-9-]{8,128}$`. | `--key K [--sitemap file] [--only-changed list.txt] [--send]` | **R** after replacing `HOST='avrupagoc.com'` (line 12). Needs `/<key>.txt` at site root containing the key. |
| 12 | `YAYIN/release.sh` (33 lines) | The one-command release: prod build -> prerender -> rsync static files (`--ignore-existing`, never overwriting prerendered HTML) -> sitemap/robots -> append `/araclar/*` noindex -> write IndexNow key file -> `influencer.py` -> `redirects.py`. `TEST=1` allows an empty CRM webhook but "must not go live". Spawns the build on a free port and verifies `data-site-version="v7"` is served before prerendering (guard against another server holding the port). | -> `dist/` | **L** as code; **keep the pattern**: one script, ordered steps, guard against stale server, test-vs-prod flag. |
| 13 | `YAYIN/redirects.py` (133 lines) | See section 4. | draft CSV + dist -> `redirects.json`, `dist/_redirects`, `blog-subdomain.htaccess`, `redirects-report.md` | **A, high value**: the "every target must exist in dist or the release fails" rule. |
| 14 | `YAYIN/serve.py` (44 lines) | Production-like server for `dist/`: files only from dist (no fallback, so a missing asset = 404), `/p` -> `/p/` 301, applies `dist/_redirects` (exact path match only, 3-field lines), 404 for the rest. | -> localhost:8790 | **R**: 44 lines, drop-in for pre-release smoke tests. Limitations: no `*` splats, no 410 [V by reading]. |
| 15 | `YAYIN/influencer.py` | Re-creates ~14 influencer/partner pages at their OLD URLs (noindex,follow, out of sitemap) with a lead form; `redirects.py` then skips any path that has a page. | -> pages in dist | **L** idea only: preserve attribution pages instead of redirecting. CG has `cg-ref-persist.js` per its own plan. |
| 16 | `YAYIN/legal.py` / `AGR/scripts/legal.py` (identical, 309 lines) | Builds privacy, KVKK, cookie pages from the lawyer's .docx with asserted edits (a revised docx fails loudly). | docx -> 3 pages | **L**. Note: meta descriptions and footer read "Avrupa Go Danışmanlık" (`legal.py:26,28,30,256`); I could not tell if that is a typo or the legal entity spelling [?]. |
| 17 | `SEO/nobetci/nobetci.py` (211 lines) + launchd | Weekly (Mon 09:30) watchdog: (1) opens every `kaynak:` URL of every guide and diffs numbers/dates vs last week, (2) once live: sitemap URLs must be 200 and every redirect 301, (3) calendar reminders 8 weeks ahead, (4) lists guides not updated for 180 days. Writes `raporlar/YYYY-MM-DD.md` + macOS notification. | guides + `redirects.json` -> report | **A, medium value**: the content-freshness idea fits CG (fees, IELTS, W&T dates). Weak point [V]: latest report (2026-11-02) lists 12 changed + 17 unreachable sources, mostly date-noise and 403/timeouts; skips the week if the Mac is off [D]. |
| 18 | `SEO/teknik/olcum/utm-yakala.js`, `crm-webhook-ornek.json` | UTM/gclid first+last touch capture (session storage until consent, 90 days after marketing consent), `generate_lead` dataLayer push, CRM payload contract. | -> | **A**; CG's plan already specifies `generate_lead` and `cg-ref-persist.js`. |
| 19 | `AGR/scripts/build-url-inventory.mjs`, `export-wordpress-seo.mjs`, `check-seo-coverage.mjs` | Build `seo/url-inventory.json` from WP sitemap XMLs; fetch title/description/canonical/og/robots/RankMath JSON-LD per URL into `seo/pages-metadata.json` (300 ms delay); report URLs with missing meta, exit 1. `npm run seo:inventory|seo:export|seo:check`. | WP sitemaps -> JSON | **A for migration**: generic "WP-to-Astro SEO export" pattern. Verified snapshot data: 99 pages exported (2 failed: the 500 pages), **36 titles > 60 and 5 descriptions > 155** [V from `pages-metadata.json`], so WP meta cannot be used verbatim (and the skeleton uses it verbatim). |

---

## 3. The Astro SEO component API in `Avrupa-Goc-Danismanlik` and its maturity

### 3.1 Files and API (all [V], line refs in `AGR/`)
- `astro.config.mjs` (19 lines): `site: 'https://avrupagoc.com'`, `trailingSlash: 'always'`, `@astrojs/sitemap` with `customPages` = every non-redirect inventory entry, `redirects` imported from `seo/redirects.mjs`. Astro `^5.7.0` (`package.json`). No adapter, no `build.format`.
- `src/types/seo.ts`: `PageSeo { path; title; description; type?: 'website'|'article'|'about'|'contact'; ogImage?; noindex?; publishedAt?; modifiedAt? }`, `UrlInventoryEntry { path; type; status: 'live'|'planned'|'redirect'; redirectTo? }`.
- `src/lib/seo.ts` (116 lines): `getInventoryEntries()`, `getAllPublicPaths()`, `getPageMetadata(path)` (reads `seo/pages-metadata.json`; maps `type==='post'` to `'article'`; `noindex` if robots contains it), `buildCanonical(path)`, `pathToSlug/slugToPath`, `resolveSeo(path, overrides)` (override > WordPress metadata > site default), schema builders `getOrganizationSchema/WebsiteSchema/WebPageSchema/BreadcrumbSchema`.
- `src/config/site.ts`: `siteConfig {name,url,locale:'tr_TR',language:'tr',defaultDescription,defaultOgImage (a wp-content URL),twitterHandle,phone,email}`.
- `src/components/seo/BaseHead.astro`: `Props { seo: PageSeo; schema?: object | object[] }`. Emits charset, viewport, title, description, canonical, robots (two variants, see 1.1), full OG set, Twitter card (title/description/image), `hreflang="tr"` and `x-default` both pointing at the canonical, then `<JsonLd>`. Default schema: `@graph` of Organization + WebSite(+SearchAction) + (`Article` if `seo.type==='article'` else `WebPage`).
- `src/components/seo/JsonLd.astro` (9 lines): `<script type="application/ld+json" set:html={JSON.stringify(schema)} />` (no `<` escaping; `prerender.mjs:70` does escape `<` as `<`).
- `src/layouts/BaseLayout.astro`: `Props { seo: PageSeo; schema? }`; renders `<BaseHead>`, a placeholder header/footer, global CSS. No fonts, no preload slot, no `<slot name="head">`.
- How pages pass meta: `const seo = resolveSeo(path, overrides); <BaseLayout seo={seo}>...`. `src/pages/[...slug].astro` generates a page for every inventory entry from `getStaticPaths()` using the exported WordPress metadata and prints "Bu sayfa geçiş sürecinde" ("this page is in transition") plus the description.

### 3.2 Maturity verdict
**Prototype / scaffold, not production.** Evidence:
- `seo/redirects.mjs` is literally `export const redirects = {};` [V]. Redirects are not implemented in Astro at all; production redirects live in nginx (`AGR/deploy/avrupagoc-redirects.conf`, 262 lines) and `YAYIN/redirects.json`.
- Git: only 2 commits touch `src/` (skeleton 2026-06-19, plan commit 2026-10-27) [V]. No page uses real content.
- `npm install && astro build` in a scratchpad copy: **101 pages built, `sitemap-index.xml` created, success** [V]. But the output is 101 placeholder pages; sitemap-0.xml lists portfolio/lorem, `/urun/deneme-paket/`, `/wpwbot-mobile-app/`, `/tesekkurler/`, `/form-doldurma-tesekkurler/` [V]. No page is noindex (grep found none) [V]. Descriptions are WordPress meta (e.g. `/almanya/` description cut mid-sentence "...öğrenciler için").
- `public/robots.txt` points to `sitemap-index.xml` (`Allow: /` only) while the release package robots points to `sitemap.xml` with several Disallows: two conventions [V].
- Contradictions with AG's own validated rules (section 1.5): SearchAction present, `hreflang` present, no BreadcrumbList.
- `site.ts` leaks a CG e-mail into the AG config (line 11), and `email`/`phone` differ from `jsonld.mjs` (`info@avrupagoc.com`, `+90 850 303 54 86`) [V].

### 3.3 What is good enough to keep as a pattern
- `resolveSeo(path, overrides)` precedence (explicit > imported > default) is a sound API; a `seo` object prop on the layout is a good single entry point.
- `trailingSlash: 'always'` + absolute canonical from `site` + one `buildCanonical()`.
- A `JsonLd` component that accepts `object | object[]`.
CG already has its own `BaseLayout.astro` with `title/description/noindex` props and Astro 7 (`campusglobal/package.json`); extend that rather than importing AG's.

### 3.4 `docs/ASTRO-YENIDEN-YAZIM.md` (read in full) - translated summary
Goal: move live avrupagoc.com to Astro SSG **without** changing visuals, SEO signals or performance. Editor/CMS later. Dated 2026-10-27.
- **Golden rules, design:** pixel fidelity to V7; source of truth is the live site + release package HTML/CSS (no invented component kit); no FOUC/layout flash (no blank screen, wrong header, missing logo during transition); responsive behavior identical.
- **Golden rules, SEO:** (1) URLs unchanged, exact paths, trailing slash; new slug only with a deliberate 301. (2) First HTML is full: every page's build output is readable without a browser (title, H1, main text, internal links); no dependence on the `ag-boot` + `#ag-prerender` bridge. (3) Mandatory meta set: title, description, canonical, og:*, valid hreflang if any, single H1. (4) JSON-LD kept/improved: Organization, LocalBusiness (offices), Article (blog), FAQ. (5) The 301 map is the single source; `redirects.json`/nginx snippet carried over and spot-checked before release. (6) Sitemap + robots generated at build; Search Console/IndexNow process unbroken. (7) noindex only on deliberate pages (`app-shell`, tool iframes).
- **Golden rules, performance:** default zero JS; JS only in interactive islands (form, story, NC, plan). No automatic SPA boot (`AG_BOOT_MODE`/DOMContentLoaded heavy runtime banned). LCP candidate (hero poster/img) early in HTML with `preload` and webp, no pointless font preload race. Font strategy: critical faces controlled; Material Symbols must not render-block. Cache: `/assets/` long TTL (doc says 365d; deployed nginx says `expires 30d`, a mismatch, `AGR/deploy/avrupagoc.com.nginx:`), HTML short/revalidate. Measurement gate: no lab-mobile regression on the home page and critical templates, score band ~90, field data takes 28 days. Third-party budget: no new analytics/chat widget on the LCP path.
- **Process:** no big bang, template-by-template with old static and new Astro side by side; comparative acceptance each phase (screens, SEO checklist, PageSpeed sample); rollback ready (previous `dist`/`/var/www` backup, nginx single symlink/switch); the agent does not commit.
- **Phases:** 0 baseline (screens, SEO inventory, PSI lab, 301 smoke list, asset inventory, review existing SEO helpers and do not build a parallel system); 1 layout + CSS (`BaseLayout`, `trailingSlash: 'always'`); 2 home page exact; 3 shared templates (country/program/content); 4 blog (Article JSON-LD, merge rules, 10 posts + 20 random old URL checks); 5 tools as islands (`noindex` under `/araclar/` kept); 6 redirects/headers/cutover (`redirects.json` -> nginx / Astro `redirects` / `_redirects` from one pipeline; `_headers`; robots/sitemap/IndexNow key; staging full crawl smoke of status, canonical, H1; cutover = backup -> rsync dist -> `nginx -t` -> reload -> smoke; Search Console sitemap refresh; rollback within 15 min); 7 cleanup and CWV monitoring (2-4 weeks LCP/INP; triage 404/301 crawl errors).
- **Forbidden:** whole-site client-side SPA; hash router; "new design first"; full-app hydrate on every page; hand-distributed redirects; render-blocking font/icon CSS piles.
- **Acceptance checklist per template:** 200, single H1, title/description/canonical; JSON-LD validate (smoke); internal links not 404; no lab regression especially `/`; heavy JS only in islands; form leads reach the CRM.
- **Maturity of the plan:** every checkbox is still `[ ]` (nothing ticked) [V by reading]. It is a plan, not a record of execution.

---

## 4. Redirects strategy

### 4.1 Format (`YAYIN/redirects.json`, 261 rules [V])
Host-neutral list of objects, one source of truth:
```json
{ "host": "avrupagoc.com", "from": "/category/uncategorized/", "to": "/blog/", "status": 301, "reason": "Boş/kategorisiz arşiv" }
{ "host": "avrupagoc.com", "from": "/odeme/", "to": null, "status": 410, "reason": "WooCommerce ödeme; ..." }
{ "host": "blog.avrupagoc.com", "from": "/*", "to": "/blog/:splat", "status": 301, "reason": "last-resort rule after the individual rules" }
```
Counts [V]: blog.avrupagoc.com 301 x140; avrupagoc.com 301 x104 and 410 x13; www 301 x2; universite.avrupagoc.com 301 x2 (one is the `/*` -> `/almanyada-universite-egitimi/` catch-all). (Docs disagree on the total: `YAYIN/README.md` says 280, `release.log` says 281, the committed `redirects.json` has 261 [V]; I did not reconcile the difference, likely a later regeneration [I].)

Generated artifacts:
- `dist/_redirects` (Cloudflare/Netlify syntax): `from to 301` per line, **410 written as a comment** (`# 410 /odeme/`) since `_redirects` cannot return 410 [D]; plus the same rule **without trailing slash** for redirect-only paths (links shared as `/ahmetaydeniiz` would otherwise 404; a real page folder gets its slash from the host, a redirect-only path does not).
- `blog-subdomain.htaccess`: `RewriteRule ^path/?$ https://avrupagoc.com/target [R=301,L]`, 410 as `[G,L]`, final catch-all `RewriteRule ^(.*)$ https://avrupagoc.com/blog/$1 [R=301,L]`.
- Deployed form in AGR: nginx `location = /path/ { return 301 /target; }` and `{ return 410; }` (`AGR/deploy/avrupagoc-redirects.conf`, "generated from site/_redirects") [V].
- Host-level (www -> apex, http -> https) is a **host rule, not in `_redirects`** [D].

### 4.2 Strategy and rules enforced by `redirects.py`
1. Input: draft CSV `SEO/veri/301-harita-taslak.csv` (`old_url,new_url,reason,confidence`; 255 rows: 178 high, 53 medium, 24 low [D]).
2. **Every target must be a page that exists in `dist/`** (`exists()` checks `dist/<path>/index.html`). Unresolved target -> the release **fails** (`sys.exit(1)`, redirects.py:104). Draft targets not built are resolved via `PREFIX_FALLBACK` (e.g. `/blog/kategori/` -> `/blog/`, `/ucretsiz-danismanlik/` -> `/iletisim/`), or "post kept its original slug", or `OVERRIDE` dict.
3. If the old URL now has its own page in dist, **no redirect** (`influencer.py` pages win).
4. `OVERRIDE`: pages that already rank keep their own content instead of redirecting to a thinner page (NC article kept; reason cites Brave #10).
5. `_birlestirme.json` merges: cannibalising posts redirect to the pillar guide; both old and new-site URLs of the merged post get a 301 to the guide; `assert exists(dst)` per merge.
6. 410 only for demo/test/withdrawn content (13 rules: lorem-ipsum portfolio, test product, checkout, plugin demo).
7. Chains avoided: every target is a final URL [D, 0 chains measured at draft time].
8. Redirects kept at least 1 year, ideally indefinitely; never mass-redirect to home [D].
9. Verification: README claims 123 avrupagoc.com rules tested one by one, all 301 with 200 targets, plus 6,811 internal links with 0 missing targets [D, not re-run]. `nobetci.py` re-checks every rule weekly after launch [D].
10. Documented lesson: of the 15 Oct draft, **43 targets did not exist** on the new site and 88 targets changed against the draft (`redirects-report.md`) [D].

---

## 5. Sitemap, robots, IndexNow, headers, llms.txt

**sitemap.xml** (`sitemap-robots.mjs:26-35`) [V on `YAYIN/dist/sitemap.xml`]: plain `<urlset>`, `<loc>` only (no lastmod in the sample because routes had no `updated`; lastmod emitted only when a real date exists), only indexable + existing + non-merged routes, XML-escaped. 137 URLs in the last release log vs 158 pages in dist (the rest are noindex).

**robots.txt** [V on dist]: single `User-agent: *` group; Disallow `/universiteler/*?`, `/*?*sirala=`, `/*?s=`, `/arama/`; `Sitemap: https://avrupagoc.com/sitemap.xml`. Comment documents the AI-crawler policy: allow search and answer bots (OAI-SearchBot, ChatGPT-User, Claude-SearchBot, Claude-User, PerplexityBot, Google-Extended, ...), training bots (GPTBot, ClaudeBot, CCBot, Applebot-Extended) "business decision, allow is reasonable". Rule noted in code: a bot with its own named group ignores `*` rules, so any named block must repeat the filter Disallows.

**`_headers`** [V on dist]: `/app-shell.html` and `/araclar/*` -> `X-Robots-Tag: noindex`; `/assets/*` -> `Cache-Control: public, max-age=31536000, immutable`; `/*.js` -> `max-age=3600`; `/*` -> `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`. (HSTS absent, as on the old WP site [D].)

**IndexNow:** key `fb6da73294053eed4308abf4bb81bd9a` stored in `YAYIN/indexnow-key.txt`, written to `dist/<key>.txt` by release.sh, also duplicated at `AGR/fb6da73294053eed4308abf4bb81bd9a.txt` and `teslim/bing-indexnow/` with a hand-over note ("must stay permanently, otherwise later submissions are rejected") [V]. Google does not use IndexNow [D]. Submission via `indexnow.mjs --send` after launch; for Google the channel is Search Console sitemap submission + URL Inspection on key URLs, plus "old and new sitemap submitted together" for migrations [D].

**llms.txt:** generated from route-meta grouped by type (`## Ülkeler / Rehberler / Hizmetler / Araçlar / Kurumsal`, each `- [title](url): description`) with the honest disclaimer "llms.txt is a suggestion; Google Search does not use it. No ranking effect expected." [V in file, quote at `dist/llms.txt` line 5]. AG's research: Mueller (June 2025) "no AI system currently uses llms.txt" [D].

**AI-answer practice** [D `00-seo-ana-plan.md:214-219`]: clean HTML because most big AI crawlers do not execute JS; answer-first paragraphs; figures with source and date; give "reasons to click" via tools; a monthly "AI overview present?" column in the query panel.

**Server (AGR/deploy/avrupagoc.com.nginx)** [V]: nginx `root /var/www/avrupagoc`, `/assets/` `expires 30d`, `X-Robots-Tag noindex` for `/app-shell.html`, `/araclar/`, `/form/`; `include .../avrupagoc-redirects.conf`; `try_files $uri $uri/ $uri/index.html =404`; and `location = /api/lead` proxying to `http://127.0.0.1:3010/api/webhooks/leads` with `Host portal.campusglobal.com.tr` and a secret injected by nginx include (secret not exposed to browser JS). **AG lead flow therefore already runs through CG's portal host.** Consequence for the port: CG and AG share lead infrastructure; keep UTM/ref fields distinct per brand.

---

## 6. Performance rules

Documented targets and rules (from `ASTRO-YENIDEN-YAZIM.md` section 1.3, `03-teknik-seo.md` section 4, deploy scripts):
- **Zero JS by default**, islands only for form, story player, NC calculator, planner [D].
- **No auto-boot of a heavy runtime.** Measured: booting the SPA on load re-broke LCP (blog post: LCP 9.7 s boot-on-load vs 2.1 s boot-on-first-interaction vs 2.1 s pure static snapshot) [D, from `teknik/README.md` limit 2].
- **LCP**: real `<img>` poster (not CSS background), webp, `preload` as the earliest tag in `<head>`; mobile never downloads the hero video (`preload` none / no `src` until idle on desktop); the history of `AGR/deploy/fix-perf-*.sh` encodes the trial and error:
  - `fix-perf-lcp-boot.sh`: root cause of lab LCP ~19 s = `ag-boot.js` opened the SPA on DOMContentLoaded regardless of mode.
  - `fix-perf-lcp-hero.sh`: video `preload=auto` -> poster becomes LCP (~35 KB).
  - `fix-perf-lcp-green90.sh`: lab 88 -> 90+, LCP 3.9 s -> 2.5 s target; remove render-blocking Google font copies, real `<img>` poster.
  - `fix-perf-lcp-green90b.sh`: fixes an **88 -> 81 regression** by restoring a single blocking Poppins request; Poppins latin 600/700 woff2 preload; poster webp.
  - `fix-perf-lcp-font-budget.sh`: "4x woff2 preload fights for bandwidth with LCP/FCP on slow 4G; poster preload first, only Poppins 700 preload".
  - `fix-perf-lcp-inline-poppins.sh`: FCP/LCP 3.2-3.7 s caused by the Google Poppins CSS round trip; solution = inline latin `@font-face` + woff2 preload.
  - `fix-perf-lcp-poster-first.sh`: "LCP = img.ag-lcp-poster; font preload steals bandwidth -> removed; poster preload as early as possible in head".
  - Lesson [I]: preloads compete; LCP image first, at most one font preload.
- **Fonts / icons**: Material Symbols full variable font was 2,359,700 B woff2; subset to the used icons via Google Fonts `icon_names=` = 67,168 B (92-95 icons); `.msi{width:1em;height:1em;overflow:hidden;flex:none}` reserves the ligature box. Measured CLS 0.185 -> 0.020 on the NC post [D]. Shipped in dist [V]: the Material subset URL carries 95 `icon_names`, Poppins still comes from Google Fonts (`display=swap`, three `<link>`s incl. preconnect) - i.e. the *self-hosted fonts with size-adjust fallback* recommended in `teknik/README.md` is **not shipped yet** [V in dist head].
- **Cache**: `/assets/*` immutable 1 year in `_headers` vs 30 days in nginx (mismatch noted above).
- **Numbers** (all [D], local Lighthouse 12.8.2 mobile, simulated 4G, "direction not field data"): old WP home perf 42, LCP 49.2 s, 10.3 MB; /almanya/ perf 53, LCP 31.8 s; SPA build home 59 / LCP 10.7 s / 13.4 MB; prerender home 91 / LCP 3.0 s / 3.2 MB; NC post snapshot 97 / LCP 2.1 s / CLS 0.012 / 336 KiB. After shipping, plan says "lab mobile ~90 band" (Oct 2026), field CWV to improve later. I did not re-run Lighthouse [?].
- **Thresholds cited**: LCP <= 2.5 s, INP <= 200 ms, CLS <= 0.1 (p75). Measured INP proxy: 40-64 ms tap response on a 4x slow CPU, longest task 175 ms [D `07-...md:194`].
- **Third parties**: no new analytics/chat widget on the LCP path; YouTube embeds via `youtube-nocookie.com`, loaded on click with a poster [D `00-seo-ana-plan.md:297`] (old site: 9 YouTube embed requests, 508 requests, main thread 15.9 s).

---

## 7. Verification AG ran before release

Sequence from `SEO/teknik/README.md` ("Çalıştırma sırası") and `YAYIN/README.md` "Doğrulama":
1. `node meta-dogrula.mjs` (lint + coverage).
2. Build + prerender with `YAYIN/release.sh` (TEST=1 for a no-webhook candidate); the script itself prints per page `h1=1 words=... unresolved=0 <KB>`, and a summary "N pages written; skipped: 0; pages with h1 != 1: 0".
3. `node sitemap-robots.mjs`.
4. Serve `dist/` with `serve.py` (production-like, no asset fallback).
5. **Crawler**: `canli-denetim.py` over every sitemap URL against the local server. Results claimed [D]: 138/138 (later 160/160) HTTP 200, no duplicate titles, no JSON-LD errors, absolute canonicals on `https://avrupagoc.com/...`, single H1, no `{{ }}` leakage, internal-link targets 200 and **0 orphan pages**.
6. **Redirect check**: all avrupagoc.com rules tried one by one: all 301, targets 200; `redirects.py` "0 unresolved".
7. **Internal link audit**: 6,811 page links, 0 pointing to a non-existing page; no redirect points at a still-published post.
8. **Browser test**: no missing files; remaining console noise = unresolved `{{ mc.flag }}` template requests since V6, no visible effect.
9. **Boot test** (`boot-test.mjs`): mobile 412x915 and desktop 1366x768, "ALL OK, CLS 0" (README) / "6 pages x 2 views + click, CLS 0.000, console errors 0, hash links after boot 0, missing icons 0" (research).
10. **Lighthouse** 12.8.2 mobile, local, before/after tables (stored in `SEO/veri/lighthouse/*.json`, 13 reports: 5 live, 8 local).
11. Touch responsiveness check on 4x slow CPU.
12. Bing/IndexNow key file in root; manual checklist of launch-day items (below).

Release gates **not yet done** as of the docs [D `YAYIN/README.md:"Yayından önce gereken"`]: CRM `leadWebhook` set; KVKK + cookie pages (legal.py commit 7545aac on 2026-10-31 later published them); hosting decision (nginx in AGR/deploy suggests a self-hosted server won); blog subdomain DNS/redirect; www/http host rules; Search Console sitemap swap.

Launch-day list [D `03-teknik-seo.md:477-495`]: GSC domain property (DNS TXT) incl. old blog/universite properties; export 16 months of per-page clicks/impressions and re-check low-confidence 301s; preview `noindex`+password **and make sure it is removed at launch**; submit new sitemap plus a temporary sitemap of the old URLs; Bing WMT (import from GSC) and IndexNow; 404/5xx monitoring; consent mode/CMP live with no cookies before consent.

Post-launch 8-week monitoring [D `03-teknik-seo.md:497-509`]: first 72 h daily 301/404 checks; week 1 indexing and canonical mismatches; week 2 top-50 old URLs, **a persistent >30% drop triggers content/internal-link review, and a persistent >40% total organic click drop in week 2 with no technical root cause is the rollback trigger**; weeks 3-4 structured-data reports, CWV; weeks 5-6 organic sessions + `generate_lead`; weeks 7-8 merged posts' impressions, old-host traffic to zero.

---

## 8. Lessons learned documented by AG (Turkish sources translated)

From `03-teknik-seo.md`, `07-yeni-site-seo-hazirlik-2026-10-18.md`, `00-seo-ana-plan.md`, `YAYIN/README.md`, `teknik/README.md`, `nobetci/README.md`, redirects/legal code comments:

1. **A new site that is a single-page app is invisible.** The preview was one `index.html`, hash URLs, no `<title>`, 22 H1s and 287 `{{ }}` placeholders in the raw HTML; Google does not treat `#...` as a separate page; big AI crawlers do not run JS. Fix = real HTML per URL. (`03:27`, `07:8`)
2. **Never publish a "fallback to home" page under another URL.** Hidden routes silently rendered the home page; the prerenderer now refuses to write them (`03:593`).
3. **Hand-written URL records lie.** Four hand-written slug records were wrong; the post that ranks Brave #1 (`/blog/bremen-universitesinde-okumak/`) pointed at another post until `v6.py` dropped such records (`07:129`). Generate, don't hand-type; assert targets exist.
4. **The draft 301 map was wrong 43 times** (targets absent on the new site); the generator now fails the release on any unresolved target (`07:127`).
5. **Relative asset paths break sub-pages** (404 on nested URLs); production build rewrites them to root-absolute (`07:127`).
6. **Already-ranking pages keep their own content** instead of being redirected into a thinner page (NC article override).
7. **Cannibalization is the blog's main disease:** 6 posts on "Almanya'da üniversite okumak", 3 on Bremen, 3 on TU Dortmund; 37 posts merged into pillars via `_birlestirme.json`. 74 of 115 old posts had no equivalent on the new site until planned (`03:162`).
8. **Stale/unsourced content is a ranking and trust problem:** 110 posts last updated 2025, 91 posts without an official source link, no named author, competitors publish 45-102 new posts per year vs AG 0 in the last 6 months (`07:74-98`). Hence source-line discipline, `kontrol_eden`, yearly in-place updates, and the weekly `nobetci`.
9. **Content quality traps found in imported posts:** an unsourced "+30% in ten years" figure; a bolded "almanya dil okulu fiyatları" keyword stuffed into unrelated context; guarantee/job-promise sentences needing a firm decision (`07:85-86`); H1 of the old guide had "99% acceptance" claim (`03:454`).
10. **A tool page whose logic sits in an iframe has zero content for Google** (NC robot page: H1=0, 6 words). Fix: add H1, description and a sourced explainer under the tool; competitors hold 1,000+ words there (`07:33`).
11. **Boot/hydrate on load destroys LCP**; boot on interaction or not at all (`README` limit 2; measured 9.7 s vs 2.1 s).
12. **Preloads compete with the LCP image** (deploy scripts above).
13. **Icon font weight:** 2.3 MB -> 67 KB with a subset, plus a reserved glyph box to avoid CLS.
14. **Mixed signals from sitemaps:** the old sitemap listed 246 URLs, 35 not 200 (30 redirected, 1 302, 2 HTTP 500); blog title >60 chars on 61%; 30% without meta description; WordPress emits `SearchAction` everywhere and FAQPage on 92 posts although those features are retired (`03:25-35`).
15. **Subdomain canonical pointing to a 404** is a silent killer (universite.* canonical -> 404).
16. **Consent before tags:** old site wrote GA4/Ads/Meta/Reddit/Clarity/Bing cookies before consent; Consent Mode default `denied` only for EEA/UK/CH not TR. KVKK rule: tools must wait for consent; equal-weight accept/reject buttons; YouTube nocookie on click (`03:176-183`, `00:297`).
17. **Do not double-claim a head term across brands:** the plan assigns "almanya dil okulu / dil kursu vizesi" to avrupagoc.com and "online almanca kursu / deutschkurs bremen" to Campus German; "two domains are not written for the same query" (`00:130-135`). (Relevant for CG vs AG, see section 9.)
18. **Don't self-review:** no AggregateRating/Review on own entity; ask reviews from **every** client, not only happy ones (Google contribution policy); the Ankara "4.9 / 100 reviews" line is a firm claim not verified (`00:303-305`).
19. **Redirect-only paths need a no-slash twin**, or shared links 404 (`redirects.py:112-119`).
20. **Fake noise vs. real alerts in monitoring:** year numbers alone caused false alarms in the nobetci source-diff and had to be excluded (`nobetci/README.md`); pages blocking bots (403) are common (17 unreachable of 364 on 2026-11-02 [V]).
21. **Tooling hygiene:** one server may hold the port; `release.sh` verifies the served build (`data-site-version="v7"`) before prerendering (`release.sh:15-20`).
22. **Em dash ban** is a house rule enforced in code (prerender replaces U+2014 in output; lint errors on it); same user rule applies to CG.

---

## 9. AG vs CG context that affects the port

- **CG already uses a more modern stack** than the AG skeleton: `campusglobal/package.json` has Astro `^7.4.4`, React 19, Tailwind 4, `@astrojs/sitemap` `^3.7.4`; `astro.config.mjs` has `site: 'https://campusglobal.com.tr'` but no `trailingSlash`/`build.format` yet; `src/layouts/BaseLayout.astro` has only title/description/noindex props and no canonical/OG/JSON-LD; `public/` has no robots.txt [V]. CG's `site-ia-seo-plan.md` (437 lines, 2026-11-02) already encodes the same launch checklist (section 7) and a 301 map table (section 6); this report supplies the tools to execute it.
- **CG's plan notes** the important Astro fact [D by that plan]: `redirects` in Astro static output (no adapter) emits meta-refresh, not real 301, so real 301s must come from the host/CDN. This matches AG's choice (nginx `return 301`, `_redirects`).
- **Shared infrastructure already exists between the brands:** AG nginx proxies leads to `portal.campusglobal.com.tr` [V]. CG plan wants portal `X-Robots-Tag: noindex, nofollow`.
- **Brand-separation risk:** AG `site.ts` carries a CG e-mail; both sister brands sell language schools/university routes. Apply AG's own rule "two domains are not written for the same query" through a single cross-brand URL/keyword register (AG's `02-sayfa-haritasi-ve-url-kaydi.csv` columns can be reused with a `brand` column).
- **AG's content model** (markdown + frontmatter, `kaynak` lines) is compatible with Astro content collections; AG's build for it (`16-site-tasarim/build/v6.py`) is Python and AG-specific [? not read].

---

## 10. Port to CG: ordered by value

Ordering = SEO/quality impact on CG per unit of effort. "Source" lists the file to copy or learn from.

1. **Build-time SEO gate (fail the build).** One script run in `astro build` / CI over `dist/`: exactly one H1, title <= 60, description <= 155, absolute self canonical with trailing slash and no params, `<html lang="tr">`, unique title/description, JSON-LD parses, `alt` present on every `<img>` (CG plan already says "alt-less img = build error"), no U+2014, noindex pages absent from sitemap. Source: rules of `meta-dogrula.mjs:16-34` + `prerender.mjs` report fields + `canli-denetim.py` parser class. Effort: small (one Node script on `dist/**/*.html`).
2. **`SeoHead` + `JsonLd` in CG's `BaseLayout`.** Props `{title, description, path, ogImage?, type: 'website'|'article', noindex?, publishedAt?, modifiedAt?, breadcrumb?, jsonld?}` -> canonical from `Astro.site`, robots (`index,follow,max-image-preview:large` / `noindex,follow`), OG+Twitter, `og:locale tr_TR`, `og:site_name`. Use AG's validated head (section 1.1) not AG's skeleton. Escape `<` in the JSON-LD (`<`). Source: `prerender.mjs:51-77`, `AGR/src/lib/seo.ts:30-33` (precedence idea).
3. **Typed JSON-LD module (`src/lib/jsonld.ts`) with AG's `@id` scheme and `check()`**: Organization (+`sameAs`, `knowsAbout`, `department`), WebSite (no SearchAction), WebPage/CollectionPage/ContactPage/AboutPage, BreadcrumbList (name + item URL), Service, Article/BlogPosting (Person author when real, Organization otherwise), LocalBusiness per office (CG plan lists 6 offices: istanbul, ankara, izmir, bursa, antalya, adana), WebApplication for the calculators, FAQPage only for visible FAQ (and not counted on for rich results). Add the compact Organization node to every page graph (inference [I], section 0.4). Run `check()` in the gate. Never add AggregateRating/Review for CG's own business; CG's plan mentions ICEF IAS #7081 which is a credential, not a review, fine as `Organization.memberOf`/text only if verifiable [?]. Source: `jsonld.mjs`.
4. **Route/page metadata as typed content-collection schema** (Zod) mirroring `route-meta.json`: `title`, `description`, `breadcrumb`, `schema`, `indexable`, `updated`, `kontrol_eden`, `kaynak[]` (per `YAZIM-KILAVUZU.md`), `ilgili[]`. Build fails on missing fields. Source: `route-meta.json` shape, `YAZIM-KILAVUZU.md` section 1.
5. **Redirect pipeline from one JSON, with target-exists check.** `redirects.json` (same object shape as `YAYIN/redirects.json`, including `host` and `status` 410, `reason`, wildcard rows) -> generates the host's format (`_redirects`, nginx `location =` file, and/or `.htaccess` for the current Hostinger host, since CG's current host is Hostinger per its plan [D]) and **fails if any target is not a built page**, adds no-slash twins, skips paths that have a page, supports `www`/`http` host rules as host config. Source: `YAYIN/redirects.py` (adapt `exists()` to `dist/<path>/index.html`). CG's 301 table in its plan (`ayni/tasi/birlestir/kosullu`) maps directly to `type`/`confidence`.
6. **Crawler as pre-release and post-launch audit.** `canli-denetim.py` unchanged; wrap it: run against (a) staging, (b) production after launch, (c) the legacy URL list from CG's inventory. Add JSONL assertions (status 200, chain length 0, canonical == final URL). Already confirmed it works on CG [V].
7. **Production-like smoke server** `YAYIN/serve.py` (44 lines) for `dist/` plus redirect testing before the real host; extend to wildcard/410 if the host supports them.
8. **Sitemap, robots, `_headers`, llms.txt generated from the same metadata.** Use `@astrojs/sitemap` with `filter` (indexable only) and `serialize` setting `lastmod` only from real `updatedDate` (never build date); robots: `Allow` plus AG's disallow patterns adapted to CG (`/*?s=`, calculators with params), explicit `Sitemap: https://campusglobal.com.tr/sitemap-index.xml` (CG plan), keep AG's AI-crawler policy text, keep noindex pages crawlable. `_headers`: `nosniff`, `Referrer-Policy`, immutable `/_astro/*` and `/assets/*`. Source: `sitemap-robots.mjs`.
9. **IndexNow**: generate a key, place `/<key>.txt`, copy `indexnow.mjs` with the host constant parametrized, send changed URLs after each deploy (Bing/Yandex only). Low effort.
10. **Performance budget as CI check** (CG plan already lists LCP <= 2.5 s, JS <= 80 KB gz, LCP image <= 120 KB): Lighthouse CI on 4 templates + AG's lessons (real `<img>` for the LCP candidate with `fetchpriority="high"`, at most one font preload, self-hosted fonts with metric-compatible fallback, icon subset, no video download on mobile). CG already ships `@fontsource-variable/geist`, which avoids AG's Google Fonts round trip [V in package.json]. AG's `boot-test.mjs` harness is a template for a CLS/LCP/console-error check if Lighthouse CI is not available.
11. **Freshness watchdog (`nobetci`) for CG.** Port the idea for prices, IELTS dates, W&T deadlines, visa rules: guides cite `kaynak` URLs, weekly diff, 180-day stale list, calendar reminders. Run it in CI/cron rather than on one Mac (AG's launchd job skips weeks when the Mac is off [D]). Filter date/year noise as AG learned.
12. **Authoring guide for CG content** adapted from `YAZIM-KILAVUZU.md`: answer first, sourced figures, "Hazırlayan / Kontrol eden / Son güncelleme" byline, no guarantee language, no invented testimonials, 3+ internal links from the URL register only, one head term per URL.
13. **Cross-brand URL/keyword register** (AG `02-sayfa-haritasi-ve-url-kaydi.csv` + `brand` column) so AG, CG and Campus German do not target the same query (lesson 17).
14. **Consent-first analytics** (Consent Mode default `denied` for all regions including TR, CMP with equal buttons, GA4 `generate_lead` after 2xx, UTM/click-ID first/last touch) from `olcum/utm-yakala.js` and `03-teknik-seo.md` section 8; CG plan section 8 already specifies the events.
15. **Post-launch monitoring runbook**: AG's 8-week table and the >40% rollback trigger; first 72 h daily crawl of the redirect table.

Do NOT port: `prerender.mjs`/`ag-boot.js`/hash routing, `route-meta.hash`, `STORY_VIDEOS`/`OFFICES` literals, AG's `BaseHead.astro` as-is, `seo/redirects.mjs` (empty), AG's `[...slug].astro` inventory-driven placeholder pages (it would re-publish junk), WordPress-exported titles/descriptions unedited (36 of 99 titles exceed 60 chars).

---

## 11. What I did not verify
- Google's behavior for cross-page `@id` references (sections 0.4, 10.3) is my inference.
- Lighthouse numbers, the claimed 123/139-rule redirect test, the 6,811-link audit, the 138/160 crawl results and boot-test results are AG documentation; I did not re-run them. I re-ran: `meta-dogrula.mjs` (8 errors, see tool 2), `jsonld.mjs --all` (148 graphs, 0 problems), `canli-denetim.py` on 3 CG URLs, `astro build` on a scratchpad copy of `AGR/` (101 pages), and parsed `YAYIN/dist` for counts.
- Whether the `legal.py` "Avrupa Go" spelling is a typo.
- `16-site-tasarim/build/v6.py` (content pipeline) was not read.
- The actual production host of avrupagoc.com (nginx files exist in `AGR/deploy`, release README still says "hosting decision pending, Google Cloud planned") and whether `YAYIN/dist` is live.
- Whether Cloudflare `_redirects` can return 410: AG says no; I did not check Cloudflare docs.
- Content of `AGR/*.xlsx` (could not open: `openpyxl` not installed).

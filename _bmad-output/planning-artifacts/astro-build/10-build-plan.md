# 10. Campus Global Astro build plan (architecture + work packages)

## 0. Purpose, inputs, conventions

Date: 2026-11-03. Author: architect stage. Status: plan only. No project file was changed apart from this one.

Goal: rebuild campusglobal.com.tr as a static Astro site with three parts. (a) Visuals are a faithful port of mock direction C ("c-hikaye"). (b) SEO rules come from Avrupa Göç (AG). (c) Tools come from AG and the live CG site. Quality and organic search are the success criteria.

Inputs (all in `_bmad-output/planning-artifacts/astro-build/`):
- `01-c-mock-design-system.md`: tokens, components C01-C22, templates, JS behaviours J1-J18, assets, gotchas, things the user rejected.
- `02-avrupagoc-seo-infra.md`: AG head set, JSON-LD shapes, redirect pipeline, crawler, performance lessons.
- `03-avrupagoc-tools.md`: lead pipeline (`ag-lead.js`), calculators, UniMatchTool, CRM proxy.
- `04-cg-routes-content.md`: 123 Phase 1 routes, 162-row 301 map (its Appendix A), data schemas, confirmed facts.
- `05-astro-scaffold-state.md`: Astro 7.4.4 scaffold audit, hosting, config defaults.

Conventions:
- **[R]** means the fact comes from one of the five reports. I did not re-verify it, but I did read the report line.
- **[V]** means I checked it myself today. That covers `package.json`, `preview/wrangler.jsonc`, `preview/deploy.sh`, `src/layouts/BaseLayout.astro` and the mock `assets/` listing.
- **[I]** means my own inference or recommendation.
- **[C#n]** marks a change applied by the critic review; n is the fix number in section 18. Anything the critic checked against the installed `node_modules` is stated there.
- **TODO(client)** marks a value that must come from the client. The build renders it as a visible "veri bekleniyor" chip on preview and fails in a production build (section 14, `check-placeholders.mjs`).
- Code, file names and comments are in English. User-facing copy is Turkish. No em-dash anywhere in code, content or output (enforced by `check:seo`).
- Mock root, abbreviated `MOCK/` below: `_bmad-output/planning-artifacts/ux-designs/ux-campusglobal-2026-11-02/mockups/site/c-hikaye/`. Generator: `.../ux-campusglobal-2026-11-02/.working/gen-c/` [R 01 section 0].

## 1.0 User decisions (2026-11-03, binding)

- D1: **Option B accepted** (plan routes + 162-row 301 map).
- D2: **React and shadcn removed.** User: "use one framework, Astro". Astro components + small vanilla TS modules only; do not add Preact or any other UI framework.
- D3: Cloudflare Workers static assets (default, production DNS still to confirm before launch).
- D4: `/api/lead` Worker in sink mode until the CRM contract exists.
- D8: **accepted**: Astro at `/` of campusglobal.kadiray.com, mock hub at `/mocks/`, mock directions keep their paths.
- U1: missing client data never blocks a preview build. In production the dependent block is omitted and listed in `_gaps.json`; only a page whose core content is missing fails.
- User answers 2026-11-04 (binding): WhatsApp uses 0212 909 20 34 on every line for now. Ankara office is confirmed (`verified: true`, address from the live site). Adana office is open (keep all 6 offices). Lead form country select follows the Avrupa Göç pattern: short list of main destinations (countries with a pillar page, plus the page's own country) + "Diğer ülkeler" (value `diger`) + "Henüz karar vermedim"; already applied in `src/lib/lead/options.ts`. The mock's 15-country list is fake and must not come back.
- Git: repo initialised with a baseline snapshot before WP-01 (local safety net; no remote).

## 1. Decisions (recommended, user must confirm where marked)

| # | Decision | Recommendation | Reason | Confirm? |
|---|---|---|---|---|
| D1 | URL scheme: plan routes (Option B) or live routes (Option A) | **Option B: plan routes.** Use the 123 Phase 1 paths in report 04 section 2.2 (`/dil-okullari/`, `/work-and-travel/`, `/yuksek-lisans/amerika/`, ...). Every page record keeps `legacyPaths[]`, and every live URL gets a one-hop 301 (162 rows). | The latest user direction (memory note, 2026-11-03) is "CG's routes per the plan". Live SEO equity is small: CG is in the top 10 for 0 of 12 researched queries, and it has no sitemap and no robots.txt [R 04 section 1]. Option A still needs new pages at the 8 section roots (they return 403 today), so `/dil-okullari/` and `/dil-okullari/hub/` would both exist. Option B also matches AG's clean-URL rules. | **YES, real trade-off.** B costs 12 remapped mock pages, 29 changed mock hrefs and a 162-row map whose errors would lose equity. The answer is needed before the content and routing WPs (WP-07, 09-12, 16, 19, 20) start. Phase F does not depend on it, because paths come from data. |
| D2 | Framework islands | **Drop React and shadcn from the baseline.** Port C's interactivity as vanilla TS modules. Add `@astrojs/preact` later only if a tool's state grows complex. | Mock C is already vanilla (inline script 31,857 chars plus three small files) [R 01 section 4]. React emits an orphan 220 KB `client.js` and adds 6 audit findings [R 05 section 1]. AG measured that booting a heavy runtime on load took LCP from 2.1 s to 9.7 s [R 02 section 6]. | Low risk, but tell the user: "React removed, `astro add preact` brings an island back in one command". |
| D3 | Hosting | Static `dist/` on a **Cloudflare Workers static-assets Worker**. Real 301s go in `dist/_redirects`, generated after the build by `scripts/build-redirects.mjs` (12.1) and never hand-written in `public/` [C#4]. Headers go in `public/_headers`, and `www` to apex is a Cloudflare Redirect Rule. | The preview already runs this way (`preview/wrangler.jsonc`) [V]. The current host (Hostinger) has no proven 301 pipeline [R 04 section 3.2]. | **YES.** The production DNS zone for campusglobal.com.tr must be on Cloudflare (not verified [R 05]). |
| D4 | Lead endpoint | Form POSTs to a same-origin `/api/lead`, served by a small Worker script (`worker/lead.ts`) on the same Worker. It adds the secret and forwards to the CRM `https://portal.campusglobal.com.tr/api/webhooks/leads` (TODO(client) confirm the body). Until then it runs in "sink" mode: it logs, returns `{ok:true, leadId}` and optionally fans out to the existing Make.com hook. | AG production already proxies to that CRM host [R 02 section 5, R 03 section 3.9]. Static Astro has no server [R 03 section 5]. | **YES** (CRM owner contract). |
| D5 | Sample proof (12.500+, %96, 4,9 / 1.240 reviews, 5 reviews, ticker names, Unsplash "students") | Port every proof component with its exact visual. Feed it from data collections whose entries carry `isSample`. Preview shows the samples with the mock's discreet "örnek" label. **The production build drops any block whose data is sample-only** and emits no Review or AggregateRating schema ever. | Never invent facts. The user rejected removing the motion and proof language ("polish round"), so the design stays and only the data is gated [R 01 section 9.3]. | No. This is a rule, not a choice. Tell the user which blocks would be empty at launch without data. |
| D6 | Inner-page process section | One `Process` component with `variant: 'full'` (logo marks plus phone stepper, as on home) and `variant: 'basic'` (numbered pills). **Default inner pages to `basic`**, as in the mock, and leave the switch as a prop. | Port, do not redesign. The mock inner pages use the older version [R 01 C13]. Sally critique C7 flags the inconsistency, but changing it is a design change. | Optional question to the user: "Should inner pages get the home process version?" |
| D7 | Duplicate phone/desktop copy in the mock (`.cg-l-long/.cg-l-short`, `.cg-res-t/.cg-res-s`, `.cg-hero-proof` vs `.cg-hv`) | Keep one string per block in HTML and pick the visual variant with CSS. Where two strings really differ, keep the short one as `data-short` and swap it with CSS `content`, or accept the duplicate only inside `aria-hidden` decoration. | Duplicate words in the HTML hurt the "full first HTML" rule [R 01 section 5]. | No. |
| D8 | Preview layout on campusglobal.kadiray.com | The Astro build goes at `/`. The mock review hub moves to `/mocks/` and the 4 mock directions stay at `/a-net-rota/`, `/b-kup/`, `/c-hikaye/`, `/d-rehber/`. Everything stays noindex. | Keeps the existing Worker and domain [V `preview/wrangler.jsonc`]. Mock paths cannot collide with Astro routes. | **YES** (it moves the hub URL the user has been reviewing). |

## 2. Architecture invariants

These rules are not negotiable for any work package. Every reviewer checks them.

1. **Full first HTML.** Every route is prerendered: title, single H1, main copy, internal links, FAQ answers and office data are all in the HTML response. No content is injected by JS. Counters ship their final number in the HTML [R 01 J15].
2. **Zero JS by default.** A page loads only the modules whose anchor element exists. There is no framework runtime, no `ClientRouter` and no auto-boot. The story player and viewer are a lazy chunk [R 01 section 4].
3. **One H1 per page**, `<html lang="tr">`, absolute self canonical with a trailing slash and no params, title at most 60 chars, description 70 to 155 chars, unique title and description across the site [R 02 section 1.2].
4. **Paths come from data, never from hand-typed strings in components.** `src/lib/urls.ts` `href(routeId)` returns slashed paths. A link to a route that is not built fails the build.
5. **JSON-LD only for visible facts.** Never SearchAction, AggregateRating or Review. FAQPage only where the FAQ is visible. LocalBusiness only for an office with `verified: true` [R 02 section 1.5].
6. **No invented data.** Unknown values are `null` in data, and dependent features gate on them. `isSample` and `dataGaps` content renders on preview only (section 14).
7. **Visual fidelity.** Component markup, class names, ids and DOM nesting follow the mock, including `[aria-labelledby="hero-title"]`, `#hero-player`, `#ulkeler`, `#rail`, `#kanit` and `section > .mx-auto` [R 01 section 9.1 item 5]. No restyle, no dark slabs, no new layout ideas. A WP that thinks a change is needed raises it as a question and does not ship it.
8. **Phone-first acceptance.** Every template is checked at 390x844 first: one red CTA on the first screen, the sticky bar hides near forms and while the hero CTA is visible, touch targets are 44 px, inputs are 48 px tall, forms open empty [R 01 section 9.2].
9. **Light only.** `color-scheme: only light` (meta plus `:root`). The scaffold's `.dark` block is not used.
10. **Self-hosted everything.** No Google Fonts, unpkg, jsdelivr, Unsplash or live-site hotlinks at runtime. Figtree variable 300-900 is self-hosted, plus a lira-only Inter subset.
11. **Single sources.** `src/data/site.ts` holds NAP and contact. `src/data/redirects.json` holds redirects. Collections hold content. Sitemap, robots, `_redirects`, llms.txt and JSON-LD are all generated from these.
12. **No em-dash** (U+2014) in any file in `src/`, `public/`, `scripts/` or `dist/`.

## 3. Project tree

Target tree. `(WP-xx)` names the work package that owns each file (section 15). A file has exactly one owner WP. Other WPs may import it but not edit it.

```
campusglobal/
  astro.config.mjs                     (WP-01)
  package.json  package-lock.json      (WP-01)  scripts: dev build check check:seo check:links verify deploy:preview deploy:prod
  tsconfig.json                        (WP-01)  exclude preview, _bmad, _bmad-output; drop jsx settings
  vitest.config.ts                     (WP-01)  uses getViteConfig() from astro/config [C#22]
  .nvmrc  .gitignore                   (WP-01)  22; .gitignore adds .wrangler/ and .env* [C#22]
  wrangler.jsonc                       (WP-17)  production Worker (not deployed until launch)
  worker/
    index.ts                           (WP-14)  assets passthrough + /api/lead route
    lead.ts                            (WP-14)  validation, secret, CRM forward, sink mode
    wrangler.dev.jsonc                 (WP-14)  local `wrangler dev` only; WP-17 adds `main` to the real configs [C#23]
  public/
    _headers                           (WP-16)
    robots.txt  -> generated, see src/pages/robots.txt.ts
    favicon.svg favicon.ico apple-touch-icon.png site.webmanifest   (WP-03)
    brand/campus-global-logo.png  brand/logo-mark.png  brand/icef-agency-badge-7081.jpeg   (WP-03, copied from live, see 5.6)
    flags/{ae,au,ca,ch,cz,de,es,fr,gb,gb-sct,hu,ie,it,kr,mt,nl,nz,pl,us,za}.svg               (WP-02, see 5.4) [C#24]
    og/default.jpg                     (WP-03) 1200x630
    fonts/inter-lira.woff2             (WP-02) U+20BA subset only
  scripts/
    build-redirects.mjs                (WP-16)
    check-seo.mjs                      (WP-18)
    check-jsonld.mjs                   (WP-18)
    check-links.mjs                    (WP-18)
    check-placeholders.mjs             (WP-18)
    crawl-audit.py                     (WP-18) copy of AG canli-denetim.py + assertions
    serve-dist.py                      (WP-18) copy of AG YAYIN/serve.py + 410/splat
    test-redirects.mjs                 (WP-18)
    lighthouse.mjs                     (WP-18) [C#24]
    indexnow.mjs                       (WP-18) post-launch only
    extract-live-faqs.py               (WP-09) seed tool, one-off
  src/
    content.config.ts                  (WP-04)
    content/
      pages/**.md                      (one folder per owning WP, see 9.3)
      offices/*.json                   (WP-04 seeds; ownership passes to WP-11 when Phase F closes) [C#23]
      faqs/<line>/*.json               (WP-09 seeds all lines first; each line folder then belongs to that line's content WP) [C#23]
      stories/*.json                   (WP-04 seeds sample set from mock, isSample:true)
      consultants/*.json               (WP-04, empty until client data)
      exams/*.json                     (WP-20)
      priceMatrix/*.json               (WP-15, empty until client data)
    data/
      site.ts                          (WP-01)
      nav.ts  footer.ts                (WP-05)
      lines.json  countries.json  countryLines.json  cities.json   (WP-04)
      redirects.json                   (WP-16)
      whatsapp.ts                      (WP-13)
      proof.ts                         (WP-04) sample counters, strip data per line, all isSample
      icons.ts                         (WP-02) the 81 Lucide icon names actually used
      uniMatch.ts                      (WP-15)
    lib/
      urls.ts                          (WP-01) href(), canonical(), routeIndex
      seo.ts                           (WP-03) resolveSeo(), title/description rules
      jsonld.ts                        (WP-03) builders + check()
      format.ts                        (WP-01) tr-TR number, currency, date
      placeholder.ts                   (WP-01) isProd(), need(value, key)
      gates.ts                         (WP-04) production gates of section 7 [C#24]
      sitemap-config.mjs               (WP-16) sitemap filter + serialize [C#24]
      lead/
        client.ts                      (WP-13) payload, attribution, queue, submit
        validate.ts                    (WP-13) name, phone (mock phoneOk), kvkk
      store.ts                         (WP-06) shared selection store (program, country, who)
    styles/
      global.css                       (WP-02) tokens + @layer base/components from mock
      inner.css                        (WP-02) INNER_CSS from lib.py 111-175
      cg-extra.css                     (WP-02) unlayered, imported LAST
      flags.css                        (WP-02) the 20 vendored flag-icons rules (5.4) [C#8]
      prose.css                        (WP-02) guide/utility body text, mock tokens only [C#24]
    layouts/
      BaseLayout.astro                 (WP-03)
    components/
      seo/  SeoHead.astro JsonLd.astro                          (WP-03)
      ui/   Icon.astro Flag.astro Button.astro Pill.astro Ph.astro SampleBadge.astro Container.astro Section.astro SoftPanel.astro Hl.astro   (WP-02)
      chrome/ SkipLink TopBar Header MobileMenu Footer StickyBar WhatsAppSheet ConsentBanner Breadcrumbs   (WP-05, StickyBar+WhatsAppSheet+ConsentBanner: WP-13) [C#23]
      sections/ Hero StoryRail ResultTicker LaneChooser SubChooser QuestionForm ProofPanel ProofStrip MiniProofBar Process StoryCards DestinationGrid   (WP-06)
      blocks/  Facts TopicCards CostTable Faq RelatedCards OfficeCards LeadForm   (WP-08; LeadForm: WP-13)
      story/   StoryViewer.astro (shell only)                                    (WP-06)
      tools/   ToolShell.astro PriceCalculator.astro EligibilityCheck.astro      (WP-15)
    scripts/                            client modules, bundled by Astro <script>
      boot.ts                          (WP-05) feature detection, imports modules by anchor
      lock.ts menu.ts details-close.ts (WP-05)
      story-player.ts viewer.ts rail.ts (WP-06)
      chooser.ts process.ts filter.ts ticker.ts carousel.ts counters.ts reveal.ts stepper.ts assembly.ts parallax.ts ripple.ts  (WP-06) [C#10]
      forms.ts sticky.ts wa-sheet.ts attribution.ts consent.ts   (WP-13) [C#23]
      price-calc.ts eligibility.ts   (WP-15)
    templates/                          page-level compositions, no routing
      LineHubPage.astro DetailPage.astro                     (WP-08)
      HomePage.astro ContactPage.astro UtilityPage.astro NotFoundPage.astro   (WP-07)
      OfficePage.astro (WP-11)  PricePage.astro ToolPage.astro (WP-15)  GuidePage.astro ExamPage.astro (WP-20)
    pages/
      index.astro                      (WP-07)
      404.astro                        (WP-07)
      iletisim.astro ucretsiz-danismanlik.astro tesekkurler.astro kvkk.astro cerez-politikasi.astro nasil-calisiyoruz.astro hakkimizda.astro   (WP-07)
      [...slug].astro                  (WP-08) generic: every `pages` collection entry with a template code
      ofisler/index.astro ofisler/[office].astro   (WP-11)
      araclar/index.astro araclar/dil-okulu-fiyat-hesaplama.astro araclar/uygunluk-kontrolu.astro   (WP-15)
      robots.txt.ts  llms.txt.ts       (WP-16)
      dev/[page].astro                 (WP-02) preview-only dev pages `/dev/brand/` and `/dev/kitchen/`; `getStaticPaths()` returns [] when isProd. Replaces `brand.astro`. Not `_kitchen.astro`: Astro skips any page file whose name starts with `_` [C#2]
```

Note: the scaffold `src/components/ui/button.tsx`, `src/lib/utils.ts` and `components.json` are deleted in WP-01 (D2).

## 4. Config changes

### 4.1 `astro.config.mjs` (WP-01)

```js
// @ts-check
import { defineConfig, fontProviders, envField } from 'astro/config';   // both exported by 7.4.4 [C#6]
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { sitemapFilter, sitemapSerialize } from './src/lib/sitemap-config.mjs';

const SITE = process.env.SITE_URL ?? 'https://campusglobal.com.tr';
// DEPLOY_ENV: 'preview' (default) | 'production'. Preview = noindex everywhere + samples visible.
export default defineConfig({
  site: SITE,
  trailingSlash: 'always',
  build: { format: 'directory' },
  prerenderConflictBehavior: 'error',     // two routes emitting one URL fail the build (option exists since 6.0) [C#5]
  env: { schema: {                        // read in code via `import { DEPLOY_ENV } from 'astro:env/server'` [C#6]
    DEPLOY_ENV: envField.enum({ context: 'server', access: 'public', values: ['preview', 'production'], default: 'preview' }),
  } },
  compressHTML: true,                     // lossless; avoids 'jsx' whitespace collapse in Turkish copy [R 05 section 3]
  prefetch: { prefetchAll: false, defaultStrategy: 'hover' },   // opt-in via data-astro-prefetch on nav only
  image: { layout: 'constrained', responsiveStyles: true },
  fonts: [{
    provider: fontProviders.fontsource(),
    name: 'Figtree',
    cssVariable: '--font-figtree',
    weights: ['300 900'],                 // "<min> <max>" range syntax is documented in node_modules/astro/dist/assets/fonts/types.d.ts [C#3]; WP-02 still proves it by build
    styles: ['normal'],
    subsets: ['latin', 'latin-ext'],
    fallbacks: ['ui-sans-serif', 'system-ui', 'sans-serif'],
  }],
  integrations: [sitemap({
    filter: sitemapFilter,                // indexable && !noindex && !dataGaps-in-prod && !/brand|tesekkurler|404/
    namespaces: { news: false, xhtml: false, image: false, video: false },
    serialize: sitemapSerialize,          // lastmod from page.updatedDate only; drop changefreq/priority
  })],
  vite: { plugins: [tailwindcss()] },
});
```

Fallback if the Fonts API refuses the variable range or the per-heading `ss01` setting: `@fontsource-variable/figtree` (v5.3.0 is on npm [R 05]) imported in `global.css`, plus one manual `<link rel="preload">` of the latin woff2. WP-02 picks one, documents the choice in README, and proves it with a build.

`src/lib/sitemap-config.mjs` (WP-16) reads a JSON route index written by an Astro integration hook (`astro:build:done` is too late for the filter). The simpler alternative: `src/lib/urls.ts` exports the noindex path set at config load from the content folder, so WP-16 does a filesystem glob of the frontmatter. Use the simpler one [I].

### 4.2 `package.json` (WP-01)

- Remove: `@astrojs/react`, `react`, `react-dom`, `@types/react`, `@types/react-dom`, `radix-ui`, `lucide-react`, `class-variance-authority`, `cn`, `shadcn`, `tw-animate-css`, `@fontsource-variable/geist` [V current list].
- Add (deps): `@lucide/astro` or equivalent build-time SVG icon source (package name not verified [R 01 section 9.4]; WP-02 decides and may instead vendor the 81 SVGs into `src/icons/` from `lucide-static`).
- Add (devDeps): `@astrojs/check`, `typescript`, `wrangler@4.151.1` (the version `deploy.sh` pins [V]), `linkedom` or `node-html-parser` for the check scripts, `vitest` (unit tests, see below), `lighthouse` (WP-18 budget script), `@cloudflare/workers-types` (WP-14) [C#22].
- Unit tests run with `vitest` through `getViteConfig()` (exported by `astro/config` in 7.4.4 [C#22]). Plain `node --test` cannot load modules that import `astro:content` or `astro:env` (virtual modules), and `urls.ts` and `placeholder.ts` do. Script: `"test": "vitest run"`, added to `verify` after `check`.
- **Single writer for `package.json` and the lockfile** [C#23]: WP-01 installs every dependency listed here up front. A later WP that needs a new package asks for it in its hand-off note; the orchestrator installs it between WPs. No two WPs run `npm install` in parallel.
- Scripts:
  - `"check": "astro check"`
  - `"build": "astro build && node scripts/build-redirects.mjs"`
  - `"check:seo": "node scripts/check-seo.mjs dist && node scripts/check-jsonld.mjs dist && node scripts/check-links.mjs dist && node scripts/check-placeholders.mjs dist"`
  - `"verify": "npm run check && npm run test && npm run build && npm run check:seo"`
  - `"deploy:preview": "zsh preview/deploy.sh"` (rewritten, see 13.1)
  - `"deploy:prod": "DEPLOY_ENV=production npm run verify && wrangler deploy -c wrangler.jsonc"` (blocked until launch sign-off)

### 4.3 `tsconfig.json` (WP-01)

Keep `extends astro/tsconfigs/strict` and `paths {"@/*": ["./src/*"]}`. Add `exclude: ["dist", "preview", "_bmad", "_bmad-output"]`. Remove `jsx` and `jsxImportSource` (D2).

### 4.4 `src/data/site.ts` (WP-01)

Only confirmed facts get values. Everything else is `null` [R 04 section 4.1, 5.1].

```ts
export const site = {
  name: 'Campus Global',
  url: 'https://campusglobal.com.tr',
  locale: 'tr_TR', lang: 'tr',
  phone: { display: '0212 909 20 34', tel: '+902129092034' },
  email: 'info@campusglobal.com.tr',
  hours: { label: 'Hafta içi 09:00-18:30', spec: [{ days: ['Mo','Tu','We','Th','Fr'], opens: '09:00', closes: '18:30' }] },
  icef: { iasId: '7081', profileUrl: null /* TODO(client) */, badge: '/brand/icef-agency-badge-7081.jpeg' },
  officeCount: 6,          // live /iletisim/ lists 6; home footer lists 5 (Adana) -> TODO(client) confirm
  social: { instagram: null, youtube: null, tiktok: null, googleBusiness: null },   // TODO(client)
  legal: { companyName: null, taxId: null, verbis: null },                          // TODO(client)
  ogImage: '/og/default.jpg',
  themeColor: '#ECFAF7',
} as const;
```

### 4.5 `src/lib/placeholder.ts` (WP-01)

`export const isProd = DEPLOY_ENV === 'production'`, with `DEPLOY_ENV` imported from `astro:env/server` (schema in 4.1) [C#6]. Plain `import.meta.env.DEPLOY_ENV` is not used: the 4.1 config has no `vite.define` for it. Config-time code (`sitemap-config.mjs`) reads `process.env.DEPLOY_ENV` with the same default.
`need<T>(value: T | null, key: string): T | null` records `key` into a build-time set that `check-placeholders.mjs` reads from a `<meta name="cg-gaps" content="...">` tag. That tag is emitted only on preview builds; on production builds the page fails instead. `<Ph key="..." />` renders the mock's amber `.ph` chip with the text `[veri: ...]` on preview and throws on production.

## 5. Design system port (mock C to Astro)

### 5.1 CSS entry and layering (WP-02)

`src/styles/global.css` is imported once by `BaseLayout`. The order matters [R 01 section 7.2]:

1. `@import "tailwindcss";` Keep the preflight: menu, sheet, viewer, poll details and errors all rely on `[hidden]`. Remove `@import "tw-animate-css"` and `@import "shadcn/tailwind.css"`, and remove the `* { @apply border-border outline-ring/50 }` base rule.
2. `@theme static { ... }`: keep the scaffold palette (`global.css` lines 21-71, identical hex to the mock [R 01 section 1, R 05]). Add:
   - `--font-sans: var(--font-figtree), "Inter Lira", ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;`
   - `--shadow-sticker: 0 18px 40px -22px rgb(4 26 36 / 0.38);`
   - `--shadow-lift: 0 24px 36px -22px rgb(0 109 101 / 0.55);`
   - `--ease-soft: cubic-bezier(0.2, 0.8, 0.2, 1);`
   - Keep the shadcn semantic `:root` roles (lines 120-156) as plain variables. Delete the `.dark` block (lines 159-189) and the `@custom-variant dark` line (invariant 9).
3. `@layer base` and `@layer components`: copy mock `index.html` lines 107-480 verbatim. (Line 481 is `</style>`; 482-484 are the Google Inter link, the `cg-extra.css` link and the `cg-js` script, which are not CSS. Lines 14-48 are a header comment only. Checked by reading the file [C#7].) That covers html/body rules, `html.is-locked`, `:focus-visible` 3px teal-500, `::selection`, all component classes, keyframes `bar-fill` and `rise`, the reduced-motion block, `h1,h2,h3 { font-feature-settings: "ss01" 1 }` and `body { font-variant-ligatures: no-common-ligatures }`. Drop the `font-stretch` declarations: Figtree has no `wdth` axis, so they have no effect today [R 01 section 1.2].
4. `@import "./inner.css" layer(components);`: `lib.py` lines 111-175 (crumbs, pill, sec-head, topic, cost, faq, rel, office, step-strip). Then `@import "./flags.css" layer(components);` (5.4) [C#8].
5. `@import "./cg-extra.css";` as the last statement and **not layered**. It is a verbatim copy of `MOCK/assets/cg-extra.css` (693 lines). The phone overrides only win because this file is unlayered [R 01 section 7.1]. Inside the copy, rewrite the selectors that couple to utility class names (`section [class~="py-14"]`, `.stats.mt-8`, `.site-footer > .grid`, ...) to explicit hook classes (`.cg-py`, `.cg-stats-pad`, `.cg-footer-grid`). Add the same classes to the component markup. That list is in R 01 section 7.4. Each rewrite is 1:1, with no value changes.
6. Promote the repeated arbitrary sizes `text-[0.98rem]` (144 uses) and `text-[0.95rem]` (95 uses) to `@utility text-body-sm` and `@utility text-body-xs` with the same values.

Tailwind v4 compiles at build time, so the mock's `@tailwindcss/browser` script and its `defer` workaround disappear [R 01 section 9.1 item 1].

### 5.2 Tokens quick reference (do not change values)

Primary CTA red-600 `#D71900` (white text, 5.21:1 per source, not recomputed), hover red-700 `#AF1200`. Teal text and links use teal-700 `#006D65`. Body text is ink-950 `#041A24`, secondary text ink-700 `#416372`. Soft panels are teal-50 `#ECFAF7` with radius 28 px on phones and 40 px from 768 px, side margin 0.75rem / 1.5rem. Container is `mx-auto max-w-[1200px] px-5 md:px-8`. Section padding is 56 px, 88 px from 768 px, and 44 px on phones (max 767). Header height is 64 px (72 px from 768 px), sticky from 1024 px. Z-index ladder: header 40, mbar 50, nav-menu 60, mnav 90, sheet 95, viewer 100, skip 200 [R 01 sections 1.3-1.8].

### 5.3 Fonts (WP-02)

- Figtree variable `wght` 300-900, latin and latin-ext (Turkish needs latin-ext for ğ, ş, İ, ı), self-hosted through the Fonts API, `display: swap`. **One preload only**: the latin subset file. Never preload latin-ext or the lira font, because preloads compete with the LCP image [R 02 section 6].
- `fonts/inter-lira.woff2`: Inter subset containing only U+20BA, declared as `@font-face { font-family: "Inter Lira"; unicode-range: U+20BA; font-display: swap; }`. WP-02 must first test whether Figtree already renders ₺. The memlog says it does not, but Google's latin-ext range seems to cover U+20BA. If Figtree renders it, delete this file and say so in the README [R 01 section 1.2, not verified].
- Acceptance: the `brand.astro` specimen shows weights 560, 620, 640, 680, 720, 740 and 780 visibly distinct, plus Turkish glyphs and ₺. Check it in Chrome with Claude in Chrome, never Playwright (user rule).

### 5.4 Icons and flags (WP-02)

- `Icon.astro` takes `name` (a union type from `src/data/icons.ts` with the 81 names from R 01 section 6.4), `size` (default `1.15em`, matching the mock `.lucide` rule) and `class`. It renders inline SVG at build time with `aria-hidden="true"` unless a `label` is given. This removes the runtime `lucide.createIcons()` swap and the layout shift it causes [R 01 J14].
- The story player builds markup in JS, so it needs 7 icons (pause, play, maximize-2, x, send, chevron-left, chevron-right). They come from `<template id="cg-icons">`, emitted once by `StoryViewer.astro`, so they are not duplicated as JS strings.
- `Flag.astro` takes `code` (one of the 20 codes) and `variant: 'round' | 'chip'`. It renders the mock's own markup, `<span class="fi fis flag-round fi-{code}" aria-hidden="true"></span>` (destination tiles) or `<span class="fi fis cg-flag fi-{code}">` (ticker, strip), because mock CSS sizes and crops those classes (`.flag-round { width: 40px !important; ... background-size: cover }`, mock `index.html` line 428, and 3 `cg-flag` rules in `cg-extra.css`) [C#8]. An `<img>` would change the DOM and lose those rules (invariant 7). `src/styles/flags.css` vendors only the base `.fi`/`.fis` rules plus one `background-image: url(/flags/{code}.svg)` rule per code from flag-icons v7 (MIT licence, not re-checked: WP-02 confirms and keeps the licence notice in the file). It replaces the jsdelivr CSS [R 01 section 6.4].

### 5.5 Images (WP-03, WP-06)

- Every image goes through `astro:assets` `<Picture>` (avif + webp) with explicit width and height. `loading="lazy"` is the default. The LCP candidate gets `loading="eager" fetchpriority="high"` and a `<link rel="preload" as="image">` emitted through the layout's `lcpImage` prop (6.1).
- Missing `alt` fails the build. Decorative images use `alt=""`. The sample photos keep the mock's "Örnek görsel: ..." alt text on preview.
- **Sample photos** (23 Unsplash IDs in R 01 section 6.2) are downloaded once by WP-04 (the owner of `src/assets/samples/` and of the story seeds that reference them; this sentence said WP-06 before [C#9]) into `src/assets/samples/`, each file named `sample-<role>.jpg` so the hashed output keeps a `sample-` prefix that `check-placeholders.mjs` can find (Astro keeps the source basename in `/_astro/` names, [I] not verified), at the sizes used (720x1280 slides, 200x200 rings, 240x300 cards, 420x300 reviews, 72x72 and 96x96 avatars). They are referenced only from `isSample` story and review data, so the production build never ships them (D5). Generic country scenery may stay in production only if the client approves stock photos (open question Q16).

### 5.6 Brand assets (WP-03)

Copy from the live site, which is client-owned [R 01 section 6.1]:
- `campus-global-logo.png` (500x166) goes to `public/brand/campus-global-logo.png`.
- `Campus Global Logo Tek.png` (500x500) goes to `public/brand/logo-mark.png`.
- `icef-agency-badge-7081.jpeg` (650x762) goes to `public/brand/icef-agency-badge-7081.jpeg`.

Favicons are generated from `logo-mark.png` (32, 180, svg if a vector exists; TODO(client) ask for an SVG logo). `og/default.jpg` (1200x630) is a teal-50 card with the logo, built in WP-03 from the existing assets only. It contains no claims.

## 6. Layout and SEO component API

### 6.1 `BaseLayout.astro` (WP-03)

```ts
interface Props {
  seo: PageSeo;                       // see 6.2
  lcpImage?: { src: string; type?: 'image/avif' | 'image/webp'; media?: string };  // emitted as the FIRST <link rel=preload>
  page?: { program?: LineId; country?: string; who?: 'student' | 'parent' };    // preselects forms (replaces window.CG_PAGE)
  stories?: StoryRef[];               // rail + viewer data for this page (replaces window.CG_STORIES)
  chrome?: { topbar?: boolean; mbar?: boolean; viewer?: boolean };   // topbar/mbar default true; viewer defaults to stories.length > 0 [C#23]
}
```

Render order:
1. `<html lang="tr">` and `<head>`.
2. In the head: charset, `viewport` = `width=device-width, initial-scale=1, viewport-fit=cover`, `color-scheme` = `only light`, the LCP preload (if any), then `<Font cssVariable="--font-figtree" preload={[{ subset: 'latin', style: 'normal' }]} />` from `astro:assets`, `<SeoHead>`, `theme-color #ECFAF7`, icons and the manifest. **`<Font>` is required**: it is the component that emits the `@font-face` CSS of the Fonts API, so without it Figtree never loads. Its `preload` prop takes `true` or an array of `{weight?, style?, subset?}` filters; the filter above gives the single latin preload of 5.3 (props read in `node_modules/astro/components/Font.astro` and `dist/assets/fonts/core/filter-preloads.js` [C#3]; the exact files it preloads are checked by the WP-02 build).
3. `<body>`: `SkipLink`, `TopBar`, `Header`, `MobileMenu`, `<main id="main"><slot/></main>`, `Footer`, `StickyBar`, `WhatsAppSheet`, `ConsentBanner` (WP-13, stubbed by WP-03 like the chrome files) [C#23], `StoryViewer` (shell, only when the page has stories; `chrome.viewer` defaults to `stories.length > 0`), then a single `<script>` that imports `src/scripts/boot.ts`.
4. Page config is emitted as `<script type="application/json" id="cg-page">{...}</script>`, read by `boot.ts`. There are no globals.

The mock ribbon (C02) and the `| Yön C: Hikâye` title suffix are not ported [R 01 C02].

### 6.2 `PageSeo` and `resolveSeo()` (`src/lib/seo.ts`, WP-03)

```ts
export interface PageSeo {
  title: string;                // <=60 incl. brand suffix; format "{Topic}: {qualifier} | Campus Global"
  description: string;          // 70..155
  path: string;                 // '/dil-okullari/malta/' (must match ^/([a-z0-9-]+/)*$)
  type?: 'website' | 'article';
  pageType?: 'WebPage' | 'CollectionPage' | 'ContactPage' | 'AboutPage';
  noindex?: boolean;            // forced true on preview builds
  ogImage?: string;             // default site.ogImage
  breadcrumb?: Array<[name: string, path: string]>;   // first ['Ana sayfa','/'], last item path === path
  publishedAt?: Date; modifiedAt?: Date;
  jsonld?: object[];            // extra nodes from the template (Service, FAQPage, WebApplication, LocalBusiness, Article)
}
export function resolveSeo(entry: PagesEntry, overrides?: Partial<PageSeo>): PageSeo;  // override > frontmatter > defaults
export function canonical(path: string): string;   // new URL(path, site.url).href, asserts trailing slash
```

The rules are applied at build time with `throw` (so `astro build` fails): title length, description length, path regex, last breadcrumb item equals the path, no U+2014. These are the same as AG `meta-dogrula.mjs` lines 16-34 [R 02 section 1.2]. Uniqueness is checked across pages by `check-seo.mjs` after the build.

### 6.3 `SeoHead.astro` (WP-03)

Props: `{ seo: PageSeo }`. Emits exactly the AG head set [R 02 section 1.1]:

```
<title>{seo.title}</title>
<meta name="description" content={seo.description}>
<link rel="canonical" href={canonical(seo.path)}>
<meta name="robots" content={noindex ? 'noindex,follow' : 'index,follow,max-image-preview:large'}>
<meta property="og:type" content={type}> og:locale tr_TR, og:site_name "Campus Global", og:title, og:description, og:url, og:image (absolute)
<meta name="twitter:card" content="summary_large_image">
<JsonLd graph={buildGraph(seo)} />
```

No hreflang (single language) [R 02 section 1.1]. On preview builds `noindex` is forced, because the canonical still points at the production host (`SITE_URL` stays the production origin on preview too, so the gate checks real canonicals). `X-Robots-Tag` in `_headers` and `Disallow: /` back this up (13.1).

### 6.4 `JsonLd.astro` and `src/lib/jsonld.ts` (WP-03)

`JsonLd.astro` takes `{ graph: object }` and renders `<script type="application/ld+json" set:html={JSON.stringify(graph).replace(/</g, '\\u003c')} />`.

`jsonld.ts` exports pure builders with AG's `@id` scheme [R 02 section 1.5], origin `https://campusglobal.com.tr`:

| Builder | `@id` | Emitted on | Key fields |
|---|---|---|---|
| `organization(compact?)` | `/#organization` | full on `/`, compact (`@id`, name, url, logo) on every other page [I, R 02 section 0.4] | name "Campus Global", url, logo ImageObject (`/brand/logo-mark.png` 500x500), email, telephone `+90 212 909 20 34`, `sameAs` (only non-null social links), `areaServed` Türkiye, `department` (only verified offices). Never `aggregateRating` |
| `website()` | `/#website` | `/` | url, name, `inLanguage` `tr-TR`, publisher ref. **No potentialAction** |
| `webPage(seo)` | `{url}#webpage` | every page | `@type` from `seo.pageType`, name, description, isPartOf, breadcrumb ref, `dateModified` when known |
| `breadcrumb(items)` | `{url}#breadcrumb` | every page with 2+ items | `ListItem` with `position`, `name`, `item` as an absolute URL string (AG `jsonld.mjs` shape, not the AG Astro skeleton's) |
| `service(page)` | `{url}#service` | T02/T04/T07 line and country pages | name (last crumb), `serviceType` "Yurtdışı eğitim danışmanlığı", provider ref, `areaServed` Türkiye |
| `faqPage(items)` | `{url}#faq` | only where `<Faq>` renders the same items visibly | Question / acceptedAnswer text equals the visible text |
| `webApplication(tool)` | `{url}#app` | tool pages | `applicationCategory` `EducationalApplication`, `operatingSystem` Any, `isAccessibleForFree` true |
| `localBusiness(office)` | `/ofisler/{slug}/#office` | office page, only if `verified && address` | PostalAddress, geo (if known), `openingHoursSpecification`, `parentOrganization` ref |
| `article(page)` | `{url}#article` | guides (T09) | headline, dates, author Person (consultant) or the Organization ref until real authors exist. A consultant appears as `author` only if they wrote the text; a reviewer goes in the visible byline only (AG byline rule, R 02 section 1.3) [C#21] |
| `itemList(items)` | `{url}#list` | hubs and indexes with visible tile or card lists: T02, T03H, T10H (`/araclar/`), T11H (`/ofisler/`) [C#13] | `ListItem` with `position`, `name`, absolute `url`, built from the same array the template renders; only built routes. R 04 section 2.1 lists ItemList for these templates; the plan had no builder for it |

`check(graph)` returns problems for: LocalBusiness without name and address, malformed breadcrumb items, Article without headline, any `aggregateRating`, `review` or `potentialAction`, any FAQ question not found in the page HTML (checked post-build). Port of `jsonld.mjs` lines 164-173 [R 02].

## 7. Content collections (zod) and data files

`src/content.config.ts` (WP-04) uses `defineCollection`, `reference` from `astro:content`, `glob` and `file` from `astro/loaders`, and `z` from `astro/zod`. All three are exported by the installed Astro 7.4.4 [R 04 section 4]. The `schema: ({ image }) => ...` form matches `SchemaContext = { image: ImageFunction }` in `node_modules/astro/dist/content/config.d.ts` [C#1]; the file itself has not been compiled yet.

**Zod 4 rule** [C#1]: Astro 7.4.4 ships zod 4.6.7. In Zod 4, `.default(x)` returns `x` as is without parsing it, so `z.object({ faqs: z.array(...).default([]) }).default({})` yields `sections: {}` with `faqs` undefined (tested in the scratchpad with the installed zod: output `{"sections":{}}`). Use `.prefault({})` wherever an object default must still apply its inner defaults (output `{"sections":{"faqs":[]}}`). `z.string().url()` still works in zod 4 (tested) but `z.url()` is the current form.

```ts
const lineId = z.enum(['dil','uni','yl','lise','yaz','sertifika','ws','wt','sinav','rehber','arac']);
const template = z.enum(['T01','T02','T03','T03H','T04','T05','T06','T07','T08','T09','T10','T10H','T11','T11H','T12','T13']);
const path = z.string().regex(/^\/([a-z0-9-]+\/)*$/);

const pages = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/pages' }),
  schema: ({ image }) => z.object({
    path,                                            // canonical route, trailing slash
    template,
    title: z.string().max(60),                       // full <title> incl. " | Campus Global"
    description: z.string().min(70).max(155),
    h1: z.string().min(10).max(90),
    lead: z.string().max(220),
    pill: z.string().optional(),                     // hero pill, e.g. "Üniversite · Lisans"
    line: lineId.optional(), country: z.string().optional(), city: z.string().optional(),
    breadcrumb: z.array(z.tuple([z.string(), path])).min(1),
    priority: z.enum(['P0','P1','P2']), phase: z.enum(['1','2','3']),
    legacyPaths: z.array(path).default([]),          // feeds redirects.json
    mergedFrom: z.array(z.object({ path, anchor: z.string() })).default([]), // birlestir: anchor must exist in body
    updatedDate: z.coerce.date(), publishedDate: z.coerce.date().optional(),
    author: reference('consultants').optional(), reviewer: reference('consultants').optional(),
    sources: z.array(z.object({ name: z.string(), url: z.string().url(), accessed: z.coerce.date() })).default([]),
    noindex: z.boolean().default(false),
    dataGaps: z.array(z.string()).default([]),       // non-empty => preview only
    sections: z.object({                             // order is fixed by the template; flags + data only
      facts: z.array(z.object({ value: z.string(), label: z.string(), gap: z.string().optional() })).max(4).optional(),
      chooser: z.object({ question: z.string(), options: z.array(z.object({
        icon: z.string(), name: z.string(), hint: z.string(), detail: z.string() })).min(2).max(6) }).optional(),
      destinations: z.array(z.object({ country: reference('countries'), line: lineId })).optional(),
      topics: z.object({ title: z.string(), items: z.array(z.object({
        icon: z.string(), title: z.string(), body: z.string(), checks: z.array(z.string()).default([]) })) }).optional(),
      process: z.object({ variant: z.enum(['basic','full']).default('basic'),
        steps: z.array(z.object({ label: z.string(), studentQ: z.string(), studentA: z.string(),
          parentQ: z.string(), parentA: z.string(), output: z.string().optional() })).min(4).max(5) }).optional(),
      costs: z.object({ title: z.string(), rows: z.array(z.object({ label: z.string(), note: z.string().optional(),
        value: z.string().nullable(), gap: z.string().optional() })), footnote: z.string().optional() }).optional(),
      faqs: z.array(reference('faqs')).default([]),
      related: z.array(path).max(4).default([]),
      stories: z.array(reference('stories')).max(8).default([]),
    }).prefault({}),                                  // NOT .default({}): see the Zod 4 rule above [C#1]
    headTerm: z.string().min(3).nullable().default(null), // the one search head term this URL owns (null only for utility/legal pages); non-null values unique across pages (check-seo) [C#21]
    ogImage: image().optional(),
  }),
});

const faqs = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/faqs' }),
  schema: z.object({ q: z.string(), a: z.string(), scope: z.array(z.string()),
    source: z.enum(['live','new']), reviewed: z.boolean().default(false), updated: z.coerce.date().nullable() }),
});

const offices = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/offices' }),
  schema: ({ image }) => z.object({
    slug: z.enum(['istanbul','ankara','izmir','bursa','antalya','adana']),
    cityName: z.string(), district: z.string().nullable(), isHeadquarters: z.boolean().nullable(),
    address: z.object({ street: z.string(), postalCode: z.string().nullable(), locality: z.string(), region: z.string() }).nullable(),
    geo: z.object({ lat: z.number(), lng: z.number() }).nullable(),
    phone: z.string().nullable(), openingHours: z.array(z.object({ days: z.array(z.string()), opens: z.string(), closes: z.string() })).nullable(),
    mapUrl: z.string().url().nullable(), googleBusinessUrl: z.string().url().nullable(),
    photo: image().nullable(), consultants: z.array(reference('consultants')).default([]),
    mapPin: z.object({ left: z.number(), top: z.number(), label: z.enum(['t','b','l']) }),  // mock C12 pin positions
    verified: z.boolean().default(false),
  }),
});

const stories = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/stories' }),
  schema: ({ image }) => z.object({
    key: z.string(), sub: z.string(), place: z.string(), flag: z.string(),
    formProgram: lineId, formCountry: z.string().nullable(), parent: z.boolean().default(false),
    slides: z.array(z.object({ img: image(), alt: z.string(), kicker: z.string(), title: z.string(), text: z.string(), end: z.boolean().default(false) })).min(1),
    card: z.object({ quote: z.string(), byline: z.string() }).optional(),
    consent: z.object({ written: z.boolean(), date: z.coerce.date().nullable(), ref: z.string().nullable() }),
    isSample: z.boolean().default(false),
  }),
});

const consultants = defineCollection({ loader: glob({ pattern: '*.json', base: './src/content/consultants' }),
  schema: ({ image }) => z.object({ slug: z.string(), name: z.string(), title: z.string(), photo: image().nullable(),
    bio: z.string(), offices: z.array(reference('offices')).default([]), sameAs: z.array(z.string().url()).default([]) }) });

const exams = defineCollection({ loader: glob({ pattern: '*.json', base: './src/content/exams' }),
  schema: z.object({ slug: z.string(), name: z.string(), officialUrl: z.string().url().nullable(),
    cgOffersCourse: z.boolean().nullable(), cgOffersMock: z.boolean().nullable(), relatedLines: z.array(lineId) }) });

const priceMatrix = defineCollection({ loader: glob({ pattern: '*.json', base: './src/content/priceMatrix' }),
  schema: z.object({ country: z.string(), city: z.string(), school: z.string(), course: z.string(),
    weeksMin: z.number().int(), weeksMax: z.number().int(), pricePerWeek: z.number().positive(),
    currency: z.enum(['EUR','GBP','USD','CAD','AUD']), accommodation: z.array(z.object({ type: z.string(), perWeek: z.number() })).default([]),
    extraFees: z.array(z.object({ name: z.string(), amount: z.number() })).default([]),
    fxPolicy: z.string(), validFrom: z.coerce.date(), validUntil: z.coerce.date(), source: z.string() }) });

const countries = defineCollection({ loader: file('./src/data/countries.json'),
  schema: z.object({ id: z.string(), nameTr: z.string(), flag: z.string(), hasPillar: z.boolean(), summary: z.string().nullable() }) });

const countryLines = defineCollection({ loader: file('./src/data/countryLines.json'),
  schema: z.object({ id: z.string(), country: reference('countries'), line: lineId,
    status: z.enum(['confirmed','conditional','none']), path, legacyPath: path.nullable(), phase: z.enum(['1','2','3']) }) });

const lines = defineCollection({ loader: file('./src/data/lines.json'),
  schema: z.object({ id: lineId, title: z.string(), navLabel: z.string(), icon: z.string(), hubPath: path,
    legacyHubPath: path.nullable(), whatsappLine: z.enum(['dil','uni','sinav','genel']), navOrder: z.number(), inMoreMenu: z.boolean(),
    mockKey: z.string().nullable() }) });          // mock data-program / STRIP key [C#30]

const cities = defineCollection({ loader: file('./src/data/cities.json'),          // [C#14] was in the tree but had no schema
  schema: z.object({ id: z.string(), country: reference('countries'), nameTr: z.string(), lines: z.array(lineId),
    phase: z.enum(['1','2']), intro: z.string().nullable(),
    weeklyPriceFrom: z.number().nullable() }) });   // derived from priceMatrix only, never typed by hand [R 04 section 4.5]

export const collections = { pages, faqs, offices, stories, consultants, exams, priceMatrix, countries, countryLines, lines, cities };
```

Gates, enforced in `src/lib/gates.ts` (WP-04) and called by templates:
- A `pages` entry with non-empty `dataGaps` is built on preview with a visible amber banner. On a production build it is skipped. Every link to it from nav, tiles or related cards is also skipped, and `check-links` proves no link points at an unbuilt route.
- `countryLines.status !== 'confirmed'` means the destination tile is not rendered in production and the `kosullu` redirect resolves to the hub (12.1). Every seed row starts `conditional`, including the Phase 1 "P" cells, until the client confirms each line per country [R 04 section 4.4]. Because of this the production build would show no destination tiles at all. Open question Q5 must be answered before launch.
- `stories.isSample || !consent.written` means the entry is excluded from production.
- `faqs.reviewed === false` means the entry is excluded from production.
- `offices.verified === false` means the page is built with `noindex`, kept out of the sitemap and gets no LocalBusiness node [R 04 section 4.2].

Seed data (WP-04). Values only from R 04 section 5.1:
- `offices/*.json`: 6 files. Only `ankara.json` has an address (street exactly as the live site prints it, including the neighbourhood: `Barbaros, Tunalı Hilmi Cad. No:81 Yavuz İş Merkezi 5. Kat D:9` [R 04 sections 4.2 and 5.1; the earlier draft dropped "Barbaros,"] [C#15], postalCode `06660`, locality `Çankaya`, region `Ankara`). Its `verified` stays `false` until the client confirms phone and hours. Districts are taken from the live `/iletisim/` labels (Çankaya, Alsancak, Nilüfer, Konyaaltı, Seyhan). Istanbul's district is `null`, because "Merkez" may mean headquarters. Map pins come from R 01 C12.
- `countries.json` (25), `countryLines.json` (from the seed matrix in R 04 section 4.4, all `conditional`), `lines.json` (11 ids). `navOrder` and `inMoreMenu` follow the **mock C header** (Dil okulu, Üniversite, Yüksek lisans, Lise, Yaz okulu, Work & Travel, then "Diğer": Work & Study, Diploma & sertifika, Teach in USA, Sınav hazırlık [R 01 C04]), not the live header order of R 04 section 4.3, because invariant 7 rules the visible nav [C#30].
- `mock key map`: mock `data-program` / `CG_PAGE.program` values (`universite`, `yukseklisans`, ...) and `proof.py STRIP` keys (9) map to `lineId` in one table in `lines.json` (`mockKey`), so ported scripts and seeds do not guess [C#30].
- `stories/*.json`: the 8 homepage stories and about 20 inner keys from `gen-c/lib.py reg(...)`, all `isSample: true`, `consent.written: false`.
- `proof.ts`: per-line strip counters from `gen-c/proof.py STRIP` (9 keys), each with `isSample: true`.

`src/data/redirects.json` shape (WP-16), one row per live URL from R 04 Appendix A:

```json
{ "from": "/work-travel/sartlar/", "to": "/work-and-travel/sartlar/", "kind": "tasi", "status": 301, "condition": null, "fallback": "/work-and-travel/" }
{ "from": "/universite/kanada-uni/", "to": "/universite/kanada/", "kind": "kosullu", "status": 301,
  "condition": { "country": "kanada", "line": "uni" }, "fallback": "/universite/" }
```

Every row carries `fallback` (its line hub), also `tasi`, `birlestir` and `ayni` rows, for the gated-target rule in 12.1 step 1b [C#18].

## 8. Shared components (props)

Every component is a static `.astro` file unless it is marked "+script", which means a client module in `src/scripts/` bound to the component's root by a `data-cg="name"` attribute. Mock ids and classes are kept (invariant 7). The source column refers to R 01 component ids.

### 8.1 UI primitives (WP-02)

| Component | Props | Source |
|---|---|---|
| `Button` | `href?`, `variant: 'primary'|'soft'|'ghost'`, `size: 'sm'|'md'|'lg'`, `icon?`, `iconEnd?`, `id?`, `attrs?` (data-wa, data-ask, data-program) | mock `.btn .btn-primary .btn-soft .btn-lg .btn-sm` (min height 48, pill, red-600 + shadow) |
| `Pill` | `text`, `icon?`, `tone: 'teal'|'ink'` | `.pill`, `.cg-icef-pill` |
| `Ph` | `key: string`, `label: string` | `.ph` amber dashed chip `[veri: label]`. Preview: renders. Production: throws |
| `SampleBadge` | `short?: boolean` | the "örnek" chip, rendered only when the data is `isSample` |
| `Hl` | slot | `.hl` white line-box highlight |
| `Container` | `class?` | `mx-auto max-w-[1200px] px-5 md:px-8` |
| `Section` | `id?`, `labelledby`, `soft?: boolean`, `class?` | `section.section` or `section.soft-panel` with `aria-labelledby` |
| `Icon`, `Flag` | see 5.4 | |

### 8.2 Chrome (WP-05, WP-13)

| Component | Props | Notes |
|---|---|---|
| `SkipLink` | none | C01, `href="#main"`, "İçeriğe geç" |
| `TopBar` | none (reads `site`) | C03. ICEF text with `site.icef.iasId`, office count, "Veliler için" `data-parent-link`, phone, hours. Without a process section on the page the parent link goes to `/nasil-calisiyoruz/#veliler` instead of the mock's `/c-hikaye/#nasil-calisiyoruz` |
| `Header` | `current?: LineId` (+script `menu.ts`, `details-close.ts`) | C04. Logo `<img width=500 height=166 class="h-9 md:h-10 w-auto">`, desktop nav from `nav.ts` (6 items plus "Diğer" with Work & Study, Diploma & sertifika, Teach in USA (TODO(client) Q12: route exists only in Phase 2, so hide it until then), Sınav hazırlık), `aria-current="page"`, `#header-cta` |
| `MobileMenu` | `current?` | C05. Port `#mnav` as is (role=dialog, focus trap, scroll lock via `lock.ts`). `<dialog>` is not used, so the mock behaviour is kept exactly |
| `Breadcrumbs` | `items: [name, path][]` | C06, visible crumbs. JSON-LD comes from the same array |
| `Footer` | none | C18. 5-column grid, `data-hide-cta`. Branch rows come from `offices`. Social links render only when non-null. Legal links go to `/kvkk/` and `/cerez-politikasi/` (the mock's self-anchors are fixed) |
| `StickyBar` | none (+script `sticky.ts`) | C19 (WP-13). Ara, WhatsApp, "Ücretsiz danışmanlık" go to `#ucretsiz-danismanlik` or `/ucretsiz-danismanlik/` |
| `WhatsAppSheet` | none (+script `wa-sheet.ts`) | C20 (WP-13). 3 options from `whatsapp.ts`. An option with a `null` number falls back to the central line (open question Q3) |

### 8.3 Sections (WP-06)

| Component | Props | Source and notes |
|---|---|---|
| `Hero` | `variant: 'home'|'inner'|'contact'`, `eyebrow?`, `pill?`, `h1` (slot for `<Hl>`), `lead`, `micro?`, `trust: {icon,text}[]`, `railTitle`, `stories: StoryRef[]`, `cta: {label, href}`, `player?: boolean` | C07. Keep `aria-labelledby="hero-title"` and `h1#hero-title`. The phone photo-card row `.cg-hv` comes from stories (sample-gated); the hidden `.cg-hero-proof` duplicate is removed (D7) |
| `StoryRail` | `title`, `stories`, `addHref` | C08 (+script `rail.ts`). Ring thumbs are 200x200; the first 4 are eager, the rest lazy |
| `StoryViewer` | none | C09 shell: `#viewer` and `<template id="cg-icons">`. The player is a lazy module (10.2) |
| `ResultTicker` | `items: TickerItem[]` | C10, home only (+script `ticker.ts`). Production: rendered only with real items, so it is **absent at launch** (D5) |
| `LaneChooser` | `lanes: Lane[]`, `more: {label,href}[]` | C11 home (+script `chooser.ts`), with `form#soru` next to it |
| `SubChooser` | `question`, `options` | C11 inner `.poll[data-choices]` |
| `QuestionForm` | `program?`, `country?` | `form#soru.qbox` (WP-13 owns the form logic; WP-06 owns the markup) |
| `ProofPanel` | `counters`, `reviews`, `offices`, `icef` | C12 (+scripts `counters.ts`, `carousel.ts`, `reveal.ts`). The ICEF card and the map with 6 pins are real. Counters and reviews are sample-gated, so in production the panel shows only ICEF + map unless data exists. The visual stays the accepted v3 state [R 01 section 9.3 item 4] |
| `ProofStrip` | `line: keyof STRIP` | C16 inner strip, sample-gated. The ICEF pill always shows |
| `MiniProofBar` | none | C16 home. Only IAS #7081 is real; the other figures are sample-gated |
| `Process` | `variant: 'full'|'basic'`, `steps`, `withParentTab = true` | C13 (+scripts `process.ts`, `stepper.ts`, `assembly.ts` when `full`). Keep `#nasil-calisiyoruz`, the tabs, `.how-side` sticky, step marks SVG viewBox `84 72 332 356` and colours. Service-promise copy is TODO(client) Q9 |
| `StoryCards` | `stories` | C14 `#gidenler`, sample-gated, absent at launch without consented stories |
| `DestinationGrid` | `tiles: {country, line, href}[]`, `filter?: boolean` | C15 `#ulkeler` (+script `filter.ts` when filtered). Counts are computed at build time; tiles come only from `countryLines` rows with status `confirmed` (preview shows all with a "koşullu" badge) |

### 8.4 Content blocks (WP-08, WP-13)

| Component | Props | Source |
|---|---|---|
| `Facts` | `items: {value,label,gap?}[]` (4) | C21 `facts()` `dl.stats` |
| `TopicCards` | `title`, `items` | C21 `topics()` |
| `CostTable` | `title`, `rows`, `footnote`, `updated?` | C21 `costs()`. `value: null` renders `<Ph>`. Shows "Son güncelleme" when the page has prices |
| `Faq` | `items: {q,a}[]`, `id = 'sss'` | C21 chat-style native `<details>`. Returns the items to the template, which passes them to `faqPage()` so the visible text and the schema are the same data |
| `RelatedCards` | `paths: string[]` | C21 `related()`. Resolves titles from `pages`; an unbuilt path fails the build |
| `OfficeCards` | `offices` | `iletisim #ofisler`. An address shows only when `verified`, otherwise `<Ph>` on preview and "Adres bilgisi için arayın" plus the phone in production (copy TODO(client) Q2) |
| `LeadForm` | `program?`, `country?`, `who?`, `variant: 'full'|'calc'|'eligibility'|'office'`, `calcSlot?`, `office?` (the `office` variant adds a preselected office and a preferred-day field, R 03 section 7.1 P2 "F-ofis"; payload `form: "office"` already exists in 11.1) [C#16] | C17 `#ucretsiz-danismanlik` (WP-13). Real `<form method="post" action="/api/lead">` with hidden fields (11.2), working without JS |

## 9. Page templates and route generation

### 9.1 Templates (section order is fixed, from R 01 section 3)

| Template file | Template codes | Section order |
|---|---|---|
| `HomePage.astro` (WP-07) | T01 | Hero (8 rings, inline player at lg) > ResultTicker > LaneChooser + QuestionForm > ProofPanel > Process(full) > StoryCards > DestinationGrid(filter) > MiniProofBar > LeadForm. Order reviewed and kept by the user [R 01 section 3.1] |
| `LineHubPage.astro` (WP-08) | T02, T03H, T10H, T11H | Breadcrumbs > Hero(inner, 4 rings) > ProofStrip > Facts > SubChooser + QuestionForm > DestinationGrid > Process(basic) > CostTable > Faq > RelatedCards > LeadForm |
| `DetailPage.astro` (WP-08) | T03, T04, T05, T07 | Breadcrumbs > Hero > ProofStrip > Facts > SubChooser + QuestionForm > TopicCards (spec) > Process(basic) > CostTable > Faq > RelatedCards > LeadForm |
| `ContactPage.astro` (WP-07) | T13 `/iletisim/` | Breadcrumbs > Hero(contact) > ProofStrip(iletisim) > Facts ("Bize ulaşmanın dört yolu") > SubChooser ("Seni nasıl arayalım?") + QuestionForm > OfficeCards `#ofisler` > Faq > RelatedCards > LeadForm |
| `OfficePage.astro` (WP-11) | T11 | Not designed in the mock. It is assembled from existing blocks only: Breadcrumbs > Hero(inner, pill "Ofis · {city}", no rail) > Facts (address, phone, hours, online) > OfficeCards (single, wide) > Faq > LeadForm. No new visual language [I] |
| `PricePage.astro` (WP-15) | T06 | Not designed. Detail skeleton with CostTable promoted directly under Facts and the embedded PriceCalculator [I] |
| `ToolPage.astro` (WP-15) | T10 | Breadcrumbs > Hero(inner, no rail) > tool island in a `.lead-card` sticker frame > "Nasıl hesaplıyoruz" TopicCards > Faq > RelatedCards. The LeadForm is the tool's own `variant: calc|eligibility` |
| `GuidePage.astro` (WP-20) | T09 | Breadcrumbs > Hero(inner, no rail) > prose body (`prose.css` using mock tokens) > byline "Hazırlayan / Kontrol eden / Son güncelleme" > Faq > RelatedCards > LeadForm |
| `ExamPage.astro` (WP-20) | T08 | Detail skeleton without destinations |
| `UtilityPage.astro` (WP-07) | T12, T13 others | Breadcrumbs > Hero(inner, no rail) > prose > LeadForm (except `/kvkk/`, `/cerez-politikasi/`, `/tesekkurler/`). `/tesekkurler/` instead shows: what happens next, a WhatsApp follow-up button (same sheet), and "bu arada" links to 3 hubs and the tools, from existing blocks only (R 03 section 7.1 P5) [C#16] |
| `NotFoundPage.astro` (WP-07) | 404 | C22 shell with new copy (TODO(client) copy approval). H1 "Aradığın sayfayı bulamadık.", links to the 8 hubs, the phone and the WhatsApp button. noindex, no viewer |

Pages, templates and H1s: each template renders exactly one `<h1>` (in Hero). All other headings are h2/h3, as in the mock.

### 9.2 Routing

- `src/pages/[...slug].astro` (WP-08): `getStaticPaths()` returns every `pages` entry whose `template` is not owned by a dedicated page file (home, 404, contact, offices, tools, legal) and that passes the gates (section 7). `params.slug = path.slice(1, -1)`, with `undefined` for `/`. It picks the template component by code.
- Dedicated files own the rest (tree in section 3), so two WPs never write the same route. `prerenderConflictBehavior: 'error'` (4.1) turns any accidental overlap into a build failure [C#5].
- Template codes rendered by `[...slug].astro` whose template file belongs to another WP (`PricePage` WP-15, `GuidePage` and `ExamPage` WP-20) are created by WP-08 as stubs (`<!-- STUB: owned by WP-15 -->` rendering the DetailPage skeleton) so the route builds before the owner lands; the owner replaces the stub completely (same pattern as 15, WP-05) [C#23].
- Fixture entries (`src/content/pages/_fixtures/*.md`) are treated as loaded by the glob loader: a grep of `node_modules/astro/dist/content/loaders/glob.js` found no underscore exclusion (not proven by a build; WP-08 confirms), while page files under `src/pages/` do skip a leading `_` (`core/routing/create-manifest.js`, `if (name[0] === "_") continue`). Every fixture therefore carries `noindex: true` and `dataGaps: ['fixture']`, so production drops it [C#28].
- `src/lib/urls.ts` builds `routeIndex: Map<path, {title, template, built}>` from the same collection, plus the dedicated routes from a static list. `href(path)` throws if the path is not in the index. Components call `href('/dil-okullari/malta/')`, not raw strings.

### 9.3 Content files per line (one folder per WP)

`src/content/pages/` (D1 Option B paths; R 04 section 2.2 numbering):
- `core/` (WP-07): rows 1-8 (home is data only for SEO fields, layout in HomePage).
- `offices/` (WP-11): rows 9-15 (frontmatter only; office data in the `offices` collection).
- `pillars/` (WP-20): rows 16-21.
- `dil/` (WP-09): rows 22-34 and 40-46 (price pages 35-39 are owned by WP-15).
- `uni/` (WP-10): rows 47-58.
- `yl/` (WP-10): rows 59-68.
- `lise-yaz/` (WP-12): rows 69-81.
- `sert-ws-wt/` (WP-19): rows 82-97 and 99-101 (row 98 `/work-and-travel/fiyatlar/` is owned by WP-15).
- `sinav/` (WP-20): rows 102-108.
- `fiyatlar/` and `araclar/` (WP-15): rows 35-39, 98 and 109-111.
- `rehber/` (WP-20): rows 112-123.
- `conditional/` (WP-21): the 32 conditional pages, all with `dataGaps: ['line-confirmation']`.

Body copy rules for the migrated pages (statuses L and L+), from AG `YAZIM-KILAVUZU.md` [R 02 section 1.3]:
- The first paragraph answers the page question in 2-3 sentences.
- Every number has a `sources[]` entry. A number with no source is not written.
- No guarantee wording.
- No invented stories or statistics.
- At least 3 internal links to built routes.
- "sen" for students, "siz" for parents.
- A merged (`birlestir`) source page's substance lands under an `id` anchor listed in `mergedFrom`.
- Further AG rules that the first draft dropped [R 02 sections 1.3, 10 item 12] [C#21]: brand name at most 2 times in the body; FAQ 4 to 6 questions taken from the page's target keywords; length 1,100 to 1,800 words for guides (T09) and pillars (T03), and no T04/T07 body under 600 words of unique copy (`check-seo` warns, it does not fail); one head term per URL (`headTerm`, unique); a reviewer named in "Kontrol eden" is only ever the reviewer, never presented as the author of an AI-assisted draft.
- Cross-brand rule: a head term that Avrupa Göç's URL register already owns (for example "almanya dil okulu", R 02 lesson 17) is not targeted by a CG page until the user decides (Q23).
- Tool links: every `dil` page links to `/araclar/dil-okulu-fiyat-hesaplama/`, every `uni` and `yl` page links to `/araclar/uygunluk-kontrolu/` (R 03 section 4 item 5); `check-links` asserts it [C#21].

Live copy is the seed (the raw HTML that R 04 saved was in that session's scratchpad, so I assume it is gone [I]; WP-09, 10, 12, 19, 20 re-fetch each live URL with the same polite crawl). Rewriting happens in the C voice. No live `dateModified` is reused, because 123 pages share 2026-05-01 [R 04 section 0].

### 9.4 Mocked pages mapping (18 pages, D1 Option B)

| Mock file `MOCK/...` | Route | WP |
|---|---|---|
| `index.html` | `/` | WP-07 |
| `iletisim/` | `/iletisim/` | WP-07 |
| `dil-okullari/hub/`, `dil-okullari/malta/` | `/dil-okullari/`, `/dil-okullari/malta/` | WP-09 |
| `universite/hub/`, `universite/almanya/` | `/universite/`, `/universite/almanya/` | WP-10 |
| `yuksek-lisans/hub/`, `yuksek-lisans/abd/` | `/yuksek-lisans/`, `/yuksek-lisans/amerika/` | WP-10 |
| `lise/overview/`, `lise/abd/`, `yaz-okulu/ingiltere/`, `yaz-okulu/guvenlik/` | `/lise/`, `/lise/amerika/`, `/yaz-okulu/ingiltere/`, `/yaz-okulu/veli-rehberi/` | WP-12 |
| `sertifika/hub/`, `sertifika/kanada/`, `work-study/overview/`, `work-study/malta/`, `work-travel/overview/`, `work-travel/sartlar/` | `/sertifika/`, `/sertifika/kanada/`, `/work-and-study/`, `/work-and-study/malta/`, `/work-and-travel/`, `/work-and-travel/sartlar/` | WP-19 |

The copy, chooser options, facts, topics, process steps, cost rows and FAQ in each mock page are extracted into frontmatter. Use the generator inputs in `gen-c/pg_*.py`, which are cleaner than the HTML; `[veri: ...]` becomes `gap` keys. `/yaz-okulu/` has no mock: it uses LineHubPage with the "Başka ülkelerde de yaz okulu var" destinations title from the `yaz-okulu/ingiltere` mock.

## 10. Client JS and islands

### 10.1 Loading model

`BaseLayout` includes one `<script>` (an Astro-bundled module, deferred by nature) that imports `src/scripts/boot.ts`. `boot.ts` reads `#cg-page` JSON and, for each `[data-cg]` anchor present, loads the module of that name from `const modules = import.meta.glob('./*.ts')` (Vite lazy glob). A WP that adds `src/scripts/foo.ts` and `data-cg="foo"` needs no edit to `boot.ts`, so WP-06, WP-13 and WP-15 never touch the WP-05 file [C#11]. Vite code-splits each module into its own chunk. Pages without a ticker never download `ticker.ts`. The modules are ports of the mock code with the same DOM contracts (R 01 section 4 table):

| Module | Mock source | Anchor | Owner |
|---|---|---|---|
| `lock.ts` | HP 1361-1380 shared `layers` counter, `html.is-locked` | imported by menu, sheet, viewer | WP-05 |
| `menu.ts` | J2 (HP 1385-1403) | `#menu-btn`, `#mnav` | WP-05 |
| `details-close.ts` | J2b (HP 1399) | `details.nav-more` | WP-05 |
| `store.ts` (lib) | J3 (HP 1405-1436): program, country, who; CustomEvent `cg:select` | used by chooser, forms, viewer | WP-06 |
| `story-player.ts`, `viewer.ts` | J4-J7 (HP 1437-1655): `StoryPlayer` class, pause-reason `Set`, 5200 ms bars, hold 230 ms, viewer keys and trap | `#hero-player` (only when `matchMedia('(min-width:1024px)')` matches, then IO .35), `[data-story]` click | WP-06 |
| `rail.ts` | J8 | `#rail` | WP-06 |
| `process.ts`, `stepper.ts`, `assembly.ts` | J9, J16 (`cg-mobile.js`), J17 (`cg-process.js`) | `#nasil-calisiyoruz`, `[data-cgs-stepper]`, `.step-mark` | WP-06 |
| `chooser.ts` | J3 poll + J18 sub-choosers | `.poll` | WP-06 |
| `filter.ts` | J10 | `#ulkeler [data-filter]` | WP-06 |
| `ticker.ts`, `carousel.ts`, `counters.ts`, `reveal.ts` | J15 (`cg-extra.js`) | `[data-cg-marquee]`, `[data-cg-car]`, `[data-cg-count]` and plain `.stat-num` cells (auto-wrapped for count-up, regex in R 01 C14), `main > section`, chat messages `.thread .msg` (`cg-rv-msg` one by one), `[data-cg-watch]` (map pins drop, star pop, ring fill via `.is-in`) | WP-06 |
| `parallax.ts`, `ripple.ts` | J15 (`cg-extra.js` "Hero parallax" and "Button ripple" blocks, about lines 192-220) | `#hero-player` wrapper (desktop only, `scrollY*0.07` clamped 0-38 px), primary buttons | WP-06. Dropped by the first draft; the user rejected removing motion (R 01 section 9.3 item 2) [C#10] |
| (in `process.ts` + `store.ts`) | HP 1671-1692 and 1689 | `[data-parent-link]` (TopBar "Veliler için"), `a[data-who]`: switch process tab and form `who` to parent | WP-06 [C#10] |
| (in `viewer.ts`) | `storyAction` HP 1575 + site.js `askTarget()` patch | story CTA scrolls to `#ucretsiz-danismanlik` and reply to `#soru`; where `#soru` is absent (tool, guide, office, utility pages) it falls back to the full form, and where no form exists to `/ucretsiz-danismanlik/` | WP-06 [C#10] |
| `forms.ts` | J11 (HP 1706-1750) validation + real submit | `#soru`, `#lead-form`, `[data-lead]` | WP-13 |
| `sticky.ts` | J13 (HP 1782-1792) | `#mbar`, `[data-hide-cta]`, `#hero-cta`, `#header-cta` | WP-13 |
| `wa-sheet.ts` | J12 (HP 1751-1781) | `#wa-sheet`, `[data-wa]` | WP-13 |
| `attribution.ts` | `ag-lead.js` `captureAttribution` + CG `cg-ref-persist.js` | always (tiny) | WP-13 |
| `price-calc.ts`, `eligibility.ts` | AG T1 UX, live UniMatchTool | `[data-cg="price-calc"]`, `[data-cg="eligibility"]` | WP-15 |

Budgets (CI-checked in WP-18, values from the CG plan quoted in R 02 section 10 item 10): JS on the home page at most 80 KB gzip in total (initial plus lazy-on-view); LCP image at most 120 KB; LCP at most 2.5 s and CLS at most 0.1 in Lighthouse mobile lab on 4 templates.

### 10.2 Fixes while porting (no visual change)

- Reveal flash [R 01 section 9.1 item 6]: the server adds the `.cg-rv` class inside `@media (prefers-reduced-motion: no-preference)` through a `html.cg-js` class set by a 1-line inline script in the head (the same pattern as the mock's `cg-js` script at HP line 484). Without JS nothing is hidden.
- The player builds markup from `<template>` clones instead of HTML strings with `<i data-lucide>`.
- `window.CG_PAGE` and `window.CG_STORIES` are replaced by the `#cg-page` JSON (stories are serialised from the collection with image URLs resolved by `getImage()`).
- The IntersectionObserver polyfill stub from `site.js` is dropped (baseline browsers have it) [I].

## 11. Tools: lead platform, sticky bar, WhatsApp, calculators

### 11.1 Lead client `src/lib/lead/client.ts` (WP-13)

Port of AG `ag-lead.js` with CG changes [R 03 sections 3.3-3.5, 7.1 P1]:
- `safeStorage()` wrapper probed with `getItem` (copied as is).
- `lead_id = crypto.randomUUID()` with fallback `l-<ts36>-<rand>`.
- **Server-first delivery**: `fetch('/api/lead', {method:'POST', headers:{'Content-Type':'application/json'}, body, keepalive:true})`. On 2xx it navigates to `/tesekkurler/?f=<form>` and pushes `generate_lead` only after consent (11.6). On failure it shows an inline error with the phone and WhatsApp buttons, puts the lead in the `cg-lead-queue` (max 20, 7 days, 5 tries) and retries on the next load. No WhatsApp-first completion.
- Attribution: first touch is stored in localStorage for 30 days, last touch in sessionStorage. Keys `utm_source, utm_medium, utm_campaign, utm_term, utm_content, gclid, gbraid, wbraid, fbclid, ttclid, msclkid`, plus `influencer_ref` from `?ref=`, `?influencer=` or `?utm_ref=` (sanitised `^[a-zA-Z0-9À-ɏ._-]{1,80}$` as in `cg-ref-persist.js`), `landing_page`, `referrer`. Whether storing attribution before consent is acceptable under KVKK is a legal question (Q7). Until it is answered, attribution stays in sessionStorage only.

Payload (the proxy maps it to the CRM shape once the contract is known):

```json
{ "lead_id": "...", "created_at": "ISO", "site": "campusglobal.com.tr", "form": "lead|soru|calc|eligibility|office",
  "placement": "home#ucretsiz-danismanlik", "page": { "path": "/dil-okullari/malta/", "template": "T04", "title": "..." },
  "fields": { "name": "...", "phone": "+905xxxxxxxxx", "program": "dil", "country": "malta", "who": "student|parent" },
  "calc": { "...": "tool state and result, only for calc/eligibility forms" },
  "consent": { "kvkk_notice_accepted": true, "kvkk_text_version": "TODO(client)", "accepted_at": "ISO", "marketing": false },
  "attribution": { "first": {}, "last": {}, "influencer_ref": null },
  "hp": "" }
```

### 11.2 Forms (WP-13)

- `LeadForm` and `QuestionForm` render real `<form method="post" action="/api/lead">` elements with hidden inputs `form`, `placement`, `page_path`, `template`, `lead_id` (filled by JS, server generates one if missing) and a honeypot `hp`. Without JS the Worker answers a form POST with a 303 to `/tesekkurler/`.
- Fields are exactly the mock's: name, phone (`type=tel inputmode=tel autocomplete=tel`, placeholder "05XX XXX XX XX"), program select (11 options from `lines`), country select (from `countries` plus "Henüz karar vermedim") and the KVKK checkbox. The commercial-message (İYS) checkbox is unchecked by default and appears only if the client wants marketing consent (Q7).
- Validation ported from mock `phoneOk`: strip non-digits, strip a leading `90` when there are 12 digits, strip a leading `0` when there are 11, then require 10 digits starting with 2-5. Errors show on blur or submit only, never prefilled. `aria-invalid` and the `-err` siblings are as in the mock [R 01 J11, C17].
- The labels' sen/siz switch via `data-l-student` / `data-l-parent` is kept.

### 11.3 `/api/lead` Worker (WP-14)

`worker/index.ts`: a `fetch` handler. `POST /api/lead` goes to `lead.ts`; every other request goes to `env.ASSETS.fetch(request)`. The `wrangler.jsonc` needs `main` and `assets.binding: "ASSETS"`, plus `run_worker_first: ["/api/*"]` (the option name is from my knowledge of Workers static assets and has not been verified against the docs; WP-14 checks it).

`lead.ts`:
1. Accept JSON or form-encoded bodies of at most 16 KB.
2. Reject a filled honeypot with a silent 200.
3. Validate name (2+ chars), phone (rule above) and `kvkk === true`.
4. Rate-limit per IP (simple, via the Workers Rate Limiting binding if the account has it; not verified).
5. Map the payload to the CRM body.
6. `POST` to `env.CRM_URL` with `Authorization: Bearer ${env.CRM_SECRET}` (secret through `wrangler secret put`, never in the repo). On a 5xx or timeout, retry twice with backoff (R 03 section 7.1 P3) before answering non-2xx, so the client queues the lead [C#17].
7. Return `{ok, leadId, duplicate}`.
8. **Fail closed in production** [C#17]: if `env.DEPLOY_ENV === 'production'` and `LEAD_MODE` is `sink` or unset, the Worker answers 503 and logs an error, so real leads are never silently dropped. `deploy:prod` also refuses to run unless the production config sets `LEAD_MODE` to `crm`, `make` or `both`.

Modes come from `env.LEAD_MODE`: `sink` (preview default: log only, return ok), `make` (forward to `env.MAKE_HOOK_URL` during migration), `crm`, and `both`. Optional Turnstile is behind `env.TURNSTILE_SECRET` (Q8).

### 11.4 Sticky bar and WhatsApp (WP-13)

- `StickyBar`: below 1024 px only (CSS `@media (min-width:1024px){.mbar{display:none}}`, never baked per viewport [R 03 section 3.7]). Ara is `tel:+902129092034`, WhatsApp opens the sheet, the CTA is red. It hides (`is-hidden`, translateY 115%) while any `[data-hide-cta]` is at least 15% visible, and on phones while `#hero-cta` is in view. `#header-cta` gets `.is-quiet` at the same time.
- `src/data/whatsapp.ts`: `{ dil: null, uni: null, sinav: null, veli: null, genel: null }`, each `{ number: string, label: string }` once known (Q3). `sinav` was missing although `lines.whatsappLine` uses it and R 03 section 3.8 / R 04 section 4.1 name a WA-sınav line [C#12]. The sheet's three visible options map to `dil`, `uni`, `veli`; `sinav` and `genel` are used for the page-code link of exam and general pages. The sheet shows the 3 mock options (Dil okulu ve yaz okulu; Üniversite ve yüksek lisans; Veli olarak bilgi almak istiyorum). The link is `https://wa.me/<number>?text=<encoded>` and the message includes a page code (for example `[DO-MALTA]`), built from `page.line` + `page.country`. While a number is `null`: on preview the option shows a `<Ph>` chip; in production it uses the only WhatsApp number seen live, `wa.me/902129092034` [R 03 section 3.8]. **That production fallback needs client confirmation that this number is on WhatsApp (Q3).**

### 11.5 Calculators and tools (WP-15)

| Tool | Route | Build | Data | Launch status |
|---|---|---|---|---|
| Dil okulu fiyat hesaplama | `/araclar/dil-okulu-fiyat-hesaplama/` + embedded on `/dil-okullari/{ingiltere,malta,irlanda,kanada}/fiyatlar/` and `/dil-okullari/fiyatlar/` | AG T1 UX rebuilt [R 03 section 2.1]. Chips for country, city, school ("any partner"), weeks, intensity and accommodation. Live total and weekly price appear before any personal data is asked. "Son güncelleme" plus `validUntil` are shown. The `calc` JSON is attached to the lead | `priceMatrix` (empty) | `dataGaps: ['price-matrix']`, so preview only until the matrix arrives (Q4) |
| Uygunluk kontrolü | `/araclar/uygunluk-kontrolu/` (301 from `/universite/hangi-universite/`) | Port of the live UniMatchTool logic and data from the minified bundle `UniMatchTool.BwbrVygQ.js` into `src/data/uniMatch.ts` (18 countries, 38 budget-gated entries) plus `eligibility.ts` vanilla. Result appears before personal data; events `eligibility_start` and `eligibility_complete` | Live copy (CG-owned) | Buildable now. Each country's text must be reviewed by an advisor (Q10) |
| Araçlar hub | `/araclar/` | `CollectionPage` + ItemList | | Buildable |
| NC calculator | `/universite/almanya/nc-puani/` (Phase 2) | Modified Bavarian formula with user-entered Nmax, Nmin and Nd, sourced (KMK) | none | Phase 2, not in this plan's WPs |

Each tool page uses `ToolShell` (breadcrumb, H1, intro, tool, "Nasıl hesaplıyoruz", sources, FAQ and related links, 300+ words of real text) and `WebApplication` JSON-LD [R 03 section 4]. The live UniMatchTool's timed popup form (10 s after the result, R 03 section 2.7) is **not** ported: it is not in mock C and would add a second form surface; the inline `variant: 'eligibility'` form is the only one [C#16].

### 11.6 Analytics and consent (WP-13, minimal)

No analytics or tag loads before consent. `src/scripts/consent.ts` provides a small banner with equal-weight "Kabul et" and "Reddet" buttons, styled with existing tokens (bottom sheet pattern, same as the WhatsApp sheet). It stores the choice and only then injects GA4/GTM if `env.PUBLIC_GA_ID` is set (TODO(client) Q11). Events go to `dataLayer` only after consent: `generate_lead` (server 2xx only), `form_start`, `form_error`, `whatsapp_click`, `phone_click`, `calculator_*`, `eligibility_*` [R 03 section 7.1 P7]. The banner is not in the mock, so its copy and look need user approval (Q11).

## 12. Redirects, sitemap, robots, headers

### 12.1 Redirect pipeline (WP-16)

Single source: `src/data/redirects.json`. It has 162 rows from R 04 Appendix A, and WP-16 parses them by script from that appendix, not by hand. `scripts/build-redirects.mjs` runs after `astro build` and is a port of AG `YAYIN/redirects.py` [R 02 section 4.2]. It does six things:
1. Resolve `kosullu` rows: if the `countryLines` row (country, line) is `confirmed` and the target page is built, the target is the new page; otherwise it is the `fallback` hub.
1b. **Gated targets** [C#18]: any `tasi` or `birlestir` row whose target is not built in this build (for example `/work-and-travel/fiyatlar/`, which carries `dataGaps: ['price-matrix']` and is skipped in production) is resolved to its line hub, logged as `gated` in the report, and re-resolved automatically once the page builds. An `ayni` row whose page is gated gets the same hub redirect, because otherwise a live URL would 404. Every row therefore stores a `fallback` (the line hub), not only `kosullu` rows. Without this step the production build fails at step 3 while any redirect target still has data gaps.
2. Drop `ayni` rows whose `from === to` and whose page is built. Those need no redirect; they are kept in the JSON for the audit, and the redirect tests expect **200** for them, not 301 (14, 13.1) [C#18].
3. **Fail** (exit 1) when a target is not `dist/<to>index.html`, when there is a chain (a target that is also a `from`), or when there is a loop.
4. Skip rows whose `from` is itself a built page.
5. Write `dist/_redirects` lines `from to 301`, plus the slashless twin of every redirect-only path (`/dil-okullari/hub  /dil-okullari/  301`) [R 02 section 8 item 19].
6. Write `dist/_redirects-report.md` with counts per kind.

Host rules that are not in `_redirects`: `www.campusglobal.com.tr/*` to `https://campusglobal.com.tr/$1` 301 as a Cloudflare Redirect Rule, and `http` to `https` through Cloudflare "Always Use HTTPS" (WP-17 runbook).

Known risks to test on preview (not verified): whether `_redirects` keeps query strings (needed for `ref` and `utm`), and whether slash normalisation by `html_handling` returns 307 instead of 301 [R 05 section 4 item 5]. Internal links and canonicals always use the slash, so the 307 only affects external slashless links. A redirect-only path gets an explicit 301 twin from step 5.

Merge rule: a `birlestir` row counts as done only when its target page has the `mergedFrom.anchor` id in its HTML. `check-links.mjs` verifies it. 15 rows point to hubs and are soft-404 risks [R 04 section 3.2].

### 12.2 Sitemap (WP-16)

`@astrojs/sitemap` with the filter and serialize functions from 4.1:
- Exclude `noindex` pages, unverified office pages, `dataGaps` pages, `/tesekkurler/`, `/404/` and `/brand/`.
- `lastmod` is set only from `updatedDate` and never from the build date.
- No changefreq or priority.
- On preview builds the sitemap is still generated, so the checks can run, but robots disallows everything.

### 12.3 `robots.txt` (`src/pages/robots.txt.ts`, WP-16)

Production:

```
User-agent: *
Allow: /
Disallow: /*?s=
Disallow: /api/
Sitemap: https://campusglobal.com.tr/sitemap-index.xml
```

The AI-crawler policy comment from AG is kept as a comment only (allow all; a business decision, Q13). Noindex pages are not disallowed, because the crawler must see the tag. Preview: `User-agent: *` + `Disallow: /`.

`llms.txt.ts`: generated from `pages` grouped by line, with the honest disclaimer that Google does not use it [R 02 section 5]. Optional and cheap.

### 12.4 `public/_headers` (WP-16)

```
/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  X-Frame-Options: SAMEORIGIN
/_astro/*
  Cache-Control: public, max-age=31536000, immutable
/flags/*
  Cache-Control: public, max-age=2592000
/brand/*
  Cache-Control: public, max-age=2592000
/fonts/*
  Cache-Control: public, max-age=31536000, immutable
/tesekkurler/*
  X-Robots-Tag: noindex
```

Preview builds append `/*` + `X-Robots-Tag: noindex, nofollow` (the same line the current `deploy.sh` writes [V]). A CSP is added after launch, once the third-party list is final [R 05]. `/fonts/*` covers the self-hosted `inter-lira.woff2` in `public/fonts/` (R 05 section 4 draft has the same rule; the first draft dropped it) [C#25]. `/fonts/inter-lira.woff2` must never change content under the same name; rename it if it is regenerated.

Single writer [C#19]: `public/_headers` (WP-16) is the only source. The preview append happens in `preview/deploy.sh` on the **copy** in `preview/dist/_headers`; `robots.txt` comes only from `robots.txt.ts` (it already emits `Disallow: /` when `DEPLOY_ENV=preview`), and `deploy.sh` asserts its content instead of writing it.

## 13. Deploy: preview and production

### 13.1 Preview on campusglobal.kadiray.com (WP-17)

Keep the existing Worker `campusglobal-onizleme` and its custom domain (`preview/wrangler.jsonc` [V]). Rewrite `preview/deploy.sh` to:
1. `cd` to the repo root and run `DEPLOY_ENV=preview SITE_URL=https://campusglobal.com.tr npm run verify`. `SITE_URL` stays the production origin, so canonicals and redirects are tested as they will ship; noindex is forced by `DEPLOY_ENV`.
2. Assemble `preview/dist/`: copy the Astro `dist/` to the root, then copy the mocks with `rsync` from `.../mockups/site/` into `preview/dist/` **excluding the hub `index.html` and the root `404.html`**, which go to `preview/dist/mocks/` together with `thumbs/`, and with the `_review.html` exclusion as today (D8). The mock tree has its own root `site/404.html` (checked by listing [C#19]); without the exclusion `rsync` would overwrite the Astro `404.html`. The hub's direction links are root-absolute (`/c-hikaye/` etc.) and its thumbnails relative (`thumbs/...`), so the move keeps both working (checked in `site/index.html` [C#19]). The existing link checker's `dist/thumbs/` assertion moves to `dist/mocks/thumbs/`.
3. Append `/*` `X-Robots-Tag: noindex, nofollow` to the copied `preview/dist/_headers`, and assert that `preview/dist/robots.txt` is `Disallow: /` (it is generated by `robots.txt.ts`, see 12.4) [C#19].
4. Run the existing em-dash and local-link check (keep its Python block), extended so Astro pages are checked against `preview/dist`.
5. Run `wrangler deploy` with the pinned `wrangler@4.151.1`.

Switch `wrangler.jsonc` `html_handling` to `force-trailing-slash`. A `main` entry for `/api/lead` is added **by WP-17** (owner of both wrangler files) when WP-14 lands, with `LEAD_MODE=sink`; WP-14 tests locally with its own `worker/wrangler.dev.jsonc` [C#23]. After `main` is added, re-run the header and redirect smoke below: whether `_headers` and `_redirects` still apply to responses that pass through the Worker script (`env.ASSETS.fetch`) is not verified [C#29]. The hub link to `/mocks/` replaces `/` in the review notes (memory file `campusglobal-site-redesign.md` must be updated by the orchestrator, not by a WP).

Smoke after each deploy:
- `python3 scripts/crawl-audit.py preview-urls.txt out.jsonl` against `https://campusglobal.kadiray.com`. Every page must return 200 and carry noindex. Note: the preview hostname differs from the canonical host by design.
- `node scripts/test-redirects.mjs --base https://campusglobal.kadiray.com`: every live path whose row resolves to a redirect returns 301 in a single hop to a 200 target, with the query string kept; the `ayni` paths whose page is built (up to 40) return **200** directly. The first draft said "all 162 must return 301", which is wrong for `ayni` rows [C#18].
- A Chrome check (Claude in Chrome) at 390x844 and 1366x768 for the touched templates.

### 13.2 Production (WP-17 prepares, launch is a separate user decision)

`wrangler.jsonc` at the repo root: the draft from R 05 section 4 (name `campusglobal`, custom domains apex and www, `force-trailing-slash`, `404-page`, `workers_dev: false`), plus `main: "worker/index.ts"` and the `ASSETS` binding. Secrets are `CRM_URL`, `CRM_SECRET`, `MAKE_HOOK_URL` and `TURNSTILE_SECRET`.

Launch checklist (from AG [R 02 section 7]):
- GSC domain property.
- Export 16 months of per-page data and re-check low-confidence 301s.
- Remove the preview noindex only on prod (`DEPLOY_ENV=production`).
- Submit the new sitemap plus a temporary sitemap of the old URLs.
- Bing WMT and IndexNow (`scripts/indexnow.mjs` with a CG key file).
- Run the 8-week monitoring with a rollback trigger at a persistent organic click drop above 40% in week 2 with no technical cause.
- Keep the Hostinger site intact for a 15-minute rollback (DNS switch back).
- First 72 hours: daily crawl of the full redirect table and the sitemap (`test-redirects.mjs`, `crawl-audit.py`), triage every 404/5xx; week 2: a persistent drop above 30% on the top-50 old URLs triggers a content and internal-link review (R 02 section 7) [C#27].
- After cutover, ask the client to rotate or disable the Make.com hook URLs that sit in the live site's public JS (R 03 sections 2.7 and 5); the new site only calls them server-side via `MAKE_HOOK_URL` [C#27].
- `LEAD_MODE` is `crm`, `make` or `both` in the production config (11.3 step 8), and one real test lead reaches the CRM before DNS moves [C#17].

Production deploy is not part of any WP below.

## 14. Verification scripts

All scripts are owned by WP-18, read `dist/` (or a base URL), print `OK` or `FAIL <file>: <reason>` lines, and exit 1 on any FAIL. They run in `npm run verify` (except the network ones).

| Script | Port of | Checks |
|---|---|---|
| `scripts/check-seo.mjs dist` | AG `meta-dogrula.mjs` lines 16-34 + `prerender.mjs` report fields [R 02 sections 1.2, 2] | For every `dist/**/index.html` (and `404.html`): `<html lang="tr">`; exactly 1 `<h1>`; title 25-60 chars (under 25 is a warning); description 70-155; unique title and description across indexable pages; canonical absolute, `https://campusglobal.com.tr`, trailing slash, no query, equal to the page's own path; robots meta present (`index,follow,max-image-preview:large` or `noindex,follow`); og:title, og:description, og:url and og:image present; every `<img>` has an `alt` attribute; no U+2014 in any `.html`, `.xml`, `.txt` or `.js` file; no `[veri:` text and no `cg-gaps` meta on a production build; no request to an external host in `src=`/`href=` of `link`/`script`/`img` (allow-list: none in production); **every built HTML file maps to a `routeIndex` entry**, so a stray dev, kitchen or fixture page in a production build fails (AG `meta-dogrula` coverage idea, R 02 tool 2) [C#21]; non-null `headTerm` values are unique (enforced at build time by `src/lib/urls.ts`, which throws while building `routeIndex`; nothing extra is emitted into the HTML) [C#21]; word-count warnings per 9.3. Writes `dist/_seo-report.json` with rows `{path, titleLen, descLen, h1, words, kb, jsKbGz}` (AG `_rapor.json` idea). |
| `scripts/check-jsonld.mjs dist` | AG `jsonld.mjs` `check()` lines 164-173 | Every `application/ld+json` parses. Exactly one graph per page; `#webpage` on every page; `#organization` full on `/`, compact elsewhere. No `aggregateRating`, `review` or `potentialAction`. Breadcrumb items have `position`, `name` and an absolute `item`, and the last item equals the canonical. Every FAQPage question text appears in the page's visible text. LocalBusiness has name and address. |
| `scripts/check-links.mjs dist` | AG link audit [R 02 section 7 item 7] | Every internal `href` resolves to `dist/<path>/index.html` or a file. No internal link without a trailing slash (except files). No link to a redirect source. Every `birlestir` target contains its `mergedFrom` anchor id. Orphan pages: every built indexable page has at least 1 inbound link. Sitemap URLs equal the set of indexable built pages exactly. Tool links per 9.3 [C#21]. **"Indexable" means production semantics** [C#20]: on preview every page carries a forced `noindex`, so the check would otherwise compare the sitemap with an empty set and always fail. `SeoHead` therefore emits `<meta name="cg-prod-robots">` with content `index` or `noindex` on preview builds only, and the checks read that tag when `DEPLOY_ENV=preview`. |
| `scripts/check-placeholders.mjs dist` | new | Preview: lists all `cg-gaps` keys per page into `dist/_gaps.json` (this is the client TODO report). Production: fails on any key, any `isSample` marker (`data-sample` attribute emitted by `SampleBadge`) and any image URL containing `/sample-` (built images live under `/_astro/` with a hash, so a `/src/assets/samples/` path never appears in `dist`; see the naming rule in 5.5) [C#9]. Also fails if `cg-prod-robots` or any other preview-only meta appears [C#20]. |
| `scripts/crawl-audit.py urls.txt out.jsonl` | AG `canli-denetim.py` unchanged, plus an assertion step [R 02 tool 7, ran on CG live with no changes] | Staging, preview and production crawls without JS: status 200, redirect chain length 0, canonical equals the final URL, 1 H1, JSON-LD types, word count. A `--assert` flag adds the exit code. |
| `scripts/serve-dist.py` | AG `YAYIN/serve.py` (44 lines) [R 02 tool 14] | Local production-like server: files only from dist, `/p` 301 to `/p/`, applies `dist/_redirects`, 404 otherwise. Extended for slashless twins. Used by `test-redirects.mjs` before any deploy. |
| `scripts/test-redirects.mjs --base URL` | AG redirect check [R 02 section 7 item 6] | For every row in `redirects.json`, request `from`, the slashless `from` and `from?utm_source=t&ref=x`. Redirect rows: expect 301, one hop, final 200, query kept. `ayni` rows with a built page: expect 200 on `from` and one 301 or 307 hop on the slashless form (307 is the known `html_handling` behaviour, R 05 section 4 item 5) [C#18]. Expected targets come from `dist/_redirects-report.md` of the same build, so preview and production (different gates) are each tested against their own resolution. |
| `scripts/lighthouse.mjs --base URL` | AG Lighthouse practice, CG plan budget | Lighthouse mobile lab on `/`, `/dil-okullari/malta/`, `/universite/`, `/iletisim/`. Budget: LCP at most 2.5 s, CLS at most 0.1, total JS at most 80 KB gz, LCP image at most 120 KB. Uses the `lighthouse` npm CLI with headless Chrome; this is not a browser test of the UI, so the Chrome-only rule is not affected [I, note for the user]. |

Visual and behaviour acceptance (manual, in the user's Chrome via Claude in Chrome, per user rule) for every template WP. Compare the Astro page with the mock file side by side at 390x844, 768x1024 and 1366x768:
- The section order matches.
- Spacing and radii are equal by eye.
- The phone first screen has one red CTA.
- The sticky bar hide rules work.
- The menu and sheet traps work with Esc.
- Forms open empty.
- `prefers-reduced-motion` gives the static state.

Differences are listed in the WP's hand-off note, not fixed by restyling.

## 15. Work packages (implementation task list)

Rules for every WP:
- A WP edits only the files it owns. If it needs a change in another WP's file, it writes a request in its hand-off note.
- Shared extension points are data files with one owner, or new files.
- Every WP ends with `npm run verify` green, or with the failures it cannot fix (outside its scope) listed.
- No commit unless the user asks (user rule, and the project is not a git repo yet [R 05]). WP-01 asks the user whether to `git init` first.
- Visual work is checked in Chrome via Claude in Chrome only.
- Each WP reports what it verified and what it did not.

Dependency graph, in short:
- Phase F (foundation, sequential): WP-01, then WP-02, WP-03 and WP-04 in parallel, then WP-05.
- Phase P (parallel after F):
  - Start together: WP-06, WP-13, WP-16 and WP-18. WP-18 and WP-16 can also start right after WP-01 and WP-04.
  - After WP-06: WP-08.
  - After WP-08: WP-07, WP-09, WP-10, WP-11, WP-12, WP-19 and WP-20 run in parallel. Content writing in WP-09/10/12/19/20 can begin right after WP-04, and only rendering waits for WP-08.
  - After WP-13: WP-14. After WP-08 and WP-13: WP-15.
- Phase R: WP-17 (preview deploy, can run early), WP-21 (conditional pages), WP-22 (release QA).

### Phase F: foundation

**WP-01 Config, tooling, core libs**
- Goal: a clean Astro 7 baseline without React, with config and helpers every other WP imports.
- Owns: `astro.config.mjs`, `package.json`, `package-lock.json`, `tsconfig.json`, `vitest.config.ts`, `.nvmrc`, `.gitignore`, `README.md` (runbook), `src/data/site.ts`, `src/lib/urls.ts`, `src/lib/format.ts`, `src/lib/placeholder.ts`. Deletes `components.json`, `src/components/ui/button.tsx` and `src/lib/utils.ts`.
- Deps: D2 accepted. Stop the running dev server first (`astro dev stop`; R 05 says pid 1397 was alive).
- Acceptance:
  - `npm ls react` is empty.
  - `npm run check` passes.
  - `npm run build` emits no `client.*.js`.
  - `trailingSlash` and `build.format` are set.
  - `urls.ts` unit check (`vitest run`, see 4.2 [C#22]): `href('/x')` throws, `canonical('/a/')` returns `https://campusglobal.com.tr/a/`.
  - `isProd` toggles with `DEPLOY_ENV`, and an invalid value (`DEPLOY_ENV=prod`) fails the build through the `envField.enum` schema [C#6].
  - Two pages emitting the same URL fail the build (`prerenderConflictBehavior: 'error'`, fixture test) [C#5].

**WP-02 Tokens, CSS port, fonts, icons, flags, UI primitives**
- Goal: the mock C look compiles at build time with self-hosted fonts and icons.
- Owns: `src/styles/global.css`, `src/styles/inner.css`, `src/styles/cg-extra.css`, `src/styles/flags.css`, `src/styles/prose.css`, `src/data/icons.ts`, `src/components/ui/*`, `public/flags/*`, `public/fonts/inter-lira.woff2`, `src/pages/dev/[page].astro` (moves the scaffold's `brand.astro` content there; the kitchen route renders WP-06's `src/components/dev/KitchenSink.astro`) [C#2]. WP-01 writes the fonts block of `astro.config.mjs` exactly as in 4.1. WP-02 verifies it. If the Fonts API fails, WP-02 switches to the `@fontsource-variable/figtree` fallback inside `global.css` and asks WP-01 to remove the fonts block.
- Deps: WP-01.
- Acceptance:
  - `brand.astro` shows every token, Figtree weights 560-780 visibly distinct, Turkish glyphs and ₺ (screenshot in Chrome).
  - The built CSS contains `--shadow-sticker`, `--shadow-lift` and `--ease-soft`.
  - `cg-extra.css` is the last stylesheet rule block and is unlayered (grep the built CSS).
  - No request to fonts.googleapis.com, unpkg or jsdelivr in `dist`.
  - Exactly one font preload.
  - The 81 icons render from `Icon`, and an unknown name is a type error.
  - The `<Font>` `@font-face` block is in the built HTML head, and the only font preload is the latin Figtree file [C#3].
  - The phone overrides of the unlayered `cg-extra.css` really win: at 390 px in Chrome, a soft-panel section's computed `padding-block` is 44 px and a `.section` is 44 px (not 56) [C#29].
  - Flags render round at 40 px on a destination tile, same as the mock, from `flags.css` with no jsdelivr request [C#8].
  - `/dev/brand/` exists on preview and is absent from a `DEPLOY_ENV=production` build [C#2].

**WP-03 Layout, SEO head, JSON-LD, brand assets**
- Goal: every page gets the AG meta set and a correct graph from one API.
- Owns: `src/layouts/BaseLayout.astro`, `src/components/seo/*`, `src/lib/seo.ts`, `src/lib/jsonld.ts`, `public/brand/*`, `public/og/default.jpg`, favicons, `public/site.webmanifest`.
- Deps: WP-01 (WP-02 for the CSS import only, so stub it if needed).
- Acceptance:
  - A test page built with `resolveSeo` emits the exact head of 6.3.
  - `node --test` on `jsonld.ts`: `check()` flags an injected `aggregateRating`, a SearchAction and a bad breadcrumb.
  - The preview build forces `noindex,follow`.
  - `lcpImage` renders as the first `<link rel=preload>` in the head.
  - `viewport-fit=cover` and `color-scheme only light` are present.

**WP-04 Content collections, seeds, gates**
- Goal: typed data for every later WP, with gates.
- Owns: `src/content.config.ts`, `src/lib/gates.ts`, `src/data/lines.json`, `src/data/countries.json`, `src/data/countryLines.json`, `src/data/cities.json`, `src/content/offices/*.json`, `src/content/stories/*.json` (sample set), `src/content/consultants/` (empty plus README), `src/assets/samples/*` (downloaded sample photos), `src/data/proof.ts` (WP-06 only reads it).
- Deps: WP-01.
- Acceptance:
  - `astro sync` and `astro check` pass.
  - A deliberately broken seed (title of 61 chars) fails the build.
  - A `pages` entry without `sections` still gets `sections.faqs`, `sections.related` and `sections.stories` as `[]` (proves `.prefault({})`, 7) [C#1].
  - The gates: an `isSample` story is absent from a `DEPLOY_ENV=production` test build and present on preview.
  - The office seed contains only the facts of R 04 section 5.1; `grep` finds no invented address.

**WP-05 Chrome: header, menus, footer, breadcrumbs, boot**
- Goal: shared chrome identical to the mock on all pages.
- Owns: `src/components/chrome/{SkipLink,TopBar,Header,MobileMenu,Footer,Breadcrumbs}.astro`, `src/data/nav.ts`, `src/data/footer.ts`, `src/scripts/boot.ts`, `src/scripts/lock.ts`, `src/scripts/menu.ts`, `src/scripts/details-close.ts`. Ownership hand-over: WP-03 creates `BaseLayout` with these imports already in place. It writes each chrome file (`chrome/*`, `story/StoryViewer.astro`) as an empty stub whose first line is `<!-- STUB: owned by WP-05 -->` (or WP-06 or WP-13 for their files). The owning WP replaces the stub completely. This is the only cross-WP write pattern allowed.
- Deps: WP-02, WP-03, WP-04.
- Acceptance:
  - Chrome side-by-side against `MOCK/index.html` header, top bar, menu and footer at 390, 1024 and 1366 px.
  - The menu traps focus, closes on Esc and on link click, and locks scroll.
  - `aria-current` is set on the current line.
  - Footer links point only at built routes (`check-links`).
  - With JS disabled the page is fully readable and the menu button is the only dead control (acceptable, same as the mock).
  - Note: `boot.ts` is also imported by `BaseLayout`, so WP-03 stubs it the same way.

### Phase P: parallel packages

**WP-06 Sections, story player, section scripts**
- Goal: all mock C sections as data-driven components with their behaviours.
- Owns: `src/components/sections/*`, `src/components/story/StoryViewer.astro`, `src/components/dev/KitchenSink.astro`, `src/lib/store.ts`, `src/scripts/{story-player,viewer,rail,chooser,process,stepper,assembly,filter,ticker,carousel,counters,reveal,parallax,ripple}.ts` [C#10]. Map path data comes from `.working/gen-c/extra/turkey_path.txt`, moved into `sections/turkey-path.ts`.
- Deps: Phase F.
- Acceptance:
  - A preview-only kitchen-sink component `src/components/dev/KitchenSink.astro` (owned here), served at `/dev/kitchen/` by WP-02's gated `dev/[page].astro`, renders every section with seed data. (The first draft named it `src/pages/_kitchen.astro`; Astro never routes a page file whose name starts with `_`, so that page would not exist [C#2].)
  - Counters, strip figures and the ticker ship their final text in the raw HTML (`curl` the built page and grep the numbers), and ticker clones are added by JS with `aria-hidden` [C#29].
  - Hero parallax (desktop), button ripple, chat-message reveal and map-pin drop match the mock; all are off under reduced motion [C#10].
  - Chrome side-by-side with the HP sections at 390 and 1366 px.
  - Story player behaviour: autoplay 5200 ms, hold-to-pause, the expand button opens the viewer, Esc returns focus, phones never request hero player images (Network panel).
  - Process tabs work with the arrow keys.
  - The phone stepper shows one step.
  - Reduced motion gives the static states.
  - Total section JS for the home set is at most 60 KB gz.

**WP-07 Home, contact, core and utility pages**
- Goal: Wave 1 conversion shell [R 04 section 6].
- Owns: `src/templates/{HomePage,ContactPage,UtilityPage,NotFoundPage}.astro`, `src/pages/{index,404,iletisim,ucretsiz-danismanlik,tesekkurler,kvkk,cerez-politikasi,nasil-calisiyoruz,hakkimizda}.astro`, `src/content/pages/core/*.md` (rows 1-8).
- Deps: WP-06, WP-08 (blocks), WP-13 (LeadForm; a stub is OK until it lands).
- Acceptance:
  - `/` matches `MOCK/index.html` section order and look at 390 and 1366 px. Sample blocks are visible on preview and absent in a production test build, where the page still looks complete: hero, chooser, ICEF + map proof, process, destinations, form.
  - `/iletisim/` matches `MOCK/iletisim/`.
  - `/404.html` is served with status 404 on preview.
  - `/kvkk/` and `/cerez-politikasi/` carry `dataGaps: ['legal-text']`.
  - `/tesekkurler/` is noindex and out of the sitemap, and shows the WhatsApp follow-up and "bu arada" links (9.1) [C#16].
  - Phone page length does not regress: at 390 px the preview home is within 5% of the mock C home height measured in the same Chrome session (memlog target about 9,252 px, R 01 section 9.2; the user called long mobile pages a problem, R 01 section 9.3 item 7) [C#29].
  - `check:seo` is green.

**WP-08 Line templates, content blocks, generic route**
- Goal: LineHub and Detail templates plus every content block, driven by `pages` frontmatter.
- Owns: `src/templates/{LineHubPage,DetailPage}.astro`, `src/components/blocks/{Facts,TopicCards,CostTable,Faq,RelatedCards,OfficeCards}.astro`, `src/pages/[...slug].astro`, `src/content/pages/_fixtures/*.md`. Creates the stubs of `PricePage`, `GuidePage`, `ExamPage` (9.2) [C#23].
- Deps: Phase F, WP-06.
- Acceptance:
  - Two fixture pages (`_fixtures/hub.md`, `_fixtures/detail.md`, preview only) render the 11-section skeletons of R 01 sections 3.2 and 3.3.
  - FAQ visible text equals the FAQPage JSON-LD (`check-jsonld`).
  - CostTable `null` values render `<Ph>`.
  - RelatedCards with an unbuilt path fails the build.
  - The fixtures are absent from a `DEPLOY_ENV=production` build [C#28].
  - Hub templates emit `itemList()` with the same items as the visible tiles (`check-jsonld`) [C#13].

**WP-09 Dil okulları line content (rows 22-34, 40-46) + FAQ seed**
- Goal: migrate and rewrite the language-school pages; seed the FAQ collection for all lines.
- Owns: `src/content/pages/dil/*.md`, `src/content/faqs/dil/*.json` (after the seed), `scripts/extract-live-faqs.py`. The seed step runs first, writes `faqs/<line>/` for all lines, and is a gate for WP-10/12/19/20, which then own their own `faqs/<line>/` folder (this removes five WPs editing one folder) [C#23].
- Deps: WP-04, WP-08 (WP-08 is only needed to render; writing content can start right after WP-04).
- Acceptance:
  - `/dil-okullari/` and `/dil-okullari/malta/` match their mocks.
  - All 20 pages build with titles at most 60 chars and descriptions in range.
  - Every migrated page has `legacyPaths`.
  - Merged pages (`/dil-okullari/ingiltere/` with `ingiltere-sehir` and `iskocya`) carry the anchors.
  - No price numbers anywhere (prices are `gap`).
  - The FAQ seed has 664 unique questions, `reviewed: false`.

**WP-10 Üniversite + yüksek lisans content (rows 47-68)**
- Goal: migrate 22 pages.
- Owns: `src/content/pages/uni/*.md`, `src/content/pages/yl/*.md`.
- Deps: WP-04, WP-08.
- Acceptance:
  - `/universite/`, `/universite/almanya/`, `/yuksek-lisans/` and `/yuksek-lisans/amerika/` match their mocks (with the D1 path remap).
  - The `birlestir` anchors exist (e.g. the `/yuksek-lisans/` hub carries 3 merged pages).
  - `check:seo` is green for these paths.

**WP-11 Offices (rows 9-15)**
- Goal: `/ofisler/` and 6 office pages with verified-only facts.
- Owns: `src/templates/OfficePage.astro`, `src/pages/ofisler/index.astro`, `src/pages/ofisler/[office].astro`, `src/content/pages/offices/*.md`, and `src/content/offices/*.json` after WP-04 hands the seeds over [C#23]. Office pages use `LeadForm variant="office"` [C#16].
- Deps: WP-04, WP-08.
- Acceptance:
  - Ankara shows the confirmed address.
  - Unverified offices are noindex and absent from the sitemap, with no LocalBusiness node.
  - Pin links from ProofPanel resolve.
  - The layout uses only existing blocks; screenshots are in the hand-off for user review (the template is not in the mock).

**WP-12 Lise + yaz okulu content (rows 69-81)**
- Owns: `src/content/pages/lise-yaz/*.md`.
- Deps: WP-04, WP-08.
- Acceptance:
  - `/lise/`, `/lise/amerika/`, `/yaz-okulu/ingiltere/` and `/yaz-okulu/veli-rehberi/` match their mocks. The veli-rehberi content-type change (the mock topic page becomes the parent guide) is flagged for the user.
  - The `/yaz-okulu/` hub carries anchors for its 3 merged pages (`etkinlikler`, `kampus`, `sinav`); `dil-genel` is a move (`tasi`), not a merge (R 04 row 75; the first draft said "4 merged") [C#31].

**WP-13 Lead platform: forms, sticky bar, WhatsApp sheet, consent**
- Goal: working conversion path on every page.
- Owns: `src/lib/lead/*`, `src/components/blocks/LeadForm.astro`, `src/components/chrome/{StickyBar,WhatsAppSheet}.astro`, `src/data/whatsapp.ts`, `src/scripts/{forms,sticky,wa-sheet,attribution,consent}.ts`. `QuestionForm` markup is owned by WP-06 and its submit by `forms.ts`.
- Deps: Phase F (WP-06 for QuestionForm markup, which can be parallel with an agreed DOM contract: ids `#soru`, `#q-name`, `#q-phone`, `#q-kvkk`, `#q-done`).
- Acceptance:
  - With JS off, a form POST to the WP-14 local dev handler 303s to `/tesekkurler/`.
  - With JS on: per-field errors only after blur or submit; `phoneOk` unit tests (`05321234567`, `+90 532 123 45 67` and `02129092034` pass; `1234` fails); the payload matches 11.1 with `calc` absent on plain forms; a failed send queues and retries on the next load (unit test with a mocked fetch).
  - `generate_lead` never fires before consent or before a 2xx.
  - The sticky bar hides at 15% visibility of `[data-hide-cta]` and while `#hero-cta` is in view (Chrome check at 390 px).
  - WhatsApp links carry the page code.

**WP-14 `/api/lead` Worker**
- Owns: `worker/index.ts`, `worker/lead.ts`, `worker/wrangler.dev.jsonc`, `worker/README.md`. It does not edit `wrangler.jsonc` or `preview/wrangler.jsonc` (WP-17) [C#23].
- Deps: WP-13 (payload contract). CRM contract (Q1) is needed for `crm` mode only.
- Acceptance:
  - `wrangler dev` local tests: valid JSON returns 200 `{ok, leadId}`; a filled honeypot returns 200 without forwarding; a missing KVKK returns 400; a form-encoded body returns 303.
  - Sink mode logs with the phone masked.
  - With `DEPLOY_ENV=production` and `LEAD_MODE` unset or `sink`, `/api/lead` returns 503 (fail closed) [C#17].
  - A mocked CRM that returns 502 twice then 200 gets exactly 3 attempts and the client sees 200 [C#17].
  - No secret appears in `dist/` or in the repo (grep).

**WP-15 Tools and price pages**
- Owns: `src/components/tools/*`, `src/templates/{ToolPage,PricePage}.astro`, `src/pages/araclar/*.astro`, `src/scripts/{price-calc,eligibility}.ts`, `src/data/uniMatch.ts`, `src/content/priceMatrix/` (empty plus a schema example in its README), `src/content/pages/fiyatlar/*.md` and `src/content/pages/araclar/*.md` (rows 35-39, 98, 109-111).
- Deps: WP-08, WP-13.
- Acceptance:
  - `/araclar/uygunluk-kontrolu/` reproduces the live tool's outcomes for 5 recorded answer sets. The live tool must be run by hand in Chrome to record the expected results.
  - The result appears before any personal data is asked.
  - The lead carries `calc`.
  - The price calculator and price pages build with `dataGaps: ['price-matrix']` (preview only) and compute correctly on a fixture matrix (unit test).
  - `WebApplication` JSON-LD is on the tool pages.
  - Each tool page has at least 300 words of visible text.

**WP-16 Redirects, sitemap, robots, headers, llms**
- Owns: `src/data/redirects.json`, `scripts/build-redirects.mjs`, `src/lib/sitemap-config.mjs`, `src/pages/robots.txt.ts`, `src/pages/llms.txt.ts`, `public/_headers`.
- Deps: WP-01, WP-04.
- Acceptance:
  - `redirects.json` has exactly 162 rows. A script diff against R 04 Appendix A is empty.
  - The build fails on an injected missing target and on an injected chain.
  - A production test build where `/work-and-travel/fiyatlar/` is gated resolves `/work-travel/butce-genel/` to `/work-and-travel/` and lists it as `gated` in the report, instead of failing (12.1 step 1b) [C#18].
  - `ayni` rows with a built page produce no `_redirects` line [C#18].
  - `_redirects` contains slashless twins.
  - The sitemap equals the set of indexable built pages (`check-links`).
  - Preview robots is `Disallow: /`.

**WP-18 Verification scripts**
- Owns: all `scripts/check-*.mjs`, `scripts/crawl-audit.py`, `scripts/serve-dist.py`, `scripts/test-redirects.mjs`, `scripts/lighthouse.mjs`, `scripts/indexnow.mjs`.
- Deps: WP-01 (it can start on fixtures before any page exists).
- Acceptance:
  - Each check has a fixture `dist` under `scripts/fixtures/`: one passing page and one failing page per rule. `node --test scripts/` is green.
  - `crawl-audit.py` runs unchanged against the live `https://campusglobal.com.tr/` (3 URLs) and the asserts trip on the known live defects (missing canonical on `/`).

**WP-19 Sertifika + work & study + work & travel content (rows 82-97, 99-101)**
- Owns: `src/content/pages/sert-ws-wt/*.md`.
- Deps: WP-04, WP-08.
- Acceptance:
  - The 6 mocked pages match.
  - `/work-and-travel/` merges `abd`, `guney` and `overview` with anchors.
  - The W&T fee, sponsor and calendar are `gap`.

**WP-20 Pillars, sınavlar, rehber (rows 16-21, 102-108, 112-123)**
- Owns: `src/templates/{GuidePage,ExamPage}.astro`, `src/content/pages/{pillars,sinav,rehber}/*.md`, `src/content/exams/*.json`.
- Deps: WP-04, WP-08.
- Acceptance:
  - Guides show the byline with `reviewer` empty (TODO(client)). Article author falls back to the Organization.
  - The 6 pillar pages carry `dataGaps: ['line-confirmation']`.
  - Exam pages emit no Course schema.

### Phase R: release

**WP-17 Preview deploy and production config**
- Owns: `preview/deploy.sh`, `preview/wrangler.jsonc`, `wrangler.jsonc` (production, not deployed), including the `main` / `ASSETS` binding / `run_worker_first` additions once WP-14 lands [C#23].
- Deps: WP-01 (it can deploy the foundation early; the deploy re-runs after each wave).
- Acceptance:
  - `https://campusglobal.kadiray.com/` serves the Astro home with `X-Robots-Tag: noindex, nofollow` (checked with `curl -I`).
  - `/mocks/` serves the review hub with its thumbnails, `/c-hikaye/` still serves the mock, and `/no-such-page/` returns 404 with the **Astro** 404 page, not the mock root 404 [C#19].
  - After the `main` Worker entry is added: `curl -I` on one redirect source still returns 301 and on one page still returns `X-Robots-Tag` [C#29].
  - `/robots.txt` is `Disallow: /`.
  - `test-redirects.mjs` passes against the preview.
  - The production `wrangler.jsonc` validates with `wrangler deploy --dry-run`.

**WP-21 Conditional pages (32)**
- Owns: `src/content/pages/conditional/*.md`.
- Deps: WP-09, WP-10, client answers to Q5.
- Acceptance:
  - Each page builds on preview with a "koşullu" banner.
  - Production builds include only `confirmed` pages, and `kosullu` redirects resolve to the hubs for the rest.

**WP-22 Release QA**
- Owns: `_bmad-output/planning-artifacts/astro-build/20-release-report.md` (a QA report for the user, not code).
- Deps: all.
- Acceptance:
  - `npm run verify` is green in production mode once the client data exists.
  - Lighthouse budgets are met on 4 templates.
  - A full crawl of the preview: 0 broken links, 0 chains.
  - One page per template passes the Schema.org validator and Google's Rich Results Test with no errors (manual, in Chrome) [C#29].
  - Keyboard-only pass in Chrome on home, one hub, one detail page and a tool: every control reachable, visible 3 px focus ring, menu, sheet and viewer traps release on Esc [C#29].
  - A Chrome pass on all 18 mocked routes at 390 and 1366 px.
  - The `_gaps.json` client list is empty or explicitly waived by the user.

## 16. Open content questions (TODO list for the client)

Nothing below may be guessed. Until a question is answered, the related value is `null`. The page shows a `[veri: ...]` chip on preview, and the production build blocks the feature. The `dataGaps` key in parentheses is what `_gaps.json` reports.

| Q | Question | Blocks | Key |
|---|---|---|---|
| Q1 | CRM contract for site leads: accepted body, `formSite` value for CG, dedupe key, rate limit, secret. Is Make.com kept during migration? [R 03 section 3.9] | WP-14 `crm` mode, go-live of forms | `crm-contract` |
| Q2 | Address, phone, hours, geo, photo and Google Business link for each office. Only Ankara's address is known. Is Istanbul the headquarters? Is Adana open? (The live home footer lists 5 branches, `/iletisim/` lists 6.) | office pages indexable, LocalBusiness, footer branch rows | `office-<slug>` |
| Q3 | WhatsApp: one number or one per topic (dil, uni, veli, genel)? Is `+90 212 909 20 34` on WhatsApp? Out-of-hours reply? | WhatsApp sheet production numbers | `whatsapp-lines` |
| Q4 | Language-school price matrix (school x city x weeks x accommodation, extra fees, FX policy, `validUntil`) and the CG service fee | calculator, 5 price pages, every `CostTable` value | `price-matrix` |
| Q5 | For each country and line: does CG really serve it? (Every `countryLines` row starts `conditional`, so without answers production shows no destination tiles and no conditional pages.) | DestinationGrid, pillars, 32 conditional pages, `kosullu` redirects | `line-confirmation` |
| Q6 | Real proof: student count, acceptance figures (if any, with method), Google rating and count per profile, at least 6 consented student stories (photo or video, quote, name, city, written consent) | ResultTicker, ProofPanel counters and reviews, ProofStrip, MiniProofBar figures, StoryCards, hero photo cards, story rings | `proof-*`, `stories` |
| Q7 | Legal: KVKK aydınlatma text and version id, cookie policy, explicit consent texts, İYS commercial-message consent (wanted or not), trade name, tax id, VERBIS, whether attribution may be stored before consent, and the retention note for the browser lead queue (`cg-lead-queue`, up to 7 days in localStorage, R 03 section 3.5) [C#26] | `/kvkk/`, `/cerez-politikasi/`, form consent, attribution persistence | `legal-text` |
| Q8 | Spam protection: is Cloudflare Turnstile acceptable on forms? | WP-14 option | `turnstile` |
| Q9 | Process copy promises (written contract, itemised budget, visa file check, arrival guide, "baştan yazılı, sonradan sürpriz yok"), the lead form's "Formu gönderince ne olur?" steps, and the live homepage claim "danışmanınız aynı gün döner" (R 04 section 5.1, unverified): confirm each, or give the real wording [R 01 C13, C17] [C#26] | Process section on every page | `process-claims` |
| Q10 | Advisor review of the uygunluk-kontrolu rules and the 38 country entries copied from the live tool | WP-15 production | `eligibility-review` |
| Q11 | GA4 / GTM / Meta ids, and approval of a consent banner (not in the mock) | analytics | `analytics` |
| Q12 | Teach in USA: offered? (Nav item in mock "Diğer"; no route in Phase 1) | nav item | `teach-in-usa` |
| Q13 | AI crawler policy (allow training bots or not) | robots comment | none (default allow) |
| Q14 | ICEF profile URL for IAS #7081 (only the generic directory link is live) | "Kaydı doğrula" link | `icef-profile` |
| Q15 | Social profiles (Instagram, YouTube, TikTok) and Google Business URLs | footer, `Organization.sameAs` | `social` |
| Q16 | Are stock photos acceptable for generic country scenery, or will the client supply photos? | images on detail pages | `photos` |
| Q17 | SVG logo source file (the PNG has a 62.5% transparent canvas) | favicon and OG quality | none |
| Q18 | Consultants for guide bylines (name, title, photo, bio), 2-3 minimum | GuidePage author and reviewer | `authors` |
| Q19 | Work & Travel: sponsor, 2027 calendar, fee; yaz okulu 2027 programmes, ages, supervision, insurance | W&T and yaz okulu pages | `wt-*`, `yaz-*` |
| Q20 | Exam prep: does CG teach courses or run mock exams in Turkey? | exam pages | `exam-offer` |
| Q21 | GSC access for the live property, to compare indexed URLs against the 162-row map before launch | redirect completeness | none |
| Q22 | Production DNS: is campusglobal.com.tr on (or can it move to) the same Cloudflare account as kadiray.com? | D3, production deploy | none |
| Q23 | Cross-brand keyword register: Avrupa Göç's SEO plan assigns head terms such as "almanya dil okulu" to avrupagoc.com, and both brands sell language-school and university routes (R 02 sections 8 item 17, 9, 10 item 13). Which brand owns which Germany (and Italy) head terms? A shared register (AG `02-sayfa-haritasi-ve-url-kaydi.csv` plus a `brand` column) is the proposed tool [C#26] | `headTerm` of `/dil-okullari/almanya/`, `/universite/almanya/` and its spokes | none (user decision) |
| Q24 | Malta is a P0 line country but not one of the 5 Phase 1 pillars (`/ulkeler/*`); add `/ulkeler/malta/`? (R 04 section 2.5) [C#26] | pillar set | none |

User decisions (not client data): **D1** route scheme (recommended B), **D3** hosting on Cloudflare Workers, **D4** lead endpoint via Worker proxy, **D8** move the mock hub to `/mocks/` on the preview domain, optionally **D6** process variant on inner pages, and the consent banner look (Q11).

## 17. Not verified in this plan

- I did not run any build, script or browser for this plan. Every number comes from reports 01-05 ([R]) or from the five files I read today ([V], section 0).
- The Astro Fonts API variable range syntax (`weights: ['300 900']`), the `image()` schema helper signature and the `file()` loader id handling in Astro 7.4.4 were not compiled. WP-01, WP-02 and WP-04 verify them. (Critic update: the range syntax, the `({ image })` schema context, `<Font preload>` filters, `envField`, `prerenderConflictBehavior` and the zod 4 `.default` behaviour were read or tested in `node_modules`; see section 18. None of it was compiled in a real Astro build.) [C#32]
- Workers static assets details: `run_worker_first`, `assets.binding`, query-string preservation in `_redirects`, whether slashless requests get 307 or 301, and whether a form POST through `env.ASSETS` behaves as expected. I took these from general knowledge and R 05 (docs only), not from a test.
- Whether Figtree lacks the ₺ glyph (the memlog and the Google subset range disagree).
- The package name for build-time Lucide icons in Astro and the flag-icons licence text.
- The inference that a compact Organization node on every page is better than AG's home-only node [R 02 section 0.4].
- JS budget feasibility: the mock home script is about 31.9 KB unminified plus about 16 KB in the extra files. I estimate it fits 60 KB gz for sections, but I did not measure it.
- The effort for the WPs was not estimated here. R 03 gives 88-127 h for the lead platform and the 2 tools alone; content rewrite effort for 123 pages was not re-assessed [R 04 section 7].
- Whether the raw live HTML saved by R 04 still exists (I assume it does not).
- The CRM body, the live UniMatchTool logic beyond the bundle reading in R 03, and any client fact beyond R 04 section 5.1.

## Critic review

Date: 2026-11-03. Role: completeness critic over this plan and reports 01-05. Read-only for every project file except this one.

Method and evidence. I read all six documents in full. I checked facts against the installed `node_modules` (read-only greps, plus one zod test script in the session scratchpad, not in the project): `zod/package.json` (4.6.7), `astro/package.json` (`"zod": "^4.6.6"`), `astro/dist/core/routing/create-manifest.js` (underscore rule, endpoint trailing slash), `astro/dist/content/config.d.ts` (`SchemaContext`), `astro/components/Font.astro` and `dist/assets/fonts/core/filter-preloads.js`, `dist/assets/fonts/types.d.ts` (weights range), `dist/config/entrypoint.d.ts` (`fontProviders`, `envField`, `getViteConfig`), `dist/env/schema.d.ts` (enum field), `dist/types/public/config.d.ts` (`prerenderConflictBehavior`). I read the mock C `index.html` lines 1-50, 100-110, 466-490 and 428/1060, `assets/cg-extra.js` (grep), the mock root listing and hub `index.html` links, and `preview/deploy.sh` + `preview/wrangler.jsonc`. I did **not** run `astro build`, any WP script, a browser or any network call. Labels below: **[V]** checked as just described, **[R]** taken from a report, **[I]** my inference.

### 18. Numbered fixes

Status "applied" means the plan body now carries the change, marked `[C#n]`.

**A. Conflicts with the installed Astro 7.4.4**

- Fix 1. **Zod 4 `.default({})` drops inner defaults** [V, applied in 7 and WP-04]. Astro 7.4.4 ships zod 4.6.7. A scratchpad test with that zod: `z.object({faqs: z.array(z.string()).default([])}).default({})` parsed `{}` to `{"sections":{}}`; `.prefault({})` gave `{"sections":{"faqs":[]}}`. The plan's `sections: ... .default({})` would have left `sections.faqs/related/stories` undefined on every page without a `sections` block, and the templates would read `undefined`. Now `.prefault({})`, with a WP-04 test.
- Fix 2. **`src/pages/_kitchen.astro` would never be built** [V, applied in 3, WP-02, WP-06]. `create-manifest.js` skips any page file or folder whose name starts with `_`. Replaced by `src/pages/dev/[page].astro` (WP-02) whose `getStaticPaths()` returns nothing in production; it serves `/dev/brand/` (old `brand.astro`, which had no exclusion mechanism) and `/dev/kitchen/` (WP-06 component).
- Fix 3. **`<Font>` was missing from the head** [V, applied in 6.1, WP-02]. The Fonts API only emits `@font-face` through `<Font cssVariable=... />` (`Font.astro` renders `<style set:html={data.css}>`). Added with `preload={[{ subset: 'latin', style: 'normal' }]}`, which matches the filter format in `filter-preloads.js`. The `weights: ['300 900']` range syntax is documented in `types.d.ts` lines 74-77, so the "not verified" note in 4.1 was softened (a build must still prove it).
- Fix 4. **`_redirects` location** [applied in D3]. D3 said `public/_redirects`; section 12.1 writes `dist/_redirects` after the build. A hand-written `public/_redirects` would be copied into `dist` and then overwritten, so D3 now says generated only.
- Fix 5. **Route collisions were only warnings** [V, applied in 4.1, 9.2, WP-01]. Astro 7.4.4 defaults `prerenderConflictBehavior` to `'warn'`. Set to `'error'` so an overlap between `[...slug].astro` and a dedicated page fails the build.
- Fix 6. **`DEPLOY_ENV` would not reach the code** [V export, applied in 4.1, 4.5, WP-01]. The plan read `import.meta.env.DEPLOY_ENV` "via `vite.define`" but the 4.1 config had no `define`. Replaced with Astro's `env.schema` and `envField.enum({ context: 'server', access: 'public', values: ['preview','production'], default: 'preview' })`; option names read in `dist/env/schema.d.ts`. Runtime behaviour not built [I].
- Fix 7. **Wrong mock line range** [V, applied in 5.1]. Lines 107-482 included `</style>` (481) and the Google Inter `<link>` (482). Now 107-480.

**B. Requirements in the reports that the plan dropped**

- Fix 8. **Flag markup** [V, applied in 5.4, 3, WP-02]. Mock C renders `span.fi.fis.flag-round.fi-xx` and `span.fi.fis.cg-flag.fi-xx`, and its CSS sizes those classes (`index.html` line 428, 3 `cg-flag` rules in `cg-extra.css`). The plan's `<img>` would break invariant 7. Now the mock spans plus a vendored `flags.css` (20 codes).
- Fix 9. **Sample-photo owner and detection** [applied in 5.5, 14]. 5.5 said WP-06 downloads them, WP-04 owns `src/assets/samples/`. Now WP-04. `check-placeholders` looked for `/src/assets/samples/` in `dist`, which cannot occur because built images are hashed into `/_astro/`; now it looks for a `sample-` filename prefix (that Astro keeps the basename is [I], WP-04 confirms on the first build).
- Fix 10. **J15 and site.js behaviours missing from the module table** [V by grep of `cg-extra.js`, applied in 10.1, 3, WP-06]: hero parallax and button ripple (about lines 192-220), chat-message reveal `cg-rv-msg` (line 57), `.stat-num` auto count-up (line 17), pin drop and star pop on `[data-cg-watch]`; plus `[data-parent-link]` (HP 1689) and the story CTA `askTarget()` fallback for pages without `#soru` [R 01 section 4]. The user rejected removing motion [R 01 section 9.3 item 2].
- Fix 11. **`boot.ts` was a cross-WP edit point** [applied in 10.1]. Every new client module would have needed an edit to the WP-05 file. Now `import.meta.glob('./*.ts')` keyed by `data-cg` name.
- Fix 12. **WhatsApp key mismatch** [applied in 11.4]. `lines.whatsappLine` allows `sinav`; `whatsapp.ts` had `veli` but no `sinav`. R 03 section 3.8 and R 04 section 4.1 name WA-sınav. Now `{dil, uni, sinav, veli, genel}`.
- Fix 13. **ItemList JSON-LD** [applied in 6.4, WP-08]. R 04 section 2.1 lists ItemList for T02, T03H, T10H, T11H; the builder table had none. Added `itemList()`, only for visible tile lists.
- Fix 14. **`cities` collection had no schema** [applied in 7] although `cities.json` was in the tree and T05 city pages are in WP-09's rows 40-42. Added from R 04 section 4.5.
- Fix 15. **Ankara street string** [applied in 7]. R 04 sections 4.2 and 5.1 quote the live address as `Barbaros, Tunali Hilmi Cad. ...`; the plan dropped "Barbaros,". Use the live string verbatim (diacritics restored from the live page, which R 04 printed without them).
- Fix 16. **Lead surfaces** [applied in 8.4, 9.1, 11.5, WP-07, WP-11]: `office` LeadForm variant (R 03 P2 F-ofis; the payload already had `form: "office"`), `/tesekkurler/` content (WhatsApp follow-up, "bu arada" links, R 03 P5), and an explicit "no timed popup" rule for the eligibility tool (R 03 section 2.7).
- Fix 17. **Lead proxy reliability** [applied in 11.3, 13.2, WP-14]: retry with backoff on CRM 5xx (R 03 P3), and fail closed in production when `LEAD_MODE` is `sink` or unset, so real leads cannot vanish in a mis-set sink.
- Fix 21. **SEO content rules from AG** [applied in 6.4, 7, 9.3, 14]: brand at most 2 mentions, FAQ 4-6, guide length 1,100-1,800 words, one head term per URL (`headTerm`, unique), honest byline (reviewer never shown as author), tool links from every `dil`/`uni`/`yl` page, and a "every built HTML maps to a route" coverage check [R 02 sections 1.3, 2 tool 2, 10 item 12; R 03 section 4 item 5]. Word counts are warnings, not failures [I].
- Fix 25. **`/fonts/*` cache header** [applied in 12.4]. R 05 section 4 had it; the plan's `_headers` dropped it while shipping `public/fonts/inter-lira.woff2`.
- Fix 26. **Client questions** [applied in 16]: Q23 cross-brand head-term register (AG owns "almanya dil okulu", R 02 lesson 17), Q24 Malta pillar (R 04 section 2.5), Q9 extended to the "aynı gün döner" claim and the form's next-steps copy, Q7 extended to the lead-queue retention note (R 03 section 3.5).
- Fix 27. **Launch checklist** [applied in 13.2]: first-72-hour daily checks and the 30% week-2 review trigger (R 02 section 7), rotation of the public Make.com hooks after cutover (R 03 sections 2.7, 5).
- Fix 30. **Nav order source** [applied in 7]. The plan took `navOrder` "from the live header" (R 04 4.3: 8 items, Work & Study 4th) while invariant 7 and C04 need the mock C header (6 items + "Diğer"). Now the mock wins; a `mockKey` column maps mock `data-program`/STRIP keys to `lineId`.

**C. Packages that would collide on the same files**

- Fix 19. **Preview assembly** [V listing, applied in 12.4, 13.1, WP-17]. The mock tree has its own root `site/404.html`; `rsync` after copying Astro's `dist/` would overwrite the Astro `404.html`. Now excluded and moved to `/mocks/` with the hub and `thumbs/` (hub links are root-absolute, thumbnails relative, so both keep working). `robots.txt` and `_headers` had two writers (`robots.txt.ts`/`public/_headers` and `deploy.sh`); now one source, with `deploy.sh` appending to the copy and asserting robots.
- Fix 22. **`package.json` and the test runner** [V export of `getViteConfig`, applied in 3, 4.2, WP-01]. WP-02, 14, 15 and 18 all need packages, which means parallel `npm install` on one lockfile. Now WP-01 installs the full list up front (adds `vitest`, `lighthouse`, `@cloudflare/workers-types`) and later additions go through the orchestrator. `node --test` could not load `urls.ts`/`placeholder.ts` because they import `astro:*` virtual modules; unit tests now use `vitest` with `getViteConfig()`. `.gitignore` gains `.wrangler/` and `.env*` [R 05 section 2].
- Fix 23. **Ownership overlaps** [applied in 3, 6.1, 9.2, 13.1, WP-08/09/11/14/17]: `offices/*.json` had two owners (WP-04 seeds, WP-11 fills), now an explicit hand-over; `faqs/` was one folder for five content WPs, now `faqs/<line>/` after a WP-09 seed gate; `[...slug].astro` (WP-08) imports `PricePage`, `GuidePage`, `ExamPage` from WP-15/20, now stubbed by WP-08; the `main` entry in both wrangler files was "added when WP-14 lands" with no owner, now WP-17, with WP-14 testing on its own `worker/wrangler.dev.jsonc`; `consent.ts` and the banner were missing from the tree and from the BaseLayout stub list, now `ConsentBanner` is stubbed by WP-03 and owned by WP-13.
- Fix 24. **Tree gaps** [applied in 3]: `src/lib/gates.ts`, `src/lib/sitemap-config.mjs`, `src/styles/prose.css`, `scripts/lighthouse.mjs`, `ui/SampleBadge.astro` were owned by a WP but absent from the tree; `public/flags/*` was listed under WP-03 in the tree and WP-02 in the WP list (now WP-02).

**D. Acceptance checks that were missing or wrong**

- Fix 18. **Redirect tests expected 301 for all 162 rows** [applied in 12.1, 13.1, 14, WP-16, WP-17]. The 40 `ayni` rows are their own built pages and must return 200. Separately, a `tasi`/`birlestir` target that is gated out in production (for example `/work-and-travel/fiyatlar/`, `dataGaps: ['price-matrix']`) made 12.1 step 3 fail the whole production build; step 1b now falls back to the line hub and reports it, and every row carries a `fallback`.
- Fix 20. **Preview "indexable" was undefined** [applied in 14]. Preview forces `noindex` on every page, so "sitemap equals indexable built pages" would always fail on preview. `SeoHead` emits a preview-only `cg-prod-robots` meta that the checks read; production fails if it leaks.
- Fix 28. **Fixture pages** [applied in 9.2, WP-08]. `_fixtures/*.md` under `src/content/pages/` are not skipped by the glob loader as far as a grep of `glob.js` shows (not proven by a build), so they would be built as real routes. Each fixture now carries `noindex` + `dataGaps: ['fixture']`.
- Fix 29. **New checks** [applied in WP-02, 06, 07, 17, 22, 13.1]: computed-style proof that the unlayered `cg-extra.css` phone overrides win; counters and ticker final text present in raw HTML; phone home height within 5% of the mock; `_headers`/`_redirects` still applied after the Worker `main` is added (not verified for responses through `env.ASSETS.fetch`); the Astro 404 (not the mock one) on preview; Schema.org validator and Rich Results Test per template; a keyboard-only pass in Chrome. The last two are my additions [I], not report rules.
- Fix 31. **Wrong merge count** [applied in WP-12]. `/yaz-okulu/` has 3 merged sources plus 1 moved source (R 04 row 75), not "4 merged".
- Fix 32. **Section 17** [applied]: now says which of its "not compiled" items were read or tested in `node_modules`, and that none was compiled.

**E. Invented or unsupported statements found**

- No invented client fact found. Every number I sampled (162 rows, 123 pages, 40/51/38/33 kinds, 664 FAQs, 81 icons, 23 photo IDs, 18 countries / 38 entries, wrangler 4.151.1, 31,857 chars, 693 lines, zod and Astro versions) matches its report or the file.
- Fixed wording: the Ankara street (fix 15), the merge count (fix 31), the mock CSS range (fix 7), the 162x301 claim (fix 18).
- Still labelled as inference in the body and left as is: `run_worker_first` and `assets.binding` option names, `_redirects` query-string preservation, Workers Rate Limiting availability, the 60 KB gz section-JS sub-budget, the compact Organization node on every page.

### 18.1 Unresolved (needs a decision, not applied)

- **U1. Fail vs omit for missing data in production.** 4.5 and 8.1 say `<Ph>` throws in a production build. Almost every inner mock page has `[veri: tutar]` cost rows and fact gaps (R 01 C21, R 04 section 2.3), so a production build fails until prices exist for about 90 pages, while D5 drops sample-only blocks instead. Recommendation [I]: keep "fail" for NAP, legal text and consent copy; for optional blocks (`CostTable` rows, `Facts` cells, `ProofStrip`) omit the row or block in production and list it in `_gaps.json`. The user decides; WP-04 and WP-08 implement whichever is chosen.
- **U2. Sitemap filter at config time.** 4.1 still has the sitemap filter read frontmatter at config load (a filesystem glob in `sitemap-config.mjs`) while the gates live in `gates.ts`; two code paths can drift. `check-links` catches a mismatch after the build. A sitemap endpoint generated from the same collection and gates would be one path [I]; not changed because it replaces an integration the plan relies on.
- **U3. Freshness watchdog** (AG `nobetci`, R 02 section 10 item 11) for prices, exam dates and W&T deadlines is in no WP. Suggest a post-launch WP once `sources[]` exist.
- **U4. Data gaps that are not client questions yet:** `offices.googleRating` (R 04 4.2, text only), `exams.thresholds` (R 04 4.6), guide `stage` (R 04 4.10), `lines.ageBands` (R 04 4.3). Left out of the schemas; add when the first page needs them.
- **U5. Country select size.** Mock C17 offers 15 countries plus "Henüz karar vermedim"; the plan fills it from all 25 `countries`. Fidelity says 15, data says confirmed lines only. Not changed; WP-13 should ask.
- **U6. Not verified by me:** that Astro keeps the source basename in hashed image names (fix 9), that the glob loader really loads `_fixtures` (fix 28), that `_headers`/`_redirects` apply through a Worker `main` (fix 29), Cloudflare limits and 307 behaviour (R 05 docs only). D1, D3, D4, D8 remain the user's decisions as listed in 16.

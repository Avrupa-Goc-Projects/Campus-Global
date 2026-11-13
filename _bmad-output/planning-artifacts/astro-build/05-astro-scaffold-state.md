# 05. Astro scaffold audit: Campus Global (read-only)

Date: 2026-11-03. Scope: `/Users/sucreistaken/Desktop/Projects/avrupa/campusglobal`.
Labels: **[V]** verified this session (command run or file read), **[D]** from official docs fetched this session, **[I]** my inference, **[U]** not verified.

Side effect disclosure: the build command regenerated `.astro/content.d.ts` and `.astro/types.d.ts` (gitignored, generated). No other repo file changed (checked with `find -mmin -30`). The build output went to the scratchpad, not the repo. The project is not a git repo (`git status` fails), so there is no history and no safety net yet.

---

## 1. Versions and build result

| Item | Value | Source |
|---|---|---|
| Node | v24.17.0 (package.json `engines.node >=22.23.4`, satisfied) | [V] `node --version` |
| Astro | 7.4.4 installed (`^7.4.4`); npm latest is 7.4.5 | [V] `npx astro --version`, `npm view astro version` |
| @astrojs/react | 7.1.2 | [V] |
| @astrojs/sitemap | 3.7.4 | [V] |
| React / react-dom | 19.3.1 | [V] |
| Tailwind / @tailwindcss/vite | 4.3.3 | [V] |
| Vite | 8.3.5 | [V] |
| sharp | 0.35.5 (present, so the default image service works) | [V] |
| @fontsource-variable/geist | 5.3.0 | [V] |
| shadcn (CLI package) | 4.23.0, style `radix-nova` | [V] components.json |
| radix-ui | 1.8.1, lucide-react 1.66.0, cva 0.7.1, `cn` 0.5.2 | [V] |
| No `@astrojs/check`, no `typescript` dep, no `@fontsource-variable/figtree` | | [V] `npm ls --depth=0` |

**Build: works.** Command: `npx astro build --outDir <scratchpad>/build-out` (1.27 s wall). Full result:

```
[build] output: "static"  mode: "static"
[vite] built in 315ms / 42ms
generating static routes: /brand/index.html, /index.html
[@astrojs/sitemap] sitemap-index.xml created
[build] 2 page(s) built in 513ms   [build] Complete!
```

No errors, no warnings. Output tree: `_astro/` (brand CSS 36 KB, 5 Geist woff2 files, `client.FVv06Hs5.js` 220 KB), `brand/index.html` (16.7 KB), `index.html` (312 B), `favicon.*`, `sitemap-0.xml`, `sitemap-index.xml`.

Build observations [V]:
- `client.*.js` (React runtime, 220 KB) is emitted into `_astro/` but **no page references it** (`grep -c client brand/index.html` = 0; zero `<script>` tags in both pages). Orphan file, zero cost to visitors, but shows the React integration is loaded and unused.
- `sitemap-0.xml` currently lists `https://campusglobal.com.tr/` and `https://campusglobal.com.tr/brand/`. The noindex `/brand/` page is **in the sitemap** (no filter). `<urlset>` carries 4 unused namespaces (news, xhtml, image, video).
- Repo `dist/` (17:08, 2 Nov) is stale and has no sitemap files; it predates the sitemap integration or was built before it. It is gitignored. Do not treat it as deploy output.
- A dev server (pid 1397, started 2026-11-02 14:08 per `.astro/dev.json`) is still alive [V]. `astro dev stop` before the next real session to avoid port/cache confusion.
- `npm audit --omit=dev`: 6 findings (2 low, 4 moderate), all in the dependency chain of the `shadcn` CLI package (deepmerge, minimatch via ts-morph, `@shadcn/registry`) [V]. They ship nothing to the browser. Fix: move `shadcn` to `devDependencies` (see 5).

---

## 2. What exists and its quality

### Files (everything under src/ and public/)
```
src/pages/index.astro          16 lines, the untouched Astro starter ("Astro" h1, lang="en")
src/pages/brand.astro          67 lines, internal token preview, noindex
src/layouts/BaseLayout.astro   27 lines
src/styles/global.css          204 lines
src/components/ui/button.tsx   66 lines (shadcn radix-nova Button)
src/lib/utils.ts               1 line: export { cn } from "cn"
public/favicon.svg, favicon.ico   (Astro starter default icons, unverified visually)
```
No `src/content`, `src/data`, `src/components/{seo,sections,islands}`, `public/robots.txt`, `public/_redirects`, `public/_headers`, no 404 page, no OG image, no logo asset. [V]

### `astro.config.mjs` (entire file)
`site: 'https://campusglobal.com.tr'`, `integrations: [react(), sitemap()]`, `vite.plugins: [tailwindcss()]`. Nothing else.

### `src/styles/global.css` (tokens): good, keep
- Lines 21-71 `@theme static`: four 11-step scales `teal`, `red`, `amber`, `ink` (50..950) plus `--color-charcoal: #434041`. Pinned values come from logo pixels: teal-400 `#03D6BA`, teal-500 `#00A29B`, red-400 `#FF4A33`, red-500 `#F61E00`, amber-300 `#FFB703`, ink-900 `#063242`, ink-950 `#041A24`. Header comment (lines 8-20) records WCAG notes: teal-500 3.16:1 and red-500 4.11:1 fail AA for body text; use teal-700 (6.22) for text and red-600 (5.21) for white-on-red. I did not recompute these ratios [U].
- Overriding Tailwind's own `red`/`amber` scales by name with `@theme static` is intentional and works (the build output kept them), but it silently changes every `red-*`/`amber-*` utility. Mock C uses its own CSS variables, so a port must map them (see 6).
- Lines 73-117 `@theme inline`: shadcn semantic bridge plus `--color-brand`, `--color-brand-bright`, `--color-highlight`. Lines 120-156: semantic `:root` roles (`--primary` = red-600 CTA, `--brand` = teal-700). Lines 159-189: `.dark` class re-maps roles to ink surfaces, used for dark *sections* not a user theme (line 6 `@custom-variant dark (&:is(.dark *))`). Good design: dark sections without a theme toggle script.
- **Font gap (lines 4 and 75):** `@import "@fontsource-variable/geist"` and `--font-sans: 'Geist Variable', sans-serif`. The user's decision and the mock C use **Figtree** (+ `ss01` on headings, Inter only for the lira sign U+20BA, which Figtree lacks; mock C `index.html` lines 11, 44-50, 479-482 [V]). So the scaffold ships a font the design does not use. All 5 Geist subsets (latin, latin-ext, cyrillic, cyrillic-ext, vietnamese) are bundled, about 77 KB of woff2 of which only latin + latin-ext would matter for Turkish.
- `--font-heading: var(--font-sans)` fine. Radius token `0.75rem`. There is no spacing/shadow/type scale tokens beyond Tailwind defaults; mock C's own scale (cg-extra.css 51 KB, index.html inline CSS) is not ported.

### `src/layouts/BaseLayout.astro` (27 lines): too thin to ship
Has: `lang="tr"`, charset, viewport, `<title>`, optional description, optional `noindex`, `theme-color #041A24`, svg favicon, global CSS import.
Missing (all [V] by reading the file): canonical link, OG/Twitter tags, `og:locale`, robots meta default (`index, follow, max-image-preview:large`), JSON-LD (Organization/WebSite/BreadcrumbList), skip link, header/footer slots, `<Font>` preload, apple-touch-icon, `color-scheme`, `generator`, hreflang. `noindex` emits `content="noindex"` only (no `nofollow`, acceptable for /brand).

### shadcn
`components.json`: style `radix-nova`, `rsc: false`, `tsx: true`, tailwind config empty (v4), css `src/styles/global.css`, baseColor neutral, cssVariables true, lucide icons, aliases `@/components`, `@/lib/utils`, `@/components/ui`, `@/hooks`. Only **one** component installed: `button.tsx`. Quality of `button.tsx` is fine (cva variants, `Slot` for `asChild`, focus-visible rings, aria-invalid styles) but sizes are small for a mobile CTA: `size="lg"` is `h-9` (36 px), `default` is `h-8` (32 px), below the 44 px touch target guidance (WCAG 2.5.5 AAA is 44, 2.5.8 AA is 24) [I]. `brand.astro` uses `<Button>` without any `client:` directive, so it renders as static HTML with zero JS (verified in build output: no script).

### `src/pages/brand.astro`
Token preview (swatch grid, light and `.dark` surfaces, buttons, pills). Uses `noindex`. Hotlinks the logo from `https://campusglobal.com.tr/campus-global-logo.png` (line 14) which is an external dependency; fine for an internal page, not for production. Good internal tool, but it is **not excluded from the sitemap** and should not be deployed on the production domain (or must be removed or filtered). It does include Turkish copy with `·` separators, fine.

### `tsconfig.json`
`extends astro/tsconfigs/strict`, `jsx: react-jsx`, `jsxImportSource: react`, `paths: {"@/*": ["./src/*"]}`, `baseUrl: "."`. Standard. `include: ["**/*"]` pulls `preview/`, `_bmad/`, `_bmad-output/` into the TS program scope; add excludes (`preview`, `_bmad`, `_bmad-output`) so `astro check` stays fast and does not choke on mock HTML/JS [I]. `jsxImportSource: react` is global: it will conflict if Preact or Solid islands are ever added, and is irrelevant if React is dropped.

### README.md / AGENTS.md
README.md is the untouched "Astro Starter Kit: Minimal" text (1.6 KB), useless; replace with project runbook. AGENTS.md is the generic Astro block (dev server `astro dev --background`, doc links). Neither mentions CG, the token system, URL scheme, or the deploy path. `.gitignore` is the Astro default (dist, .astro, node_modules, .env, .DS_Store, .idea); it does not ignore `preview/.wrangler` at root level (but `preview/.gitignore` does ignore `dist/` and `.wrangler/`).

---

## 3. Gaps vs a production SEO site

Defaults read from `node_modules/astro/dist/types/public/config.d.ts` (installed 7.4.4) [V].

| Area | Current | Astro 7.4.4 default / fact | Recommendation |
|---|---|---|---|
| `trailingSlash` | not set => `'ignore'` | default `'ignore'`. Per Astro docs, for prerendered pages the hosting platform decides; with `directory` format set `'always'` | Set `trailingSlash: 'always'`. The IA plan (`site-ia-seo-plan.md` section 2) and the Avrupa Göç config (`Avrupa-Goc-Danismanlik/astro.config.mjs`: `trailingSlash: 'always'`) both use trailing slashes |
| `build.format` | not set | default `'directory'` (`/about/index.html`) | Set explicitly `build: { format: 'directory' }` so it cannot drift |
| `compressHTML` | not set | default `'jsx'` since 7.0 (React-style whitespace collapsing; spaces between inline elements need `{" "}`) | Keep default, but be aware of inline spacing in Turkish copy; add a visual check. Alternative `true` is lossless |
| Sitemap filter | none; `/brand/` is listed | integration offers `filter`, `serialize`, `lastmod`, `namespaces`, `customPages`, `xslURL` [D]. lastmod is NOT auto-detected [D] | Add `filter: (p) => !/\/(brand|tesekkurler|404)\/?$/.test(p)`, `namespaces: { news:false, xhtml:false, image:false, video:false }`, and `serialize` that sets `lastmod` from content `updated` frontmatter. Remove `changefreq/priority` (Google ignores them) |
| robots.txt | absent in `public/` (Avrupa Göç has one: `Allow: /` + `Sitemap: https://avrupagoc.com/sitemap-index.xml`) | | Add `src/pages/robots.txt.ts` that builds from `site` and switches to `Disallow: /` on non-prod (env flag), or a static file for prod plus the preview's own. Point to `/sitemap-index.xml` |
| Image pipeline | No images used yet; sharp present; `image` config unset | `astro:assets` `<Image>`/`<Picture>`, `image.layout`/`responsiveStyles`/`breakpoints` exist in 7.4.4 config types (config.d.ts lines 2227-2291) [V]; default service is sharp [V] | Use `<Picture>` with avif+webp, explicit width/height, `loading="lazy"` except the LCP image (`fetchpriority="high"`, `loading="eager"`). Set `image.layout: 'constrained'`, `responsiveStyles: true`. Remote images (logo hotlink) must go local or be allow-listed via `image.domains`/`remotePatterns` |
| Fonts | Geist via `@fontsource-variable/geist` CSS import; wrong family | Astro has a built-in Fonts API (`fonts` config + `<Font>` from `astro:assets`, available since 6.0.0) with providers adobe, bunny, fontshare, fontsource, google, googleicons, local, npm (`assets/fonts/providers/index.js`) [V]. It downloads, caches and serves fonts from the site, generates optimized metric-adjusted fallbacks, and can preload [D]. Defaults: weights `[400]`, styles `["normal","italic"]`, subsets `["latin"]`, `display: swap` [V] | Replace Geist with Figtree through the Fonts API (see 6). Must set `weights` to a variable range (e.g. `"300 900"`), `styles: ["normal"]`, `subsets: ["latin","latin-ext"]` (Turkish needs latin-ext for ğ ş İ ı). Lira sign: Inter subset or a system fallback; `@fontsource/inter` with `unicodeRange: U+20BA` [U exact config syntax]. The task text suggested `@fontsource-variable/figtree` directly; that also works (v5.3.0 exists on npm [V]) and is the simpler fallback if Fonts API options fight the `ss01` feature setting (Fonts API has `featureSettings` [V], but it is a global per-family setting, not per-heading, so keep `font-feature-settings` in CSS for `h1-h3`) |
| Prefetch | not set | default `false`, except with `<ClientRouter />` [V]. Strategies tap/hover/viewport/load, default `hover` [V] | `prefetch: { prefetchAll: false, defaultStrategy: 'viewport' }` and opt in with `data-astro-prefetch` on main nav and CTA links only. No `ClientRouter` (it would add JS and view transitions for no SEO benefit) |
| Redirects | none | `redirects` config accepts a map [V] and works for static builds (emits meta-refresh HTML pages) [I, not tested here]; Cloudflare `_redirects` does real 301s [D] | Real 301s belong in `public/_redirects` (see 4). Astro's static `redirects` produce HTML meta refresh pages which are weaker for SEO [I] |
| 404 | none; Astro would emit `404.html` only if `src/pages/404.astro` exists | | Add `src/pages/404.astro` (noindex, links to hub pages, search/CTA). Workers `not_found_handling: "404-page"` serves it with status 404 [D] |
| Home page | starter "Astro" page at `/`, `lang="en"`, title "Astro", ships to sitemap | | Replace with mock C home. Until then do not deploy to prod |
| Meta/schema | none (see BaseLayout section) | Avrupa Göç has working `BaseHead.astro` + `JsonLd.astro` + `lib/seo.ts` (Organization, WebSite, WebPage, BreadcrumbList builders) | Port, with fixes (see 6) |
| OG images | none | | Add a default 1200x630 plus per-page generation later (Satori or pre-rendered) [I] |
| Favicons / manifest | Astro starter favicons | | Replace with CG logo-derived `favicon.svg`, `favicon.ico`, `apple-touch-icon.png` 180, `site.webmanifest` |
| Security headers | none | | `_headers` (see 4) |
| Analytics / consent | none | | Out of scope here; if GA4/GTM/Meta Pixel are used, load via a tiny inline loader after consent, and do not use `partytown` unless measured [I] |
| Type checking | no `@astrojs/check`, no `typescript` dependency | | Add `@astrojs/check` and `typescript`, add `"check": "astro check"` script |
| Lint/format | none | | Optional: Prettier with `prettier-plugin-astro` |
| Scripts | only dev, build, preview, astro | Avrupa Göç has `seo:inventory`, `seo:export`, `seo:check` scripts | Add `check:seo` (build then crawl `dist/` for title/description/canonical/h1/dup checks) |
| Node pinning | `engines` only | | Add `.nvmrc` (22 LTS minimum; local is 24.17) |
| `site`/preview mismatch | `site` is prod domain; preview runs on `campusglobal.kadiray.com` | canonical and sitemap URLs would point to prod from the preview | Drive `site` from env (`SITE_URL`), keep prod as default, and make preview builds noindex |

---

## 4. Hosting and deploy path

### What exists (all [V])
`preview/` is **not** the Astro project's deploy path. It is a hand-rolled static preview of the HTML mocks:
- `preview/deploy.sh` (zsh): rsyncs `_bmad-output/planning-artifacts/ux-designs/ux-campusglobal-2026-11-02/mockups/site/` into `preview/dist/`, writes `dist/_headers` (`/*` => `X-Robots-Tag: noindex, nofollow`) and `dist/robots.txt` (`Disallow: /`), runs a Python link checker (fails on em-dash, on broken local `src/href`; tolerates unmocked routes if the direction's `404.html` exists; requires `thumbs/{a..d}-{desktop,mobile}.jpg`), then `npx --yes wrangler@4.151.1 deploy`.
- `preview/wrangler.jsonc`:
  ```
  name: "campusglobal-onizleme"
  compatibility_date: "2026-11-02"
  assets: { directory: "./dist", html_handling: "auto-trailing-slash", not_found_handling: "404-page" }
  routes: [{ pattern: "campusglobal.kadiray.com", custom_domain: true }]
  workers_dev: false, preview_urls: false
  ```
  No `main` entry: it is an assets-only Worker (Workers static assets). The comment says `*.pages.dev` and `*.workers.dev` do not open from Turkish networks, hence the custom domain on kadiray.com.
- Preview content: 6.7 MB, hub `/` plus four directions `a-net-rota`, `b-kup`, `c-hikaye`, `d-rehber`, each with the same route set (`lise/abd`, `lise/overview`, `work-study/malta`, `work-study/overview`, `yaz-okulu/ingiltere`, `yaz-okulu/guvenlik`, `work-travel/sartlar`, `work-travel/overview`, `universite/almanya`, `universite/hub`, `dil-okullari/malta`, `dil-okullari/hub`, `sertifika/kanada`, `sertifika/hub`, `yuksek-lisans/abd`, `yuksek-lisans/hub`, `iletisim`). Note these mock paths (`work-study`, `work-travel`) differ from the IA plan's `work-and-study`, `work-and-travel`, so the mock route names are **not** the production URL scheme.
- Mock C (`c-hikaye`) is a single 166 KB inline-CSS `index.html` (1804 lines), 7 `<script>` tags, plus `assets/cg-extra.css` 51 KB, `cg-extra.js` 11 KB, `site.js` 34 KB, `cg-mobile.js`, `cg-process.js`. It loads Figtree from Google Fonts, `flag-icons` from jsdelivr, and the logo from the live site; no JSON-LD found (`grep application/ld+json` = 0). These are exactly the third-party calls the production build must remove.
- Avrupa Göç (`/Users/sucreistaken/Desktop/Projects/Avrupa-Goc-Danismanlik`) does not use Cloudflare: it has `Dockerfile`, `docker-compose.yml`, `deploy/*.nginx` and nginx redirect conf files; its Astro is 5.18.2 (CG is 7.4.4: version drift between the two "instances") [V].

### Recommendation: static output + Cloudflare Workers static assets (not Pages)
Rationale [I unless noted]:
1. The mock preview already runs on a Workers assets-only Worker with a working custom domain and a proven `deploy.sh`. Reusing the same mechanism for the real site means one hosting model, one tool (`wrangler`), no new account setup.
2. Cloudflare's current direction for static sites is Workers static assets; Pages remains supported but Workers is where new features land [U: not re-checked in docs today].
3. `*.pages.dev`/`*.workers.dev` reachability from Turkey was a real problem for the preview; production uses `campusglobal.com.tr` as a custom domain, so it is unaffected, but keep `workers_dev: false`.
4. `_redirects` and `_headers` files are supported by Workers static assets [D]. Limits: 2,000 static + 100 dynamic redirects, each rule up to 1,000 characters; codes 301, 302, 303, 307, 308 (default 302 if omitted); `:splat` for wildcards; redirects run before headers [D]. If the migration needs more than about 2,000 redirects, use Cloudflare Bulk Redirects [D].
5. `html_handling` options: `auto-trailing-slash` (default), `force-trailing-slash`, `drop-trailing-slash`, `none` [D]. With `about/index.html` and `auto-trailing-slash` or `force-trailing-slash`, `/about` returns a **307** to `/about/`, and `/about/` is 200 [D]. A 307 is a temporary redirect code; Google generally consolidates it, but it is not the 301 SEO purists want [I]. Mitigation: all internal links and canonicals use the trailing slash, so the 307 path is only hit by external or mistyped links. If strict 301 is required, `_redirects` cannot express generic slash normalization, so either accept the 307 or front it with a Cloudflare Redirect Rule [I, not tested].
6. `not_found_handling: "404-page"` serves the nearest `404.html` with a 404 status (the preview relies on this) [V: preview 404.html files exist; status behaviour per CF docs, not tested here].

Suggested production `wrangler.jsonc` (new file at repo root, not created now):
```jsonc
{
  "name": "campusglobal",
  "compatibility_date": "2026-11-02",
  "assets": { "directory": "./dist", "html_handling": "force-trailing-slash", "not_found_handling": "404-page" },
  "routes": [{ "pattern": "campusglobal.com.tr", "custom_domain": true },
             { "pattern": "www.campusglobal.com.tr", "custom_domain": true }],
  "workers_dev": false,
  "preview_urls": false
}
```
Keep a separate preview Worker (`campusglobal-onizleme` or a new `campusglobal-staging` on kadiray.com) that deploys the Astro build with `X-Robots-Tag: noindex` and `Disallow: /`, replacing the mock sync once the Astro site renders mock C. `www` => apex 301 should be done at Cloudflare (Redirect Rule) rather than in `_redirects` [I].

`public/_headers` draft (to create in the build phase):
```
/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  X-Frame-Options: SAMEORIGIN
/_astro/*
  Cache-Control: public, max-age=31536000, immutable
/fonts/*
  Cache-Control: public, max-age=31536000, immutable
```
`/_astro/*` and Astro-generated font files are content-hashed [V: filenames in build output carry hashes, e.g. `brand.37X7Slcl.css`], so `immutable` is safe. HTML must not be cached long. A CSP is worth adding later but needs the final script and third-party inventory [I].

`public/_redirects`: generated from the WordPress/old-site inventory (the IA plan says 162 live pages mapped) at build time by a script, as Avrupa Göç does (`seo/redirects.mjs`, `seo/url-inventory.json`, though its `redirects.mjs` currently exports an empty `{}` [V]).

CI/deploy [I]: `npm ci && npm run check && npm run build && npx wrangler deploy`. Pin wrangler as a devDependency (`wrangler@4.151.1` is what `deploy.sh` pins) instead of `npx --yes`.

---

## 5. Is React/shadcn worth keeping? Recommendation: drop React and shadcn from the default path

Facts [V]:
- Astro ships zero JS by default. Today the site has exactly one React component (`Button`), used with no `client:*` directive, so it is SSR-only markup. The React integration + `react`/`react-dom`/`radix-ui`/`lucide-react`/`@types/*` cost 0 bytes in pages but 220 KB of orphaned `client.js` in `dist/_astro` and a heavier install (node_modules 290 MB, `shadcn` 3.8 MB with the audit findings).
- Mock C's interactivity (inspected file names) lives in vanilla scripts: `site.js` 34 KB, `cg-extra.js` 11 KB, `cg-mobile.js`, `cg-process.js` [V sizes; their feature list not audited, U].
- The site is content/marketing. Goal is SEO + quality (Core Web Vitals, INP). Every kilobyte of hydrated JS hurts INP on mid-range Android [I].

Recommendation:
1. **Remove** `@astrojs/react`, `react`, `react-dom`, `@types/react*`, `radix-ui`, `lucide-react`, `class-variance-authority`, `cn`, `tw-animate-css`, `shadcn`, `components.json`, and `button.tsx` from the baseline. Build `Button`, `Badge`, `Card`, `Section` as `.astro` components with Tailwind classes (variants via plain objects or `tailwind-variants` is unnecessary; a `variant` prop map is enough). Keep the **token CSS** (`global.css` lines 21-189), which is the valuable part; just delete the `@import "shadcn/tailwind.css"` and `tw-animate-css` lines and keep the semantic variables (they are plain CSS custom properties).
2. Icons: inline SVG sprite or `astro-icon`/`@iconify` with static render, no `lucide-react` runtime. Flags: self-host `flag-icons` SVGs for the countries actually used instead of the jsdelivr CSS.
3. For the genuinely interactive tools from Avrupa Göç (cost calculator, eligibility checker, office finder), pick per tool: vanilla TS in a `<script>` for simple ones; a **Preact** island (`@astrojs/preact`, about 4 KB runtime) with `client:visible` if component state gets complex. Only if the team strongly wants shadcn primitives (Dialog, Select, Tabs, Accordion) inside islands, add React back **scoped to `src/components/islands/`** with `client:visible` or `client:idle`; do not use shadcn for static sections. If React comes back, move `jsxImportSource` handling to per-island pragma or keep it, and put `shadcn` in `devDependencies` only (CLI is dev-time).
4. Native HTML covers most of the interactions: `<details>` for FAQ accordions (also indexable), `<dialog>` for modals, CSS `:has()`/scroll-snap for carousels.
5. Update `tsconfig.json` accordingly (drop `jsx`/`jsxImportSource` if no framework remains).

This is my judgment from the facts above; the decision is the user's. Cost of being wrong is low: adding `@astrojs/preact` or `@astrojs/react` back later is one `astro add` [I].

---

## 6. Recommended structure and config changes

### Directory layout (proposed, nothing created)
```
astro.config.mjs
wrangler.jsonc                      # production assets-only Worker (section 4)
package.json                        # add scripts: check, build, deploy, check:seo
.nvmrc  .gitignore (add .wrangler/, .env*)  README.md (runbook)
public/
  robots.txt  (or src/pages/robots.txt.ts)
  _headers  _redirects
  favicon.svg favicon.ico apple-touch-icon.png site.webmanifest
  og/default.jpg
src/
  content.config.ts                 # collections (see below); file name per docs [D]
  content/                          # long-form markdown/mdx
    guides/        (rehber/{slug}.md)
    countries/     (ulkeler/{ulke})
    programs/      (dil-okullari, yaz-okulu, lise, universite, yuksek-lisans, sertifika, work-and-study, work-and-travel)
    exams/         (sinavlar/{ielts,toefl,...})
    offices/       (ofisler/{sehir})
    legal/         (kvkk, cerez-politikasi)
  data/                             # structured, typed, non-prose
    site.ts         (name, url, locale tr_TR, phone, email, social, ICEF no, NAP)
    nav.ts footer.ts
    offices.json  countries.json  prices.json  faq.json
    redirects.json  url-inventory.json  (migration source of truth)
  lib/
    seo.ts          (buildCanonical, schema builders, resolveSeo, ported/fixed from Avrupa Göç)
    urls.ts         (route helpers, always-trailing-slash)
    format.ts       (tr-TR number/currency/date)
  components/
    seo/    BaseHead.astro  JsonLd.astro  Breadcrumbs.astro
    sections/  Hero Process Stories Faq OfficeStrip CtaBand ProgramGrid ...   (mock C sections)
    ui/     Button.astro Badge.astro Card.astro Container.astro Icon.astro
    islands/  (only if needed) CostCalculator.tsx|ts  EligibilityCheck  OfficeFinder
  layouts/  BaseLayout.astro  PageLayout.astro  ArticleLayout.astro
  pages/
    index.astro  404.astro  hakkimizda.astro  iletisim.astro  ...
    [country]/ or per-section folders per IA plan section 2 (ulkeler/[ulke]/index.astro, dil-okullari/[ulke]/..., rehber/[slug].astro, araclar/..., sinavlar/[exam].astro, ofisler/[sehir].astro)
    robots.txt.ts (optional)
  styles/   global.css (tokens, keep) , prose.css
scripts/    check-seo.mjs  build-redirects.mjs
```
Rationale: URL scheme follows `_bmad-output/planning-artifacts/site-ia-seo-plan.md` section 2 (pillar > spoke > guide > tool > office; trailing-slash URLs). `src/data` holds facts that appear in many places (phone, prices, offices) so NAP and schema stay consistent, and mirrors Avrupa Göç's `config/site.ts` + `seo/` split.

### `src/content.config.ts` sketch [D for syntax, schema fields are my proposal]
```ts
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const seo = z.object({
  title: z.string().max(60),            // enforced: SERP title length
  description: z.string().min(70).max(160),
  noindex: z.boolean().default(false),
  ogImage: z.string().optional(),
  updated: z.coerce.date(),             // feeds sitemap lastmod and dateModified
});
const guides = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/guides' }),
  schema: seo.extend({ published: z.coerce.date(), country: z.string().optional(),
                       faq: z.array(z.object({ q: z.string(), a: z.string() })).default([]) }),
});
export const collections = { guides /* countries, programs, exams, offices */ };
```
Build-failing schema constraints (title/description length, required `updated`) are the main quality lever, and they run at build time. For images in frontmatter use the schema-function `image()` helper [U: the doc fetch summary was ambiguous on the exact signature; check `https://docs.astro.build/en/guides/images/` when implementing].

### `astro.config.mjs` target
```js
// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

const SITE = process.env.SITE_URL ?? 'https://campusglobal.com.tr';

export default defineConfig({
  site: SITE,
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'auto' },   // 'auto' is Astro's default [U confirm]
  compressHTML: true,           // lossless variant; or keep default 'jsx' after visual check
  prefetch: { prefetchAll: false, defaultStrategy: 'viewport' },
  image: { layout: 'constrained', responsiveStyles: true },
  fonts: [{
    provider: fontProviders.fontsource(),
    name: 'Figtree',
    cssVariable: '--font-figtree',
    weights: ['300 900'],        // [U: exact variable-range syntax; check font.weights docs]
    styles: ['normal'],
    subsets: ['latin', 'latin-ext'],
    fallbacks: ['ui-sans-serif', 'system-ui', 'sans-serif'],
  }],
  integrations: [
    sitemap({
      filter: (page) => !/\/(brand|tesekkurler|404)\/?$/.test(page),
      namespaces: { news: false, xhtml: false, image: false, video: false },
      serialize: (item) => ({ ...item, changefreq: undefined, priority: undefined }),
      // lastmod: set from content "updated" via a lookup map built from collections
    }),
  ],
  vite: { plugins: [tailwindcss()] },
});
```
In `BaseLayout.astro` add `import { Font } from 'astro:assets'` and `<Font cssVariable="--font-figtree" preload />` in `<head>` [D]. Preload only Figtree latin 400-800 variable; do not preload the lira-sign font. Map `--font-sans` in `global.css` to `var(--font-figtree)` and keep `h1,h2,h3 { font-feature-settings: "ss01" 1 }`.

### SEO core to port from Avrupa Göç (`src/components/seo/BaseHead.astro`, `JsonLd.astro`, `src/lib/seo.ts`, `src/types/seo.ts`)
Good to reuse: canonical builder, robots meta `follow, index, max-snippet:-1, max-video-preview:-1, max-image-preview:large`, OG/Twitter set, `@graph` with stable `@id`s (`#organization`, `#website`, `#webpage`), BreadcrumbList builder, `seo.noindex`, `metadata.json` override pattern.
Fix when porting [V from reading those files]:
- `WebSite.potentialAction` SearchAction points to `/?s=` (a WordPress search endpoint that will not exist): remove unless a real search is built.
- `Organization` for CG should be `EducationalOrganization` or `Organization` + `LocalBusiness` per office (6 offices: Istanbul, Ankara, Izmir, Bursa, Antalya, Adana per `brand.astro` line 47-48), `sameAs` social URLs, `logo` as ImageObject, ICEF ID (IA plan: ICEF IAS #7081 [as stated in the plan, not re-verified]).
- `hreflang="tr"` + `x-default` pointing to self is harmless for a single-language site; drop it unless a second language is planned.
- `og:image` falls back to a hotlinked WordPress upload URL; use a local `/og/default.jpg`.
- `siteConfig.email` in Avrupa Göç's config is `info@campusglobal.com.tr` [V], i.e. brand data is already mixed between the sister brands; keep CG data in CG's own `src/data/site.ts`.
- Add `datePublished`/`dateModified` for articles and `FAQPage` only where visible FAQ content exists (avoid hidden-FAQ spam), `Course`/`Service` for program pages [I].
- Avrupa Göç's page layer is a placeholder (`[...slug].astro` renders a "migration note"); only the SEO plumbing and the `url-inventory` + `check-seo-coverage` approach are reusable, not its layout.

### Order of work suggestion [I]
1. Tooling: remove React/shadcn, add `@astrojs/check`, wrangler pin, config above, `_headers`, `robots`, 404.
2. Fonts: Figtree through Fonts API, verify Turkish glyphs visually and the lira sign fallback in a browser (not done here).
3. Port mock C tokens/sections into `.astro` components; replace the home page.
4. Content collections + SEO schema + URL inventory/redirect build script.
5. `check:seo` crawler in CI; Lighthouse/CWV pass on the staging Worker.

---

## Unverified / not done
- No browser rendering of any page (brand page or mock C) was done; visual quality claims are from reading source only.
- WCAG contrast numbers in `global.css` comments were not recomputed.
- Cloudflare claims come from docs fetched today (redirects/headers limits, `html_handling` table). 307 behaviour, 404 status, and `_redirects` handling were not tested against a real deploy.
- The Fonts API exact option syntax for variable weight ranges and per-subset `unicodeRange` for the lira glyph was not tested; verify by running a build.
- Astro static `redirects` meta-refresh behaviour in 7.x was not tested.
- Not checked: whether `campusglobal.com.tr` DNS/zone is on the same Cloudflare account as `kadiray.com`; this determines whether the custom domain route can be attached by the same `wrangler` login.
- Avrupa Göç's live site (avrupagoc.com) was not fetched; its SEO practice was read from the local repo only.

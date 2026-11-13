# Campus Global (Astro)

Static Astro 7 site for campusglobal.com.tr. One framework: Astro components plus small vanilla TS modules. No React, Vue, Svelte, Preact or shadcn (decision D2).

The build plan is in `_bmad-output/planning-artifacts/astro-build/10-build-plan.md`. Section 1.0 (user decisions) is binding.

## Requirements

Node 22 or newer (`.nvmrc` says 22). Install with `npm install`. Only one agent or person runs `npm install` at a time (single lockfile writer).

## Commands

| Command | What it does |
| :-- | :-- |
| `npm run dev` | Dev server on `localhost:4321` (`astro dev --background` for agents, see `AGENTS.md`) |
| `npm run check` | `astro check` (types and Astro diagnostics) |
| `npm run test` | `vitest run`; tests live in `tests/` and `src/**/*.test.ts` and may import `astro:env` and `astro:content` |
| `npm run build` | `astro build`, then `scripts/build-redirects.mjs` (writes `dist/_redirects`) |
| `npm run check:seo` | SEO, JSON-LD, link and placeholder checks on `dist/` |
| `npm run check:links` | link check only |
| `npm run verify` | `check`, `test`, `build`, `check:seo` |
| `npm run deploy:preview` | preview deploy to campusglobal.kadiray.com (`preview/deploy.sh`) |
| `npm run deploy:prod` | production verify then `wrangler deploy` (blocked until launch sign-off) |

Scripts that a later work package adds (`build-redirects.mjs`, `check-*.mjs`) are called through `scripts/run-if-exists.mjs`. While a script is missing it prints `SKIP <script>: not implemented yet` and exits 0, so `verify` keeps running. With `RUN_STRICT=1` (set by `deploy:prod`) a missing script fails instead.

To build without touching the default `dist/` (for example in parallel agent work): `npx astro build --outDir /some/scratch/dir`.

## Self-hosted server

Running the site on a self-managed server instead of Cloudflare (static release served by Caddy, nginx or
Apache, plus the Node app in `server/` for `/api/lead` and the `/yonetim/` panel): `README-KURULUM.md`
(Turkish install guide), `RUNBOOK.md`, `deploy/`. The release zip is made with `node scripts/release.mjs`.

## Environment

`DEPLOY_ENV` is `preview` (default) or `production`, declared in `astro.config.mjs` through `env.schema`. Any other value fails the build. Read it in code with `import { DEPLOY_ENV } from 'astro:env/server'`, or use `isProd` from `src/lib/placeholder.ts`.

- Preview: noindex everywhere, sample data visible, missing client data shows a "veri bekleniyor" chip.
- Production: sample-only blocks are dropped and missing data is listed in the gap report.

`SITE_URL` overrides the Astro `site` (preview host). Canonical URLs always use the production host from `src/data/site.ts`.

## Core files

- `src/data/site.ts`: NAP and contact, single source. Unknown values are `null` (TODO(client)).
- `src/lib/urls.ts`: `href(path)` (throws for unknown or unbuilt routes), `canonical(path)`, `routeIndex`, `registerRoutes()`.
- `src/lib/placeholder.ts`: `isProd`, `need(value, key)` (records a gap, never throws), `needCore()` (throws in production).
- `src/lib/format.ts`: tr-TR number, currency and date formatting.

## Fonts

`astro.config.mjs` declares Figtree (variable 300-900, latin and latin-ext) through the Astro Fonts API with the Fontsource provider, exposed as `--font-figtree`. The `<Font>` component in the layout head (WP-03) emits the `@font-face` block. Fallback if the Fonts API is unsuitable: `@fontsource-variable/figtree` imported in `global.css`.

## Rules

- Code, identifiers and comments in English; user-facing copy in Turkish.
- No em-dash (U+2014) anywhere.
- Never invent client facts. Use `null` and `TODO(client)`.

// @ts-check
import { defineConfig, fontProviders, envField } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { readdir, readFile, unlink } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { sitemapFilter, sitemapSerialize } from './src/lib/sitemap-config.mjs';
import { processDist } from './src/lib/gated-links.mjs';
// Keep in lockstep with the version Astro itself depends on.
import { satteri } from '@astrojs/markdown-satteri';
import { satteriInlineVideo } from './src/lib/remark-inline-video.mjs';
import { satteriFacts } from './src/lib/remark-facts.mjs';

const SITE = process.env.SITE_URL ?? 'https://campusglobal.com.tr';
const IS_PROD = (process.env.DEPLOY_ENV ?? 'preview') === 'production';

/**
 * Production only: content collections emit every image() field of every entry, so the isSample
 * story photos (src/assets/samples/sample-*.jpg) land in dist/_astro/ even when no page shows them.
 * D5 says production never ships them: fail if a built file references one, else delete the files.
 * @returns {import('astro').AstroIntegration}
 */
function dropSampleAssets() {
  return {
    name: 'cg-drop-sample-assets',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        if (!IS_PROD) return;
        const root = fileURLToPath(dir);
        const files = (await readdir(root, { recursive: true })).map((f) => join(root, f));
        const samples = files.filter((f) => /[\\/]_astro[\\/]sample-[^\\/]+$/.test(f));
        if (samples.length === 0) return;
        for (const f of files.filter((x) => /\.(html|css|js|json|xml)$/.test(x))) {
          if ((await readFile(f, 'utf8')).includes('/_astro/sample-')) {
            throw new Error(`Production build references a sample image: ${f}`);
          }
        }
        await Promise.all(samples.map((f) => unlink(f)));
        logger.info(`removed ${samples.length} unreferenced sample image(s) from _astro/`);
      },
    },
  };
}

/**
 * Content-clusters plan 4.4 rule 9: unwraps Markdown links to planned pages that this build does not
 * contain (gated by dataGaps in production, or not written yet), so no content link 404s. Typos (paths
 * that are neither built nor planned) are left for check-links to fail. Each unwrapped link is logged as
 * `[gated-link]`.
 * @returns {import('astro').AstroIntegration}
 */
function gatedLinks() {
  return {
    name: 'cg-gated-links',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const dist = fileURLToPath(dir);
        const report = processDist(dist.replace(/\/$/, ''), fileURLToPath(new URL('.', import.meta.url)));
        for (const r of report) logger.warn(`[gated-link] ${r.file}: link to unbuilt planned page ${r.path} unwrapped`);
        if (report.length > 0) logger.warn(`unwrapped ${report.length} content link(s) to unbuilt planned pages`);
      },
    },
  };
}

// DEPLOY_ENV: 'preview' (default) | 'production'. Preview = noindex everywhere + samples visible.
// Read in code via `import { DEPLOY_ENV } from 'astro:env/server'`.
export default defineConfig({
  site: SITE,
  // Parallel builds of one tree must not share the content-layer cache (data-store.json): set
  // ASTRO_CACHE_DIR to a private folder per build (content-clusters conventions, section 9).
  ...(process.env.ASTRO_CACHE_DIR ? { cacheDir: process.env.ASTRO_CACHE_DIR } : {}),
  trailingSlash: 'always',
  build: { format: 'directory' },
  // Two routes emitting one URL fail the build (default is 'warn').
  prerenderConflictBehavior: 'error',
  env: {
    schema: {
      DEPLOY_ENV: envField.enum({
        context: 'server',
        access: 'public',
        values: ['preview', 'production'],
        default: 'preview',
      }),
    },
  },
  compressHTML: true,
  // Astro 7 renders Markdown with Satteri; the default processor plus the [[video:id|title]] plugin and the
  // {{fact:topic.key}} / [[facts:topic]] plugin (figures live in src/content/facts/).
  markdown: { processor: satteri({ mdastPlugins: [satteriInlineVideo(), satteriFacts()] }) },
  prefetch: { prefetchAll: false, defaultStrategy: 'hover' },
  image: { layout: 'constrained', responsiveStyles: true },
  fonts: [
    {
      provider: fontProviders.fontsource(),
      name: 'Figtree',
      cssVariable: '--font-figtree',
      weights: ['300 900'],
      styles: ['normal'],
      subsets: ['latin', 'latin-ext'],
      fallbacks: ['ui-sans-serif', 'system-ui', 'sans-serif'],
    },
  ],
  integrations: [
    dropSampleAssets(),
    gatedLinks(),
    sitemap({
      filter: sitemapFilter,
      namespaces: { news: false, xhtml: false, image: false, video: false },
      serialize: sitemapSerialize,
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
    // Astro builds for esnext, so the CSS minifier (lightningcss) would drop -webkit-backdrop-filter
    // that Safari before 18 needs (sticky header, #mbar, story reply bar). Target Tailwind v4's own
    // browser baseline instead.
    build: { cssTarget: ['chrome111', 'edge111', 'firefox128', 'safari16.4', 'ios16.4'] },
  },
});

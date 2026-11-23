// Production gates (plan section 7). Preview builds show everything, with the amber banners and
// "örnek" labels; a DEPLOY_ENV=production build drops anything that is sample, unreviewed,
// unconfirmed or carries data gaps.
//
// The predicates are pure and take the environment as an optional last argument (default: the real
// build environment) so they can be unit tested for both modes. The async helpers read collections
// through a dynamic import of `astro:content`, so importing this module in a unit test does not need it.
import { isProd } from '@/lib/placeholder';
import { markNotBuilt } from '@/lib/urls';

export type CountryLineStatus = 'confirmed' | 'conditional' | 'none';

/** True when sample data (isSample) may be rendered: preview only. */
export function showSamples(prod: boolean = isProd): boolean {
  return !prod;
}

/** Keeps sample entries on preview and removes them in production. Works on any `{ isSample }` list. */
export function withoutSamples<T extends { isSample?: boolean }>(items: readonly T[], prod: boolean = isProd): T[] {
  return prod ? items.filter((item) => !item.isSample) : [...items];
}

/**
 * Data gap of the weekly bot's template page (src/content/pages/rehber/otomatik-sablon.md). The panel clones the
 * source file; the page itself is never built, on preview either (it would be an orphan with placeholder copy).
 */
export const TEMPLATE_GAP = 'hermes-template';

/** A page with non-empty dataGaps is built on preview (with a banner) and skipped in production. */
export function pageIsBuilt(page: { dataGaps: readonly string[] }, prod: boolean = isProd): boolean {
  if (page.dataGaps.includes(TEMPLATE_GAP)) return false;
  return !prod || page.dataGaps.length === 0;
}

/** Amber "veri bekleniyor" banner: preview pages that carry gaps. */
export function pageShowsGapBanner(page: { dataGaps: readonly string[] }, prod: boolean = isProd): boolean {
  return !prod && page.dataGaps.length > 0;
}

/** Stories: samples and entries without written consent never reach production. */
export function storyIsShown(story: { isSample: boolean; consent: { written: boolean } }, prod: boolean = isProd): boolean {
  return !prod || (!story.isSample && story.consent.written);
}

/** FAQs: unreviewed entries render on preview only. */
export function faqIsShown(faq: { reviewed: boolean }, prod: boolean = isProd): boolean {
  return !prod || faq.reviewed;
}

/**
 * Destination tiles: a country/line tile renders in production only for `confirmed` rows. Rows with
 * status `none` never render. Every seed row starts `conditional` (open question Q5).
 */
export function destinationIsShown(status: CountryLineStatus, prod: boolean = isProd): boolean {
  if (status === 'none') return false;
  return !prod || status === 'confirmed';
}

/**
 * Where a `kosullu` redirect row resolves: the new path when the country/line is confirmed (or on
 * preview, where every planned page exists), otherwise the fallback hub. Used by WP-16.
 */
export function resolveConditionalTarget(
  row: { status: CountryLineStatus; path: string },
  fallback: string,
  prod: boolean = isProd,
): string {
  return destinationIsShown(row.status, prod) ? row.path : fallback;
}

/** Offices: an unverified office is built with noindex and stays out of the sitemap. */
export function officeIsIndexable(office: { verified: boolean }): boolean {
  return office.verified;
}

/** LocalBusiness JSON-LD and "Yol tarifi" need a verified office with address and geo. */
export function officeHasLocalBusiness(office: {
  verified: boolean;
  address: object | null;
  geo: object | null;
}): boolean {
  return office.verified && office.address !== null && office.geo !== null;
}

// ---------------------------------------------------------------------------
// Collection helpers (read `astro:content` lazily)
// ---------------------------------------------------------------------------

/** Pages that pass the gates in this build, in collection order. */
export async function getBuiltPages() {
  const { getCollection } = await import('astro:content');
  return getCollection('pages', ({ data }) => pageIsBuilt(data));
}

/** Stories visible in this build. */
export async function getVisibleStories() {
  const { getCollection } = await import('astro:content');
  return getCollection('stories', ({ data }) => storyIsShown(data));
}

/** FAQs visible in this build. */
export async function getVisibleFaqs() {
  const { getCollection } = await import('astro:content');
  return getCollection('faqs', ({ data }) => faqIsShown(data));
}

/** Country/line rows whose destination tile renders in this build. */
export async function getVisibleCountryLines() {
  const { getCollection } = await import('astro:content');
  return getCollection('countryLines', ({ data }) => destinationIsShown(data.status));
}

let applied: Promise<void> | null = null;

/**
 * Tells urls.ts which page routes the gates drop in this build, so `href()` throws for them
 * (invariant 4: a link to an unbuilt route fails the build). Idempotent; call it once from any
 * module that resolves links (layout, nav, getStaticPaths).
 */
export function applyPageGates(): Promise<void> {
  applied ??= (async () => {
    const { getCollection } = await import('astro:content');
    for (const entry of await getCollection('pages')) {
      if (!pageIsBuilt(entry.data)) markNotBuilt(entry.data.path);
    }
  })();
  return applied;
}

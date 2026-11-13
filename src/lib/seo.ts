// Page SEO model and build-time rules (plan 6.2). Rules throw, so `astro build` fails on a bad page.
// Same limits as AG meta-dogrula.mjs lines 16-34. Uniqueness across pages is checked after the
// build by scripts/check-seo.mjs (WP-18).
import { site } from '@/data/site';
import { canonical as canonicalUrl } from '@/lib/urls';
import type { JsonLdNode } from '@/lib/jsonld';

export type PageType = 'WebPage' | 'CollectionPage' | 'ContactPage' | 'AboutPage';
export type Crumb = [name: string, path: string];

export interface PageSeo {
  /** <=60 chars incl. brand suffix; format "{Topic}: {qualifier} | Campus Global". */
  title: string;
  /** 70..155 chars. */
  description: string;
  /** '/dil-okullari/malta/' (must match PATH_RE). */
  path: string;
  type?: 'website' | 'article';
  pageType?: PageType;
  /** Production semantics. Preview builds force noindex in the head regardless (SeoHead). */
  noindex?: boolean;
  /**
   * false: no `<link rel="canonical">` and og:url points at the home page. Only for the 404 page,
   * whose path has no route of its own (a self canonical would be a broken link). Default true.
   */
  canonical?: boolean;
  /** Site path or absolute URL; default site.ogImage. */
  ogImage?: string;
  /** First ['Ana sayfa', '/'], last item path === path. */
  breadcrumb?: Crumb[];
  publishedAt?: Date;
  modifiedAt?: Date;
  /** Extra JSON-LD nodes from the template (Service, FAQPage, WebApplication, LocalBusiness, Article, ItemList). */
  jsonld?: Array<JsonLdNode | null | undefined>;
  /** Page-level gap keys from frontmatter `dataGaps`; reported in the preview cg-gaps meta. */
  dataGaps?: string[];
}

/** Frontmatter fields resolveSeo() reads. Structural, so it accepts a `pages` CollectionEntry or a plain object. */
export interface SeoSource {
  data: {
    path: string;
    title: string;
    description: string;
    template?: string;
    breadcrumb?: Crumb[];
    noindex?: boolean;
    dataGaps?: string[];
    updatedDate?: Date;
    publishedDate?: Date;
  };
}

export const BRAND_SUFFIX = ` | ${site.name}`;
export const TITLE_MAX = 60;
export const DESCRIPTION_MIN = 70;
export const DESCRIPTION_MAX = 155;
export const PATH_RE = /^\/([a-z0-9-]+\/)*$/;
const EM_DASH = String.fromCharCode(0x2014);

/** Hub and index templates are CollectionPage (they render a visible list of child pages). */
const COLLECTION_TEMPLATES = new Set(['T02', 'T03H', 'T10H', 'T11H', 'T15']);

/** Default schema.org page type from the template code and path. */
export function pageTypeFor(template: string | undefined, path: string): PageType {
  if (path === '/iletisim/') return 'ContactPage';
  if (path === '/hakkimizda/') return 'AboutPage';
  if (template && COLLECTION_TEMPLATES.has(template)) return 'CollectionPage';
  return 'WebPage';
}

/** "{topic} | Campus Global". */
export function withBrand(topic: string): string {
  return `${topic}${BRAND_SUFFIX}`;
}

/** Absolute self canonical with a trailing slash (re-exported from urls.ts, the single implementation). */
export function canonical(path: string): string {
  const url = canonicalUrl(path);
  if (!url.endsWith('/')) throw new Error(`canonical(): no trailing slash in ${url}`);
  return url;
}

/** Problems of one PageSeo (empty list = valid). */
export function seoProblems(seo: PageSeo): string[] {
  const p: string[] = [];
  const where = seo.path || '(no path)';
  if (!seo.title || !seo.title.trim()) p.push(`${where}: empty title`);
  else if (seo.title.length > TITLE_MAX) p.push(`${where}: title is ${seo.title.length} chars (max ${TITLE_MAX})`);
  const d = seo.description?.length ?? 0;
  if (d < DESCRIPTION_MIN || d > DESCRIPTION_MAX) {
    p.push(`${where}: description is ${d} chars (allowed ${DESCRIPTION_MIN}-${DESCRIPTION_MAX})`);
  }
  if (!PATH_RE.test(seo.path ?? '')) p.push(`${where}: path does not match ${PATH_RE}`);
  const crumbs = seo.breadcrumb ?? [];
  if (crumbs.length > 0) {
    if (crumbs[0][1] !== '/') p.push(`${where}: first breadcrumb item must be the home page "/"`);
    const last = crumbs[crumbs.length - 1];
    if (last[1] !== seo.path) p.push(`${where}: last breadcrumb item "${last[1]}" must equal the page path`);
    crumbs.forEach(([name, path], i) => {
      if (!name || !name.trim()) p.push(`${where}: breadcrumb item ${i + 1} has no name`);
      if (!PATH_RE.test(path)) p.push(`${where}: breadcrumb item ${i + 1} path "${path}" is invalid`);
    });
  }
  const texts = [seo.title, seo.description, ...crumbs.map(([name]) => name)];
  if (texts.some((t) => typeof t === 'string' && t.includes(EM_DASH))) p.push(`${where}: contains U+2014 (em dash)`);
  if (seo.ogImage && !/^(\/[^/]|https:\/\/)/.test(seo.ogImage)) p.push(`${where}: ogImage must be a site path or https URL`);
  return p;
}

/** Throws with every problem listed (fails `astro build`). Returns the input for chaining. */
export function assertSeo(seo: PageSeo): PageSeo {
  const problems = seoProblems(seo);
  if (problems.length) throw new Error(`Invalid page SEO:\n- ${problems.join('\n- ')}`);
  return seo;
}

/** override > frontmatter > defaults. The result is validated (throws on a rule break). */
export function resolveSeo(entry: SeoSource, overrides: Partial<PageSeo> = {}): PageSeo {
  const fm = entry.data;
  const path = overrides.path ?? fm.path;
  const template = fm.template;
  const resolved: PageSeo = {
    title: fm.title,
    description: fm.description,
    path,
    type: template === 'T09' ? 'article' : 'website',
    pageType: pageTypeFor(template, path),
    noindex: fm.noindex ?? false,
    ogImage: site.ogImage,
    breadcrumb: fm.breadcrumb,
    publishedAt: fm.publishedDate,
    modifiedAt: fm.updatedDate,
    jsonld: [],
    dataGaps: fm.dataGaps ?? [],
    ...stripUndefined(overrides),
  };
  return assertSeo(resolved);
}

function stripUndefined<T extends object>(o: T): Partial<T> {
  return Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined)) as Partial<T>;
}

/** The robots value as it would ship to production (index unless the page says noindex). */
export function prodRobots(seo: PageSeo): 'index' | 'noindex' {
  return seo.noindex ? 'noindex' : 'index';
}

/** The robots meta content for this build: preview always noindex,follow. */
export function robotsContent(seo: PageSeo, production: boolean): string {
  return !production || seo.noindex ? 'noindex,follow' : 'index,follow,max-image-preview:large';
}

/** Absolute og:image URL. */
export function ogImageUrl(seo: PageSeo): string {
  return new URL(seo.ogImage ?? site.ogImage, `${site.url}/`).href;
}

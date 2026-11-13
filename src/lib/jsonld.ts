// JSON-LD builders with the Avrupa Göç @id scheme (plan 6.4, R 02 section 1.5), origin site.url.
// Rules (invariant 5): only visible facts; never SearchAction, AggregateRating or Review; FAQPage only
// where the same FAQ is visible; LocalBusiness only for a verified office with an address.
import { site } from '@/data/site';
import { canonical, href } from '@/lib/urls';

export type JsonLdNode = Record<string, unknown>;
export interface JsonLdGraph {
  '@context': 'https://schema.org';
  '@graph': JsonLdNode[];
}

/** Minimal page facts the builders need (a subset of PageSeo, so seo.ts and jsonld.ts stay decoupled). */
export interface GraphPage {
  title: string;
  description: string;
  path: string;
  pageType?: 'WebPage' | 'CollectionPage' | 'ContactPage' | 'AboutPage';
  breadcrumb?: Array<[name: string, path: string]>;
  publishedAt?: Date;
  modifiedAt?: Date;
  ogImage?: string;
}

const ORIGIN = site.url;
const LANG = 'tr-TR';
export const ids = {
  organization: `${ORIGIN}/#organization`,
  website: `${ORIGIN}/#website`,
  webpage: (path: string) => `${canonical(path)}#webpage`,
  breadcrumb: (path: string) => `${canonical(path)}#breadcrumb`,
  service: (path: string) => `${canonical(path)}#service`,
  faq: (path: string) => `${canonical(path)}#faq`,
  app: (path: string) => `${canonical(path)}#app`,
  article: (path: string) => `${canonical(path)}#article`,
  list: (path: string) => `${canonical(path)}#list`,
  video: (path: string, id: string) => `${canonical(path)}#video-${id}`,
  course: (path: string, slug: string) => `${canonical(path)}#course-${slug}`,
  office: (slug: string) => `${canonical(`/ofisler/${slug}/`)}#office`,
};

const ref = (id: string) => ({ '@id': id });
const TURKIYE = { '@type': 'Country', name: 'Türkiye' };

/** Absolute URL for a site path or an already absolute URL. */
export function absolute(pathOrUrl: string): string {
  return new URL(pathOrUrl, `${ORIGIN}/`).href;
}

/** site.phone.tel '+902129092034' -> '+90 212 909 20 34' (display grouping of the confirmed number). */
export function telephoneDisplay(): string {
  return `+90 ${site.phone.display.replace(/^0/, '')}`;
}

/** Drops null, undefined, empty strings, empty arrays and empty objects (AG jsonld.mjs clean()). */
export function clean<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map(clean).filter((v) => !isEmpty(v)) as T;
  }
  if (value && typeof value === 'object' && !(value instanceof Date)) {
    const out: Record<string, unknown> = {};
    for (const [key, v] of Object.entries(value as Record<string, unknown>)) {
      const cleaned = clean(v);
      if (!isEmpty(cleaned)) out[key] = cleaned;
    }
    return out as T;
  }
  return value;
}

function isEmpty(v: unknown): boolean {
  if (v === null || v === undefined || v === '') return true;
  if (Array.isArray(v)) return v.length === 0;
  if (v instanceof Date) return false;
  if (typeof v === 'object') return Object.keys(v as object).length === 0;
  return false;
}

const isoDate = (d?: Date) => (d ? d.toISOString().slice(0, 10) : undefined);

export interface OrganizationOptions {
  /** Compact node (@id, name, url, logo) for every page other than "/". */
  compact?: boolean;
  /** Slugs of verified offices with a built page; each becomes a `department` reference. */
  departments?: string[];
}

export function organization({ compact = false, departments = [] }: OrganizationOptions = {}): JsonLdNode {
  const base: JsonLdNode = {
    '@type': 'Organization',
    '@id': ids.organization,
    name: site.name,
    url: `${ORIGIN}/`,
    logo: { '@type': 'ImageObject', url: absolute('/brand/logo-mark.png'), width: 500, height: 500 },
  };
  if (compact) return base;
  return {
    ...base,
    email: site.email,
    telephone: telephoneDisplay(),
    sameAs: Object.values(site.social).filter((v): v is string => typeof v === 'string' && v.length > 0),
    areaServed: TURKIYE,
    department: departments.map((slug) => ref(ids.office(slug))),
  };
}

/** WebSite node, home only. No potentialAction (sitelinks search box retired). */
export function website(): JsonLdNode {
  return {
    '@type': 'WebSite',
    '@id': ids.website,
    url: `${ORIGIN}/`,
    name: site.name,
    inLanguage: LANG,
    publisher: ref(ids.organization),
  };
}

/** WebPage (or a subtype) for every page. */
export function webPage(page: GraphPage): JsonLdNode {
  const url = canonical(page.path);
  const isHome = page.path === '/';
  return {
    '@type': page.pageType ?? 'WebPage',
    '@id': ids.webpage(page.path),
    url,
    name: page.title,
    description: page.description,
    inLanguage: LANG,
    isPartOf: ref(ids.website),
    breadcrumb: (page.breadcrumb?.length ?? 0) >= 2 ? ref(ids.breadcrumb(page.path)) : undefined,
    about: isHome ? ref(ids.organization) : undefined,
    datePublished: isoDate(page.publishedAt),
    dateModified: isoDate(page.modifiedAt),
  };
}

/** BreadcrumbList for pages with 2+ items; `item` is an absolute URL string (AG jsonld.mjs shape). */
export function breadcrumb(path: string, items: Array<[name: string, path: string]>): JsonLdNode | null {
  if (items.length < 2) return null;
  return {
    '@type': 'BreadcrumbList',
    '@id': ids.breadcrumb(path),
    itemListElement: items.map(([name, itemPath], i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name,
      item: canonical(itemPath),
    })),
  };
}

/** Service for line and country pages (T02/T04/T07). Name is the last breadcrumb item. */
export function service(page: GraphPage): JsonLdNode {
  const crumbs = page.breadcrumb ?? [];
  const name = crumbs.length ? crumbs[crumbs.length - 1][0] : page.title;
  return {
    '@type': 'Service',
    '@id': ids.service(page.path),
    name,
    serviceType: 'Yurtdışı eğitim danışmanlığı',
    description: page.description,
    url: canonical(page.path),
    provider: ref(ids.organization),
    areaServed: TURKIYE,
  };
}

export interface FaqItem {
  q: string;
  a: string;
}

/** FAQPage. Only call it with the exact items the page renders visibly in <Faq>. */
export function faqPage(path: string, items: FaqItem[]): JsonLdNode | null {
  if (items.length === 0) return null;
  return {
    '@type': 'FAQPage',
    '@id': ids.faq(path),
    mainEntity: items.map(({ q, a }) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: { '@type': 'Answer', text: a },
    })),
  };
}

/** WebApplication for tool pages. */
export function webApplication(page: GraphPage, name?: string): JsonLdNode {
  const crumbs = page.breadcrumb ?? [];
  return {
    '@type': 'WebApplication',
    '@id': ids.app(page.path),
    name: name ?? (crumbs.length ? crumbs[crumbs.length - 1][0] : page.title),
    url: canonical(page.path),
    applicationCategory: 'EducationalApplication',
    operatingSystem: 'Any',
    isAccessibleForFree: true,
    inLanguage: LANG,
    provider: ref(ids.organization),
  };
}

/** Office facts the LocalBusiness builder reads (structural subset of the offices collection). */
export interface OfficeFacts {
  slug: string;
  cityName: string;
  verified: boolean;
  address: { street: string; postalCode: string | null; locality: string; region: string } | null;
  geo?: { lat: number; lng: number } | null;
  phone?: string | null;
  openingHours?: Array<{ days: string[]; opens: string; closes: string }> | null;
  image?: string | null;
}

const DAY_NAMES: Record<string, string> = {
  Mo: 'Monday', Tu: 'Tuesday', We: 'Wednesday', Th: 'Thursday', Fr: 'Friday', Sa: 'Saturday', Su: 'Sunday',
};

/** LocalBusiness for one office page. Returns null unless the office is verified and has an address. */
export function localBusiness(office: OfficeFacts): JsonLdNode | null {
  if (!office.verified || !office.address) return null;
  const path = `/ofisler/${office.slug}/`;
  return {
    '@type': 'LocalBusiness',
    '@id': ids.office(office.slug),
    name: `${site.name} ${office.cityName} Ofisi`,
    url: canonical(path),
    image: office.image ? absolute(office.image) : undefined,
    telephone: office.phone ?? undefined,
    email: site.email,
    address: {
      '@type': 'PostalAddress',
      streetAddress: office.address.street,
      addressLocality: office.address.locality,
      addressRegion: office.address.region,
      postalCode: office.address.postalCode,
      addressCountry: 'TR',
    },
    geo: office.geo ? { '@type': 'GeoCoordinates', latitude: office.geo.lat, longitude: office.geo.lng } : undefined,
    openingHoursSpecification: (office.openingHours ?? []).map((h) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: h.days.map((d) => DAY_NAMES[d] ?? d),
      opens: h.opens,
      closes: h.closes,
    })),
    parentOrganization: ref(ids.organization),
  };
}

export interface ArticleAuthor {
  name: string;
  url?: string | null;
  jobTitle?: string | null;
}

/**
 * Article for guides (T09). `author` is a consultant only if they wrote the text; a reviewer is shown
 * in the visible byline only (AG byline rule). Without an author the Organization is referenced.
 */
export function article(page: GraphPage, opts: { headline: string; author?: ArticleAuthor | null }): JsonLdNode {
  return {
    '@type': 'Article',
    '@id': ids.article(page.path),
    headline: opts.headline,
    description: page.description,
    image: [absolute(page.ogImage ?? site.ogImage)],
    datePublished: isoDate(page.publishedAt),
    dateModified: isoDate(page.modifiedAt ?? page.publishedAt),
    author: opts.author
      ? { '@type': 'Person', name: opts.author.name, url: opts.author.url, jobTitle: opts.author.jobTitle }
      : ref(ids.organization),
    publisher: ref(ids.organization),
    mainEntityOfPage: ref(ids.webpage(page.path)),
    inLanguage: LANG,
  };
}

/**
 * VideoObject for a video shown on the page. Google needs name, thumbnailUrl and uploadDate, so a
 * video without a known upload date gets no node.
 */
export function videoObject(page: GraphPage, v: { id: string; title: string; uploaded?: string; seconds?: number }): JsonLdNode | null {
  if (!v.uploaded) return null;
  const s = v.seconds ? Math.round(v.seconds) : 0;
  return {
    '@type': 'VideoObject',
    '@id': ids.video(page.path, v.id),
    name: v.title,
    description: `${v.title}${/[.?!]$/.test(v.title) ? '' : '.'} ${page.description}`,
    thumbnailUrl: [absolute(`/videos/stories/${v.id}.webp`)],
    contentUrl: absolute(`/videos/stories/${v.id}.mp4`),
    uploadDate: v.uploaded,
    duration: s > 0 ? `PT${Math.floor(s / 60)}M${s % 60}S` : undefined,
    publisher: ref(ids.organization),
    inLanguage: LANG,
  };
}

/**
 * ItemList for hubs and indexes with a visible tile or card list (T02, T03H, T10H, T11H).
 * Build it from the same array the template renders. href() throws for a route that is not built.
 */
export function itemList(path: string, items: Array<{ name: string; path: string }>): JsonLdNode | null {
  if (items.length === 0) return null;
  return {
    '@type': 'ItemList',
    '@id': ids.list(path),
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      url: canonical(href(item.path)),
    })),
  };
}

/** ASCII fragment for an @id from a (Turkish) name: "Yoğun İngilizce (ışık)" -> "yogun-ingilizce-isik". */
export function idSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/ı/g, 'i')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export interface CourseBandInput {
  weeksMin: number;
  /** Absent for an open-ended band ("24+ weeks"). */
  weeksMax?: number;
  pricePerWeek: number;
}

export interface CourseInput {
  name: string;
  description: string;
  provider: { name: string; url: string };
  currency: string;
  /** ISO dates the price list is valid for. */
  validFrom?: string;
  validThrough?: string;
  bands: CourseBandInput[];
}

/**
 * Course for one language-school course on a campus page, with one Offer per week band (price per week,
 * the band as eligibleQuantity in weeks). Only figures the page shows; no rating or review properties.
 * The provider is a nested Organization (the page graph keeps exactly one top-level Organization).
 */
export function course(path: string, input: CourseInput): JsonLdNode {
  const url = canonical(path);
  return {
    '@type': 'Course',
    '@id': ids.course(path, idSlug(input.name)),
    name: input.name,
    description: input.description,
    url,
    provider: { '@type': 'Organization', name: input.provider.name, url: input.provider.url },
    offers: input.bands.map((band) => ({
      '@type': 'Offer',
      url,
      price: band.pricePerWeek,
      priceCurrency: input.currency,
      validFrom: input.validFrom,
      validThrough: input.validThrough,
      priceSpecification: { '@type': 'UnitPriceSpecification', price: band.pricePerWeek, priceCurrency: input.currency, unitCode: 'WEE' },
      eligibleQuantity: { '@type': 'QuantitativeValue', minValue: band.weeksMin, maxValue: band.weeksMax, unitCode: 'WEE' },
    })),
  };
}

export interface GraphOptions {
  /** Verified office slugs for Organization.department (home only). */
  departments?: string[];
  /** Extra nodes from the template (Service, FAQPage, WebApplication, LocalBusiness, Article, ItemList). */
  extra?: Array<JsonLdNode | null | undefined>;
}

/** One @graph per page: Organization (full on "/", compact elsewhere), WebSite ("/"), WebPage, breadcrumb, extras. */
export function buildGraph(page: GraphPage, opts: GraphOptions = {}): JsonLdGraph {
  const isHome = page.path === '/';
  const nodes: Array<JsonLdNode | null | undefined> = [
    organization({ compact: !isHome, departments: opts.departments }),
    isHome ? website() : null,
    webPage(page),
    breadcrumb(page.path, page.breadcrumb ?? []),
    ...(opts.extra ?? []),
  ];
  return {
    '@context': 'https://schema.org',
    '@graph': nodes.filter((n): n is JsonLdNode => !!n).map((n) => clean(n)),
  };
}

/** Serialises a graph for a <script type="application/ld+json"> body ("<" escaped). */
export function serializeGraph(graph: JsonLdGraph): string {
  return JSON.stringify(graph).replace(/</g, '\\u003c');
}

const FORBIDDEN_KEYS = ['aggregateRating', 'review', 'reviews', 'potentialAction'];
const FORBIDDEN_TYPES = ['AggregateRating', 'Review', 'SearchAction'];
const ABSOLUTE_URL = /^https:\/\/[^/\s]+\/\S*$/;
const EM_DASH = String.fromCharCode(0x2014);

function typesOf(node: JsonLdNode): string[] {
  const t = node['@type'];
  return Array.isArray(t) ? t.map(String) : t === undefined ? [] : [String(t)];
}

/** Walks every object in a value (nodes and nested objects). */
function walk(value: unknown, visit: (obj: JsonLdNode, where: string) => void, where = '@graph'): void {
  if (Array.isArray(value)) {
    value.forEach((v, i) => walk(v, visit, `${where}[${i}]`));
  } else if (value && typeof value === 'object') {
    visit(value as JsonLdNode, where);
    for (const [k, v] of Object.entries(value as JsonLdNode)) walk(v, visit, `${where}.${k}`);
  }
}

const normaliseText = (s: string) => s.replace(/\s+/g, ' ').trim();

export interface CheckOptions {
  /**
   * Visible text of the rendered page (post-build check). When given, every FAQPage question
   * must appear in it. Build-time callers omit it; check-jsonld.mjs passes it.
   */
  pageText?: string;
}

/**
 * Structural checks (port of AG jsonld.mjs check(), lines 164-173, made stricter).
 * Returns a list of problems; an empty list means the graph passes.
 */
export function check(graph: JsonLdGraph, opts: CheckOptions = {}): string[] {
  const problems: string[] = [];
  const nodes = graph?.['@graph'];
  if (graph?.['@context'] !== 'https://schema.org') problems.push('@context must be https://schema.org');
  if (!Array.isArray(nodes)) return [...problems, '@graph must be an array'];

  walk(nodes, (obj, where) => {
    for (const key of FORBIDDEN_KEYS) {
      if (key in obj) problems.push(`${where}: forbidden property "${key}"`);
    }
    for (const t of typesOf(obj)) {
      if (FORBIDDEN_TYPES.includes(t)) problems.push(`${where}: forbidden type "${t}"`);
    }
    for (const [k, v] of Object.entries(obj)) {
      if (typeof v === 'string' && v.includes(EM_DASH)) problems.push(`${where}.${k}: contains U+2014`);
    }
  });

  const seen = new Set<string>();
  nodes.forEach((node, index) => {
    const at = `@graph[${index}]`;
    const types = typesOf(node);
    const id = node['@id'];
    if (types.length === 0) problems.push(`${at}: node without @type`);
    if (typeof id !== 'string' || !ABSOLUTE_URL.test(id)) problems.push(`${at}: @id must be an absolute URL`);
    else if (seen.has(id)) problems.push(`${at}: duplicate @id ${id}`);
    else seen.add(id);

    if (types.includes('LocalBusiness')) {
      const address = node.address as JsonLdNode | undefined;
      if (!node.name || !address || !address.streetAddress || !address.addressLocality) {
        problems.push(`${at}: LocalBusiness needs name + address`);
      }
    }
    if (types.includes('BreadcrumbList')) {
      const items = node.itemListElement;
      if (!Array.isArray(items) || items.length < 2) {
        problems.push(`${at}: BreadcrumbList needs 2+ items`);
      } else {
        items.forEach((li: JsonLdNode, i: number) => {
          const ok =
            li?.['@type'] === 'ListItem' &&
            li.position === i + 1 &&
            typeof li.name === 'string' &&
            li.name.trim() !== '' &&
            typeof li.item === 'string' &&
            ABSOLUTE_URL.test(li.item);
          if (!ok) problems.push(`${at}: BreadcrumbList item ${i + 1} incomplete`);
        });
      }
    }
    if ((types.includes('Article') || types.includes('BlogPosting')) && !node.headline) {
      problems.push(`${at}: Article without headline`);
    }
    if (types.includes('FAQPage')) {
      const qs = node.mainEntity;
      if (!Array.isArray(qs) || qs.length === 0) problems.push(`${at}: FAQPage without questions`);
      else {
        qs.forEach((q: JsonLdNode, i: number) => {
          const answer = q?.acceptedAnswer as JsonLdNode | undefined;
          if (q?.['@type'] !== 'Question' || !q.name || !answer?.text) {
            problems.push(`${at}: FAQ question ${i + 1} incomplete`);
          } else if (
            opts.pageText !== undefined &&
            !normaliseText(opts.pageText).includes(normaliseText(String(q.name)))
          ) {
            problems.push(`${at}: FAQ question ${i + 1} not visible on the page`);
          }
        });
      }
    }
  });
  return problems;
}

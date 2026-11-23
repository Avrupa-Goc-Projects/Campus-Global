// Shared page model for the `pages`-driven templates (WP-08: LineHubPage, DetailPage; also used by the
// PricePage / GuidePage / ExamPage owners). One function turns a `pages` entry into everything a
// template renders, so the visible blocks and the JSON-LD come from the same arrays:
// - stories: loadStories(keys), the same array goes to BaseLayout and Hero (data-story = index),
// - faqs: gated by faqIsShown(); <Faq> renders them and faqPage() gets the same items,
// - tiles: resolveTiles() output; <DestinationGrid> renders the same input and itemList() gets it,
// - related: resolveRelated() (used by <RelatedCards>); an unknown route throws (fails the build).
//
// Section copy. The schema of plan section 7 carries data only (facts, chooser options, rows, ...).
// The mock also has a heading and a lead per section, hero trust items, chooser places/links and
// related card texts. The pages schema (src/content.config.ts) carries them as optional fields; the
// `SectionsExt` shape below mirrors them, and a page without `sections.heads` gets the neutral
// defaults in `defaultHeads()`.
import { getCollection, type CollectionEntry } from 'astro:content';
import countries from '@/data/countries.json';
import register from '@/data/register.json';
import { iconNames, type IconName } from '@/data/icons';
import { line as lineRec, type LineId } from '@/data/nav';
import { resolveTiles, type ResolvedTile, type TileInput } from '@/components/sections/destinations';
import { loadStories, type StoryRef } from '@/components/sections/stories';
import { applyPageGates, faqIsShown, pageShowsGapBanner } from '@/lib/gates';
import { faqPage, itemList, service, type FaqItem, type JsonLdNode } from '@/lib/jsonld';
import { BRAND_SUFFIX, resolveSeo, type PageSeo } from '@/lib/seo';
import { href, normalizePath, routeIndex } from '@/lib/urls';

export type PageEntry = CollectionEntry<'pages'>;
export type PageData = PageEntry['data'];
type Sections = PageData['sections'];

/** Heading and lead of one section (`h2.h2` + `p.lead` in `.sec-head`). */
export interface SectionHead {
  title: string;
  lead?: string;
}

export type HeadKey = 'facts' | 'chooser' | 'destinations' | 'topics' | 'process' | 'costs' | 'faq' | 'related' | 'lead';

export interface RelatedInput {
  path: string;
  icon?: string;
  title?: string;
  text?: string;
  /** Card action label in place of "Sayfaya git" (tools default to TOOL_ACTIONS). */
  action?: string;
}

/** Action labels of the tool cards (UX pass A10): the card says what the tool does. */
export const TOOL_ACTIONS: Readonly<Record<string, string>> = {
  '/araclar/nc-hesaplama/': 'NC’ni hesapla',
  '/araclar/yks-ile-almanya-tercih-robotu/': 'Robotu aç',
  '/araclar/uygunluk-kontrolu/': 'Uygunluğunu gör',
  '/araclar/butce-hesaplama/': 'Bütçeni çıkar',
  '/araclar/dil-okulu-fiyat-hesaplama/': 'Fiyatı gör',
};

/** Optional section copy the templates read when the schema provides it (see the header). */
export interface SectionsExt {
  heads?: Partial<Record<HeadKey, SectionHead>>;
  hero?: { trust?: Array<{ icon: string; text: string }>; railTitle?: string; micro?: string };
  chooser?: {
    qid?: string;
    options?: Array<{ places?: string; link?: { label: string; path: string } }>;
  };
  costs?: { icon?: string };
}

export interface RelatedCard {
  href: string;
  icon: IconName;
  title: string;
  text: string;
  /** Link label, default "Sayfaya git". */
  action?: string;
}

/** Templates whose routes [...slug].astro renders (the rest have dedicated page files). */
export const SLUG_TEMPLATES = ['T02', 'T03', 'T03H', 'T04', 'T05', 'T06', 'T07', 'T08', 'T09', 'T14', 'T15'] as const;
/** Hub templates: CollectionPage with an ItemList of the visible tiles (plan 6.4, C#13). */
export const HUB_TEMPLATES = new Set(['T02', 'T03H', 'T10H', 'T11H']);
/** Templates that get a Service node (plan 6.4), except the non-service hubs below. */
const SERVICE_TEMPLATES = new Set(['T02', 'T04', 'T07']);
const NO_SERVICE_LINES = new Set<LineId>(['rehber', 'sinav', 'arac']);

const known = new Set<string>(iconNames);

/** Paths of the content-clusters register (src/data/register.json): planned pages, built or not. */
const PLANNED = new Set<string>((register as Array<{ path: string }>).map((r) => r.path));

/** Throws for an icon name outside the 81 vendored Lucide icons (a typo fails the build). */
export function iconOf(name: string, where: string): IconName {
  if (!known.has(name)) throw new Error(`${where}: unknown icon "${name}"`);
  return name as IconName;
}

/** Turkish display name of a countries.json id ("almanya" -> "Almanya"); the input when unknown. */
export function countryName(country: string | undefined): string | undefined {
  if (!country) return undefined;
  const row = (countries as Array<{ id: string; nameTr: string }>).find((c) => c.id === country);
  return row?.nameTr ?? country;
}

/** Depth-2 headings of a rendered body, for the hero "Bu rehberde" card (UX pass A7). */
export function tocOf(headings: ReadonlyArray<{ depth: number; slug: string; text: string }>): { id: string; text: string }[] {
  return headings.filter((h) => h.depth === 2).map((h) => ({ id: h.slug, text: h.text }));
}

/** ISO alpha-2 flag code of a countries.json id ("italya" -> "it"); undefined when unknown. */
export function countryFlag(country: string | undefined): string | undefined {
  if (!country) return undefined;
  return (countries as Array<{ id: string; flag?: string }>).find((c) => c.id === country)?.flag || undefined;
}

const NUMBER_WORDS: Record<number, string> = { 2: 'İki', 3: 'Üç', 4: 'Dört', 5: 'Beş', 6: 'Altı' };

/** Topic of a page title: "Almanya’da üniversite: ... | Campus Global" -> "Almanya’da üniversite". */
export function titleTopic(title: string): string {
  const bare = title.endsWith(BRAND_SUFFIX) ? title.slice(0, -BRAND_SUFFIX.length) : title;
  return bare.split(':')[0].trim();
}

/** Neutral defaults for section headings when the page has no `sections.heads` entry. */
export function defaultHeads(data: Pick<PageData, 'breadcrumb' | 'sections'>): Record<HeadKey, SectionHead | undefined> {
  const crumbs = data.breadcrumb;
  const topic = crumbs[crumbs.length - 1][0];
  const steps = data.sections.process?.steps.length ?? 0;
  return {
    facts: { title: `${topic} kısaca` },
    chooser: { title: 'Hangisi sana yakın?' },
    destinations: undefined, // DestinationGrid default "Nereye gitmek istersin?"
    topics: data.sections.topics ? { title: data.sections.topics.title } : undefined,
    process: steps
      ? { title: 'Nasıl çalışıyoruz?', lead: `${NUMBER_WORDS[steps] ?? steps} adımda ne olacağını, sorularınla birlikte anlatalım.` }
      : undefined,
    costs: { title: 'Bütçeyi baştan görmek' },
    faq: { title: 'Aklına takılanlar' },
    related: { title: 'Buradan nereye?' },
    lead: undefined, // LeadForm defaults
  };
}

/** Section heads: frontmatter `sections.heads` over the defaults. */
export function headsOf(data: Pick<PageData, 'breadcrumb' | 'sections'>): Record<HeadKey, SectionHead | undefined> {
  const ext = (data.sections as Sections & SectionsExt).heads ?? {};
  const base = defaultHeads(data);
  return Object.fromEntries(
    (Object.keys(base) as HeadKey[]).map((k) => [k, ext[k] ?? base[k]]),
  ) as Record<HeadKey, SectionHead | undefined>;
}

/** Visible FAQ items in frontmatter order (unreviewed entries are preview only). Unknown ids throw. */
export async function loadFaqItems(refs: ReadonlyArray<{ id: string }>, where: string): Promise<FaqItem[]> {
  if (refs.length === 0) return [];
  const all = new Map((await getCollection('faqs')).map((e) => [e.id, e]));
  return refs.flatMap((ref) => {
    const entry = all.get(ref.id);
    if (!entry) throw new Error(`${where}: unknown FAQ "${ref.id}"`);
    return faqIsShown(entry.data) ? [{ q: entry.data.q, a: entry.data.a }] : [];
  });
}

/** First sentence of a text (the related-card fallback, so a card never carries a whole meta description). */
export function firstSentence(text: string): string {
  const m = text.match(/^.*?[.!?](?=\s|$)/);
  return (m ? m[0] : text).trim();
}

/**
 * Related cards. A path that is not a known route throws (unless it is a planned register page, which is
 * skipped with a warning), so a typo or a page that does not exist
 * fails the build (plan 8.4). A known page that a production gate drops is left out (decision U1)
 * with a build warning. Title, text and icon fall back to the target page: cardTitle or title
 * topic, cardText or the first sentence of the description, and line icon (mock C: short cards).
 */
export async function resolveRelated(items: ReadonlyArray<string | RelatedInput>, where: string): Promise<RelatedCard[]> {
  if (items.length === 0) return [];
  await applyPageGates();
  const pages = new Map((await getCollection('pages')).map((e) => [e.data.path, e.data]));
  const out: RelatedCard[] = [];
  for (const item of items) {
    const input: RelatedInput = typeof item === 'string' ? { path: item } : item;
    const key = normalizePath(input.path);
    const record = routeIndex.get(key);
    if (!record) {
      // A planned register page (plan 30 section 3.2) that no content file declares yet is skipped with a
      // warning, so parallel content batches can point at each other; any other unknown path is a typo.
      if (PLANNED.has(key)) {
        console.warn(`[related] ${where}: planned page "${key}" has no content file yet, card omitted`);
        continue;
      }
      throw new Error(`${where}: related path "${input.path}" is not a known route`);
    }
    if (!record.built) {
      console.warn(`[related] ${where}: "${key}" is not built in this environment, card omitted`);
      continue;
    }
    const target = pages.get(key);
    const lineIcon = target?.line ? lineRec(target.line).icon : undefined;
    out.push({
      href: href(key),
      icon: iconOf(input.icon ?? lineIcon ?? 'file-text', `${where} related "${key}"`),
      title: input.title ?? target?.cardTitle ?? titleTopic(target?.title ?? record.title),
      text: input.text ?? target?.cardText ?? firstSentence(target?.description ?? ''),
      action: input.action ?? TOOL_ACTIONS[key],
    });
  }
  return out;
}

/** Destination tile input from the frontmatter shape `[{ country: ref, line }]`. */
export function tileInputs(destinations: Sections['destinations']): TileInput[] {
  return (destinations ?? []).map((d) => ({ country: d.country.id, line: d.line, ...(d.tags ? { tags: d.tags } : {}) }));
}

/** Chooser options merged with the optional `places` / `link` extension, icons checked. */
export function chooserOptions(sections: Sections, where: string) {
  const ext = (sections as Sections & SectionsExt).chooser?.options ?? [];
  return (sections.chooser?.options ?? []).map((o, i) => ({
    ...o,
    icon: iconOf(o.icon, `${where} chooser`),
    places: ext[i]?.places,
    link: ext[i]?.link,
  }));
}

export interface PageModel {
  entry: PageEntry;
  data: PageData;
  sections: Sections & SectionsExt;
  heads: Record<HeadKey, SectionHead | undefined>;
  seo: PageSeo;
  stories: StoryRef[];
  faqs: FaqItem[];
  /** Tile input for <DestinationGrid>; `tiles` is its resolved output (same function, same order). */
  tileInput: TileInput[];
  tiles: ResolvedTile[];
  /** Page config for BaseLayout (preselects the forms). */
  page: { program?: LineId; country?: string };
  /** Turkish country name for the forms ("Almanya"). */
  country?: string;
  /** ISO alpha-2 code of the page's country ("it"), for the proof strip filter. */
  flag?: string;
  trust?: Array<{ icon: IconName; text: string }>;
  gapBanner: boolean;
}

/** ItemList items: tiles whose page is a built route (preview keeps planned links to pages not written yet). */
export function listItems(tiles: readonly ResolvedTile[]): Array<{ name: string; path: string }> {
  return tiles.filter((t) => routeIndex.get(t.path)?.built === true).map((t) => ({ name: t.name, path: t.path }));
}

/**
 * Builds the page model and its SEO (resolveSeo throws on a rule break, failing the build).
 * `extraJsonld` adds template-specific nodes (the school templates pass Course and ItemList nodes).
 */
export async function buildPageModel(entry: PageEntry, extraJsonld: ReadonlyArray<JsonLdNode | null> = []): Promise<PageModel> {
  await applyPageGates();
  const data = entry.data;
  const where = `page ${data.path}`;
  const sections = data.sections as Sections & SectionsExt;
  const stories = await loadStories(sections.stories.map((s) => s.id));
  const faqs = await loadFaqItems(sections.faqs, where);
  const tileInput = tileInputs(sections.destinations);
  const tiles = resolveTiles(tileInput);
  const hub = HUB_TEMPLATES.has(data.template);
  const crumbs = data.breadcrumb;

  const jsonld: Array<JsonLdNode | null> = [];
  const graphPage = { title: data.title, description: data.description, path: data.path, breadcrumb: crumbs };
  if (SERVICE_TEMPLATES.has(data.template) && !(data.line && NO_SERVICE_LINES.has(data.line))) jsonld.push(service(graphPage));
  if (hub) jsonld.push(itemList(data.path, listItems(tiles)));
  jsonld.push(faqPage(data.path, faqs));
  jsonld.push(...extraJsonld);

  const seo = resolveSeo(entry, { ogImage: data.ogImage?.src, jsonld });
  const country = countryName(data.country);
  // The page's own trust item(s); ICEF is left to the top bar (user 2026-11-05: no repeat under the hero).
  const trust = sections.hero?.trust?.map((t) => ({ icon: iconOf(t.icon, `${where} hero trust`), text: t.text }));
  return {
    entry,
    data,
    sections,
    heads: headsOf(data),
    seo,
    stories,
    faqs,
    tileInput,
    tiles,
    page: { ...(data.line ? { program: data.line } : {}), ...(country ? { country } : {}) },
    country,
    flag: countryFlag(data.country),
    trust,
    gapBanner: pageShowsGapBanner(data),
  };
}

/** Gap key segment of a page path: "/universite/almanya/" -> "universite.almanya" ("home" for "/"). */
export function gapPrefix(path: string): string {
  return path.slice(1, -1).replace(/\//g, '.') || 'home';
}

// ---- "Yeni rehberler" on the /rehber/ hub (2026-11-19) ----------------------------------------------------------
// The hub lists its guides by hand in the body, so a guide published later (panel "Yayına al", the weekly SEO job in
// ops/hermes-seo) had no inbound link and check-links rule 5 (no orphans) failed its build. The hub now adds every
// built, indexable one-level guide (/rehber/x/) that it does not link yet, newest updatedDate first, in the same
// build. Production semantics on every build (no data gaps, not noindex), so preview shows what production will;
// once an editor links a guide from the hub body, chooser or related list, it leaves this block.

/** The hub that carries the automatic list. */
export const NEW_GUIDES_HUB = '/rehber/';
const ONE_LEVEL_GUIDE = /^\/rehber\/[a-z0-9]+(?:-[a-z0-9]+)*\/$/;

export interface NewGuide {
  path: string;
  title: string;
  updated: string;
}

type GuideData = Pick<PageData, 'path' | 'title' | 'cardTitle' | 'noindex' | 'dataGaps' | 'updatedDate'>;
interface HubData {
  path: string;
  body?: string;
  sections: Pick<Sections, 'chooser' | 'related'>;
}

const internalPath = (raw: string): string | null => {
  const path = raw.replace(/[?#].*$/, '');
  if (!path.startsWith('/') || path.startsWith('//')) return null;
  return path.endsWith('/') || /\.[a-z0-9]+$/i.test(path) ? path : `${path}/`;
};

/** Internal paths the hub links by hand: Markdown and HTML links of its body, its chooser and its related cards. */
export function hubLinkedPaths(hub: HubData): Set<string> {
  const raw: string[] = [];
  const scan = (text: string) => {
    for (const m of text.matchAll(/\]\((\/[^)\s]*)|href="(\/[^"]*)"/g)) raw.push(m[1] ?? m[2]);
  };
  scan(hub.body ?? '');
  for (const option of hub.sections.chooser?.options ?? []) {
    scan(option.detail);
    if (option.link) raw.push(option.link.path);
  }
  for (const item of hub.sections.related ?? []) raw.push(typeof item === 'string' ? item : item.path);
  return new Set(raw.map(internalPath).filter((p): p is string => p !== null));
}

/** The guides the hub adds automatically (see above), newest first; an empty list renders nothing. */
export function newGuides(pages: readonly GuideData[], hub: HubData): NewGuide[] {
  const linked = hubLinkedPaths(hub);
  return pages
    .filter((p) => ONE_LEVEL_GUIDE.test(p.path) && p.path !== hub.path && p.dataGaps.length === 0 && !p.noindex && !linked.has(p.path))
    .map((p) => ({ path: p.path, title: p.cardTitle ?? titleTopic(p.title), updated: p.updatedDate.toISOString().slice(0, 10) }))
    .sort((a, b) => (a.updated === b.updated ? (a.path < b.path ? -1 : 1) : a.updated < b.updated ? 1 : -1));
}

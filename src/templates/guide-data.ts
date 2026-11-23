// The /rehber/ blog model (2026-11-23): every built, indexable guide (T09 under /rehber/) with its category, cover
// and card copy. The hub, the category pages and the "Bu kategoride diğer rehberler" row read this one list, so a
// guide published later (panel "Yayına al", the weekly SEO job) shows up in all three in the same build and is
// never an orphan (check-links rule 5): the hub links every category page, the category page links every guide.
import type { ImageMetadata } from 'astro';
import { getBuiltPages, applyPageGates } from '@/lib/gates';
import { categoryOf, GUIDE_CATEGORIES, guideCategory, type GuideCategory, type GuideCategoryId } from '@/lib/guides/categories';
import { countryLabel, guideCountry } from '@/lib/guides/countries';
import { matchesQuery, queryWords, searchText } from '@/lib/guides/search';
import { guideCover } from '@/lib/guides/cover-images';
import type { CoverKind } from '@/lib/guides/covers';
import { href } from '@/lib/urls';
import { firstSentence, titleTopic, type PageEntry } from './page-data';

/** The blog hub. */
export const GUIDE_HUB = '/rehber/';
const PRIORITY: Record<string, number> = { P0: 0, P1: 1, P2: 2 };

export interface GuideCard {
  path: string;
  href: string;
  title: string;
  text: string;
  category: GuideCategoryId;
  updated: Date;
  /** Country id the guide is about ("almanya"), or null. */
  country: string | null;
  /** Folded search text (title, H1, description, terms, category, country); see src/lib/guides/search.ts. */
  search: string;
  cover: { kind: CoverKind; image: ImageMetadata | null; alt: string };
}

type GuideSource = Pick<PageEntry, 'id' | 'data'>;

/** A blog guide: a T09 page under /rehber/ that production indexes. Drafts and the bot template are gated earlier. */
export function isBlogGuide(data: Pick<PageEntry['data'], 'path' | 'template' | 'noindex'>): boolean {
  return data.template === 'T09' && data.path.startsWith(GUIDE_HUB) && data.path !== GUIDE_HUB && !data.noindex;
}

/** Newest first; same day: P0 before P1 before P2, then by path (stable across builds). */
export function compareGuides(
  a: { updated: Date; priority?: string; path: string },
  b: { updated: Date; priority?: string; path: string },
): number {
  const d = b.updated.getTime() - a.updated.getTime();
  if (d !== 0) return d;
  const p = (PRIORITY[a.priority ?? 'P2'] ?? 2) - (PRIORITY[b.priority ?? 'P2'] ?? 2);
  if (p !== 0) return p;
  return a.path < b.path ? -1 : a.path > b.path ? 1 : 0;
}

/** Card model of one guide page. */
export function toGuideCard(entry: GuideSource): GuideCard {
  const d = entry.data;
  const category = categoryOf({ path: d.path, pill: d.pill, h1: d.h1 });
  const title = d.cardTitle ?? titleTopic(d.title);
  const country = guideCountry(d.path);
  const cat = guideCategory(category);
  const text = d.cardText ?? firstSentence(d.description);
  return {
    path: d.path,
    href: href(d.path),
    title,
    text,
    category,
    updated: d.updatedDate,
    country,
    search: searchText([title, d.h1, d.description, text, d.headTerm, ...(d.supportingTerms ?? []), cat.name, cat.short, country ? countryLabel(country) : null]),
    cover: guideCover({ path: d.path, fileId: entry.id, topic: title, category }),
  };
}

let cache: Promise<GuideCard[]> | null = null;

/** Every blog guide of this build, newest first. */
export function listGuides(): Promise<GuideCard[]> {
  cache ??= (async () => {
    await applyPageGates();
    const entries = (await getBuiltPages()).filter((e) => isBlogGuide(e.data));
    const prio = new Map(entries.map((e) => [e.data.path, e.data.priority]));
    return entries
      .map(toGuideCard)
      .sort((a, b) => compareGuides({ ...a, priority: prio.get(a.path) }, { ...b, priority: prio.get(b.path) }));
  })();
  return cache;
}

export interface CategoryGroup {
  category: GuideCategory;
  guides: GuideCard[];
}

/** Guides per category, in GUIDE_CATEGORIES order; empty categories are left out. */
export function groupGuides(guides: readonly GuideCard[]): CategoryGroup[] {
  return GUIDE_CATEGORIES.map((category) => ({ category, guides: guides.filter((g) => g.category === category.id) })).filter(
    (g) => g.guides.length > 0,
  );
}

/**
 * Up to `n` other guides of the same category: the ones after this guide in the newest-first list, wrapping round,
 * so every guide of a category gets links from its neighbours instead of all pointing at the newest three.
 */
export function siblingGuides(guides: readonly GuideCard[], path: string, n = 3): GuideCard[] {
  const self = guides.find((g) => g.path === path);
  if (!self) return [];
  const same = guides.filter((g) => g.category === self.category);
  const at = same.findIndex((g) => g.path === path);
  const out: GuideCard[] = [];
  for (let i = 1; i < same.length && out.length < n; i++) out.push(same[(at + i) % same.length]);
  return out;
}

export interface CountryCount {
  id: string;
  name: string;
  count: number;
}

/**
 * Countries the guides are about, with how many guides a search for the country name finds (the same matcher the
 * page uses, so a tile's count equals the result count). Only countries with at least `min` guides, most first.
 */
export function countryCounts(guides: readonly GuideCard[], min = 2): CountryCount[] {
  const ids = [...new Set(guides.map((g) => g.country).filter((c): c is string => !!c))];
  return ids
    .map((id) => {
      const words = queryWords(countryLabel(id));
      return { id, name: countryLabel(id), count: guides.filter((g) => matchesQuery(words, g.search)).length };
    })
    .filter((c) => c.count >= min)
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'tr'));
}

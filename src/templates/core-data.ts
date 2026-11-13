// Helpers for the WP-07 pages (home, contact, utility, 404). The dedicated page files read their
// SEO fields and hero text from src/content/pages/core/*.md; this module finds the entry and
// prepares the parts those templates share.
import { getCollection, type CollectionEntry } from 'astro:content';
import { applyPageGates } from '@/lib/gates';
import { normalizePath, routeIndex } from '@/lib/urls';
import type { RelatedInput } from './page-data';

export type CoreEntry = CollectionEntry<'pages'>;

/** The `pages` entry of a dedicated route. Throws when the content file is missing. */
export async function corePage(path: string): Promise<CoreEntry> {
  await applyPageGates();
  const key = normalizePath(path);
  const entry = (await getCollection('pages')).find((e) => e.data.path === key);
  if (!entry) throw new Error(`No pages entry for the dedicated route ${key} (src/content/pages/core/)`);
  return entry;
}

/**
 * Related cards whose target route exists in this build's route index. The line hubs are
 * written by other packages; until a hub's content file exists its card is left out (with a
 * build warning) instead of failing the build. RelatedCards still throws for a path that is
 * neither known nor planned here, and drops a known page that a production gate removes.
 */
export function knownRelated(items: readonly RelatedInput[], where: string): RelatedInput[] {
  return items.filter((item) => {
    const ok = routeIndex.has(normalizePath(item.path));
    if (!ok) console.warn(`[related] ${where}: "${item.path}" has no page yet, card left out`);
    return ok;
  });
}

/** "Hafta içi 09:00-18:30" -> "hafta içi 09:00-18:30" (Turkish lower case of the first letter). */
export function lowerFirst(text: string): string {
  return text.charAt(0).toLocaleLowerCase('tr-TR') + text.slice(1);
}

// Server-side pick of a page's topic illustration (public/illu, see topic-art.ts) from its route.
// Placement rule (user 2026-11-05: "put them in the right places, keep it plain and airy"): each
// page shows its topic doodle once, at the most human spot it has. Guide pages: the calm hero.
// Pages with the question form (chooser pages, home, contact): the form head. Other pages with a
// FAQ: the "Sorun burada yok mu?" corner. Kept apart from topic-art.ts, which client code imports.
import { getCollection } from 'astro:content';
import { normalizePath } from '@/lib/urls';
import { topicArtFor, type IlluKey } from './topic-art';

export async function pageArt(path: string): Promise<IlluKey> {
  const p = normalizePath(path);
  // Home: the acceptance moment (someone opening the letter) is the goal the form leads to.
  if (p === '/') return 'kabul';
  const entry = (await getCollection('pages')).find((e) => normalizePath(e.data.path) === p);
  return topicArtFor(entry?.data.line, p);
}

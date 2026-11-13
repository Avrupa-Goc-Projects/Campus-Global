// Which hero art a line gets, and whether a page can show it (see LineArt.astro).
import type { LineId } from '@/data/nav';
import type { StoryRef } from './stories';

export type ArtKind = 'deck' | 'map' | 'letter' | 'stairs' | 'pols' | 'ticket';

export const ART_KIND: Partial<Record<LineId, ArtKind>> = { dil: 'deck', uni: 'map', yl: 'letter', lise: 'stairs', yaz: 'pols', wt: 'ticket', ws: 'ticket' };

/** Non-parent stories with a slide, with their index in the page's story array (viewer index). */
export function artPeople(stories: readonly StoryRef[]): { s: StoryRef; i: number }[] {
  // One card per photo: two stories can share a stock photo (e.g. yaz and yaz_gb).
  const seen = new Set<string>();
  return stories.map((s, i) => ({ s, i })).filter(({ s }) => {
    if (s.parent || s.slides.length === 0 || seen.has(s.slides[0].img)) return false;
    seen.add(s.slides[0].img);
    return true;
  });
}

/** The art kind this page shows, or null (no art for the line, or photo art without photos). */
export function lineArtKind(line: LineId | undefined, stories: readonly StoryRef[]): ArtKind | null {
  const kind = line ? ART_KIND[line] : undefined;
  if (!kind) return null;
  const needsPhotos = kind === 'deck' || kind === 'pols';
  return needsPhotos && artPeople(stories).length === 0 ? null : kind;
}

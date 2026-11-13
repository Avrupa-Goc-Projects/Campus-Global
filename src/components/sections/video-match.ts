// Data for "Hangisi sana benziyor?" (VideoMatch.astro): one answer per who (student or parent) and
// stage, built from the video wall's own videos and our real pages (config: videoMatch in
// src/data/videoStories.ts). Peers are our own students in the config's country (the answer pages
// are about it). Pages a gate hides are dropped; a stage without videos or pages is left out.
import { getCollection } from 'astro:content';
import { resolveLink } from '@/data/nav';
import { videoMatch, type VideoStory } from '@/data/videoStories';
import { normalizePath } from '@/lib/urls';

export type Who = 'self' | 'parent';
export interface MatchLink { href: string; title: string }
export interface MatchStage { id: string; self: string; parent: string; peers: VideoStory[]; links: MatchLink[] }
export interface MatchAnswer { key: string; who: Who; stage: string; peers: VideoStory[]; links: MatchLink[] }

export async function buildMatch(videos: VideoStory[]): Promise<{ stages: MatchStage[]; answers: MatchAnswer[] }> {
  const pages = await getCollection('pages');
  const link = (path: string): MatchLink | null => {
    const href = resolveLink(path, true);
    const page = pages.find((e) => normalizePath(e.data.path) === normalizePath(path));
    return href && page ? { href, title: page.data.cardTitle ?? page.data.h1 } : null;
  };
  const guide = link(videoMatch.parentGuide);
  const stages = videoMatch.stages
    .map((st) => ({
      id: st.id, self: st.self, parent: st.parent,
      peers: videos.filter((v) => v.line === st.line && v.country === videoMatch.country && (v.kind ?? 'student') === 'student').slice(0, 3),
      links: st.next.map(link).filter((l): l is MatchLink => l !== null),
    }))
    .filter((st) => st.peers.length > 0 && st.links.length > 0);
  const answers = stages.flatMap((st) => (['self', 'parent'] as const).map((who) => ({
    key: `${who}-${st.id}`, who, stage: st.id, peers: st.peers,
    links: who === 'parent' && guide ? [guide, ...st.links.slice(0, 1)] : st.links,
  })));
  return { stages, answers };
}

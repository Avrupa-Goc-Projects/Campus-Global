// Video wall data (src/data/videoStories.ts, 2026-11-10 Instagram reels): every entry has its three
// files, and videosFor() picks per page as documented.
import { existsSync, statSync } from 'node:fs';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { parseHTML } from 'linkedom';
import { describe, expect, it } from 'vitest';
import VideoWall from '@/components/sections/VideoWall.astro';
import { homeVideoIds, videoGaps, videoGapsFor, videoStories, videosFor, WALL_MAX } from '@/data/videoStories';
import { isProd } from '@/lib/placeholder';

const file = (name: string) => new URL(`../public/videos/stories/${name}`, import.meta.url);

describe('videoStories data', () => {
  it('ids are unique and every video has its mp4, poster, poster variants and thumb', () => {
    const ids = videoStories.map((v) => v.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) {
      for (const suffix of ['.mp4', '.webp', '-t.webp', '-m.webp', '-sq.webp']) expect(existsSync(file(`${id}${suffix}`)), `${id}${suffix}`).toBe(true);
      expect(statSync(file(`${id}.mp4`)).size).toBeLessThan(3.5 * 1024 * 1024);
    }
  });

  it('titles carry no em-dash and home ids exist', () => {
    for (const v of videoStories) expect(v.title).not.toContain(String.fromCharCode(0x2014));
    expect(homeVideoIds.every((id) => videoStories.some((v) => v.id === id))).toBe(true);
    expect(new Set(videoGaps.map((g) => g.id)).size).toBe(videoGaps.length);
  });
});

describe('videosFor', () => {
  it('an explicit list wins, in its order', () => {
    expect(videosFor({ ids: ['DYDMggjxo5j', 'DeL_pZbx8j5', 'nope'], line: 'yl' }).map((v) => v.id)).toEqual(['DYDMggjxo5j', 'DeL_pZbx8j5']);
  });

  it('pinned videos lead their pages, pinned-only videos stay off other walls', () => {
    const imat = videosFor({ line: 'sinav', country: 'italya', path: '/sinavlar/imat/' }).map((v) => v.id);
    expect(imat).toEqual(['DeL_pZbx8j5', 'DePaPbAxQ_y', 'Ddt2J0rCay2']);
    const ozel = videosFor({ line: 'uni', country: 'almanya', path: '/universite/almanya/ozel-universiteler/' });
    expect(ozel[0].id).toBe('DU3kmfqDH3M');
    const other = videosFor({ line: 'uni', country: 'almanya', path: '/universite/almanya/sartlar/' });
    expect(other.some((v) => v.pinnedOnly)).toBe(false);
  });

  it('a line page shows its line for the country first, then the country’s other lines, at most WALL_MAX', () => {
    const v = videosFor({ line: 'uni', country: 'almanya', path: '/universite/almanya/' });
    expect(v).toHaveLength(WALL_MAX);
    expect(v.slice(0, 3).every((x) => x.line === 'uni' && x.country === 'almanya')).toBe(true);
    expect(v.slice(3).every((x) => x.line === 'yl' && x.country === 'almanya')).toBe(true);
  });

  it('a line with no video in that country shows nothing; a country page shows the country', () => {
    expect(videosFor({ line: 'dil', country: 'italya', path: '/dil-okullari/italya/' })).toEqual([]);
    expect(videosFor({ line: 'rehber', country: 'almanya', path: '/ulkeler/almanya/bloke-hesap/' })).toEqual([]);
    const pl = videosFor({ country: 'polonya', path: '/ulkeler/polonya/' });
    expect(pl.length).toBeGreaterThan(0);
    expect(pl.every((v) => v.country === 'polonya')).toBe(true);
  });

  it('a hub spreads its line over countries', () => {
    const hub = videosFor({ line: 'uni', isHub: true, path: '/universite/' });
    expect(hub).toHaveLength(WALL_MAX);
    expect(new Set(hub.map((v) => v.country)).size).toBe(WALL_MAX);
  });

  it('planned slots are listed per page', () => {
    expect(videoGapsFor('/dil-okullari/').map((g) => g.id)).toEqual(['dil-ogrenci']);
    expect(videoGapsFor('/universite/almanya/')).toEqual([]);
  });
});

describe('VideoWall autoplay marker', () => {
  // [data-preview] is the production leak marker of scripts/check-placeholders.mjs; the muted
  // first-card autoplay must not use it, or every page with a video wall fails the production gate.
  it('the first card autoplays via data-autoplay and nothing carries data-preview', async () => {
    const container = await AstroContainer.create();
    const videos = videosFor({ line: 'sinav', country: 'italya', path: '/sinavlar/imat/' });
    for (const bare of [false, true]) {
      const html = await container.renderToString(VideoWall, { props: { videos, bare } });
      const doc = parseHTML(`<!doctype html><html><body>${html}</body></html>`).document;
      expect(doc.querySelectorAll('video[data-autoplay]')).toHaveLength(1);
      expect(doc.querySelector('[data-preview]')).toBeNull();
    }
  });
});

describe('VideoWall planned slots', () => {
  it('a slot shows on preview only, marked as a sample and a gap', async () => {
    const container = await AstroContainer.create();
    const html = await container.renderToString(VideoWall, { props: { videos: [], gaps: videoGapsFor('/dil-okullari/') } });
    const doc = parseHTML(`<!doctype html><html><body>${html}</body></html>`).document;
    if (isProd) {
      expect(html.trim()).toBe('');
    } else {
      expect(doc.querySelector('li.vw-slot[data-sample] .ph[data-gap="video.dil-ogrenci"]')).not.toBeNull();
      expect(doc.querySelector('.vw-card')).toBeNull();
    }
  });
});

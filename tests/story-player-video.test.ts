// Story player video slides (2026-11-10): a slide with `video` shows the <video> over the poster,
// plays muted in the hero and with sound in the viewer, its bar follows playback, `ended` advances,
// pauses stop it, and an image slide hides it again. Media methods are stubbed (linkedom has none).
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { parseHTML } from 'linkedom';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import StoryViewer from '@/components/story/StoryViewer.astro';
import type { PlayerStory } from '@/scripts/story-player';

let viewerHtml = '';
beforeAll(async () => {
  const container = await AstroContainer.create();
  viewerHtml = await container.renderToString(StoryViewer);
});
afterEach(() => vi.unstubAllGlobals());

const stories: PlayerStory[] = [
  {
    key: 'de_lisans', sub: 'Almanya, lisans', place: 'Almanya', flag: 'de',
    slides: [
      { img: '/videos/stories/A.webp', video: '/videos/stories/A.mp4', alt: 'a', kicker: 'k', title: 't', text: 'x' },
      { img: '/img/b.webp', alt: 'b', kicker: 'k', title: 't', text: 'y', end: true },
    ],
  },
];

async function setup(source: 'hero' | 'viewer', reduced = false) {
  const { document, window } = parseHTML(`<!doctype html><html><body>${viewerHtml}<div id="host"></div></body></html>`);
  vi.stubGlobal('document', document);
  vi.stubGlobal('window', window);
  vi.stubGlobal('HTMLTemplateElement', window.HTMLTemplateElement);
  vi.stubGlobal('CustomEvent', window.CustomEvent);
  vi.stubGlobal('Image', class { src = ''; });
  const { StoryPlayer } = await import('@/scripts/story-player');
  const host = document.getElementById('host') as unknown as HTMLElement;
  const proto = Object.getPrototypeOf(document.createElement('video'));
  const state = { paused: true, plays: 0 };
  Object.defineProperty(proto, 'paused', { configurable: true, get: () => state.paused });
  Object.assign(proto, {
    play() { state.paused = false; state.plays++; return Promise.resolve(); },
    pause() { state.paused = true; },
    load() {},
  });
  const player = new StoryPlayer(host, stories, { source, reduced });
  const video = host.querySelector('.player-video') as unknown as HTMLVideoElement & { duration: number };
  return { player, host, video, state, window };
}

describe('story player video slides', () => {
  it('hero: muted autoplay once unpaused, bar follows playback, ended advances to the image slide', async () => {
    const { player, host, video, state, window } = await setup('hero');
    player.pause('offscreen');
    player.open(0, 0);
    expect(video.hidden).toBe(false);
    expect(video.getAttribute('src')).toBe('/videos/stories/A.mp4');
    expect(video.muted).toBe(true);
    expect(state.paused).toBe(true);
    player.resume('offscreen');
    expect(state.paused).toBe(false);
    expect(host.querySelector('.bar.is-active.is-video')).not.toBeNull();
    Object.defineProperty(video, 'duration', { configurable: true, value: 10 });
    video.currentTime = 5;
    video.dispatchEvent(new window.Event('timeupdate'));
    expect((host.querySelector('.bar.is-video > i') as unknown as HTMLElement).style.width).toBe('50%');
    player.pause('hover');
    expect(state.paused).toBe(true);
    player.resume('hover');
    video.dispatchEvent(new window.Event('ended'));
    expect(player.i).toBe(1);
    expect(video.hidden).toBe(true);
    expect(video.hasAttribute('src')).toBe(false);
  });

  it('viewer: plays with sound', async () => {
    const { player, video, state } = await setup('viewer');
    player.open(0, 0);
    expect(video.muted).toBe(false);
    expect(state.plays).toBe(1);
  });

  it('reduced motion: the poster stays, no video', async () => {
    const { player, video, state } = await setup('viewer', true);
    player.open(0, 0);
    expect(video.hidden).toBe(true);
    expect(state.plays).toBe(0);
  });
});

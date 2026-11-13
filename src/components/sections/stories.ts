// Story records for the rail, the story cards and the player (replaces the mock's STORIES /
// window.CG_STORIES). Templates call loadStories() and pass the SAME array to BaseLayout
// (`stories`, serialised into #cg-page for the client player) and to Hero / StoryCards, so the
// `data-story` index of a ring or card is its position in that array.
//
// Gates: getVisibleStories() (src/lib/gates.ts) drops isSample or unconsented stories in
// production, so a production page gets [] until real, consented stories exist (D5).
import { getImage } from 'astro:assets';
import type { ImageMetadata } from 'astro';
import { getVisibleStories } from '@/lib/gates';
import { videoStories } from '@/data/videoStories';
import type { LineId } from '@/data/nav';

export interface StorySlideRef {
  /** Slide image, or the poster of a video slide. */
  img: string;
  /** Video slide: the mp4 URL (public/videos/stories). The player plays it instead of the timer. */
  video?: string;
  alt: string;
  kicker: string;
  title: string;
  /** Slide copy. A `[veri: ...]` text is a placeholder and renders as the amber chip. */
  text: string;
  /** Sample sentence the player shows instead of a placeholder text while gap chips are off. */
  sampleText?: string;
  end: boolean;
}

/** Serialisable story (compatible with BaseLayout's StoryRef: `{ key } & Record<string, unknown>`). */
export interface StoryRef {
  key: string;
  /** Player sub line, e.g. "Almanya, lisans". */
  sub: string;
  place: string;
  /** Flag code, '' when the story has no country (yaz, veli). */
  flag: string;
  railLabel: string;
  railSub: string;
  formProgram: LineId | null;
  formCountry: string | null;
  parent: boolean;
  isSample: boolean;
  /** 200x200 ring thumbnail. */
  thumb: string;
  /** Mention sticker on the first slide; the mock shows a `[veri: ...]` slot for samples. */
  mention: string | null;
  /** Sample mention sticker shown while gap chips are off (sample stories only). */
  sampleMention?: string;
  slides: StorySlideRef[];
  card: { quote: string; byline: string } | null;
  [extra: string]: unknown;
}

/**
 * Maps a CSS object-position in percent ("72% 66%", the mock's Unsplash focal point) to the
 * nearest sharp gravity, because sharp's `position` takes keywords only.
 */
export function gravity(position?: string): string | undefined {
  const m = position?.match(/^(\d+(?:\.\d+)?)%\s+(\d+(?:\.\d+)?)%$/);
  if (!m) return position;
  const axis = (v: number, lo: string, hi: string) => (v < 33.4 ? lo : v > 66.6 ? hi : '');
  const g = [axis(Number(m[2]), 'top', 'bottom'), axis(Number(m[1]), 'left', 'right')].filter(Boolean).join(' ');
  return g || 'center';
}

/** Cropped webp URL through astro:assets (sharp). Same sizes as the mock Unsplash requests. */
export async function crop(src: ImageMetadata, width: number, height: number, position?: string): Promise<string> {
  const img = await getImage({ src, width, height, fit: 'cover', position: gravity(position), format: 'webp', quality: 78 });
  return img.src;
}

export const PLACEHOLDER = /^\[veri:/;

type StoryEntry = Awaited<ReturnType<typeof getVisibleStories>>[number];

/** A video slide's file (mp4, .webp poster, -t.webp thumb); an unknown id fails the build. */
function videoFile(id: string, suffix: '.mp4' | '.webp' | '-t.webp'): string {
  if (!videoStories.some((v) => v.id === id)) throw new Error(`stories: unknown video "${id}"`);
  return `/videos/stories/${id}${suffix}`;
}

async function toRef(entry: StoryEntry): Promise<StoryRef> {
  const d = entry.data;
  const slides = await Promise.all(
    d.slides.map(async (s) => ({
      ...(s.video ? { img: videoFile(s.video, '.webp'), video: videoFile(s.video, '.mp4') } : { img: await crop(s.img!, 720, 1280) }),
      alt: s.alt,
      kicker: s.kicker,
      title: s.title,
      text: s.text,
      ...(s.sampleText ? { sampleText: s.sampleText } : {}),
      end: s.end,
    })),
  );
  return {
    key: d.key,
    sub: d.sub,
    place: d.place,
    flag: d.flag,
    railLabel: d.railLabel,
    railSub: d.railSub,
    formProgram: d.formProgram,
    formCountry: d.formCountry,
    parent: d.parent,
    isSample: d.isSample,
    thumb: d.thumb ? await crop(d.thumb, 200, 200) : d.slides[0].video ? videoFile(d.slides[0].video, '-t.webp') : await crop(d.slides[0].img!, 200, 200),
    // Real stories have no mention field yet (TODO(client)); samples keep the mock slot.
    mention: d.isSample ? (d.parent ? '[veri: veli adı, şehri]' : '[veri: öğrenci adı, yaşı, şehri]') : null,
    ...(d.isSample && d.sampleMention ? { sampleMention: d.sampleMention } : {}),
    slides,
    card: d.card ?? null,
  };
}

/**
 * Visible stories in this build, as StoryRef. `keys` picks and orders them (inner pages, from
 * `sections.stories` or the mock lib.py reg() keys); without keys the 8 home stories are
 * returned in homeOrder. Unknown or gated keys are skipped.
 */
export async function loadStories(keys?: readonly string[]): Promise<StoryRef[]> {
  const visible = await getVisibleStories();
  const byKey = new Map(visible.map((e) => [e.data.key, e]));
  const picked = keys
    ? keys.map((k) => byKey.get(k)).filter((e): e is StoryEntry => e !== undefined)
    : visible
        .filter((e) => e.data.homeOrder !== null)
        .sort((a, b) => (a.data.homeOrder ?? 0) - (b.data.homeOrder ?? 0));
  return Promise.all(picked.map(toRef));
}

/** Index of a story key in the page's story array (the `data-story` value), or -1. */
export function storyIndex(stories: readonly StoryRef[], key: string): number {
  return stories.findIndex((s) => s.key === key);
}

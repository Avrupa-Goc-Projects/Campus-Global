// The cover files that exist in this tree (src/assets/guides/**/*.webp), as astro:assets image metadata, and the
// cover of one guide with its alt text. An empty folder is fine: every guide then falls back to the icon tile.
import type { ImageMetadata } from 'astro';
import countries from '@/data/countries.json';
import type { GuideCategoryId } from './categories';
import { coverKey, resolveCover, type CoverKind } from './covers';

const files = import.meta.glob<ImageMetadata>('/src/assets/guides/**/*.webp', { eager: true, import: 'default' });
const ROOT = '/src/assets/guides/';
const IMAGES = new Map<string, ImageMetadata>(Object.entries(files).map(([abs, img]) => [abs.slice(ROOT.length), img]));

export interface GuideCover {
  kind: CoverKind;
  image: ImageMetadata | null;
  /** Alt text for a standalone image (guide hero). Cards use alt="" since the link already names the guide. */
  alt: string;
}

const countryName = (id: string) => (countries as Array<{ id: string; nameTr: string }>).find((c) => c.id === id)?.nameTr ?? id;

/** Cover of a guide: `fileId` is the content entry id ("rehber/berlin-sehir-rehberi"), tried after the path key. */
export function guideCover(guide: { path: string; fileId?: string; topic: string; category: GuideCategoryId }): GuideCover {
  const keys = [coverKey(guide.path), guide.fileId ? guide.fileId.split('/').pop()!.replace(/\.md$/, '') : ''];
  const choice = resolveCover(keys, guide.category, (f) => IMAGES.has(f));
  const image = choice.file ? IMAGES.get(choice.file)! : null;
  const alt =
    choice.kind === 'own' ? guide.topic
      : choice.kind === 'country' && choice.country ? `${countryName(choice.country)} fotoğrafı`
        : ''; // a category illustration is decorative
  return { kind: choice.kind, image, alt };
}

/** The country photo src/assets/guides/country/<id>.webp, or null when there is none. */
export function countryPhoto(id: string): ImageMetadata | null {
  return IMAGES.get(`country/${id}.webp`) ?? null;
}

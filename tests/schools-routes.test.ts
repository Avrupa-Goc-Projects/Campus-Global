// Plan 1 route plumbing: the generic content route must serve the two school templates, and the list
// template is a CollectionPage. (The component map in src/pages/[...slug].astro is proven by the build.)
import { describe, expect, it, vi } from 'vitest';
import { pageTypeFor } from '@/lib/seo';
import { SLUG_TEMPLATES } from '@/templates/page-data';

vi.mock('astro:content', () => ({ getCollection: async () => [] }));

describe('school templates', () => {
  it('are served by the generic content route', () => {
    expect(SLUG_TEMPLATES).toContain('T14');
    expect(SLUG_TEMPLATES).toContain('T15');
  });

  it('T14 is a WebPage and T15 a CollectionPage', () => {
    expect(pageTypeFor('T14', '/dil-okullari/ingiltere/londra/st-giles/')).toBe('WebPage');
    expect(pageTypeFor('T15', '/dil-okullari/okullar/')).toBe('CollectionPage');
  });
});

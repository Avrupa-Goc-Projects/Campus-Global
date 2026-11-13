import { describe, expect, it } from 'vitest';
import {
  destinationIsShown,
  faqIsShown,
  officeHasLocalBusiness,
  officeIsIndexable,
  pageIsBuilt,
  pageShowsGapBanner,
  resolveConditionalTarget,
  showSamples,
  storyIsShown,
  withoutSamples,
} from '@/lib/gates';

describe('production gates', () => {
  it('samples show on preview only', () => {
    expect(showSamples(false)).toBe(true);
    expect(showSamples(true)).toBe(false);
    const items = [{ id: 1, isSample: true }, { id: 2, isSample: false }];
    expect(withoutSamples(items, false)).toHaveLength(2);
    expect(withoutSamples(items, true)).toEqual([{ id: 2, isSample: false }]);
  });

  it('pages with dataGaps are skipped in production and bannered on preview', () => {
    const gapped = { dataGaps: ['price-matrix'] };
    expect(pageIsBuilt(gapped, false)).toBe(true);
    expect(pageIsBuilt(gapped, true)).toBe(false);
    expect(pageIsBuilt({ dataGaps: [] }, true)).toBe(true);
    expect(pageShowsGapBanner(gapped, false)).toBe(true);
    expect(pageShowsGapBanner(gapped, true)).toBe(false);
  });

  it('stories need written consent and must not be samples in production', () => {
    const sample = { isSample: true, consent: { written: false } };
    const noConsent = { isSample: false, consent: { written: false } };
    const real = { isSample: false, consent: { written: true } };
    expect(storyIsShown(sample, false)).toBe(true);
    expect(storyIsShown(sample, true)).toBe(false);
    expect(storyIsShown(noConsent, true)).toBe(false);
    expect(storyIsShown(real, true)).toBe(true);
  });

  it('unreviewed faqs render on preview only', () => {
    expect(faqIsShown({ reviewed: false }, false)).toBe(true);
    expect(faqIsShown({ reviewed: false }, true)).toBe(false);
    expect(faqIsShown({ reviewed: true }, true)).toBe(true);
  });

  it('destination tiles need confirmed status in production', () => {
    expect(destinationIsShown('conditional', false)).toBe(true);
    expect(destinationIsShown('conditional', true)).toBe(false);
    expect(destinationIsShown('confirmed', true)).toBe(true);
    expect(destinationIsShown('none', false)).toBe(false);
  });

  it('conditional redirects fall back to the hub until confirmed', () => {
    const row = { status: 'conditional' as const, path: '/universite/kanada/' };
    expect(resolveConditionalTarget(row, '/universite/', true)).toBe('/universite/');
    expect(resolveConditionalTarget(row, '/universite/', false)).toBe('/universite/kanada/');
    expect(resolveConditionalTarget({ ...row, status: 'confirmed' }, '/universite/', true)).toBe('/universite/kanada/');
  });

  it('offices need verification for indexing and LocalBusiness needs address and geo', () => {
    const base = { verified: false, address: { street: 'x' }, geo: null };
    expect(officeIsIndexable(base)).toBe(false);
    expect(officeHasLocalBusiness({ ...base, verified: true })).toBe(false);
    expect(officeHasLocalBusiness({ verified: true, address: {}, geo: {} })).toBe(true);
  });
});

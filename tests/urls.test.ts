import { describe, expect, it } from 'vitest';
import { canonical, href, markNotBuilt, normalizePath, registerRoutes, routeIndex } from '@/lib/urls';
import { formatCurrency, formatDate, formatNumber } from '@/lib/format';
import { gapKeys, isProd, need, needCore, resetGaps } from '@/lib/placeholder';

describe('urls', () => {
  it('href() throws for an unknown route', () => {
    expect(() => href('/x')).toThrow();
    expect(() => href('/x/')).toThrow(/not a known route/);
  });
  it('href() returns the slashed path of a known route', () => {
    expect(href('/iletisim/')).toBe('/iletisim/');
    expect(href('/iletisim')).toBe('/iletisim/');
  });
  it('href() throws for a route that is not built', () => {
    registerRoutes([{ path: '/test-gated/', title: 't', template: 'T04', built: true }]);
    markNotBuilt('/test-gated/');
    expect(() => href('/test-gated/')).toThrow(/not built/);
  });
  it('canonical() is absolute on the production host with a trailing slash', () => {
    expect(canonical('/a/')).toBe('https://campusglobal.com.tr/a/');
    expect(canonical('/')).toBe('https://campusglobal.com.tr/');
  });
  it('normalizePath() rejects query, hash and relative paths', () => {
    expect(() => normalizePath('a/')).toThrow();
    expect(() => normalizePath('/a/?x=1')).toThrow();
    expect(() => normalizePath('/a/#b')).toThrow();
    expect(normalizePath('/robots.txt')).toBe('/robots.txt');
  });
  it('routeIndex holds the dedicated routes', () => {
    expect(routeIndex.has('/')).toBe(true);
  });
});

describe('placeholder', () => {
  it('isProd is false by default (DEPLOY_ENV defaults to preview)', () => {
    expect(isProd).toBe(process.env.DEPLOY_ENV === 'production');
  });
  it('need() records gaps and never throws', () => {
    resetGaps();
    expect(need(null, 'price:x')).toBeNull();
    expect(need('ok', 'price:y')).toBe('ok');
    expect(gapKeys()).toEqual(['price:x']);
  });
  it('needCore() throws only in production', () => {
    if (isProd) expect(() => needCore(null, 'k')).toThrow();
    else expect(needCore(null, 'k')).toBeNull();
  });
});

describe('format', () => {
  it('formats tr-TR numbers, currency and dates', () => {
    expect(formatNumber(12500)).toBe('12.500');
    expect(formatCurrency(1250)).toContain('1.250');
    expect(formatCurrency(1250)).toContain('₺');
    expect(formatDate('2026-11-03')).toBe('3 Kasım 2026');
  });
});

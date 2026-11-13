import { describe, expect, it } from 'vitest';
import { robotsTxt } from '@/pages/robots.txt';
import { llmsTxt } from '@/pages/llms.txt';

const EM = String.fromCharCode(0x2014);

describe('robots.txt', () => {
  it('preview disallows everything and names no sitemap', () => {
    const text = robotsTxt(false);
    expect(text).toContain('User-agent: *\nDisallow: /\n');
    expect(text).not.toMatch(/^Allow:/m);
    expect(text).not.toContain('Sitemap');
  });
  it('production allows crawling, blocks search and api, and names the sitemap index', () => {
    const text = robotsTxt(true);
    expect(text).toContain('Allow: /\n');
    expect(text).toContain('Disallow: /*?s=');
    expect(text).toContain('Disallow: /api/');
    expect(text).toContain('Sitemap: https://campusglobal.com.tr/sitemap-index.xml');
    expect(text).not.toMatch(/^Disallow: \/$/m);
    expect(text).not.toContain(EM);
  });
});

describe('llms.txt', () => {
  it('groups pages by line in lines.json order and uses absolute canonical URLs', () => {
    const text = llmsTxt([
      { path: '/universite/kanada/', title: 'Kanada üniversite', description: 'Kanada d', line: 'uni' },
      { path: '/dil-okullari/malta/', title: 'Malta dil okulu', description: 'Malta d', line: 'dil' },
      { path: '/hakkimizda/', title: 'Hakkımızda', description: 'About d' },
    ]);
    expect(text.indexOf('## Dil okulu')).toBeLessThan(text.indexOf('## Üniversite (lisans)'));
    expect(text.indexOf('## Üniversite (lisans)')).toBeLessThan(text.indexOf('## Diğer sayfalar'));
    expect(text).toContain('- [Malta dil okulu](https://campusglobal.com.tr/dil-okullari/malta/): Malta d');
    expect(text).toContain('Google Arama bu dosyayı kullanmaz');
    expect(text).not.toContain(EM);
  });
  it('omits empty groups', () => {
    expect(llmsTxt([])).not.toContain('## ');
  });
});

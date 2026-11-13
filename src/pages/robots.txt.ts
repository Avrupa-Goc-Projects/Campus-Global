// robots.txt (plan 12.3). The only source: there is no public/robots.txt.
// Production allows crawling and names the sitemap. Preview (the default) disallows everything,
// so the preview host is never crawled even if the noindex header or meta were lost.
import type { APIRoute } from 'astro';
import { isProd } from '@/lib/placeholder';
import { site } from '@/data/site';

export function robotsTxt(production: boolean): string {
  if (!production) {
    return ['# Preview build: nothing here is for search engines.', 'User-agent: *', 'Disallow: /', ''].join('\n');
  }
  return [
    '# Campus Global robots.txt',
    '# AI crawler policy (comment only, business decision still open): search and answer crawlers',
    '# (OAI-SearchBot, ChatGPT-User, Claude-SearchBot, Claude-User, PerplexityBot, Google-Extended) and training',
    '# crawlers (GPTBot, ClaudeBot, CCBot, Applebot-Extended) are all allowed by the rules below.',
    '# A crawler with its own named User-agent group ignores the "*" group, so any named group added later',
    '# must repeat the Disallow lines.',
    '# noindex pages are not disallowed on purpose: a crawler has to fetch a page to see its noindex tag.',
    'User-agent: *',
    'Allow: /',
    'Disallow: /*?s=',
    'Disallow: /api/',
    '',
    `Sitemap: ${site.url}/sitemap-index.xml`,
    '',
  ].join('\n');
}

export const GET: APIRoute = () =>
  new Response(robotsTxt(isProd), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });

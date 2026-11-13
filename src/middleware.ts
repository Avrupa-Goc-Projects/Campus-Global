import { defineMiddleware } from 'astro:middleware';
import { resetGaps } from '@/lib/placeholder';
import { resolveLocalAnchors } from '@/lib/local-anchors';

// need() records gap keys in a module-level set (src/lib/placeholder.ts). Prerendered pages build one
// at a time, so clearing the set before each page keeps the keys of a page that does not use
// BaseLayout (for example /dev/brand/) out of the next page's preview-only cg-gaps meta.
// HTML pages then get their local-anchor links resolved server-side (src/lib/local-anchors.ts).
export const onRequest = defineMiddleware(async (_context, next) => {
  resetGaps();
  const res = await next();
  if (!(res.headers.get('content-type') ?? '').includes('text/html')) return res;
  const html = await res.text();
  const headers = new Headers(res.headers);
  headers.delete('content-length');
  return new Response(resolveLocalAnchors(html), { status: res.status, statusText: res.statusText, headers });
});

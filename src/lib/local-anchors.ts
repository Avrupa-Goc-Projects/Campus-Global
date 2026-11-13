// Server-side twin of boot.ts applyLocalAnchors(). Links that carry a real page href plus
// data-local-anchor="#id" (hero CTA, #ring-add, process parent CTA, header and #mbar CTAs) point at
// the in-page target when the page renders that id, so the jump works before JS loads and with JS
// off, as in mock C (href="#ucretsiz-danismanlik"). boot.ts still runs for pages built without it.

const A_TAG = /<a\b[^>]*\sdata-local-anchor="#([a-z][a-z0-9_-]*)"[^>]*>/gi;

/** Rewrites the href of every local-anchor link whose target id exists in the same document. */
export function resolveLocalAnchors(html: string): string {
  if (!html.includes('data-local-anchor=')) return html;
  const ids = new Set<string>();
  for (const m of html.matchAll(/\sid="([^"]+)"/g)) ids.add(m[1]);
  return html.replace(A_TAG, (tag, id: string) =>
    ids.has(id) ? tag.replace(/\shref="[^"]*"/, ` href="#${id}"`) : tag,
  );
}

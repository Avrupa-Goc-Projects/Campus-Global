// Satteri mdast plugin (Astro 7's Markdown processor; astro.config.mjs registers it next to the inline-video
// plugin): figures that change live in src/content/facts/<topic>.json (src/lib/facts-data.mjs) and a page reads
// them through two tokens, so one edit of the data file changes every page that prints the figure.
//
//   {{fact:<topic>.<key>}}   inline, anywhere text can stand (a sentence, a table cell, emphasis, a link text, a
//                            heading): replaced by the item's `value`
//   [[facts:<topic>]]        a paragraph that is exactly this, at the top level: replaced by a table of every item
//                            (label, value, valid from, source link, checked date)
//
// Every way of getting it wrong fails the build with the file name, so a typo never ships as raw text:
//   - an unknown topic or key, or a facts file that does not pass the schema;
//   - a marker that is not a well-formed token (`{{ fact:..}}`, `{{fact:a}}`, an upper-case name, `[[facts:a]]`
//     in running text, in a heading or in a table cell, in a quote or a list);
//   - a token in raw HTML, a comment, a link address or title, an image or a link definition (the figure would
//     not be replaced there); after the document is converted, the tokens of the source must be exactly the
//     ones converted plus the ones that sit in code (code, inline code and indented code are left alone, so the
//     syntax can be documented).
// Frontmatter and the FAQ JSON files have no mechanism: they keep literal values and scripts/check-facts.mjs
// watches them.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BLOCK_TOKEN, FACTS_DIR, INLINE_TOKEN, TOKEN_MARKER, factsTableRows, loadFacts } from './facts-data.mjs';

const hasMarker = (s) => s.search(TOKEN_MARKER) !== -1;
const count = (s) => [...s.matchAll(INLINE_TOKEN)].length + s.split(/\r?\n/).filter((l) => BLOCK_TOKEN.test(l.trim())).length;

const HEADER = ['Kalem', 'Tutar', 'Geçerlilik', 'Kaynak', 'Kontrol tarihi'];
const cell = (...children) => ({ type: 'tableCell', children });
const t = (value) => ({ type: 'text', value });

/** The mdast table of a topic (same markup as a hand-typed Markdown table). */
export function factsTable(topic) {
  const rows = factsTableRows(topic).map(([label, value, validity, source, checked]) => ({
    type: 'tableRow',
    children: [cell(t(label)), cell(t(value)), cell(t(validity)), cell({ type: 'link', url: source.url, children: [t(source.name)] }), cell(t(checked))],
  }));
  return {
    type: 'table',
    align: HEADER.map(() => null),
    children: [{ type: 'tableRow', children: HEADER.map((h) => cell(t(h))) }, ...rows],
  };
}

// The text of a paragraph that is exactly one block token, else null.
function blockTopic(paragraph) {
  if (paragraph?.type !== 'paragraph' || paragraph.children?.length !== 1 || paragraph.children[0].type !== 'text') return null;
  return BLOCK_TOKEN.exec(paragraph.children[0].value.trim())?.[1] ?? null;
}

/**
 * A hash of every facts file (names and contents). Astro caches the rendered HTML of each Markdown entry by the
 * entry's own file, so an edit of a facts file alone would leave the pages that print the figure stale. Astro also
 * hashes the JSON of its config and clears that cache when the hash changes, and a plugin's plain properties are part
 * of that JSON: `satteriFacts()` exposes this value as `cacheKey`, so editing a facts file re-renders every page on
 * the next build (astro.config.mjs is evaluated on each build).
 */
export function factsCacheKey(factsDir = FACTS_DIR) {
  const hash = createHash('sha256');
  if (existsSync(factsDir)) {
    for (const name of readdirSync(factsDir).filter((n) => n.endsWith('.json')).sort()) {
      hash.update(`${name}\0${readFileSync(join(factsDir, name), 'utf8')}\0`);
    }
  }
  return hash.digest('hex');
}

export function satteriFacts({ factsDir = FACTS_DIR } = {}) {
  const fileOf = (ctx) => (ctx.fileURL ? fileURLToPath(ctx.fileURL) : 'markdown');
  const topicOf = (ctx, name) => {
    const topic = ctx.data.facts?.get(name);
    if (!topic) throw new Error(`${fileOf(ctx)}: unknown fact topic "${name}" (no facts file ${name}.json in ${factsDir})`);
    return topic;
  };
  const valueOf = (ctx, topicName, key) => {
    const item = topicOf(ctx, topicName).items.find((i) => i.key === key);
    if (!item) {
      const known = topicOf(ctx, topicName).items.map((i) => i.key).join(', ');
      throw new Error(`${fileOf(ctx)}: unknown fact key "${topicName}.${key}"; known keys of ${topicName}: ${known}`);
    }
    return item.value;
  };
  const malformed = (ctx, text) =>
    new Error(`${fileOf(ctx)}: malformed fact token; write {{fact:<topic>.<key>}} inline (lower-case, no spaces) or [[facts:<topic>]] alone in its own top-level paragraph: "${text.slice(0, 80)}"`);
  const hidden = (ctx, where, text) =>
    new Error(`${fileOf(ctx)}: unconverted fact token ${where}; a token is replaced in text only: "${text.slice(0, 80)}"`);
  return {
    name: 'facts',
    cacheKey: factsCacheKey(factsDir),
    // Loads the data again for every document that mentions a token (the files are tiny), so an edit shows up in
    // the next render of a dev server and a broken file fails the page that needs it.
    before(_root, ctx) {
      ctx.data.factsSeen = 0;
      ctx.data.facts = null;
      if (!hasMarker(ctx.source)) return;
      const { topics, errors } = loadFacts(factsDir);
      if (errors.length > 0) throw new Error(`${fileOf(ctx)}: invalid facts data: ${errors.join('; ')}`);
      ctx.data.facts = topics;
    },
    paragraph(node, ctx) {
      const name = blockTopic(node);
      if (!name) return;
      if (ctx.parent(node)?.type !== 'root') {
        throw new Error(`${fileOf(ctx)}: [[facts:${name}]] must be a top-level paragraph, not inside a quote or list`);
      }
      ctx.replaceNode(node, factsTable(topicOf(ctx, name)));
      ctx.data.factsSeen++;
    },
    // Runs for every text node (code and inlineCode nodes are not text, so they are skipped).
    text(node, ctx) {
      if (!hasMarker(node.value)) return;
      if (blockTopic(ctx.parent(node))) return; // the paragraph visitor converts it, or threw
      // The source had no marker (`before` loaded nothing) but this text does: the token was written with escapes.
      if (ctx.data.facts === null) throw hidden(ctx, 'written with backslash escapes', node.value);
      let n = 0;
      const replaced = node.value.replace(INLINE_TOKEN, (_all, topic, key) => {
        n++;
        return valueOf(ctx, topic, key);
      });
      if (hasMarker(node.value.replace(INLINE_TOKEN, ''))) throw malformed(ctx, node.value);
      ctx.setProperty(node, 'value', replaced);
      ctx.data.factsSeen += n;
    },
    // Code is left alone, but its tokens are counted so the per-document check below knows where they went.
    code(node, ctx) {
      ctx.data.factsSeen += count(node.value);
    },
    // An inline code span sits inside a line of the source, so only an inline token in it is counted there.
    inlineCode(node, ctx) {
      ctx.data.factsSeen += [...node.value.matchAll(INLINE_TOKEN)].length;
    },
    html(node, ctx) {
      if (hasMarker(node.value)) throw hidden(ctx, 'inside raw HTML', node.value);
    },
    link(node, ctx) {
      for (const s of [node.url, node.title]) if (s && hasMarker(s)) throw hidden(ctx, 'in a link address or title', s);
    },
    image(node, ctx) {
      for (const s of [node.url, node.title, node.alt]) if (s && hasMarker(s)) throw hidden(ctx, 'in an image', s);
    },
    definition(node, ctx) {
      for (const s of [node.url, node.title]) if (s && hasMarker(s)) throw hidden(ctx, 'in a link definition', s);
    },
    // The tokens the source holds must be exactly the ones converted or sitting in code. This catches a token the
    // visitors above cannot see (an escaped one, or one in a construct this plugin does not know).
    after(_root, ctx) {
      if (!hasMarker(ctx.source)) return;
      const listed = count(ctx.source);
      if (listed === ctx.data.factsSeen) return;
      throw new Error(
        `${fileOf(ctx)}: unconverted fact token: the source holds ${listed} token(s) but ${ctx.data.factsSeen} were converted or sit in code; a token must be plain text, not escaped and not inside another construct`,
      );
    },
  };
}

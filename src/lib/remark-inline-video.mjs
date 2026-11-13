// Satteri mdast plugin (Astro 7's Markdown processor; astro.config.mjs registers it): a paragraph that is
// exactly `[[video:<id>|<title>]]` becomes one video card, the same markup VideoWall.astro renders, so
// src/scripts/video-wall.ts plays it (tap = sound + controls). The mp4 must exist in public/videos/stories/.
// Every way of getting it wrong fails the build, so a typo never ships as raw text and the cards a page
// shows are exactly the ids `inlineVideoIds()` returns for its body (GuidePage.astro emits VideoObject JSON-LD
// from that list):
//   - the marker `[[video:` in any text or raw HTML that is not a converted line (text before it in the
//     same paragraph, emphasis or a link in the title, a bad id, an empty title, a heading, a table cell, an
//     HTML block or comment that swallows the line);
//   - a video line of the source that ends up as no card (for example alone on a line inside an inline code
//     span that runs over several lines): after the document is converted, the cards converted must be exactly
//     the ids `inlineVideoIds()` finds in the source, so the JSON-LD list can never disagree with the page;
//   - a valid line inside a quote or a list item (only top-level paragraphs are converted);
//   - a missing mp4.
// Documentation can quote the syntax in code (inline code on one line, fenced or indented code blocks).
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

// One pattern for the plugin and the id scan: id, then a title that starts and ends with a non-space.
const LINE_SOURCE = '\\[\\[video:([A-Za-z0-9_-]+)\\|\\s*([^\\]\\s][^\\]]*?)\\s*\\]\\]';
const LINE = new RegExp(`^${LINE_SOURCE}$`);
// Horizontal whitespace of any kind (space, tab, U+00A0 from a Word paste, ...), never a line break.
const HSPACE = '[^\\S\\r\\n]';
/** A video line of a markdown body (global, use with matchAll; group 1 = id, group 2 = title). Any horizontal
 *  whitespace may pad the line, as the plugin's trim() allows, except an indent of four columns, which would
 *  make it an indented code block. */
export const INLINE_VIDEO = new RegExp(`^(?! {0,3}\\t| {4})${HSPACE}*${LINE_SOURCE}${HSPACE}*$`, 'gm');
const MARKER = '[[video:';

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const PLAY = '<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';

export function inlineVideoHtml(id, title) {
  const t = esc(title);
  return (
    `<figure class="vw-inline" data-cg="video-wall"><div class="vw-card" data-vid="${id}"><div class="vw-phone">` +
    `<img class="vw-poster" src="/videos/stories/${id}.webp" srcset="/videos/stories/${id}-m.webp 360w, /videos/stories/${id}.webp 540w" sizes="270px" alt="" width="540" height="960" loading="lazy" decoding="async">` +
    `<video class="vw-video" src="/videos/stories/${id}.mp4" preload="none" playsinline muted loop></video>` +
    `<button type="button" class="vw-play" aria-label="${t}: videoyu sesli izle"><span class="vw-play-btn">${PLAY}</span></button>` +
    `</div></div><figcaption>${t}</figcaption></figure>`
  );
}

// Drops fenced code blocks (``` and ~~~, each fence indented by at most three spaces, closed by a fence of
// the same character at least as long; an unclosed fence runs to the end of the body, as in Markdown).
function withoutFences(body) {
  const out = [];
  let fence = null;
  for (const line of body.split(/\r?\n/)) {
    if (fence) {
      const close = /^ {0,3}(`{3,}|~{3,})[ \t]*$/.exec(line);
      if (close && close[1][0] === fence.char && close[1].length >= fence.length) fence = null;
      continue;
    }
    const open = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(line);
    if (open && !(open[1][0] === '`' && open[2].includes('`'))) {
      fence = { char: open[1][0], length: open[1].length };
      continue;
    }
    out.push(line);
  }
  return out.join('\n');
}

/** Ids of the video lines in a Markdown body, in order. The build fails for every other placement of the
 *  marker, so this is exactly the list of cards the built page shows. */
export function inlineVideoIds(body) {
  return [...withoutFences(body).matchAll(INLINE_VIDEO)].map((m) => m[1]);
}

// { id, title } for a paragraph that is exactly one video line, else null.
function videoLine(paragraph) {
  if (paragraph?.type !== 'paragraph' || paragraph.children?.length !== 1 || paragraph.children[0].type !== 'text') return null;
  const m = LINE.exec(paragraph.children[0].value.trim());
  return m ? { id: m[1], title: m[2] } : null;
}

export function satteriInlineVideo({ publicDir = 'public' } = {}) {
  const fileOf = (ctx) => (ctx.fileURL ? fileURLToPath(ctx.fileURL) : 'markdown');
  const unconverted = (ctx, text, why = '') =>
    new Error(`${fileOf(ctx)}: unconverted [[video:...]] marker${why}; write it alone in its own paragraph as [[video:<id>|<plain title>]]: "${text.slice(0, 80)}"`);
  return {
    name: 'inline-video',
    paragraph(node, ctx) {
      const line = videoLine(node);
      if (!line) return;
      if (ctx.parent(node)?.type !== 'root') {
        throw new Error(`${fileOf(ctx)}: [[video:${line.id}]] must be a top-level paragraph, not inside a quote or list`);
      }
      const mp4 = join(publicDir, 'videos', 'stories', `${line.id}.mp4`);
      if (!existsSync(mp4)) throw new Error(`${fileOf(ctx)}: [[video:${line.id}]] has no ${mp4}`);
      ctx.replaceNode(node, { type: 'html', value: inlineVideoHtml(line.id, line.title) });
      ctx.data.inlineVideos.push(line.id);
    },
    // Runs for every text node (code and inlineCode nodes are not text, so they are skipped).
    text(node, ctx) {
      if (!node.value.includes(MARKER)) return;
      if (videoLine(ctx.parent(node))) return; // the paragraph visitor converts it, or threw
      throw unconverted(ctx, node.value);
    },
    // A raw HTML block or comment swallows the lines after it until a blank line, so the marker never becomes
    // a paragraph. (The card this plugin generates is created by replaceNode and is not visited.)
    html(node, ctx) {
      if (node.value.includes(MARKER)) throw unconverted(ctx, node.value, ' inside raw HTML');
    },
    // Per-document check that the ids GuidePage reads from the source are exactly the cards converted here. The
    // visitors above reject every placement they can see; this catches one they cannot (a multi-line code span).
    before(_root, ctx) {
      ctx.data.inlineVideos = [];
    },
    after(_root, ctx) {
      const converted = ctx.data.inlineVideos ?? [];
      const listed = ctx.source.includes(MARKER) ? inlineVideoIds(ctx.source) : [];
      if (listed.join(' ') === converted.join(' ')) return;
      throw new Error(
        `${fileOf(ctx)}: unconverted [[video:...]] marker: the video lines of the source (${listed.join(', ') || 'none'}) are not the cards converted (${converted.join(', ') || 'none'}); a video line must stand alone in its own top-level paragraph, not inside a code span or another construct`,
      );
    },
  };
}

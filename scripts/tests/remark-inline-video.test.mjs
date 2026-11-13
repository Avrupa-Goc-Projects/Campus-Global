import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { markdownToHtml } from 'satteri';
import { INLINE_VIDEO, inlineVideoHtml, inlineVideoIds, satteriInlineVideo } from '../../src/lib/remark-inline-video.mjs';

function publicDir(ids) {
  const root = mkdtempSync(join(tmpdir(), 'cg-vid-'));
  mkdirSync(join(root, 'videos', 'stories'), { recursive: true });
  for (const id of ids) writeFileSync(join(root, 'videos', 'stories', `${id}.mp4`), 'x');
  return root;
}
const FILE = new URL('file:///x/src/content/pages/rehber/a.md');
// Runs the registered plugin (the one astro.config.mjs uses) on a Markdown body, the way Astro does.
const render = (md, ids = ['DeL_pZbx8j5', 'abc']) =>
  markdownToHtml(md, { mdastPlugins: [satteriInlineVideo({ publicDir: publicDir(ids) })], fileURL: FILE }).html;

test('a video line becomes the video card markup', () => {
  const html = render('Önce metin.\n\n[[video:DeL_pZbx8j5|Roma’da tıp okuyor]]\n\nSon.\n');
  assert.match(html, /<p>Önce metin\.<\/p>\n<figure class="vw-inline" data-cg="video-wall">/);
  assert.match(html, /src="\/videos\/stories\/DeL_pZbx8j5\.mp4"/);
  assert.match(html, /<img class="vw-poster" src="\/videos\/stories\/DeL_pZbx8j5\.webp" srcset="\/videos\/stories\/DeL_pZbx8j5-m\.webp 360w, \/videos\/stories\/DeL_pZbx8j5\.webp 540w" sizes="270px" alt="" width="540" height="960" loading="lazy"/);
  assert.doesNotMatch(html, /poster=/);
  assert.match(html, /aria-label="Roma’da tıp okuyor: videoyu sesli izle"/);
  assert.match(html, /<figcaption>Roma’da tıp okuyor<\/figcaption><\/figure>\n<p>Son\.<\/p>/);
});

test('a missing mp4 stops the build with the file and the id', () => {
  assert.throws(() => render('[[video:NOPE123|Başlık]]\n'), /a\.md: \[\[video:NOPE123\]\] has no .*NOPE123\.mp4/);
});

test('titles are escaped, and the syntax can be quoted in inline code', () => {
  assert.match(inlineVideoHtml('abc', 'A <b> & "c"'), /A &lt;b&gt; &amp; &quot;c&quot;/);
  assert.match(render('[[video:abc|Tıp & Mühendislik]]\n'), /<figcaption>Tıp &amp; Mühendislik<\/figcaption>/);
  const html = render('Sözdizimi `[[video:abc|x]]` cümlenin içinde.\n');
  assert.match(html, /<p>Sözdizimi <code>\[\[video:abc\|x\]\]<\/code> cümlenin içinde\.<\/p>/);
  assert.doesNotMatch(html, /vw-inline/);
});

test('INLINE_VIDEO finds every id in a markdown body', () => {
  const body = 'a\n\n[[video:AAA|bir]]\n\nb\n\n[[video:B-_9|iki]]\n';
  assert.deepEqual([...body.matchAll(INLINE_VIDEO)].map((m) => m[1]), ['AAA', 'B-_9']);
});

test('trailing spaces after the line still convert it', () => {
  assert.match(render('[[video:abc|Başlık]]   \n'), /<figure class="vw-inline"/);
});

test('a marker that is not converted fails the build instead of showing raw text', () => {
  // Text before the marker in the same paragraph (no blank line).
  assert.throws(() => render('Metin\n[[video:abc|Başlık]]\n'), /a\.md: unconverted \[\[video:\.\.\.\]\] marker; write it alone in its own paragraph as \[\[video:<id>\|<plain title>\]\]: "Metin/);
  // Emphasis, a link and code in the title split the paragraph into several nodes.
  assert.throws(() => render('[[video:abc|Roma *tıp* okuyor]]\n'), /unconverted \[\[video:/);
  assert.throws(() => render('[[video:abc|Roma [tıp](/x) okuyor]]\n'), /unconverted \[\[video:/);
  assert.throws(() => render('[[video:abc|Roma `tıp` okuyor]]\n'), /unconverted \[\[video:/);
  // A space after `video:`, a bad id and an empty title.
  assert.throws(() => render('[[video: abc|Başlık]]\n'), /unconverted \[\[video:/);
  assert.throws(() => render('[[video:a b|Başlık]]\n'), /unconverted \[\[video:/);
  assert.throws(() => render('[[video:abc|]]\n'), /unconverted \[\[video:/);
  assert.throws(() => render('[[video:abc|   ]]\n'), /unconverted \[\[video:/);
  // Running text, a heading and a table cell.
  assert.throws(() => render('Sözdizimi [[video:abc|x]] cümlenin içinde.\n'), /unconverted \[\[video:/);
  assert.throws(() => render('## [[video:abc|x]]\n'), /unconverted \[\[video:/);
  assert.throws(() => render('| a | b |\n|---|---|\n| [[video:abc|x]] | y |\n'), /unconverted \[\[video:/);
});

test('the marker is left alone in fenced code, indented code and inline code', () => {
  for (const md of ['```\n[[video:abc|x]]\n```\n', '~~~\n[[video:abc|x]]\n~~~\n', '    [[video:abc|x]]\n', '`[[video:abc|x]]`\n']) {
    const html = render(md);
    assert.match(html, /\[\[video:abc\|x\]\]/, md);
    assert.doesNotMatch(html, /vw-inline/, md);
  }
});

test('a video line inside a quote or a list item must be top-level', () => {
  for (const md of ['> [[video:abc|x]]\n', '- [[video:abc|x]]\n- iki\n', '- [[video:abc|x]]\n\n- iki\n', '1. [[video:abc|x]]\n']) {
    assert.throws(() => render(md), /a\.md: \[\[video:abc\]\] must be a top-level paragraph, not inside a quote or list/, md);
  }
});

test('inlineVideoIds lists the video lines the page shows, ignoring fenced code', () => {
  const body = [
    'a',
    '',
    '[[video:AAA|bir]]',
    '',
    '```',
    '[[video:IN_BACKTICKS|kod]]',
    '```',
    '',
    '  [[video:B-_9|iki]]   ',
    '',
    '~~~md',
    '[[video:IN_TILDES|kod]]',
    '~~~',
    '',
    '````',
    '```',
    '[[video:IN_LONG_FENCE|kod]]',
    '```',
    '````',
    '',
    '[[video:CCC|üç]]',
    '',
  ].join('\n');
  assert.deepEqual(inlineVideoIds(body), ['AAA', 'B-_9', 'CCC']);
  // An unclosed fence runs to the end of the document, as in Markdown.
  assert.deepEqual(inlineVideoIds('[[video:AAA|bir]]\n\n```\n[[video:BBB|iki]]\n'), ['AAA']);
  // Not at the start of a line (or indented like code): not a card.
  assert.deepEqual(inlineVideoIds('Metin [[video:AAA|bir]]\n\n    [[video:BBB|iki]]\n\n> [[video:CCC|üç]]\n'), []);
});

// Round 2: raw HTML blocks, padding with non-breaking spaces, indented fences, multi-line code spans.

test('a marker swallowed by a raw HTML block fails the build', () => {
  const unconverted = /a\.md: unconverted \[\[video:\.\.\.\]\] marker/;
  assert.throws(() => render('<h2 id="ap-lise">AP</h2>\n[[video:abc|x]]\n\nText\n'), unconverted);
  assert.throws(() => render('<p>intro</p>\n[[video:abc|x]]\n'), unconverted);
  assert.throws(() => render('<details>\n<summary>Özet</summary>\n[[video:abc|x]]\n</details>\n'), unconverted);
  assert.throws(() => render('<!--\n[[video:abc|x]]\n-->\n'), unconverted);
  assert.throws(() => render('Metin <!-- [[video:abc|x]] --> son.\n'), unconverted);
});

test('a video line after a blank line that follows an HTML block converts and is listed', () => {
  const body = '<h2 id="ap-lise">AP</h2>\n\n[[video:abc|x]]\n\nText\n';
  const html = render(body);
  assert.match(html, /<h2 id="ap-lise">AP<\/h2>\n<figure class="vw-inline"/);
  assert.deepEqual(inlineVideoIds(body), ['abc']);
});

test('a line padded with non-breaking spaces converts and is listed', () => {
  for (const body of [' [[video:abc|x]] \n', '[[video:abc|x]] \n', '    [[video:abc|x]]  \n', ' [[video:abc|x]]　\n']) {
    assert.match(render(body), /<figure class="vw-inline"/, JSON.stringify(body));
    assert.deepEqual(inlineVideoIds(body), ['abc'], JSON.stringify(body));
  }
});

test('only a fence indented by up to three spaces opens a fenced block', () => {
  for (const body of ['    ```\n\n[[video:abc|x]]\n', '\t```\n\n[[video:abc|x]]\n', ' \t~~~\n\n[[video:abc|x]]\n']) {
    const html = render(body);
    assert.match(html, /<pre><code>(```|~~~)\n<\/code><\/pre>\n<figure class="vw-inline"/, JSON.stringify(body));
    assert.deepEqual(inlineVideoIds(body), ['abc'], JSON.stringify(body));
  }
  // A real fence indented by up to three spaces still hides its content, and closes with an equally indented fence.
  assert.deepEqual(inlineVideoIds('   ```\n[[video:IN|x]]\n   ```\n\n[[video:OUT|y]]\n'), ['OUT']);
  // Four spaces do not close a fence: the line below stays inside it.
  assert.deepEqual(inlineVideoIds('```\n    ```\n[[video:IN|x]]\n```\n\n[[video:OUT|y]]\n'), ['OUT']);
});

test('a marker alone on a line inside a multi-line inline code span fails the build, one mid-line is plain code', () => {
  // The page would show code, but inlineVideoIds reads a video line: the per-document check refuses the mismatch.
  for (const body of ['Metin `a\n[[video:abc|x]]\nb` son.\n', 'a `\n[[video:abc|x]]\n` b\n', '``\n[[video:abc|x]]\n``\n']) {
    assert.deepEqual(inlineVideoIds(body), ['abc'], JSON.stringify(body));
    assert.throws(() => render(body), /a\.md: unconverted \[\[video:\.\.\.\]\] marker: the video lines of the source \(abc\) are not the cards converted \(none\)/, JSON.stringify(body));
  }
  // A marker that shares its line with other text is plain code and is not listed.
  const body = 'Metin `a [[video:abc|x]]\nb` son.\n';
  const html = render(body);
  assert.match(html, /<code>a \[\[video:abc\|x\]\] b<\/code>/);
  assert.doesNotMatch(html, /vw-inline/);
  assert.deepEqual(inlineVideoIds(body), []);
});

test('the per-document check does not leak between documents', () => {
  const plugin = satteriInlineVideo({ publicDir: publicDir(['abc']) });
  const run = (md) => markdownToHtml(md, { mdastPlugins: [plugin], fileURL: FILE }).html;
  assert.match(run('[[video:abc|x]]\n'), /vw-inline/);
  assert.doesNotMatch(run('Düz metin.\n'), /vw-inline/);
  assert.match(run('[[video:abc|x]]\n\n[[video:abc|y]]\n'), /<figcaption>x<\/figcaption>.*<figcaption>y<\/figcaption>/s);
});

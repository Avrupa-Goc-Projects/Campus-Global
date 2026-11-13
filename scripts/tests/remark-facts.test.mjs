import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { markdownToHtml } from 'satteri';
import { satteriFacts } from '../../src/lib/remark-facts.mjs';

const item = (over = {}) => ({
  key: 'monthly',
  label: 'Aylık geçim kanıtı',
  value: '992 euro',
  amount: 992,
  unit: 'EUR/month',
  validFrom: '1.7.2024 tarihinden itibaren',
  sourceName: 'Alman temsilcilikleri, bilgi notu',
  sourceUrl: 'https://tuerkei.diplo.de/x.pdf',
  quote: 'ayda en az 992,- (1.7.2024 tarihinden itibaren) AVRO ile finanse edeceğini',
  checked: '2026-11-10',
  ...over,
});
const TOPIC = {
  topic: 'demo',
  title: 'Demo',
  changedAt: '2026-11-10',
  items: [
    item(),
    item({ key: 'annual', label: 'Yıllık tutar', value: '11.904 euro', amount: 11904, validFrom: undefined, quote: 'bloke hesap 11.904,- AVRO yatırılmalı', checked: '2026-11-09' }),
    item({ key: 'tricky', label: 'Özel <b> & "karakter"', value: '5 < 6 & "7"', amount: undefined, quote: 'a verbatim sentence of the source' }),
  ],
};
function factsDir(topics = [TOPIC]) {
  const root = mkdtempSync(join(tmpdir(), 'cg-rf-'));
  for (const t of topics) writeFileSync(join(root, `${t.topic}.json`), JSON.stringify(t));
  return root;
}
const FILE = new URL('file:///x/src/content/pages/rehber/a.md');
// Runs the registered plugin (the one astro.config.mjs uses) on a Markdown body, the way Astro does.
const render = (md, dir = factsDir()) => markdownToHtml(md, { mdastPlugins: [satteriFacts({ factsDir: dir })], fileURL: FILE }).html;

test('an inline token in a paragraph becomes the value, suffixes and punctuation stay', () => {
  const html = render('Aylık en az {{fact:demo.monthly}} gerekir, yıllık {{fact:demo.annual}}. Yani {{fact:demo.monthly}}’dan fazla.\n');
  assert.equal(html, '<p>Aylık en az 992 euro gerekir, yıllık 11.904 euro. Yani 992 euro’dan fazla.</p>\n');
});

test('an inline token works in a table cell, emphasis, a link text, a list item and a heading', () => {
  const html = render(
    ['| Kalem | Tutar |', '|---|---|', '| Aylık | {{fact:demo.monthly}} |', '| Yıllık | **{{fact:demo.annual}}** |', '', '*vurgu {{fact:demo.monthly}}* ve [bağlantı {{fact:demo.annual}}](/x/)', '', '- madde {{fact:demo.monthly}}', '', '## Başlık {{fact:demo.annual}}', ''].join('\n'),
  );
  assert.match(html, /<td>Aylık<\/td>\n<td>992 euro<\/td>/);
  assert.match(html, /<td>Yıllık<\/td>\n<td><strong>11\.904 euro<\/strong><\/td>/);
  assert.match(html, /<em>vurgu 992 euro<\/em> ve <a href="\/x\/">bağlantı 11\.904 euro<\/a>/);
  assert.match(html, /<li>madde 992 euro<\/li>/);
  assert.match(html, /<h2[^>]*>Başlık 11\.904 euro<\/h2>/);
});

test('the printed value is escaped like any other text', () => {
  assert.match(render('x {{fact:demo.tricky}} y\n'), /<p>x 5 &lt; 6 &amp; &quot;7&quot; y<\/p>|<p>x 5 &lt; 6 &amp; "7" y<\/p>/);
});

test('a top-level [[facts:topic]] paragraph becomes the fact table', () => {
  const html = render('Önce.\n\n[[facts:demo]]\n\nSonra.\n');
  assert.match(html, /<p>Önce\.<\/p>\n<table>/);
  assert.match(html, /<th>Kalem<\/th>\n<th>Tutar<\/th>\n<th>Geçerlilik<\/th>\n<th>Kaynak<\/th>\n<th>Kontrol tarihi<\/th>/);
  assert.match(
    html,
    /<tr>\n<td>Aylık geçim kanıtı<\/td>\n<td>992 euro<\/td>\n<td>1\.7\.2024 tarihinden itibaren<\/td>\n<td><a href="https:\/\/tuerkei\.diplo\.de\/x\.pdf">Alman temsilcilikleri, bilgi notu<\/a><\/td>\n<td>10 Kasım 2026<\/td>\n<\/tr>/,
  );
  assert.match(html, /<td>Yıllık tutar<\/td>\n<td>11\.904 euro<\/td>\n<td>Kaynakta belirtilmemiş<\/td>[\s\S]*<td>9 Kasım 2026<\/td>/);
  assert.match(html, /<td>Özel &lt;b&gt; &amp; (&quot;|")karakter(&quot;|")<\/td>/);
  assert.match(html, /<\/table>\n<p>Sonra\.<\/p>/);
  assert.equal((html.match(/<tr>/g) ?? []).length, 4);
});

test('an unknown topic or key stops the build with the file name', () => {
  assert.throws(() => render('{{fact:nope.monthly}}\n'), /a\.md: unknown fact topic "nope" \(no facts file nope\.json in /);
  assert.throws(() => render('[[facts:nope]]\n'), /a\.md: unknown fact topic "nope"/);
  assert.throws(() => render('Metin {{fact:demo.missing}} sonra\n'), /a\.md: unknown fact key "demo\.missing"; known keys of demo: monthly, annual, tricky/);
  assert.throws(() => render('| a |\n|---|\n| {{fact:demo.missing}} |\n'), /unknown fact key "demo\.missing"/);
});

test('an invalid facts file stops the build', () => {
  const root = factsDir();
  writeFileSync(join(root, 'broken.json'), '{ nope');
  assert.throws(() => render('{{fact:demo.monthly}}\n', root), /invalid facts data: broken\.json: invalid JSON/);
});

test('a token in inline code, fenced code, tilde fences and indented code is left alone', () => {
  for (const md of ['`{{fact:nope.x}}`\n', '```\n{{fact:nope.x}}\n```\n', '~~~\n{{fact:nope.x}}\n~~~\n', '    {{fact:nope.x}}\n', '`[[facts:nope]]`\n', '```\n[[facts:nope]]\n```\n']) {
    const html = render(md);
    assert.match(html, /\{\{fact:nope\.x\}\}|\[\[facts:nope\]\]/, md);
  }
  // A code span across lines is still code.
  assert.match(render('a `b\n{{fact:nope.x}}\nc` d\n'), /<code>b\s*\{\{fact:nope\.x\}\}\s*c<\/code>/);
  // A real token next to code still converts.
  assert.match(render('`{{fact:x.y}}` ve {{fact:demo.monthly}}\n'), /<code>\{\{fact:x\.y\}\}<\/code> ve 992 euro/);
});

test('a malformed token fails the build instead of showing raw text', () => {
  for (const md of [
    '{{fact:demo}}\n',
    '{{fact: demo.monthly}}\n',
    '{{ fact:demo.monthly}}\n',
    '{{fact:Demo.monthly}}\n',
    '{{fact:demo.monthly\n',
    '{{facts:demo.monthly}}\n',
    '{{fact:demo.monthly.extra}}\n',
    'Metin [[facts:demo]] satır içinde\n',
    'Metin\n[[facts:demo]]\n',
    '[[fact:demo]]\n',
    '[[facts:Demo]]\n',
    '[[facts:demo|x]]\n',
    '## [[facts:demo]]\n',
    '| a |\n|---|\n| [[facts:demo]] |\n',
  ]) {
    assert.throws(() => render(md), /a\.md: malformed fact token/, md);
  }
});

test('the table token must be a top-level paragraph', () => {
  for (const md of ['> [[facts:demo]]\n', '- [[facts:demo]]\n- iki\n', '1. [[facts:demo]]\n']) {
    assert.throws(() => render(md), /a\.md: \[\[facts:demo\]\] must be a top-level paragraph, not inside a quote or list/, md);
  }
});

test('a token inside raw HTML, a link address or an image fails the build', () => {
  for (const md of ['<p>{{fact:demo.monthly}}</p>\n', 'Metin <!-- {{fact:demo.monthly}} --> son.\n', '[x]({{fact:demo.monthly}})\n', '[x](/a/ "{{fact:demo.monthly}}")\n', '![{{fact:demo.monthly}}](/a.png)\n', '[x]: /a/{{fact:demo.monthly}}\n\n[x]\n']) {
    assert.throws(() => render(md), /a\.md: .*fact token/, md);
  }
});

test('the count check refuses an escaped token', () => {
  assert.throws(() => render('\\{\\{fact:demo.monthly\\}\\}\n'), /a\.md: .*fact token/);
});

test('a document without tokens does not need a facts folder', () => {
  const html = render('Düz metin 992 euro.\n', join(tmpdir(), 'cg-rf-does-not-exist'));
  assert.equal(html, '<p>Düz metin 992 euro.</p>\n');
});

test('the plugin carries a cache key that follows the facts data, and it is part of the serialised config', () => {
  // Astro hashes the JSON of its config to decide whether the cached Markdown renders are still valid. A facts file is
  // not a page, so without this key an edit of a figure would leave every page that prints it stale.
  const dir = factsDir();
  const a = satteriFacts({ factsDir: dir }).cacheKey;
  assert.match(a, /^[0-9a-f]{40,}$/);
  assert.equal(satteriFacts({ factsDir: dir }).cacheKey, a);
  assert.equal(JSON.parse(JSON.stringify(satteriFacts({ factsDir: dir }))).cacheKey, a);
  writeFileSync(join(dir, 'demo.json'), JSON.stringify({ ...TOPIC, items: [item({ value: '993 euro' })] }));
  assert.notEqual(satteriFacts({ factsDir: dir }).cacheKey, a);
  writeFileSync(join(dir, 'other.json'), JSON.stringify({ ...TOPIC, topic: 'other' }));
  const b = satteriFacts({ factsDir: dir }).cacheKey;
  rmSync(join(dir, 'other.json'));
  assert.notEqual(satteriFacts({ factsDir: dir }).cacheKey, b);
  assert.match(satteriFacts({ factsDir: join(tmpdir(), 'cg-rf-does-not-exist') }).cacheKey, /^[0-9a-f]{40,}$/);
});

test('the facts are read for each document, so an edit shows up in the next render', () => {
  const dir = factsDir();
  const plugin = satteriFacts({ factsDir: dir });
  const run = (md) => markdownToHtml(md, { mdastPlugins: [plugin], fileURL: FILE }).html;
  assert.match(run('{{fact:demo.monthly}}\n'), /992 euro/);
  writeFileSync(join(dir, 'demo.json'), JSON.stringify({ ...TOPIC, items: [item({ value: '1.000 euro', amount: 1000, quote: 'monatlich 1.000,- Euro' })] }));
  assert.match(run('{{fact:demo.monthly}}\n'), /1\.000 euro/);
  assert.doesNotMatch(run('Düz metin\n'), /euro/);
});

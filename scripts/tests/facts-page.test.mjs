import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkPage } from '../facts-page.mjs';

const FACTS = {
  topic: 'demo',
  title: 'Demo',
  changedAt: '2026-11-10',
  items: [
    {
      key: 'monthly',
      label: 'Aylık',
      value: '992 euro',
      amount: 992,
      sourceName: 'Alman temsilcilikleri',
      sourceUrl: 'https://tuerkei.diplo.de/x.pdf',
      quote: 'ayda en az 992,- AVRO ile finanse edeceğini',
      checked: '2026-11-10',
    },
  ],
};
const page = (body, updated = '2026-11-10') => `---\npath: /x/\ntemplate: T09\ntitle: "x"\nupdatedDate: ${updated}\n---\n\n${body}\n`;
function root(md) {
  const dir = mkdtempSync(join(tmpdir(), 'cg-fp-'));
  mkdirSync(join(dir, 'src/content/facts'), { recursive: true });
  mkdirSync(join(dir, 'src/content/pages'), { recursive: true });
  writeFileSync(join(dir, 'src/content/facts/demo.json'), JSON.stringify(FACTS));
  writeFileSync(join(dir, 'src/content/pages/a.md'), md);
  return { dir, file: join(dir, 'src/content/pages/a.md') };
}

test('checkPage lists every token with the value it prints and the rendered html', () => {
  const { dir, file } = root(page('Aylık {{fact:demo.monthly}}.\n\n[[facts:demo]]\n'));
  const r = checkPage(file, { root: dir });
  assert.deepEqual(r.errors, []);
  assert.deepEqual(r.tokens, [
    { line: 8, token: '{{fact:demo.monthly}}', value: '992 euro' },
    { line: 10, token: '[[facts:demo]]', value: 'table of 1 item(s)' },
  ]);
  assert.match(r.html, /<p>Aylık 992 euro\.<\/p>/);
  assert.match(r.html, /<table>/);
});

test('checkPage reports an unknown key and a page date older than changedAt', () => {
  const { dir, file } = root(page('{{fact:demo.nope}}', '2026-11-01'));
  const r = checkPage(file, { root: dir });
  assert.ok(r.errors.some((e) => /unknown fact key "demo\.nope"/.test(e)), r.errors.join('\n'));
  assert.ok(r.errors.some((e) => /updatedDate 2026-11-01 is earlier than changedAt 2026-11-10/.test(e)), r.errors.join('\n'));
});

const SCRIPT = join(fileURLToPath(new URL('../', import.meta.url)), 'facts-page.mjs');
const { NODE_TEST_CONTEXT, ...ENV } = process.env;

test('facts-page.mjs CLI: exit 0 with the token list, exit 1 with the errors, --html prints the markup', () => {
  const ok = root(page('Aylık {{fact:demo.monthly}}.'));
  const good = spawnSync(process.execPath, [SCRIPT, ok.file, '--root', ok.dir], { encoding: 'utf8', env: ENV });
  assert.equal(good.status, 0, good.stdout + good.stderr);
  assert.match(good.stdout, /line 8\s+\{\{fact:demo\.monthly\}\}\s+->\s+992 euro/);
  assert.match(good.stdout, /^OK facts-page: 1 token\(s\)/m);
  const html = spawnSync(process.execPath, [SCRIPT, ok.file, '--root', ok.dir, '--html'], { encoding: 'utf8', env: ENV });
  assert.match(html.stdout, /<p>Aylık 992 euro\.<\/p>/);
  const bad = root(page('{{fact:demo.nope}}'));
  const failed = spawnSync(process.execPath, [SCRIPT, bad.file, '--root', bad.dir], { encoding: 'utf8', env: ENV });
  assert.equal(failed.status, 1);
  assert.match(failed.stdout, /^FAIL .*unknown fact key "demo\.nope"/m);
});

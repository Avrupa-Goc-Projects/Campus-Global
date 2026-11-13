// Engine v2: unpublish is the exact inverse of publish (page, facts file, register row, keyword-target row, hub bullet),
// proved on temporary git repositories with a faked site gate.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { DEFAULT_SETTINGS } from '../engine/settings.mjs';
import { openLedger } from '../engine/ledger.mjs';
import { runPaths } from '../engine/runs.mjs';
import { runPublish } from '../engine/publish.mjs';
import { planUnpublish, removeHubLink, removeRegisterRow, runUnpublish } from '../engine/unpublish.mjs';
import { StepStop, defaultSpawn, today as todayIso } from '../engine/util.mjs';
import { BODY, BRIEF, RESEARCH, SENTENCE, makeDraft } from './engine-fixtures.mjs';

const TODAY = todayIso();
const HUB = 'src/content/pages/pillars/almanya.md';
const REGISTER = '[\n  {"id": "R001", "pri": "P0", "wave": "W1", "country": "İtalya", "path": "/ulkeler/italya/", "status": "new", "type": "pillar", "headTerm": "italya eğitim danışmanlığı"},\n  {"id": "R348", "pri": "P1", "wave": "W6", "country": "Cross-country", "path": "/rehber/ogrenci-vizesi-ucretleri/", "status": "new", "type": "guide", "headTerm": "öğrenci vize ücreti"}\n]\n';
const TARGETS = { version: 1, source: 'test', pages: { '/rehber/a/': { primary: 'a', volume: 1, secondary: [], year: false }, '/ulkeler/italya/': { primary: 'italya', volume: 2, secondary: [], year: false } } };
const HUB_TEXT = '---\npath: /ulkeler/almanya/\ntemplate: T03\n---\nAlmanya girişi.\n\n## Başlık\n\nMetin burada.\n';
const PATH = BRIEF.path;
const PAGE = 'src/content/pages/pillars/almanya-demo.md';
const FACTS = 'src/content/facts/almanya-demo.json';

const git = (root, ...args) => defaultSpawn('git', args, { cwd: root });
const put = (root, rel, text) => {
  mkdirSync(dirname(join(root, rel)), { recursive: true });
  writeFileSync(join(root, rel), text);
};
function repo() {
  const root = mkdtempSync(join(tmpdir(), 'cg-unpub-'));
  put(root, 'src/data/register.json', REGISTER);
  put(root, 'src/data/seo/keyword-targets.json', `${JSON.stringify(TARGETS, null, 2)}\n`);
  put(root, HUB, HUB_TEXT);
  put(root, '.gitignore', '.engine/\n');
  put(root, 'src/content/facts/.gitkeep', '');
  git(root, 'init', '-q');
  git(root, 'config', 'user.email', 'engine-test@example.invalid');
  git(root, 'config', 'user.name', 'Engine Test');
  git(root, 'add', '-A');
  git(root, 'commit', '-q', '-m', 'initial');
  return root;
}
const gate = (result = { status: 0, stdout: 'OK', stderr: '' }, calls = []) => (cmd, args, opts) => {
  if (cmd === 'npm') {
    calls.push(opts.cwd);
    return result;
  }
  return defaultSpawn(cmd, args, opts);
};
const publish = (root, over = {}) =>
  runPublish({ root, brief: BRIEF, research: RESEARCH, draft: makeDraft(), verify: { ok: true, flagged: [] }, settings: structuredClone(DEFAULT_SETTINGS), paths: runPaths(root, BRIEF.runId), spawn: gate(), today: TODAY, ...over });
const status = (root) => git(root, 'status', '--porcelain').stdout.trim();

test('publish then unpublish leaves the tree exactly as before publish, in one "engine: remove" commit', async () => {
  const root = repo();
  const initial = git(root, 'rev-parse', 'HEAD').stdout.trim();
  await publish(root);
  assert.ok(existsSync(join(root, PAGE)) && existsSync(join(root, FACTS)));
  const calls = [];
  const r = await runUnpublish({ root, path: PATH, reason: 'rejected by the reviewer: thin', spawn: gate(undefined, calls) });
  assert.equal(r.ok, true);
  assert.deepEqual(calls, [root], 'the site gate ran once');
  assert.equal(git(root, 'diff', '--stat', initial, 'HEAD').stdout.trim(), '', 'byte-identical to the tree before publish');
  assert.equal(status(root), '');
  assert.match(git(root, 'log', '-1', '--format=%B').stdout, /^engine: remove \/ulkeler\/almanya\/demo\/\n\nreason: rejected by the reviewer: thin\nregister R349/);
  assert.deepEqual(r.removed.sort(), [FACTS, PAGE].sort());
});

test('unpublish of the first of two engine pages keeps the second one, its register row and its hub bullet', async () => {
  const root = repo();
  await publish(root);
  const second = { ...BRIEF, runId: '2026-11-11-zweite', slug: 'zweite', path: '/rehber/zweite/', primary: 'zweite konu', hub: { path: '/ulkeler/almanya/', file: HUB }, breadcrumb: [['Ana sayfa', '/'], ['Rehber', '/rehber/'], ['Zweite', '/rehber/zweite/']] };
  put(root, 'src/content/pages/rehber/.gitkeep', '');
  git(root, 'add', '--', 'src/content/pages/rehber/.gitkeep');
  git(root, 'commit', '-q', '-m', 'folder');
  await publish(root, { brief: second, draft: makeDraft({ path: '/rehber/zweite/', topic: 'zweite', facts: null, body: BODY.replace(SENTENCE, 'Bu sayfa konuyu kısaca anlatır.').replace('[[facts:almanya-demo]]\n\n', ''), frontmatter: { ...makeDraft().frontmatter, h1: 'Zweite Seite' } }), paths: runPaths(root, second.runId) });
  await runUnpublish({ root, path: PATH, reason: 'test', spawn: gate() });
  const register = readFileSync(join(root, 'src/data/register.json'), 'utf8');
  JSON.parse(register);
  assert.doesNotMatch(register, /almanya\/demo/);
  assert.match(register, /"path": "\/rehber\/zweite\/"/);
  const hub = readFileSync(join(root, HUB), 'utf8');
  assert.match(hub, /## Yeni rehberler\n\n- \[Zweite Seite\]\(\/rehber\/zweite\/\)\n$/);
  const targets = JSON.parse(readFileSync(join(root, 'src/data/seo/keyword-targets.json'), 'utf8'));
  assert.deepEqual(Object.keys(targets.pages), ['/rehber/a/', '/rehber/zweite/', '/ulkeler/italya/']);
});

test('a red gate puts every file back and makes no commit', async () => {
  const root = repo();
  await publish(root);
  const head = git(root, 'rev-parse', 'HEAD').stdout.trim();
  await assert.rejects(() => runUnpublish({ root, path: PATH, reason: 'x', spawn: gate({ status: 1, stdout: 'FAIL something', stderr: '' }) }), (e) => e instanceof StepStop && /not green/.test(e.message));
  assert.equal(git(root, 'rev-parse', 'HEAD').stdout.trim(), head);
  assert.equal(status(root), '');
  assert.ok(existsSync(join(root, PAGE)));
});

test('guards: a reason is required, a hand-written page is refused, a page other content links to is refused', async () => {
  const root = repo();
  await publish(root);
  await assert.rejects(() => runUnpublish({ root, path: PATH, reason: ' ', spawn: gate() }), /reason is required/);
  put(root, 'src/content/pages/pillars/almanya-elle.md', '---\npath: /ulkeler/almanya/elle/\ntemplate: T09\n---\nHand-written.\n');
  assert.throws(() => planUnpublish({ root, path: '/ulkeler/almanya/elle/' }), /not made by the engine/);
  put(root, 'src/content/pages/pillars/almanya-baska.md', `---\npath: /ulkeler/almanya/baska/\n---\nBak: [demo](${PATH}).\n`);
  assert.throws(() => planUnpublish({ root, path: PATH }), (e) => e instanceof StepStop && /still links/.test(e.message) && /almanya-baska\.md/.test(e.message));
});

test('the ledger records the removal with its reason', async () => {
  const root = repo();
  const ledger = openLedger(':memory:');
  await publish(root, { ledger });
  await runUnpublish({ root, path: PATH, reason: 'rollback', spawn: gate(), ledger });
  const rows = ledger.db.prepare('SELECT action, path, reason FROM pages ORDER BY id').all();
  assert.deepEqual(rows.map((r) => [r.action, r.path, r.reason]), [['publish', PATH, null], ['unpublish', PATH, 'rollback']]);
  assert.equal(ledger.newPagesThisMonth(), 1, 'a removed page still counts towards the month (its review time was spent)');
  ledger.close();
});

test('removeRegisterRow and removeHubLink are the inverses of the publish edits', () => {
  const row = '{"id": "R349", "pri": "P2", "wave": "W7", "country": "Almanya", "path": "/ulkeler/almanya/demo/", "status": "new", "type": "guide", "headTerm": "x"}';
  const added = REGISTER.replace(/\n\]\s*$/, `,\n  ${row}\n]\n`);
  assert.equal(removeRegisterRow(added, PATH), REGISTER);
  const withList = `${HUB_TEXT.replace(/\s+$/, '')}\n\n## Yeni rehberler\n\n- [Demo](${PATH})\n`;
  assert.equal(removeHubLink(withList, PATH), HUB_TEXT);
  assert.throws(() => removeHubLink(HUB_TEXT, PATH), /no hub bullet/);
});

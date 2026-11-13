import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { parseFrontmatter } from '../lib/routes.mjs';
import { DEFAULT_SETTINGS } from '../engine/settings.mjs';
import { runPaths } from '../engine/runs.mjs';
import { StepStop, defaultSpawn, today as todayIso } from '../engine/util.mjs';
import { addHubLink, monthlyCount, nextRegisterId, pagePathFor, renderPage, runPublish } from '../engine/publish.mjs';
import { openLedger } from '../engine/ledger.mjs';
import { BRIEF, RESEARCH, makeDraft } from './engine-fixtures.mjs';

const TODAY = todayIso();
const HUB = 'src/content/pages/pillars/almanya.md';
const REGISTER = '[\n  {"id": "R001", "pri": "P0", "wave": "W1", "country": "İtalya", "path": "/ulkeler/italya/", "status": "new", "type": "pillar", "headTerm": "italya eğitim danışmanlığı"},\n  {"id": "R348", "pri": "P1", "wave": "W6", "country": "Cross-country", "path": "/rehber/ogrenci-vizesi-ucretleri/", "status": "new", "type": "guide", "headTerm": "öğrenci vize ücreti"}\n]\n';
const TARGETS = { version: 1, source: 'test', pages: { '/rehber/a/': { primary: 'a', volume: 1, secondary: [], year: false }, '/ulkeler/italya/': { primary: 'italya', volume: 2, secondary: [], year: false } } };
const HUB_TEXT = '---\npath: /ulkeler/almanya/\ntemplate: T03\n---\nAlmanya girişi.\n\n## Başlık\n\nMetin burada.\n';

const git = (root, ...args) => defaultSpawn('git', args, { cwd: root });
function repo() {
  const root = mkdtempSync(join(tmpdir(), 'cg-pub-'));
  const put = (rel, text) => {
    mkdirSync(dirname(join(root, rel)), { recursive: true });
    writeFileSync(join(root, rel), text);
  };
  put('src/data/register.json', REGISTER);
  put('src/data/seo/keyword-targets.json', `${JSON.stringify(TARGETS, null, 2)}\n`);
  put(HUB, HUB_TEXT);
  put('.gitignore', '.engine/\n');
  put('src/content/facts/.gitkeep', '');
  put('src/content/pages/rehber/.gitkeep', '');
  git(root, 'init', '-q');
  git(root, 'config', 'user.email', 'engine-test@example.invalid');
  git(root, 'config', 'user.name', 'Engine Test');
  git(root, 'add', '-A');
  git(root, 'commit', '-q', '-m', 'initial');
  return root;
}
const status = (root) => git(root, 'status', '--porcelain').stdout.trim();
const verifyOk = { status: 0, stdout: 'OK check-facts: fine', stderr: '' };
const verifyFail = { status: 1, stdout: 'WARN something\nFAIL dist/ulkeler/almanya/demo/index.html: title is 70 chars (max 60)\nFAILED check-seo: 1 problem(s).', stderr: '' };
const spawnWith = (verifyResult, calls = []) => (cmd, args, opts) => {
  if (cmd === 'npm') {
    calls.push([cmd, ...args]);
    return verifyResult;
  }
  return defaultSpawn(cmd, args, opts);
};
const VERIFY = { ok: true, claims: 2, supported: 2, rewriteRounds: 0, flagged: [] };
function go(root, over = {}) {
  const paths = runPaths(root, BRIEF.runId);
  return runPublish({
    root,
    brief: BRIEF,
    research: RESEARCH,
    draft: makeDraft(),
    verify: VERIFY,
    settings: { ...structuredClone(DEFAULT_SETTINGS), ...over.settings },
    paths,
    spawn: spawnWith(verifyOk),
    today: TODAY,
    ...over.args,
  });
}

test('nextRegisterId is the highest id plus one and never fills a gap', () => {
  assert.equal(nextRegisterId(JSON.parse(REGISTER)), 'R349');
  assert.equal(nextRegisterId([{ id: 'R001' }]), 'R002');
});

test('pagePathFor maps a path to a content file and refuses nothing silently', () => {
  assert.equal(pagePathFor('/ulkeler/almanya/demo/'), 'src/content/pages/pillars/almanya-demo.md');
  assert.equal(pagePathFor('/rehber/yeni-konu/'), 'src/content/pages/rehber/yeni-konu.md');
  assert.equal(pagePathFor('/sinavlar/pte/'), 'src/content/pages/sinav/pte.md');
  assert.equal(pagePathFor('/universite/almanya/munih-teknik-universitesi/'), 'src/content/pages/uni/almanya-munih-teknik-universitesi.md');
  assert.throws(() => pagePathFor('/okullar/x/'), /no content folder/);
});

test('renderPage writes frontmatter the route reader understands, the dated banner after the first paragraph and the sources', () => {
  const text = renderPage({ brief: BRIEF, draft: makeDraft(), research: RESEARCH, today: '2026-11-11', registerId: 'R349', dataGaps: [] });
  const fm = parseFrontmatter(text);
  assert.equal(fm.path, '/ulkeler/almanya/demo/');
  assert.equal(fm.template, 'T09');
  assert.equal(fm.headTerm, 'almanya asgari ücret');
  assert.equal(fm.h1, 'Almanya asgari ücret 2026: saatlik brüt tutar');
  assert.deepEqual(fm.supportingTerms, ['almanya asgari ücret aylık']);
  assert.match(text, /^---\n# R349 \/ulkeler\/almanya\/demo\/ \(T09 guide, content engine run 2026-11-11-almanya-demo\)/);
  assert.match(text, /register: R349/);
  assert.match(text, /updatedDate: 2026-11-11\npublishedDate: 2026-11-11/);
  assert.match(text, /reviewBy: 2027-01-10/);
  assert.match(text, /ymyl: true/);
  assert.match(text, /  - \{ name: "BMAS, Mindestlohn", url: "https:\/\/www\.bmas\.de\/a\.html", accessed: 2026-11-11 \}/);
  assert.match(text, /    - \/ulkeler\/almanya\/yasam-maliyeti\//);
  assert.ok(!/dataGaps/.test(text));
  const body = text.split('\n---\n').slice(1).join('\n---\n');
  const blocks = body.trim().split(/\n\s*\n/);
  assert.match(blocks[1], /^> Son kontrol 11 Kasım 2026: .*teyit et\.$/);
  assert.equal(blocks[0].startsWith('Almanya’da yasal asgari ücret'), true);
  assert.match(renderPage({ brief: BRIEF, draft: makeDraft(), research: RESEARCH, today: '2026-11-11', registerId: 'R349', dataGaps: ['engine-review'] }), /dataGaps: \["engine-review"\]/);
});

test('addHubLink opens a "Yeni rehberler" list at the end of the hub and later runs add bullets to it', () => {
  const one = addHubLink(HUB_TEXT, { title: 'Almanya asgari ücret', path: '/ulkeler/almanya/demo/' });
  assert.match(one, /\n## Yeni rehberler\n\n- \[Almanya asgari ücret\]\(\/ulkeler\/almanya\/demo\/\)\n$/);
  const two = addHubLink(one, { title: 'İkinci', path: '/ulkeler/almanya/ikinci/' });
  assert.equal((two.match(/## Yeni rehberler/g) ?? []).length, 1);
  assert.match(two, /demo\/\)\n- \[İkinci\]\(\/ulkeler\/almanya\/ikinci\/\)\n$/);
  assert.throws(() => addHubLink(one, { title: 'x', path: '/ulkeler/almanya/demo/' }), /already links/);
});

test('green publish: files written, one commit "engine: add <path>", clean tree afterwards', async () => {
  const root = repo();
  const calls = [];
  const r = await go(root, { args: { spawn: spawnWith(verifyOk, calls) } });
  assert.equal(r.ok, true);
  assert.deepEqual(calls, [['npm', 'run', 'verify']]);
  assert.equal(status(root), '');
  const msg = git(root, 'log', '-1', '--format=%B').stdout;
  assert.match(msg, /^engine: add \/ulkeler\/almanya\/demo\/\n\nrun 2026-11-11-almanya-demo/);
  assert.ok(existsSync(join(root, 'src/content/pages/pillars/almanya-demo.md')));
  assert.ok(existsSync(join(root, 'src/content/facts/almanya-demo.json')));
  const register = readFileSync(join(root, 'src/data/register.json'), 'utf8');
  assert.match(register, /\},\n  \{"id": "R349", "pri": "P2", "wave": "W7", "country": "Almanya", "path": "\/ulkeler\/almanya\/demo\/", "status": "new", "type": "guide", "headTerm": "almanya asgari ücret"\}\n\]\n$/);
  JSON.parse(register);
  const targets = JSON.parse(readFileSync(join(root, 'src/data/seo/keyword-targets.json'), 'utf8'));
  assert.deepEqual(Object.keys(targets.pages), ['/rehber/a/', '/ulkeler/almanya/demo/', '/ulkeler/italya/']);
  assert.deepEqual(targets.pages['/ulkeler/almanya/demo/'], { primary: 'almanya asgari ücret', volume: 1000, secondary: ['almanya asgari ücret aylık'], year: false });
  assert.match(readFileSync(join(root, HUB), 'utf8'), /## Yeni rehberler\n\n- \[Almanya asgari ücret 2026: saatlik brüt tutar\]\(\/ulkeler\/almanya\/demo\/\)/);
  const saved = JSON.parse(readFileSync(runPaths(root, BRIEF.runId).publish, 'utf8'));
  assert.equal(saved.ok, true);
  assert.equal(saved.registerId, 'R349');
  assert.deepEqual(saved.dataGaps, ['engine-review'], 'engine v2: every page waits for a person');
  assert.equal(saved.commit.length, 40);
});

test('failing gate: every written file is restored, the run is marked stuck with the gate lines, the tree is untouched', async () => {
  const root = repo();
  const before = { register: readFileSync(join(root, 'src/data/register.json'), 'utf8'), hub: readFileSync(join(root, HUB), 'utf8') };
  const head = git(root, 'rev-parse', 'HEAD').stdout;
  await assert.rejects(
    () => go(root, { args: { spawn: spawnWith(verifyFail) } }),
    (e) => e instanceof StepStop && e.step === 'publish' && /title is 70 chars/.test(e.message),
  );
  assert.equal(status(root), '', 'git sees no change at all');
  assert.equal(git(root, 'rev-parse', 'HEAD').stdout, head, 'no commit was made');
  assert.equal(readFileSync(join(root, 'src/data/register.json'), 'utf8'), before.register);
  assert.equal(readFileSync(join(root, HUB), 'utf8'), before.hub);
  assert.ok(!existsSync(join(root, 'src/content/pages/pillars/almanya-demo.md')));
  assert.ok(!existsSync(join(root, 'src/content/facts/almanya-demo.json')));
  const paths = runPaths(root, BRIEF.runId);
  const st = JSON.parse(readFileSync(paths.status, 'utf8'));
  assert.equal(st.state, 'stuck');
  assert.match(st.gateLines.join('\n'), /FAIL dist\/ulkeler\/almanya\/demo\/index\.html/);
  assert.equal(JSON.parse(readFileSync(paths.publish, 'utf8')).ok, false);
});

test('approval only: every page carries dataGaps engine-review, whatever the sources or facts', async () => {
  for (const args of [{}, { brief: { ...BRIEF, ymyl: false }, research: { ...RESEARCH, sources: RESEARCH.sources.slice(0, 2) } }]) {
    const root = repo();
    const r = await go(root, { args });
    assert.deepEqual(r.dataGaps, ['engine-review']);
    assert.match(readFileSync(join(root, 'src/content/pages/pillars/almanya-demo.md'), 'utf8'), /dataGaps: \["engine-review"\]/);
  }
});

test('monthly new-page cap: the ledger counts this month’s pages and the cap stops the next publish; flags go to the ledger', async () => {
  const root = repo();
  const ledger = openLedger(':memory:');
  const flagged = [{ sentence: 'S.', sourceIndex: 1, sourceUrl: 'https://www.bmas.de/a.html', excerpt: 'E', votes: [{ verdict: 'SUPPORTED' }, { verdict: 'NOT_FOUND' }] }];
  await go(root, { settings: { monthlyNewPageCap: 1 }, args: { ledger, verify: { ...VERIFY, flagged } } });
  assert.equal(ledger.newPagesThisMonth(), 1);
  assert.equal(ledger.openFlags('/ulkeler/almanya/demo/').length, 1);
  const second = { ...BRIEF, runId: '2026-11-11-zweite', slug: 'zweite', path: '/rehber/zweite/', primary: 'zweite konu', hub: { path: '/ulkeler/almanya/', file: HUB } };
  await assert.rejects(
    () => go(root, { settings: { monthlyNewPageCap: 1 }, args: { ledger, brief: second, draft: makeDraft({ path: '/rehber/zweite/', topic: 'zweite', facts: null }) } }),
    (e) => e instanceof StepStop && /monthly new-page cap reached: 1 page/.test(e.message),
  );
  assert.equal(status(root), '');
  ledger.close();
});

test('without a ledger the cap counts this month’s "engine: add /<path>/" commits only', () => {
  const root = repo();
  git(root, 'commit', '-q', '--allow-empty', '-m', 'engine: refresh facts checked 2026-11-11');
  git(root, 'commit', '-q', '--allow-empty', '-m', 'engine: add the publish step');
  assert.equal(monthlyCount(root, TODAY, defaultSpawn), 0);
  git(root, 'commit', '-q', '--allow-empty', '-m', 'engine: add /rehber/x/\n\nrun 2026-11-11-x');
  assert.equal(monthlyCount(root, TODAY, defaultSpawn), 1);
});

test('guards: an unverified draft, an existing page and uncommitted edits to a file the engine must change stop before any write', async () => {
  const root = repo();
  await assert.rejects(() => go(root, { args: { verify: { ok: false } } }), /verify/);
  mkdirSync(join(root, 'src/content/pages/pillars'), { recursive: true });
  writeFileSync(join(root, 'src/content/pages/pillars/almanya-demo.md'), 'x');
  await assert.rejects(() => go(root), /already exists/);
  const dirty = repo();
  writeFileSync(join(dirty, HUB), `${HUB_TEXT}\nEine lokale Änderung.\n`);
  await assert.rejects(() => go(dirty), /uncommitted changes/);
  assert.ok(!existsSync(join(dirty, 'src/content/facts/almanya-demo.json')));
});

test('renderPage puts the outline’s videos under sections next to the related cards', () => {
  const text = renderPage({ brief: BRIEF, draft: makeDraft({ frontmatter: { ...makeDraft().frontmatter, videos: ['DYDMggjxo5j'] } }), research: RESEARCH, today: '2026-11-11', registerId: 'R349', dataGaps: [] });
  assert.match(text, /\nsections:\n  videos:\n    - DYDMggjxo5j\n  related:\n    - \/ulkeler\/almanya\/ogrenciyken-calismak\//);
});

test('gateRoot: the gate runs in a clean worktree at root’s HEAD with exactly the written files, which then gets everything back', async () => {
  const root = repo();
  const gateRoot = join(mkdtempSync(join(tmpdir(), 'cg-gate-')), 'wt');
  git(root, 'worktree', 'add', '-q', '--detach', gateRoot);
  writeFileSync(join(root, 'untracked-other-work.md'), 'not mine');
  const seen = [];
  const spawn = (cmd, args, opts) => {
    if (cmd === 'npm') {
      seen.push({ cwd: opts.cwd, page: existsSync(join(opts.cwd, 'src/content/pages/pillars/almanya-demo.md')), other: existsSync(join(opts.cwd, 'untracked-other-work.md')) });
      return verifyOk;
    }
    return defaultSpawn(cmd, args, opts);
  };
  const r = await go(root, { args: { spawn, gateRoot } });
  assert.deepEqual(seen, [{ cwd: gateRoot, page: true, other: false }]);
  assert.equal(git(gateRoot, 'status', '--porcelain').stdout.trim(), '', 'the gate worktree is clean again');
  assert.equal(r.gateRoot, gateRoot);
  assert.match(git(root, 'log', '-1', '--format=%s').stdout, /^engine: add \/ulkeler\/almanya\/demo\//);
  assert.equal(status(root), '?? untracked-other-work.md');

  const root2 = repo();
  const dirty = join(mkdtempSync(join(tmpdir(), 'cg-gate-')), 'wt');
  git(root2, 'worktree', 'add', '-q', '--detach', dirty);
  writeFileSync(join(dirty, 'stray.txt'), 'x');
  await assert.rejects(() => go(root2, { args: { gateRoot: dirty } }), (e) => e instanceof StepStop && /must be clean/.test(e.message));
  assert.equal(status(root2), '', 'nothing was written to the main tree');
});

test('gateRoot: a red gate restores both trees', async () => {
  const root = repo();
  const gateRoot = join(mkdtempSync(join(tmpdir(), 'cg-gate-')), 'wt');
  git(root, 'worktree', 'add', '-q', '--detach', gateRoot);
  await assert.rejects(() => go(root, { args: { spawn: spawnWith(verifyFail), gateRoot } }), (e) => e instanceof StepStop && /not green/.test(e.message));
  assert.equal(status(root), '');
  assert.equal(git(gateRoot, 'status', '--porcelain').stdout.trim(), '');
});

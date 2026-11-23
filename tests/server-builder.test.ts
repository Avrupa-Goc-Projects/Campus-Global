// Builder service (panel v2): the job runner against a temp git repo and a temp web/ home. The build is a small fake
// (fake-build.mjs below) with one real rule, "a title has at most 60 characters", so a red gate can be provoked.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readlinkSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { openDb, setMeta } from '../server/db.mjs';
import { blobHash } from '../server/builder/content.mjs';
import { enqueueJob, getJob, jobView } from '../server/builder/queue.mjs';
import { createRunner, listReleases } from '../server/builder/runner.mjs';

const FAKE_BUILD = `
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, statSync, symlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const home = process.argv[2];
const walk = (d) => readdirSync(d).flatMap((n) => (statSync(join(d, n)).isDirectory() ? walk(join(d, n)) : [join(d, n)]));
const pages = walk('src/content/pages').filter((f) => f.endsWith('.md'));
let html = '';
for (const f of pages) {
  const text = readFileSync(f, 'utf8');
  const title = JSON.parse(/^title: (".*")$/m.exec(text)[1]);
  if ([...title].length > 60) { console.log('FAIL check-seo: ' + f + ' title is ' + [...title].length + ' characters (max 60)'); process.exit(1); }
  if (/dataGaps:.*panel-draft/.test(text)) continue;
  html += text;
}
const n = existsSync(join(home, 'n')) ? Number(readFileSync(join(home, 'n'), 'utf8')) + 1 : 1;
writeFileSync(join(home, 'n'), String(n));
const ts = '20261113-' + String(100000 + n);
mkdirSync(join(home, 'releases', ts, 'site'), { recursive: true });
mkdirSync(join(home, 'releases', ts, 'config'), { recursive: true });
writeFileSync(join(home, 'releases', ts, 'site', 'index.html'), html);
writeFileSync(join(home, 'releases', ts, 'config', 'caddy-site.caddy'), 'same');
writeFileSync(join(home, 'releases', ts, 'RELEASE.json'), JSON.stringify({ release: ts }));
rmSync(join(home, '.tmp'), { force: true });
symlinkSync(join('releases', ts), join(home, '.tmp'));
renameSync(join(home, '.tmp'), join(home, 'current'));
console.log('OK build-site: current -> releases/' + ts + ' (was x)');
`;

const PAGE = (title: string, lead: string) => `---
# R001 /rehber/deneme/ test page.
path: /rehber/deneme/
template: T09
register: R001
title: "${title}"
description: "Bu bir deneme sayfasının açıklaması; yetmiş karakterden uzun olması gerekiyor, işte burada."
h1: "Deneme sayfası başlığı"
lead: "${lead}"
breadcrumb:
  - ["Ana sayfa", "/"]
  - ["Deneme", "/rehber/deneme/"]
priority: P1
phase: "2"
headTerm: "deneme"
updatedDate: 2026-11-01
---
İlk paragraf.
`;

let root: string;
let repo: string;
let web: string;
const git = (...args: string[]) => execFileSync('git', args, { cwd: repo, encoding: 'utf8', env: { ...process.env, GIT_AUTHOR_NAME: 't', GIT_AUTHOR_EMAIL: 't@x', GIT_COMMITTER_NAME: 't', GIT_COMMITTER_EMAIL: 't@x' } }).trim();
const page = () => readFileSync(join(repo, 'src/content/pages/rehber/deneme.md'), 'utf8');

function setup() {
  const db = openDb(':memory:');
  const runner = createRunner({ db, repo, webHome: web, dataDir: root, buildCommand: [process.execPath, join(root, 'fake-build.mjs'), web], minFreeMb: 0, timeoutMs: 60_000 });
  return { db, runner };
}

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'cg-builder-'));
  repo = join(root, 'repo');
  web = join(root, 'web');
  mkdirSync(join(repo, 'src/content/pages/rehber'), { recursive: true });
  mkdirSync(join(repo, 'src/data/seo'), { recursive: true });
  mkdirSync(web, { recursive: true });
  writeFileSync(join(root, 'fake-build.mjs'), FAKE_BUILD);
  writeFileSync(join(repo, 'src/content/pages/rehber/deneme.md'), PAGE('Deneme | Campus Global', 'Eski giriş metni.'));
  writeFileSync(join(repo, 'src/data/register.json'), '[\n  {"id": "R001", "pri": "P1", "wave": "W1", "country": "Almanya", "path": "/rehber/deneme/", "status": "new", "type": "guide", "headTerm": "deneme"}\n]\n');
  writeFileSync(join(repo, 'src/data/seo/keyword-targets.json'), '{\n  "version": 1,\n  "pages": {}\n}\n');
  writeFileSync(join(repo, 'src/data/redirects.json'), '[\n  {"from":"/eski/","to":"/rehber/deneme/","kind":"x","status":301,"condition":null,"fallback":"/"}\n]\n');
  git('init', '-q', '-b', 'main');
  git('add', '-A');
  git('commit', '-q', '-m', 'initial');
});
afterEach(() => rmSync(root, { recursive: true, force: true }));

const author = { name: 'Ayşe Editör', email: 'ayse@campusglobal.test' };

describe('builder runner', () => {
  it('publish-edit: commits with the panel user as author, builds and releases', async () => {
    const { db, runner } = setup();
    const base = blobHash(page());
    const content = page().replace('Eski giriş metni.', 'Yeni giriş metni.');
    const id = enqueueJob(db, { type: 'publish-edit', target: '/rehber/deneme/', author, payload: { files: [{ file: 'src/content/pages/rehber/deneme.md', baseBlob: base, content }] } });
    expect(await runner.runOne()).toBe(id);
    const job = jobView(getJob(db, id));
    expect(job.status).toBe('done');
    expect(job.result.release).toMatch(/^20261113-\d{6}$/);
    expect(git('log', '-1', '--format=%an <%ae>')).toBe('Ayşe Editör <ayse@campusglobal.test>');
    expect(job.result.commit).toBe(git('rev-parse', 'HEAD'));
    expect(readlinkSync(join(web, 'current'))).toBe(`releases/${job.result.release}`);
    expect(readFileSync(join(web, 'current/site/index.html'), 'utf8')).toContain('Yeni giriş metni.');
    expect(job.log).toContain('OK build-site');
    expect(listReleases(web)[0]).toMatchObject({ release: job.result.release, live: true });
    expect(await runner.runOne()).toBeNull();
  });

  it('a red gate reverts the commit and keeps the old release live', async () => {
    const { db, runner } = setup();
    enqueueJob(db, { type: 'rebuild', author });
    await runner.runOne();
    const live = readlinkSync(join(web, 'current'));
    const headBefore = git('rev-parse', 'HEAD');
    const original = page();
    const bad = original.replace('Deneme | Campus Global', `${'Çok uzun başlık '.repeat(5)}| Campus Global`);
    const id = enqueueJob(db, { type: 'publish-edit', target: '/rehber/deneme/', author, payload: { files: [{ file: 'src/content/pages/rehber/deneme.md', baseBlob: blobHash(original), content: bad }] } });
    await runner.runOne();
    const job = jobView(getJob(db, id));
    expect(job.status).toBe('failed');
    expect(job.error).toContain('live release is unchanged');
    expect(job.gateLines.join('\n')).toContain('FAIL check-seo');
    expect(job.result.revertedBy).toBe(git('rev-parse', 'HEAD'));
    expect(git('log', '-3', '--format=%s').split('\n')[0]).toMatch(/^Revert panel change/);
    expect(git('rev-list', '--count', `${headBefore}..HEAD`)).toBe('2');
    expect(page()).toBe(original);
    expect(readlinkSync(join(web, 'current'))).toBe(live);
    expect(git('status', '--porcelain')).toBe('');
  });

  it('refuses a conflicting edit (the file changed since it was opened)', async () => {
    const { db, runner } = setup();
    const opened = blobHash(page());
    writeFileSync(join(repo, 'src/content/pages/rehber/deneme.md'), page().replace('İlk paragraf.', 'Başkası değiştirdi.'));
    git('commit', '-qam', 'someone else');
    const headBefore = git('rev-parse', 'HEAD');
    const id = enqueueJob(db, { type: 'publish-edit', author, payload: { files: [{ file: 'src/content/pages/rehber/deneme.md', baseBlob: opened, content: 'x' }] } });
    await runner.runOne();
    const job = jobView(getJob(db, id));
    expect(job.status).toBe('failed');
    expect(job.result.code).toBe('conflict');
    expect(job.error).toContain('changed since it was opened');
    expect(git('rev-parse', 'HEAD')).toBe(headBefore);
    expect(page()).toContain('Başkası değiştirdi.');
  });

  it('refuses files outside the content folders', async () => {
    const { db, runner } = setup();
    const a = enqueueJob(db, { type: 'publish-edit', payload: { files: [{ file: 'server/app.mjs', baseBlob: null, content: 'x' }] } });
    await runner.runOne();
    expect(getJob(db, a).error).toContain('may not write');
  });

  it('records hand-copied server files in a sync commit, then publishes the edit on top', async () => {
    const { db, runner } = setup();
    const headBefore = git('rev-parse', 'HEAD');
    writeFileSync(join(repo, 'src/data/register.json'), '[]\n');
    writeFileSync(join(repo, 'src/new-by-hand.txt'), 'copied by a release\n');
    const b = enqueueJob(db, { type: 'publish-edit', payload: { files: [{ file: 'src/content/pages/rehber/deneme.md', baseBlob: blobHash(page()), content: page() + 'x\n' }] } });
    await runner.runOne();
    const job = jobView(getJob(db, b));
    expect(job.status).toBe('done');
    const log = git('log', '--format=%s', `${headBefore}..HEAD`).split('\n');
    expect(log).toHaveLength(2);
    expect(log[1]).toMatch(/^Sync 2 uncommitted server file\(s\)/);
    expect(git('show', '--name-only', '--format=', 'HEAD~1').split('\n').sort()).toEqual(['src/data/register.json', 'src/new-by-hand.txt']);
    expect(git('show', '--name-only', '--format=', 'HEAD')).toBe('src/content/pages/rehber/deneme.md');
    expect(git('status', '--porcelain')).toBe('');
  });

  it('rollback switches current to an earlier release without touching the repo', async () => {
    const { db, runner } = setup();
    enqueueJob(db, { type: 'rebuild' });
    enqueueJob(db, { type: 'rebuild' });
    await runner.runOne();
    await runner.runOne();
    const [newest, older] = listReleases(web);
    expect(newest.live).toBe(true);
    const head = git('rev-parse', 'HEAD');
    const id = enqueueJob(db, { type: 'rollback', payload: { release: older.release } });
    await runner.runOne();
    expect(jobView(getJob(db, id)).result).toMatchObject({ release: older.release, previous: newest.release });
    expect(readlinkSync(join(web, 'current'))).toBe(`releases/${older.release}`);
    expect(git('rev-parse', 'HEAD')).toBe(head);
    const bad = enqueueJob(db, { type: 'rollback', payload: { release: '20990101-000000' } });
    await runner.runOne();
    expect(getJob(db, bad).status).toBe('failed');
  });

  it('a job left running by a stopped builder becomes failed: interrupted, and its unreleased commit is reverted', async () => {
    const { db, runner } = setup();
    writeFileSync(join(repo, 'src/content/pages/rehber/deneme.md'), page().replace('Eski', 'Yarım'));
    git('commit', '-qam', 'Panel: edit (builder died during the build)');
    const sha = git('rev-parse', 'HEAD');
    const id = enqueueJob(db, { type: 'publish-edit', payload: {} });
    db.prepare("UPDATE jobs SET status = 'running', result_json = ? WHERE id = ?").run(JSON.stringify({ commit: sha }), id);
    expect(runner.recover()).toBe(1);
    const job = jobView(getJob(db, id));
    expect(job.status).toBe('failed');
    expect(job.error).toMatch(/^interrupted; commit [0-9a-f]{10} reverted/);
    expect(page()).toContain('Eski giriş metni.');
  });

  it('create-page clones a template as a draft with register and keyword-target rows', async () => {
    const { db, runner } = setup();
    const id = enqueueJob(db, {
      type: 'create-page',
      target: '/rehber/yeni-konu/',
      author,
      payload: { templateFile: 'src/content/pages/rehber/deneme.md', path: '/rehber/yeni-konu/', title: 'Yeni konu | Campus Global', description: 'd'.repeat(80), h1: 'Yeni konu başlığı burada', headTerm: 'yeni konu' },
    });
    await runner.runOne();
    const job = jobView(getJob(db, id));
    expect(job.status).toBe('done');
    expect(job.result).toMatchObject({ file: 'src/content/pages/rehber/yeni-konu.md', registerId: 'R002' });
    const text = readFileSync(join(repo, 'src/content/pages/rehber/yeni-konu.md'), 'utf8');
    expect(text).toContain('path: /rehber/yeni-konu/');
    expect(text).toContain('dataGaps: ["panel-draft"]');
    expect(text).toContain('headTerm: "yeni konu"');
    expect(JSON.parse(readFileSync(join(repo, 'src/data/register.json'), 'utf8')).at(-1)).toMatchObject({ id: 'R002', path: '/rehber/yeni-konu/', country: 'Almanya' });
    expect(JSON.parse(readFileSync(join(repo, 'src/data/seo/keyword-targets.json'), 'utf8')).pages['/rehber/yeni-konu/']).toEqual({ primary: 'yeni konu', volume: 0, secondary: [], year: false });
    // the draft is not on the built site
    expect(readFileSync(join(web, 'current/site/index.html'), 'utf8')).not.toContain('/rehber/yeni-konu/');
    for (const path of ['/rehber/deneme/', '/eski/']) {
      const again = enqueueJob(db, { type: 'create-page', payload: { templateFile: 'src/content/pages/rehber/deneme.md', path, title: 'x', description: 'y', h1: 'z', headTerm: 'q' } });
      await runner.runOne();
      expect(getJob(db, again).status).toBe('failed');
    }
  });

  it('revert-page also restores the page FAQ files and deletes an FAQ added after that version', async () => {
    const { db, runner } = setup();
    mkdirSync(join(repo, 'src/content/faqs/rehber'), { recursive: true });
    const faqFile = 'src/content/faqs/rehber/deneme-1.json';
    writeFileSync(join(repo, faqFile), '{\n  "q": "Eski soru?",\n  "a": "Eski cevap."\n}\n');
    writeFileSync(join(repo, 'src/content/pages/rehber/deneme.md'), page().replace('updatedDate: 2026-11-01\n', 'updatedDate: 2026-11-01\nsections:\n  faqs:\n    - rehber/deneme-1\n'));
    git('add', '-A');
    git('commit', '-qm', 'faq');
    const first = git('rev-parse', 'HEAD');
    const edited = page().replace('    - rehber/deneme-1\n', '    - rehber/deneme-1\n    - rehber/yeni-soru\n');
    const id1 = enqueueJob(db, {
      type: 'publish-edit',
      author,
      payload: {
        files: [
          { file: 'src/content/pages/rehber/deneme.md', baseBlob: blobHash(page()), content: edited },
          { file: faqFile, baseBlob: blobHash(readFileSync(join(repo, faqFile), 'utf8')), content: '{\n  "q": "Yeni soru metni?",\n  "a": "Eski cevap."\n}\n' },
          { file: 'src/content/faqs/rehber/yeni-soru.json', baseBlob: null, content: '{\n  "q": "Eklenen?",\n  "a": "Evet."\n}\n' },
        ],
      },
    });
    await runner.runOne();
    expect(getJob(db, id1).status).toBe('done');
    const id2 = enqueueJob(db, { type: 'revert-page', author, target: '/rehber/deneme/', payload: { file: 'src/content/pages/rehber/deneme.md', commit: first, baseBlob: blobHash(page()) } });
    await runner.runOne();
    expect(jobView(getJob(db, id2))).toMatchObject({ status: 'done' });
    expect(readFileSync(join(repo, faqFile), 'utf8')).toContain('Eski soru?');
    expect(existsSync(join(repo, 'src/content/faqs/rehber/yeni-soru.json'))).toBe(false);
    expect(git('log', '-1', '--format=%s')).toMatch(/with 2 FAQ files/);
    expect(git('status', '--porcelain')).toBe('');
  });

  it('publish-edit can delete an FAQ file, and only an FAQ file', async () => {
    const { db, runner } = setup();
    mkdirSync(join(repo, 'src/content/faqs/rehber'), { recursive: true });
    writeFileSync(join(repo, 'src/content/faqs/rehber/silinecek.json'), '{}\n');
    git('add', '-A');
    git('commit', '-qm', 'faq');
    const ok = enqueueJob(db, { type: 'publish-edit', author, payload: { files: [{ file: 'src/content/faqs/rehber/silinecek.json', baseBlob: blobHash('{}\n'), delete: true }] } });
    await runner.runOne();
    expect(getJob(db, ok).status).toBe('done');
    expect(existsSync(join(repo, 'src/content/faqs/rehber/silinecek.json'))).toBe(false);
    expect(git('show', '--name-status', '--format=', 'HEAD')).toBe('D\tsrc/content/faqs/rehber/silinecek.json');
    const bad = enqueueJob(db, { type: 'publish-edit', author, payload: { files: [{ file: 'src/content/pages/rehber/deneme.md', baseBlob: blobHash(page()), delete: true }] } });
    await runner.runOne();
    expect(jobView(getJob(db, bad))).toMatchObject({ status: 'failed' });
    expect(existsSync(join(repo, 'src/content/pages/rehber/deneme.md'))).toBe(true);
  });

  it('Ayarlar pause: queued jobs wait while builder_paused is set', async () => {
    const { db, runner } = setup();
    setMeta(db, 'builder_paused', '1');
    const id = enqueueJob(db, { type: 'rebuild', author });
    expect(await runner.runOne()).toBeNull();
    expect(getJob(db, id).status).toBe('queued');
    setMeta(db, 'builder_paused', '0');
    expect(await runner.runOne()).toBe(id);
  });

  it('revert-page puts a page back to an earlier commit', async () => {
    const { db, runner } = setup();
    const first = git('rev-parse', 'HEAD');
    const id1 = enqueueJob(db, { type: 'publish-edit', author, payload: { files: [{ file: 'src/content/pages/rehber/deneme.md', baseBlob: blobHash(page()), content: page().replace('Eski', 'İkinci') }] } });
    await runner.runOne();
    expect(getJob(db, id1).status).toBe('done');
    const id2 = enqueueJob(db, { type: 'revert-page', author, payload: { file: 'src/content/pages/rehber/deneme.md', commit: first, baseBlob: blobHash(page()) } });
    await runner.runOne();
    expect(getJob(db, id2).status).toBe('done');
    expect(page()).toContain('Eski giriş metni.');
    expect(existsSync(join(web, 'current/site/index.html'))).toBe(true);
  });
});

describe('build-site memory settings', () => {
  it('defaults the native modules to an immediate mimalloc purge and 2 worker threads, and keeps a value already set', async () => {
    const { lowMemoryEnv } = await import('../server/ops/build-site.mjs');
    expect(lowMemoryEnv({})).toEqual({ MIMALLOC_PURGE_DELAY: '0', ROLLDOWN_WORKER_THREADS: '2', TOKIO_WORKER_THREADS: '2', RAYON_NUM_THREADS: '2' });
    expect(lowMemoryEnv({ RAYON_NUM_THREADS: '4', MIMALLOC_PURGE_DELAY: '10' })).toMatchObject({ RAYON_NUM_THREADS: '4', MIMALLOC_PURGE_DELAY: '10', TOKIO_WORKER_THREADS: '2' });
  });
});

// Builder jobs of the content engine (panel "Yapay zekâ ile yazı"): engine-step (one CLI step per job, chained until
// verify), engine-approve (engine publish, the review flag comes off in a commit by the person, build, release) and
// engine-reject. The engine CLI is a fake (fake-engine.mjs below): no model, no network, no money. It records the
// environment each step saw, so the tests can prove that only model steps get the key and that no log shows it.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readlinkSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { getMeta, openDb } from '../server/db.mjs';
import { enqueueJob, getJob, jobView } from '../server/builder/queue.mjs';
import { createRunner } from '../server/builder/runner.mjs';
import { runState, runFiles } from '../server/builder/engine-state.mjs';
import { openLedger } from '../scripts/engine/ledger.mjs';

const KEY = 'TESTKEY-not-real-1234567890';
const RUN = '2026-11-13-yeni-konu';
const PAGE_FILE = 'src/content/pages/rehber/yeni-konu.md';

const FAKE_ENGINE = `
import { execFileSync } from 'node:child_process';
import { appendFileSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const args = process.argv.slice(2);
const root = args[args.indexOf('--root') + 1];
const cmd = args[0];
const runId = args.includes('--run') ? args[args.indexOf('--run') + 1] : '${RUN}';
const dir = join(root, '.engine', 'runs', runId);
mkdirSync(dir, { recursive: true });
appendFileSync(join(root, '..', 'engine-calls.jsonl'), JSON.stringify({ cmd, args, hasKey: Boolean(process.env.GEMINI_API_KEY), keyOk: process.env.GEMINI_API_KEY === '${KEY}', db: process.env.ENGINE_DB, author: process.env.GIT_AUTHOR_NAME }) + '\\n');
const status = (s) => writeFileSync(join(dir, 'status.json'), JSON.stringify({ ...s, at: new Date().toISOString() }));
const git = (...a) => execFileSync('git', a, { cwd: root, encoding: 'utf8' });
if (process.env.GEMINI_API_KEY) console.log('debug: calling with key ' + process.env.GEMINI_API_KEY);
if (cmd === 'pick') {
  writeFileSync(join(dir, 'brief.json'), JSON.stringify({ runId, primary: 'yeni konu', display: 'Yeni konu', type: 'fresh', path: '/rehber/yeni-konu/', date: '2026-11-13' }));
  console.log('pick: "yeni konu" -> /rehber/yeni-konu/');
  console.log('run: ' + runId);
} else if (['outline', 'research', 'write'].includes(cmd)) {
  status({ step: cmd, state: 'running' });
  writeFileSync(join(dir, (cmd === 'write' ? 'draft' : cmd) + '.json'), JSON.stringify({ runId, costUsd: 0.01, durationMs: 1000, body: 'Metin.' }));
  status({ step: cmd, state: 'done' });
} else if (cmd === 'verify') {
  status({ step: 'verify', state: 'running' });
  if (existsSync(join(root, '..', 'verify-fails'))) {
    writeFileSync(join(dir, 'verify.json'), JSON.stringify({ ok: false, stopped: 'contradicted' }));
    status({ step: 'verify', state: 'stopped', message: '1 claim(s) contradicted by their source' });
    console.error('verify: stopped: 1 claim(s) contradicted by their source');
    process.exit(1);
  }
  writeFileSync(join(dir, 'verify.json'), JSON.stringify({ ok: true, claims: 3, supported: 3, costUsd: 0.02 }));
  status({ step: 'verify', state: 'done' });
} else if (cmd === 'publish') {
  status({ step: 'publish', state: 'running' });
  mkdirSync(join(root, 'src/content/pages/rehber'), { recursive: true });
  writeFileSync(join(root, '${PAGE_FILE}'), '---\\n# R002 /rehber/yeni-konu/ (T09 guide, content engine run ' + runId + ').\\npath: /rehber/yeni-konu/\\ntitle: "Yeni konu | Campus Global"\\nh1: "Yeni konu"\\ndataGaps: ["engine-review"]\\n---\\nMetin.\\n');
  git('add', '--', '${PAGE_FILE}');
  git('commit', '-q', '-m', 'engine: add /rehber/yeni-konu/');
  writeFileSync(join(dir, 'publish.json'), JSON.stringify({ ok: true, path: '/rehber/yeni-konu/' }));
  status({ step: 'publish', state: 'done' });
  console.log('publish: /rehber/yeni-konu/ committed');
} else if (cmd === 'unpublish') {
  git('rm', '-q', '--', '${PAGE_FILE}');
  git('commit', '-q', '-m', 'engine: remove /rehber/yeni-konu/');
  console.log('unpublish: removed');
} else {
  console.error('unknown command ' + cmd);
  process.exit(2);
}
`;

// The fake site build: production rules for drafts (a page with dataGaps is not built) and a record of the key.
const FAKE_BUILD = `
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, statSync, symlinkSync, writeFileSync, appendFileSync } from 'node:fs';
import { join } from 'node:path';
const home = process.argv[2];
appendFileSync(join(home, '..', 'build-env.txt'), (process.env.GEMINI_API_KEY ? 'KEY' : 'nokey') + '\\n');
const walk = (d) => readdirSync(d).flatMap((n) => (statSync(join(d, n)).isDirectory() ? walk(join(d, n)) : [join(d, n)]));
let html = '';
for (const f of walk('src/content/pages').filter((f) => f.endsWith('.md'))) {
  const text = readFileSync(f, 'utf8');
  if (/^dataGaps:/m.test(text)) continue;
  html += text;
}
const n = existsSync(join(home, 'n')) ? Number(readFileSync(join(home, 'n'), 'utf8')) + 1 : 1;
writeFileSync(join(home, 'n'), String(n));
const ts = '20261113-' + String(100000 + n);
mkdirSync(join(home, 'releases', ts, 'site'), { recursive: true });
writeFileSync(join(home, 'releases', ts, 'site', 'index.html'), html);
writeFileSync(join(home, 'releases', ts, 'RELEASE.json'), JSON.stringify({ release: ts }));
rmSync(join(home, '.tmp'), { force: true });
symlinkSync(join('releases', ts), join(home, '.tmp'));
renameSync(join(home, '.tmp'), join(home, 'current'));
console.log('OK build-site: current -> releases/' + ts + ' (was x)');
`;

let root: string;
let repo: string;
let web: string;
let ledgerFile: string;
const git = (...args: string[]) => execFileSync('git', args, { cwd: repo, encoding: 'utf8', env: { ...process.env, GIT_AUTHOR_NAME: 't', GIT_AUTHOR_EMAIL: 't@x', GIT_COMMITTER_NAME: 't', GIT_COMMITTER_EMAIL: 't@x' } }).trim();
const calls = () => (existsSync(join(root, 'engine-calls.jsonl')) ? readFileSync(join(root, 'engine-calls.jsonl'), 'utf8').trim().split('\n').map((l) => JSON.parse(l)) : []);
const author = { name: 'Ayşe Editör', email: 'ayse@campusglobal.test' };

function setup({ key = KEY, enabled = true }: { key?: string; enabled?: boolean } = {}) {
  const db = openDb(':memory:');
  const l = openLedger(ledgerFile);
  l.setSetting('enabled', enabled, 'test');
  l.close();
  const runner = createRunner({ db, repo, webHome: web, dataDir: root, buildCommand: [process.execPath, join(root, 'fake-build.mjs'), web], engineCommand: [process.execPath, join(root, 'fake-engine.mjs')], engineKey: key, engineDb: ledgerFile, engineTopics: false, minFreeMb: 0, timeoutMs: 60_000 });
  return { db, runner };
}
async function drain(runner: any) {
  const ids: number[] = [];
  for (let id = await runner.runOne(); id !== null; id = await runner.runOne()) ids.push(id);
  return ids;
}
const job = (db: any, id: number) => jobView(getJob(db, id)) as any;

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'cg-builder-engine-'));
  repo = join(root, 'repo');
  web = join(root, 'web');
  ledgerFile = join(root, 'data', 'engine.db');
  mkdirSync(join(repo, 'src/content/pages/rehber'), { recursive: true });
  mkdirSync(web, { recursive: true });
  writeFileSync(join(root, 'fake-engine.mjs'), FAKE_ENGINE);
  writeFileSync(join(root, 'fake-build.mjs'), FAKE_BUILD);
  writeFileSync(join(repo, '.gitignore'), '.engine/\n');
  writeFileSync(join(repo, 'src/content/pages/rehber/deneme.md'), '---\npath: /rehber/deneme/\ntitle: "Deneme | Campus Global"\n---\nİlk paragraf.\n');
  git('init', '-q', '-b', 'main');
  git('config', 'user.name', 't');
  git('config', 'user.email', 't@x');
  git('add', '-A');
  git('commit', '-q', '-m', 'initial');
});
afterEach(() => rmSync(root, { recursive: true, force: true }));

async function verifiedRun(db: any, runner: any) {
  enqueueJob(db, { type: 'engine-step', target: 'engine:yeni', payload: { step: 'pick', topic: 'yeni-konu', chain: true }, author });
  return drain(runner);
}

describe('builder: content engine jobs', () => {
  it('a started run goes pick to verify, one job per step; only model steps get the key and no log shows it', async () => {
    const { db, runner } = setup();
    const ids = await verifiedRun(db, runner);
    expect(ids).toHaveLength(5);
    const jobs = ids.map((id) => job(db, id));
    expect(jobs.map((j) => j.status)).toEqual(['done', 'done', 'done', 'done', 'done']);
    expect(jobs.map((j) => j.result.step)).toEqual(['pick', 'outline', 'research', 'write', 'verify']);
    expect(jobs.every((j) => j.target === `engine:${RUN}`)).toBe(true);
    expect(jobs.every((j) => j.author?.name === 'Ayşe Editör')).toBe(true);
    const seen = calls();
    expect(seen.map((c) => c.cmd)).toEqual(['pick', 'outline', 'research', 'write', 'verify']);
    expect(seen[0].hasKey).toBe(false);
    expect(seen.slice(1).every((c) => c.keyOk)).toBe(true);
    expect(seen.every((c) => c.db === ledgerFile)).toBe(true);
    expect(seen[0].args).toEqual(['pick', '--topic', 'yeni-konu', '--root', repo]);
    for (const j of jobs) expect(j.log).not.toContain(KEY);
    expect(jobs[1].log).toContain('[redacted]');
    const st = runState(runFiles(repo, RUN));
    expect(st.stage).toBe('waiting');
    expect(st.next).toEqual({ kind: 'approve' });
  });

  it('refuses to run when the engine is off or the builder has no key, without calling the engine', async () => {
    const off = setup({ enabled: false });
    const a = enqueueJob(off.db, { type: 'engine-step', payload: { step: 'pick', chain: true }, author });
    await drain(off.runner);
    expect(job(off.db, a).status).toBe('failed');
    expect(job(off.db, a).error).toMatch(/switched off/);
    expect(job(off.db, a).result.code).toBe('engine-blocked');
    const nokey = setup({ key: '' });
    const b = enqueueJob(nokey.db, { type: 'engine-step', payload: { step: 'pick', chain: true }, author });
    await drain(nokey.runner);
    expect(job(nokey.db, b).error).toMatch(/GEMINI_API_KEY is not set/);
    expect(calls()).toEqual([]);
  });

  it('the USD 16 limit stops a step; a person\'s reserve release lets it run with --release-reserve', async () => {
    const { db, runner } = setup();
    await verifiedRun(db, runner);
    const l = openLedger(ledgerFile);
    l.recordCall({ runId: 'other', step: 'write', model: 'gemini-3.8-flash', costUsd: 16.2, worstCaseUsd: 17 });
    l.close();
    const a = enqueueJob(db, { type: 'engine-step', target: `engine:${RUN}`, payload: { step: 'verify', runId: RUN }, author });
    await drain(runner);
    expect(job(db, a).error).toMatch(/engine limit of USD 16/);
    const b = enqueueJob(db, { type: 'engine-step', target: `engine:${RUN}`, payload: { step: 'verify', runId: RUN, releaseReserve: true }, author });
    await drain(runner);
    expect(job(db, b).status).toBe('done');
    expect(calls().at(-1).args).toContain('--release-reserve');
  });

  it('a failed step stops the chain and names the reason', async () => {
    const { db, runner } = setup();
    writeFileSync(join(root, 'verify-fails'), '1');
    const ids = await verifiedRun(db, runner);
    expect(ids).toHaveLength(5);
    const last = job(db, ids.at(-1)!);
    expect(last.status).toBe('failed');
    expect(last.error).toMatch(/engine verify stopped \(exit 1\): verify: stopped: 1 claim/);
    const st = runState(runFiles(repo, RUN));
    expect(st.stage).toBe('stopped');
    expect(st.next).toEqual({ kind: 'retry', step: 'verify' });
  });

  it('approve: engine publish, the review flag comes off in a commit by the person, then build and release', async () => {
    const { db, runner } = setup();
    await verifiedRun(db, runner);
    const l = openLedger(ledgerFile);
    l.addFlags(RUN, '/rehber/yeni-konu/', [{ sentence: 'S.', votes: [] }]);
    l.close();
    process.env.GEMINI_API_KEY = KEY;
    let id: number;
    try {
      id = enqueueJob(db, { type: 'engine-approve', target: `engine:${RUN}`, payload: { runId: RUN }, author });
      await drain(runner);
    } finally {
      delete process.env.GEMINI_API_KEY;
    }
    const j = job(db, id!);
    expect(j.status).toBe('done');
    expect(git('log', '-3', '--format=%s|%an')).toBe(['Panel: approve engine page /rehber/yeni-konu/|Ayşe Editör', 'engine: add /rehber/yeni-konu/|Ayşe Editör', 'initial|t'].join('\n'));
    expect(calls().at(-1)).toMatchObject({ cmd: 'publish', hasKey: false, author: 'Ayşe Editör' });
    const page = readFileSync(join(repo, PAGE_FILE), 'utf8');
    expect(page).not.toMatch(/dataGaps/);
    expect(readlinkSync(join(web, 'current'))).toBe(`releases/${j.result.release}`);
    expect(readFileSync(join(web, 'current', 'site', 'index.html'), 'utf8')).toContain('/rehber/yeni-konu/');
    expect(readFileSync(join(root, 'build-env.txt'), 'utf8').trim()).toBe('nokey');
    expect(runState(runFiles(repo, RUN)).stage).toBe('approved');
    const l2 = openLedger(ledgerFile);
    expect(l2.openFlags().length).toBe(0);
    l2.close();
    expect(git('status', '--porcelain')).toBe('');
    // A second approval and further steps are refused.
    const again = enqueueJob(db, { type: 'engine-approve', payload: { runId: RUN }, author });
    const step = enqueueJob(db, { type: 'engine-step', payload: { step: 'verify', runId: RUN }, author });
    await drain(runner);
    expect(job(db, again).error).toMatch(/already approved/);
    expect(job(db, step).error).toMatch(/is approved/);
  });

  it('approve refuses a draft that did not pass verify', async () => {
    const { db, runner } = setup();
    writeFileSync(join(root, 'verify-fails'), '1');
    await verifiedRun(db, runner);
    const id = enqueueJob(db, { type: 'engine-approve', payload: { runId: RUN }, author });
    await drain(runner);
    expect(job(db, id).error).toMatch(/has not passed the verify step/);
    expect(git('log', '-1', '--format=%s')).toBe('initial');
  });

  it('reject before publish marks the run rejected with the reason and changes nothing in the repo', async () => {
    const { db, runner } = setup();
    await verifiedRun(db, runner);
    const head = git('rev-parse', 'HEAD');
    const id = enqueueJob(db, { type: 'engine-reject', payload: { runId: RUN, reason: 'konu zayıf' }, author });
    await drain(runner);
    expect(job(db, id).status).toBe('done');
    expect(job(db, id).result.removed).toBe(false);
    expect(git('rev-parse', 'HEAD')).toBe(head);
    const files = runFiles(repo, RUN);
    expect(files.status).toMatchObject({ state: 'rejected', message: 'konu zayıf', by: 'Ayşe Editör', previous: { step: 'verify', state: 'done' } });
    expect(runState(files).next).toBe(null);
  });

  it('reject of an approved page unpublishes it and builds again', async () => {
    const { db, runner } = setup();
    await verifiedRun(db, runner);
    enqueueJob(db, { type: 'engine-approve', payload: { runId: RUN }, author });
    await drain(runner);
    const id = enqueueJob(db, { type: 'engine-reject', payload: { runId: RUN, reason: 'yanlış bilgi' }, author });
    await drain(runner);
    const j = job(db, id);
    expect(j.status).toBe('done');
    expect(j.result.removed).toBe(true);
    expect(git('log', '-1', '--format=%s')).toBe('engine: remove /rehber/yeni-konu/');
    expect(calls().at(-1).args).toEqual(['unpublish', '--path', '/rehber/yeni-konu/', '--reason', 'yanlış bilgi', '--root', repo]);
    expect(readFileSync(join(web, 'current', 'site', 'index.html'), 'utf8')).not.toContain('/rehber/yeni-konu/');
    expect(runState(runFiles(repo, RUN)).stage).toBe('rejected');
  });

  it('announce tells the app only whether a key is set', () => {
    const a = setup();
    a.runner.announce();
    expect(getMeta(a.db, 'engine_key_configured')).toBe('1');
    const b = setup({ key: '' });
    b.runner.announce();
    expect(getMeta(b.db, 'engine_key_configured')).toBe('0');
  });
});

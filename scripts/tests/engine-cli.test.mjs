import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { COMMANDS, main, parseCli } from '../engine/cli.mjs';
import { runPipeline } from '../engine/pipeline.mjs';
import { runPaths } from '../engine/runs.mjs';
import { DEFAULT_SETTINGS } from '../engine/settings.mjs';
import { runSmoke } from '../engine/smoke.mjs';
import { StepStop, defaultSpawn } from '../engine/util.mjs';
import { BRIEF } from './engine-fixtures.mjs';
import { openLedger } from '../engine/ledger.mjs';

const REPO = fileURLToPath(new URL('../..', import.meta.url));
const capture = () => {
  const lines = [];
  return { lines, out: (l) => lines.push(String(l)), err: (l) => lines.push(String(l)), text: () => lines.join('\n') };
};

test('--help lists every step and the whole pipeline with an example', async () => {
  const c = capture();
  const code = await main(['--help'], { out: c.out, err: c.err, env: {} });
  assert.equal(code, 0);
  const all = ['pick', 'outline', 'research', 'write', 'verify', 'publish', 'run', 'unpublish', 'refresh', 'models', 'budget', 'settings', 'hosts', 'status'];
  for (const name of all) assert.match(c.text(), new RegExp(`^  ${name}\\b`, 'm'), name);
  assert.match(c.text(), /npm run engine -- run --type city-guide/);
  assert.match(c.text(), /--gate-root/);
  assert.match(c.text(), /--release-reserve/);
  assert.doesNotMatch(c.text(), /--mode/);
  assert.deepEqual(Object.keys(COMMANDS), all);
});

test('an unknown command and any --mode are usage errors (exit 2): auto mode is gone', async () => {
  const c = capture();
  assert.equal(await main(['frobnicate'], { out: c.out, err: c.err, env: {} }), 2);
  assert.match(c.text(), /unknown command "frobnicate"/);
  for (const mode of ['auto', 'approval']) {
    const d = capture();
    assert.equal(await main(['publish', '--mode', mode], { out: d.out, err: d.err, env: {} }), 2);
    assert.match(d.text(), /--mode was removed/);
  }
});

test('settings shows and changes the operational settings in the ledger, refusing bad values', async () => {
  const ledger = openLedger(':memory:');
  const c = capture();
  assert.equal(await main(['settings', '--root', REPO], { out: c.out, err: c.err, env: {}, ledger }), 0);
  // The engine ships switched off: a person turns it on.
  assert.match(c.text(), /enabled=false, monthlyNewPageCap=4, maxUsdPerRun=1/);
  assert.match(c.text(), /writer=gemini-3\.8-flash/);
  const d = capture();
  assert.equal(await main(['settings', '--set', 'monthlyNewPageCap=11', '--root', REPO], { out: d.out, err: d.err, env: {}, ledger }), 1);
  assert.match(d.text(), /0 to 10/);
  assert.equal(await main(['settings', '--set', 'enabled=true', '--root', REPO], { out: d.out, err: d.err, env: {}, ledger }), 0);
  assert.equal(ledger.getSettings().enabled, true);
  assert.equal(await main(['settings', '--set', 'enabled=false', '--root', REPO], { out: d.out, err: d.err, env: {}, ledger }), 0);
  assert.equal(ledger.getSettings().enabled, false);
  const e = capture();
  assert.equal(await main(['research', '--run', '2026-11-11-x', '--root', REPO], { out: e.out, err: e.err, env: {}, ledger, fetch: async () => { throw new Error('no network'); } }), 1);
  ledger.close();
});

test('budget prints month-to-date spend, the USD 16 engine limit and the USD 20 cap', async () => {
  const ledger = openLedger(':memory:');
  ledger.recordCall({ runId: 'r', step: 'write', model: 'gemini-3.8-flash', tokens: { prompt: 1, output: 1, thoughts: 1, toolUse: 0 }, costUsd: 0.12, worstCaseUsd: 0.3 });
  const c = capture();
  assert.equal(await main(['budget', '--root', REPO], { out: c.out, err: c.err, env: {}, ledger }), 0);
  assert.match(c.text(), /USD 0\.1200 spent; the engine stops itself at USD 16, the cap is USD 20/);
  assert.match(c.text(), /write\s+gemini-3\.8-flash\s+1 call/);
  ledger.close();
});

test('models: a pinned id missing from the live list stops with a clear message, is recorded, and blocks the next step', async () => {
  const ledger = openLedger(':memory:');
  const fetch = async () => ({ ok: true, json: async () => ({ models: [{ name: 'models/gemini-3.8-flash' }] }) });
  const c = capture();
  assert.equal(await main(['models', '--root', REPO], { out: c.out, err: c.err, env: { GEMINI_API_KEY: 'TESTKEY-not-real' }, fetch, ledger }), 1);
  assert.match(c.text(), /no longer in the model list: gemini-3\.5-flash-lite/);
  assert.match(c.text(), /never switches models by itself/);
  assert.deepEqual(ledger.lastModelCheck().missing, ['gemini-3.5-flash-lite']);
  const d = capture();
  assert.equal(await main(['write', '--run', '2026-11-11-x', '--root', REPO], { out: d.out, err: d.err, env: {}, ledger }), 1);
  assert.match(d.text(), /models: stopped: the last models check/);
  const ok = async () => ({ ok: true, json: async () => ({ models: [{ name: 'models/gemini-3.8-flash' }, { name: 'models/gemini-3.5-flash-lite' }] }) });
  const e = capture();
  assert.equal(await main(['models', '--root', REPO], { out: e.out, err: e.err, env: { GEMINI_API_KEY: 'TESTKEY-not-real' }, fetch: ok, ledger }), 0);
  assert.match(e.text(), /all 2 pinned id\(s\) are in the live list/);
  ledger.close();
});

test('parseCli reads the command and the flags', () => {
  const r = parseCli(['unpublish', '--path', '/rehber/b/', '--reason', 'thin', '--run', '2026-11-11-x', '--release-reserve']);
  assert.deepEqual([r.command, r.flags.path, r.flags.reason, r.flags.run, r.flags['release-reserve']], ['unpublish', '/rehber/b/', 'thin', '2026-11-11-x', true]);
});

test('hosts prints the cited hosts that the allow-list does not cover', async () => {
  const c = capture();
  assert.equal(await main(['hosts', '--root', REPO], { out: c.out, err: c.err, env: {} }), 0);
  assert.match(c.text(), /cited in pages but not on the list/);
  assert.match(c.text(), /www\.timeshighereducation\.com/);
});

test('a model step without GEMINI_API_KEY stops with a clear message and never starts a request', async () => {
  const c = capture();
  const code = await main(['research', '--run', '2026-11-11-x', '--root', mkdtempSync(join(tmpdir(), 'cg-cli-'))], { out: c.out, err: c.err, env: {}, fetch: async () => { throw new Error('network must not be used'); } });
  assert.equal(code, 1);
  assert.match(c.text(), /brief\.json is missing|GEMINI_API_KEY/);
});

// ---- pipeline ---------------------------------------------------------------------------------------------------------
function pipelineSetup(over = {}) {
  const root = mkdtempSync(join(tmpdir(), 'cg-pipe-'));
  const paths = runPaths(root, BRIEF.runId);
  mkdirSync(dirname(paths.log), { recursive: true });
  const calls = [];
  const step = (name, fn) => async (ctx) => {
    calls.push(name);
    return fn ? fn(ctx) : { name };
  };
  const steps = {
    pick: async ({ topic, type }) => {
      calls.push(`pick:${topic ?? ''}${type ? `:${type}` : ''}`);
      return { brief: BRIEF, paths };
    },
    outline: step('outline'),
    research: step('research', over.research),
    write: step('write'),
    verify: step('verify'),
    publish: step('publish'),
  };
  return { root, paths, calls, steps };
}
const pipe = (s, extra = {}) => runPipeline({ steps: s.steps, root: s.root, settings: structuredClone(DEFAULT_SETTINGS), today: '2026-11-11', spawn: defaultSpawn, ...extra });

test('run executes pick, outline, research, write, verify, publish in order and marks the run done', async () => {
  const s = pipelineSetup();
  const r = await pipe(s, { topic: 'pte', countPages: () => 0 });
  assert.deepEqual(s.calls, ['pick:pte', 'outline', 'research', 'write', 'verify', 'publish']);
  const t = pipelineSetup();
  await pipe(t, { type: 'city-guide', countPages: () => 0 });
  assert.equal(t.calls[0], 'pick::city-guide');
  assert.equal(r.publish.name, 'publish');
  assert.equal(JSON.parse(readFileSync(s.paths.status, 'utf8')).state, 'done');
});

test('a step that stops ends the run, later steps never start, and the status says where and why', async () => {
  const s = pipelineSetup({ research: () => { throw new StepStop('research', 'fewer than two usable official sources'); } });
  await assert.rejects(() => pipe(s, { countPages: () => 0 }), (e) => e instanceof StepStop && e.step === 'research');
  assert.deepEqual(s.calls, ['pick:', 'outline', 'research']);
  const st = JSON.parse(readFileSync(s.paths.status, 'utf8'));
  assert.deepEqual([st.step, st.state], ['research', 'stopped']);
  assert.match(st.message, /fewer than two/);
});

test('an unexpected error is recorded as stopped and rethrown unchanged', async () => {
  const s = pipelineSetup({ research: () => { throw new TypeError('boom'); } });
  await assert.rejects(() => pipe(s, { countPages: () => 0 }), TypeError);
  assert.equal(JSON.parse(readFileSync(s.paths.status, 'utf8')).state, 'stopped');
});

test('the monthly new-page cap stops a run before the topic is even picked; enabled false stops everything', async () => {
  const s = pipelineSetup();
  await assert.rejects(() => pipe(s, { countPages: () => 4 }), (e) => e instanceof StepStop && /monthly new-page cap reached: 4/.test(e.message));
  assert.deepEqual(s.calls, []);
  const t = pipelineSetup();
  await pipe(t, { countPages: () => 4, settings: { ...structuredClone(DEFAULT_SETTINGS), monthlyNewPageCap: 10 } });
  assert.equal(t.calls.length, 6, 'a higher cap from the ledger lets the run go on');
  const off = pipelineSetup();
  await assert.rejects(() => runPipeline({ steps: off.steps, root: off.root, settings: { ...structuredClone(DEFAULT_SETTINGS), enabled: false }, today: '2026-11-11', countPages: () => 0 }), /switched off/);
  assert.deepEqual(off.calls, []);
});

// ---- smoke -------------------------------------------------------------------------------------------------------------
test('smoke makes one small call and prints the model version it was served by', async () => {
  const calls = [];
  const client = { generate: async (o) => { calls.push(o); return { text: 'ok', modelVersion: 'gemini-3.8-flash', usage: { promptTokens: 9, outputTokens: 1, thoughtsTokens: 0, toolUseTokens: 0 }, costUsd: 0.00001, durationMs: 800 }; } };
  const c = capture();
  const code = await runSmoke({ client, alias: 'gemini-flash-latest', out: c.out });
  assert.equal(code, 0);
  assert.equal(calls.length, 1);
  assert.ok(calls[0].maxOutputTokens <= 2000);
  assert.match(c.text(), /gemini-flash-latest -> gemini-3\.8-flash/);
  assert.match(c.text(), /answer: ok/);
});

test('--writer swaps the writer for one invocation, refusing aliases, unpriced ids and the verifier model', async () => {
  const ledger = openLedger(':memory:');
  for (const [writer, why] of [['gemini-pro-latest', /alias/], ['gemini-9-pro', /no price/], ['gemini-3.5-flash-lite', /must not be the verifier/]]) {
    const c = capture();
    assert.equal(await main(['write', '--run', '2026-11-11-x', '--writer', writer, '--root', REPO], { out: c.out, err: c.err, env: {}, ledger }), 1);
    assert.match(c.text(), why);
  }
  const ok = capture();
  assert.equal(await main(['settings', '--writer', 'gemini-3.1-pro-preview', '--root', REPO], { out: ok.out, err: ok.err, env: {}, ledger }), 0);
  assert.match(ok.text(), /writer=gemini-3\.1-pro-preview/);
  ledger.close();
});

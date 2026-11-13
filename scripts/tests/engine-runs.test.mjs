import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { StepStop } from '../engine/util.mjs';
import { listRuns, readStep, runPaths, setStatus, stepFailure, writeStep } from '../engine/runs.mjs';

const root = () => mkdtempSync(join(tmpdir(), 'cg-runs-'));

test('runPaths names the files of the plan inside .engine/runs/<run id>/', () => {
  const p = runPaths('/repo', '2026-11-10-pte');
  assert.equal(p.dir, '/repo/.engine/runs/2026-11-10-pte');
  assert.equal(p.brief, '/repo/.engine/runs/2026-11-10-pte/brief.json');
  assert.equal(p.research, '/repo/.engine/runs/2026-11-10-pte/research.json');
  assert.equal(p.draft, '/repo/.engine/runs/2026-11-10-pte/draft.json');
  assert.equal(p.verify, '/repo/.engine/runs/2026-11-10-pte/verify.json');
  assert.equal(p.publish, '/repo/.engine/runs/2026-11-10-pte/publish.json');
  assert.equal(p.source(3), '/repo/.engine/runs/2026-11-10-pte/sources/3.txt');
  assert.equal(p.log, '/repo/.engine/log.jsonl');
});

test('a run id is a safe folder name', () => {
  for (const bad of ['', '../x', 'a/b', 'A B', '2026-11-10-pte\n']) assert.throws(() => runPaths('/repo', bad), /run id/, bad);
});

test('writeStep and readStep round-trip JSON, and a missing earlier step is a clear message', () => {
  const r = root();
  const p = runPaths(r, '2026-11-10-x');
  writeStep(p, 'brief', { a: 1 });
  assert.deepEqual(readStep(p, 'brief'), { a: 1 });
  assert.ok(existsSync(p.brief));
  assert.throws(() => readStep(p, 'research'), (e) => e instanceof StepStop && /research\.json/.test(e.message) && /run the research step first/.test(e.message));
});

test('setStatus records the last state of a run and listRuns reads it back', () => {
  const r = root();
  const p = runPaths(r, '2026-11-10-x');
  setStatus(p, { step: 'research', state: 'stopped', message: 'fewer than two official sources' });
  const runs = listRuns(r);
  assert.equal(runs.length, 1);
  assert.equal(runs[0].runId, '2026-11-10-x');
  assert.equal(runs[0].step, 'research');
  assert.equal(runs[0].state, 'stopped');
  assert.match(runs[0].message, /fewer than two/);
  assert.equal(JSON.parse(readFileSync(p.status, 'utf8')).state, 'stopped');
});

test('stepFailure turns a StepStop into a status record and leaves other errors alone', () => {
  const stop = new StepStop('verify', 'a claim is contradicted', { claims: [1] });
  assert.deepEqual(stepFailure(stop), { step: 'verify', state: 'stopped', message: 'a claim is contradicted', details: { claims: [1] } });
  assert.equal(stepFailure(new Error('boom')), null);
});

// Run folders of the content engine (seo-engine plan 3, decision 1): `.engine/runs/<date>-<slug>/` (git-ignored) holds
// brief.json, competitor.json plus competitor.txt, outline.json, research.json plus sources/<n>.txt, draft.json, verify.json, publish.json and status.json. A step can be
// re-run alone from the files of the step before. `.engine/log.jsonl` is the per-call model log.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { StepStop, readJson, writeJson } from './util.mjs';

export const ENGINE_DIR = '.engine';
const RUN_ID = /^[a-z0-9][a-z0-9-]*$/;
export const STEP_FILES = ['brief', 'competitor', 'outline', 'research', 'draft', 'verify', 'publish'];

export function runPaths(root, runId) {
  if (!RUN_ID.test(String(runId))) throw new Error(`run id "${runId}" is not a safe folder name (lower-case letters, digits and hyphens)`);
  const dir = join(root, ENGINE_DIR, 'runs', runId);
  return {
    runId,
    dir,
    brief: join(dir, 'brief.json'),
    competitor: join(dir, 'competitor.json'),
    competitorText: join(dir, 'competitor.txt'),
    outline: join(dir, 'outline.json'),
    research: join(dir, 'research.json'),
    draft: join(dir, 'draft.json'),
    verify: join(dir, 'verify.json'),
    publish: join(dir, 'publish.json'),
    status: join(dir, 'status.json'),
    sourcesDir: join(dir, 'sources'),
    source: (n) => join(dir, 'sources', `${n}.txt`),
    log: join(root, ENGINE_DIR, 'log.jsonl'),
    needsPerson: join(root, ENGINE_DIR, 'needs-person.json'),
  };
}

export const logPathOf = (root) => join(root, ENGINE_DIR, 'log.jsonl');

export function writeStep(paths, name, data) {
  writeJson(paths[name], data);
}

/** Reads the output of an earlier step; a missing file is a StepStop that names the step to run first. */
export function readStep(paths, name) {
  if (!existsSync(paths[name])) throw new StepStop(name, `${name}.json is missing in ${paths.dir}: run the ${name} step first`);
  return readJson(paths[name]);
}

/** The last state of a run: `{ step, state: 'running' | 'done' | 'stopped' | 'stuck', message?, ... }`. */
export function setStatus(paths, status) {
  writeJson(paths.status, { ...status, at: new Date().toISOString() });
}

/** `{ runId, step, state, message, at }` for every run folder that has a status file, newest id last. */
export function listRuns(root) {
  const base = join(root, ENGINE_DIR, 'runs');
  if (!existsSync(base)) return [];
  return readdirSync(base)
    .sort()
    .map((runId) => {
      const f = join(base, runId, 'status.json');
      return existsSync(f) ? { runId, ...JSON.parse(readFileSync(f, 'utf8')) } : null;
    })
    .filter(Boolean);
}

/** A status record for an expected stop (StepStop); null for any other error, which the caller rethrows. */
export function stepFailure(error) {
  if (!(error instanceof StepStop)) return null;
  return { step: error.step, state: 'stopped', message: error.message, details: error.details };
}

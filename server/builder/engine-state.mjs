// The content engine as the panel and the builder see it (screen "Yapay zekâ ile yazı"): where the ledger lives, what
// a run folder says (steps done, where it stopped, what a person may do next) and the guards that decide whether a
// step may start. Shared by the app (bundled, read-only) and the builder (unbundled, runs the steps), so both refuse
// for the same reasons. Light on purpose: no model client, no pick or publish code (those stay in the builder).
// Plain JavaScript.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ENGINE_LIMIT_USD, LEDGER_FILE, MONTHLY_CAP_USD } from '../../scripts/engine/ledger.mjs';
import { ENGINE_DIR, runPaths } from '../../scripts/engine/runs.mjs';

/** The steps the builder runs as engine CLI commands, in order (each one a job). */
export const MODEL_STEPS = ['pick', 'outline', 'research', 'write', 'verify'];
/** The whole flow as the panel explains it: the engine steps, the person's approval, the release. */
export const FLOW = [...MODEL_STEPS, 'review', 'publish'];
/** meta keys the builder writes for the app: whether its environment has a Gemini key (boolean only), the open topics. */
export const META_ENGINE_KEY = 'engine_key_configured';
export const META_ENGINE_TOPICS = 'engine_topics';
export const RUN_ID_RE = /^[a-z0-9][a-z0-9-]{0,120}$/;

/** The ledger file: ENGINE_DB (config.engine.dbFile), else <repo>/.engine/engine.db. */
export function ledgerFileOf({ dbFile = '', repo = '' }) {
  return dbFile || join(repo, LEDGER_FILE);
}

const readJson = (file) => {
  if (!existsSync(file)) return null;
  try {
    return JSON.parse(readFileSync(file, 'utf8'));
  } catch {
    return { unreadable: true };
  }
};

/** Run folders that hold a brief (newest id first). */
export function listRunIds(repo) {
  const base = join(repo, ENGINE_DIR, 'runs');
  if (!existsSync(base)) return [];
  return readdirSync(base)
    .filter((id) => RUN_ID_RE.test(id) && existsSync(join(base, id, 'brief.json')))
    .sort()
    .reverse();
}

/**
 * Every step file of a run, parsed (null when missing).
 * @returns {Record<string, any>}
 */
export function runFiles(repo, runId) {
  const paths = runPaths(repo, runId);
  const out = { paths };
  for (const name of ['brief', 'competitor', 'outline', 'research', 'draft', 'verify', 'publish', 'status']) out[name] = readJson(paths[name]);
  return out;
}

const fileOf = { pick: 'brief', outline: 'outline', research: 'research', write: 'draft', verify: 'verify', publish: 'publish' };

/**
 * Where a run stands: `{ status, steps: [{ id, state: 'done'|'now'|'fail'|'todo' }], stage, next, published, costUsd }`.
 * `stage`: running | stopped | waiting | approved | rejected | ready (a step finished, the next one has not started).
 * `next`: what a person may do now: { kind: 'continue'|'retry', step } | { kind: 'approve' } | null.
 */
export function runState(files) {
  const status = files.status && !files.status.unreadable ? files.status : files.brief ? { step: 'pick', state: 'done' } : null;
  const verifyOk = files.verify?.ok === true;
  const published = files.publish?.ok === true;
  const rejected = status?.state === 'rejected';
  const approved = status?.state === 'approved';
  const steps = FLOW.map((id) => {
    if (id === 'review') return { id, state: approved ? 'done' : rejected ? 'fail' : verifyOk && status?.state !== 'running' ? 'now' : 'todo' };
    if (id === 'publish') {
      if (approved) return { id, state: 'done' };
      if (status?.step === 'publish' && status.state === 'running') return { id, state: 'now' };
      if (status?.step === 'publish' && ['stopped', 'stuck'].includes(status.state)) return { id, state: 'fail' };
      return { id, state: 'todo' };
    }
    if (status?.step === id && !approved && !rejected) {
      if (status.state === 'running') return { id, state: 'now' };
      if (status.state === 'stopped' || status.state === 'stuck') return { id, state: 'fail' };
    }
    const file = files[fileOf[id]];
    if (id === 'verify' && file && !file.unreadable && file.ok !== true) return { id, state: 'fail' };
    if (file && !file.unreadable) return { id, state: 'done' };
    return { id, state: 'todo' };
  });
  let stage = 'ready';
  if (rejected) stage = 'rejected';
  else if (approved) stage = 'approved';
  else if (status?.state === 'running') stage = 'running';
  else if (status?.state === 'stopped' || status?.state === 'stuck') stage = 'stopped';
  else if (verifyOk) stage = 'waiting';
  let next = null;
  if (!rejected && !approved && status?.state !== 'running') {
    const failed = steps.find((s) => s.state === 'fail');
    if (failed && MODEL_STEPS.includes(failed.id)) next = { kind: 'retry', step: failed.id };
    else if (failed?.id === 'publish' || verifyOk) next = { kind: 'approve' };
    else {
      const todo = steps.find((s) => s.state === 'todo' && MODEL_STEPS.includes(s.id));
      if (todo) next = { kind: 'continue', step: todo.id };
    }
  }
  const costUsd = ['outline', 'research', 'draft', 'verify'].reduce((n, k) => n + (Number(files[k]?.costUsd) || 0), 0);
  return { status, steps, stage, next, published, costUsd };
}

/** One row of the runs list. */
export function runSummary(repo, runId) {
  const files = runFiles(repo, runId);
  const b = files.brief ?? {};
  return { runId, topic: b.display ?? b.primary ?? runId, primary: b.primary ?? null, type: b.type ?? null, path: b.path ?? null, date: b.date ?? null, ...runState(files) };
}

/**
 * Why a step may not start now: `[{ code, tr, en }]` (empty = it may). `ops`: the ledger's operational settings;
 * `budget`: ledger.report(); `keyConfigured`: true/false/null (null: the builder has not said yet); `forStart`: a new
 * run (the monthly new-page cap applies); `releaseReserve`: a person released the last USD 4 for this request.
 */
export function engineBlockers({ ops, budget, keyConfigured, modelCheck = null, ledgerError = null, settingsError = null, forStart = false, releaseReserve = false }) {
  const out = [];
  const add = (code, tr, en) => out.push({ code, tr, en });
  if (ledgerError) {
    add('ledger', `Bütçe defteri okunamadı (${ledgerError}).`, `the engine ledger cannot be opened: ${ledgerError}`);
    return out;
  }
  if (settingsError) add('settings', 'Motor ayar dosyası (src/data/engine/settings.json) geçersiz.', `src/data/engine/settings.json is not valid: ${settingsError}`);
  if (!ops?.enabled) add('disabled', 'Motor kapalı. Aşağıdaki ayarlardan açabilirsin.', 'the engine is switched off (operational setting enabled=false)');
  if (keyConfigured === null) add('no_key', 'Derleyiciden henüz bilgi gelmedi; Gemini anahtarı var mı bilinmiyor.', 'the builder has not reported whether it has GEMINI_API_KEY');
  else if (!keyConfigured) add('no_key', 'Derleyicide Gemini anahtarı yok (GEMINI_API_KEY, kurulum kılavuzu bölüm 7).', 'GEMINI_API_KEY is not set in the builder environment');
  if (modelCheck && !modelCheck.ok) add('models', `Sabit modellerden biri artık yok: ${(modelCheck.missing ?? []).join(', ')}.`, `a pinned model is gone: ${(modelCheck.missing ?? []).join(', ')}`);
  const spent = Number(budget?.spent ?? 0);
  if (spent >= MONTHLY_CAP_USD) add('cap', `Bu ayın ${MONTHLY_CAP_USD} USD tavanı doldu.`, `the monthly cap of USD ${MONTHLY_CAP_USD} is reached`);
  else if (spent >= ENGINE_LIMIT_USD && !releaseReserve) add('limit', `Bu ayın ${ENGINE_LIMIT_USD} USD sınırı doldu. Son ${MONTHLY_CAP_USD - ENGINE_LIMIT_USD} USD yedek; açmak ayrı bir karar.`, `the engine limit of USD ${ENGINE_LIMIT_USD} is reached; the reserve needs a person's release`);
  if (forStart && ops && Number(budget?.newPages ?? 0) >= Number(ops.monthlyNewPageCap ?? 0)) add('page_cap', `Bu ay ${budget.newPages} yeni sayfa yayınlandı, sınır ${ops.monthlyNewPageCap}.`, `monthly new-page cap reached (${budget.newPages} of ${ops.monthlyNewPageCap})`);
  return out;
}

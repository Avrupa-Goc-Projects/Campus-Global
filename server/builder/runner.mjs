// Runs the jobs of server/builder/queue.mjs one at a time. Every repo change is: conflict check (git blob hash of the
// file as the editor opened it), write, commit with the panel user as author, production build with every check
// (server/ops/build-site.mjs), and on a red build a revert commit so the repo matches the live release again. The old
// release stays live on any failure because build-site.mjs switches `current` only after every check passed.
// Content engine jobs (engine-step, engine-approve, engine-reject, engine-topics) run the engine CLI as a child
// process; only a step that calls Gemini gets GEMINI_API_KEY in its environment, and the key is cut out of every log
// line. Every other child (build, gate, git) runs without it.
// Plain JavaScript (runs unbundled inside the builder container, which has git and the repo's node_modules).
import { spawn, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statfsSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { getMeta, setMeta } from '../db.mjs';
import { currentRelease, switchCurrent } from '../ops/build-site.mjs';
import {
  addKeywordTarget,
  addRegisterRow,
  blobHash,
  clonePage,
  CONTENT_DIR,
  FAQ_DIR,
  newPageFile,
  nextRegisterId,
  PAGE_PATH_RE,
  REDIRECTS_FILE,
  REGISTER_FILE,
  sectionFaqRefs,
  splitDoc,
  TARGETS_FILE,
  topLevelBlocks,
} from './content.mjs';
import { listReleases, RELEASE_RE } from './releases.mjs';
import { claimNextJob, ENGINE_JOB_TYPES, engineTarget, enqueueJob, failInterrupted, finishJob, HEARTBEAT_KEY, setJobTarget, updateJobProgress } from './queue.mjs';
import { openLedger } from '../../scripts/engine/ledger.mjs';
import { runPaths, setStatus } from '../../scripts/engine/runs.mjs';
import { loadSettings } from '../../scripts/engine/settings.mjs';
import { approvedPageText, pagePathFor, refreshTopics } from './engine.mjs';
import { engineBlockers, ledgerFileOf, META_ENGINE_KEY, META_ENGINE_TOPICS, MODEL_STEPS, RUN_ID_RE, runFiles, runState } from './engine-state.mjs';

export { listReleases, RELEASE_RE };
const COMMITTER = { name: 'Campus Global panel', email: 'panel@campusglobal.local' };
// Paths whose untracked files would end up in a build.
const BUILD_INPUTS = ['src', 'public', 'scripts', 'server', 'worker', 'astro.config.mjs', 'package.json', 'package-lock.json'];

/** Lines of a gate run worth showing: FAIL/error lines, else the tail. */
export function gateLines(output) {
  const all = String(output).split('\n').map((l) => l.trimEnd()).filter(Boolean);
  const hits = all.filter((l) => /^(FAIL|FAILED)\b|^\s*(✖|×)|Error:|\berror\b.*\bTS\d+|\[ERROR\]|^ERR!|^\s*-\s.*(must|is not|missing|exceeds|too long|en fazla)/i.test(l));
  return (hits.length ? hits : all.slice(-25)).slice(0, 40);
}

/** Release folder name in build-site.mjs's last line ("OK build-site: current -> releases/<ts> ..."). */
export const releaseFromOutput = (out) => /OK build-site: current -> releases\/(\d{8}-\d{6})/.exec(String(out))?.[1] ?? null;

const fileHash = (file) => (existsSync(file) ? createHash('sha256').update(readFileSync(file)).digest('hex') : null);

class JobError extends Error {
  constructor(message, { gateLines: lines = null, code = 'failed' } = {}) {
    super(message);
    this.gateLines = lines;
    this.code = code;
  }
}

/** The environment of every child process: the builder's own, without the model key. */
function baseEnv() {
  const { GEMINI_API_KEY: _key, ...env } = process.env;
  return env;
}

/**
 * `opts`: { db, repo, webHome, dataDir, buildCommand?: string[], timeoutMs, minFreeMb, insightsFile, indexNow: { key, host, enabled },
 * publicUrl, log, now, engineKey?, engineDb?, engineCommand?: string[], engineTimeoutMs? }. `buildCommand` defaults to
 * `node server/ops/build-site.mjs --home <webHome>` (cwd: repo); `engineCommand` to `node scripts/engine/cli.mjs`;
 * `engineKey` to GEMINI_API_KEY of the builder's environment; `engineDb` to <repo>/.engine/engine.db.
 */
export function createRunner(opts) {
  const { db } = opts;
  const repo = resolve(opts.repo);
  const webHome = resolve(opts.webHome);
  const now = opts.now ?? (() => new Date());
  const log = opts.log ?? (() => undefined);
  const timeoutMs = opts.timeoutMs ?? 40 * 60_000;
  const buildCommand = opts.buildCommand ?? [process.execPath, 'server/ops/build-site.mjs', '--home', webHome];
  const engineKey = String(opts.engineKey ?? process.env.GEMINI_API_KEY ?? '');
  const engineDb = ledgerFileOf({ dbFile: opts.engineDb ?? '', repo });
  const engineCommand = opts.engineCommand ?? [process.execPath, 'scripts/engine/cli.mjs'];
  const engineTimeoutMs = opts.engineTimeoutMs ?? timeoutMs;
  const scrub = (text) => (engineKey ? String(text).split(engineKey).join('[redacted]') : String(text));

  const gitEnv = (author) => ({
    ...baseEnv(),
    GIT_AUTHOR_NAME: author?.name || COMMITTER.name,
    GIT_AUTHOR_EMAIL: author?.email || COMMITTER.email,
    GIT_COMMITTER_NAME: COMMITTER.name,
    GIT_COMMITTER_EMAIL: COMMITTER.email,
    GIT_TERMINAL_PROMPT: '0',
  });
  const git = (args, { author = null, allowFail = false } = {}) => {
    const r = spawnSync('git', ['-c', 'core.hooksPath=/dev/null', '-c', 'commit.gpgsign=false', ...args], { cwd: repo, encoding: 'utf8', env: gitEnv(author) });
    if (r.error) throw new JobError(`git is not available: ${r.error.message}`);
    if (r.status !== 0 && !allowFail) throw new JobError(`git ${args[0]} failed: ${(r.stderr || r.stdout).trim().slice(0, 400)}`);
    return { status: r.status, out: (r.stdout ?? '').trim(), err: (r.stderr ?? '').trim() };
  };
  const head = () => git(['rev-parse', 'HEAD']).out;

  function heartbeat() {
    try {
      setMeta(db, HEARTBEAT_KEY, now().toISOString());
    } catch {
      /* a busy database must not stop the loop */
    }
  }

  const dirtyLines = () => {
    const inputs = BUILD_INPUTS.filter((p) => existsSync(join(repo, p)));
    const tracked = git(['status', '--porcelain', '--untracked-files=no']).out;
    const untracked = git(['status', '--porcelain', '--', ...inputs]).out;
    return { inputs, lines: [...new Set([...tracked.split('\n'), ...untracked.split('\n')].filter(Boolean))] };
  };

  /**
   * The working tree must match HEAD so a panel commit (and its revert) only holds the panel's own change.
   * Files copied onto the server by hand or by a release that skipped the commit are already live (every
   * build reads the working tree), so they are recorded in one sync commit instead of blocking every edit.
   */
  function checkRepo(state = null) {
    if (!existsSync(join(repo, '.git'))) throw new JobError(`${repo} is not a git repository; the panel needs one to record edits`);
    const { inputs, lines } = dirtyLines();
    if (!lines.length) return;
    git(['add', '-u']);
    git(['add', '-A', '--', ...inputs]);
    git(['commit', '-q', '-m', `Sync ${lines.length} uncommitted server file(s) before a panel job`], { allowFail: true });
    const left = dirtyLines().lines;
    if (left.length) throw new JobError(`the repo has changes that are not committed and could not be recorded, commit or remove them first:\n${left.slice(0, 20).join('\n')}`, { code: 'dirty' });
    state?.lines.push(`recorded ${lines.length} uncommitted server file(s) in sync commit ${head().slice(0, 10)}`);
  }

  function checkDisk() {
    const min = (opts.minFreeMb ?? 1500) * 1e6;
    for (const dir of [webHome, repo]) {
      try {
        const s = statfsSync(dir);
        const free = s.bavail * s.bsize;
        if (free < min) throw new JobError(`only ${Math.round(free / 1e6)} MB free on ${dir}; a build needs ${Math.round(min / 1e6)} MB (BUILDER_MIN_FREE_MB)`, { code: 'disk' });
      } catch (err) {
        if (err instanceof JobError) throw err;
      }
    }
  }

  /** Runs a command with a timeout, streaming its output into the job log. */
  function runLogged(job, state, cmd, args, { cwd = repo, env = {}, timeout = timeoutMs } = {}) {
    return new Promise((resolveRun) => {
      state.lines.push(`$ ${[cmd, ...args].join(' ')}`);
      const child = spawn(cmd, args, { cwd, env: { ...baseEnv(), ...env }, detached: true, stdio: ['ignore', 'pipe', 'pipe'] });
      let output = '';
      let partial = '';
      const onData = (chunk) => {
        // The key is cut out per whole line (a chunk may end inside it) and from the output as a whole.
        const text = chunk.toString('utf8');
        output += text;
        if (output.length > 2_000_000) output = output.slice(-1_000_000);
        const parts = (partial + text).split('\n');
        partial = parts.pop();
        state.lines.push(...parts.map(scrub));
        if (state.lines.length > 400) state.lines.splice(0, state.lines.length - 400);
      };
      child.stdout.on('data', onData);
      child.stderr.on('data', onData);
      let timedOut = false;
      const kill = (sig) => {
        try {
          process.kill(-child.pid, sig);
        } catch {
          /* already gone */
        }
      };
      const timer = setTimeout(() => {
        timedOut = true;
        state.lines.push(`TIMEOUT after ${Math.round(timeout / 60_000)} min, stopping the process`);
        kill('SIGTERM');
        setTimeout(() => kill('SIGKILL'), 10_000).unref();
      }, timeout);
      const flush = setInterval(() => {
        updateJobProgress(db, job.id, { log: state.lines.join('\n') }, now());
        heartbeat();
      }, 2000);
      const done = (code, error = null) => {
        clearTimeout(timer);
        clearInterval(flush);
        if (partial) state.lines.push(scrub(partial));
        updateJobProgress(db, job.id, { log: state.lines.join('\n') }, now());
        resolveRun({ code, output: scrub(output), timedOut, error });
      };
      child.on('error', (err) => done(null, err));
      child.on('close', (code) => done(code));
    });
  }

  /** Writes each file, or removes it when `delete` is set. */
  function writeFiles(files) {
    for (const f of files) {
      const abs = join(repo, f.file);
      if (!abs.startsWith(`${repo}/`)) throw new JobError(`refusing a path outside the repo: ${f.file}`);
      if (f.delete) {
        rmSync(abs, { force: true });
        continue;
      }
      mkdirSync(dirname(abs), { recursive: true });
      writeFileSync(abs, f.content);
    }
  }

  /** Conflict check: every file must still be what the editor opened (null = must not exist yet). */
  function checkBase(files) {
    for (const f of files) {
      if (!('baseBlob' in f)) continue;
      const abs = join(repo, f.file);
      const current = existsSync(abs) ? blobHash(readFileSync(abs, 'utf8')) : null;
      if (current !== f.baseBlob) {
        throw new JobError(
          f.baseBlob === null ? `${f.file} already exists` : `${f.file} changed since it was opened (now ${String(current).slice(0, 10)}, opened ${String(f.baseBlob).slice(0, 10)}); open it again and redo the edit`,
          { code: 'conflict' },
        );
      }
    }
  }

  function commit(files, message, author) {
    const names = files.map((f) => f.file);
    git(['add', '-A', '--', ...names]);
    const staged = git(['diff', '--cached', '--name-only', '--', ...names]).out;
    if (!staged) return null;
    git(['commit', '-q', '-m', message, '--', ...names], { author });
    return head();
  }

  function revertCommit(sha, reason) {
    git(['revert', '--no-commit', sha]);
    git(['commit', '-q', '-m', `Revert panel change ${sha.slice(0, 10)}: ${reason}`]);
    return head();
  }

  /** Release follow-ups: reload hints, insights file, IndexNow. Failures here are logged, never fail the job. */
  async function afterRelease(job, state, { release, previous, paths = [] }) {
    const out = {};
    if (previous && release) {
      const cfg = (r) => fileHash(join(webHome, 'releases', r, 'config', 'caddy-site.caddy'));
      const app = (r) => fileHash(join(webHome, 'releases', r, 'app', 'app.mjs'));
      out.webServerReloadNeeded = cfg(previous) !== cfg(release);
      out.appRestartNeeded = app(previous) !== app(release);
    }
    const insights = join(repo, 'scripts/panel/insights.mjs');
    if (existsSync(insights) && opts.insightsFile) {
      const r = await runLogged(job, state, process.execPath, [insights, '--repo', repo, '--dist', join(webHome, 'current', 'site'), '--out', opts.insightsFile], { timeout: 10 * 60_000 });
      out.insights = r.code === 0 ? 'ok' : `failed (exit ${r.code ?? r.error?.message})`;
    }
    const ix = opts.indexNow;
    if (ix?.enabled && ix.key && paths.length) {
      const list = join(opts.dataDir ?? repo, `indexnow-job-${job.id}.txt`);
      writeFileSync(list, `${paths.map((p) => `${opts.publicUrl}${p}`).join('\n')}\n`);
      const r = await runLogged(job, state, process.execPath, ['scripts/indexnow.mjs', '--key', ix.key, '--dist', join(webHome, 'current', 'site'), '--only-changed', list, '--host', ix.host, '--send'], { timeout: 60_000 });
      rmSync(list, { force: true });
      out.indexNow = r.code === 0 ? `submitted ${paths.length}` : `failed (exit ${r.code ?? r.error?.message})`;
    }
    return out;
  }

  /** Builds and releases. Returns { release, previous } or throws JobError with the gate lines. */
  async function build(job, state) {
    checkDisk();
    const previous = currentRelease(webHome);
    const r = await runLogged(job, state, buildCommand[0], buildCommand.slice(1));
    if (r.error) throw new JobError(`could not start the build: ${r.error.message}`);
    if (r.timedOut) throw new JobError(`the build took longer than ${Math.round(timeoutMs / 60_000)} min and was stopped`, { gateLines: gateLines(r.output), code: 'timeout' });
    if (r.code !== 0) throw new JobError(`the build or a check failed (exit ${r.code}); the live release is unchanged`, { gateLines: gateLines(r.output), code: 'gate' });
    const release = releaseFromOutput(r.output) ?? currentRelease(webHome);
    return { release, previous };
  }

  /** Commit, build, revert on red. `files`: [{ file, content, baseBlob? }]. */
  async function changeAndRelease(job, state, { files, message, paths }) {
    const author = job.author_name ? { name: job.author_name, email: job.author_email } : null;
    checkRepo(state);
    checkDisk();
    checkBase(files);
    const preHead = head();
    writeFiles(files);
    let sha;
    try {
      sha = commit(files, message, author);
    } catch (err) {
      git(['reset', '-q', '--', ...files.map((f) => f.file)], { allowFail: true });
      git(['checkout', '-q', 'HEAD', '--', ...files.filter((f) => f.baseBlob !== null).map((f) => f.file)], { allowFail: true });
      for (const f of files.filter((x) => x.baseBlob === null)) rmSync(join(repo, f.file), { force: true });
      throw err;
    }
    if (!sha) return { noChange: true, commit: preHead };
    const result = { commit: sha, preHead, files: files.map((f) => f.file) };
    updateJobProgress(db, job.id, { result }, now());
    state.lines.push(`commit ${sha.slice(0, 10)} by ${author?.name ?? COMMITTER.name}`);
    try {
      const { release, previous } = await build(job, state);
      Object.assign(result, { release, previous });
      updateJobProgress(db, job.id, { result }, now());
      Object.assign(result, await afterRelease(job, state, { release, previous, paths }));
      return result;
    } catch (err) {
      if (head() === sha) {
        result.revertedBy = revertCommit(sha, 'the build or a check failed');
        state.lines.push(`reverted ${sha.slice(0, 10)} with ${result.revertedBy.slice(0, 10)}`);
      }
      err.result = result;
      throw err;
    }
  }

  const readRepo = (rel) => readFileSync(join(repo, rel), 'utf8');
  const showAt = (commit, rel) => {
    const r = spawnSync('git', ['show', `${commit}:${rel}`], { cwd: repo, encoding: 'utf8' });
    return r.error || r.status !== 0 ? null : r.stdout;
  };
  /** Pages other than `exceptFile` that list FAQ `ref` in sections.faqs (current tree). */
  const faqListedElsewhere = (ref, exceptFile) => {
    const r = spawnSync('grep', ['-rlE', `^[[:space:]]+-[[:space:]]+['"]?${ref.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}['"]?[[:space:]]*$`, CONTENT_DIR], { cwd: repo, encoding: 'utf8' });
    return r.stdout.split('\n').filter((f) => f && f !== exceptFile).some((f) => sectionFaqRefs(readRepo(f)).includes(ref));
  };

  /**
   * The FAQ files a page restore brings back: every FAQ the old page listed, as it was at `commit` (when it differs
   * now), and FAQ files the page lists now but the old one did not, deleted when they did not exist at `commit` and
   * no other page lists them.
   */
  function faqFilesAt(commit, oldText, pageFile) {
    const out = [];
    const oldRefs = sectionFaqRefs(oldText);
    const curRefs = existsSync(join(repo, pageFile)) ? sectionFaqRefs(readRepo(pageFile)) : [];
    const current = (rel) => (existsSync(join(repo, rel)) ? readRepo(rel) : null);
    for (const ref of oldRefs) {
      const rel = `${FAQ_DIR}/${ref}.json`;
      const then = showAt(commit, rel);
      if (then === null) continue;
      const now = current(rel);
      if (now !== then) out.push({ file: rel, content: then, baseBlob: now === null ? null : blobHash(now) });
    }
    for (const ref of curRefs.filter((r) => !oldRefs.includes(r))) {
      const rel = `${FAQ_DIR}/${ref}.json`;
      const now = current(rel);
      if (now === null || showAt(commit, rel) !== null || faqListedElsewhere(ref, pageFile)) continue;
      out.push({ file: rel, delete: true, baseBlob: blobHash(now) });
    }
    return out;
  }

  // ---- content engine -------------------------------------------------------------------------------------------

  const authorOfJob = (job) => (job.author_name ? { name: job.author_name, email: job.author_email } : null);
  /** git identity (and no hooks, no signing) for commits the engine CLI makes on a person's behalf. */
  const gitIdentity = (author) => {
    const n = Number.parseInt(process.env.GIT_CONFIG_COUNT ?? '0', 10) || 0;
    return {
      GIT_AUTHOR_NAME: author?.name || COMMITTER.name,
      GIT_AUTHOR_EMAIL: author?.email || COMMITTER.email,
      GIT_COMMITTER_NAME: COMMITTER.name,
      GIT_COMMITTER_EMAIL: COMMITTER.email,
      GIT_TERMINAL_PROMPT: '0',
      GIT_CONFIG_COUNT: String(n + 2),
      [`GIT_CONFIG_KEY_${n}`]: 'core.hooksPath',
      [`GIT_CONFIG_VALUE_${n}`]: '/dev/null',
      [`GIT_CONFIG_KEY_${n + 1}`]: 'commit.gpgsign',
      [`GIT_CONFIG_VALUE_${n + 1}`]: 'false',
    };
  };

  /** Runs one engine CLI command. Only `withKey` (a step that calls Gemini) gets the key in its environment. */
  function runEngine(job, state, args, { withKey = false, author = null } = {}) {
    const env = { ENGINE_DB: engineDb, ...gitIdentity(author) };
    if (withKey) env.GEMINI_API_KEY = engineKey;
    return runLogged(job, state, engineCommand[0], [...engineCommand.slice(1), ...args, '--root', repo], { env, timeout: engineTimeoutMs });
  }

  /** Throws JobError when the ledger, the settings, the switch, the key, the models check or the budget forbid it. */
  function engineGuard({ forStart = false, releaseReserve = false, needsKey = true, ignore = [] } = {}) {
    let ledger;
    try {
      ledger = openLedger(engineDb, { now });
    } catch (err) {
      throw new JobError(`the engine ledger ${engineDb} cannot be opened: ${err.message}`, { code: 'engine-blocked' });
    }
    try {
      let settingsError = null;
      try {
        loadSettings(repo);
      } catch (err) {
        settingsError = err.message;
      }
      const blockers = engineBlockers({ ops: ledger.getSettings(), budget: ledger.report(), keyConfigured: needsKey ? Boolean(engineKey) : true, modelCheck: ledger.lastModelCheck(), settingsError, forStart, releaseReserve }).filter((b) => !ignore.includes(b.code));
      if (blockers.length) throw new JobError(`the engine may not run now: ${blockers.map((b) => b.en).join('; ')}`, { code: 'engine-blocked' });
    } finally {
      ledger.close();
    }
  }

  function withLedger(fn) {
    let ledger = null;
    try {
      ledger = openLedger(engineDb, { now });
      return fn(ledger);
    } catch (err) {
      log({ evt: 'engine_ledger_error', error: String(err?.message ?? err).slice(0, 200) });
      return null;
    } finally {
      ledger?.close();
    }
  }

  const runIdOf = (p) => {
    const id = String(p.runId ?? '');
    if (!RUN_ID_RE.test(id)) throw new JobError(`bad run id ${id}`);
    if (!existsSync(runPaths(repo, id).brief)) throw new JobError(`run ${id} has no brief.json in .engine/runs`);
    return id;
  };
  /** The last lines of an engine command worth showing (its "stopped:" line first). */
  const engineLines = (output) => {
    const all = String(output).split('\n').map((l) => l.trimEnd()).filter(Boolean);
    const stops = all.filter((l) => /: stopped: |^Error|Error:/.test(l));
    return (stops.length ? stops : all.slice(-12)).slice(0, 20);
  };
  /** A step the builder stopped (timeout, kill) leaves status.json `running`; it is marked stopped instead. */
  function markStopped(runId, step, message) {
    if (!runId) return;
    const paths = runPaths(repo, runId);
    const st = runFiles(repo, runId).status;
    if (st?.state === 'running') setStatus(paths, { step: st.step ?? step, state: 'stopped', message });
  }
  async function engineCommandOrFail(job, state, { runId, step, args, withKey = false, author = null, code = 'engine' }) {
    const r = await runEngine(job, state, args, { withKey, author });
    if (r.code === 0 && !r.error && !r.timedOut) return r;
    const why = r.error ? `could not start the engine: ${r.error.message}` : r.timedOut ? `the step took longer than ${Math.round(engineTimeoutMs / 60_000)} min and was stopped` : `exit ${r.code}`;
    markStopped(runId, step, `${step}: ${why}`);
    const lines = engineLines(r.output);
    throw new JobError(`engine ${step} stopped (${why})${lines.length ? `: ${lines[0].slice(0, 600)}` : ''}`, { gateLines: lines, code: r.timedOut ? 'timeout' : code });
  }

  const engineHandlers = {
    async 'engine-step'(job, state, p) {
      const step = String(p.step ?? '');
      if (!MODEL_STEPS.includes(step)) throw new JobError(`unknown engine step ${step}`);
      const runId = step === 'pick' ? null : runIdOf(p);
      if (runId) {
        const { stage } = runState(runFiles(repo, runId));
        if (stage === 'approved' || stage === 'rejected') throw new JobError(`run ${runId} is ${stage}; it takes no more steps`);
      }
      const releaseReserve = p.releaseReserve === true;
      engineGuard({ forStart: step === 'pick', releaseReserve, needsKey: true });
      const args = step === 'pick' ? ['pick', ...(p.topic ? ['--topic', String(p.topic)] : []), ...(p.type ? ['--type', String(p.type)] : [])] : [step, '--run', runId];
      if (releaseReserve && step !== 'pick') args.push('--release-reserve');
      const r = await engineCommandOrFail(job, state, { runId, step, args, withKey: step !== 'pick' });
      const id = runId ?? /^run: ([a-z0-9][a-z0-9-]*)\s*$/m.exec(r.output)?.[1];
      if (!id || !RUN_ID_RE.test(id)) throw new JobError('the pick step did not name its run folder');
      if (step === 'pick') {
        // The CLI's pick writes brief.json only; the run gets its first status here so every list shows it.
        setStatus(runPaths(repo, id), { step: 'pick', state: 'done' });
        setJobTarget(db, job.id, engineTarget(id));
      }
      const result = { runId: id, step };
      const next = MODEL_STEPS[MODEL_STEPS.indexOf(step) + 1];
      if (p.chain === true && next) {
        result.nextJob = enqueueJob(db, { type: 'engine-step', target: engineTarget(id), payload: { step: next, runId: id, chain: true, releaseReserve }, author: authorOfJob(job), now: now() });
        state.lines.push(`next step ${next} queued as job #${result.nextJob}`);
      }
      return result;
    },

    async 'engine-approve'(job, state, p) {
      const runId = runIdOf(p);
      const files = runFiles(repo, runId);
      const { stage } = runState(files);
      if (stage === 'rejected') throw new JobError(`run ${runId} was rejected`);
      if (stage === 'approved') throw new JobError(`run ${runId} is already approved`);
      const author = authorOfJob(job);
      const paths = runPaths(repo, runId);
      const path = String(files.brief?.path ?? '');
      const file = pagePathFor(path);
      checkRepo(state);
      checkDisk();
      if (files.publish?.ok !== true) {
        if (files.verify?.ok !== true) throw new JobError('the draft has not passed the verify step (verify.json is not ok)');
        // engine publish makes no model call: the budget does not apply, the switch, the models check and its own caps do.
        engineGuard({ needsKey: false, ignore: ['limit', 'cap'] });
        await engineCommandOrFail(job, state, { runId, step: 'publish', args: ['publish', '--run', runId], author, code: 'gate' });
        state.lines.push(`engine publish committed ${head().slice(0, 10)} (page with the review flag)`);
      }
      if (!existsSync(join(repo, file))) throw new JobError(`${file} is not in the repo`);
      const text = readRepo(file);
      const approved = approvedPageText(text);
      let result;
      if (approved === null) {
        state.lines.push(`${file} has no engine-review flag any more; nothing to change`);
        result = { noChange: true, commit: head() };
      } else {
        try {
          result = await changeAndRelease(job, state, { files: [{ file, content: approved, baseBlob: blobHash(text) }], message: `Panel: approve engine page ${path}\n\nrun ${runId}`, paths: [path] });
        } catch (err) {
          setStatus(paths, { step: 'publish', state: 'stuck', message: `approval: ${String(err.message).slice(0, 400)}; the page stays a draft in the repo (not live)` });
          throw err;
        }
      }
      withLedger((l) => l.resolveFlags(runId, `approved by ${author?.name ?? 'panel'}`));
      setStatus(paths, { step: 'publish', state: 'approved', commit: result.commit ?? null, release: result.release ?? null, by: author?.name ?? null });
      return { ...result, runId, path, file };
    },

    async 'engine-reject'(job, state, p) {
      const runId = runIdOf(p);
      const reason = String(p.reason ?? '').replace(/\s+/g, ' ').trim().slice(0, 500);
      if (!reason) throw new JobError('a reason is required');
      const files = runFiles(repo, runId);
      const { stage, status } = runState(files);
      if (stage === 'rejected') throw new JobError(`run ${runId} is already rejected`);
      const author = authorOfJob(job);
      const paths = runPaths(repo, runId);
      const path = String(files.brief?.path ?? '');
      let inRepo = false;
      try {
        inRepo = (files.publish?.ok === true || stage === 'approved') && existsSync(join(repo, pagePathFor(path)));
      } catch {
        inRepo = false;
      }
      const result = { runId, path, removed: inRepo };
      const markRejected = () => {
        setStatus(paths, { step: status?.step ?? 'review', state: 'rejected', message: reason, by: author?.name ?? null, previous: status ? { step: status.step, state: status.state } : null });
        withLedger((l) => l.resolveFlags(runId, `rejected by ${author?.name ?? 'panel'}: ${reason}`));
      };
      if (inRepo) {
        checkRepo(state);
        checkDisk();
        await engineCommandOrFail(job, state, { runId: null, step: 'unpublish', args: ['unpublish', '--path', path, '--reason', reason], author, code: 'gate' });
        result.commit = head();
        state.lines.push(`engine unpublish committed ${result.commit.slice(0, 10)}`);
        markRejected();
        try {
          const { release, previous } = await build(job, state);
          Object.assign(result, { release, previous }, await afterRelease(job, state, { release, previous, paths: [path] }));
        } catch (err) {
          err.result = result;
          err.message = `the page was removed in the repo (commit ${result.commit.slice(0, 10)}), but the site build failed, so the live site keeps it until the next good build: ${err.message}`;
          throw err;
        }
        return result;
      }
      markRejected();
      return result;
    },

    async 'engine-topics'() {
      let at = null;
      try {
        at = head();
      } catch {
        at = null;
      }
      const t = refreshTopics(db, repo, { now: now(), head: at });
      return { topics: t.topics.length, default: t.default, error: t.error ?? null };
    },
  };

  /** Called once at start: tells the app whether this builder has a model key (a boolean, never the key) and the topics. */
  function announce() {
    setMeta(db, META_ENGINE_KEY, engineKey ? '1' : '0');
    maybeRefreshTopics(true);
  }
  /** Keeps the open-topics list current: after a job that moved HEAD (or when forced). Never throws. */
  function maybeRefreshTopics(force = false) {
    if (opts.engineTopics === false) return;
    try {
      const at = head();
      let cached = null;
      try {
        cached = JSON.parse(getMeta(db, META_ENGINE_TOPICS) ?? 'null');
      } catch {
        cached = null;
      }
      if (!force && cached?.head === at) return;
      refreshTopics(db, repo, { now: now(), head: at });
    } catch (err) {
      log({ evt: 'engine_topics_error', error: String(err?.message ?? err).slice(0, 200) });
    }
  }

  const handlers = {
    ...engineHandlers,
    async 'publish-edit'(job, state, payload) {
      const files = (payload.files ?? []).map((f) => (f.delete === true ? { file: String(f.file), delete: true, baseBlob: f.baseBlob ?? null } : { file: String(f.file), content: String(f.content), baseBlob: f.baseBlob ?? null }));
      for (const f of files) if (f.delete && !/^src\/content\/faqs\//.test(f.file)) throw new JobError(`the panel may only delete FAQ files, not ${f.file}`);
      if (!files.length) throw new JobError('nothing to publish');
      for (const f of files) if (!/^src\/content\/(pages|faqs)\/[\w./-]+\.(md|json)$/.test(f.file) || f.file.includes('..')) throw new JobError(`the panel may not write ${f.file}`);
      return changeAndRelease(job, state, { files, message: payload.message || `Panel: edit ${job.target ?? files[0].file}`, paths: payload.indexPaths ?? [] });
    },

    async 'revert-page'(job, state, payload) {
      const file = String(payload.file ?? '');
      if (!/^src\/content\/pages\/[\w./-]+\.md$/.test(file) || file.includes('..')) throw new JobError(`not a page file: ${file}`);
      if (!/^[0-9a-f]{7,40}$/.test(payload.commit ?? '')) throw new JobError('bad commit id');
      // Untrimmed output: the file's last newline matters.
      const old = spawnSync('git', ['show', `${payload.commit}:${file}`], { cwd: repo, encoding: 'utf8' });
      if (old.error || old.status !== 0) throw new JobError(`${file} does not exist at ${payload.commit}`);
      const content = old.stdout;
      const files = [{ file, content, baseBlob: payload.baseBlob ?? null }, ...faqFilesAt(payload.commit, content, file)];
      const faqCount = files.length - 1;
      return changeAndRelease(job, state, {
        files,
        message: `Panel: restore ${job.target ?? file} to ${payload.commit.slice(0, 10)}${faqCount ? ` (with ${faqCount} FAQ file${faqCount > 1 ? 's' : ''})` : ''}`,
        paths: payload.indexPaths ?? [],
      });
    },

    async 'create-page'(job, state, p) {
      const path = String(p.path ?? '');
      if (!PAGE_PATH_RE.test(path)) throw new JobError(`bad path ${path} (lower case, digits and -, with a trailing slash)`);
      const templateFile = String(p.templateFile ?? '');
      if (!templateFile.startsWith(`${CONTENT_DIR}/`) || templateFile.includes('..') || !existsSync(join(repo, templateFile))) throw new JobError(`template ${templateFile} not found`);
      const file = newPageFile(templateFile, path);
      if (existsSync(join(repo, file))) throw new JobError(`${file} already exists`);
      const taken = spawnSync('grep', ['-rlE', `^path: ['"]?${path.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}['"]?\\s*$`, CONTENT_DIR], { cwd: repo, encoding: 'utf8' }).stdout.trim();
      if (taken) throw new JobError(`${path} is already the path of ${taken.split('\n')[0]}`);
      const redirects = JSON.parse(readRepo(REDIRECTS_FILE));
      if (redirects.some((r) => r.from === path && r.to !== path)) throw new JobError(`${path} is a redirect source in ${REDIRECTS_FILE}`);
      const legacy = spawnSync('grep', ['-rlF', path, CONTENT_DIR], { cwd: repo, encoding: 'utf8' }).stdout.split('\n').filter(Boolean);
      for (const f of legacy) {
        const fmLines = (splitDoc(readRepo(f))?.fm ?? '').split('\n');
        const block = topLevelBlocks(fmLines).find((b) => b.key === 'legacyPaths');
        const text = block ? fmLines.slice(block.start, block.end).join('\n') : '';
        if (text.split(/[\s,[\]'"]+/).includes(path)) throw new JobError(`${path} is a legacy path of ${f} (it redirects)`);
      }
      const registerText = readRepo(REGISTER_FILE);
      const rows = JSON.parse(registerText);
      if (rows.some((r) => r.path === path)) throw new JobError(`${path} already has a register row`);
      const registerId = nextRegisterId(rows);
      const templatePath = /^path:\s*['"]?(\/[^'"\s]*)/m.exec(readRepo(templateFile))?.[1] ?? '';
      const templateRow = rows.find((r) => r.path === templatePath);
      const today = now().toISOString().slice(0, 10);
      const content = clonePage(readRepo(templateFile), {
        path,
        title: p.title,
        description: p.description,
        h1: p.h1,
        headTerm: p.headTerm,
        registerId,
        today,
        templatePath,
        author: job.author_name,
        keepBody: p.keepBody !== false,
        breadcrumbLabel: p.breadcrumbLabel,
      });
      const row = { id: registerId, pri: 'P2', wave: 'panel', country: templateRow?.country ?? 'Cross-country', path, status: 'new', type: templateRow?.type ?? 'guide', headTerm: p.headTerm };
      const files = [
        { file, content, baseBlob: null },
        { file: REGISTER_FILE, content: addRegisterRow(registerText, row) },
        { file: TARGETS_FILE, content: addKeywordTarget(readRepo(TARGETS_FILE), path, { primary: p.headTerm }) },
      ];
      const result = await changeAndRelease(job, state, { files, message: `Panel: new draft ${path} (${registerId}) from ${templatePath}`, paths: [] });
      return { ...result, file, registerId };
    },

    async rollback(job, state, p) {
      const to = String(p.release ?? '');
      if (!RELEASE_RE.test(to) || !existsSync(join(webHome, 'releases', to, 'site'))) throw new JobError(`release ${to} not found`);
      const previous = currentRelease(webHome);
      if (previous === to) return { release: to, previous, noChange: true };
      switchCurrent(webHome, to);
      state.lines.push(`current -> releases/${to} (was ${previous ?? 'none'})`);
      return { release: to, previous, ...(await afterRelease(job, state, { release: to, previous })) };
    },

    async rebuild(job, state) {
      checkRepo(state);
      const { release, previous } = await build(job, state);
      return { release, previous, commit: head(), ...(await afterRelease(job, state, { release, previous })) };
    },

    async insights(job, state) {
      const insights = join(repo, 'scripts/panel/insights.mjs');
      if (!existsSync(insights)) return { skipped: 'scripts/panel/insights.mjs is not in this repo' };
      const r = await runLogged(job, state, process.execPath, [insights, '--repo', repo, '--dist', join(webHome, 'current', 'site'), '--out', opts.insightsFile], { timeout: 10 * 60_000 });
      if (r.code !== 0) throw new JobError(`insights failed (exit ${r.code ?? r.error?.message})`, { gateLines: gateLines(r.output) });
      return { insights: 'ok', file: opts.insightsFile };
    },
  };

  /** After a restart: jobs left running become failed (interrupted); their unreleased commit is reverted. */
  function recover() {
    const rows = failInterrupted(db, now());
    for (const row of rows) {
      let result = null;
      try {
        result = JSON.parse(row.result_json ?? 'null');
      } catch {
        /* no result */
      }
      let note = 'interrupted';
      try {
        if (result?.commit && !result.release && head() === result.commit) {
          const rev = revertCommit(result.commit, 'the builder stopped during the build');
          note = `interrupted; commit ${result.commit.slice(0, 10)} reverted by ${rev.slice(0, 10)}`;
          result.revertedBy = rev;
        }
      } catch (err) {
        note = `interrupted; revert failed: ${err.message}`;
      }
      if (ENGINE_JOB_TYPES.includes(row.type)) {
        try {
          const runId = JSON.parse(row.payload_json ?? '{}').runId ?? result?.runId ?? null;
          if (runId && RUN_ID_RE.test(runId)) markStopped(runId, 'step', 'interrupted: the builder stopped during this step');
        } catch {
          /* a broken payload has no run to fix */
        }
      }
      finishJob(db, row.id, { status: 'failed', error: note, result }, now());
      log({ evt: 'builder_recovered', job: row.id, note });
    }
    const staging = join(repo, '.release-build');
    if (existsSync(staging)) for (const n of readdirSync(staging)) if (RELEASE_RE.test(n)) rmSync(join(staging, n), { recursive: true, force: true });
    return rows.length;
  }

  /** Takes and runs one queued job. Returns its id, or null when the queue is empty. */
  async function runOne() {
    heartbeat();
    // Ayarlar > "Derleyiciyi duraklat": queued jobs wait until it is switched off.
    if (getMeta(db, 'builder_paused') === '1') return null;
    const job = claimNextJob(db, now());
    if (!job) return null;
    const state = { lines: [] };
    const started = Date.now();
    log({ evt: 'builder_job_start', job: job.id, type: job.type, target: job.target });
    try {
      const payload = JSON.parse(job.payload_json);
      const handler = handlers[job.type];
      if (!handler) throw new JobError(`unknown job type ${job.type}`);
      const result = await handler(job, state, payload);
      finishJob(db, job.id, { status: 'done', result: { ...result, ms: Date.now() - started }, log: state.lines.join('\n') }, now());
      log({ evt: 'builder_job_done', job: job.id, release: result?.release ?? null, ms: Date.now() - started });
    } catch (err) {
      const message = String(err?.message ?? err).slice(0, 2000);
      state.lines.push(`FAIL: ${message}`);
      finishJob(db, job.id, { status: 'failed', error: message, gateLines: err.gateLines ?? null, result: err.result ? { ...err.result, code: err.code } : { code: err.code ?? 'failed' }, log: state.lines.join('\n') }, now());
      log({ evt: 'builder_job_failed', job: job.id, code: err.code ?? 'failed', error: message.slice(0, 300) });
    }
    if (job.type !== 'engine-topics') maybeRefreshTopics();
    heartbeat();
    return job.id;
  }

  return { recover, announce, runOne, heartbeat, handlers, lastHeartbeat: () => getMeta(db, HEARTBEAT_KEY) };
}

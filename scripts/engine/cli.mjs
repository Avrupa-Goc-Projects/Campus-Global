// The content engine CLI (seo-engine plan 3): `npm run engine -- <step|run> [flags]`. Each step reads the files of the
// step before from the run folder `.engine/runs/<date>-<slug>/` and writes its own, so any step can be re-run alone.
// The model key is read from the environment variable GEMINI_API_KEY only (never from a file by this program).
// Engine v2: every model call goes through the SQLite ledger (.engine/engine.db): the monthly budget (USD 16, the last
// USD 4 only with --release-reserve), the per-run cap and the operational settings (enabled, monthly new-page cap)
// live there. There is no --mode: every page waits for a person.
import { resolve } from 'node:path';
import { isMain, parseArgs } from '../lib/common.mjs';
import { knownRoutes } from '../lib/routes.mjs';
import { runOutline } from './outline.mjs';
import { createClient } from './gemini.mjs';
import { ENGINE_LIMIT_USD, MONTHLY_CAP_USD, OPERATIONAL_DEFAULTS, ledgerPathOf, openLedger, parseOperational } from './ledger.mjs';
import { checkModels, validateModelId } from './models.mjs';
import { PRICES_SOURCE } from './prices.mjs';
import { runUnpublish } from './unpublish.mjs';
import { reviewList } from './official-hosts.mjs';
import { loadPickInputs, pickTopic } from './pick.mjs';
import { assertModelsPresent, runPipeline } from './pipeline.mjs';
import { runPublish } from './publish.mjs';
import { runRefresh } from './refresh.mjs';
import { runResearch } from './research.mjs';
import { existsSync, readFileSync } from 'node:fs';
import { ENGINE_DIR, listRuns, logPathOf, readStep, runPaths, setStatus, stepFailure, writeStep } from './runs.mjs';
import { loadSettings, SettingsError } from './settings.mjs';
import { StepStop, defaultSpawn, today as todayIso } from './util.mjs';
import { runVerify } from './verify.mjs';
import { linkInfoOf, runWrite } from './write.mjs';

export const COMMANDS = {
  pick: 'choose the next open topic of the traffic-gap backlog and write brief.json (--topic <topic or slug>, --type <type>)',
  outline: 'read the competitor page and plan the page: reader needs of the type, competitor headings, our own data (outline.json)',
  research: 'find and fetch the official sources, extract and attest the facts (research.json, sources/<n>.txt)',
  write: 'the writer model drafts the page with a claim per factual sentence (draft.json)',
  verify: 'deterministic checks plus the independent claim check, with one rewrite round (verify.json)',
  publish: 'write the files, run `npm run verify`, commit on green, restore everything on red (publish.json)',
  run: 'all of the above in order for the next topic (or --topic)',
  unpublish: 'remove an engine page and everything publish added for it, in one commit (--path, --reason); also the rollback',
  refresh: 're-check the sources of due facts (`facts:due`), stamp checked or list what needs a person',
  models: 'check that every pinned model id is still in the live model list (weekly; free); stops if one is gone',
  budget: 'month-to-date spend by step and model, the cap, the reserve and the pages published this month',
  settings: 'show the operational settings in the ledger, or change one (--set enabled=false, monthlyNewPageCap=4, maxUsdPerRun=1)',
  hosts: 'list the hosts that pages cite but the official-host list does not cover',
  status: 'list the runs and where each stopped',
};

const HELP = `Campus Global content engine (version 2, started by a person; every page waits for a person's approval)

Usage: npm run engine -- <command> [flags]

Commands:
${Object.entries(COMMANDS).map(([k, v]) => `  ${k.padEnd(9)} ${v}`).join('\n')}

Flags:
  --topic <x>     pick: the backlog topic to write (its text, such as "los angeles", or its slug)
  --type <t>      pick: only topics of this type (country-guide, city-guide, university-profile, program, exam, fresh)
  --gate-root <d> publish: run the site gate in this clean git worktree instead of the main tree
  --run <id>      research, write, verify, publish: the run folder (default: the latest run)
  --path <p>      unpublish: the page path (/ulkeler/irlanda/asgari-ucret/)
  --reason <r>    unpublish: why the page is removed (kept in the commit and the ledger)
  --set <k=v>     settings: change one operational setting
  --release-reserve  model steps: allow spending the last USD 4 of the monthly cap (a person's decision)
  --writer <id>   write, verify: another pinned writer model for this invocation (model comparisons)
  --root <dir>    repository root (default: the current folder)

Examples:
  npm run engine -- pick
  npm run engine -- run --type city-guide --gate-root ../gate
  npm run engine -- verify --run 2026-11-11-fransa-asgari-ucret
  npm run engine -- unpublish --path /ulkeler/fransa/asgari-ucret/ --reason "rejected: thin"
  npm run engine -- settings --set enabled=false
Model steps need GEMINI_API_KEY in the environment. Output settings (models, types): src/data/engine/settings.json.
Operational settings, the budget ledger and review flags: ${ENGINE_DIR}/engine.db (SQLite). Runs and the call log: ${ENGINE_DIR}/ (git-ignored).`;

export function parseCli(argv) {
  const { flags, positional } = parseArgs(argv, { strings: ['topic', 'type', 'run', 'mode', 'root', 'gate-root', 'path', 'reason', 'set', 'writer'] });
  return { command: positional[0], flags };
}

const usd = (n) => `USD ${Number(n ?? 0).toFixed(4)}`;
const secs = (ms) => `${(ms / 1000).toFixed(1)} s`;

export async function main(argv, deps = {}) {
  const { out = console.log, err = console.error, env = process.env, fetch = globalThis.fetch, spawn = defaultSpawn, clock = () => new Date() } = deps;
  const { command, flags } = parseCli(argv);
  if (flags.help || command === 'help' || command === undefined) {
    out(HELP);
    return 0;
  }
  if (!(command in COMMANDS)) {
    err(`unknown command "${command}". Commands: ${Object.keys(COMMANDS).join(', ')} (see --help)`);
    return 2;
  }
  if (flags.mode !== undefined) {
    err('--mode was removed: the engine has no auto mode, every page waits for a person (dataGaps ["engine-review"])');
    return 2;
  }
  const root = resolve(flags.root ?? process.cwd());
  const today = todayIso(clock);
  let ledger = deps.ledger ?? null;
  const ownLedger = !ledger;
  try {
    // `hosts` and `status` read files only; every other command opens the ledger.
    if (!['hosts', 'status'].includes(command)) ledger ??= openLedger(env.ENGINE_DB ? resolve(env.ENGINE_DB) : ledgerPathOf(root), { now: clock });
    // Output settings from the tracked file, operational ones (enabled, monthly page cap, per-run cap) from the ledger.
    const settings = { ...loadSettings(root), ...(ledger?.getSettings() ?? {}) };
    const releaseReserve = flags['release-reserve'] === true;
    // --writer: another pinned writer for this invocation only (a model comparison on the pilot topics); the same
    // rules apply as in settings.json: an exact id with a price, never the verifier's model.
    if (flags.writer !== undefined) {
      const problems = validateModelId(flags.writer);
      if (flags.writer === settings.models.verifier) problems.push('the writer must not be the verifier model');
      if (problems.length) throw new SettingsError(problems.map((p) => `--writer ${p}`));
      settings.models.writer = flags.writer;
    }

    const runIdOf = () => {
      if (flags.run) return flags.run;
      const runs = listRuns(root);
      if (!runs.length) throw new StepStop('cli', `no run folder in ${ENGINE_DIR}/runs: start with the pick step or pass --run <id>`);
      return runs.at(-1).runId;
    };
    const clientFor = (runId) => createClient({ apiKey: env.GEMINI_API_KEY, fetch, runId, maxUsd: settings.maxUsdPerRun, logPath: logPathOf(root), ledger, releaseReserve, now: clock });
    // Pages and routes of committed files only: work of others that is not committed yet is not linked to.
    const site = () => {
      const { pages, untrackedPaths } = loadPickInputs(root);
      const hidden = new Set(untrackedPaths);
      return { pages, routes: new Set([...knownRoutes(root).keys()].filter((p) => !hidden.has(p))) };
    };
    const outlineOf = (paths, ctx) => ctx ?? (existsSync(paths.outline) ? readStep(paths, 'outline') : null);
    const competitorTextOf = (paths) => (existsSync(paths.competitorText) ? readFileSync(paths.competitorText, 'utf8') : '');
    const gateRoot = flags['gate-root'] ? resolve(flags['gate-root']) : null;

    const steps = {
      pick: async ({ topic, type } = {}) => {
        const { brief, skipped } = pickTopic({ ...loadPickInputs(root), settings, topic, type, today });
        const paths = runPaths(root, brief.runId);
        writeStep(paths, 'brief', { ...brief, skipped });
        out(`pick: "${brief.primary}" -> ${brief.path} (${brief.type}, backlog rank ${brief.backlogRank}, competitor traffic ${brief.competitorTraffic}, hub ${brief.hub.path}, ${brief.secondaries.length} secondaries; ${skipped.length} higher-ranked topic(s) skipped)`);
        out(`competitor: ${brief.competitor.url}`);
        out(`run: ${brief.runId}`);
        return { brief, paths };
      },
      outline: async ({ brief, paths }) => {
        const o = await runOutline({ brief, settings, paths, client: clientFor(brief.runId), root, pages: site().pages, fetch });
        out(`outline: competitor ${o.competitor.headings.length} heading(s), ${o.competitor.words} words; ${o.sections.length} section(s), ${o.skippedCompetitor.length} competitor heading(s) skipped, ${o.extras.length} extra(s), ${o.researchQuestions.length} research question(s); ${usd(o.costUsd)}, ${secs(o.durationMs)}`);
        return o;
      },
      research: async ({ brief, paths, outline }) => {
        const r = await runResearch({ brief, outline: outlineOf(paths, outline), settings, paths, client: clientFor(brief.runId), root, pages: site().pages, fetch, spawn, now: clock });
        out(`research: ${r.sources.length} official source(s) kept (${r.sources.map((s) => `${s.host}${s.via === 'search' ? '+' : ''}`).join(', ')}; + = found by search), ${r.discovery.kept} from our pages' sources, search ${r.discovery.searched ? 'run once' : 'not needed'}, ${r.dropped.hosts.length} host(s) dropped, ${r.facts.length} fact(s) kept (${r.facts.filter((f) => f.derived).length} derived), ${r.dropped.facts.length} dropped; ${usd(r.costUsd)}, ${secs(r.durationMs)}`);
        return r;
      },
      write: async ({ brief, paths, research, outline }) => {
        const d = await runWrite({ brief, research: research ?? readStep(paths, 'research'), outline: outlineOf(paths, outline), settings, paths, client: clientFor(brief.runId), root, ...site(), today, competitorText: competitorTextOf(paths) });
        out(`write: ${d.claims.length} claim(s), ${d.corrections.length} correction round(s), ${d.warnings.length} warning(s) (${d.warnings.join('; ') || 'none'}); model ${d.models.writerVersion}; ${usd(d.costUsd)}, ${secs(d.durationMs)}`);
        return d;
      },
      verify: async ({ brief, paths, write, research, outline }) => {
        const { pages, routes } = site();
        const v = await runVerify({ brief, draft: write ?? readStep(paths, 'draft'), research: research ?? readStep(paths, 'research'), outline: outlineOf(paths, outline), pages, root, settings, paths, client: clientFor(brief.runId), routes, today, linkInfo: linkInfoOf(pages), competitorText: competitorTextOf(paths) });
        out(`verify: ${v.supported}/${v.claims} claim(s) supported by both votes, ${v.flaggedCount} flagged for the person, after ${v.rewriteRounds} correction round(s); verifier ${v.models.verifierVersions.join(', ')}; ${usd(v.costUsd)}, ${secs(v.durationMs)}`);
        for (const f of v.flagged) out(`  flagged: "${f.sentence}" (${f.votes.map((x) => x.verdict + (x.verdict === 'SUPPORTED' && !x.spanFound ? ' without its span' : '')).join(' / ')})`);
        return v;
      },
      publish: async ({ brief, paths, research, write, verify }) => {
        const r = await runPublish({ root, brief, research: research ?? readStep(paths, 'research'), draft: readStep(paths, 'draft'), verify: verify ?? readStep(paths, 'verify'), settings, paths, spawn, today, gateRoot, ledger });
        out(`publish: ${r.path} committed ${r.commit.slice(0, 7)} as ${r.registerId}; dataGaps ${JSON.stringify(r.dataGaps)} (waits for a person); ${r.flagged.length} flagged claim(s) in the ledger; ${secs(r.durationMs)}`);
        return r;
      },
    };

    if (command === 'pick') {
      await steps.pick({ topic: flags.topic, type: flags.type });
      return 0;
    }
    if (['outline', 'research', 'write', 'verify', 'publish'].includes(command)) {
      assertModelsPresent(ledger);
      const runId = runIdOf();
      const paths = runPaths(root, runId);
      const brief = readStep(paths, 'brief');
      setStatus(paths, { step: command, state: 'running' });
      try {
        await steps[command]({ brief, paths });
        setStatus(paths, { step: command, state: 'done' });
      } catch (e) {
        setStatus(paths, stepFailure(e) ?? { step: command, state: 'stopped', message: e.message });
        throw e;
      }
      return 0;
    }
    if (command === 'run') {
      const ctx = await runPipeline({ steps, root, settings, topic: flags.topic, type: flags.type, today, spawn, ledger, onStep: () => {} });
      out(`run: done, ${ctx.brief.path} committed ${ctx.publish.commit.slice(0, 7)}`);
      return 0;
    }
    if (command === 'refresh') {
      const r = await runRefresh({ root, settings, fetch, spawn, today, now: clock });
      out(`refresh: ${r.due} due, ${r.confirmed.length} confirmed${r.commit ? ` (commit ${r.commit.slice(0, 7)})` : ''}, ${r.needsPerson.length} need a person${r.needsPerson.length ? ` (see ${ENGINE_DIR}/needs-person.json)` : ''}`);
      return 0;
    }
    if (command === 'unpublish') {
      if (!flags.path) throw new StepStop('unpublish', 'give the page path: --path /ulkeler/irlanda/asgari-ucret/');
      const r = await runUnpublish({ root, path: flags.path, reason: flags.reason, spawn, ledger });
      out(`unpublish: ${r.path} removed in ${r.commit.slice(0, 7)} (${r.removed.join(', ')} deleted; ${r.edited.join(', ')} edited); reason: ${r.reason}`);
      return 0;
    }
    if (command === 'models') {
      const ids = [...new Set(Object.values(settings.models))];
      const r = await checkModels({ apiKey: env.GEMINI_API_KEY, fetch, ids, now: clock });
      ledger.recordModelCheck({ ok: r.ok, ids, missing: r.missing });
      if (!r.ok) {
        err(`models: pinned model(s) no longer in the model list: ${r.missing.join(', ')}. The engine stops until a person pins a replacement in src/data/engine/settings.json (with its price in scripts/engine/prices.mjs) and reruns the three pilot topics. It never switches models by itself.`);
        return 1;
      }
      out(`models: all ${ids.length} pinned id(s) are in the live list (${ids.join(', ')}); prices read on ${PRICES_SOURCE.readOn} from ${PRICES_SOURCE.url}`);
      return 0;
    }
    if (command === 'budget') {
      const b = ledger.report();
      out(`budget ${b.month}: USD ${b.spent.toFixed(4)} spent; the engine stops itself at USD ${ENGINE_LIMIT_USD}, the cap is USD ${MONTHLY_CAP_USD} (the last USD ${b.reserve} needs --release-reserve); ${b.newPages} new page(s) this month, cap ${settings.monthlyNewPageCap}`);
      for (const r of b.rows) out(`  ${r.step.padEnd(18)} ${r.model.padEnd(24)} ${String(r.calls).padStart(3)} call(s)  prompt ${r.prompt}  output ${r.output}  thinking ${r.thoughts}  USD ${r.usd.toFixed(4)}`);
      return 0;
    }
    if (command === 'settings') {
      if (flags.set) {
        const at = String(flags.set).indexOf('=');
        const key = at === -1 ? String(flags.set) : String(flags.set).slice(0, at);
        if (at === -1 || !(key in OPERATIONAL_DEFAULTS)) throw new StepStop('settings', `--set needs key=value, key one of: ${Object.keys(OPERATIONAL_DEFAULTS).join(', ')}`);
        ledger.setSetting(key, parseOperational(key, String(flags.set).slice(at + 1)), 'cli');
      }
      const ops = ledger.getSettings();
      out(`operational settings (ledger): ${Object.entries(ops).map(([k, v]) => `${k}=${JSON.stringify(v)}`).join(', ')}`);
      out(`output settings (src/data/engine/settings.json): models ${Object.entries(settings.models).map(([k, v]) => `${k}=${v}`).join(', ')}; types ${settings.types.join(', ')}`);
      return 0;
    }
    if (command === 'hosts') {
      const hosts = reviewList(root);
      out(`${hosts.length} host(s) cited in pages but not on the list (scripts/engine/official-hosts.mjs); most are schools and universities, not official sources:`);
      hosts.forEach((h) => out(`  ${h}`));
      return 0;
    }
    if (command === 'status') {
      const runs = listRuns(root);
      if (!runs.length) out('no runs yet');
      for (const r of runs) out(`${r.runId}  ${r.step}  ${r.state}${r.message ? `  ${String(r.message).split('\n')[0]}` : ''}`);
      return 0;
    }
    return 0;
  } catch (e) {
    if (e instanceof StepStop) err(`${e.step}: stopped: ${e.message}`);
    else if (e instanceof SettingsError) err(e.message);
    else err(`${e.name === 'Error' ? '' : `${e.name}: `}${e.message}`);
    return 1;
  } finally {
    if (ownLedger) ledger?.close();
  }
}

if (isMain(import.meta.url)) {
  main(process.argv.slice(2)).then((code) => process.exit(code));
}

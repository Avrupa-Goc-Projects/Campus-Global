// The builder service: a long-running process that owns every write to the repo and to web/ (panel v2). It polls the
// `jobs` table of the app's SQLite database and runs one job at a time (server/builder/runner.mjs): panel edits are
// committed with the panel user as author, built with every production check (server/ops/build-site.mjs) and released;
// a red build is reverted and the old release stays live. The app never builds and never writes the repo.
//
//   node server/builder.mjs            (Docker: the `builder` service in deploy/compose.yaml)
//   node server/builder.mjs --once     run the queued jobs, then exit (tests, a cron job without Docker)
//
// Settings (deploy/.env, documented in .env.example): DB_FILE / DATA_DIR (same database as the app), REPO_DIR (default:
// this repository), WEB_HOME (default ${CG_HOME}/web), BUILDER_POLL_SEC, BUILDER_TIMEOUT_MIN, BUILDER_MIN_FREE_MB,
// INSIGHTS_FILE, INDEXNOW_KEY (production only), BUILDER_BUILD_CMD (a JSON array that replaces the build command; tests),
// ENGINE_DB (the content engine ledger, shared with the app) and GEMINI_API_KEY: the content engine's model key lives
// in this service's environment only (never in the app's); it is handed to the engine steps that call Gemini and to
// nothing else, and the app learns only whether it is set (meta engine_key_configured).
// Plain JavaScript: it runs unbundled, from the repo, with the repo's node_modules (the build needs them anyway).
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkConfig, loadConfig } from './config.mjs';
import { openDb } from './db.mjs';
import { createRunner } from './builder/runner.mjs';

const log = (o) => console.log(JSON.stringify({ t: new Date().toISOString(), svc: 'builder', ...o }));
const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '..');

export function builderOptions(config, db) {
  const repo = config.content.repoDir || REPO;
  const webHome = config.content.webHome || resolve(repo, '..', 'web');
  let buildCommand;
  if (config.builder.buildCommand) {
    buildCommand = JSON.parse(config.builder.buildCommand);
    if (!Array.isArray(buildCommand) || !buildCommand.length) throw new Error('BUILDER_BUILD_CMD must be a JSON array, e.g. ["node","server/ops/build-site.mjs","--home","/srv/campusglobal/web"]');
  }
  const host = new URL(config.publicUrl).host;
  return {
    db,
    repo,
    webHome,
    dataDir: config.dataDir,
    buildCommand,
    timeoutMs: config.builder.timeoutMin * 60_000,
    minFreeMb: config.builder.minFreeMb,
    insightsFile: config.content.insightsFile,
    engineDb: config.engine.dbFile,
    publicUrl: config.publicUrl,
    // IndexNow only from a production server, never from the preview.
    indexNow: { enabled: config.deployEnv === 'production' && Boolean(config.builder.indexNowKey), key: config.builder.indexNowKey, host },
    log,
  };
}

export async function main(argv = process.argv.slice(2)) {
  const config = loadConfig();
  const { errors } = checkConfig(config);
  // The builder needs only the database and the paths; a missing panel password or SMTP is the app's business.
  for (const e of errors.filter((x) => /DB_FILE|DATA_DIR/.test(x))) log({ evt: 'config_error', error: e });
  const db = openDb(config.dbFile);
  const opts = builderOptions(config, db);
  const runner = createRunner(opts);
  log({ evt: 'builder_start', repo: opts.repo, webHome: opts.webHome, db: config.dbFile, pollSec: config.builder.pollSec, indexNow: opts.indexNow.enabled });
  const recovered = runner.recover();
  if (recovered) log({ evt: 'builder_recover', interrupted: recovered });
  runner.announce();
  log({ evt: 'builder_engine', keyConfigured: Boolean(process.env.GEMINI_API_KEY), ledger: opts.engineDb || '(repo)/.engine/engine.db' });

  if (argv.includes('--once')) {
    while ((await runner.runOne()) !== null) {
      /* drain the queue */
    }
    db.close();
    return;
  }

  let stopping = false;
  let busy = false;
  const stop = (signal) => {
    if (stopping) return;
    stopping = true;
    log({ evt: 'builder_stop', signal, busy });
    // A running job is left `running`; the next start marks it interrupted and reverts its unreleased commit.
    if (!busy) {
      db.close();
      process.exit(0);
    }
    setTimeout(() => process.exit(0), 3000).unref();
  };
  process.on('SIGTERM', () => stop('SIGTERM'));
  process.on('SIGINT', () => stop('SIGINT'));

  while (!stopping) {
    busy = true;
    let ran = null;
    try {
      ran = await runner.runOne();
    } catch (err) {
      log({ evt: 'builder_error', error: String(err?.message ?? err).slice(0, 300) });
    }
    busy = false;
    if (stopping) break;
    if (ran === null) await new Promise((r) => setTimeout(r, config.builder.pollSec * 1000));
  }
  db.close();
  process.exit(0);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();

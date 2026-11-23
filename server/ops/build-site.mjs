// Builds one release on the server and switches `current` to it (atomic symlink), keeping 5 releases.
//
//   node server/ops/build-site.mjs --home /srv/campusglobal/web [--keep 5] [--skip-ci] [--no-switch]
//
// Release layout:  <home>/releases/<YYYYMMDD-HHMMSS>/
//                    site/     production build (DEPLOY_ENV=production), served by Caddy/nginx/Apache
//                    config/   _redirects, _headers, the redirect report and the generated web-server configs
//                    app/      app.mjs, the bundled Node server (no node_modules, no TypeScript at runtime)
//                    RELEASE.json
//                  <home>/current -> releases/<ts>
// The build runs in <repo>/.release-build/<ts> and is copied into place afterwards: Astro renames files
// from <repo>/.astro into the output folder, which fails across mounts (Docker bind mounts, a separate
// /srv disk). `current` moves only after the build and every production check passed; otherwise the old
// release stays live and the build stays in <repo>/.release-build/<ts>-failed for inspection.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, readlinkSync, renameSync, rmSync, statSync, symlinkSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { brotliCompressSync, constants, gzipSync } from 'node:zlib';

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const CHECKS = ['check-seo', 'check-jsonld', 'check-links', 'check-placeholders', 'check-keywords'];
const COMPRESSIBLE = /\.(html|css|js|mjs|json|xml|txt|svg|webmanifest|md|map)$/;
const HIDDEN_BUILD_FILES = ['_redirects', '_headers', '_redirects-report.md'];

function arg(name, def) {
  const i = process.argv.indexOf(name);
  return i === -1 ? def : process.argv[i + 1];
}
const has = (name) => process.argv.includes(name);

function run(cmd, args, opts = {}) {
  const started = Date.now();
  console.log(`$ ${cmd} ${args.join(' ')}`);
  const r = spawnSync(cmd, args, { cwd: REPO, stdio: opts.capture ? 'pipe' : 'inherit', encoding: 'utf8', env: { ...process.env, ...opts.env } });
  if (r.status !== 0) {
    if (opts.capture) process.stdout.write(`${r.stdout ?? ''}${r.stderr ?? ''}`);
    // A step killed by the kernel's out-of-memory killer ends with SIGKILL and no exit code.
    const why = r.signal === 'SIGKILL' ? 'was killed (SIGKILL: most likely out of memory, raise BUILDER_MEM_LIMIT / BUILD_MEM_LIMIT)' : r.signal ? `was stopped by ${r.signal}` : `failed with exit code ${r.status}`;
    throw new Error(`${cmd} ${args.join(' ')} ${why}`);
  }
  return { ms: Date.now() - started, out: r.stdout ?? '' };
}

/** Commit of the repository without needing the git binary (the Docker builder has none). */
function gitHead() {
  try {
    const head = readFileSync(join(REPO, '.git/HEAD'), 'utf8').trim();
    if (!head.startsWith('ref: ')) return head;
    const ref = head.slice(5);
    if (existsSync(join(REPO, '.git', ref))) return readFileSync(join(REPO, '.git', ref), 'utf8').trim();
    const packed = readFileSync(join(REPO, '.git/packed-refs'), 'utf8');
    return packed.split('\n').find((l) => l.endsWith(` ${ref}`))?.split(' ')[0] ?? null;
  } catch {
    return null;
  }
}

const stamp = (d) => d.toISOString().slice(0, 19).replace(/[-:]/g, '').replace('T', '-');

/**
 * Memory settings for the build's native (Rust) modules, measured in Docker on a 2-CPU limit (2026-11-13).
 * Rolldown, the oxc parser and the Astro compiler allocate with mimalloc, which by default keeps freed
 * memory for a while: purging at once took about 200 MB off the build's peak at the same speed. Their thread pools
 * (tokio, rayon; also Tailwind's scanner and lightningcss) follow the CPU count and so does their memory: 2 threads
 * kept a 10-CPU machine at the 2-CPU peak (about 1.0 GB instead of 1.3 GB) without a slower build. A value already
 * set in the environment wins.
 */
export function lowMemoryEnv(base = process.env) {
  const defaults = { MIMALLOC_PURGE_DELAY: '0', ROLLDOWN_WORKER_THREADS: '2', TOKIO_WORKER_THREADS: '2', RAYON_NUM_THREADS: '2' };
  return Object.fromEntries(Object.entries(defaults).map(([k, v]) => [k, base[k] ?? v]));
}

/** `npm ci` only when package-lock.json changed since the last install. */
function installDeps(skip) {
  const lockHash = createHash('sha256').update(readFileSync(join(REPO, 'package-lock.json'))).digest('hex');
  const marker = join(REPO, 'node_modules/.cg-lock-hash');
  if (skip || (existsSync(marker) && readFileSync(marker, 'utf8') === lockHash)) {
    console.log('npm ci skipped (package-lock.json unchanged)');
    return 0;
  }
  const { ms } = run('npm', ['ci', '--no-audit', '--no-fund']);
  writeFileSync(marker, lockHash);
  return ms;
}

/** Writes .br and .gz next to every text file over 1 KB (Caddy `precompressed`, nginx `gzip_static`). */
export function precompress(dir) {
  let n = 0;
  const walk = (d) => {
    for (const name of readdirSync(d)) {
      const p = join(d, name);
      const st = statSync(p);
      if (st.isDirectory()) walk(p);
      else if (COMPRESSIBLE.test(name) && st.size > 1024) {
        const buf = readFileSync(p);
        writeFileSync(`${p}.br`, brotliCompressSync(buf, { params: { [constants.BROTLI_PARAM_QUALITY]: 9, [constants.BROTLI_PARAM_SIZE_HINT]: buf.length } }));
        writeFileSync(`${p}.gz`, gzipSync(buf, { level: 9 }));
        n++;
      }
    }
  };
  walk(dir);
  return n;
}

/**
 * Plain recursive copy (directories, files, symlinks). fs.cpSync failed with EACCES on a Docker Desktop
 * bind mount in the rehearsal; this uses only mkdir, copyFile and symlink.
 */
export function copyTree(from, to) {
  mkdirSync(to, { recursive: true });
  for (const name of readdirSync(from)) {
    const src = join(from, name);
    const dst = join(to, name);
    const st = lstatSync(src);
    if (st.isSymbolicLink()) symlinkSync(readlinkSync(src), dst);
    else if (st.isDirectory()) copyTree(src, dst);
    else copyFileSync(src, dst);
  }
}

/** Atomic switch: a new symlink is renamed over `current`. */
export function switchCurrent(home, ts) {
  const tmp = join(home, `.current-${process.pid}`);
  rmSync(tmp, { force: true });
  symlinkSync(join('releases', ts), tmp);
  renameSync(tmp, join(home, 'current'));
}

export function currentRelease(home) {
  try {
    return readlinkSync(join(home, 'current')).split('/').pop();
  } catch {
    return null;
  }
}

/** Keeps the newest `keep` good releases (and the live one); removes older ones and old failed folders. */
export function prune(home, keep) {
  const dir = join(home, 'releases');
  const live = currentRelease(home);
  const all = readdirSync(dir).sort();
  const good = all.filter((n) => /^\d{8}-\d{6}$/.test(n));
  const drop = good.slice(0, Math.max(0, good.length - keep)).filter((n) => n !== live);
  const failed = all.filter((n) => n.endsWith('-failed')).slice(0, -2);
  for (const n of [...drop, ...failed]) rmSync(join(dir, n), { recursive: true, force: true });
  return drop.length + failed.length;
}

async function main() {
  const home = resolve(arg('--home', process.env.CG_HOME ? `${process.env.CG_HOME}/web` : '/srv/campusglobal/web'));
  const keep = Number(arg('--keep', '5'));
  const ts = stamp(new Date());
  const release = join(home, 'releases', ts);
  const staging = join(REPO, '.release-build', ts);
  const site = join(staging, 'site');
  const config = join(staging, 'config');
  mkdirSync(join(home, 'releases'), { recursive: true });
  mkdirSync(staging, { recursive: true });
  const t0 = Date.now();
  const timings = {};
  try {
    timings.npmCiMs = installDeps(has('--skip-ci'));
    const env = { DEPLOY_ENV: 'production', ASTRO_TELEMETRY_DISABLED: '1', ...lowMemoryEnv() };
    // node + the astro bin directly: `npx` kept an extra npm process (about 90 MB) resident for the whole build.
    timings.astroBuildMs = run('node', ['node_modules/astro/bin/astro.mjs', 'build', '--outDir', site], { env }).ms;
    run('node', ['scripts/build-redirects.mjs', site, '--prod'], { env });
    const t1 = Date.now();
    for (const c of CHECKS) run('node', [`scripts/${c}.mjs`, site], { env, capture: true });
    run('node', ['scripts/check-facts.mjs'], { env, capture: true });
    timings.checksMs = Date.now() - t1;
    for (const forbidden of ['dev', 'fixture']) {
      if (existsSync(join(site, forbidden))) throw new Error(`production build contains /${forbidden}/`);
    }
    mkdirSync(config, { recursive: true });
    for (const f of HIDDEN_BUILD_FILES) if (existsSync(join(site, f))) renameSync(join(site, f), join(config, f));
    const appProxy = `http://127.0.0.1:${process.env.APP_PORT || '8787'}`;
    // NGINX_BASIC_AUTH_FILE (deploy/.env): the htpasswd of the panel's second lock. Without it every release
    // shipped the auth_basic line commented out and the lock had to be re-enabled by hand (2026-11-18).
    const lock = process.env.NGINX_BASIC_AUTH_FILE ? ['--basic-auth-file', process.env.NGINX_BASIC_AUTH_FILE] : [];
    run('node', ['scripts/server-config.mjs', '--rules', config, '--out', config, '--root', join(home, 'current/site'), '--app', appProxy, ...lock]);
    timings.precompressed = precompress(site);
    const { bundleServer } = await import('../build.mjs');
    await bundleServer(join(staging, 'app/app.mjs'));
    timings.totalMs = Date.now() - t0;
    writeFileSync(join(staging, 'RELEASE.json'), `${JSON.stringify({ release: ts, commit: gitHead(), builtAt: new Date().toISOString(), node: process.version, ...timings }, null, 2)}\n`);
    copyTree(staging, release);
    rmSync(staging, { recursive: true, force: true });
  } catch (err) {
    console.error(`FAIL build-site: ${err.message}`);
    rmSync(release, { recursive: true, force: true });
    if (existsSync(staging)) renameSync(staging, `${staging}-failed`);
    console.error(`The live release is unchanged (${currentRelease(home) ?? 'none yet'}). Failed build: ${relative(REPO, staging)}-failed`);
    process.exit(1);
  }
  if (has('--no-switch')) {
    console.log(`OK build-site: release ${ts} built, current NOT switched (--no-switch). ${JSON.stringify(timings)}`);
    return;
  }
  const previous = currentRelease(home);
  switchCurrent(home, ts);
  const removed = prune(home, keep);
  const failedBuilds = readdirSync(join(REPO, '.release-build')).filter((n) => n.endsWith('-failed')).sort();
  for (const n of failedBuilds.slice(0, -2)) rmSync(join(REPO, '.release-build', n), { recursive: true, force: true });
  console.log(`OK build-site: current -> releases/${ts} (was ${previous ?? 'none'}), ${removed} old release(s) removed. ${JSON.stringify(timings)}`);
  console.log('Next: restart the app and reload the web server (deploy/release.sh does both).');
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();

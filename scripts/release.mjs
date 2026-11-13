// Release package for the self-managed server: one zip the owner hands over.
//
//   node scripts/release.mjs [--commit HEAD] [--out release-out] [--keep-work]
//
// 1. `git archive` of the commit (tracked files only) into a fresh folder `repo/`, without .env files,
//    .engine, .claude, .working, .superpowers and dist (worktrees live under .claude, so they never come along).
// 2. A production build of that tree (DEPLOY_ENV=production) only to generate the web-server configs
//    (Caddy, nginx, Apache) and the bundled app into repo/deploy/generated/ for reading and for a quick start.
//    The server builds its own release again with server/ops/build-site.mjs.
// 3. A fresh `git init` with ONE commit (no history, no remotes), then campusglobal-release-<date>.zip
//    with `repo/` at the top, so `unzip -d /srv/campusglobal` gives /srv/campusglobal/repo.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, symlinkSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const EXCLUDE = ['.engine', '.claude', '.working', '.superpowers', 'dist', 'release-out'];

const arg = (name, def) => {
  const i = process.argv.indexOf(name);
  return i === -1 ? def : process.argv[i + 1];
};

function sh(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, { cwd: opts.cwd ?? ROOT, encoding: 'utf8', stdio: opts.inherit ? 'inherit' : 'pipe', env: { ...process.env, ...opts.env }, maxBuffer: 1 << 30 });
  if (r.status !== 0) throw new Error(`${cmd} ${args.join(' ')} failed (${r.status}): ${(r.stderr ?? '').slice(-2000)}`);
  return (r.stdout ?? '').trim();
}

/** Removes .env files (except deploy/.env.example) anywhere in the tree. */
function dropEnvFiles(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) dropEnvFiles(p);
    else if (/^\.env/.test(e.name) && !p.endsWith(join('deploy', '.env.example'))) rmSync(p);
  }
}

function countFiles(dir) {
  let n = 0;
  for (const e of readdirSync(dir, { withFileTypes: true })) n += e.isDirectory() ? countFiles(join(dir, e.name)) : 1;
  return n;
}

export async function makeRelease({ commit = 'HEAD', out = join(ROOT, 'release-out'), keepWork = false } = {}) {
  const sha = sh('git', ['rev-parse', '--verify', `${commit}^{commit}`]);
  const date = new Date().toISOString().slice(0, 10);
  mkdirSync(out, { recursive: true });
  const work = mkdtempSync(join(out, '.work-'));
  const repo = join(work, 'repo');
  mkdirSync(repo);
  try {
    // 1. Tracked files of the commit.
    const tar = join(work, 'src.tar');
    sh('git', ['archive', '--format=tar', '-o', tar, sha]);
    sh('tar', ['-xf', tar, '-C', repo]);
    rmSync(tar);
    for (const x of EXCLUDE) rmSync(join(repo, x), { recursive: true, force: true });
    dropEnvFiles(repo);

    // 2. Production build of exactly this tree, for the generated configs and the app bundle.
    const sameLock = readFileSync(join(repo, 'package-lock.json'), 'utf8') === readFileSync(join(ROOT, 'package-lock.json'), 'utf8');
    if (sameLock && existsSync(join(ROOT, 'node_modules'))) symlinkSync(join(ROOT, 'node_modules'), join(repo, 'node_modules'), 'dir');
    else sh('npm', ['ci', '--no-audit', '--no-fund'], { cwd: repo, inherit: true });
    const site = join(work, 'site');
    const env = { DEPLOY_ENV: 'production', ASTRO_CACHE_DIR: join(work, 'astro-cache'), ASTRO_TELEMETRY_DISABLED: '1' };
    const t0 = Date.now();
    sh('npx', ['astro', 'build', '--outDir', site], { cwd: repo, env });
    sh('node', ['scripts/build-redirects.mjs', site, '--prod'], { cwd: repo, env });
    const buildMs = Date.now() - t0;
    const generated = join(repo, 'deploy/generated');
    mkdirSync(generated, { recursive: true });
    for (const f of ['_redirects', '_redirects-report.md']) writeFileSync(join(generated, f), readFileSync(join(site, f)));
    sh('node', ['scripts/server-config.mjs', '--rules', generated, '--out', generated], { cwd: repo });
    sh('node', ['server/build.mjs', '--out', join(generated, 'app.mjs')], { cwd: repo });
    writeFileSync(
      join(generated, 'README.md'),
      [
        '# Generated files (read only)',
        '',
        `Made by scripts/release.mjs from commit ${sha} on ${date}. The server makes its own copies in`,
        'every release (`<CG_HOME>/web/current/config/` and `app/`) with server/ops/build-site.mjs; these are',
        'here so the web-server configs can be read before the first build.',
        '',
        '- caddy-site.caddy: imported by deploy/Caddyfile (profile full)',
        '- nginx-site.conf, apache-site.conf: for a server that already runs nginx or Apache (profile app-only)',
        '- app.mjs: the bundled Node app (lead endpoint and panel)',
        '- _redirects, _redirects-report.md: the 301 map of the production build',
        '',
      ].join('\n'),
    );
    rmSync(join(repo, 'node_modules'), { recursive: true, force: true });
    rmSync(join(repo, '.astro'), { recursive: true, force: true });

    // 3. Fresh repository with one commit, then the zip.
    // gc.auto=0: a background auto-gc would delete loose objects while zip reads them. One synchronous gc
    // packs everything instead (also a smaller zip).
    const git = (...a) => sh('git', ['-c', 'user.name=Campus Global release', '-c', 'user.email=release@campusglobal.invalid', '-c', 'init.defaultBranch=main', '-c', 'gc.auto=0', ...a], { cwd: repo });
    git('init', '-q');
    git('add', '-A');
    git('commit', '-q', '-m', `Campus Global release ${date} (source ${sha.slice(0, 12)})`);
    git('gc', '-q', '--prune=now');
    // A global maintenance config can leave a second, duplicate pack plus a multi-pack index:
    // fold everything into one pack so the zip does not carry the objects twice.
    git('repack', '-a', '-d', '-q');
    rmSync(join(repo, '.git', 'objects', 'pack', 'multi-pack-index'), { force: true });
    const zipName = `campusglobal-release-${date}.zip`;
    const zip = join(out, zipName);
    rmSync(zip, { force: true });
    sh('zip', ['-qry', zip, 'repo'], { cwd: work });
    const bytes = statSync(zip).size;
    const sha256 = createHash('sha256').update(readFileSync(zip)).digest('hex');
    writeFileSync(`${zip}.sha256`, `${sha256}  ${zipName}\n`);
    return { zip, bytes, sha256, sha, files: countFiles(repo), buildMs };
  } finally {
    if (!keepWork) rmSync(work, { recursive: true, force: true });
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const r = await makeRelease({ commit: arg('--commit', 'HEAD'), out: resolve(arg('--out', join(ROOT, 'release-out'))), keepWork: process.argv.includes('--keep-work') });
    console.log(`OK release: ${r.zip} (${(r.bytes / 1e6).toFixed(1)} MB, ${r.files} files incl. .git, source ${r.sha.slice(0, 12)}, build ${Math.round(r.buildMs / 1000)} s)`);
    console.log(`sha256 ${r.sha256}`);
  } catch (err) {
    console.error(`FAIL release: ${err.message}`);
    process.exit(1);
  }
}

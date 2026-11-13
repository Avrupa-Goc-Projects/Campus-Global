// Install check for the friend's server: configuration, release folder, disk and memory, then the
// HTTP smoke test (scripts/smoke-site.mjs) against the running site.
//
//   node server/ops/install-smoke.mjs --env deploy/.env --base https://campusglobal.com.tr [--www-host www.campusglobal.com.tr]
//        [--https-redirect] [--test-lead]
// --test-lead posts ONE lead named "Kurulum Testi" (phone 0212 000 00 00): it shows up in the panel and,
// with SMTP set, triggers one office e-mail. Delete it afterwards in the panel ("Telefona göre sil").
import { accessSync, constants, existsSync, readFileSync, realpathSync, statfsSync, statSync } from 'node:fs';
import { totalmem } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Reporter } from '../../scripts/lib/common.mjs';
import { smoke } from '../../scripts/smoke-site.mjs';

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const arg = (name, def) => {
  const i = process.argv.indexOf(name);
  return i === -1 ? def : process.argv[i + 1];
};
const has = (name) => process.argv.includes(name);

/** KEY=VALUE lines; single or double quotes around the value are removed. */
export function parseEnvFile(text) {
  const out = {};
  for (const line of text.split('\n')) {
    const m = /^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/.exec(line);
    if (!m) continue;
    let v = m[2];
    if ((v.startsWith("'") && v.endsWith("'")) || (v.startsWith('"') && v.endsWith('"'))) v = v.slice(1, -1);
    out[m[1]] = v;
  }
  return out;
}

const rep = new Reporter('install-smoke');
const notes = [];
const envFile = resolve(arg('--env', join(REPO, 'deploy/.env')));
const env = existsSync(envFile) ? parseEnvFile(readFileSync(envFile, 'utf8')) : null;

// 1. Configuration.
if (!env) rep.fail('.env', `${envFile} not found (cp deploy/.env.example deploy/.env)`);
else {
  const mode = statSync(envFile).mode & 0o777;
  if (mode & 0o077) rep.warn('.env', `permissions ${mode.toString(8)}; run chmod 600 ${envFile}`);
  const need = (k, why) => {
    if (!env[k]) rep.fail(k, `empty: ${why}`);
  };
  need('CG_HOME', 'installation folder');
  need('PUBLIC_URL', 'used for the panel link in e-mails');
  if (!['db', 'make', 'crm', 'both'].includes(env.LEAD_MODE ?? '')) rep.fail('LEAD_MODE', `"${env.LEAD_MODE ?? ''}" is not db, make, crm or both`);
  if (env.DEPLOY_ENV !== 'production') rep.fail('DEPLOY_ENV', 'must be production on the live server');
  need('PANEL_PASSWORD_HASH', 'the panel stays closed');
  if (env.PANEL_PASSWORD_HASH && !env.PANEL_PASSWORD_HASH.startsWith('scrypt:')) rep.fail('PANEL_PASSWORD_HASH', 'not made by server/ops/hash-password.mjs');
  if (!env.PANEL_BASIC_HASH) rep.warn('PANEL_BASIC_HASH', 'empty: Caddy will not start in the full profile');
  if ((env.MAIL_TRANSPORT ?? 'smtp') === 'smtp') {
    need('SMTP_HOST', 'MAIL_TRANSPORT=smtp');
    need('OFFICE_EMAIL', 'nobody receives the new-lead e-mail');
  } else rep.warn('MAIL_TRANSPORT', `${env.MAIL_TRANSPORT}: no real e-mail is sent`);
  if (Boolean(env.PUBLIC_TURNSTILE_SITE_KEY) !== Boolean(env.TURNSTILE_SECRET)) rep.fail('TURNSTILE', 'set PUBLIC_TURNSTILE_SITE_KEY and TURNSTILE_SECRET together, or neither');
  if (env.BACKUP_PUBLIC_KEY_FILE && !existsSync(env.BACKUP_PUBLIC_KEY_FILE)) rep.fail('BACKUP_PUBLIC_KEY_FILE', `${env.BACKUP_PUBLIC_KEY_FILE} not found`);
  if (!env.BACKUP_PUBLIC_KEY_FILE) rep.warn('BACKUP_PUBLIC_KEY_FILE', 'empty: no nightly backup');
}

// 2. Release folder, data folder, machine.
const home = resolve(arg('--home', env?.CG_HOME ?? '/srv/campusglobal'));
const current = join(home, 'web/current');
let release = null;
try {
  release = realpathSync(current);
  for (const f of ['site/index.html', 'site/404.html', 'app/app.mjs', 'config/caddy-site.caddy', 'config/_redirects', 'RELEASE.json']) {
    if (!existsSync(join(release, f))) rep.fail('release', `${f} missing in ${release}`);
  }
  notes.push(`live release ${release.split('/').pop()}`);
} catch {
  rep.fail('release', `${current} does not exist: build a release first (deploy/release.sh)`);
}
const data = join(home, 'data');
try {
  accessSync(data, constants.W_OK);
  const s = statfsSync(data);
  const freeGb = (s.bavail * s.bsize) / 1e9;
  notes.push(`disk ${freeGb.toFixed(1)} GB free`);
  if (freeGb < 2) rep.warn('disk', `only ${freeGb.toFixed(1)} GB free; a release needs about 0.5 GB and 5 are kept`);
} catch {
  rep.fail('data', `${data} is missing or not writable by this user (chown -R 1000:1000 ${home})`);
}
const ramGb = totalmem() / 1e9;
notes.push(`RAM ${ramGb.toFixed(1)} GB`);
if (ramGb < 1.9) rep.warn('RAM', `${ramGb.toFixed(1)} GB: the builder takes up to 1.2 GB (BUILDER_MEM_LIMIT) besides the app and Caddy; 2 GB RAM + 1 GB swap is the minimum (README-KURULUM.md)`);
if (Number(process.versions.node.split('.')[0]) < 24) rep.fail('node', `Node ${process.version}; 24 or newer is required`);

// 3. HTTP.
const base = arg('--base', env?.PUBLIC_URL);
if (base && release) {
  const { rep: http, notes: httpNotes } = await smoke({
    base,
    release,
    repo: REPO,
    wwwHost: arg('--www-host', null),
    httpsRedirect: has('--https-redirect'),
  });
  for (const f of http.failures) rep.fail('http', f.replace(/^FAIL /, ''));
  for (const w of http.warnings) rep.warn('http', w.replace(/^WARN /, ''));
  notes.push(...httpNotes);
  if (has('--test-lead')) {
    const res = await fetch(`${base.replace(/\/+$/, '')}/api/lead`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ form: 'lead', placement: 'kurulum#test', page: { path: '/', title: 'Kurulum testi' }, fields: { name: 'Kurulum Testi', phone: '02120000000' }, consent: { kvkk_notice_accepted: true, kvkk_text_version: 'install-test' } }),
    });
    const body = await res.json().catch(() => null);
    if (res.status !== 200 || body?.ok !== true) rep.fail('test-lead', `POST /api/lead answered ${res.status} ${JSON.stringify(body)}`);
    else notes.push(`test lead stored (${body.leadId}); delete it in the panel: Telefona göre sil, 0212 000 00 00`);
  }
} else if (!base) rep.warn('http', 'no --base and no PUBLIC_URL: HTTP checks skipped');

process.exit(rep.finish(notes.join('; ')));

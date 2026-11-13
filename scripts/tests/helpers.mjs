// Test helpers: copy the passing fixture site to a temp folder, lay one failing overlay over it, run a check.
import { cpSync, mkdtempSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const FIXTURES = fileURLToPath(new URL('../fixtures/', import.meta.url));
export const EM_DASH = String.fromCharCode(0x2014);

/** Temp copy of site-pass with the named overlays applied in order. Returns { root, dist }. */
export function site(...overlays) {
  const root = mkdtempSync(join(tmpdir(), 'cg-fixture-'));
  cpSync(join(FIXTURES, 'site-pass'), root, { recursive: true });
  for (const name of overlays) cpSync(join(FIXTURES, 'fail', name), root, { recursive: true });
  return { root, dist: join(root, 'dist') };
}

/** All files below a directory. */
export function files(dir) {
  return readdirSync(dir, { recursive: true }).map((f) => join(dir, f)).filter((f) => statSync(f).isFile());
}

/** Rewrites every html file of a dist (used to turn the production fixture into a preview build). */
export function mapHtml(dist, fn) {
  for (const f of files(dist).filter((x) => x.endsWith('.html'))) writeFileSync(f, fn(readFileSync(f, 'utf8'), f));
}

/** Production fixture -> preview build: forced noindex plus the cg-prod-robots meta (what SeoHead emits on preview). */
export function toPreview(dist) {
  mapHtml(dist, (html) => {
    const prod = /name="robots" content="noindex/.test(html) ? 'noindex' : 'index';
    return html.replace(/<meta name="robots" content="[^"]*">/, `<meta name="robots" content="noindex,follow">\n<meta name="cg-prod-robots" content="${prod}">`);
  });
}

/** Captures the lines a Reporter prints. */
export function lines(rep, summary = 'x') {
  const out = [];
  const code = rep.finish(summary, (l) => out.push(l));
  return { code, out, text: out.join('\n') };
}

// ---- local server for the network tools ----
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';

const SERVE = fileURLToPath(new URL('../serve-dist.py', import.meta.url));

const freePort = () =>
  new Promise((resolve, reject) => {
    const s = createServer();
    s.listen(0, '127.0.0.1', () => {
      const { port } = s.address();
      s.close(() => resolve(port));
    });
    s.on('error', reject);
  });

/** Starts scripts/serve-dist.py on a free port. Returns { base, port, stop }. */
export async function serve(dist, args = []) {
  const port = await freePort();
  const child = spawn('python3', [SERVE, String(port), dist, ...args], { stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' } });
  await new Promise((resolve, reject) => {
    child.stdout.on('data', (d) => String(d).includes('serving') && resolve());
    child.stderr.on('data', (d) => reject(new Error(String(d))));
    child.on('exit', (c) => reject(new Error(`serve-dist exited ${c}`)));
  });
  return { port, base: `http://127.0.0.1:${port}`, stop: () => child.kill() };
}

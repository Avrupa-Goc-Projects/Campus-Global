// Entry of the self-hosted server: Node http <-> fetch adapter, startup checks, jobs, shutdown.
// Run the BUNDLE (server/dist/app.mjs, made by server/build.mjs), never this file: it imports
// TypeScript modules that only the bundler resolves.
import { createServer } from 'node:http';
import { Readable } from 'node:stream';
import { checkConfig, forwardTargets, loadConfig } from './config.mjs';
import { openDb } from './db.mjs';
import { createApp } from './app.mjs';
import { startJobs } from './jobs.mjs';
import { createMailer } from './mail.mjs';
import { clientIp, isTrusted, normaliseIp } from './net.mjs';
import { runOutbox } from './outbox.mjs';

const log = (o) => console.log(JSON.stringify({ t: new Date().toISOString(), ...o }));

/** Builds a fetch Request from a Node request. Host and scheme come from a trusted proxy only. */
export function toRequest(req, config) {
  const peer = normaliseIp(req.socket.remoteAddress);
  const trusted = isTrusted(peer, config.lead.trustedProxies);
  const proto = trusted && /^https?$/.test(String(req.headers['x-forwarded-proto'] ?? '')) ? req.headers['x-forwarded-proto'] : 'http';
  const host = String(req.headers.host ?? `${config.host}:${config.port}`).replace(/[^\w.:[\]-]/g, '');
  const headers = new Headers();
  for (const [k, v] of Object.entries(req.headers)) {
    if (v === undefined) continue;
    if (Array.isArray(v)) for (const item of v) headers.append(k, item);
    else headers.set(k, v);
  }
  const hasBody = req.method !== 'GET' && req.method !== 'HEAD';
  const request = new Request(`${proto}://${host}${req.url}`, {
    method: req.method,
    headers,
    ...(hasBody ? { body: Readable.toWeb(req), duplex: 'half' } : {}),
  });
  return { request, ip: clientIp(peer, headers, config.lead) };
}

async function writeResponse(res, response) {
  const headers = {};
  response.headers.forEach((value, key) => {
    if (key === 'set-cookie') return;
    headers[key] = value;
  });
  const cookies = response.headers.getSetCookie?.() ?? [];
  if (cookies.length) headers['set-cookie'] = cookies;
  res.writeHead(response.status, headers);
  if (!response.body) return res.end();
  const buf = Buffer.from(await response.arrayBuffer());
  res.end(buf);
}

export async function main() {
  const config = loadConfig();
  const { errors, warnings } = checkConfig(config);
  for (const w of warnings) log({ evt: 'config_warning', warning: w });
  if (errors.length) {
    for (const e of errors) log({ evt: 'config_error', error: e });
    process.exit(1);
  }
  const db = openDb(config.dbFile);
  const sendMail = createMailer(config.mail);
  let kickTimer = null;
  const jobCtx = { db, config, sendMail, fetch: globalThis.fetch, log };
  const kick = () => {
    if (kickTimer) return;
    kickTimer = setTimeout(() => {
      kickTimer = null;
      runOutbox(jobCtx).catch((err) => log({ evt: 'job_error', job: 'outbox', error: String(err?.message ?? err) }));
    }, 200);
  };
  const app = createApp({ db, config, kick, log });
  const stopJobs = config.jobs.enabled ? startJobs(jobCtx) : () => undefined;

  const server = createServer(async (req, res) => {
    const started = Date.now();
    try {
      const { request, ip } = toRequest(req, config);
      const response = await app(request, { ip });
      await writeResponse(res, response);
      const path = (req.url ?? '').split('?')[0];
      if (path.startsWith('/api/lead') || response.status >= 500) log({ evt: 'http', method: req.method, path, status: response.status, ms: Date.now() - started });
    } catch (err) {
      log({ evt: 'http_error', error: String(err?.message ?? err).slice(0, 300) });
      if (!res.headersSent) res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end('{"ok":false,"error":"internal"}');
    }
  });
  server.requestTimeout = 30_000;
  server.headersTimeout = 15_000;
  server.listen(config.port, config.host, () => {
    log({ evt: 'listening', host: config.host, port: config.port, leadMode: config.lead.mode, targets: forwardTargets(config), db: config.dbFile });
  });

  const shutdown = (signal) => {
    log({ evt: 'shutdown', signal });
    stopJobs();
    server.close(() => {
      db.close();
      process.exit(0);
    });
    setTimeout(() => process.exit(0), 5000).unref();
  };
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

main();

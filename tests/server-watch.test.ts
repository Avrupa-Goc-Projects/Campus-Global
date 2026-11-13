// The weekly figure watcher inside the self-hosted server (server/watch.mjs, server/cron.mjs) and its panel screen
// /yonetim/rakamlar/: cron, scheduler guard, storage, alert e-mail rules and the panel actions. In-memory SQLite,
// fetch injected: no network.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp } from '../server/app.mjs';
import { hashPassword } from '../server/auth.mjs';
import { loadConfig, checkConfig } from '../server/config.mjs';
import { nextCronTime, parseCron } from '../server/cron.mjs';
import { getMeta, openDb, setMeta } from '../server/db.mjs';
import { watchAlertMessage } from '../server/mail.mjs';
import { abortStaleRuns, alertCounts, latestRun, requestRun, runItems, runWatchJob as runWatchJobRaw, startWatchRun, watchTick } from '../server/watch.mjs';

// The job's result is a union (run, skipped, error); the tests read whichever shape they expect.
const runWatchJob: (ctx: any, trigger: string) => Promise<any> = runWatchJobRaw;

const ORIGIN = 'https://campusglobal.test';
const PASSWORD = 'correct horse battery';
const HASH = hashPassword(PASSWORD);
const QUOTE = 'Seit 1. Januar 2026 gilt ein Mindestlohn von 13,90 Euro.';
const LONG = ' Weitere Hinweise zur Anwendung dieser Regelung finden Sie auf den folgenden Seiten des Ministeriums.'.repeat(5);

const page = (text: string) => `<html><head><title>T</title></head><body><main><p>${text}${LONG}</p></main></body></html>`;
const resp = (body: string, status = 200) => ({
  ok: status >= 200 && status < 300,
  status,
  headers: { get: (k: string) => (k.toLowerCase() === 'content-type' ? 'text/html; charset=utf-8' : null) },
  arrayBuffer: async () => new TextEncoder().encode(body).buffer,
});

const fact = (key: string, sourceUrl: string, over: Record<string, unknown> = {}) => ({
  id: `fact:demo.${key}`,
  topic: 'demo',
  key,
  label: `Rakam ${key}`,
  value: '13,90 euro',
  quote: QUOTE,
  sourceName: 'BMAS',
  sourceUrl,
  checked: '2026-11-01',
  pages: [{ path: '/ulkeler/almanya/demo/', file: 'src/content/pages/demo.md' }],
  ...over,
});

const MANIFEST = {
  builtAt: '2026-11-12T00:00:00Z',
  facts: [
    fact('ok', 'https://www.bmas.de/ok'),
    fact('changed', 'https://www.bmas.de/changed'),
    fact('down', 'https://www.daad.de/down'),
    fact('due', 'https://www.bmas.de/ok', { validUntil: '2026-11-20' }),
  ],
  priceSheets: [{ id: 'price:x-dublin', campus: 'x-dublin', label: 'Dublin: okul fiyat listesi (2026)', pricesUrl: 'https://school.example/prices', validUntil: '2026-11-30', pages: [] }],
};

function makeFetch(over: Record<string, () => any> = {}) {
  const calls: string[] = [];
  const fetch = async (url: string) => {
    calls.push(url);
    if (over[url]) return over[url]();
    if (url === 'https://www.bmas.de/ok') return resp(page(`Aktuelles ${QUOTE}`));
    if (url === 'https://www.bmas.de/changed') return resp(page('Seit 1. Januar 2027 gilt ein Mindestlohn von 14,60 Euro.'));
    if (url === 'https://school.example/prices') return resp('ok');
    return resp('Forbidden', 403);
  };
  return { fetch, calls };
}

function setup(extra: Record<string, string> = {}, { manifest = MANIFEST, fetchOver = {} as Record<string, () => any>, now = new Date('2026-11-13T06:00:00Z') } = {}) {
  const db = openDb(':memory:');
  const config = loadConfig({
    DB_FILE: ':memory:',
    DATA_DIR: '/tmp/cg-test-unused',
    LEAD_MODE: 'db',
    DEPLOY_ENV: 'production',
    MAIL_TRANSPORT: 'none',
    PANEL_PASSWORD_HASH: HASH,
    PUBLIC_URL: ORIGIN,
    OFFICE_EMAIL: 'ofis@campusglobal.test',
    ...extra,
  });
  const { fetch, calls } = makeFetch(fetchOver);
  const sent: any[] = [];
  const clock = { now };
  const ctx: any = {
    db,
    config,
    watchFetch: fetch,
    spawn: () => ({ status: 0, stdout: '', stderr: '' }),
    sleep: async () => undefined,
    loadManifest: () => manifest,
    sendMail: async (m: any) => sent.push(m),
    now: () => clock.now,
  };
  return { db, config, ctx, calls, sent, clock };
}

beforeEach(() => {
  vi.spyOn(console, 'log').mockImplementation(() => undefined);
});
afterEach(() => vi.restoreAllMocks());

describe('cron', () => {
  it('Monday 06:00 Istanbul is 03:00 UTC; the next slot is strictly after the given time', () => {
    expect(nextCronTime('0 6 * * 1', new Date('2026-11-13T10:00:00Z'), 'Europe/Istanbul').toISOString()).toBe('2026-11-16T03:00:00.000Z');
    expect(nextCronTime('0 6 * * 1', new Date('2026-11-16T03:00:00Z'), 'Europe/Istanbul').toISOString()).toBe('2026-11-23T03:00:00.000Z');
    expect(nextCronTime('30 6 1 * *', new Date('2026-11-13T00:00:00Z'), 'Europe/Istanbul').toISOString()).toBe('2026-12-01T03:30:00.000Z');
    expect(nextCronTime('*/20 * * * 0,7', new Date('2026-11-14T22:05:00Z'), 'Europe/Istanbul').toISOString()).toBe('2026-11-14T22:20:00.000Z');
  });

  it('rejects a malformed expression; an invalid WATCH_CRON turns the watcher off with a warning, not a crash', () => {
    expect(() => parseCron('0 6 * *')).toThrow(/5 fields/);
    expect(() => parseCron('0 25 * * 1')).toThrow(/out of range/);
    const config = loadConfig({ WATCH_CRON: 'every monday', PANEL_PASSWORD_HASH: HASH });
    const { errors, warnings } = checkConfig(config);
    expect(errors).toEqual([]);
    expect(warnings.some((w: string) => w.startsWith('WATCH_CRON is invalid'))).toBe(true);
    expect(config.watch.enabled).toBe(false);
  });

  it('defaults: on, Monday 06:00', () => {
    const config = loadConfig({});
    expect(config.watch).toMatchObject({ enabled: true, cron: '0 6 * * 1' });
    expect(loadConfig({ WATCH_ENABLED: 'false' }).watch.enabled).toBe(false);
  });
});

describe('watch job', () => {
  it('stores a run: counts, only the rows that need a person, the old value, quote and nearest excerpt', async () => {
    const { db, ctx } = setup();
    const r = await runWatchJob(ctx, 'schedule');
    expect(r.counts).toMatchObject({ total: 4, ok: 1, changed: 1, unreachable: 1, due: 1, prices: 1 });
    const run = latestRun(db);
    expect(run.trigger).toBe('schedule');
    const items = runItems(db, run.id);
    expect(items.map((i: any) => [i.itemId, i.status])).toEqual([
      ['fact:demo.changed', 'changed'],
      ['fact:demo.down', 'unreachable'],
      ['fact:demo.due', 'due'],
      ['price:x-dublin', 'price'],
    ]);
    const changed = items[0];
    expect(changed.value).toBe('13,90 euro');
    expect(changed.quote).toBe(QUOTE);
    expect(changed.excerpt).toContain('14,60 Euro');
    expect(changed.pages[0].path).toBe('/ulkeler/almanya/demo/');
  });

  it('only one run at a time: a running row blocks a second run, and a stale one is aborted at start', async () => {
    const { db, ctx } = setup();
    expect(startWatchRun(db, 'manual')).not.toBeNull();
    expect(await runWatchJob(ctx, 'schedule')).toEqual({ skipped: 'running' });
    expect(abortStaleRuns(db)).toBe(1);
    expect((await runWatchJob(ctx, 'schedule')).counts.total).toBe(4);
  });

  it('a missing manifest fails the run with a reason (no crash, nothing mailed)', async () => {
    const { db, ctx, sent } = setup();
    ctx.loadManifest = undefined;
    ctx.config.watch.manifestFile = '/nonexistent/watch-manifest.json';
    const r = await runWatchJob(ctx, 'manual');
    expect(r.error).toMatch(/manifest not found/);
    expect((db.prepare('SELECT status FROM watch_runs').get() as any).status).toBe('failed');
    expect(sent).toEqual([]);
  });
});

describe('scheduler guard', () => {
  it('starts nothing before the slot, starts one background run when the slot passes, and never two at once', async () => {
    const { db, ctx, clock } = setup();
    const state: any = { running: null };
    expect(watchTick(ctx, state)).toEqual({ started: null, reason: 'not-now' });
    expect(getMeta(db, 'watch_next_at')).toBe('2026-11-16T03:00:00.000Z');
    clock.now = new Date('2026-11-16T03:00:30Z');
    expect(watchTick(ctx, state)).toEqual({ started: 'schedule' });
    expect(watchTick(ctx, state)).toEqual({ started: null, reason: 'running' });
    expect(getMeta(db, 'watch_next_at')).toBe('2026-11-23T03:00:00.000Z');
    await state.running;
    expect(state.running).toBeNull();
    expect(watchTick(ctx, state)).toEqual({ started: null, reason: 'not-now' });
    expect((db.prepare('SELECT COUNT(*) AS n FROM watch_runs').get() as any).n).toBe(1);
  });

  it('Ayarlar pause: a due scheduled run is skipped and the slot moves on', () => {
    const { db, ctx, clock } = setup();
    setMeta(db, 'watch_next_at', '2026-11-16T03:00:00.000Z');
    setMeta(db, 'watch_paused', '1');
    clock.now = new Date('2026-11-16T09:00:00Z');
    expect(watchTick(ctx, { running: null })).toEqual({ started: null, reason: 'paused' });
    expect(getMeta(db, 'watch_next_at')).toBe('2026-11-23T03:00:00.000Z');
    expect((db.prepare('SELECT COUNT(*) AS n FROM watch_runs').get() as any).n).toBe(0);
  });

  it('a restart after a missed slot still runs it (the slot lives in the meta table)', () => {
    const { db, ctx, clock } = setup();
    setMeta(db, 'watch_next_at', '2026-11-16T03:00:00.000Z');
    clock.now = new Date('2026-11-16T09:00:00Z');
    expect(watchTick(ctx, { running: null })).toEqual({ started: 'schedule' });
  });

  it('a queued manual run is started by the timer; WATCH_ENABLED=false starts nothing', async () => {
    const { db, ctx } = setup();
    expect(requestRun(db, new Date('2026-11-13T06:00:00Z'))).toEqual({ ok: true });
    const state: any = { running: null };
    expect(watchTick(ctx, state)).toEqual({ started: 'manual' });
    await state.running;
    expect(getMeta(db, 'watch_requested_at')).toBeNull();
    const off = setup({ WATCH_ENABLED: 'false' });
    requestRun(off.db);
    expect(watchTick(off.ctx, { running: null })).toEqual({ started: null, reason: 'disabled' });
  });

  it('a manual run can be queued at most once an hour, and not while one runs or is queued', () => {
    const { db } = setup();
    const t0 = new Date('2026-11-13T06:00:00Z');
    expect(requestRun(db, t0)).toEqual({ ok: true });
    expect(requestRun(db, t0)).toEqual({ ok: false, reason: 'queued' });
    db.prepare('DELETE FROM meta WHERE key = ?').run('watch_requested_at');
    const again = requestRun(db, new Date('2026-11-13T06:30:00Z'));
    expect(again).toEqual({ ok: false, reason: 'recent', retryAt: '2026-11-13T07:00:00.000Z' });
    expect(requestRun(db, new Date('2026-11-13T07:00:01Z'))).toEqual({ ok: true });
    db.prepare('DELETE FROM meta WHERE key = ?').run('watch_requested_at');
    startWatchRun(db, 'schedule', new Date('2026-11-13T09:00:00Z'));
    expect(requestRun(db, new Date('2026-11-13T12:00:00Z'))).toEqual({ ok: false, reason: 'running' });
  });
});

describe('alert e-mail rules', () => {
  it('a changed or due figure or a price list ending soon sends one e-mail with counts and the panel link only', async () => {
    const { ctx, sent } = setup();
    const r = await runWatchJob(ctx, 'schedule');
    // The source that is down is down for the first time: not counted yet.
    expect(r.alert).toEqual({ changed: 1, unreachable: 0, due: 1, prices: 1, pricesMissing: 0, newYear: 0 });
    expect(r.mailed).toBe(true);
    expect(sent).toHaveLength(1);
    expect(sent[0].to).toBe('ofis@campusglobal.test');
    expect(sent[0].text).toContain(`${ORIGIN}/yonetim/rakamlar/`);
    // No figure, quote, source or page in the e-mail.
    expect(sent[0].text).not.toContain('13,90');
    expect(sent[0].text).not.toContain('bmas.de');
    expect(sent[0].text).not.toContain('/ulkeler/');
  });

  it('ALERT_EMAIL wins over OFFICE_EMAIL', async () => {
    const { ctx, sent } = setup({ ALERT_EMAIL: 'sahip@campusglobal.test' });
    await runWatchJob(ctx, 'schedule');
    expect(sent[0].to).toBe('sahip@campusglobal.test');
  });

  it('nothing to report: no e-mail; unreachable on the first run: no e-mail; a source read last run and down now: one e-mail, not again next week', async () => {
    const only = { builtAt: 'x', facts: [fact('ok', 'https://www.bmas.de/ok'), fact('down', 'https://www.daad.de/down')], priceSheets: [] };
    const first = setup({}, { manifest: only });
    expect((await runWatchJob(first.ctx, 'schedule')).alert).toEqual({ changed: 0, unreachable: 0, due: 0, prices: 0, pricesMissing: 0, newYear: 0 });
    expect(first.sent).toHaveLength(0);

    // The source answers in week 1, refuses in week 2 (new: e-mail) and week 3 (known: no e-mail).
    let up = true;
    const flaky = { 'https://www.daad.de/down': () => (up ? resp(page(`Aktuelles ${QUOTE}`)) : resp('Forbidden', 403)) };
    const { ctx, sent, clock } = setup({}, { manifest: only, fetchOver: flaky });
    expect((await runWatchJob(ctx, 'schedule')).alert.unreachable).toBe(0);
    up = false;
    clock.now = new Date('2026-11-20T06:00:00Z');
    const second = await runWatchJob(ctx, 'schedule');
    expect(second.alert.unreachable).toBe(1);
    expect(sent).toHaveLength(1);
    expect(sent[0].subject).toContain('kaynağına yeni ulaşılamayan');
    clock.now = new Date('2026-11-27T06:00:00Z');
    expect((await runWatchJob(ctx, 'schedule')).alert.unreachable).toBe(0);
    expect(sent).toHaveLength(1);

    const clean = setup({}, { manifest: { builtAt: 'x', facts: [fact('ok', 'https://www.bmas.de/ok')], priceSheets: [] } });
    await runWatchJob(clean.ctx, 'schedule');
    expect(clean.sent).toHaveLength(0);
  });

  it('a PDF on a server without pdftotext never counts as unreachable for the e-mail', async () => {
    const pdfOnly = { builtAt: 'x', facts: [fact('pdf', 'https://www.bmas.de/x.pdf')], priceSheets: [] };
    const pdfResp = () => ({ ok: true, status: 200, headers: { get: (k: string) => (k === 'content-type' ? 'application/pdf' : null) }, arrayBuffer: async () => new ArrayBuffer(8) });
    const { ctx, db, sent, clock } = setup({}, { manifest: pdfOnly, fetchOver: { 'https://www.bmas.de/x.pdf': pdfResp } });
    ctx.spawn = () => ({ status: null, error: Object.assign(new Error('spawn pdftotext ENOENT'), { code: 'ENOENT' }) });
    await runWatchJob(ctx, 'schedule');
    clock.now = new Date('2026-11-20T06:00:00Z');
    const second = await runWatchJob(ctx, 'schedule');
    expect(runItems(db, second.runId)[0]).toMatchObject({ status: 'unreachable', noPdfReader: true });
    expect(second.alert.unreachable).toBe(0);
    expect(sent).toHaveLength(0);
  });

  it('the message is plain counts', () => {
    const m = watchAlertMessage({ counts: { changed: 2, unreachable: 0, due: 3, prices: 1 }, publicUrl: ORIGIN, to: 'a@b.test' });
    expect(m.subject).toBe('Rakam bekçisi: 2 değişmiş, 3 süresi dolan veya yaklaşan rakam');
    expect(m.text).toContain('45 gün içinde biten veya bitmiş okul fiyat listesi: 1');
  });
});

describe('panel: Değişen rakamlar', () => {
  const get = (path: string, cookie = '') => new Request(`${ORIGIN}${path}`, { headers: cookie ? { cookie } : {} });
  const post = (path: string, fields: [string, string][], cookie = '') =>
    new Request(`${ORIGIN}${path}`, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded', origin: ORIGIN, ...(cookie ? { cookie } : {}) }, body: new URLSearchParams(fields).toString() });
  async function login(app: any) {
    const res = await app(post('/yonetim/giris/', [['email', 'admin@campusglobal.local'], ['password', PASSWORD]]), { ip: '10.0.0.9' });
    const cookie = String(res.headers.get('set-cookie')).split(';')[0];
    const html = await (await app(get('/yonetim/rakamlar/', cookie))).text();
    const csrf = /name="csrf" value="([^"]+)"/.exec(html)![1];
    return { cookie, csrf, html };
  }

  it('needs a login, links from the nav, and says when no run happened yet', async () => {
    const { db, config } = setup();
    const app = createApp({ db, config });
    expect((await app(get('/yonetim/rakamlar/'))).status).toBe(303);
    const { html } = await login(app);
    expect(html).toContain('<h1>Değişen rakamlar</h1>');
    expect(html).toContain('href="/yonetim/rakamlar/" aria-current="page"');
    expect(html).toContain('href="/yonetim/basvurular/"');
    expect(html).toContain('Henüz tamamlanmış bir kontrol yok');
  });

  it('shows the last run: changed (page link, old value, quote, excerpt, source), unreachable, due and price lists', async () => {
    const { db, config, ctx } = setup();
    await runWatchJob(ctx, 'schedule');
    const app = createApp({ db, config, now: ctx.now });
    const { html } = await login(app);
    expect(html).toContain('Kaynakta değişmiş görünen rakamlar (1)');
    expect(html).toContain('href="/ulkeler/almanya/demo/"');
    expect(html).toContain('<b>13,90 euro</b>');
    expect(html).toContain(QUOTE);
    expect(html).toContain('14,60 Euro');
    expect(html).toContain('href="https://www.bmas.de/changed"');
    expect(html).toContain('Kaynağına ulaşılamayan rakamlar (1)');
    expect(html).toContain('Site isteği reddetti (HTTP 403)');
    expect(html).toContain('Süresi dolan veya yaklaşan rakamlar (1)');
    expect(html).toContain('2026-11-20 tarihinde bitiyor (7 gün)');
    expect(html).toContain('Biten veya 45 gün içinde bitecek fiyat listeleri (1)');
    expect(html.indexOf('Kaynakta değişmiş')).toBeLessThan(html.indexOf('Kaynağına ulaşılamayan'));
    expect(html.indexOf('Kaynağına ulaşılamayan')).toBeLessThan(html.indexOf('Süresi dolan veya yaklaşan rakamlar ('));
  });

  it('a source checked by hand ("elle kontrol") is not fetched, never e-mails, and is listed once per source in the panel', async () => {
    const manual = { mode: 'manual', reason: 'Site otomatik istekleri engelliyor' };
    const m = { builtAt: 'x', facts: [fact('ok', 'https://www.bmas.de/ok'), fact('m1', 'https://www.daad.de/m', { watch: manual }), fact('m2', 'https://www.daad.de/m', { watch: manual })], priceSheets: [] };
    const { db, config, ctx, sent, calls, clock } = setup({}, { manifest: m });
    const first = await runWatchJob(ctx, 'schedule');
    clock.now = new Date('2026-11-20T06:00:00Z');
    const second = await runWatchJob(ctx, 'schedule');
    expect(calls.some((u) => u.includes('daad.de'))).toBe(false);
    expect(first.counts).toMatchObject({ manual: 2, manualSources: 1, changed: 0, unreachable: 0 });
    expect(second.alert).toEqual({ changed: 0, unreachable: 0, due: 0, prices: 0, pricesMissing: 0, newYear: 0 });
    expect(sent).toHaveLength(0);
    expect(runItems(db, second.runId).map((i: any) => i.status)).toEqual(['manual', 'manual']);
    const app = createApp({ db, config, now: ctx.now });
    const { html } = await login(app);
    expect(html).toContain('Elle kontrol edilecek kaynaklar (1 kaynak, 2 rakam)');
    expect(html).toContain('Site otomatik istekleri engelliyor');
    expect(html).toContain('Kaynakta değişmiş görünen rakamlar (0)');
  });

  it('"Düzeltildi" hides the item in this run; "Yoksay (bu hafta)" also keeps it out of the next run and its e-mail; both need CSRF', async () => {
    const { db, config, ctx, sent, clock } = setup();
    const first = await runWatchJob(ctx, 'schedule');
    const app = createApp({ db, config, now: ctx.now });
    const { cookie, csrf } = await login(app);
    const rows = runItems(db, first.runId);
    const changedRow = rows.find((i: any) => i.itemId === 'fact:demo.changed');
    const dueRow = rows.find((i: any) => i.itemId === 'fact:demo.due');
    const priceRow = rows.find((i: any) => i.itemId === 'price:x-dublin');

    expect((await app(post('/yonetim/rakamlar/isaretle/', [['satir', String(changedRow.id)], ['islem', 'fixed']], cookie))).status).toBe(403);
    expect(runItems(db, first.runId).find((i: any) => i.id === changedRow.id).handled).toBeNull();

    const fixed = await app(post('/yonetim/rakamlar/isaretle/', [['csrf', csrf], ['satir', String(changedRow.id)], ['islem', 'fixed']], cookie));
    expect(fixed.status).toBe(303);
    for (const id of [dueRow.id, priceRow.id]) await app(post('/yonetim/rakamlar/isaretle/', [['csrf', csrf], ['satir', String(id)], ['islem', 'ignored']], cookie));
    const html = await (await app(get('/yonetim/rakamlar/', cookie))).text();
    expect(html).toContain('Kaynakta değişmiş görünen rakamlar (0)');
    expect(html).toContain('Süresi dolan veya yaklaşan rakamlar (0)');
    expect(html).toContain('İşaretlenenler (3)');

    // Next run within the week: the fixed item is back if the source still differs, the ignored ones stay ignored.
    sent.length = 0;
    clock.now = new Date('2026-11-14T06:00:00Z');
    const second = await runWatchJob(ctx, 'manual');
    const next = runItems(db, second.runId);
    expect(next.find((i: any) => i.itemId === 'fact:demo.changed').handled).toBeNull();
    expect(next.find((i: any) => i.itemId === 'fact:demo.due').handled).toBe('ignored');
    expect(next.find((i: any) => i.itemId === 'price:x-dublin').handled).toBe('ignored');
    // demo.down was already unreachable in the first run: not new, so not in the e-mail again.
    expect(second.alert).toEqual({ changed: 1, unreachable: 0, due: 0, prices: 0, pricesMissing: 0, newYear: 0 });
    // After the week the ignore is over.
    clock.now = new Date('2026-11-21T06:00:00Z');
    const third = await runWatchJob(ctx, 'schedule');
    expect(alertCounts(db, third.runId).due).toBe(1);
  });

  it('"Şimdi kontrol et" only queues (no fetch in the request), and at most once an hour', async () => {
    const { db, config, ctx, calls } = setup();
    const app = createApp({ db, config, now: ctx.now });
    const { cookie, csrf } = await login(app);
    const first = await app(post('/yonetim/rakamlar/simdi-kontrol/', [['csrf', csrf]], cookie));
    expect(first.headers.get('location')).toBe('/yonetim/rakamlar/?m=sirada');
    expect(getMeta(db, 'watch_requested_at')).not.toBeNull();
    expect(calls).toEqual([]);
    expect((db.prepare('SELECT COUNT(*) AS n FROM watch_runs').get() as any).n).toBe(0);
    const queued = await app(post('/yonetim/rakamlar/simdi-kontrol/', [['csrf', csrf]], cookie));
    expect(queued.headers.get('location')).toBe('/yonetim/rakamlar/?m=bekliyor');
    db.prepare('DELETE FROM meta WHERE key = ?').run('watch_requested_at');
    const early = await app(post('/yonetim/rakamlar/simdi-kontrol/', [['csrf', csrf]], cookie));
    expect(early.headers.get('location')).toMatch(/^\/yonetim\/rakamlar\/\?m=erken&sonra=/);
    const html = await (await app(get(String(early.headers.get('location')), cookie))).text();
    expect(html).toContain('Elle kontrol saatte bir yapılabilir');
    expect((await app(post('/yonetim/rakamlar/simdi-kontrol/', [], cookie))).status).toBe(403);
  });
});

describe('price lists ("Fiyat listeleri", scripts/watch/prices.mjs) in the weekly job and the panel', () => {
  const get = (path: string, cookie = '') => new Request(`${ORIGIN}${path}`, { headers: cookie ? { cookie } : {} });
  const post = (path: string, fields: [string, string][], cookie = '') =>
    new Request(`${ORIGIN}${path}`, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded', origin: ORIGIN, ...(cookie ? { cookie } : {}) }, body: new URLSearchParams(fields).toString() });
  async function login(app: any) {
    const res = await app(post('/yonetim/giris/', [['email', 'admin@campusglobal.local'], ['password', PASSWORD]]), { ip: '10.0.0.9' });
    const cookie = String(res.headers.get('set-cookie')).split(';')[0];
    const html = await (await app(get('/yonetim/rakamlar/', cookie))).text();
    const csrf = /name="csrf" value="([^"]+)"/.exec(html)![1];
    return { cookie, csrf, html };
  }
  const table = '<table><tr><td>1-8</td><td>€300</td></tr><tr><td>Materials</td><td>€27.50</td></tr></table>';
  const sheet = (campus: string, pricesUrl: string, over: Record<string, unknown> = {}) => ({
    id: `price:${campus}`,
    campus,
    label: `${campus}: okul fiyat listesi (2026)`,
    pricesUrl,
    pricesChecked: '2026-11-01',
    validUntil: '2027-06-30',
    priceYear: 2026,
    currency: 'EUR',
    pages: [{ path: `/dil-okullari/irlanda/${campus}/`, file: 'x.md' }],
    amounts: [
      { amount: 300, label: 'GE20, 1-8 hafta: haftalık' },
      { amount: 27.5, label: 'Haftalık ücret: Materyal' },
    ],
    ...over,
  });
  const manifestWith = (priceSheets: any[]) => ({ builtAt: 'x', facts: [fact('ok', 'https://www.bmas.de/ok')], priceSheets });

  it('prices-missing and new-year send the e-mail; page-changed, unreadable and manual do not; fingerprints carry over between runs', async () => {
    let body = page(`${table}<p>Exam fee €195</p>`);
    const fetchOver = {
      'https://ok.example/p': () => resp(page(body)),
      'https://missing.example/p': () => resp(page('<p>GE20 €310, materials €27.50</p>')),
      'https://year.example/p': () => resp(page(`<h2>Prices 2027</h2>${table}`)),
      'https://blocked.example/p': () => resp('Forbidden', 403),
    };
    const m = manifestWith([
      sheet('okc', 'https://ok.example/p'),
      sheet('missc', 'https://missing.example/p'),
      sheet('yearc', 'https://year.example/p'),
      sheet('blockc', 'https://blocked.example/p'),
      sheet('handc', 'https://hand.example/p', { watch: { mode: 'manual', reason: 'Görüntü PDF' } }),
    ]);
    const { db, ctx, sent, clock, calls } = setup({}, { manifest: m, fetchOver });
    const first = await runWatchJob(ctx, 'schedule');
    expect(first.alert).toEqual({ changed: 0, unreachable: 0, due: 0, prices: 0, pricesMissing: 1, newYear: 1 });
    expect(sent).toHaveLength(1);
    expect(sent[0].subject).toBe('Rakam bekçisi: 1 fiyat listesinde tutar bulunamadı, 1 okulda yeni yıl listesi');
    expect(sent[0].text).toContain('Tutarlarımızdan biri okulun listesinde bulunamayan kampüs: 1');
    expect(sent[0].text).not.toContain('310');
    expect(calls).not.toContain('https://hand.example/p');
    const rows = runItems(db, first.runId).filter((i: any) => i.kind === 'pricelist');
    expect(rows.map((i: any) => [i.campus, i.status]).sort()).toEqual([
      ['blockc', 'unreadable'],
      ['handc', 'manual'],
      ['missc', 'prices-missing'],
      ['yearc', 'new-year'],
    ]);
    expect(rows.find((i: any) => i.campus === 'missc').missing).toEqual([{ amount: 300, label: 'GE20, 1-8 hafta: haftalık' }]);
    expect(latestRun(db).counts.priceLists).toMatchObject({ total: 5, ok: 1, 'prices-missing': 1, 'new-year': 1, unreadable: 1, manual: 1 });
    expect((db.prepare('SELECT COUNT(*) AS n FROM price_fingerprints').get() as any).n).toBe(3);

    // Week 2: only the ok page changed (an exam fee): page-changed, panel only, no e-mail for it.
    sent.length = 0;
    body = `${table}<p>Exam fee €205</p>`;
    fetchOver['https://missing.example/p'] = () => resp(page(table));
    fetchOver['https://year.example/p'] = () => resp(page(table));
    clock.now = new Date('2026-11-20T06:00:00Z');
    const second = await runWatchJob(ctx, 'schedule');
    const changed = runItems(db, second.runId).find((i: any) => i.campus === 'okc');
    expect(changed.status).toBe('page-changed');
    expect(changed.changes[0]).toMatchObject({ added: ['205'], removed: ['195'] });
    expect(second.alert).toEqual({ changed: 0, unreachable: 0, due: 0, prices: 0, pricesMissing: 0, newYear: 0 });
    expect(sent).toHaveLength(0);
  });

  it('the panel lists each list with our page, the school list, our amount and row label, the new-year snippet and the page change; "Güncellendi" needs CSRF', async () => {
    const fetchOver = {
      'https://missing.example/p': () => resp(page('<p>GE20 €310, materials €27.50</p>')),
      'https://year.example/p': () => resp(page(`<h2>Prices 2027</h2>${table}`)),
    };
    const m = manifestWith([sheet('missc', 'https://missing.example/p'), sheet('yearc', 'https://year.example/p'), sheet('handc', 'https://hand.example/p', { watch: { mode: 'manual', reason: 'Görüntü PDF' } })]);
    const { db, config, ctx, sent, clock } = setup({}, { manifest: m, fetchOver });
    const first = await runWatchJob(ctx, 'schedule');
    const app = createApp({ db, config, now: ctx.now });
    const { cookie, csrf, html } = await login(app);
    expect(html).toContain('Fiyat listeleri (2)');
    expect(html).toContain('href="/dil-okullari/irlanda/missc/"');
    expect(html).toContain('href="https://missing.example/p"');
    expect(html).toContain('<b>300 EUR</b> <span class="muted">GE20, 1-8 hafta: haftalık</span>');
    expect(html).toContain('Prices 2027');
    expect(html).toContain('Güncellendi');
    expect(html).toContain('Okunamayan ve elle kontrol edilen fiyat listeleri (1)');
    expect(html).toContain('Görüntü PDF');
    expect(html.indexOf('Tutar bulunamadı</span>')).toBeLessThan(html.indexOf('Yeni yıl listesi</span>'));

    const row = runItems(db, first.runId).find((i: any) => i.campus === 'missc');
    expect((await app(post('/yonetim/rakamlar/isaretle/', [['satir', String(row.id)], ['islem', 'fixed']], cookie))).status).toBe(403);
    expect((await app(post('/yonetim/rakamlar/isaretle/', [['csrf', csrf], ['satir', String(row.id)], ['islem', 'fixed']], cookie))).status).toBe(303);
    const yearRow = runItems(db, first.runId).find((i: any) => i.campus === 'yearc');
    await app(post('/yonetim/rakamlar/isaretle/', [['csrf', csrf], ['satir', String(yearRow.id)], ['islem', 'ignored']], cookie));
    expect(await (await app(get('/yonetim/rakamlar/', cookie))).text()).toContain('Fiyat listeleri (0)');

    // Ignored for this week: the next run within the week does not mail it again.
    sent.length = 0;
    clock.now = new Date('2026-11-14T06:00:00Z');
    const second = await runWatchJob(ctx, 'manual');
    expect(second.alert.newYear).toBe(0);
    expect(second.alert.pricesMissing).toBe(1);
  });

  it('a manifest without price amounts (an older release) skips the price lists', async () => {
    const { ctx, calls, db } = setup();
    const r = await runWatchJob(ctx, 'schedule');
    expect(calls).not.toContain('https://school.example/prices?lists');
    expect(latestRun(db).counts.priceLists).toBeUndefined();
    expect(r.alert.pricesMissing).toBe(0);
  });
});

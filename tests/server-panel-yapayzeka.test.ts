// Panel screen "Yapay zekâ ile yazı" and its JSON API: the explainer with real averages, the status panel, the start
// form with its guards (switch, key, budget, reserve), the runs list, the run page (claims, sources, draft), approve,
// reject, continue, the settings in the ledger (admin, audited) and the roles. Fixture run folders in a temp repo; the
// builder is not running (jobs are only queued). No model call, no network.
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp } from '../server/app.mjs';
import { hashPassword } from '../server/auth.mjs';
import { getJob, jobView } from '../server/builder/queue.mjs';
import { loadConfig } from '../server/config.mjs';
import { openDb, setMeta } from '../server/db.mjs';
import { createToken, createUser, setPassword } from '../server/users.mjs';
import { openLedger } from '../scripts/engine/ledger.mjs';

const ORIGIN = 'https://campusglobal.test';
const PASSWORD = 'correct horse battery';
const HASH = hashPassword(PASSWORD);
const WAITING = '2026-11-12-fransa-asgari-ucret';
const STOPPED = '2026-11-12-amerika-los-angeles';
const KEY = 'TESTKEY-never-shown-0987654321';

let root: string;
let repo: string;
let ledgerFile: string;

const writeRun = (id: string, files: Record<string, unknown>) => {
  const dir = join(repo, '.engine/runs', id);
  mkdirSync(join(dir, 'sources'), { recursive: true });
  for (const [name, data] of Object.entries(files)) writeFileSync(join(dir, `${name}.json`), JSON.stringify(data));
};

beforeEach(() => {
  vi.spyOn(console, 'log').mockImplementation(() => undefined);
  root = mkdtempSync(join(tmpdir(), 'cg-panel-ai-'));
  repo = join(root, 'repo');
  ledgerFile = join(root, 'data', 'engine.db');
  mkdirSync(repo, { recursive: true });
  writeRun(WAITING, {
    brief: { runId: WAITING, primary: "fransa'da asgari ücret", display: 'Fransa’da asgari ücret', type: 'fresh', path: '/ulkeler/fransa/asgari-ucret/', date: '2026-11-12', volume: 10110, competitor: { url: 'https://rakip.example/blog/fransa' }, competitorTraffic: 23, hub: { path: '/ulkeler/' }, questions: ['fransa da asgari ücret ne kadar'] },
    outline: { angle: 'Öğrenci gözüyle.', sections: [{ heading: 'Asgari ücret ne kadar?', needs: 'Brüt ve net rakamlar.' }], competitor: { headings: [{ level: 2, text: 'Rakip başlığı' }] }, skippedCompetitor: [], researchQuestions: ['What is the SMIC?'], costUsd: 0.05, durationMs: 29000 },
    research: {
      sources: [{ index: 1, url: 'https://www.service-public.gouv.fr/a', host: 'www.service-public.gouv.fr', name: 'Smic | Service Public', via: 'search' }],
      dropped: { hosts: [{ url: 'https://blog.example.com/x', host: 'blog.example.com', reason: 'host blog.example.com is not on the official-host list' }], sources: [], facts: [] },
      facts: [{ key: 'smic-hourly-gross', label: 'Brüt saatlik ücret', value: '12,31 euro', sourceIndex: 1, quote: 'the Smic gross time will amount to €12.31', attested: true }],
      costUsd: 0.13,
      durationMs: 90000,
    },
    draft: { frontmatter: { title: 'Fransa’da asgari ücret | Campus Global', h1: 'Fransa’da asgari ücret 2026' }, body: 'Brüt saatlik ücret {{fact:fransa-asgari-ucret.smic-hourly-gross}} olur.\n', facts: { topic: 'fransa-asgari-ucret', items: [{ key: 'smic-hourly-gross', value: '12,31 euro' }] }, models: { writerVersion: 'gemini-3.8-flash' }, costUsd: 0.12, durationMs: 30000 },
    verify: {
      ok: true,
      claims: 2,
      supported: 1,
      rounds: [
        {
          round: 0,
          deterministic: { errors: [], warnings: ['the body has 611 words'], words: 611 },
          claims: [
            { id: 1, sentence: 'Brüt saatlik ücret {{fact:fransa-asgari-ucret.smic-hourly-gross}} olur.', sourceIndex: 1, outcome: 'supported', votes: [{ verdict: 'SUPPORTED', reason: 'stated', spanFound: true }, { verdict: 'SUPPORTED', reason: 'stated', spanFound: true }] },
            { id: 2, sentence: 'Öğrenciler haftada 20 saat çalışabilir.', sourceIndex: 1, outcome: 'flagged', votes: [{ verdict: 'SUPPORTED', reason: 'ok', spanFound: true }, { verdict: 'NOT_FOUND', reason: 'not in the excerpt', spanFound: false }] },
          ],
        },
      ],
      models: { verifierVersions: ['gemini-3.5-flash-lite'] },
      costUsd: 0.02,
      durationMs: 20000,
    },
    status: { step: 'verify', state: 'done', at: '2026-11-12T10:00:00Z' },
  });
  writeRun(STOPPED, {
    brief: { runId: STOPPED, primary: 'los angeles', display: 'Los Angeles', type: 'city-guide', path: '/ulkeler/amerika/los-angeles/', date: '2026-11-12' },
    outline: { sections: [], costUsd: 0.04, durationMs: 20000 },
    status: { step: 'research', state: 'stopped', message: 'HTTP 402: prepayment credits are depleted', at: '2026-11-12T11:00:00Z' },
  });
});
afterEach(() => {
  rmSync(root, { recursive: true, force: true });
  vi.restoreAllMocks();
  delete process.env.GEMINI_API_KEY;
});

function setup() {
  const db = openDb(':memory:');
  const config = loadConfig({ DB_FILE: ':memory:', DATA_DIR: root, LEAD_MODE: 'db', DEPLOY_ENV: 'production', MAIL_TRANSPORT: 'none', PANEL_PASSWORD_HASH: HASH, PUBLIC_URL: ORIGIN, REPO_DIR: repo, WEB_HOME: join(root, 'web'), ENGINE_DB: ledgerFile });
  const app = createApp({ db, config, now: () => new Date('2026-11-13T09:00:00Z') });
  return { db, app };
}
const get = (path: string, cookie = '', headers: Record<string, string> = {}) => new Request(`${ORIGIN}${path}`, { headers: { ...(cookie ? { cookie } : {}), ...headers } });
const postForm = (path: string, fields: [string, string][], cookie: string) => new Request(`${ORIGIN}${path}`, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded', origin: ORIGIN, cookie }, body: new URLSearchParams(fields).toString() });
const postJson = (path: string, body: unknown, headers: Record<string, string>) => new Request(`${ORIGIN}${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json', origin: ORIGIN, ...headers }, body: JSON.stringify(body) });

async function login(app: any, email = 'admin@campusglobal.local', password = PASSWORD) {
  const res = await app(new Request(`${ORIGIN}/yonetim/giris/`, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded', origin: ORIGIN }, body: `email=${encodeURIComponent(email)}&password=${encodeURIComponent(password)}` }), { ip: '10.0.0.1' });
  const cookie = String(res.headers.get('set-cookie')).split(';')[0];
  const me = await (await app(get('/yonetim/api/v1/me', cookie))).json();
  return { cookie, csrf: me.csrf as string };
}
async function loginAs(app: any, db: any, role: string) {
  await app(get('/yonetim/giris/'));
  const { user } = createUser(db, { name: `${role} kişi`, email: `${role}@example.org`, role });
  setPassword(db, user.id, 'a long enough password', { mustChange: false });
  return login(app, `${role}@example.org`, 'a long enough password');
}
const enable = (on = true) => {
  const l = openLedger(ledgerFile);
  l.setSetting('enabled', on, 'test');
  l.close();
};
const topics = (db: any) =>
  setMeta(db, 'engine_topics', JSON.stringify({ at: '2026-11-13T08:00:00Z', default: 'fransa-da-asgari-ucret', topics: [{ id: 'fransa-da-asgari-ucret', topic: 'Fransa’da asgari ücret', type: 'fresh', path: '/ulkeler/fransa/asgari-ucret/', volume: 10110, traffic: 23, rank: 1 }, { id: 'kanada-vize', topic: 'Kanada vize', type: 'fresh', path: '/ulkeler/kanada/vize/', volume: 5000, traffic: 40, rank: 2 }] }));

describe('panel Yapay zekâ ile yazı', () => {
  it('explains the seven steps with the pinned models and real averages, and shows why a run cannot start', async () => {
    const { app } = setup();
    const { cookie } = await login(app);
    const res = await app(get('/yonetim/yapay-zeka/', cookie));
    expect(res.status).toBe(200);
    const page = await res.text();
    expect(page).toContain('href="/yonetim/yapay-zeka/" aria-current="page"');
    for (const label of ['Konu seçimi', 'Plan', 'Kaynak toplama', 'Yazım', 'Kontrol', 'Senin onayın', 'Yayın']) expect(page).toContain(label);
    expect(page).toContain('gemini-3.8-flash');
    expect(page).toContain('gemini-3.5-flash-lite');
    // Real averages from the fixture run files: outline (0.05 + 0.04) / 2, research 0.13 from one run.
    expect(page).toContain('Ortalama 0,05 USD · 25 sn (2 yazıdan)');
    expect(page).toContain('Ortalama 0,13 USD · 1 dk 30 sn (1 yazıdan)');
    expect(page).toMatch(/Ortalama[^<]*yayından|Henüz veri yok/);
    expect(page).toContain('Motor: <b class="warn">kapalı</b>');
    expect(page).toContain('Motor kapalı.');
    expect(page).toContain('Derleyiciden henüz bilgi gelmedi');
    expect(page).toMatch(/<button class="btn" disabled>Yazıyı başlat<\/button>/);
    expect(page).toContain('Fransa’da asgari ücret');
    expect(page).toContain('Onayını bekliyor');
    expect(page).toContain('Kaynak toplama durdu');
    expect(page).not.toContain(String.fromCharCode(0x2014));
  });

  it('the admin switches the engine on in the ledger, audited; bad values are refused; an editor may not', async () => {
    const { app, db } = setup();
    const { cookie, csrf } = await login(app);
    const ok = await app(postForm('/yonetim/yapay-zeka/ayarlar/', [['csrf', csrf], ['enabled', '1'], ['monthlyNewPageCap', '3'], ['maxUsdPerRun', '1,5']], cookie));
    expect(ok.status).toBe(303);
    const l = openLedger(ledgerFile);
    expect(l.getSettings()).toEqual({ enabled: true, monthlyNewPageCap: 3, maxUsdPerRun: 1.5 });
    l.close();
    const rows = db.prepare("SELECT detail, actor FROM audit WHERE action = 'engine_setting' ORDER BY id").all();
    expect(rows.map((r: any) => JSON.parse(r.detail).key)).toEqual(['enabled', 'monthlyNewPageCap', 'maxUsdPerRun']);
    expect(rows[0].actor).toContain('admin@campusglobal.local');
    const bad = await app(postForm('/yonetim/yapay-zeka/ayarlar/', [['csrf', csrf], ['enabled', '1'], ['monthlyNewPageCap', '11'], ['maxUsdPerRun', '1']], cookie));
    expect(bad.status).toBe(422);
    expect(await bad.text()).toContain('monthlyNewPageCap must be a whole number from 0 to 10');
    const editor = await loginAs(app, db, 'editor');
    const denied = await app(postForm('/yonetim/yapay-zeka/ayarlar/', [['csrf', editor.csrf], ['enabled', '1']], editor.cookie));
    expect(denied.status).toBe(403);
    const kayit = await (await app(get('/yonetim/kayitlar/?tur=motor', cookie))).text();
    expect(kayit).toContain('Yazı motoru ayarı değişti');
  });

  it('starts a run as a builder job only when the switch, the key and the budget allow it', async () => {
    const { app, db } = setup();
    const { cookie, csrf } = await login(app);
    topics(db);
    const blocked = await app(postJson('/yonetim/api/v1/yapay-zeka/baslat', { topic: 'kanada-vize' }, { cookie, 'X-CSRF-Token': csrf }));
    expect(blocked.status).toBe(409);
    expect((await blocked.json()).blockers.map((b: any) => b.code)).toEqual(['disabled', 'no_key']);
    enable();
    setMeta(db, 'engine_key_configured', '1');
    const page = await (await app(get('/yonetim/yapay-zeka/', cookie))).text();
    expect(page).toContain('<button class="btn">Yazıyı başlat</button>');
    // The topic with a run already waiting is offered but not selectable; the next free one is preselected.
    expect(page).toMatch(/<option value="fransa-da-asgari-ucret" disabled>[^<]*motorun seçimi · zaten bir çalışması var/);
    expect(page).toContain('<option value="kanada-vize" selected>');
    const dup = await app(postForm('/yonetim/yapay-zeka/baslat/', [['csrf', csrf], ['topic', 'fransa-da-asgari-ucret']], cookie));
    expect(dup.status).toBe(409);
    const res = await app(postForm('/yonetim/yapay-zeka/baslat/', [['csrf', csrf], ['topic', 'kanada-vize'], ['type', '']], cookie));
    expect(res.status).toBe(303);
    const job = jobView(db.prepare("SELECT * FROM jobs WHERE type = 'engine-step'").get(), { withPayload: true }) as any;
    expect(job.payload).toEqual({ step: 'pick', topic: 'kanada-vize', type: null, chain: true, releaseReserve: false });
    expect(job.author.email).toBe('admin@campusglobal.local');
    const after = await (await app(get('/yonetim/yapay-zeka/', cookie))).text();
    expect(after).toContain('Konu seçimi sırada');
    expect(after).toContain('<meta http-equiv="refresh" content="5">');
  });

  it('past USD 16 only a separate, confirmed reserve release by a logged-in admin starts a run', async () => {
    const { app, db } = setup();
    const { cookie, csrf } = await login(app);
    topics(db);
    enable();
    setMeta(db, 'engine_key_configured', '1');
    const l = openLedger(ledgerFile, { now: () => new Date('2026-11-13T09:00:00Z') });
    l.recordCall({ runId: 'x', step: 'write', model: 'gemini-3.8-flash', costUsd: 16.4, worstCaseUsd: 17 });
    l.close();
    const page = await (await app(get('/yonetim/yapay-zeka/', cookie))).text();
    expect(page).toContain('Bu ayın 16 USD sınırı doldu');
    expect(page).toContain('Yedek bütçeyi aç (son 4 USD)');
    const noConfirm = await app(postForm('/yonetim/yapay-zeka/baslat/', [['csrf', csrf], ['topic', 'kanada-vize'], ['reserve', '1']], cookie));
    expect(noConfirm.status).toBe(422);
    const { token } = createToken(db, { name: 'bot', role: 'admin' });
    const viaToken = await app(postJson('/yonetim/api/v1/yapay-zeka/baslat', { topic: 'kanada-vize', releaseReserve: true, reserveConfirmed: true }, { authorization: `Bearer ${token}` }));
    expect(viaToken.status).toBe(403);
    const ok = await app(postForm('/yonetim/yapay-zeka/baslat/', [['csrf', csrf], ['topic', 'kanada-vize'], ['reserve', '1'], ['reserve_ok', '1']], cookie));
    expect(ok.status).toBe(303);
    const job = jobView(db.prepare("SELECT * FROM jobs WHERE type = 'engine-step'").get(), { withPayload: true }) as any;
    expect(job.payload.releaseReserve).toBe(true);
    expect((db.prepare("SELECT COUNT(*) AS n FROM audit WHERE action = 'engine_reserve'").get() as any).n).toBe(1);
  });

  it('the run page shows every step: brief, sources kept and dropped, facts, the draft with figures, claims in Turkish', async () => {
    const { app, db } = setup();
    const viewer = await loginAs(app, db, 'viewer');
    const res = await app(get(`/yonetim/yapay-zeka/calisma/${WAITING}/`, viewer.cookie));
    expect(res.status).toBe(200);
    const page = await res.text();
    expect(page).toContain('Fransa’da asgari ücret');
    expect(page).toContain('Onayını bekliyor');
    expect(page).toContain('www.service-public.gouv.fr');
    expect(page).toContain('blog.example.com');
    expect(page).toContain('is not on the official-host list');
    expect(page).toContain('birebir var');
    expect(page).toContain('<span class="tok" title="fransa-asgari-ucret.smic-hourly-gross">12,31 euro</span>');
    expect(page).toContain('data-facts="{&quot;fransa-asgari-ucret.smic-hourly-gross&quot;:&quot;12,31 euro&quot;}"');
    expect(page).toContain('/yonetim/static/editor.js');
    expect(page).toContain('Kaynakta var');
    expect(page).toContain('Kaynakta yok');
    expect(page).toContain('Oylar ayrıştı, sana soruluyor');
    expect(page).toContain('Toplam');
    expect(page).toContain('0,32 USD');
    // A viewer sees no action.
    expect(page).not.toContain('Onayla ve yayınla');
    expect(page).not.toContain('/reddet/');
    const api = await (await app(get(`/yonetim/api/v1/yapay-zeka/calismalar/${WAITING}`, viewer.cookie))).json();
    expect(api.stage).toBe('waiting');
    expect(api.next).toEqual({ kind: 'approve' });
    expect(api.verify.claims.map((c: any) => c.outcome)).toEqual(['supported', 'flagged']);
    expect((await app(get('/yonetim/yapay-zeka/calisma/yok-boyle-bir-calisma/', viewer.cookie))).status).toBe(404);
  });

  it('an editor approves or rejects a waiting draft (jobs for the builder); a reason is required', async () => {
    const { app, db } = setup();
    enable();
    const editor = await loginAs(app, db, 'editor');
    const page = await (await app(get(`/yonetim/yapay-zeka/calisma/${WAITING}/`, editor.cookie))).text();
    expect(page).toContain('<button class="btn">Onayla ve yayınla</button>');
    const noReason = await app(postForm(`/yonetim/yapay-zeka/calisma/${WAITING}/reddet/`, [['csrf', editor.csrf], ['reason', '  ']], editor.cookie));
    expect(noReason.status).toBe(422);
    const ok = await app(postForm(`/yonetim/yapay-zeka/calisma/${WAITING}/onayla/`, [['csrf', editor.csrf]], editor.cookie));
    expect(ok.status).toBe(303);
    const job = jobView(db.prepare("SELECT * FROM jobs WHERE type = 'engine-approve'").get(), { withPayload: true }) as any;
    expect(job).toMatchObject({ target: `engine:${WAITING}`, payload: { runId: WAITING }, author: { name: 'editor kişi' } });
    // While its job is queued, the run takes no other action.
    const busy = await app(postJson(`/yonetim/api/v1/yapay-zeka/calismalar/${WAITING}/reddet`, { reason: 'zayıf' }, { cookie: editor.cookie, 'X-CSRF-Token': editor.csrf }));
    expect(busy.status).toBe(409);
    db.prepare("UPDATE jobs SET status = 'cancelled'").run();
    const rej = await app(postJson(`/yonetim/api/v1/yapay-zeka/calismalar/${WAITING}/reddet`, { reason: 'konu zayıf' }, { cookie: editor.cookie, 'X-CSRF-Token': editor.csrf }));
    expect(rej.status).toBe(202);
    expect((jobView(getJob(db, (await rej.json()).job.id), { withPayload: true }) as any).payload).toEqual({ runId: WAITING, reason: 'konu zayıf' });
    // An editor may not start or continue runs (they spend money).
    const cont = await app(postForm(`/yonetim/yapay-zeka/calisma/${STOPPED}/devam/`, [['csrf', editor.csrf]], editor.cookie));
    expect(cont.status).toBe(403);
  });

  it('the admin retries a stopped step; the chain goes on from there', async () => {
    const { app, db } = setup();
    enable();
    setMeta(db, 'engine_key_configured', '1');
    const { cookie, csrf } = await login(app);
    const page = await (await app(get(`/yonetim/yapay-zeka/calisma/${STOPPED}/`, cookie))).text();
    expect(page).toContain('Kaynak toplama adımında durdu.');
    expect(page).toContain('HTTP 402');
    expect(page).toContain('Tekrar dene: Kaynak toplama');
    const res = await app(postForm(`/yonetim/yapay-zeka/calisma/${STOPPED}/devam/`, [['csrf', csrf]], cookie));
    expect(res.status).toBe(303);
    const job = jobView(db.prepare("SELECT * FROM jobs WHERE type = 'engine-step'").get(), { withPayload: true }) as any;
    expect(job.payload).toEqual({ step: 'research', runId: STOPPED, chain: true, releaseReserve: false });
    // A run that already spent its per-run cap is not sent to the builder: it would stop at its first call.
    db.prepare("UPDATE jobs SET status = 'failed'").run();
    const l = openLedger(ledgerFile);
    l.setSetting('maxUsdPerRun', 0.03, 'test');
    l.close();
    const capped = await app(postJson(`/yonetim/api/v1/yapay-zeka/calismalar/${STOPPED}/devam`, {}, { cookie, 'X-CSRF-Token': csrf }));
    expect(capped.status).toBe(409);
    expect((await capped.json()).blockers.map((b: any) => b.code)).toEqual(['run_cap']);
  });

  it('the API gives the same data; the model key never appears in any response', async () => {
    process.env.GEMINI_API_KEY = KEY;
    const { app, db } = setup();
    topics(db);
    const { cookie } = await login(app);
    const res = await app(get('/yonetim/api/v1/yapay-zeka', cookie));
    const text = await res.text();
    expect(text).not.toContain(KEY);
    const o = JSON.parse(text);
    expect(o).toMatchObject({ ok: true, enabled: false, keyConfigured: null, canStart: false, budget: { spentUsd: 0, engineLimitUsd: 16, capUsd: 20, reserveUsd: 4, newPageCap: 4 } });
    expect(o.steps.map((s: any) => s.id)).toEqual(['pick', 'outline', 'research', 'write', 'verify', 'review', 'publish']);
    expect(o.steps.find((s: any) => s.id === 'write').model).toBe('gemini-3.8-flash');
    expect(o.runs.map((r: any) => r.runId)).toEqual([WAITING, STOPPED]);
    const t = await (await app(get('/yonetim/api/v1/yapay-zeka/konular?type=fresh', cookie))).json();
    expect(t.topics).toHaveLength(2);
    for (const path of ['/yonetim/yapay-zeka/', `/yonetim/yapay-zeka/calisma/${WAITING}/`, `/yonetim/api/v1/yapay-zeka/calismalar/${WAITING}`]) expect(await (await app(get(path, cookie))).text()).not.toContain(KEY);
  });
});

// Panel v2 accounts: the first admin from PANEL_PASSWORD_HASH, e-mail login, one-time passwords, roles on every route,
// API tokens (Bearer on /yonetim/api/v1/* only), the audit screen (Kayıtlar) and Ayarlar (no secrets, safe switches).
// In-memory SQLite, no network.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp } from '../server/app.mjs';
import { hashPassword } from '../server/auth.mjs';
import { loadConfig } from '../server/config.mjs';
import { getMeta, openDb } from '../server/db.mjs';
import { MODULES } from '../server/panel.mjs';
import { createUser, lockoutProblem, getUserByEmail } from '../server/users.mjs';

const ORIGIN = 'https://campusglobal.test';
const PASSWORD = 'correct horse battery';
const HASH = hashPassword(PASSWORD);
const ADMIN = 'admin@campusglobal.local';

function setup(extra: Record<string, string> = {}) {
  const db = openDb(':memory:');
  const config = loadConfig({ DB_FILE: ':memory:', DATA_DIR: '/tmp/cg-test-unused', LEAD_MODE: 'db', DEPLOY_ENV: 'production', MAIL_TRANSPORT: 'none', PANEL_PASSWORD_HASH: HASH, PUBLIC_URL: ORIGIN, ...extra });
  const app = createApp({ db, config });
  return { db, app, config };
}
const get = (path: string, headers: Record<string, string> = {}) => new Request(`${ORIGIN}${path}`, { headers });
const form = (path: string, fields: [string, string][], cookie = '') =>
  new Request(`${ORIGIN}${path}`, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded', origin: ORIGIN, ...(cookie ? { cookie } : {}) }, body: new URLSearchParams(fields).toString() });
const postJson = (path: string, body: unknown, headers: Record<string, string> = {}) =>
  new Request(`${ORIGIN}${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json', origin: ORIGIN, ...headers }, body: JSON.stringify(body) });

async function login(app: any, email = ADMIN, password = PASSWORD, ip = '10.0.0.1') {
  const res = await app(form('/yonetim/giris/', [['email', email], ['password', password]]), { ip });
  const cookie = String(res.headers.get('set-cookie') ?? '').split(';')[0];
  const me = res.status === 303 ? await (await app(get('/yonetim/api/v1/me', { cookie }))).json() : null;
  return { res, cookie, csrf: me?.csrf as string, me };
}

beforeEach(() => {
  vi.spyOn(console, 'log').mockImplementation(() => undefined);
});
afterEach(() => vi.restoreAllMocks());

describe('panel accounts', () => {
  it('the old PANEL_PASSWORD_HASH becomes the first admin; login is e-mail + password', async () => {
    const { app, db } = setup();
    const wrongMail = await login(app, 'someone@campusglobal.local');
    expect(wrongMail.res.status).toBe(401);
    expect(await wrongMail.res.text()).toContain('E-posta ya da şifre hatalı.');
    const { res, me } = await login(app);
    expect(res.status).toBe(303);
    expect(me.user).toMatchObject({ name: 'Yönetici', email: ADMIN, role: 'admin', via: 'session' });
    expect(getUserByEmail(db, ADMIN).last_login_at).toBeTruthy();
    // The hash seeds only an empty table: a later change of PANEL_PASSWORD_HASH does not add or alter anyone.
    expect((db.prepare('SELECT COUNT(*) AS n FROM users').get() as any).n).toBe(1);
  });

  it('an added user gets a one-time password, must change it, then sees only what the role allows', async () => {
    const { app, db } = setup();
    const admin = await login(app);
    const add = await app(form('/yonetim/kullanicilar/ekle/', [['csrf', admin.csrf], ['name', 'Ece Editör'], ['email', 'Ece@Example.org'], ['role', 'editor']], admin.cookie));
    expect(add.status).toBe(200);
    const page = await add.text();
    const oneTime = /<p class="secret">([^<]+)<\/p>/.exec(page)![1];
    expect(oneTime).toMatch(/^[a-z2-9]{4}(-[a-z2-9]{4}){3}$/);
    expect(getUserByEmail(db, 'ece@example.org')).toMatchObject({ role: 'editor', must_change: 1 });
    const ece = await login(app, 'ece@example.org', oneTime);
    expect(ece.res.headers.get('location')).toBe('/yonetim/hesabim/');
    expect((await app(get('/yonetim/eksikler/', { cookie: ece.cookie }))).headers.get('location')).toBe('/yonetim/hesabim/');
    expect((await app(get('/yonetim/api/v1/eksikler', { cookie: ece.cookie }))).status).toBe(403);
    const bad = await app(form('/yonetim/hesabim/', [['csrf', ece.csrf], ['current', oneTime], ['new', 'kısa'], ['repeat', 'kısa']], ece.cookie));
    expect(bad.status).toBe(422);
    const ok = await app(form('/yonetim/hesabim/', [['csrf', ece.csrf], ['current', oneTime], ['new', 'ece-yeni-sifre-1'], ['repeat', 'ece-yeni-sifre-1']], ece.cookie));
    expect(ok.status).toBe(200);
    expect(getUserByEmail(db, 'ece@example.org').must_change).toBe(0);
    expect((await app(get('/yonetim/eksikler/', { cookie: ece.cookie }))).status).toBe(200);
    expect((await app(get('/yonetim/basvurular/', { cookie: ece.cookie }))).status).toBe(403);
    expect((await app(get('/yonetim/kullanicilar/', { cookie: ece.cookie }))).status).toBe(403);
    const nav = await (await app(get('/yonetim/api/v1/me', { cookie: ece.cookie }))).json();
    expect(nav.nav.map((n: any) => n.label)).toEqual(['Değişen rakamlar', 'İçerik', 'Yapay zekâ ile yazı', 'Eksikler']);
  });

  it('disabling a user ends their session; the last active admin cannot be demoted or disabled', async () => {
    const { app, db } = setup();
    const admin = await login(app);
    const { user, password } = createUser(db, { name: 'İzzet', email: 'izzet@example.org', role: 'viewer' });
    db.prepare('UPDATE users SET must_change = 0 WHERE id = ?').run(user.id);
    const viewer = await login(app, 'izzet@example.org', password);
    expect((await app(get('/yonetim/rakamlar/', { cookie: viewer.cookie }))).status).toBe(200);
    const off = await app(form('/yonetim/kullanicilar/guncelle/', [['csrf', admin.csrf], ['id', String(user.id)], ['islem', 'kapat']], admin.cookie));
    expect(await off.text()).toContain('hesap kapatıldı');
    expect((await app(get('/yonetim/rakamlar/', { cookie: viewer.cookie }))).headers.get('location')).toBe('/yonetim/giris/');
    expect((await login(app, 'izzet@example.org', password, '10.0.0.2')).res.status).toBe(401);
    const self = await app(form('/yonetim/kullanicilar/guncelle/', [['csrf', admin.csrf], ['id', String(admin.me.user.id)], ['islem', 'kapat']], admin.cookie));
    expect(self.status).toBe(422);
    expect(lockoutProblem(db, getUserByEmail(db, ADMIN), { role: 'editor' })).toContain('En az bir etkin yönetici');
  });

  it('every POST route that changes something is closed to the viewer role', () => {
    const readOnlyPosts = new Set(['/yonetim/api/v1/icerik/dogrula', '/yonetim/hesabim/', '/yonetim/api/v1/hesabim/sifre']);
    for (const mod of MODULES) {
      for (const r of mod.routes as any[]) {
        if (r.method !== 'POST' || readOnlyPosts.has(String(r.path))) continue;
        expect(r.roles, `${mod.id} ${r.path}`).toBeTruthy();
        expect(r.roles.includes('viewer'), `${mod.id} ${r.path}`).toBe(false);
      }
    }
  });

  it('the phone layout folds the nav behind a Menü toggle and links Hesabım', async () => {
    const { app } = setup();
    const { cookie } = await login(app);
    const page = await (await app(get('/yonetim/kayitlar/', { cookie }))).text();
    expect(page).toContain('id="nav-toggle"');
    expect(page).toContain('href="/yonetim/hesabim/"');
    expect(page).toContain('.nav-toggle:checked~nav.tabs{display:flex}');
  });
});

describe('API tokens', () => {
  it('created once, hashed, Bearer on the API only, own role, no token-minting, revocable', async () => {
    const { app, db } = setup();
    const admin = await login(app);
    const created = await app(postJson('/yonetim/api/v1/anahtarlar', { name: 'yeni panel', role: 'editor' }, { cookie: admin.cookie, 'X-CSRF-Token': admin.csrf }));
    expect(created.status).toBe(201);
    const { token, tokenInfo } = await created.json();
    expect(token).toMatch(/^cgp_[\w-]{40,}$/);
    expect(JSON.stringify(db.prepare('SELECT * FROM api_tokens').all())).not.toContain(token);
    const bearer = { authorization: `Bearer ${token}` };
    const me = await (await app(get('/yonetim/api/v1/me', bearer))).json();
    expect(me.user).toMatchObject({ role: 'editor', via: 'token', name: 'API: yeni panel' });
    expect(me.csrf).toBeNull();
    expect((await app(get('/yonetim/rakamlar/', bearer))).headers.get('location')).toBe('/yonetim/giris/');
    expect((await app(get('/yonetim/api/v1/basvurular', bearer))).status).toBe(403);
    const write = await app(postJson('/yonetim/api/v1/eksikler/geri-al', { id: 'x:y' }, bearer));
    expect(write.status).toBe(200);
    expect((await app(postJson('/yonetim/api/v1/anahtarlar', { name: 'b', role: 'admin' }, bearer))).status).toBe(403);
    const list = await (await app(get('/yonetim/api/v1/anahtarlar', { cookie: admin.cookie }))).json();
    expect(list.tokens[0]).toMatchObject({ id: tokenInfo.id, prefix: token.slice(0, 10) });
    expect(list.tokens[0].lastUsedAt).toBeTruthy();
    expect((await app(postJson(`/yonetim/api/v1/anahtarlar/${tokenInfo.id}/iptal`, {}, { cookie: admin.cookie, 'X-CSRF-Token': admin.csrf }))).status).toBe(200);
    const gone = await app(get('/yonetim/api/v1/me', bearer));
    expect(gone.status).toBe(401);
    expect((await gone.json()).error).toBe('bad_token');
  });
});

describe('Kayıtlar and Ayarlar', () => {
  it('records who did what, filters by person and type, exports CSV', async () => {
    const { app } = setup();
    await login(app, ADMIN, 'yanlis-sifre-1');
    const admin = await login(app);
    await app(form('/yonetim/kullanicilar/ekle/', [['csrf', admin.csrf], ['name', 'Ece'], ['email', 'ece@example.org'], ['role', 'viewer']], admin.cookie));
    await app(form('/yonetim/ayarlar/anahtar/', [['csrf', admin.csrf], ['key', 'watch_paused'], ['value', '1']], admin.cookie));
    const all = await (await app(get('/yonetim/api/v1/kayitlar', { cookie: admin.cookie }))).json();
    const actions = all.entries.map((e: any) => e.action);
    expect(actions).toEqual(expect.arrayContaining(['user_bootstrap', 'login_failed', 'login', 'user_add', 'setting']));
    expect(all.entries.find((e: any) => e.action === 'user_add')).toMatchObject({ actor: `Yönetici <${ADMIN}>`, detail: 'user: ece@example.org, role: viewer' });
    const mine = await (await app(get(`/yonetim/api/v1/kayitlar?kisi=${encodeURIComponent(ADMIN)}&tur=kullanici`, { cookie: admin.cookie }))).json();
    expect(mine.entries.map((e: any) => e.action)).toEqual(['user_add']);
    const csv = await app(get('/yonetim/kayitlar/indir/?tur=giris', { cookie: admin.cookie }));
    expect(csv.headers.get('content-type')).toContain('text/csv');
    const bytes = new Uint8Array(await csv.clone().arrayBuffer());
    expect([...bytes.slice(0, 3)]).toEqual([0xef, 0xbb, 0xbf]);
    const text = await csv.text();
    expect(text.replace(/^\uFEFF/, '').split('\r\n')[0]).toBe('zaman;zaman_utc;kim;islem;kod;ayrinti;is_no');
    expect(text).toContain('Hatalı giriş denemesi');
    const page = await (await app(get('/yonetim/kayitlar/', { cookie: admin.cookie }))).text();
    expect(page).toContain('Kullanıcı eklendi');
  });

  it('Ayarlar shows the config health without secrets and stores the safe switches', async () => {
    const { app, db } = setup({ SMTP_HOST: 'smtp.secret-host.test', SMTP_USER: 'u', SMTP_PASS: 'super-secret-pass', TURNSTILE_SECRET: 'ts-secret-value', CRM_SECRET: 'crm-secret-value' });
    const admin = await login(app);
    const page = await (await app(get('/yonetim/ayarlar/', { cookie: admin.cookie }))).text();
    expect(page).toContain('Derleyiciyi duraklat');
    for (const secret of ['super-secret-pass', 'ts-secret-value', 'crm-secret-value', 'smtp.secret-host.test', HASH]) expect(page).not.toContain(secret);
    expect(page).toContain('yarım ayarlı');
    await app(form('/yonetim/ayarlar/anahtar/', [['csrf', admin.csrf], ['key', 'builder_paused'], ['value', '1']], admin.cookie));
    expect(getMeta(db, 'builder_paused')).toBe('1');
    expect((await app(form('/yonetim/ayarlar/anahtar/', [['csrf', admin.csrf], ['key', 'PANEL_PASSWORD_HASH'], ['value', '1']], admin.cookie))).status).toBe(400);
    const before = await (await app(get('/yonetim/api/v1/eksikler?bolum=kurulum', { cookie: admin.cookie }))).json();
    const ids = (r: any) => r.sections.flatMap((s: any) => s.items.map((i: any) => i.id));
    expect(ids(before)).toContain('kurulum:search-console');
    await app(postJson('/yonetim/api/v1/ayarlar', { key: 'search_console_verified', value: true }, { cookie: admin.cookie, 'X-CSRF-Token': admin.csrf }));
    const after = await (await app(get('/yonetim/api/v1/eksikler?bolum=kurulum', { cookie: admin.cookie }))).json();
    expect(ids(after)).not.toContain('kurulum:search-console');
    const api = await (await app(get('/yonetim/api/v1/ayarlar', { cookie: admin.cookie }))).json();
    expect(api.toggles).toEqual({ builder_paused: true, watch_paused: false, search_console_verified: true });
  });
});

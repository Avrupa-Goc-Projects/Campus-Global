// Panel /yonetim/ of the self-hosted server: login, session cookie, CSRF, login throttle, the leads
// list with filters, status changes, CSV export and delete by phone. In-memory SQLite, no network.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp } from '../server/app.mjs';
import { loadConfig } from '../server/config.mjs';
import { openDb, getLead } from '../server/db.mjs';
import { hashPassword, verifyPassword } from '../server/auth.mjs';
import { csvCell, localMidnightUtc } from '../server/panel.mjs';

const ORIGIN = 'https://campusglobal.test';
const PASSWORD = 'correct horse battery';
const HASH = hashPassword(PASSWORD);

function setup(extra: Record<string, string> = {}) {
  const db = openDb(':memory:');
  const config = loadConfig({
    DB_FILE: ':memory:',
    DATA_DIR: '/tmp/cg-test-unused',
    LEAD_MODE: 'db',
    DEPLOY_ENV: 'production',
    MAIL_TRANSPORT: 'none',
    PANEL_PASSWORD_HASH: HASH,
    PUBLIC_URL: ORIGIN,
    ...extra,
  });
  const app = createApp({ db, config });
  return { db, app };
}

const lead = (id: string, name: string, phone: string, form = 'lead') =>
  new Request(`${ORIGIN}/api/lead`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ lead_id: id, form, fields: { name, phone }, consent: { kvkk_notice_accepted: true, kvkk_text_version: '2026-11-11' } }),
  });

const get = (path: string, cookie = '') => new Request(`${ORIGIN}${path}`, { headers: cookie ? { cookie } : {} });
const postForm = (path: string, fields: Record<string, string>, cookie = '', origin = ORIGIN) =>
  new Request(`${ORIGIN}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', origin, ...(cookie ? { cookie } : {}) },
    body: new URLSearchParams(fields).toString(),
  });

async function login(app: any, ip = '10.0.0.1') {
  const res = await app(postForm('/yonetim/giris/', { email: 'admin@campusglobal.local', password: PASSWORD }), { ip });
  expect(res.status).toBe(303);
  const cookie = String(res.headers.get('set-cookie')).split(';')[0];
  const page = await (await app(get('/yonetim/basvurular/', cookie))).text();
  const csrf = /name="csrf" value="([^"]+)"/.exec(page)![1];
  return { cookie, csrf, page };
}

beforeEach(() => {
  vi.spyOn(console, 'log').mockImplementation(() => undefined);
});
afterEach(() => vi.restoreAllMocks());

describe('panel auth', () => {
  it('scrypt hash round trip', () => {
    expect(HASH.startsWith('scrypt:16384:8:1:')).toBe(true);
    expect(verifyPassword(PASSWORD, HASH)).toBe(true);
    expect(verifyPassword('wrong', HASH)).toBe(false);
  });

  it('redirects to the login page without a session and never shows leads', async () => {
    const { app } = setup();
    const res = await app(get('/yonetim/basvurular/'));
    expect(res.status).toBe(303);
    expect(res.headers.get('location')).toBe('/yonetim/giris/');
    const csv = await app(get('/yonetim/basvurular.csv'));
    expect(csv.status).toBe(303);
  });

  it('logs in with the right password: HttpOnly SameSite=Strict cookie, Secure on https', async () => {
    const { app } = setup();
    const res = await app(postForm('/yonetim/giris/', { email: 'admin@campusglobal.local', password: PASSWORD }), { ip: '10.0.0.1' });
    const cookie = String(res.headers.get('set-cookie'));
    expect(cookie).toMatch(/^cg_panel=[\w-]{20,};/);
    expect(cookie).toContain('HttpOnly');
    expect(cookie).toContain('SameSite=Strict');
    expect(cookie).toContain('Secure');
    expect(cookie).toContain('Path=/yonetim/');
  });

  it('throttles after 5 failed logins from one IP, even with the right password', async () => {
    const { app } = setup();
    for (let i = 0; i < 5; i++) expect((await app(postForm('/yonetim/giris/', { email: 'admin@campusglobal.local', password: 'nope' }), { ip: '10.9.9.9' })).status).toBe(401);
    expect((await app(postForm('/yonetim/giris/', { email: 'admin@campusglobal.local', password: PASSWORD }), { ip: '10.9.9.9' })).status).toBe(429);
    expect((await app(postForm('/yonetim/giris/', { email: 'admin@campusglobal.local', password: PASSWORD }), { ip: '10.9.9.8' })).status).toBe(303);
  });

  it('refuses a POST without the CSRF token or from another origin', async () => {
    const { app, db } = setup();
    await app(lead('csrf-lead-0001', 'Ayşe Yılmaz', '05321234567'), { ip: '1.1.1.1' });
    const { cookie, csrf } = await login(app);
    expect((await app(postForm('/yonetim/basvurular/durum/', { lead_id: 'csrf-lead-0001', durum: 'handled' }, cookie))).status).toBe(403);
    expect((await app(postForm('/yonetim/basvurular/durum/', { lead_id: 'csrf-lead-0001', durum: 'handled', csrf }, cookie, 'https://evil.test'))).status).toBe(403);
    expect(getLead(db, 'csrf-lead-0001').status).toBe('new');
  });

  it('is closed (503) when no password hash is configured', async () => {
    const { app } = setup({ PANEL_PASSWORD_HASH: '' });
    expect((await app(get('/yonetim/giris/'))).status).toBe(503);
  });
});

describe('panel leads screen', () => {
  it('lists, filters, marks handled and customer, exports CSV and deletes by phone', async () => {
    const { app, db } = setup();
    await app(lead('panel-lead-0001', 'Ayşe Yılmaz', '05321234567'), { ip: '1.1.1.1' });
    await app(lead('panel-lead-0002', 'Mehmet Kaya', '05329998877', 'soru'), { ip: '1.1.1.2' });
    await app(lead('panel-lead-0003', 'Ayşe Yılmaz', '0532 123 45 67', 'calc'), { ip: '1.1.1.3' });
    const { cookie, csrf, page } = await login(app);
    expect(page).toContain('Başvurular');
    expect(page).toContain('0532 123 45 67');
    expect(page).toContain('Mehmet Kaya');
    expect(page).toContain('Son başvuru');
    expect(page).toMatch(/3 kayıt/);
    expect(page).not.toContain(String.fromCharCode(0x2014));

    const filtered = await (await app(get('/yonetim/basvurular/?form=soru', cookie))).text();
    expect(filtered).toContain('Mehmet Kaya');
    expect(filtered).not.toContain('Ayşe Yılmaz');
    const byPhone = await (await app(get('/yonetim/basvurular/?q=05329998877', cookie))).text();
    expect(byPhone).toMatch(/1 kayıt/);

    const mark = await app(postForm('/yonetim/basvurular/durum/', { lead_id: 'panel-lead-0002', durum: 'handled', csrf, geri: '?form=soru' }, cookie));
    expect(mark.status).toBe(303);
    expect(mark.headers.get('location')).toBe('/yonetim/basvurular/?form=soru&m=durum');
    expect(getLead(db, 'panel-lead-0002').status).toBe('handled');
    await app(postForm('/yonetim/basvurular/durum/', { lead_id: 'panel-lead-0001', durum: 'customer', csrf }, cookie));
    expect(getLead(db, 'panel-lead-0001').status).toBe('customer');

    const csv = await app(get('/yonetim/basvurular.csv', cookie));
    expect(csv.headers.get('content-type')).toContain('text/csv');
    const bytes = new Uint8Array(await csv.arrayBuffer());
    expect([...bytes.slice(0, 3)]).toEqual([0xef, 0xbb, 0xbf]);
    const text = new TextDecoder().decode(bytes);
    expect(text.split('\r\n')[0]).toContain('Kayıt no;Tarih;Ad soyad;Telefon');
    expect(text).toContain(';0532 999 88 77;');
    expect(text).toContain('İlgilenildi');

    const confirm = await (await app(postForm('/yonetim/telefonla-sil/', { telefon: '0532 123 45 67', csrf }, cookie))).text();
    expect(confirm).toContain('<b>2</b> kayıt kalıcı olarak silinecek');
    expect(getLead(db, 'panel-lead-0001')).not.toBeNull();
    const done = await (await app(postForm('/yonetim/telefonla-sil/', { telefon: '+905321234567', onay: '1', csrf }, cookie))).text();
    expect(done).toContain('2 kayıt silindi');
    expect(getLead(db, 'panel-lead-0001')).toBeNull();
    expect(getLead(db, 'panel-lead-0003')).toBeNull();
    expect(getLead(db, 'panel-lead-0002')).not.toBeNull();
    const auditRow = db.prepare("SELECT detail FROM audit WHERE action = 'delete_by_phone'").get();
    expect(auditRow!.detail).toBe('{"phone":"+90********67","rows":2}');
  });

  it('logout ends the session', async () => {
    const { app } = setup();
    const { cookie, csrf } = await login(app);
    const out = await app(postForm('/yonetim/cikis/', { csrf }, cookie));
    expect(out.status).toBe(303);
    expect((await app(get('/yonetim/basvurular/', cookie))).status).toBe(303);
  });

  it('escapes stored values in the HTML', async () => {
    const { app } = setup();
    await app(lead('xss-lead-00001', '<script>alert(1)</script>', '05321234567'), { ip: '1.1.1.1' });
    const { page } = await login(app);
    expect(page).not.toContain('<script>alert(1)</script>');
    expect(page).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
  });
});

describe('panel helpers', () => {
  it('csvCell neutralises formulas and quotes separators', () => {
    expect(csvCell('=HYPERLINK("x")')).toBe(`"'=HYPERLINK(""x"")"`);
    expect(csvCell('a;b')).toBe('"a;b"');
    expect(csvCell('+905321234567')).toBe("'+905321234567");
  });

  it('local midnight in Istanbul is 21:00 UTC the day before', () => {
    expect(localMidnightUtc('2026-11-12', 'Europe/Istanbul')!.toISOString()).toBe('2026-11-11T21:00:00.000Z');
  });
});

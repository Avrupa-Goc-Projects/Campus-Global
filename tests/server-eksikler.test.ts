// Panel module "Eksikler" (server/panel/eksikler.mjs) rendered with a fake ctx: counts, filters, items, roles
// (viewer is read-only), "Yoksay" until the item changes, the setup section from config, the JSON API.
// In-memory SQLite, a temp insights file, no network.
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadConfig } from '../server/config.mjs';
import { openDb } from '../server/db.mjs';
import eksikler, { buildModel, listIgnores } from '../server/panel/eksikler.mjs';
import { readBody } from '../server/panel/ui.mjs';
import { makeItem as makeItemJs, SECTIONS, summarize } from '../scripts/panel/item.mjs';

const ORIGIN = 'https://campusglobal.test';
const EM_DASH = String.fromCharCode(0x2014);
// The modules are plain JavaScript; loose types keep the fixtures short.
const makeItem = makeItemJs as unknown as (o: Record<string, unknown>) => any;
const routes = eksikler.routes as any[];

function insights(detail = 'Okul fiyat listeleri.') {
  const items = {
    icerik: [
      makeItem({ id: 'icerik:fiyat-tablosu:/dil-okullari/malta/', section: 'icerik', kind: 'gap-unpublished', severity: 'yüksek', page: '/dil-okullari/malta/', file: 'src/content/pages/dil/malta.md', title: 'Fiyat tablosu bekleniyor: sayfa yayında değil', detail }),
      makeItem({ id: 'icerik:sosyal:cok-sayfa', section: 'icerik', kind: 'gap-many', severity: 'yüksek', title: 'Sosyal hesaplar eksik (2 sayfa)', detail: 'Instagram.', family: 'site', pages: [{ path: '/rehber/a/', file: 'src/content/pages/rehber/a.md' }, { path: '/universite/b/', file: 'src/content/pages/uni/b.md' }] }),
    ],
    sss: [makeItem({ id: 'sss:few:/rehber/a/', section: 'sss', kind: 'faq-few', severity: 'düşük', page: '/rehber/a/', file: 'src/content/pages/rehber/a.md', title: 'Sayfada 1 SSS var (en az 3)', detail: 'Ekle.' })],
    seo: [makeItem({ id: 'seo:orphan:/rehber/c/', section: 'seo', kind: 'orphan', severity: 'yüksek', page: '/rehber/c/', file: 'src/content/pages/rehber/c.md', title: 'Yetim sayfa: hiçbir sayfa bağlantı vermiyor', detail: 'Bağlantı ver.' })],
  };
  const sections = SECTIONS.map((s) => ({ id: s.id, title: s.title, items: items[s.id as keyof typeof items] ?? [] }));
  return { version: 1, generatedAt: '2026-11-13T03:00:00.000Z', today: '2026-11-13', release: { id: '20261113-030000', commit: 'abc1234def', builtAt: null }, inputs: {}, summary: summarize(sections), sections };
}

function setup({ role = 'admin', write = true, env = {} as Record<string, string>, data = insights() } = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'cg-eksikler-'));
  if (write) writeFileSync(join(dir, 'insights.json'), JSON.stringify(data));
  const db = openDb(':memory:');
  const config = loadConfig({ DB_FILE: ':memory:', DATA_DIR: dir, MAIL_TRANSPORT: 'none', PUBLIC_URL: ORIGIN });
  const ctx = { db, config, env, session: { id: 's', csrf: 'csrf-token' }, user: { role, name: 'Test', email: 't@example.org' }, nav: [{ href: '/yonetim/eksikler/', label: 'Eksikler' }], now: () => new Date('2026-11-13T09:00:00Z') };
  return { ctx, dir, db };
}

const route = (method: string, path: string) => routes.find((r: any) => r.method === method && (typeof r.path === 'string' ? r.path === path : r.path.test(path)))!;
const get = async (ctx: any, path: string) => {
  const req = new Request(`${ORIGIN}${path}`);
  return route('GET', new URL(req.url).pathname).handler(ctx, req, ctx.session, null);
};
const post = async (ctx: any, path: string, fields: Record<string, string>) => {
  const req = new Request(`${ORIGIN}${path}`, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(fields).toString() });
  await readBody(req);
  return route('POST', path).handler(ctx, req, ctx.session, null);
};
const postJson = async (ctx: any, path: string, body: unknown) => {
  const req = new Request(`${ORIGIN}${path}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  await readBody(req);
  return route('POST', path).handler(ctx, req, ctx.session, null);
};

describe('Eksikler module', () => {
  it('follows the module contract', () => {
    expect(eksikler.id).toBe('eksikler');
    expect(eksikler.nav[0]).toMatchObject({ href: '/yonetim/eksikler/', roles: ['admin', 'editor', 'viewer'] });
    for (const r of eksikler.routes) expect(r.roles?.length).toBeGreaterThan(0);
    expect(route('POST', '/yonetim/eksikler/yoksay/').roles).toEqual(['admin', 'editor']);
  });

  it('renders counts, sections, items with edit and site links, and the setup gaps of the config', async () => {
    const { ctx } = setup();
    const res = await get(ctx, '/yonetim/eksikler/');
    expect(res.status).toBe(200);
    const page = await res.text();
    expect(page).toContain('<h1>Eksikler</h1>');
    expect(page).toContain('Fiyat tablosu bekleniyor: sayfa yayında değil');
    expect(page).toContain('href="/yonetim/icerik/duzenle?file=src%2Fcontent%2Fpages%2Fdil%2Fmalta.md"');
    expect(page).toContain('href="/dil-okullari/malta/" target="_blank"');
    expect(page).toContain('Yayın: <b>20261113-030000</b>');
    expect(page).toContain('E-posta (SMTP) ayarlı değil'); // kurulum, from config (MAIL_TRANSPORT=none)
    expect(page).toMatch(/<b>\d+<\/b><span>Yüksek önem<\/span>/);
    expect(page).toContain('2 sayfa</summary>');
    expect(page).toContain('action="/yonetim/eksikler/yoksay/"');
    expect(page).not.toContain('<table'); // phone first: cards, no wide tables
    expect(page).not.toContain(EM_DASH);
  });

  it('filters by severity, section and page family', async () => {
    const { ctx } = setup();
    const hi = await (await get(ctx, '/yonetim/eksikler/?onem=d%C3%BC%C5%9F%C3%BCk')).text();
    expect(hi).toContain('Sayfada 1 SSS var');
    expect(hi).not.toContain('Yetim sayfa');
    const sec = await (await get(ctx, '/yonetim/eksikler/?bolum=seo')).text();
    expect(sec).toContain('Yetim sayfa');
    expect(sec).not.toContain('<h2 id="icerik">');
    const fam = await (await get(ctx, '/yonetim/eksikler/?aile=uni')).text();
    expect(fam).toContain('Sosyal hesaplar eksik'); // through the pages it covers
    expect(fam).not.toContain('Fiyat tablosu bekleniyor');
  });

  it('a viewer sees everything but cannot ignore', async () => {
    const { ctx } = setup({ role: 'viewer' });
    const page = await (await get(ctx, '/yonetim/eksikler/')).text();
    expect(page).toContain('Yetim sayfa');
    expect(page).not.toContain('/yonetim/eksikler/yoksay/');
    expect(page).toContain('yalnız okuyabilir');
  });

  it('"Yoksay" hides an item until its content changes; "Geri al" brings it back', async () => {
    const { ctx, dir } = setup();
    const id = 'icerik:fiyat-tablosu:/dil-okullari/malta/';
    const item = buildModel(ctx).sections[0].items.find((i: any) => i.id === id);
    const res = await post(ctx, '/yonetim/eksikler/yoksay/', { id, hash: item.hash, geri: '?bolum=icerik' });
    expect(res.status).toBe(303);
    expect(res.headers.get('location')).toBe('/yonetim/eksikler/?bolum=icerik&m=yoksay');
    expect(listIgnores(ctx.db).get(id)?.hash).toBe(item.hash);
    let page = await (await get(ctx, '/yonetim/eksikler/')).text();
    expect(page).not.toContain('Fiyat tablosu bekleniyor');
    page = await (await get(ctx, '/yonetim/eksikler/?yoksayilanlar=1')).text();
    expect(page).toContain('Fiyat tablosu bekleniyor');
    expect(page).toContain('action="/yonetim/eksikler/geri-al/"');

    // The next release says something else about the same item: it shows again, marked as changed.
    const later = setup({ data: insights('Okul fiyat listeleri ve konaklama.') });
    later.ctx.db = ctx.db;
    page = await (await get(later.ctx, '/yonetim/eksikler/')).text();
    expect(page).toContain('Fiyat tablosu bekleniyor');
    expect(page).toContain('Yoksayıldıktan sonra değişti');

    await post(ctx, '/yonetim/eksikler/geri-al/', { id, geri: '' });
    expect(listIgnores(ctx.db).has(id)).toBe(false);
    expect(dir).toBeTruthy();
  });

  it('says so when there is no insights file yet', async () => {
    const { ctx } = setup({ write: false });
    const page = await (await get(ctx, '/yonetim/eksikler/')).text();
    expect(page).toContain('Henüz tarama yok');
    expect(page).toContain('E-posta (SMTP) ayarlı değil'); // setup gaps need no file
  });

  it('JSON API: list with filters, ignore with hash check, unignore', async () => {
    const { ctx } = setup({ env: { PUBLIC_GA_ID: 'G-1' } });
    const res = await get(ctx, '/yonetim/api/v1/eksikler?bolum=icerik');
    expect(res.headers.get('content-type')).toContain('application/json');
    const body = await res.json();
    expect(body.ok).toBe(true);
    expect(body.release.id).toBe('20261113-030000');
    expect(body.sections.map((s: any) => s.id)).toEqual(['icerik']);
    expect(body.summary.bySection.kurulum.total).toBeGreaterThan(0);
    const all = await (await get(ctx, '/yonetim/api/v1/eksikler')).json();
    expect(all.sections.find((s: any) => s.id === 'kurulum').items.some((i: any) => i.id === 'kurulum:ga')).toBe(false);
    const id = 'seo:orphan:/rehber/c/';
    expect((await postJson(ctx, '/yonetim/api/v1/eksikler/yoksay', { id, hash: 'stale' })).status).toBe(409);
    expect((await postJson(ctx, '/yonetim/api/v1/eksikler/yoksay', { id: 'nope' })).status).toBe(404);
    expect((await postJson(ctx, '/yonetim/api/v1/eksikler/yoksay', {})).status).toBe(400);
    const ok = await postJson(ctx, '/yonetim/api/v1/eksikler/yoksay', { id });
    expect(ok.status).toBe(200);
    const after = await (await get(ctx, '/yonetim/api/v1/eksikler?bolum=seo')).json();
    expect(after.sections[0].items).toEqual([]);
    expect(after.ignoredCount).toBe(1);
    const withIgnored = await (await get(ctx, '/yonetim/api/v1/eksikler?bolum=seo&yoksayilanlar=1')).json();
    expect(withIgnored.sections[0].items[0]).toMatchObject({ id, ignored: true });
    const un = await (await postJson(ctx, '/yonetim/api/v1/eksikler/geri-al', { id })).json();
    expect(un).toMatchObject({ ok: true, removed: 1 });
  });
});

// Panel v2 screens "İçerik" and "Yayınlar" and their JSON API: listing, the editor's cheap checks (schema lengths,
// em-dash, fact tokens, internal links), conflict detection by blob hash, and the jobs they queue for the builder.
// A temp repo (a few files) and a temp web home with one release; in-memory SQLite.
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp } from '../server/app.mjs';
import { hashPassword } from '../server/auth.mjs';
import { blobHash } from '../server/builder/content.mjs';
import { getJob, jobView } from '../server/builder/queue.mjs';
import { loadConfig } from '../server/config.mjs';
import { openDb } from '../server/db.mjs';

const ORIGIN = 'https://campusglobal.test';
const PASSWORD = 'correct horse battery';
const HASH = hashPassword(PASSWORD);
const EM = String.fromCharCode(0x2014);

const PAGE = `---
# R001 /rehber/deneme/ test page.
path: /rehber/deneme/
template: T09
register: R001
title: "Deneme rehberi | Campus Global"
description: "Bu bir deneme sayfasının açıklaması; yetmiş karakterden uzun olması gerekiyor, işte burada."
h1: "Deneme sayfası başlığı"
lead: "Eski giriş metni."
breadcrumb:
  - ["Ana sayfa", "/"]
  - ["Deneme", "/rehber/deneme/"]
priority: P1
phase: "2"
headTerm: "deneme rehberi"
reviewBy: 2026-01-01
updatedDate: 2026-11-01
sections:
  faqs:
    - rehber/deneme--1
    - rehber/deneme--2
  related:
    - /rehber/erasmus/
---
İlk paragraf {{fact:ornek.ucret}} ile. [Erasmus](/rehber/erasmus/) bağlantısı.
`;
const faq = (q: string) => `${JSON.stringify({ q, a: 'Cevap metni.', scope: ['/rehber/deneme/'], source: 'new', reviewed: false, updated: '2026-11-01' }, null, 2)}\n`;

let root: string;
let repo: string;
let web: string;

beforeEach(() => {
  vi.spyOn(console, 'log').mockImplementation(() => undefined);
  root = mkdtempSync(join(tmpdir(), 'cg-panel-content-'));
  repo = join(root, 'repo');
  web = join(root, 'web');
  for (const d of ['src/content/pages/rehber', 'src/content/faqs/rehber', 'src/content/facts', 'src/data/seo', 'public']) mkdirSync(join(repo, d), { recursive: true });
  copyFileSync(join(process.cwd(), 'src/content.config.ts'), join(repo, 'src/content.config.ts'));
  writeFileSync(join(repo, 'src/content/pages/rehber/deneme.md'), PAGE);
  writeFileSync(join(repo, 'src/content/pages/rehber/erasmus.md'), PAGE.replaceAll('/rehber/deneme/', '/rehber/erasmus/').replace('R001', 'R002').replace('deneme rehberi"', 'erasmus nedir"').replace(/sections:[\s\S]*?---/, '---'));
  writeFileSync(join(repo, 'src/content/faqs/rehber/deneme--1.json'), faq('Birinci soru?'));
  writeFileSync(join(repo, 'src/content/faqs/rehber/deneme--2.json'), faq('İkinci soru?'));
  writeFileSync(join(repo, 'src/content/facts/ornek.json'), JSON.stringify({ topic: 'ornek', items: [{ key: 'ucret', value: '10 euro' }] }));
  writeFileSync(join(repo, 'src/data/redirects.json'), '[{"from":"/eski-yol/","to":"/rehber/deneme/"}]\n');
  mkdirSync(join(web, 'releases/20261113-010101/site/rehber/erasmus'), { recursive: true });
  mkdirSync(join(web, 'releases/20261113-010101/site/rehber/deneme'), { recursive: true });
  mkdirSync(join(web, 'releases/20261112-010101/site'), { recursive: true });
  writeFileSync(join(web, 'releases/20261113-010101/site/rehber/erasmus/index.html'), 'x');
  writeFileSync(join(web, 'releases/20261113-010101/site/rehber/deneme/index.html'), 'x');
  writeFileSync(join(web, 'releases/20261113-010101/RELEASE.json'), JSON.stringify({ release: '20261113-010101', commit: 'abc', builtAt: '2026-11-13T01:01:01Z' }));
  symlinkSync('releases/20261113-010101', join(web, 'current'));
  const env = { GIT_AUTHOR_NAME: 't', GIT_AUTHOR_EMAIL: 't@x', GIT_COMMITTER_NAME: 't', GIT_COMMITTER_EMAIL: 't@x' };
  execFileSync('git', ['init', '-q'], { cwd: repo });
  execFileSync('git', ['add', '-A'], { cwd: repo });
  execFileSync('git', ['commit', '-qm', 'initial content'], { cwd: repo, env: { ...process.env, ...env } });
});
afterEach(() => {
  rmSync(root, { recursive: true, force: true });
  vi.restoreAllMocks();
});

function setup() {
  const db = openDb(':memory:');
  const config = loadConfig({ DB_FILE: ':memory:', DATA_DIR: root, LEAD_MODE: 'db', DEPLOY_ENV: 'production', MAIL_TRANSPORT: 'none', PANEL_PASSWORD_HASH: HASH, PUBLIC_URL: ORIGIN, REPO_DIR: repo, WEB_HOME: web });
  const app = createApp({ db, config, now: () => new Date('2026-11-13T09:00:00Z') });
  return { db, app };
}
const get = (path: string, cookie = '') => new Request(`${ORIGIN}${path}`, { headers: cookie ? { cookie } : {} });
const postForm = (path: string, fields: [string, string][], cookie: string) =>
  new Request(`${ORIGIN}${path}`, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded', origin: ORIGIN, cookie }, body: new URLSearchParams(fields).toString() });
const postJson = (path: string, body: unknown, cookie: string, csrf?: string) =>
  new Request(`${ORIGIN}${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json', origin: ORIGIN, cookie, ...(csrf ? { 'X-CSRF-Token': csrf } : {}) }, body: JSON.stringify(body) });

async function login(app: any) {
  const res = await app(new Request(`${ORIGIN}/yonetim/giris/`, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded', origin: ORIGIN }, body: `email=admin%40campusglobal.local&password=${encodeURIComponent(PASSWORD)}` }), { ip: '10.0.0.1' });
  const cookie = String(res.headers.get('set-cookie')).split(';')[0];
  const me = await (await app(get('/yonetim/api/v1/me', cookie))).json();
  return { cookie, csrf: me.csrf as string };
}

const PAGE_FILE = 'src/content/pages/rehber/deneme.md';
const editFields = (overrides: Record<string, string> = {}, csrf = ''): [string, string][] => {
  const base: Record<string, string> = {
    csrf,
    path: '/rehber/deneme/',
    base: blobHash(PAGE),
    title: 'Deneme rehberi | Campus Global',
    description: 'Bu bir deneme sayfasının açıklaması; yetmiş karakterden uzun olması gerekiyor, işte burada.',
    h1: 'Deneme sayfası başlığı',
    lead: 'Yeni giriş metni.',
    cardTitle: '',
    cardText: '',
    body: 'İlk paragraf {{fact:ornek.ucret}} ile. [Erasmus](/rehber/erasmus/) bağlantısı.\n',
    bump: '1',
    ...overrides,
  };
  return [
    ...Object.entries(base),
    ['faq_ref', 'rehber/deneme--1'], ['faq_base', blobHash(faq('Birinci soru?'))], ['faq_order', '2'], ['faq_q', 'Birinci soru?'], ['faq_a', 'Cevap metni.'],
    ['faq_ref', 'rehber/deneme--2'], ['faq_base', blobHash(faq('İkinci soru?'))], ['faq_order', '1'], ['faq_q', 'İkinci soru, düzeltildi?'], ['faq_a', 'Cevap metni.'], ['faq_reviewed', 'rehber/deneme--2'],
  ];
};

describe('panel İçerik', () => {
  it('lists pages with filters and shows the editor with schema limits and history', async () => {
    const { app } = setup();
    const { cookie } = await login(app);
    const list = await (await app(get('/yonetim/icerik/', cookie))).text();
    expect(list).toContain('/rehber/deneme/');
    expect(list).toContain('/rehber/erasmus/');
    expect(list).toContain('href="/yonetim/icerik/" aria-current="page"');
    expect(list).toContain('Gözden geçir');
    const filtered = await (await app(get('/yonetim/icerik/?q=erasmus', cookie))).text();
    expect(filtered).not.toContain('icerik/sayfa/?path=%2Frehber%2Fdeneme%2F');
    const editor = await (await app(get('/yonetim/icerik/sayfa/?path=/rehber/deneme/', cookie))).text();
    expect(editor).toContain('data-for="f-title" data-max="60"');
    expect(editor).toContain('data-for="f-lead" data-max="220"');
    expect(editor).toContain('Birinci soru?');
    expect(editor).toContain('initial content');
    expect(editor).toContain('<script src="/yonetim/static/editor.js" defer></script>');
    expect(editor).not.toContain(EM);
    const js = await app(get('/yonetim/static/editor.js'));
    expect(js.headers.get('content-type')).toContain('javascript');
  });

  it('a valid save queues one publish-edit job with the new files and the opened blob hash', async () => {
    const { app, db } = setup();
    const { cookie, csrf } = await login(app);
    const res = await app(postForm('/yonetim/icerik/kaydet/', editFields({}, csrf), cookie));
    expect(res.status).toBe(303);
    const id = Number(/is=(\d+)/.exec(String(res.headers.get('location')))![1]);
    const job = jobView(getJob(db, id), { withPayload: true });
    expect(job).toMatchObject({ type: 'publish-edit', status: 'queued', target: '/rehber/deneme/', author: { name: 'Yönetici', email: 'admin@campusglobal.local' } });
    const [pageFile, faqFile] = job.payload.files;
    expect(pageFile.file).toBe(PAGE_FILE);
    expect(pageFile.baseBlob).toBe(blobHash(PAGE));
    expect(pageFile.content).toContain('lead: "Yeni giriş metni."');
    expect(pageFile.content).toContain('updatedDate: 2026-11-13');
    expect(pageFile.content).toMatch(/faqs:\n {4}- rehber\/deneme--2\n {4}- rehber\/deneme--1/);
    expect(faqFile.file).toBe('src/content/faqs/rehber/deneme--2.json');
    expect(JSON.parse(faqFile.content)).toMatchObject({ q: 'İkinci soru, düzeltildi?', reviewed: true, updated: '2026-11-13' });
    expect(job.payload.indexPaths).toEqual(['/rehber/deneme/']);
    const after = await (await app(get(String(res.headers.get('location')), cookie))).text();
    expect(after).toContain(`İş #${id} sırada`);
    expect(after).toContain('http-equiv="refresh"');
  });

  it('adds a new FAQ and removes one: a new file, a deleted file when no other page lists it, a narrowed scope when one does', async () => {
    const { app, db } = setup();
    const { cookie, csrf } = await login(app);
    // erasmus also lists deneme--2, so removing it from deneme only takes deneme out of its scope.
    writeFileSync(join(repo, 'src/content/pages/rehber/erasmus.md'), PAGE.replaceAll('/rehber/deneme/', '/rehber/erasmus/').replace('R001', 'R002').replace('deneme rehberi"', 'erasmus nedir"').replace('    - rehber/deneme--1\n', ''));
    const fields = editFields({}, csrf).filter(([k]) => k !== 'faq_reviewed');
    fields.push(['faq_remove', 'rehber/deneme--1'], ['faq_remove', 'rehber/deneme--2'], ['new_q', 'Başvuru ne kadar sürer?'], ['new_a', 'Genelde dört hafta.'], ['new_reviewed', '0'], ['new_q', ''], ['new_a', '']);
    const res = await app(postForm('/yonetim/icerik/kaydet/', fields, cookie));
    expect(res.status).toBe(303);
    const job = jobView(db.prepare('SELECT * FROM jobs ORDER BY id DESC LIMIT 1').get(), { withPayload: true });
    const byFile = Object.fromEntries(job.payload.files.map((f: any) => [f.file, f]));
    expect(byFile[PAGE_FILE].content).toMatch(/faqs:\n {4}- rehber\/basvuru-ne-kadar-surer\n {2}related:/);
    expect(byFile['src/content/faqs/rehber/basvuru-ne-kadar-surer.json']).toMatchObject({ baseBlob: null });
    expect(JSON.parse(byFile['src/content/faqs/rehber/basvuru-ne-kadar-surer.json'].content)).toEqual({ q: 'Başvuru ne kadar sürer?', a: 'Genelde dört hafta.', scope: ['/rehber/deneme/'], source: 'new', reviewed: true, updated: '2026-11-13' });
    expect(byFile['src/content/faqs/rehber/deneme--1.json']).toMatchObject({ delete: true, baseBlob: blobHash(faq('Birinci soru?')) });
    expect(JSON.parse(byFile['src/content/faqs/rehber/deneme--2.json'].content).scope).toEqual([]);
    expect(job.payload.message).toContain('faqs +1 -2');
  });

  it('the editor offers "Yeni soru ekle" and "Sayfadan kaldır"; the API needs every current FAQ in the list', async () => {
    const { app } = setup();
    const { cookie, csrf } = await login(app);
    const editor = await (await app(get('/yonetim/icerik/sayfa/?path=/rehber/deneme/', cookie))).text();
    expect(editor).toContain('Yeni soru ekle');
    expect(editor).toContain('name="faq_remove" value="rehber/deneme--1"');
    expect(editor).toContain('işaretsiz soru canlı sitede görünmez');
    const one = await (await app(get('/yonetim/api/v1/icerik/sayfa?path=/rehber/deneme/', cookie))).json();
    const [f1, f2] = one.page.faqs;
    const base = { path: '/rehber/deneme/', baseBlob: one.page.blob };
    const partial = await app(postJson('/yonetim/api/v1/icerik/sayfa', { ...base, faqs: [{ ref: f1.ref, baseBlob: f1.blob, q: f1.q, a: f1.a }] }, cookie, csrf));
    expect(partial.status).toBe(422);
    expect(JSON.stringify(await partial.json())).toContain('rehber/deneme--2');
    const empty = await app(postJson('/yonetim/api/v1/icerik/sayfa', { ...base, faqs: [f1, f2, { q: 'Soru?', a: '' }] }, cookie, csrf));
    expect(empty.status).toBe(422);
    const ok = await app(postJson('/yonetim/api/v1/icerik/sayfa', { ...base, faqs: [{ q: 'Yeni soru?', a: 'Yeni cevap.' }, { ...f1, baseBlob: f1.blob }, { ...f2, baseBlob: f2.blob, remove: true }] }, cookie, csrf));
    expect(ok.status).toBe(202);
  });

  it('refuses a save with a long title, an em-dash, a missing fact or a dead internal link, and queues nothing', async () => {
    const { app, db } = setup();
    const { cookie, csrf } = await login(app);
    const cases: [Record<string, string>, string][] = [
      [{ title: `${'Çok uzun bir başlık '.repeat(4)}| Campus Global` }, 'title en fazla 60 karakter'],
      [{ lead: `Giriş ${EM} metni` }, 'uzun tire'],
      [{ body: 'Metin {{fact:ornek.yok}} burada.\n' }, 'ornek.json içinde &quot;yok&quot; anahtarı yok'],
      [{ body: 'Metin {{fact:hic.yok}} burada.\n' }, 'src/content/facts/hic.json yok'],
      [{ body: 'Bkz. [eski](/olmayan-sayfa/).\n' }, '/olmayan-sayfa/ sitede yok'],
    ];
    for (const [over, text] of cases) {
      const res = await app(postForm('/yonetim/icerik/kaydet/', editFields(over, csrf), cookie));
      expect(res.status).toBe(422);
      expect(await res.text()).toContain(text);
    }
    expect((db.prepare('SELECT COUNT(*) AS n FROM jobs').get() as any).n).toBe(0);
  });

  it('detects a conflict: the file changed after it was opened', async () => {
    const { app, db } = setup();
    const { cookie, csrf } = await login(app);
    writeFileSync(join(repo, PAGE_FILE), PAGE.replace('İlk paragraf', 'Başkası yazdı'));
    const res = await app(postForm('/yonetim/icerik/kaydet/', editFields({}, csrf), cookie));
    expect(res.status).toBe(409);
    expect(await res.text()).toContain('sen açtıktan sonra değişti');
    expect((db.prepare('SELECT COUNT(*) AS n FROM jobs').get() as any).n).toBe(0);
  });

  it('new page: checks the path and the head term, then queues create-page', async () => {
    const { app, db } = setup();
    const { cookie, csrf } = await login(app);
    const form = (path: string, headTerm = 'yeni konu') =>
      postForm('/yonetim/icerik/yeni/', [['csrf', csrf], ['sablon', '/rehber/deneme/'], ['path', path], ['title', 'Yeni konu rehberi | Campus Global'], ['description', 'Yeni konu için açıklama metni; en az yetmiş karakter olmalı, bu yüzden biraz uzun yazıldı.'], ['h1', 'Yeni konu başlığı burada'], ['headTerm', headTerm], ['metin', '1']], cookie);
    for (const [path, msg] of [['/rehber/deneme/', 'zaten bir sayfa var'], ['/eski-yol/', 'yönlendirmenin kaynağı'], ['/Rehber/X', 'küçük harf']]) {
      const r = await app(form(path));
      expect(r.status).toBe(422);
      expect(await r.text()).toContain(msg);
    }
    expect((await app(form('/rehber/yeni-konu/', 'erasmus nedir'))).status).toBe(422);
    const ok = await app(form('/rehber/yeni-konu/'));
    expect(ok.status).toBe(303);
    const id = Number(/is\/(\d+)\//.exec(String(ok.headers.get('location')))![1]);
    expect(jobView(getJob(db, id), { withPayload: true })).toMatchObject({ type: 'create-page', target: '/rehber/yeni-konu/', payload: { templateFile: PAGE_FILE, headTerm: 'yeni konu', keepBody: true } });
  });

  it('history: "Bu sürüme dön" queues a revert-page job for a commit of this file only', async () => {
    const { app, db } = setup();
    const env = { ...process.env, GIT_AUTHOR_NAME: 'Ayşe', GIT_AUTHOR_EMAIL: 'a@x', GIT_COMMITTER_NAME: 't', GIT_COMMITTER_EMAIL: 't@x' };
    const first = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: repo, encoding: 'utf8' }).trim();
    writeFileSync(join(repo, PAGE_FILE), PAGE.replace('Eski giriş', 'İkinci giriş'));
    execFileSync('git', ['commit', '-qam', 'Panel: edit /rehber/deneme/ (lead)'], { cwd: repo, env });
    const { cookie, csrf } = await login(app);
    const editor = await (await app(get('/yonetim/icerik/sayfa/?path=/rehber/deneme/', cookie))).text();
    expect(editor).toContain('Bu sürüme dön');
    expect(editor).toContain('Ayşe');
    const blob = /name="base" value="([0-9a-f]{40})"/.exec(editor)![1];
    const res = await app(postForm('/yonetim/icerik/surume-don/', [['csrf', csrf], ['path', '/rehber/deneme/'], ['base', blob], ['commit', first]], cookie));
    expect(res.status).toBe(303);
    const job = jobView(db.prepare('SELECT * FROM jobs ORDER BY id DESC LIMIT 1').get(), { withPayload: true });
    expect(job).toMatchObject({ type: 'revert-page', payload: { file: PAGE_FILE, commit: first, baseBlob: blob } });
    const bad = await app(postForm('/yonetim/icerik/surume-don/', [['csrf', csrf], ['path', '/rehber/deneme/'], ['base', blob], ['commit', 'f'.repeat(40)]], cookie));
    expect(bad.status).toBe(422);
  });
});

describe('panel Yayınlar', () => {
  it('lists releases and jobs, queues rollback and rebuild, shows a job with its log', async () => {
    const { app, db } = setup();
    const { cookie, csrf } = await login(app);
    const pageHtml = await (await app(get('/yonetim/yayinlar/', cookie))).text();
    expect(pageHtml).toContain('20261113-010101');
    expect(pageHtml).toContain('canlı');
    expect(pageHtml).toContain('Derleyici: <b class="warn">yanıt vermiyor</b>');
    const rb = await app(postForm('/yonetim/yayinlar/geri-don/', [['csrf', csrf], ['yayin', '20261112-010101']], cookie));
    expect(rb.status).toBe(303);
    const id = Number(/is\/(\d+)\//.exec(String(rb.headers.get('location')))![1]);
    expect(jobView(getJob(db, id), { withPayload: true })).toMatchObject({ type: 'rollback', payload: { release: '20261112-010101' } });
    expect((await app(postForm('/yonetim/yayinlar/geri-don/', [['csrf', csrf], ['yayin', '20990101-000000']], cookie))).headers.get('location')).toBe('/yonetim/yayinlar/');
    db.prepare("UPDATE jobs SET status = 'failed', error = 'the build or a check failed (exit 1); the live release is unchanged', gate_lines_json = ?, log = ? WHERE id = ?").run(JSON.stringify(['FAIL check-seo: title too long']), '$ node build\nFAIL check-seo: title too long', id);
    const jobHtml = await (await app(get(`/yonetim/yayinlar/is/${id}/`, cookie))).text();
    expect(jobHtml).toContain('Geçmeyen kontrol satırları');
    expect(jobHtml).toContain('FAIL check-seo: title too long');
    expect(jobHtml).toContain('canlı site değişmedi');
    const re = await app(postForm('/yonetim/yayinlar/yeniden-derle/', [['csrf', csrf]], cookie));
    expect(re.status).toBe(303);
  });
});

describe('panel API v1', () => {
  it('needs a session (401), the CSRF header on POST (403) and returns JSON', async () => {
    const { app, db } = setup();
    expect((await app(get('/yonetim/api/v1/icerik'))).status).toBe(401);
    const { cookie, csrf } = await login(app);
    const list = await (await app(get('/yonetim/api/v1/icerik?aile=rehber', cookie))).json();
    expect(list.total).toBe(2);
    const one = await (await app(get('/yonetim/api/v1/icerik/sayfa?path=/rehber/deneme/', cookie))).json();
    expect(one.page.blob).toBe(blobHash(PAGE));
    expect(one.limits.title.max).toBe(60);
    expect(one.page.faqs).toHaveLength(2);
    const body = { path: '/rehber/deneme/', baseBlob: one.page.blob, fields: { lead: 'API ile yeni giriş.' } };
    expect((await app(postJson('/yonetim/api/v1/icerik/sayfa', body, cookie))).status).toBe(403);
    const bad = await app(postJson('/yonetim/api/v1/icerik/sayfa', { ...body, fields: { title: 'x'.repeat(70) } }, cookie, csrf));
    expect(bad.status).toBe(422);
    expect((await bad.json()).errors[0].field).toBe('title');
    const conflict = await app(postJson('/yonetim/api/v1/icerik/sayfa', { ...body, baseBlob: 'f'.repeat(40) }, cookie, csrf));
    expect(conflict.status).toBe(409);
    const ok = await app(postJson('/yonetim/api/v1/icerik/sayfa', body, cookie, csrf));
    expect(ok.status).toBe(202);
    const { job } = await ok.json();
    const jobs = await (await app(get('/yonetim/api/v1/isler', cookie))).json();
    expect(jobs.jobs[0]).toMatchObject({ id: job.id, type: 'publish-edit', status: 'queued' });
    const detail = await (await app(get(`/yonetim/api/v1/isler/${job.id}`, cookie))).json();
    expect(detail.job.status).toBe('queued');
    const rel = await (await app(get('/yonetim/api/v1/yayinlar', cookie))).json();
    expect(rel.live).toBe('20261113-010101');
    expect(rel.releases.map((r: any) => r.release)).toEqual(['20261113-010101', '20261112-010101']);
    expect((await app(postJson(`/yonetim/api/v1/isler/${job.id}/iptal`, {}, cookie, csrf))).status).toBe(200);
    expect(getJob(db, job.id).status).toBe('cancelled');
    const leads = await (await app(get('/yonetim/api/v1/basvurular', cookie))).json();
    expect(leads).toMatchObject({ ok: true, total: 0 });
    const figures = await (await app(get('/yonetim/api/v1/rakamlar', cookie))).json();
    expect(figures).toMatchObject({ ok: true, run: null });
  });
});

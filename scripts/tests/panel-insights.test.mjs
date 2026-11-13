// Insights CLI of the "Eksikler" panel (scripts/panel/*): one test per section with small fixtures, the item shape,
// and one end-to-end run over a temp repo + dist (file written atomically, CLI exit code). No network, no model.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { internalPath, scanHtml } from '../panel/dist.mjs';
import { familyOfKey } from '../panel/gap-families.mjs';
import { buildInsights } from '../panel/insights.mjs';
import { editHrefFor, familyOf, itemHash, makeItem, SECTIONS, summarize } from '../panel/item.mjs';
import { frontmatterOf } from '../panel/repo.mjs';
import { contentGaps, faqGaps, figureGaps, seoGaps, storyGaps, videoGapItems } from '../panel/sections.mjs';
import { setupItems } from '../panel/setup.mjs';

const REPO = fileURLToPath(new URL('../..', import.meta.url));
const EM_DASH = String.fromCharCode(0x2014);

const page = (o) => ({ file: `src/content/pages/rehber/${o.path.split('/').filter(Boolean).pop() ?? 'home'}.md`, template: 'T09', line: null, country: null, title: 'T', priority: 'P1', dataGaps: [], faqs: [], videos: null, stories: [], reviewBy: null, ogImage: null, hidden: false, ...o });
const ids = (items) => items.map((i) => i.id);

function shapeOk(item) {
  for (const k of ['id', 'section', 'kind', 'severity', 'page', 'file', 'title', 'detail', 'editHref', 'family', 'hash']) assert.ok(k in item, `${item.id}: missing ${k}`);
  assert.ok(['yüksek', 'orta', 'düşük'].includes(item.severity));
  assert.ok(!JSON.stringify(item).includes(EM_DASH), `${item.id}: em dash`);
}

describe('item shape', () => {
  it('builds an item with editHref, family and a hash that follows the content', () => {
    const a = makeItem({ id: 'x', section: 'sss', kind: 'k', severity: 'orta', page: '/rehber/a/', file: 'src/content/pages/rehber/a.md', title: 'Başlık', detail: 'D' });
    shapeOk(a);
    assert.equal(a.editHref, '/yonetim/icerik/duzenle?file=src%2Fcontent%2Fpages%2Frehber%2Fa.md');
    assert.equal(a.family, 'rehber');
    const b = makeItem({ id: 'x', section: 'sss', kind: 'k', severity: 'orta', page: '/rehber/a/', file: 'src/content/pages/rehber/a.md', title: 'Başlık', detail: 'D2' });
    assert.notEqual(a.hash, b.hash);
    assert.equal(itemHash(a), a.hash);
    assert.throws(() => makeItem({ id: 'y', section: 's', kind: 'k', severity: 'kritik', title: 't' }));
  });

  it('links only page files to the editor and derives families from paths', () => {
    assert.equal(editHrefFor('src/content/facts/x.json'), null);
    assert.equal(familyOf(null, '/universite/almanya/'), 'uni');
    assert.equal(familyOf(null, null), 'site');
  });

  it('summarises per section and severity', () => {
    const it1 = makeItem({ id: 'a', section: 'seo', kind: 'k', severity: 'yüksek', title: 't' });
    const it2 = makeItem({ id: 'b', section: 'seo', kind: 'k', severity: 'düşük', title: 't' });
    const s = summarize([{ id: 'seo', items: [it1, it2] }, { id: 'sss', items: [] }]);
    assert.deepEqual(s.bySeverity, { yüksek: 1, orta: 0, düşük: 1 });
    assert.equal(s.bySection.seo.total, 2);
    assert.equal(s.bySection.sss.total, 0);
  });
});

describe('1. İçerik boşlukları', () => {
  it('groups keys by family and page; a front matter gap means the page is not live', () => {
    const pages = [page({ path: '/dil-okullari/malta/', file: 'src/content/pages/dil/malta.md', dataGaps: ['price-matrix'] }), page({ path: '/' , file: 'src/content/pages/core/home.md'})];
    const gaps = { pages: { '/': { gaps: ['site.googleRating', 'site.googleReviewCount', 'site.studentCount', 'video.x', 'fixture'] }, '/dil-okullari/malta/': { gaps: ['price-matrix', 'cost.dil.1'] }, '/dev/kitchen/': { gaps: ['site.studentCount'] } } };
    const items = contentGaps({ pages, gaps });
    items.forEach(shapeOk);
    assert.deepEqual(ids(items).sort(), ['icerik:fiyat-tablosu:/dil-okullari/malta/', 'icerik:google:/', 'icerik:maliyet:/dil-okullari/malta/', 'icerik:ogrenci-sayisi:/'].sort());
    const price = items.find((i) => i.id === 'icerik:fiyat-tablosu:/dil-okullari/malta/');
    assert.equal(price.severity, 'yüksek');
    assert.equal(price.kind, 'gap-unpublished');
    assert.match(price.title, /yayında değil/);
    assert.equal(items.find((i) => i.id === 'icerik:maliyet:/dil-okullari/malta/').severity, 'orta');
    assert.equal(items.find((i) => i.id === 'icerik:google:/').severity, 'yüksek');
  });

  it('turns a family on more than 20 pages into one item with the page list', () => {
    const pages = Array.from({ length: 25 }, (_, n) => page({ path: `/rehber/p${n}/` }));
    const gaps = { pages: Object.fromEntries(pages.map((p) => [p.path, { gaps: ['site.social.instagram', 'site.social.tiktok'] }])) };
    const items = contentGaps({ pages, gaps });
    assert.equal(items.length, 1);
    assert.equal(items[0].id, 'icerik:sosyal:cok-sayfa');
    assert.equal(items[0].pages.length, 25);
    assert.deepEqual(items[0].families, ['rehber']);
    assert.match(items[0].title, /25 sayfa/);
  });

  it('works without _gaps.json (production dist): front matter only', () => {
    const items = contentGaps({ pages: [page({ path: '/uni/a/', dataGaps: ['line-confirmation'] }), page({ path: '/dev/x/', hidden: true, dataGaps: ['x'] })], gaps: null });
    assert.deepEqual(ids(items), ['icerik:hat-onayi:/uni/a/']);
  });

  it('names unknown keys after their first part', () => {
    assert.equal(familyOfKey('acme.thing').id, 'diger-acme');
    assert.equal(familyOfKey('panel-draft').id, 'taslak');
  });
});

describe('2. Rakamlar', () => {
  const manifest = {
    facts: [
      { topic: 'vize', key: 'ucret', label: 'Vize ücreti', value: '80 EUR', sourceName: 'Konsolosluk', sourceUrl: 'https://example.org/v', checked: '2026-11-01', validUntil: '2026-11-01', pages: [{ path: '/rehber/vize/', file: 'src/content/pages/rehber/vize.md' }] },
      { topic: 'vize', key: 'sure', label: 'Süre', value: '15 gün', sourceName: 'K', sourceUrl: 'https://example.org/s', checked: '2026-11-01', validUntil: '2026-12-20', pages: [] },
      { topic: 'vize', key: 'uzak', label: 'Uzak', value: '1', sourceName: 'K', sourceUrl: 'https://example.org/u', checked: '2026-11-01', validUntil: '2027-06-01', pages: [] },
      { topic: 'harc', key: 'eski', label: 'Eski', value: '2', sourceName: 'K', sourceUrl: 'https://example.org/e', checked: '2026-05-01', pages: [] },
    ],
    priceSheets: [
      { campus: 'a-london', label: 'Londra: okul fiyat listesi (2026)', pricesUrl: 'https://school.example/p', validUntil: '2026-12-20', pages: [{ path: '/okullar/a/', file: 'src/content/pages/okullar/a.md' }] },
      { campus: 'b-dublin', label: 'Dublin', pricesUrl: 'https://school.example/q', validUntil: '2027-06-30', pages: [] },
    ],
  };
  it('lists expired and near facts (45 days), stale checks, reviewBy (30 days) and price lists (45 days)', () => {
    const pages = [page({ path: '/rehber/a/', reviewBy: '2026-11-01' }), page({ path: '/rehber/b/', reviewBy: '2026-12-01' }), page({ path: '/rehber/c/', reviewBy: '2027-03-01' })];
    const items = figureGaps({ manifest, pages, today: '2026-11-13', sheetFile: (c) => `src/content/priceSheets/${c}.json` });
    items.forEach(shapeOk);
    const by = Object.fromEntries(items.map((i) => [i.id, i]));
    assert.equal(by['rakamlar:fact-valid:vize.ucret'].severity, 'yüksek');
    assert.equal(by['rakamlar:fact-valid:vize.sure'].severity, 'orta');
    assert.ok(!by['rakamlar:fact-valid:vize.uzak']);
    assert.equal(by['rakamlar:fact-stale:harc.eski'].severity, 'düşük');
    assert.equal(by['rakamlar:review:/rehber/a/'].severity, 'yüksek');
    assert.equal(by['rakamlar:review:/rehber/b/'].severity, 'orta');
    assert.ok(!by['rakamlar:review:/rehber/c/']);
    assert.equal(by['rakamlar:price:a-london'].severity, 'orta');
    assert.equal(by['rakamlar:price:a-london'].file, 'src/content/priceSheets/a-london.json');
    assert.ok(!by['rakamlar:price:b-dublin']);
    assert.equal(by['rakamlar:fact-valid:vize.ucret'].editHref, null);
  });
});

describe('3. SSS', () => {
  it('finds unreviewed FAQs per page, pages with fewer than 3 and files listed nowhere', () => {
    const faqs = [
      { id: 'rehber/a1', q: 'Soru 1?', reviewed: true },
      { id: 'rehber/a2', q: 'Soru 2?', reviewed: false },
      { id: 'rehber/a3', q: 'Soru 3?', reviewed: true },
      { id: 'rehber/b1', q: 'Soru b?', reviewed: true },
      { id: 'uni/x1', q: 'Yetim?', reviewed: true },
      { id: 'uni/x2', q: 'Yetim 2?', reviewed: false },
    ];
    const pages = [
      page({ path: '/rehber/a/', faqs: ['rehber/a1', 'rehber/a2', 'rehber/a3'] }),
      page({ path: '/rehber/b/', faqs: ['rehber/b1'] }),
      page({ path: '/rehber/c/' }),
      page({ path: '/okullar/x/', template: 'T14' }),
    ];
    const items = faqGaps({ pages, faqs });
    items.forEach(shapeOk);
    const by = Object.fromEntries(items.map((i) => [i.id, i]));
    assert.match(by['sss:unreviewed:/rehber/a/'].title, /^1 SSS/);
    assert.ok(!by['sss:few:/rehber/a/']);
    assert.equal(by['sss:few:/rehber/b/'].severity, 'düşük');
    assert.equal(by['sss:few:/rehber/c/'].severity, 'orta');
    assert.ok(!by['sss:few:/okullar/x/'], 'school pages have no FAQ block');
    assert.match(by['sss:orphan:uni'].title, /^2 SSS/);
  });
});

describe('4. Video', () => {
  const videos = {
    videoGaps: [{ id: 'lise', title: 'Lise videosu', pages: ['/lise/', '/lise/ingiltere/'] }],
    videosFor: ({ country, line }) => (country === 'almanya' && line === 'uni' ? [{ id: 'v1' }] : []),
  };
  it('lists the shoot list and groups empty walls by country and line', () => {
    const pages = [
      page({ path: '/lise/', template: 'T02', country: null }),
      page({ path: '/universite/almanya/', template: 'T03', country: 'almanya', line: 'uni' }),
      page({ path: '/dil-okullari/malta/', template: 'T03', country: 'malta', line: 'dil' }),
      page({ path: '/dil-okullari/malta/fiyatlar/', template: 'T05', country: 'malta', line: 'dil' }),
      page({ path: '/dil-okullari/malta/gizli/', template: 'T05', country: 'malta', line: 'dil', dataGaps: ['x'] }),
      page({ path: '/okullar/x/', template: 'T14', country: 'malta' }),
    ];
    const items = videoGapItems({ pages, videos, countryNames: { malta: 'Malta' }, lineNames: { dil: 'Dil okulu' } });
    items.forEach(shapeOk);
    assert.deepEqual(ids(items).sort(), ['video:gap:lise', 'video:wall:malta|dil']);
    const wall = items.find((i) => i.id === 'video:wall:malta|dil');
    assert.equal(wall.pages.length, 2);
    assert.match(wall.title, /Malta, Dil okulu \(2 sayfa\)/);
    assert.equal(items.find((i) => i.id === 'video:gap:lise').pages.length, 2);
  });
  it('is empty without the video module', () => assert.deepEqual(videoGapItems({ pages: [], videos: null }), []));
});

describe('5. SEO', () => {
  const doc = ({ title = 'Bir sayfa başlığı yeterince uzun | Campus Global', desc = 'x'.repeat(120), og = true, robots = 'index', main = '', nav = '' }) =>
    `<html><head><title>${title}</title><meta name="description" content="${desc}"><meta name="robots" content="noindex,follow"><meta name="cg-prod-robots" content="${robots}">${og ? '<meta property="og:image" content="https://x/og.png">' : ''}</head><body><nav>${nav}</nav><main>${main}</main></body></html>`;
  it('reads head facts and normalises internal links', () => {
    const s = scanHtml(doc({ title: 'A &amp; B', main: '<a href="/rehber/b/">b</a><a href="https://campusglobal.com.tr/rehber/c">c</a><a href="https://other.example/">x</a><a href="#top">t</a><a href="/file.pdf">f</a>' }), '/rehber/a/');
    assert.equal(s.title, 'A & B');
    assert.deepEqual([...s.mainLinks].sort(), ['/rehber/b/', '/rehber/c/']);
    assert.equal(internalPath('mailto:a@b.c'), null);
  });
  it('finds orphans, weak inbound links, size, og:image, near limits, keyword gaps and H1 warnings', () => {
    const dist = new Map();
    const add = (path, o) => dist.set(path, scanHtml(doc(o), path));
    add('/', { nav: '<a href="/rehber/a/">a</a><a href="/rehber/b/">b</a>', main: '<a href="/rehber/a/">a</a>' });
    add('/rehber/a/', { main: '<a href="/rehber/b/">b</a>', title: 'K'.repeat(59) });
    add('/rehber/b/', { main: '<a href="/rehber/a/">a</a>', og: false });
    add('/rehber/yetim/', { title: 'Kısa' });
    add('/rehber/gizli/', { robots: 'noindex' });
    const pages = [page({ path: '/rehber/a/' }), page({ path: '/rehber/b/' }), page({ path: '/rehber/yetim/' })];
    const seoReport = [{ path: '/rehber/b/', titleLen: 40, descLen: 120, kb: 700, words: 500 }];
    const keywordAudit = new Map([['/rehber/a/', { hard: [], soft: ['secondary "almanya vize" not answered by a heading, FAQ question or nearby body text'] }]]);
    const h1Warnings = [['/rehber/a/, /rehber/b/', 'duplicate H1 hook "aynı kanca"']];
    const items = seoGaps({ pages, dist, seoReport, keywordAudit, h1Warnings });
    items.forEach(shapeOk);
    const by = Object.fromEntries(items.map((i) => [i.id, i]));
    assert.equal(by['seo:orphan:/rehber/yetim/'].severity, 'yüksek');
    assert.equal(by['seo:inbound:/rehber/b/'].severity, 'düşük', 'one in-text link from /rehber/a/ (the home link is in nav)');
    assert.ok(!by['seo:inbound:/rehber/a/'], 'two in-text links');
    assert.equal(by['seo:size:/rehber/b/'].severity, 'orta');
    assert.equal(by['seo:og-image:/rehber/b/'].severity, 'yüksek');
    assert.equal(by['seo:thin:/rehber/b/'].severity, 'düşük', 'a T09 guide under 1,100 words (from _seo-report.json)');
    assert.ok(!by['seo:thin:/rehber/a/'], 'no report row, no word count');
    assert.equal(by['seo:title-short:/rehber/yetim/'].severity, 'düşük');
    assert.equal(by['seo:title-near-limit'].pages.length, 1);
    assert.match(by['seo:keyword-soft:/rehber/a/'].detail, /"almanya vize"/);
    assert.equal(by['seo:h1:/rehber/a/, /rehber/b/'].pages.length, 2);
    assert.ok(!Object.keys(by).some((k) => k.includes('/rehber/gizli/')), 'noindex pages are skipped');
  });
});

describe('6. Hikâyeler', () => {
  it('lists sample stories and stories without written consent', () => {
    const stories = [
      { id: 'a', file: 'src/content/stories/a.json', label: 'A', isSample: true, consentWritten: false, homeOrder: 1 },
      { id: 'b', file: 'src/content/stories/b.json', label: 'B', isSample: false, consentWritten: false, homeOrder: null },
      { id: 'c', file: 'src/content/stories/c.json', label: 'C', isSample: false, consentWritten: true, homeOrder: null },
    ];
    const items = storyGaps({ pages: [page({ path: '/rehber/x/', stories: ['b'] })], stories });
    items.forEach(shapeOk);
    assert.deepEqual(ids(items).sort(), ['hikayeler:consent:b', 'hikayeler:sample:a']);
    assert.equal(items.find((i) => i.id === 'hikayeler:sample:a').page, '/');
    assert.equal(items.find((i) => i.id === 'hikayeler:consent:b').severity, 'yüksek');
  });
});

describe('7. Kurulum (setup, computed by the app)', () => {
  it('reports what the config lacks and never echoes a secret', () => {
    const config = { mail: { transport: 'none', host: '', officeTo: [] }, lead: { turnstileSecret: '' }, jobs: { backupPublicKeyFile: '', enabled: true } };
    const items = setupItems(config, {});
    items.forEach(shapeOk);
    assert.deepEqual(ids(items).sort(), ['kurulum:backup', 'kurulum:ga', 'kurulum:indexnow', 'kurulum:search-console', 'kurulum:smtp', 'kurulum:turnstile'].sort());
    const full = { mail: { transport: 'smtp', host: 'smtp.example', officeTo: ['a@b.c'] }, lead: { turnstileSecret: 'sekret-value' }, jobs: { backupPublicKeyFile: '/k.pem', enabled: true } };
    const none = setupItems(full, { PUBLIC_GA_ID: 'G-1', PUBLIC_TURNSTILE_SITE_KEY: 'k', INDEXNOW_KEY: 'abcdefgh', SEARCH_CONSOLE_VERIFIED: 'true' });
    assert.deepEqual(none, []);
    const half = setupItems(full, { PUBLIC_GA_ID: 'G-1', INDEXNOW_KEY: 'abcdefgh', SEARCH_CONSOLE_VERIFIED: '1' });
    assert.deepEqual(ids(half), ['kurulum:turnstile-half']);
    assert.ok(!JSON.stringify(half).includes('sekret-value'));
  });
});

describe('repo reading', () => {
  it('parses full YAML front matter (block lists, flow maps, dates)', () => {
    const fm = frontmatterOf('---\npath: /a/\nreviewBy: 2027-02-01\nsections:\n  heads:\n    lead: { title: "x", lead: "y" }\n  faqs:\n    - rehber/a--1\n    - rehber/a--2\n---\nbody');
    assert.deepEqual(fm.sections.faqs, ['rehber/a--1', 'rehber/a--2']);
    assert.equal(frontmatterOf('no front matter'), null);
  });
});

// ---- end to end ------------------------------------------------------------------------------------------------

function write(root, rel, text) {
  const abs = join(root, rel);
  mkdirSync(dirname(abs), { recursive: true });
  writeFileSync(abs, typeof text === 'string' ? text : `${JSON.stringify(text, null, 2)}\n`);
}

function tempSite() {
  const root = mkdtempSync(join(tmpdir(), 'cg-insights-'));
  const md = (fm, body = 'Metin.') => `---\n${fm}\n---\n${body}\n`;
  write(root, 'src/content/pages/rehber/a.md', md('path: /rehber/a/\ntemplate: T09\ntitle: "A sayfası başlığı yeterince uzun | Campus Global"\nreviewBy: 2026-10-01\nsections:\n  faqs:\n    - rehber/a1\n  stories: [s1]'));
  write(root, 'src/content/pages/rehber/b.md', md('path: /rehber/b/\ntemplate: T09\ntitle: "B"\ndataGaps: [line-confirmation]'));
  write(root, 'src/content/faqs/rehber/a1.json', { q: 'Soru?', a: 'Cevap.', scope: [], source: 'new', reviewed: false, updated: null });
  write(root, 'src/content/faqs/rehber/z.json', { q: 'Yetim?', a: 'Cevap.', scope: [], source: 'new', reviewed: true, updated: null });
  write(root, 'src/content/stories/s1.json', { key: 's1', railLabel: 'Ece', railSub: 'Malta', isSample: true, consent: { written: false, date: null, ref: null } });
  write(root, 'src/content/facts/vize.json', { topic: 'vize', title: 'Vize', changedAt: '2026-11-01', items: [{ key: 'ucret', label: 'Vize ücreti', value: '80 EUR', sourceName: 'Konsolosluk', sourceUrl: 'https://example.org/v', quote: 'The visa fee is 80 EUR for students.', checked: '2026-11-01', validUntil: '2026-11-10' }] });
  write(root, 'src/content/pages/rehber/a.md', readFileSync(join(root, 'src/content/pages/rehber/a.md'), 'utf8').replace('Metin.', 'Ücret {{fact:vize.ucret}}.'));
  write(root, 'src/data/seo/keyword-targets.json', { pages: { '/rehber/a/': { primary: 'a sayfası', secondary: ['almanya vize'], year: false } } });
  const html = (title, main) => `<!doctype html><html lang="tr"><head><title>${title}</title><meta name="description" content="${'d'.repeat(100)}"><meta name="robots" content="noindex,follow"><meta name="cg-prod-robots" content="index"><meta property="og:image" content="https://x/o.png"></head><body><main><h1>${title}</h1>${main}</main></body></html>`;
  write(root, 'dist/index.html', html('Ana sayfa başlığı yeterince uzun', '<a href="/rehber/a/">a</a>'));
  write(root, 'dist/rehber/a/index.html', html('A sayfası başlığı yeterince uzun | Campus Global', '<p>a sayfası</p>'));
  write(root, 'dist/rehber/b/index.html', html('B', ''));
  write(root, 'dist/_gaps.json', { pages: { '/rehber/a/': { gaps: ['guide.rehber.a.reviewer'] } } });
  write(root, 'RELEASE.json', { release: '20261113-010203', commit: 'abc1234def', builtAt: '2026-11-13T01:02:03Z' });
  return root;
}

describe('buildInsights + CLI', () => {
  it('builds every section from a temp repo and dist', async () => {
    const root = tempSite();
    const data = await buildInsights({ repo: root, dist: join(root, 'dist'), today: '2026-11-13', videos: { videoGaps: [], videosFor: () => [] }, now: () => new Date('2026-11-13T03:00:00Z') });
    assert.equal(data.version, 1);
    assert.equal(data.generatedAt, '2026-11-13T03:00:00.000Z');
    assert.deepEqual(data.sections.map((s) => s.id), SECTIONS.map((s) => s.id));
    assert.equal(data.release.id, '20261113-010203', 'release id from RELEASE.json next to the dist');
    const all = data.sections.flatMap((s) => s.items);
    all.forEach(shapeOk);
    const found = new Set(all.map((i) => i.id));
    for (const id of ['icerik:hat-onayi:/rehber/b/', 'icerik:kontrol-eden:/rehber/a/', 'rakamlar:fact-valid:vize.ucret', 'rakamlar:review:/rehber/a/', 'sss:unreviewed:/rehber/a/', 'sss:few:/rehber/a/', 'sss:orphan:rehber', 'seo:keyword-soft:/rehber/a/', 'hikayeler:sample:s1']) {
      assert.ok(found.has(id), `missing ${id}; got ${[...found].join(', ')}`);
    }
    assert.equal(data.summary.total, all.length);
    assert.equal(data.inputs.gapsFile, true);
  });

  it('CLI writes the file and prints an OK summary line', () => {
    const root = tempSite();
    const out = join(root, 'out/insights.json');
    const r = spawnSync(process.execPath, [join(REPO, 'scripts/panel/insights.mjs'), '--repo', root, '--dist', join(root, 'dist'), '--out', out, '--today', '2026-11-13'], { encoding: 'utf8', env: { ...process.env, NODE_TEST_CONTEXT: '' } });
    assert.equal(r.status, 0, r.stderr);
    assert.match(r.stdout, /^OK insights: \d+ item\(s\)/m);
    const data = JSON.parse(readFileSync(out, 'utf8'));
    assert.ok(data.summary.total > 0);
    const bad = spawnSync(process.execPath, [join(REPO, 'scripts/panel/insights.mjs'), '--repo', root, '--today', '13.11.2026', '--out', out], { encoding: 'utf8', env: { ...process.env, NODE_TEST_CONTEXT: '' } });
    assert.equal(bad.status, 2);
  });
});

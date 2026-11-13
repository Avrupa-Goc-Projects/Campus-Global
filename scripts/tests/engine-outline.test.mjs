import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { competitorOutline, readCompetitor } from '../engine/competitor.mjs';
import { normalizeOwnIds, ownData, readVideoStories, runOutline, validateOutline } from '../engine/outline.mjs';
import { DEFAULT_SETTINGS } from '../engine/settings.mjs';
import { StepStop } from '../engine/util.mjs';
import { BRIEF, makeRun } from './engine-fixtures.mjs';

const REPO = fileURLToPath(new URL('../..', import.meta.url));
const filler = 'Bu şehirde öğrenciler için birçok seçenek var ve yaşam oldukça hareketli. '.repeat(30);
const HTML = `<html><head><title>Los Angeles Şehir Rehberi</title></head><body>
<nav><h2>Menü</h2></nav>
<article><h1>Los Angeles</h1><p>${filler}</p><h2>Los Angeles’ta Ulaşım?</h2><p>Metro var.</p><h2>Los Angeles'ta İklim?</h2><p>Sıcak.</p>
<aside><h3>İlgili yazılar</h3></aside></article><footer><h2>İletişim</h2></footer></body></html>`;
const fakeFetch = (html, status = 200) => async () => ({ ok: status < 400, status, text: async () => html });

test('competitorOutline keeps the article headings in order, without navigation, sidebars and footer', () => {
  const o = competitorOutline(HTML);
  assert.deepEqual(o.headings.map((h) => `${h.level} ${h.text}`), ['1 Los Angeles', '2 Los Angeles’ta Ulaşım?', "2 Los Angeles'ta İklim?"]);
  assert.equal(o.title, 'Los Angeles Şehir Rehberi');
  assert.ok(o.words > 300);
  assert.match(o.text, /Metro var\./);
});

test('readCompetitor refuses an unreadable or thin page with a reason', async () => {
  assert.equal((await readCompetitor('https://x.example/', { fetch: fakeFetch(HTML) })).ok, true);
  assert.match((await readCompetitor('https://x.example/', { fetch: fakeFetch(HTML, 403) })).error, /HTTP 403/);
  assert.match((await readCompetitor('https://x.example/', { fetch: fakeFetch('<p>kısa</p>') })).error, /too little text/);
  assert.match((await readCompetitor('https://x.example/', { fetch: async () => { throw new Error('down'); } })).error, /network error/);
});

const OWN = [
  { id: 'page:/dil-okullari/amerika/houston/els/', kind: 'school', path: '/dil-okullari/amerika/houston/els/', label: 'ELS Houston' },
  { id: 'video:DYDMggjxo5j', kind: 'video', label: 'video' },
];
const HEADINGS = [{ level: 2, text: 'Ulaşım' }, { level: 2, text: 'İklim' }, { level: 2, text: 'İlgili yazılar' }];
const OUTLINE = {
  angle: 'Öğrenci gözüyle şehir.',
  firstParagraph: 'Şehir nerede.',
  sections: [
    { heading: 'Houston nerede?', needs: 'konum', covers: [], ownData: [] },
    { heading: 'Houston’da ulaşım', needs: 'ulaşım', covers: [1], ownData: [] },
    { heading: 'Houston’da iklim', needs: 'iklim', covers: [2], ownData: [] },
    { heading: 'Houston’da dil okulu', needs: 'okullar', covers: [], ownData: ['page:/dil-okullari/amerika/houston/els/'] },
  ],
  skippedCompetitor: [{ n: 3, reason: 'ilgili yazılar listesi' }],
  extras: [{ what: 'okul fiyat tablosu', ownData: 'page:/dil-okullari/amerika/houston/els/' }],
  researchQuestions: ['What is the population of Houston?', 'What is the median rent in Houston?'],
  videos: ['DYDMggjxo5j'],
};

test('validateOutline: a complete outline passes; a missing heading, unknown ids and no own-data extra fail', () => {
  assert.deepEqual(validateOutline(OUTLINE, { headings: HEADINGS, own: OWN }), []);
  const missing = { ...OUTLINE, skippedCompetitor: [] };
  assert.match(validateOutline(missing, { headings: HEADINGS, own: OWN }).join(' '), /competitor heading\(s\) 3/);
  const unknown = { ...OUTLINE, sections: OUTLINE.sections.map((s, i) => (i === 0 ? { ...s, ownData: ['page:/yok/'] } : s)) };
  assert.match(validateOutline(unknown, { headings: HEADINGS, own: OWN }).join(' '), /unknown id "page:\/yok\/"/);
  const noOwn = { ...OUTLINE, extras: [{ what: 'resmî bilgi', ownData: '' }] };
  assert.match(validateOutline(noOwn, { headings: HEADINGS, own: OWN }).join(' '), /own data/);
  assert.deepEqual(validateOutline(noOwn, { headings: HEADINGS, own: [] }).filter((e) => /own data/.test(e)), [], 'without own data an official extra is enough');
  assert.match(validateOutline({ ...OUTLINE, videos: ['nope'] }, { headings: HEADINGS, own: OWN }).join(' '), /not a listed video/);
  assert.match(validateOutline({ ...OUTLINE, sections: OUTLINE.sections.slice(0, 2) }, { headings: HEADINGS, own: OWN }).join(' '), /4 to 10 sections/);
});

test('ownData lists school pages of the city first, then country pages, facts pages and videos of the country', () => {
  const brief = { path: '/ulkeler/amerika/houston/', country: 'amerika', place: { kind: 'city', slug: 'houston', name: 'Houston' } };
  const pages = [
    { path: '/ulkeler/amerika/', title: 'Amerika | Campus Global', template: 'T03', country: 'amerika' },
    { path: '/dil-okullari/amerika/houston/els/', title: 'ELS Houston | Campus Global', template: 'T14', country: 'amerika', city: 'houston' },
    { path: '/ulkeler/amerika/asgari-ucret/', title: 'Amerika asgari ücret', template: 'T09', country: 'amerika' },
    { path: '/ulkeler/almanya/', title: 'Almanya', template: 'T03', country: 'almanya' },
  ];
  const items = ownData({ brief, pages, videos: [{ id: 'v1', title: 'ABD', country: 'amerika', kind: 'student' }, { id: 'v2', title: 'DE', country: 'almanya', kind: 'student' }], factTopics: [{ topic: 'amerika-asgari-ucret', title: 'Amerika asgari ücret: resmî rakamlar' }] });
  assert.equal(items[0].id, 'page:/dil-okullari/amerika/houston/els/');
  assert.equal(items[0].kind, 'school');
  assert.ok(items.some((i) => i.id === 'facts:amerika-asgari-ucret'));
  assert.ok(items.some((i) => i.id === 'video:v1') && !items.some((i) => i.id === 'video:v2'));
  assert.ok(!items.some((i) => i.path === '/ulkeler/almanya/'));
});

test('readVideoStories reads the real video list', () => {
  const v = readVideoStories(REPO);
  assert.ok(v.length > 30);
  assert.ok(v.every((x) => x.id && x.title && typeof x.country === 'string'));
});

test('runOutline: reads the competitor, sends its headings and our data, saves competitor.json, competitor.txt and outline.json', async () => {
  const answer = { ...OUTLINE, sections: OUTLINE.sections.map((s, i) => ({ ...s, ownData: [], covers: i < 3 ? [i + 1] : [] })), extras: [{ what: 'resmî kira verisi', ownData: '' }], videos: [], skippedCompetitor: [] };
  const r = makeRun([answer]);
  const brief = { ...BRIEF, competitor: { url: 'https://academix.com.tr/sehir-rehberi/los-angeles' }, audience: 'öğrenciler ve veliler', display: 'Almanya asgari ücret' };
  const o = await runOutline({ brief, settings: structuredClone(DEFAULT_SETTINGS), paths: r.paths, client: r.client, root: r.root, pages: [], fetch: fakeFetch(HTML.replace("<aside><h3>İlgili yazılar</h3></aside>", '')) });
  assert.equal(r.requests.length, 1);
  const prompt = r.requests[0].body.contents[0].parts[0].text;
  assert.match(prompt, /2\. +H2 Los Angeles’ta Ulaşım\?/);
  assert.match(prompt, /bu konu için sitede veri yok/);
  assert.equal(o.sections.length, 4);
  assert.ok(existsSync(r.paths.outline) && existsSync(r.paths.competitor));
  assert.match(readFileSync(r.paths.competitorText, 'utf8'), /Metro var/);
  assert.equal(JSON.parse(readFileSync(r.paths.competitor, 'utf8')).text, undefined, 'the competitor text stays out of competitor.json');
});

test('runOutline: an unreadable competitor page stops the step before any model call', async () => {
  const r = makeRun([]);
  const brief = { ...BRIEF, competitor: { url: 'https://x.example/' } };
  await assert.rejects(
    () => runOutline({ brief, settings: structuredClone(DEFAULT_SETTINGS), paths: r.paths, client: r.client, root: r.root, pages: [], fetch: fakeFetch('', 404) }),
    (e) => e instanceof StepStop && /could not be read: HTTP 404/.test(e.message),
  );
  assert.equal(r.requests.length, 0);
});

test('normalizeOwnIds maps a path or a bare id to the one listed own-data id it names, and leaves unknown ones for the check', () => {
  const own = [{ id: 'page:/ulkeler/irlanda/', kind: 'page', path: '/ulkeler/irlanda/' }, { id: 'video:abc', kind: 'video' }];
  const json = { sections: [{ ownData: ['/ulkeler/irlanda/', 'abc', '/yok/'] }], extras: [{ ownData: '/ulkeler/irlanda/' }] };
  normalizeOwnIds(json, own);
  assert.deepEqual(json.sections[0].ownData, ['page:/ulkeler/irlanda/', 'video:abc', '/yok/']);
  assert.equal(json.extras[0].ownData, 'page:/ulkeler/irlanda/');
  assert.match(validateOutline({ ...json, sections: json.sections }, { headings: [], own }).join(' '), /unknown id "\/yok\/"/);
});

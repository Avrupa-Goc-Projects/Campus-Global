// The figure watcher (scripts/watch): status classification, quote check, excerpt, due rules, the polite queue,
// the manifest's page mapping, archive text and the run itself. Fetch is always injected: no network.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { deflateRawSync } from 'node:zlib';
import { fetchSource } from '../engine/fetch-source.mjs';
import { excelNumber, zipToText } from '../engine/zip-text.mjs';
import { htmlToText } from '../engine/fetch-source.mjs';
import { classifyFact, dueReasons, politeQueue, priceDue, quoteStands, runWatch, summaryText } from '../watch/core.mjs';
import { WATCH_RULES, watchRuleFor } from '../watch/source-rules.mjs';
import { buildManifest, pageInfo } from '../watch/manifest.mjs';

const LONG = ' Weitere Hinweise zur Anwendung dieser Regelung finden Sie auf den folgenden Seiten des Ministeriums.'.repeat(5);
const QUOTE = 'Seit 1. Januar 2026 gilt ein Mindestlohn von 13,90 Euro.';
const html = (text) => `<html><head><title>T</title></head><body><main><p>${text}${LONG}</p></main></body></html>`;
const resp = (body, { status = 200, type = 'text/html; charset=utf-8' } = {}) => ({
  ok: status >= 200 && status < 300,
  status,
  headers: { get: (k) => (k.toLowerCase() === 'content-type' ? type : null) },
  arrayBuffer: async () => (typeof body === 'string' ? new TextEncoder().encode(body) : body).buffer,
});
const fact = (over = {}) => ({ id: 'fact:demo.hourly', topic: 'demo', key: 'hourly', label: 'Saatlik', value: '13,90 euro', quote: QUOTE, sourceName: 'BMAS', sourceUrl: 'https://www.bmas.de/a', checked: '2026-11-01', pages: [{ path: '/ulkeler/almanya/demo/', file: 'src/content/pages/x.md' }], ...over });
const noSpawn = () => ({ status: 0, stdout: '', stderr: '' });

// A minimal ZIP writer for the tests (deflate entries, no ZIP64).
function makeZip(files) {
  const locals = [];
  const centrals = [];
  let offset = 0;
  for (const [name, text] of Object.entries(files)) {
    const data = Buffer.from(text);
    const packed = deflateRawSync(data);
    const n = Buffer.from(name);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(8, 8);
    local.writeUInt32LE(packed.length, 18);
    local.writeUInt32LE(data.length, 22);
    local.writeUInt16LE(n.length, 26);
    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(8, 10);
    central.writeUInt32LE(packed.length, 20);
    central.writeUInt32LE(data.length, 24);
    central.writeUInt16LE(n.length, 28);
    central.writeUInt32LE(offset, 42);
    locals.push(local, n, packed);
    centrals.push(central, n);
    offset += 30 + n.length + packed.length;
  }
  const cd = Buffer.concat(centrals);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(Object.keys(files).length, 8);
  end.writeUInt16LE(Object.keys(files).length, 10);
  end.writeUInt32LE(cd.length, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...locals, cd, end]);
}

test('classifyFact: ok when the quote stands, changed with the nearest excerpt when not, unreachable on a failed fetch', () => {
  const ok = classifyFact(fact(), { ok: true, text: `Aktuelles. ${QUOTE} ${LONG}` }, '2026-11-13');
  assert.equal(ok.status, 'ok');
  const changed = classifyFact(fact(), { ok: true, text: `${'Anderes Thema. '.repeat(40)}Seit 1. Januar 2027 gilt ein Mindestlohn von 14,60 Euro. ${'Noch etwas. '.repeat(40)}` }, '2026-11-13');
  assert.equal(changed.status, 'changed');
  assert.match(changed.excerpt, /14,60 Euro/);
  assert.ok(changed.excerpt.length < 600);
  const down = classifyFact(fact(), { ok: false, status: 403, error: 'HTTP 403' }, '2026-11-13');
  assert.deepEqual([down.status, down.reason, down.httpStatus], ['unreachable', 'HTTP 403', 403]);
  const pdf = classifyFact(fact(), { ok: false, status: 200, noPdfReader: true, error: 'PDF source, but pdftotext is not installed on this machine' }, '2026-11-13');
  assert.equal(pdf.noPdfReader, true);
});

test('classifyFact: due when validUntil passed or ends within 30 days, or a page passed its reviewBy; a derived fact is never fetched', () => {
  const good = { ok: true, text: QUOTE };
  assert.equal(classifyFact(fact({ validUntil: '2026-12-31' }), good, '2026-11-13').status, 'ok'); // 48 days
  const soon = classifyFact(fact({ validUntil: '2026-12-13' }), good, '2026-11-13');
  assert.deepEqual([soon.status, soon.due[0].kind, soon.due[0].daysLeft], ['due', 'expires-soon', 30]);
  assert.equal(classifyFact(fact({ validUntil: '2026-11-01' }), good, '2026-11-13').due[0].kind, 'expired');
  const review = dueReasons(fact({ pages: [{ path: '/a/', reviewBy: '2026-11-12' }, { path: '/b/', reviewBy: '2026-11-13' }] }), '2026-11-13');
  assert.deepEqual(review, [{ kind: 'page-review', path: '/a/', reviewBy: '2026-11-12' }]);
  // A changed quote wins over due: the person sees it in the changed list, with the due reasons attached.
  const both = classifyFact(fact({ validUntil: '2026-11-01' }), { ok: true, text: 'nichts' }, '2026-11-13');
  assert.deepEqual([both.status, both.due.length], ['changed', 1]);
  assert.equal(classifyFact(fact({ derived: true }), null, '2026-11-13').status, 'ok');
});

test('quoteStands: spacing next to punctuation and case do not count as a change; a different digit does', () => {
  const stored = 'The Schengen area is composed of 29 countries : 25 EU Member States and 4 non-EU countries (Iceland, Norway, Switzerland and Liechtenstein).';
  const today = 'The Schengen area is composed of 29 countries: 25 EU Member States and 4 non-EU countries ( Iceland, Norway, Switzerland and Liechtenstein).';
  assert.equal(quoteStands(today, stored), true);
  assert.equal(quoteStands(today.replace('29 countries', '30 countries'), stored), false);
  assert.equal(quoteStands('x', 'kurz'), false);
});

test('priceDue lists a price sheet that ends within 45 days or has ended', () => {
  assert.equal(priceDue({ validUntil: '2026-12-31' }, '2026-11-13'), null);
  assert.deepEqual(priceDue({ validUntil: '2026-12-28' }, '2026-11-13'), { daysLeft: 45, expired: false });
  assert.deepEqual(priceDue({ validUntil: '2026-11-01' }, '2026-11-13'), { daysLeft: -12, expired: true });
});

test('politeQueue: one request per host at a time, a delay between requests to the same host, hosts in parallel', async () => {
  const active = new Map();
  let maxPerHost = 0;
  let maxTotal = 0;
  let total = 0;
  const sleeps = [];
  const task = (url) => ({
    url,
    run: async () => {
      const h = new URL(url).host;
      active.set(h, (active.get(h) ?? 0) + 1);
      total++;
      maxPerHost = Math.max(maxPerHost, active.get(h));
      maxTotal = Math.max(maxTotal, total);
      await new Promise((r) => setTimeout(r, 5));
      active.set(h, active.get(h) - 1);
      total--;
    },
  });
  const tasks = ['https://a.gov/1', 'https://a.gov/2', 'https://a.gov/3', 'https://b.gov/1', 'https://c.gov/1'].map(task);
  await politeQueue(tasks, { concurrency: 2, delayMs: 700, sleep: async (ms) => sleeps.push(ms) });
  assert.equal(maxPerHost, 1);
  assert.equal(maxTotal, 2);
  assert.deepEqual(sleeps, [700, 700]); // two gaps inside a.gov, none for single-request hosts
});

test('runWatch: one fetch per source URL, statuses per fact, due price lists probed, counts and a Turkish summary', async () => {
  const calls = [];
  const fetch = async (url) => {
    calls.push(url);
    if (url === 'https://www.bmas.de/a') return resp(html(`Aktuelles ${QUOTE}`));
    if (url === 'https://www.bmas.de/b') return resp(html('Seit 1. Januar 2026 gilt ein Mindestlohn von 14,10 Euro.'));
    if (url === 'https://school.example/prices') return resp('ok');
    return resp('Forbidden', { status: 403 });
  };
  const manifest = {
    builtAt: '2026-11-12T00:00:00Z',
    facts: [
      fact(),
      fact({ id: 'fact:demo.monthly', key: 'monthly', quote: QUOTE }),
      fact({ id: 'fact:demo.other', key: 'other', sourceUrl: 'https://www.bmas.de/b', value: '13,90 euro' }),
      fact({ id: 'fact:demo.blocked', key: 'blocked', sourceUrl: 'https://www2.daad.de/c' }),
      fact({ id: 'fact:demo.calc-x', key: 'calc-x', derived: true, sourceUrl: 'https://never.example/' }),
    ],
    priceSheets: [
      { id: 'price:soon', campus: 'soon', label: 'Dublin', pricesUrl: 'https://school.example/prices', validUntil: '2026-11-30', pages: [] },
      { id: 'price:later', campus: 'later', label: 'Londra', pricesUrl: 'https://school.example/later', validUntil: '2027-12-31', pages: [] },
    ],
  };
  const r = await runWatch(manifest, { fetch, spawn: noSpawn, today: '2026-11-13', sleep: async () => undefined, pdfReader: true, now: () => new Date('2026-11-13T06:00:00Z') });
  assert.deepEqual(r.items.map((i) => [i.key, i.status]), [['hourly', 'ok'], ['monthly', 'ok'], ['other', 'changed'], ['blocked', 'unreachable'], ['calc-x', 'ok']]);
  assert.equal(calls.filter((u) => u === 'https://www.bmas.de/a').length, 1);
  assert.ok(!calls.includes('https://never.example/'));
  assert.deepEqual(r.prices.map((p) => [p.campus, p.daysLeft, p.answers.ok]), [['soon', 17, true]]);
  assert.deepEqual([r.counts.total, r.counts.ok, r.counts.changed, r.counts.unreachable, r.counts.sources, r.counts.prices], [5, 3, 1, 1, 3, 1]);
  const text = summaryText(r);
  assert.match(text, /değişmiş 1/);
  assert.match(text, /demo\.other: 13,90 euro/);
  assert.match(text, /kaynak: https:\/\/www\.bmas\.de\/b/);
  assert.match(text, /sayfa: \/ulkeler\/almanya\/demo\//);
  // --limit
  const limited = await runWatch(manifest, { fetch, spawn: noSpawn, today: '2026-11-13', sleep: async () => undefined, pdfReader: true, limit: 1 });
  assert.equal(limited.items.length, 1);
});

test('runWatch never crashes on a source that throws while it is read', async () => {
  const fetch = async () => ({ ok: true, status: 200, headers: { get: () => 'text/html' }, arrayBuffer: async () => { throw new Error('socket hang up'); } });
  const r = await runWatch({ facts: [fact()], priceSheets: [] }, { fetch, spawn: noSpawn, today: '2026-11-13', sleep: async () => undefined, pdfReader: true });
  assert.equal(r.items[0].status, 'unreachable');
  assert.match(r.items[0].reason, /socket hang up/);
});

test('fetchSource: CSV and JSON are read as text, a ZIP or workbook through zip-text, a PDF without pdftotext is not downloaded', async () => {
  const csv = await fetchSource('https://www.nomisweb.co.uk/a.data.csv?x=1', { fetch: async () => resp(`"2025","Cardiff","W06000015",381516\n${'"x","y"\n'.repeat(80)}`, { type: 'text/csv' }), spawn: noSpawn });
  assert.equal(csv.ok, true);
  assert.match(csv.text, /"2025","Cardiff","W06000015",381516/);
  const zip = makeZip({ 'data.csv': `"058091";"Roma";999;1307339;1437723;2745062\n${'"1";"x";2\n'.repeat(60)}` });
  const z = await fetchSource('https://demo.istat.it/x.zip', { fetch: async () => resp(new Uint8Array(zip), { type: 'application/zip' }), spawn: noSpawn });
  assert.equal(z.ok, true);
  assert.match(z.text, /"Roma";999;1307339/);
  let read = false;
  const pdf = await fetchSource('https://a.gov/x.pdf', {
    fetch: async () => ({ ok: true, status: 200, headers: { get: (k) => (k === 'content-type' ? 'application/pdf' : null) }, arrayBuffer: async () => { read = true; return new ArrayBuffer(8); } }),
    pdfReader: false,
  });
  assert.deepEqual([pdf.ok, pdf.noPdfReader, read], [false, true, false]);
});

test('zipToText reads an xlsx workbook as rows of cell values joined by one space', () => {
  const shared = '<sst><si><t>United States</t></si><si><t>Geographic Area</t></si></sst>';
  const sheet = '<worksheet><sheetData><row r="1"><c r="A1" t="s"><v>1</v></c></row><row r="2"><c r="A2" t="s"><v>0</v></c><c r="B2"><v>331516113</v></c><c r="C2"><v>341784857</v></c></row></sheetData></worksheet>';
  const text = zipToText(makeZip({ 'xl/workbook.xml': '<workbook/>', 'xl/sharedStrings.xml': shared, 'xl/worksheets/sheet1.xml': sheet }));
  assert.equal(text, 'Geographic Area\nUnited States 331516113 341784857');
});

test('buildManifest maps every fact to the site paths of the pages that use it, with their reviewBy; fixture pages are left out', () => {
  const root = mkdtempSync(join(tmpdir(), 'cg-watch-'));
  const put = (rel, text) => {
    mkdirSync(dirname(join(root, rel)), { recursive: true });
    writeFileSync(join(root, rel), text);
  };
  put('src/content/facts/demo.json', JSON.stringify({ topic: 'demo', title: 'Demo', changedAt: '2026-01-05', items: [
    { key: 'hourly', label: 'Saatlik', value: '13,90 euro', amount: 13.9, sourceName: 'BMAS', sourceUrl: 'https://www.bmas.de/a', quote: QUOTE, checked: '2026-01-05', validUntil: '2026-12-31' },
    { key: 'unused', label: 'Boşta', value: '5 euro', sourceName: 'BMAS', sourceUrl: 'https://www.bmas.de/b', quote: 'Ein ganz anderer Satz mit 5 Euro.', checked: '2026-01-05' },
  ] }));
  put('src/content/pages/a.md', '---\npath: /ulkeler/almanya/a/\nreviewBy: 2027-01-05\n---\nSatır {{fact:demo.hourly}}.\n');
  put('src/content/pages/b.md', '---\npath: "/rehber/b/"\n---\n[[facts:demo]]\n');
  put('src/content/pages/_fixtures/f.md', '---\npath: /fixture/f/\n---\n{{fact:demo.hourly}}\n');
  put('src/content/campuses/x-dublin.json', JSON.stringify({ id: 'x-dublin', cityName: 'Dublin', priceYear: 2026, pricesUrl: 'https://x.example/prices', pricesChecked: '2026-11-01' }));
  put('src/content/priceSheets/x-dublin.json', JSON.stringify({ campus: 'x-dublin', validUntil: '2026-12-31' }));
  put('src/content/pages/okullar/x-dublin.md', '---\npath: /dil-okullari/irlanda/dublin/x/\n---\nMetin.\n');
  const m = buildManifest(root, { now: () => new Date('2026-11-13T00:00:00Z') });
  const hourly = m.facts.find((f) => f.key === 'hourly');
  assert.deepEqual(hourly.pages, [
    { path: '/rehber/b/', file: 'src/content/pages/b.md' },
    { path: '/ulkeler/almanya/a/', file: 'src/content/pages/a.md', reviewBy: '2027-01-05' },
  ]);
  assert.deepEqual(m.facts.find((f) => f.key === 'unused').pages, [{ path: '/rehber/b/', file: 'src/content/pages/b.md' }]);
  assert.equal(hourly.validUntil, '2026-12-31');
  assert.deepEqual(m.priceSheets.map((p) => [p.id, p.pricesUrl, p.validUntil, p.pages[0]?.path]), [['price:x-dublin', 'https://x.example/prices', '2026-12-31', '/dil-okullari/irlanda/dublin/x/']]);
  assert.deepEqual(pageInfo('---\npath: /a/\nreviewBy: "2026-12-01"\n---\n'), { path: '/a/', reviewBy: '2026-12-01' });
});

test('watch rules: a fact rule wins over a url rule, a url rule over a prefix rule, a prefix rule over a host rule', () => {
  const rules = [
    { host: 'www.a.gov', mode: 'manual', reason: 'host' },
    { prefix: 'https://www.a.gov/data/', read: 'https://www.a.gov/data.csv' },
    { url: 'https://www.a.gov/data/t.html', parts: ' / ' },
    { fact: 'demo.special', pdfLayout: false },
  ];
  const f = (key, sourceUrl) => watchRuleFor({ topic: 'demo', key, sourceUrl }, rules);
  assert.deepEqual(f('x', 'https://www.a.gov/other'), { mode: 'manual', reason: 'host' });
  assert.deepEqual(f('x', 'https://www.a.gov/data/u.html'), { read: 'https://www.a.gov/data.csv' });
  assert.deepEqual(f('x', 'https://www.a.gov/data/t.html'), { parts: ' / ' });
  assert.deepEqual(f('special', 'https://www.a.gov/data/t.html'), { pdfLayout: false });
  assert.equal(f('x', 'https://www.b.gov/'), null);
  // The shipped rules: every manual rule has a reason, every read URL is https.
  for (const r of WATCH_RULES) {
    if (r.mode === 'manual') assert.ok(r.reason?.length > 20, JSON.stringify(r));
    if (r.read) assert.ok(r.read.startsWith('https://'), r.read);
  }
});

test('runWatch: a manual source is not fetched; a read rule fetches the official copy; parts and reading-order PDF', async () => {
  const calls = [];
  const spawnCalls = [];
  const fetch = async (url) => {
    calls.push(url);
    if (url === 'https://www.a.gov/data.csv') return resp(`"2025","x",${QUOTE}\n`, { type: 'text/csv' });
    if (url === 'https://www.a.gov/rows') return resp(html(`Erste Zeile 13,90 Euro im Jahr und mehr. ${QUOTE} Zweite Zeile 14,90 Euro im Jahr.`));
    if (url === 'https://www.a.gov/x.pdf') return { ok: true, status: 200, headers: { get: (k) => (k === 'content-type' ? 'application/pdf' : null) }, arrayBuffer: async () => new TextEncoder().encode('%PDF-1.4').buffer };
    return resp('Forbidden', { status: 403 });
  };
  const spawn = (cmd, args) => {
    spawnCalls.push(args);
    return { status: 0, stdout: args.includes('-layout') ? `Seit 1. Januar 2026 gilt ein     | Spalte\nMindestlohn von 13,90 Euro.  | Spalte${LONG}` : `${QUOTE}\n${LONG}`, stderr: '' };
  };
  const manifest = {
    facts: [
      fact({ id: 'fact:demo.m', key: 'm', sourceUrl: 'https://www.blocked.gov/a', watch: { mode: 'manual', reason: 'Site otomatik istekleri engelliyor' } }),
      fact({ id: 'fact:demo.read', key: 'read', sourceUrl: 'https://www.a.gov/page', watch: { read: 'https://www.a.gov/data.csv' } }),
      fact({ id: 'fact:demo.parts', key: 'parts', sourceUrl: 'https://www.a.gov/rows', quote: 'Erste Zeile 13,90 Euro im Jahr / Zweite Zeile 14,90 Euro im Jahr', watch: { parts: ' / ' } }),
      fact({ id: 'fact:demo.noparts', key: 'noparts', sourceUrl: 'https://www.a.gov/rows', quote: 'Erste Zeile 13,90 Euro im Jahr / Zweite Zeile 14,90 Euro im Jahr' }),
      fact({ id: 'fact:demo.pdf', key: 'pdf', sourceUrl: 'https://www.a.gov/x.pdf', watch: { pdfLayout: false } }),
      fact({ id: 'fact:demo.due', key: 'due', sourceUrl: 'https://www.blocked.gov/b', validUntil: '2026-11-20', watch: { mode: 'manual', reason: 'Site otomatik istekleri engelliyor' } }),
    ],
    priceSheets: [],
  };
  const r = await runWatch(manifest, { fetch, spawn, today: '2026-11-13', sleep: async () => undefined, pdfReader: true });
  assert.deepEqual(r.items.map((i) => [i.key, i.status]), [['m', 'manual'], ['read', 'ok'], ['parts', 'ok'], ['noparts', 'changed'], ['pdf', 'ok'], ['due', 'due']]);
  assert.ok(!calls.some((u) => u.includes('blocked.gov')));
  assert.ok(!calls.includes('https://www.a.gov/page'));
  assert.deepEqual(spawnCalls.filter((a) => a[0] !== '-v').map((a) => a.includes('-layout')), [false]);
  assert.deepEqual([r.counts.manual, r.counts.manualSources, r.counts.changed], [1, 1, 1]);
  const text = summaryText(r);
  assert.match(text, /elle kontrol 1 \(1 kaynak\)/);
  assert.match(text, /Elle kontrol .*\n- https:\/\/www\.blocked\.gov\/a: Site otomatik istekleri engelliyor/);
});

test('htmlToText keeps image alt text, text after a "--!>" comment end and text linkedom leaves outside <body>', () => {
  const chart = htmlToText('<html><body><p>Residence</p><img src="g.png" alt="Foreign countries: 12%"></body></html>').text;
  assert.match(chart, /Foreign countries: 12%/);
  const comment = htmlToText('<html><body><!-- old footer --!><p>Yasal Uyarı ve Kullanım Şartları</p></body></html>').text;
  assert.match(comment, /Yasal Uyarı/);
  const outside = htmlToText('<html><head><title>T</title></head><noscript><p>x</p></noscript><body></body><div><p>IELTS Academic 6.5</p></div></html>').text;
  assert.match(outside, /IELTS Academic 6\.5/);
});

test('fetchSource: a PDF address that answers with a web page is a block, not a broken PDF', async () => {
  let spawned = false;
  const r = await fetchSource('https://dokuman.a.gov/k.pdf', { fetch: async () => resp('<html><head><title>Erişim Engellendi</title></head><body><p>Engellendi</p></body></html>'), spawn: () => { spawned = true; return { status: 0, stdout: '' }; } });
  assert.deepEqual([r.ok, spawned], [false, false]);
  assert.match(r.error, /answered with a web page \("Erişim Engellendi"\)/);
});

test('excelNumber shows a stored double as Excel does (15 significant digits) and keeps every other cell', () => {
  assert.equal(excelNumber('47709.899999999994'), '47709.9');
  assert.equal(excelNumber('357684.22000000009'), '357684.22');
  for (const v of ['83577140', '0.45', '1.5E-3', '12345678901234567890', 'abc', '139.70']) assert.equal(excelNumber(v), v);
});

test('the watcher never reaches a model: its modules import no Gemini client, model table or engine settings', () => {
  const here = dirname(new URL(import.meta.url).pathname);
  for (const rel of ['../watch/core.mjs', '../engine/fetch-source.mjs', '../engine/zip-text.mjs', '../watch/manifest.mjs', '../watch/source-rules.mjs', '../watch/prices.mjs', '../watch/price-rules.mjs', '../watch.mjs', '../../server/watch.mjs']) {
    const src = readFileSync(join(here, rel), 'utf8');
    const imports = [...src.matchAll(/from '([^']+)'/g)].map((m) => m[1]);
    for (const bad of ['gemini', 'models.mjs', 'settings.mjs', 'research.mjs', 'pipeline']) {
      assert.ok(!imports.some((i) => i.includes(bad)), `${rel} imports ${bad}`);
    }
  }
});

// The price-list watcher (scripts/watch/prices.mjs): number normalisation, our sheet's amounts, new-year detection,
// fingerprint diff, the run with all statuses, and the CLI. Fetch (and pdftotext) are always injected: no network.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { htmlToText } from '../engine/fetch-source.mjs';
import {
  amountPattern,
  amountStands,
  canonicalAmount,
  classifyPriceList,
  diffAmounts,
  findNewYear,
  findNewYearLink,
  fingerprint,
  nextYearUrls,
  priceSummaryText,
  runPriceWatch,
  sheetAmounts,
  textAmounts,
  withoutLinkTexts,
} from '../watch/prices.mjs';
import { PRICE_RULES, priceRuleFor } from '../watch/price-rules.mjs';
import { buildManifest } from '../watch/manifest.mjs';
import { main } from '../watch.mjs';

const ROOT = new URL('../..', import.meta.url).pathname;
const FILLER = ' Our school offers a friendly place to learn English with experienced teachers and small classes.'.repeat(5);
const resp = (body, { status = 200, type = 'text/html; charset=utf-8', url } = {}) => ({
  ok: status >= 200 && status < 300,
  status,
  ...(url ? { url } : {}),
  headers: { get: (k) => (k.toLowerCase() === 'content-type' ? type : null) },
  arrayBuffer: async () => new TextEncoder().encode(body).buffer,
});
const page = (inner) => `<html><head><title>Prices</title></head><body><main>${inner}<p>${FILLER}</p></main></body></html>`;
const noSleep = async () => undefined;

const sheet = (over = {}) => ({
  id: 'price:demo-dublin',
  campus: 'demo-dublin',
  label: 'Dublin: okul fiyat listesi (2026)',
  pricesUrl: 'https://school.example/prices',
  pricesChecked: '2026-11-01',
  validUntil: '2026-12-31',
  priceYear: 2026,
  currency: 'EUR',
  pages: [{ path: '/dil-okullari/irlanda/dublin/demo/', file: 'x.md' }],
  amounts: [
    { amount: 300, label: 'GE20, 1-8 hafta: haftalık' },
    { amount: 1500, label: 'GE30, 1-8 hafta: haftalık' },
    { amount: 27.5, label: 'Haftalık ücret: Materyal' },
  ],
  ...over,
});
const goodTable = '<table><tr><td>1-8</td><td>€300</td></tr><tr><td>1-8</td><td>1.500,00 €</td></tr><tr><td>Materials</td><td>27,50 EUR / week</td></tr></table>';

test('amountPattern: thousand separators, decimals and currency signs before or after are all the same amount', () => {
  for (const s of ['1500', '1.500', '1,500', '1 500', '1 500', '1 500', '1 500', "1'500", '1.500,00', '1,500.00', '£1,500', '1,500 GBP', 'EUR1500', '1.500,-', '€ 1.500']) {
    assert.ok(amountStands(`Fee ${s} per week`, 1500), s);
  }
  for (const s of ['27.50', '27,50', '27.5', '27,5', '$27.50', '27,50 USD']) assert.ok(amountStands(`Materials ${s}`, 27.5), s);
  assert.ok(amountStands('Tuition 585.00 per week', 585));
  assert.ok(amountStands('12 weeks 585', 585)); // two cells with a space between
});

test('amountPattern: part of another number is not the amount', () => {
  for (const s of ['1.585', '1,585', '5850', '1585', '585.5', '585,000', '585.25']) assert.equal(amountStands(`Fee ${s} total`, 585), false, s);
  assert.equal(amountStands('Fee 27.55', 27.5), false);
  assert.equal(amountStands('Fee 1,50', 1500), false);
  assert.equal(amountStands('Fee 15000', 1500), false);
  assert.match('x 2,400 y', amountPattern(2400));
});

test('canonicalAmount and textAmounts: one value per amount however it is printed; years and single digits left out', () => {
  assert.equal(canonicalAmount('1.500'), '1500');
  assert.equal(canonicalAmount('1,500.00'), '1500');
  assert.equal(canonicalAmount('1.500,50'), '1500.50');
  assert.equal(canonicalAmount('27,5'), '27.50');
  assert.equal(canonicalAmount('1 500'), '1500');
  assert.deepEqual(textAmounts('€300 €1.500 £27.50 $40 CAD 99 and 2027'), ['1500', '27.50', '300', '40', '99']);
  // Fewer than five amounts with a currency: every number of two or more digits that is not a year.
  assert.deepEqual(textAmounts('Prices 2027 in EUR: 300 270 1,500 and 5'), ['1500', '270', '300']);
});

test('diffAmounts: added and removed as multisets, capped with the full counts kept', () => {
  assert.deepEqual(diffAmounts(['300', '300', '40'], ['300', '310', '40']), { added: ['310'], removed: ['300'], addedCount: 1, removedCount: 1 });
  const many = diffAmounts([], Array.from({ length: 30 }, (_, i) => String(100 + i)), 5);
  assert.equal(many.added.length, 5);
  assert.equal(many.addedCount, 30);
  const a = fingerprint('Prices  €300\n€310 €320 €330 €340');
  const b = fingerprint('Prices €300 €310 €320 €330 €340');
  assert.equal(a.hash, b.hash); // whitespace is not a change
  assert.notEqual(a.hash, fingerprint('Prices €300 €310 €320 €330 €345').hash);
});

test('sheetAmounts: every band, step total, accommodation and fee with a Turkish row label; totals as alternatives; zero left out', () => {
  const list = sheetAmounts({
    extraFees: [
      { name: 'Kayıt ücreti', amount: 75 },
      { name: 'Ücretsiz test', amount: 0 },
    ],
    weeklyFees: [{ label: 'Materyal', amount: 27.5 }],
    accommodation: [
      { type: 'Aile yanı', perWeek: 245, weeksMin: 2, weeksMax: 2 },
      { type: 'Aile yanı', perWeek: 205, weeksMin: 3, weeksMax: 60, after: { weeks: 2, total: 490 } },
    ],
    courses: [
      {
        course: 'GE20',
        bands: [
          { weeksMin: 1, weeksMax: 12, pricePerWeek: 200 },
          { weeksMin: 13, weeksMax: 52, pricePerWeek: 160, after: { weeks: 12, total: 2400 } },
        ],
      },
      { course: 'Long', bands: [{ weeksMin: 25, weeksMax: 25, pricePerWeek: 130 }] },
    ],
  });
  const by = (label) => list.find((a) => a.label === label);
  assert.deepEqual(by('GE20, 1-12 hafta: haftalık'), { amount: 200, label: 'GE20, 1-12 hafta: haftalık', alt: [2400] });
  assert.deepEqual(by('GE20: ilk 12 hafta toplam'), { amount: 2400, label: 'GE20: ilk 12 hafta toplam', alt: [200] });
  assert.deepEqual(by('Long, 25 hafta: haftalık').alt, [3250]);
  assert.deepEqual(by('Konaklama: Aile yanı (2 hafta): haftalık').alt, [490]);
  assert.ok(by('Konaklama: Aile yanı: ilk 2 hafta toplam'));
  assert.ok(by('Ücret: Kayıt ücreti'));
  assert.ok(by('Haftalık ücret: Materyal'));
  assert.equal(list.some((a) => a.amount === 0), false);
  // A band from week 1 has no total alternative of its own start ("1 x price" is the price).
  assert.equal(list.find((a) => a.amount === 160).alt, undefined);
});

test('findNewYear: a newer price year near a price word; dates, carry-over rules, announcements and year tabs are not', () => {
  assert.equal(findNewYear('Our Prices 2027 are online', 2026).year, 2027);
  assert.equal(findNewYear('Download the 2027 Price List', 2026).year, 2027);
  assert.equal(findNewYear('Kursgebühren 2027', 2026).year, 2027);
  assert.equal(findNewYear('2027/28 tuition fees', 2026).year, 2027);
  assert.equal(findNewYear('Prices 2027', 2027), null); // not newer
  assert.equal(findNewYear('Prices 2031', 2027), null); // too far ahead
  assert.equal(findNewYear('Fees valid until 31.12.2027', 2026), null);
  assert.equal(findNewYear('Prices valid until December 2027', 2026), null);
  assert.equal(findNewYear('fees apply to courses ending 2027-03-31', 2026), null);
  assert.equal(findNewYear('Induction Mon at 08:45 fee 2027 • 01 Jan • 31 May', 2026), null);
  assert.equal(findNewYear('All registrations for studies in 2027 received by October 31, 2026 will be charged 2026 fees', 2026), null);
  assert.equal(findNewYear('a customized price quote 2027 2028 WINTER CAMP', 2027), null);
  assert.equal(findNewYear('All stays from 22/08/2027 will have 2028 fees applied when available.', 2027), null);
  assert.equal(findNewYear('Brochure 2026-2027 and prices', 2026), null); // a range is read as its first year
  assert.equal(findNewYear('Our new 2027 course timetable', 2026), null); // no price word
  const hit = findNewYear(`${'x '.repeat(100)}Price list 2027 now available${' y'.repeat(100)}`, 2026);
  assert.match(hit.snippet, /^\.\.\..*Price list 2027 now available.*\.\.\.$/);
});

test('findNewYearLink, withoutLinkTexts and nextYearUrls', () => {
  const link = findNewYearLink([{ href: 'https://s.example/a.pdf', text: 'Terms' }, { href: 'https://s.example/files/Price-List-2027.pdf', text: 'Download' }], 2026);
  assert.deepEqual(link, { year: 2027, snippet: 'Download', link: 'https://s.example/files/Price-List-2027.pdf' });
  assert.equal(findNewYearLink([{ href: 'https://s.example/did_Prices_2027_EN.pdf', text: '' }], 2026).year, 2027);
  assert.equal(findNewYearLink([{ href: 'https://s.example/brochure-2027.pdf', text: 'Brochure' }], 2026), null);
  assert.equal(withoutLinkTexts('Menu 2027 Intake Dates & Fees here', [{ href: 'x', text: '2027 Intake Dates & Fees' }]).includes('2027'), false);
  assert.deepEqual(nextYearUrls('https://s.example/uploads/2026/03/Price-List-2026.pdf', 2026), ['https://s.example/uploads/2026/03/Price-List-2027.pdf', 'https://s.example/uploads/2027/03/Price-List-2027.pdf']);
  assert.deepEqual(nextYearUrls('https://s.example/prices/', 2026), []);
});

test('htmlToText with cells keeps two table cells apart and returns absolute links', () => {
  const html = '<table><tr><td>1-12</td><td>585</td></tr></table><a href="/p/2027.pdf">2027 prices</a>';
  assert.match(htmlToText(html).text, /1-12585/); // the figure watcher's text is unchanged
  const r = htmlToText(html, { cells: true, links: true, baseUrl: 'https://s.example/prices/' });
  assert.match(r.text, /1-12 +585/);
  assert.deepEqual(r.links, [{ href: 'https://s.example/p/2027.pdf', text: '2027 prices' }]);
});

test('classifyPriceList: missing wins over new year over page change; an unreadable source never alarms', () => {
  const s = sheet();
  const all = new Set([0, 1, 2]);
  const newYear = { year: 2027, snippet: 'Prices 2027' };
  const changed = { added: ['310'], removed: ['300'], addedCount: 1, removedCount: 1 };
  assert.equal(classifyPriceList(s, [{ url: 'a', ok: true, found: all }]).status, 'ok');
  assert.equal(classifyPriceList(s, [{ url: 'a', ok: true, found: all, changed }]).status, 'page-changed');
  assert.equal(classifyPriceList(s, [{ url: 'a', ok: true, found: all, newYear, changed }]).status, 'new-year');
  const missing = classifyPriceList(s, [{ url: 'a', ok: true, found: new Set([0, 2]), newYear }]);
  assert.equal(missing.status, 'prices-missing');
  assert.deepEqual(missing.missing, [{ amount: 1500, label: 'GE30, 1-8 hafta: haftalık' }]);
  assert.equal(missing.newYear.year, 2027);
  // Found in either of two sources is found.
  assert.equal(classifyPriceList(s, [{ url: 'a', ok: true, found: new Set([0]) }, { url: 'b', ok: true, found: new Set([1, 2]) }]).status, 'ok');
  const down = classifyPriceList(s, [{ url: 'a', ok: true, found: new Set([0]) }, { url: 'b', ok: false, reason: 'HTTP 403', found: new Set() }]);
  assert.equal(down.status, 'unreadable');
  assert.equal(down.reason, 'HTTP 403');
  assert.equal(classifyPriceList(sheet({ watch: { mode: 'manual', reason: 'image' } }), []).status, 'manual');
});

test('runPriceWatch: ok, prices-missing with the row label, unreadable, manual (not fetched), one fetch for a shared list', async () => {
  const calls = [];
  const fetch = async (url) => {
    calls.push(url);
    if (url === 'https://school.example/prices') return resp(page(goodTable));
    if (url === 'https://other.example/list') return resp(page('<table><tr><td>1-8</td><td>€300</td></tr><tr><td>Materials</td><td>€27.50</td></tr></table>'));
    return resp('Forbidden', { status: 403 });
  };
  const manifest = {
    priceSheets: [
      sheet(),
      sheet({ id: 'price:demo-cork', campus: 'demo-cork' }),
      sheet({ id: 'price:demo-galway', campus: 'demo-galway', pricesUrl: 'https://other.example/list' }),
      sheet({ id: 'price:demo-limerick', campus: 'demo-limerick', pricesUrl: 'https://blocked.example/list' }),
      sheet({ id: 'price:demo-sligo', campus: 'demo-sligo', pricesUrl: 'https://image.example/list', watch: { mode: 'manual', reason: 'Görüntü' } }),
      { id: 'price:old', campus: 'old', pricesUrl: 'https://old.example/', validUntil: '2026-12-31' }, // no amounts: not checked
    ],
  };
  const r = await runPriceWatch(manifest, { fetch, sleep: noSleep, delayMs: 0, pdfReader: true, now: () => new Date('2026-11-13T06:00:00Z') });
  const by = Object.fromEntries(r.items.map((i) => [i.campus, i]));
  assert.equal(by['demo-dublin'].status, 'ok');
  assert.equal(by['demo-cork'].status, 'ok');
  assert.equal(calls.filter((u) => u === 'https://school.example/prices').length, 1);
  assert.equal(by['demo-galway'].status, 'prices-missing');
  assert.deepEqual(by['demo-galway'].missing, [{ amount: 1500, label: 'GE30, 1-8 hafta: haftalık' }]);
  assert.equal(by['demo-limerick'].status, 'unreadable');
  assert.equal(by['demo-sligo'].status, 'manual');
  assert.equal(calls.includes('https://image.example/list'), false);
  assert.equal(by.old, undefined);
  assert.deepEqual([r.counts.total, r.counts.ok, r.counts['prices-missing'], r.counts.unreadable, r.counts.manual], [5, 2, 1, 1, 1]);
  assert.ok(r.fingerprints['https://school.example/prices'].hash);
  assert.equal(r.fingerprints['https://blocked.example/list'], undefined);
  const text = priceSummaryText(r);
  assert.match(text, /Fiyat listeleri: 5 kampüs/);
  assert.match(text, /1\.500 EUR: GE30, 1-8 hafta: haftalık/);
});

test('runPriceWatch: new year from a heading, from a linked PDF, from a linked page only when it shows prices', async () => {
  const pages = {
    'https://a.example/prices': page(`<h2>Prices 2027</h2>${goodTable}`),
    'https://b.example/prices': page(`${goodTable}<a href="/files/Price-List-2027.pdf">Download</a>`),
    'https://c.example/prices': page(`${goodTable}<nav><a href="/2027-dates-fees.html">2027 Dates &amp; Fees</a></nav>`),
    'https://c.example/2027-dates-fees.html': page('<p>Course dates only, prices follow.</p>'),
    'https://d.example/prices': page(`${goodTable}<nav><a href="/2027-dates-fees.html">2027 Dates &amp; Fees</a></nav>`),
    'https://d.example/2027-dates-fees.html': page('<p>€310 €1.550 €28 €75 €90 €120</p>'),
  };
  const fetch = async (url) => (pages[url] ? resp(pages[url]) : resp('Not found', { status: 404 }));
  const manifest = { priceSheets: ['a', 'b', 'c', 'd'].map((h) => sheet({ id: `price:${h}`, campus: h, pricesUrl: `https://${h}.example/prices` })) };
  const r = await runPriceWatch(manifest, { fetch, sleep: noSleep, delayMs: 0, pdfReader: true });
  const by = Object.fromEntries(r.items.map((i) => [i.campus, i]));
  assert.equal(by.a.status, 'new-year');
  assert.match(by.a.newYear.snippet, /Prices 2027/);
  assert.equal(by.b.status, 'new-year');
  assert.equal(by.b.newYear.link, 'https://b.example/files/Price-List-2027.pdf');
  assert.equal(by.c.status, 'ok'); // the 2027 page shows no prices yet
  assert.equal(by.d.status, 'new-year');
  assert.equal(by.d.newYear.link, 'https://d.example/2027-dates-fees.html');
});

test('runPriceWatch: the same address with the next year counts only when it answers with that file, not a redirect back', async () => {
  const pdf = (text) => ({ ...resp('%PDF-1.4 fake'), _text: text });
  const files = {
    'https://e.example/Price-List-2026.pdf': pdf('GE20 €300 GE30 €1.500 Materials €27.50'),
    'https://e.example/Price-List-2027.pdf': pdf('GE20 €310'),
    'https://f.example/2026/Price-List-2026.pdf': pdf('GE20 €300 GE30 €1.500 Materials €27.50'),
    'https://f.example/2026/Price-List-2027.pdf': { ...pdf('GE20 €300'), url: 'https://f.example/2026/Price-List-2026.pdf' },
  };
  let last = '';
  const fetch = async (url) => {
    const f = files[url];
    if (!f) return resp('Not found', { status: 404 });
    last = f._text;
    return { ...f, headers: { get: (k) => (k.toLowerCase() === 'content-type' ? 'application/pdf' : null) } };
  };
  const spawn = () => ({ status: 0, stdout: `${last}${FILLER}`, stderr: '' });
  const manifest = {
    priceSheets: [
      sheet({ id: 'price:e', campus: 'e', pricesUrl: 'https://e.example/Price-List-2026.pdf' }),
      sheet({ id: 'price:f', campus: 'f', pricesUrl: 'https://f.example/2026/Price-List-2026.pdf' }),
    ],
  };
  const r = await runPriceWatch(manifest, { fetch, spawn, sleep: noSleep, delayMs: 0, concurrency: 1, pdfReader: true });
  const by = Object.fromEntries(r.items.map((i) => [i.campus, i]));
  assert.equal(by.e.status, 'new-year');
  assert.equal(by.e.newYear.link, 'https://e.example/Price-List-2027.pdf');
  assert.equal(by.f.status, 'ok');
});

test('runPriceWatch: a changed page with all our amounts is page-changed with added and removed amounts', async () => {
  let body = page(`${goodTable}<p>Exam fee €195, transfer €90</p>`);
  const fetch = async () => resp(body);
  const manifest = { priceSheets: [sheet()] };
  const first = await runPriceWatch(manifest, { fetch, sleep: noSleep, delayMs: 0, pdfReader: true });
  assert.equal(first.items[0].status, 'ok');
  const same = await runPriceWatch(manifest, { fetch, sleep: noSleep, delayMs: 0, pdfReader: true, previous: first.fingerprints });
  assert.equal(same.items[0].status, 'ok');
  body = page(`${goodTable}<p>Exam fee €205, transfer €90</p>`);
  const second = await runPriceWatch(manifest, { fetch, sleep: noSleep, delayMs: 0, pdfReader: true, previous: first.fingerprints });
  assert.equal(second.items[0].status, 'page-changed');
  assert.deepEqual([second.items[0].changes[0].added, second.items[0].changes[0].removed], [['205'], ['195']]);
  // The next run compares with this run's fingerprint.
  const third = await runPriceWatch(manifest, { fetch, sleep: noSleep, delayMs: 0, pdfReader: true, previous: second.fingerprints });
  assert.equal(third.items[0].status, 'ok');
});

test('price rules and the manifest: every sheet carries its year, currency and amounts; rules match by campus or by list address', () => {
  assert.deepEqual(priceRuleFor({ campus: 'x', pricesUrl: 'https://u' }, [{ url: 'https://u', also: ['a'] }, { campus: 'x', mode: 'manual', reason: 'r' }]), { mode: 'manual', reason: 'r' });
  assert.deepEqual(priceRuleFor({ campus: 'y', pricesUrl: 'https://u' }, [{ url: 'https://u', also: ['a'] }]), { also: ['a'] });
  assert.equal(priceRuleFor({ campus: 'z', pricesUrl: 'https://v' }, []), null);
  for (const r of PRICE_RULES) {
    assert.ok(r.campus || r.url, 'a rule names a campus or an address');
    if (r.mode === 'manual') assert.ok(r.reason && r.reason.length > 20, 'a manual rule says why');
    for (const u of r.also ?? []) assert.match(u, /^https:\/\//);
  }
  const m = buildManifest(ROOT);
  assert.ok(m.priceSheets.length >= 100);
  for (const s of m.priceSheets) {
    assert.ok(Number.isInteger(s.priceYear), s.campus);
    assert.ok(s.currency, s.campus);
    assert.ok(s.amounts.length > 0, s.campus);
    for (const a of s.amounts) assert.ok(a.amount > 0 && a.label.length > 3, `${s.campus} ${a.label}`);
  }
});

test('npm run watch -- --prices: only the price lists, a Turkish summary, fingerprints kept in the state file', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'cg-watch-prices-'));
  const state = join(dir, 'state.json');
  const out = [];
  const fetch = async () => resp('Forbidden', { status: 403 });
  const code = await main(['--prices', '--limit', '2', '--state', state, '--root', ROOT], { fetch, log: (s) => out.push(s), err: () => undefined, sleep: noSleep });
  assert.equal(code, 0);
  assert.match(out.join('\n'), /^Fiyat listeleri: 2 kampüs/);
  assert.doesNotMatch(out.join('\n'), /Rakam bekçisi/);
  assert.ok(JSON.parse(readFileSync(state, 'utf8')).fingerprints);
});

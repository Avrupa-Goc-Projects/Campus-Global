import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { DEFAULT_SETTINGS } from '../engine/settings.mjs';
import { defaultSpawn } from '../engine/util.mjs';
import { nearestExcerpt, runRefresh } from '../engine/refresh.mjs';
import { QUOTE } from './engine-fixtures.mjs';

const LONG = ' Weitere Hinweise zur Anwendung dieser Regelung finden Sie auf den folgenden Seiten des Ministeriums.'.repeat(5);
const html = (text) => `<html><head><title>T</title></head><body><main><p>${text}${LONG}</p></main></body></html>`;
const resp = (body, status = 200) => ({ ok: status === 200, status, headers: { get: () => 'text/html; charset=utf-8' }, arrayBuffer: async () => new TextEncoder().encode(body).buffer });
const FACTS = {
  topic: 'almanya-demo',
  title: 'Demo',
  changedAt: '2026-01-05',
  items: [
    { key: 'hourly', label: 'Saatlik', value: '13,90 euro', amount: 13.9, sourceName: 'BMAS', sourceUrl: 'https://www.bmas.de/a.html', quote: QUOTE, checked: '2026-01-05' },
    { key: 'other', label: 'Diğer', value: '12,00 euro', amount: 12, sourceName: 'Other', sourceUrl: 'https://www.gov.uk/b', quote: 'Der Satz mit zwölf Euro lautet: 12,00 Euro pro Stunde.', checked: '2026-01-05' },
    { key: 'blocked', label: 'Engelli', value: '5 euro', amount: 5, sourceName: 'DAAD', sourceUrl: 'https://www2.daad.de/c', quote: 'You must prove that you have 5 euros per month at your disposal.', checked: '2026-01-05' },
  ],
};
const git = (root, ...args) => defaultSpawn('git', args, { cwd: root });
function repo({ withSheets = false } = {}) {
  const root = mkdtempSync(join(tmpdir(), 'cg-ref-'));
  const put = (rel, text) => {
    mkdirSync(dirname(join(root, rel)), { recursive: true });
    writeFileSync(join(root, rel), text);
  };
  put('.gitignore', '.engine/\n');
  put('src/content/facts/almanya-demo.json', `${JSON.stringify(FACTS, null, 2)}\n`);
  put('src/content/pages/pillars/almanya-demo.md', '---\npath: /ulkeler/almanya/demo/\ntemplate: T09\nupdatedDate: 2026-01-05\n---\nSatır {{fact:almanya-demo.hourly}} ve {{fact:almanya-demo.other}} ve {{fact:almanya-demo.blocked}}.\n');
  if (withSheets) put('src/content/priceSheets/x.json', '{}');
  git(root, 'init', '-q');
  git(root, 'config', 'user.email', 'engine-test@example.invalid');
  git(root, 'config', 'user.name', 'Engine Test');
  git(root, 'add', '-A');
  git(root, 'commit', '-q', '-m', 'initial');
  return root;
}
const pages = {
  'https://www.bmas.de/a.html': html(`Aktuelles ${QUOTE}`),
  'https://www.gov.uk/b': html('Der Satz mit zwölf Euro lautet: 13,50 Euro pro Stunde.'),
};
const fetch = async (url) => (pages[url] ? resp(pages[url]) : resp('Forbidden', 403));
const go = (root, over = {}) => runRefresh({ root, settings: structuredClone(DEFAULT_SETTINGS), fetch, spawn: defaultSpawn, today: '2026-11-11', now: () => new Date('2026-11-11T09:00:00Z'), ...over });

test('nearestExcerpt finds the passage of the new text that shares the most words with the old quote', () => {
  const text = `${'Anderes Thema. '.repeat(40)}Der Satz mit zwölf Euro lautet: 13,50 Euro pro Stunde. ${'Noch etwas. '.repeat(40)}`;
  const x = nearestExcerpt(text, 'Der Satz mit zwölf Euro lautet: 12,00 Euro pro Stunde.');
  assert.match(x, /13,50 Euro pro Stunde/);
  assert.ok(x.length < 500);
  assert.equal(nearestExcerpt('', 'irgendein Satz hier im Text'), '');
});

test('a stored quote that still stands gets checked = today in one commit; a changed one goes to needs-person.json; a blocked source too', async () => {
  const root = repo();
  const r = await go(root);
  assert.deepEqual(r.confirmed.map((c) => c.key), ['hourly']);
  assert.deepEqual(r.needsPerson.map((n) => [n.key, n.kind]), [['blocked', 'fetch-failed'], ['other', 'quote-changed']]);
  const facts = JSON.parse(readFileSync(join(root, 'src/content/facts/almanya-demo.json'), 'utf8'));
  assert.equal(facts.items[0].checked, '2026-11-11');
  assert.equal(facts.items[1].checked, '2026-01-05', 'a changed value is never touched');
  assert.equal(facts.items[1].value, '12,00 euro');
  assert.equal(facts.changedAt, '2026-01-05');
  const msg = git(root, 'log', '-1', '--format=%s').stdout.trim();
  assert.equal(msg, 'engine: refresh facts checked 2026-11-11');
  assert.equal(git(root, 'status', '--porcelain').stdout.trim(), '');
  const person = JSON.parse(readFileSync(join(root, '.engine/needs-person.json'), 'utf8'));
  const changed = person.items.find((i) => i.key === 'other');
  assert.match(changed.excerpt, /13,50 Euro/);
  assert.equal(changed.sourceUrl, 'https://www.gov.uk/b');
  assert.match(person.items.find((i) => i.key === 'blocked').reason, /403/);
});

test('nothing due: no fetch, no commit', async () => {
  const root = repo();
  let calls = 0;
  const r = await go(root, { today: '2026-02-01', fetch: async () => { calls++; return resp('x'); } });
  assert.equal(calls, 0);
  assert.deepEqual(r.confirmed, []);
  assert.equal(git(root, 'log', '--format=%s').stdout.trim(), 'initial');
});

test('refresh commits do not count as article commits and never change a value, a page or the register', async () => {
  const root = repo();
  await go(root);
  const files = git(root, 'show', '--name-only', '--format=', 'HEAD').stdout.trim().split('\n');
  assert.deepEqual(files, ['src/content/facts/almanya-demo.json']);
});

test('price sheets are listed for a person and never fetched', async () => {
  const root = repo();
  const sheets = [{ topic: 'priceSheets', key: 'delfin-dublin', label: 'Dublin fiyat listesi', sourceUrl: 'https://delfinschool.com/price-list/', checked: '2026-11-10', ageDays: 1, validUntil: '2026-11-30', daysLeft: 19, reasons: [{ kind: 'expires-soon' }], usedBy: ['src/content/pages/okullar/delfin-english-school-dublin.md'] }];
  const urls = [];
  const r = await go(root, { today: '2026-02-01', due: sheets, fetch: async (u) => { urls.push(u); return resp('x'); } });
  assert.deepEqual(urls, []);
  assert.deepEqual(r.needsPerson.map((n) => [n.key, n.kind]), [['delfin-dublin', 'price-sheet']]);
  assert.ok(existsSync(join(root, '.engine/needs-person.json')));
});

test('a derived fact (calc-...) is listed for a person with its formula and never fetched', async () => {
  const root = repo();
  const file = join(root, 'src/content/facts/almanya-demo.json');
  const data = JSON.parse(readFileSync(file, 'utf8'));
  data.items.push({ key: 'calc-monthly', label: 'Aylık kazanç (hesaplama)', value: '1.205 euro', unit: 'euro (calculated)', sourceName: 'Hesaplama: 13,90 euro × 20 saat × 52 ÷ 12', sourceUrl: 'https://www.bmas.de/a.html', quote: 'Hesaplama: 13,90 euro × 20 saat × 52 ÷ 12 = 1.205 euro', checked: '2026-01-05' });
  writeFileSync(file, `${JSON.stringify(data, null, 2)}\n`);
  const due = [{ topic: 'almanya-demo', key: 'calc-monthly', label: 'x', sourceUrl: 'https://www.bmas.de/a.html', reasons: [{ kind: 'old' }], usedBy: [] }];
  const urls = [];
  const r = await go(root, { today: '2026-11-12', due, fetch: async (u) => { urls.push(u); return resp('x'); } });
  assert.deepEqual(urls, []);
  assert.deepEqual(r.needsPerson.map((n) => [n.key, n.kind, n.formula]), [['calc-monthly', 'derived', 'Hesaplama: 13,90 euro × 20 saat × 52 ÷ 12']]);
});

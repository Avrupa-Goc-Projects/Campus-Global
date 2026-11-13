import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { run, summaryOf } from '../check-facts.mjs';
import { dueReport } from '../facts-due.mjs';
import { lines } from './helpers.mjs';

const item = (over = {}) => ({
  key: 'monthly',
  label: 'Aylık geçim kanıtı',
  value: '992 euro',
  amount: 992,
  unit: 'EUR/month',
  validFrom: '1.7.2024 tarihinden itibaren',
  sourceName: 'Alman temsilcilikleri, bilgi notu',
  sourceUrl: 'https://tuerkei.diplo.de/x.pdf',
  quote: 'ayda en az 992,- (1.7.2024 tarihinden itibaren) AVRO ile finanse edeceğini',
  checked: '2026-11-10',
  stale: ['934 euro'],
  ...over,
});
const FACTS = {
  topic: 'demo',
  title: 'Demo',
  changedAt: '2026-11-10',
  items: [item(), item({ key: 'annual', label: 'Yıllık', value: '11.904 euro', amount: 11904, quote: 'bloke hesap 11.904,- AVRO yatırılmalı', stale: ['11.208 euro'] })],
};
const page = ({ updated = '2026-11-10', front = '', body = '' } = {}) => `---\npath: /ulkeler/demo/\ntemplate: T09\ntitle: "Demo sayfa"\n${front}updatedDate: ${updated}\n---\n\n${body}\n`;

function root(files = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'cg-cf-'));
  const all = { 'src/content/facts/demo.json': FACTS, ...files };
  for (const [rel, content] of Object.entries(all)) {
    if (content === null) continue;
    mkdirSync(dirname(join(dir, rel)), { recursive: true });
    writeFileSync(join(dir, rel), typeof content === 'string' ? content : JSON.stringify(content));
  }
  return dir;
}
const check = (files, opts = {}) => {
  const r = run({ root: root(files), today: '2026-11-10', ...opts });
  return lines(r.rep, summaryOf(r));
};
const PAGE = 'src/content/pages/rehber/demo.md';

test('a clean tree passes and says how much it looked at', () => {
  const r = check({ [PAGE]: page({ body: 'Aylık {{fact:demo.monthly}} ve yıllık {{fact:demo.annual}}.' }) });
  assert.equal(r.code, 0, r.text);
  assert.match(r.text, /^OK check-facts: 1 fact topic\(s\), 2 item\(s\), 1 page\(s\) with tokens, 1 file\(s\) scanned/m);
});

test('a tree without a facts folder passes', () => {
  const r = check({ 'src/content/facts/demo.json': null, [PAGE]: page({ body: 'Düz metin.' }) });
  assert.equal(r.code, 0, r.text);
  assert.match(r.text, /^OK check-facts: 0 fact topic\(s\)/m);
});

test('FAIL: a stale value anywhere in the content, frontmatter, FAQ json or budgetPresets.ts', () => {
  const r = check({
    [PAGE]: page({ front: 'description: "eski 934 euro"\n', body: 'Satır bir.\nEskiden 934 euro idi.\n' }),
    'src/content/faqs/rehber/a--1.json': { q: 'q', a: 'Tutar 11.208 euro.' },
    'src/data/budgetPresets.ts': 'export const x = { note: "yıllık 11.208 euro" };\n',
  });
  assert.equal(r.code, 1);
  assert.match(r.text, /^FAIL src\/content\/pages\/rehber\/demo\.md: stale value "934 euro" of demo\.monthly at lines 5, 10/m);
  assert.match(r.text, /^FAIL src\/content\/faqs\/rehber\/a--1\.json: stale value "11\.208 euro" of demo\.annual at line 1/m);
  assert.match(r.text, /^FAIL src\/data\/budgetPresets\.ts: stale value "11\.208 euro" of demo\.annual at line 1/m);
  assert.match(r.text, /^FAILED check-facts: 3 problem\(s\)/m);
});

test('a stale value is also caught in the other spellings of its currency', () => {
  const r = check({ [PAGE]: page({ body: 'Eskiden 934 € idi.\nSonra 934 EUR oldu.\nBir de €934.\n' }) });
  assert.equal(r.code, 1);
  assert.match(r.text, /^FAIL src\/content\/pages\/rehber\/demo\.md: stale value "934 euro" of demo\.monthly at lines 8, 9, 10/m);
});

test('a stale literal is not matched inside a longer number or in the facts folder itself', () => {
  const r = check({ [PAGE]: page({ body: 'Toplam 1934 euro ve 9.934 euro ve 934,5 euro.' }) });
  assert.equal(r.code, 0, r.text);
});

test('FAIL: a page that uses a token has an updatedDate earlier than changedAt; equal or later is fine', () => {
  const early = check({ [PAGE]: page({ updated: '2026-11-09', body: 'Aylık {{fact:demo.monthly}}.' }) });
  assert.equal(early.code, 1);
  assert.match(early.text, /^FAIL src\/content\/pages\/rehber\/demo\.md: updatedDate 2026-11-09 is earlier than changedAt 2026-11-10 of fact topic "demo"/m);
  const block = check({ [PAGE]: page({ updated: '2026-11-09', body: '[[facts:demo]]' }) });
  assert.match(block.text, /updatedDate 2026-11-09 is earlier than changedAt 2026-11-10 of fact topic "demo"/);
  assert.equal(check({ [PAGE]: page({ updated: '2026-11-10', body: '{{fact:demo.monthly}}' }) }).code, 0);
  assert.equal(check({ [PAGE]: page({ updated: '2027-01-01', body: '{{fact:demo.monthly}}' }) }).code, 0);
  // A page that does not use the topic is not held to its date.
  assert.equal(check({ [PAGE]: page({ updated: '2025-01-01', body: 'Düz metin.' }) }).code, 0);
});

test('FAIL: a page that uses a token but has no readable updatedDate', () => {
  const r = check({ [PAGE]: '---\npath: /x/\ntemplate: T09\n---\n\n{{fact:demo.monthly}}\n' });
  assert.match(r.text, /^FAIL src\/content\/pages\/rehber\/demo\.md: uses fact tokens but has no updatedDate/m);
});

test('FAIL: an unknown topic or key, a malformed token', () => {
  const r = check({ [PAGE]: page({ body: '{{fact:nope.x}} ve {{fact:demo.missing}}\n\n[[facts:nope]]\n\nKötü {{ fact:demo.monthly}}\n' }) });
  assert.equal(r.code, 1);
  assert.match(r.text, /^FAIL src\/content\/pages\/rehber\/demo\.md:8: unknown fact topic "nope"/m);
  assert.match(r.text, /^FAIL src\/content\/pages\/rehber\/demo\.md:8: unknown fact key "demo\.missing"/m);
  assert.match(r.text, /^FAIL src\/content\/pages\/rehber\/demo\.md:10: unknown fact topic "nope"/m);
  assert.match(r.text, /^FAIL src\/content\/pages\/rehber\/demo\.md:12: malformed fact token/m);
});

test('a token inside code is not a use', () => {
  const r = check({ [PAGE]: page({ updated: '2020-01-01', body: 'Yazım: `{{fact:nope.x}}`\n\n```\n{{fact:nope.y}}\n[[facts:nope]]\n```\n' }) });
  assert.equal(r.code, 0, r.text);
});

test('FAIL: a token in frontmatter or in FAQ json is never replaced', () => {
  const r = check({
    [PAGE]: page({ front: 'description: "Tutar {{fact:demo.monthly}}"\n', body: 'x' }),
    'src/content/faqs/rehber/a--1.json': { q: 'q', a: 'Tutar {{fact:demo.monthly}}' },
  });
  assert.match(r.text, /^FAIL src\/content\/pages\/rehber\/demo\.md:5: fact token in frontmatter is not replaced/m);
  assert.match(r.text, /^FAIL src\/content\/faqs\/rehber\/a--1\.json:1: fact token in a json or ts file is not replaced/m);
});

test('FAIL: an invalid facts file, a duplicate key, a stale value that is another current value', () => {
  const r = check({
    'src/content/facts/broken.json': '{ nope',
    'src/content/facts/other.json': { ...FACTS, topic: 'other', items: [item({ key: 'x', value: '75 euro', amount: 75, quote: 'Visumgebühr 75,00 Euro', stale: ['992 euro'] })] },
  });
  assert.match(r.text, /^FAIL src\/content\/facts\/broken\.json: invalid JSON/m);
  assert.match(r.text, /^FAIL src\/content\/facts\/other\.json: stale "992 euro" of x is the current value of demo\.monthly/m);
});

test('WARN: a current value typed by hand, with its place (body, frontmatter, json, ts), but not a file that only uses tokens', () => {
  const r = check({
    [PAGE]: page({ front: 'lead: "Aylık 992 euro gerekir"\n', body: 'Satır.\nAylık en az 992 euro, yani 11.904 € gerekir.\nBir de 992 euro’sundan söz edelim.\n' }),
    'src/content/pages/rehber/clean.md': page({ body: 'Aylık {{fact:demo.monthly}}.' }),
    'src/content/faqs/rehber/a--1.json': { q: 'q', a: 'Yıllık 11.904 euro.' },
    'src/data/budgetPresets.ts': 'const proof = 11904; // 11.904 EUR\n',
  });
  assert.equal(r.code, 0, r.text);
  assert.match(r.text, /^WARN src\/content\/pages\/rehber\/demo\.md: demo\.monthly typed by hand \(frontmatter line 5; body lines 10, 11\); use \{\{fact:demo\.monthly\}\} in the body$/m);
  assert.match(r.text, /^WARN src\/content\/pages\/rehber\/demo\.md: demo\.annual typed by hand \(body line 10\); use \{\{fact:demo\.annual\}\} in the body$/m);
  assert.match(r.text, /^WARN src\/content\/faqs\/rehber\/a--1\.json: demo\.annual typed by hand \(line 1\); no token mechanism here, change it by hand when the fact changes$/m);
  assert.match(r.text, /^WARN src\/data\/budgetPresets\.ts: demo\.annual typed by hand \(line 1\); no token mechanism here/m);
  assert.doesNotMatch(r.text, /clean\.md/);
});

test('WARN: items that share one printed value are reported once', () => {
  const twin = { ...FACTS, items: [item(), item({ key: 'monthly-daad' })] };
  const r = check({ 'src/content/facts/demo.json': twin, [PAGE]: page({ body: 'Aylık 992 euro.' }) });
  assert.equal((r.text.match(/^WARN .*typed by hand/gm) ?? []).length, 1, r.text);
  assert.match(r.text, /demo\.monthly typed by hand .*use \{\{fact:demo\.monthly\}\} \(or demo\.monthly-daad\) in the body/);
});

test('WARN: a fact whose source was opened more than 120 days ago', () => {
  const old = { ...FACTS, items: [item({ checked: '2026-05-01' }), item({ key: 'annual', value: '11.904 euro', amount: 11904, quote: 'bloke hesap 11.904,- AVRO yatırılmalı', checked: '2026-07-20' })] };
  const r = check({ 'src/content/facts/demo.json': old });
  assert.equal(r.code, 0, r.text);
  assert.match(r.text, /^WARN src\/content\/facts\/demo\.json: demo\.monthly checked 2026-05-01 \(193 days ago\), open https:\/\/tuerkei\.diplo\.de\/x\.pdf again$/m);
  assert.doesNotMatch(r.text, /demo\.annual checked/);
  assert.doesNotMatch(check({ 'src/content/facts/demo.json': old }, { staleDays: 200 }).text, /checked 2026-05-01/);
});

test('WARN: a fact whose validUntil is near or passed', () => {
  const soon = { ...FACTS, items: [item({ validUntil: '2026-12-15' }), item({ key: 'annual', value: '11.904 euro', amount: 11904, quote: 'bloke hesap 11.904,- AVRO yatırılmalı', validUntil: '2026-10-31' })] };
  const r = check({ 'src/content/facts/demo.json': soon });
  assert.match(r.text, /^WARN src\/content\/facts\/demo\.json: demo\.monthly is valid until 2026-12-15 \(35 days left\)/m);
  assert.match(r.text, /^WARN src\/content\/facts\/demo\.json: demo\.annual was valid until 2026-10-31 \(10 days ago\)/m);
});

test('facts:due lists what needs a person, most urgent first, with the pages that use it', () => {
  const old = { ...FACTS, items: [item({ checked: '2026-05-01' }), item({ key: 'annual', value: '11.904 euro', amount: 11904, quote: 'bloke hesap 11.904,- AVRO yatırılmalı', validUntil: '2026-10-31' })] };
  const dir = root({ 'src/content/facts/demo.json': old, [PAGE]: page({ body: 'Aylık {{fact:demo.monthly}}.' }) });
  const due = dueReport({ root: dir, today: '2026-11-10' });
  assert.deepEqual(due.map((d) => `${d.topic}.${d.key}:${d.reasons.map((r) => r.kind).join('+')}`), ['demo.annual:expired', 'demo.monthly:old-check']);
  assert.deepEqual(due[0].usedBy, []);
  assert.deepEqual(due[1].usedBy, [PAGE]);
  assert.deepEqual(dueReport({ root: root(), today: '2026-11-10' }), []);
});

// Price sheets (code review I1): the school price lists are listed next to the facts, expired or ending within 30 days.
const campus = (id, over = {}) => ({ id, school: 'x', country: 'almanya', city: 'berlin', cityName: 'Berlin', pricesUrl: `https://example.org/${id}.pdf`, pricesChecked: '2026-11-10', priceYear: 2026, currency: 'EUR', notes: [], ...over });
const sheet = (id, validUntil) => ({ campus: id, validFrom: '2026-01-01', validUntil, source: 'Test list', courses: [{ course: 'Intensive', bands: [{ weeksMin: 1, weeksMax: 52, pricePerWeek: 200 }] }] });
const sheetFiles = (list) => Object.fromEntries(list.flatMap(([id, validUntil]) => [[`src/content/priceSheets/${id}.json`, sheet(id, validUntil)], [`src/content/campuses/${id}.json`, campus(id)]]));

test('facts:due lists price sheets that are expired or end within 30 days, most urgent first', () => {
  const dir = root({
    ...sheetFiles([['soon-berlin', '2026-11-30'], ['gone-london', '2026-11-09'], ['today-cork', '2026-11-10'], ['far-malta', '2027-03-01'], ['edge-paris', '2026-12-10'], ['over-rome', '2026-12-11']]),
    'src/content/pages/okullar/gone-london.md': page({ front: 'campus: gone-london\n' }),
  });
  const due = dueReport({ root: dir, today: '2026-11-10' }).filter((d) => d.topic === 'priceSheets');
  assert.deepEqual(due.map((d) => `${d.key}:${d.reasons.map((r) => r.kind).join('+')}:${d.daysLeft}`), [
    'gone-london:expired:-1',
    'edge-paris:expires-soon:30',
    'soon-berlin:expires-soon:20',
    'today-cork:expires-soon:0',
  ]);
  assert.deepEqual(due[0].usedBy, ['src/content/pages/okullar/gone-london.md']);
  assert.equal(due[3].sourceUrl, 'https://example.org/today-cork.pdf');
  assert.equal(due[0].validUntil, '2026-11-09');
});

test('a price sheet that is far from its end, or no price sheets at all, add nothing to facts:due', () => {
  assert.deepEqual(dueReport({ root: root(sheetFiles([['far-malta', '2027-03-01']])), today: '2026-11-10' }), []);
  assert.deepEqual(dueReport({ root: root(), today: '2026-11-10' }), []);
});

test('facts-due.mjs prints the price sheets with the facts', () => {
  const dir = root(sheetFiles([['gone-london', '2026-11-09']]));
  const { NODE_TEST_CONTEXT: _ctx, ...env } = process.env;
  const out = spawnSync(process.execPath, [join(fileURLToPath(new URL('../', import.meta.url)), 'facts-due.mjs'), '--root', dir, '--today', '2026-11-10'], { encoding: 'utf8', env });
  assert.equal(out.status, 0, out.stdout + out.stderr);
  assert.match(out.stdout, /priceSheets\.gone-london\s+expired/);
});

const SCRIPTS = fileURLToPath(new URL('../', import.meta.url));
const { NODE_TEST_CONTEXT, ...ENV } = process.env;

test('check-facts.mjs CLI: exit 0 and an OK line, exit 1 and FAIL lines', () => {
  const ok = spawnSync(process.execPath, [join(SCRIPTS, 'check-facts.mjs'), '--root', root({ [PAGE]: page({ body: '{{fact:demo.monthly}}' }) }), '--today', '2026-11-10'], { encoding: 'utf8', env: ENV });
  assert.equal(ok.status, 0, ok.stdout + ok.stderr);
  assert.match(ok.stdout, /^OK check-facts: /m);
  const bad = spawnSync(process.execPath, [join(SCRIPTS, 'check-facts.mjs'), '--root', root({ [PAGE]: page({ body: 'Eskiden 934 euro.' }) }), '--today', '2026-11-10'], { encoding: 'utf8', env: ENV });
  assert.equal(bad.status, 1);
  assert.match(bad.stdout, /^FAIL \S+: stale value/m);
  assert.match(bad.stdout, /^FAILED check-facts: /m);
});

test('facts-due.mjs CLI prints the list, and json for the content engine, and exits 0', () => {
  const old = { ...FACTS, items: [item({ checked: '2026-05-01' })] };
  const dir = root({ 'src/content/facts/demo.json': old });
  const text = spawnSync(process.execPath, [join(SCRIPTS, 'facts-due.mjs'), '--root', dir, '--today', '2026-11-10'], { encoding: 'utf8', env: ENV });
  assert.equal(text.status, 0, text.stdout + text.stderr);
  assert.match(text.stdout, /demo\.monthly\s+old-check\s+checked 2026-05-01 \(193 days ago\)/);
  const json = spawnSync(process.execPath, [join(SCRIPTS, 'facts-due.mjs'), '--root', dir, '--today', '2026-11-10', '--json'], { encoding: 'utf8', env: ENV });
  assert.equal(JSON.parse(json.stdout)[0].key, 'monthly');
  const none = spawnSync(process.execPath, [join(SCRIPTS, 'facts-due.mjs'), '--root', root(), '--today', '2026-11-10'], { encoding: 'utf8', env: ENV });
  assert.match(none.stdout, /nothing is due/);
});

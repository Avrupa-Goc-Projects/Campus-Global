import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  dueItems,
  factsTableRows,
  findLiteral,
  literalForms,
  loadFacts,
  parseFactsFile,
  scanTokens,
  stripCode,
  trDate,
} from '../../src/lib/facts-data.mjs';

const item = (over = {}) => ({
  key: 'monthly',
  label: 'Aylık tutar',
  value: '992 euro',
  amount: 992,
  unit: 'EUR/month',
  validFrom: '1.7.2024 tarihinden itibaren',
  sourceName: 'Alman temsilcilikleri, bilgi notu',
  sourceUrl: 'https://tuerkei.diplo.de/x.pdf',
  quote: 'ayda en az 992,- (1.7.2024 tarihinden itibaren) AVRO ile finanse edeceğini',
  checked: '2026-11-10',
  ...over,
});
const topic = (over = {}) => ({ topic: 'demo', title: 'Demo', changedAt: '2026-11-10', items: [item()], ...over });
const dir = (files) => {
  const root = mkdtempSync(join(tmpdir(), 'cg-facts-'));
  for (const [name, data] of Object.entries(files)) writeFileSync(join(root, name), typeof data === 'string' ? data : JSON.stringify(data));
  return root;
};
const errors = (data, file = 'demo.json') => parseFactsFile(JSON.stringify(data), file).errors.join(' | ');

test('a complete facts file parses', () => {
  const r = parseFactsFile(JSON.stringify(topic()), 'demo.json');
  assert.deepEqual(r.errors, []);
  assert.equal(r.data.items[0].value, '992 euro');
});

test('the printed value must hold the amount (code review I2)', () => {
  const bad = item({ value: '11.940 euro', amount: 11904, quote: 'bloke hesap 11.904,- AVRO yatırılmalı' });
  assert.match(errors(topic({ items: [bad] })), /value.*11\.940 euro.*amount 11904/);
  // Turkish number format in every shape the data uses: thousands dots, decimal comma, symbols, ranges of words.
  const ok = [
    ['992 euro', 992, 'ayda 992,- AVRO'],
    ['11.904 euro', 11904, 'yıllık 11.904,- AVRO'],
    ['13,90 euro', 13.9, 'Mindestlohn von 13,90 Euro'],
    ['£12,71', 12.71, 'April 2026: £12.71'],
    ['2.806,50 TL', 2806.5, '6 Ay 2.806,50'],
    ['en az 75 puan', 75, 'en az 75 puan alan'],
    ['4 üzerinden 2,50 (100 üzerinden 65)', 2.5, 'ortalaması 2,50'],
    ['811 kontenjan', 811, 'toplam 811 kontenjan'],
  ];
  for (const [value, amount, quote] of ok) assert.equal(errors(topic({ items: [item({ value, amount, quote })] })), '', value);
  // No amount, no rule.
  assert.equal(errors(topic({ items: [item({ value: 'ilk akademik yıl boyunca kampüs dışında', amount: undefined })] })), '');
});

test('optional fields may be missing, required ones may not', () => {
  const bare = item();
  for (const k of ['amount', 'unit', 'validFrom']) delete bare[k];
  assert.deepEqual(parseFactsFile(JSON.stringify(topic({ items: [bare] })), 'demo.json').errors, []);
  for (const k of ['key', 'label', 'value', 'sourceName', 'sourceUrl', 'quote', 'checked']) {
    const broken = item();
    delete broken[k];
    assert.match(errors(topic({ items: [broken] })), new RegExp(k), `missing ${k}`);
  }
  for (const k of ['topic', 'title', 'changedAt', 'items']) {
    const broken = topic();
    delete broken[k];
    assert.match(errors(broken), new RegExp(k), `missing ${k}`);
  }
});

test('an unknown field, a bad key, a bad date and a plain http source are refused', () => {
  assert.match(errors(topic({ items: [item({ valid_from: 'x' })] })), /valid_from/);
  assert.match(errors(topic({ items: [item({ key: 'Monthly Amount' })] })), /key/);
  assert.match(errors(topic({ items: [item({ checked: '10.11.2026' })] })), /checked/);
  assert.match(errors(topic({ items: [item({ checked: '2026-02-30' })] })), /checked/);
  assert.match(errors(topic({ changedAt: '2026-13-01' })), /changedAt/);
  assert.match(errors(topic({ items: [item({ sourceUrl: 'http://example.com/x' })] })), /sourceUrl/);
  assert.match(errors(topic({ items: [item({ validUntil: 'Aralık 2026' })] })), /validUntil/);
  assert.match(errors(topic({ topic: 'Almanya Asgari' })), /topic/);
  assert.match(errors(topic({ items: [] })), /items/);
});

test('item keys are unique inside a topic', () => {
  assert.match(errors(topic({ items: [item(), item({ value: '993 euro' })] })), /duplicate key "monthly"/);
});

test('the file name must be the topic', () => {
  assert.match(errors(topic({ topic: 'other' }), 'demo.json'), /topic "other" must equal the file name "demo"/);
});

test('a quote must contain the amount when one is given', () => {
  assert.match(errors(topic({ items: [item({ amount: 1091 })] })), /quote does not contain the amount 1091/);
  // Number formats differ between sources, so only the digits are compared.
  assert.deepEqual(errors(topic({ items: [item({ amount: 13.9, value: '13,90 euro', quote: 'Seit 1. Januar 2026 gilt ein Mindestlohn von 13,90 Euro .' })] })), '');
  assert.deepEqual(errors(topic({ items: [item({ amount: 11904, value: '11.904 euro', quote: 'persons must prove 11,904 EUR per year' })] })), '');
  assert.deepEqual(errors(topic({ items: [item({ amount: 1091, value: '1.091 euro', quote: 'mindestens 1091 EUR zur Verfügung stehen' })] })), '');
});

test('a stale literal may not equal the item own value', () => {
  assert.match(errors(topic({ items: [item({ stale: ['934 euro', '992 euro'] })] })), /stale "992 euro" is the current value/);
  assert.deepEqual(errors(topic({ items: [item({ stale: ['934 euro'] })] })), '');
});

test('loadFacts reads every json file, keys topics by file name and reports bad files', () => {
  const root = dir({ 'demo.json': topic(), 'other.json': topic({ topic: 'other', items: [item({ key: 'a' })] }), 'broken.json': '{ nope', 'notes.txt': 'ignored' });
  const r = loadFacts(root);
  assert.deepEqual([...r.topics.keys()].sort(), ['demo', 'other']);
  assert.equal(r.errors.length, 1);
  assert.match(r.errors[0], /broken\.json: .*JSON/);
  assert.equal(loadFacts(join(root, 'nowhere')).topics.size, 0);
});

test('a stale literal may not be the current value of any other fact', () => {
  const root = dir({
    'a.json': topic({ topic: 'a', items: [item({ key: 'x', value: '75 euro', amount: 75, quote: 'Genel vize ücreti 75,00 euro', stale: ['40 euro'] })] }),
    'b.json': topic({ topic: 'b', items: [item({ key: 'y', value: '40 euro', amount: 40, quote: 'children 40,00 euro' })] }),
  });
  assert.match(loadFacts(root).errors.join('\n'), /a\.json: stale "40 euro" of x is the current value of b\.y/);
});

test('trDate prints a Turkish long date', () => {
  assert.equal(trDate('2026-11-03'), '3 Kasım 2026');
  assert.equal(trDate('2027-01-10'), '10 Ocak 2027');
});

test('factsTableRows: label, value, valid from, source link, checked date', () => {
  const rows = factsTableRows(topic({ items: [item(), item({ key: 'b', validFrom: undefined, validUntil: '2026-12-31' })] }));
  assert.deepEqual(rows[0], ['Aylık tutar', '992 euro', '1.7.2024 tarihinden itibaren', { name: 'Alman temsilcilikleri, bilgi notu', url: 'https://tuerkei.diplo.de/x.pdf' }, '10 Kasım 2026']);
  assert.equal(rows[1][2], '31 Aralık 2026 tarihine kadar');
  const none = factsTableRows(topic({ items: [item({ validFrom: undefined })] }));
  assert.equal(none[0][2], 'Kaynakta belirtilmemiş');
  const both = factsTableRows(topic({ items: [item({ validUntil: '2026-12-31' })] }));
  assert.equal(both[0][2], '1.7.2024 tarihinden itibaren; 31 Aralık 2026 tarihine kadar');
});

test('stripCode removes fenced code and inline code but keeps the line count', () => {
  const body = 'a `{{fact:x.y}}` b\n\n```\n{{fact:in.fence}}\n```\n\n~~~md\n{{fact:in.tilde}}\n~~~\n\nreal {{fact:r.k}}\n';
  const out = stripCode(body);
  assert.equal(out.split('\n').length, body.split('\n').length);
  assert.doesNotMatch(out, /x\.y|in\.fence|in\.tilde/);
  assert.match(out, /real \{\{fact:r\.k\}\}/);
});

test('scanTokens lists inline tokens, block tokens and malformed markers with their lines', () => {
  const body = [
    'Bir {{fact:t.a}} ve {{fact:t.b-c}}.',
    '',
    '| x | y |',
    '|---|---|',
    '| {{fact:u.z}} | `{{fact:code.k}}` |',
    '',
    '[[facts:t]]',
    '',
    'Kötü {{ fact:t.a}} ve {{fact:T.a}} ve {{fact:t}} ve [[facts:t]] satır içi',
    '',
  ].join('\n');
  const r = scanTokens(body);
  assert.deepEqual(r.inline.map((t) => `${t.topic}.${t.key}@${t.line}`), ['t.a@1', 't.b-c@1', 'u.z@5']);
  assert.deepEqual(r.blocks.map((t) => `${t.topic}@${t.line}`), ['t@7']);
  assert.equal(r.malformed.length, 4);
  assert.deepEqual(r.malformed.map((m) => m.line), [9, 9, 9, 9]);
});

test('literalForms builds the spellings of a value that a person would type by hand', () => {
  // The first six spellings keep their order; the grouping and symbol variants of code review I4 follow them.
  assert.deepEqual(literalForms({ value: '11.904 euro' }).slice(0, 6), ['11.904 euro', '11.904 eur', '11.904 avro', '11.904 €', '11.904€', '€11.904']);
  assert.ok(literalForms({ value: '185 dolar' }).includes('$185'));
  assert.ok(literalForms({ value: '558 sterlin' }).includes('£558'));
  assert.ok(literalForms({ value: '1.250 TL' }).includes('1.250 ₺'));
  // A value without a known unit is matched as printed only.
  assert.deepEqual(literalForms({ value: '%10 fazlası' }), ['%10 fazlası']);
});

test('literalForms covers the spellings people type besides the printed value (code review I4)', () => {
  const has = (value, wanted) => {
    const forms = literalForms({ value }).map((f) => f.toLocaleLowerCase('tr'));
    for (const f of wanted) assert.ok(forms.includes(f.toLocaleLowerCase('tr')), `${value}: ${f}`);
  };
  // A symbol-first value gets the number-first and spaced spellings.
  has('£12,21', ['£12,21', '12,21 sterlin', '12,21 £', '£ 12,21', '12,21 gbp', 'gbp 12,21', '£12.21']);
  // Multi-word currencies.
  has('185 ABD doları', ['185 ABD doları', '185 usd', '185 dolar', '$185', '$ 185', 'usd 185']);
  has('150 Kanada doları', ['150 Kanada doları', '150 cad', '150 CA$', 'cad 150']);
  // No thousands separator, trailing ,00 or ,-, symbol or code before the number with a space.
  has('11.208 euro', ['11208 euro', '11.208,00 euro', '11208,00 euro', '11.208,- euro', '11.208 €', '€ 11.208', '€ 11208', 'EUR 11.208', 'eur 11208']);
  has('4.650 TL', ['4650 TL', '4.650,00 TL', '4650 ₺', '₺ 4650']);
  // A value with cents keeps its decimal comma, with and without a thousands dot.
  has('2.806,50 TL', ['2806,50 TL', '2.806,50 ₺']);
  // A value without a known unit is still matched as printed only.
  assert.deepEqual(literalForms({ value: '%10 fazlası' }), ['%10 fazlası']);
  assert.deepEqual(literalForms({ value: '19 Aralık 2025 - 9 Ocak 2026' }), ['19 Aralık 2025 - 9 Ocak 2026']);
});

test('findLiteral sees a non-breaking space, a space after the symbol and the code before the number (code review I4)', () => {
  assert.deepEqual(findLiteral('a 934\u00a0euro\nb 934\u202feuro\nc 934   euro', '934 euro'), [1, 2, 3]);
  assert.deepEqual(findLiteral('€ 934\nx € 1934\ny €\u00a0934', '€ 934'), [1, 3]);
  assert.deepEqual(findLiteral('EUR 934\nEUR 9345', 'eur 934'), [1]);
  assert.deepEqual(findLiteral('11.208,00 euro\n211.208,00 euro', '11.208,00 euro'), [1]);
});

test('findLiteral reads a large text once per literal and stays fast', () => {
  const text = Array.from({ length: 20000 }, (_, i) => `satır ${i} 100 euro ve başka sözler`).join('\n');
  const t0 = Date.now();
  for (let i = 0; i < 200; i++) findLiteral(text, `${1000 + i} euro`);
  assert.ok(Date.now() - t0 < 2000, 'findLiteral is too slow');
});

test('findLiteral respects number boundaries and reports lines', () => {
  const text = 'a 992 euro\nb 1992 euro\nc 992 euros\nd 9992 euro\ne 992,5 euro\nf 992 euro’sundan';
  assert.deepEqual(findLiteral(text, '992 euro'), [1, 3, 6]);
  assert.deepEqual(findLiteral('x 11.904 euro y\n11.9045 euro\n211.904 euro', '11.904 euro'), [1]);
  assert.deepEqual(findLiteral('a 934 euro.', '934 euro'), [1]);
  assert.deepEqual(findLiteral('a 934 Euro', '934 euro'), [1]);
});

test('findLiteral: the digit-run pre-check skips only texts that cannot match', () => {
  // 11 and 904 occur, but only apart or inside another number: no match, as without the pre-check.
  assert.deepEqual(findLiteral('11 euro, 904 euro\n11904 euro\n1.904 euro', '11.904 euro'), []);
  assert.deepEqual(findLiteral('11 euro, 904 euro\n11904 euro\nx 11.904\u00a0EURO', '11.904 euro'), [3]);
  // A literal without digits is always searched.
  assert.deepEqual(findLiteral('a\nücretsiz kurs', 'Ücretsiz kurs'), [2]);
});

test('dueItems lists items checked long ago and items whose validUntil is near or passed', () => {
  const topics = new Map([
    [
      'demo',
      topic({
        items: [
          item({ key: 'old', checked: '2026-05-01' }),
          item({ key: 'fresh', checked: '2026-11-01' }),
          item({ key: 'expires', checked: '2026-11-01', validUntil: '2026-12-15' }),
          item({ key: 'expired', checked: '2026-11-01', validUntil: '2026-11-01' }),
          item({ key: 'later', checked: '2026-11-01', validUntil: '2027-06-01' }),
        ],
      }),
    ],
  ]);
  const due = dueItems(topics, { today: '2026-11-10', staleDays: 120, soonDays: 45 });
  assert.deepEqual(due.map((d) => `${d.key}:${d.reasons.map((r) => r.kind).join('+')}`), ['expired:expired', 'old:old-check', 'expires:expires-soon']);
  assert.equal(due.find((d) => d.key === 'old').ageDays, 193);
  assert.equal(due.find((d) => d.key === 'expires').daysLeft, 35);
});

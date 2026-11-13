// Engine v2: derived facts are computed by the engine from attested facts, with the formula kept and shown.
import test from 'node:test';
import assert from 'node:assert/strict';
import { computeDerived, formatTr, tokenize } from '../engine/derived.mjs';
import { factsFileSchema } from '../../src/lib/facts-data.mjs';
import { buildFactsFile } from '../engine/write.mjs';

const FACTS = [
  { key: 'hourly-2026', label: 'Saatlik asgari ücret', value: '14,15 euro', amount: 14.15, sourceIndex: 1, quote: 'The national minimum wage is €14.15 per hour.', attested: true },
  { key: 'student-weekly-hours', label: 'Öğrenci haftalık çalışma sınırı', value: '20 saat', amount: 20, sourceIndex: 2, quote: 'Students may work up to 20 hours per week during term.', attested: true },
  { key: 'holiday-weekly-hours', label: 'Tatilde haftalık sınır', value: '40 saat', amount: 40, sourceIndex: 2, quote: 'They may work up to 40 hours per week during holidays.', attested: true },
  { key: 'loose', label: 'Unattested', value: '9 euro', amount: 9, sourceIndex: 3, quote: 'q', attested: false },
  { key: 'no-amount', label: 'Metin', value: 'Ocak', sourceIndex: 1, quote: 'January', attested: true },
];

test('formatTr prints Turkish numbers: thousands dot, decimal comma, whole numbers above 100', () => {
  assert.equal(formatTr(1226.333), '1.226');
  assert.equal(formatTr(14.15), '14,15');
  assert.equal(formatTr(12345678.9), '12.345.679');
});

test('tokenize reads keys, constants, operators and parentheses, and refuses anything else', () => {
  assert.deepEqual(tokenize('hourly-2026 * student-weekly-hours * 52 / 12').map((t) => t.value), ['hourly-2026', '*', 'student-weekly-hours', '*', 52, '/', 12]);
  assert.equal(tokenize('hourly * Math.PI'), null);
  assert.equal(tokenize('hourly ^ 2'), null);
});

test('a monthly earning is computed from the hourly wage and the weekly hours, with the formula shown', () => {
  const { derived, dropped } = computeDerived([{ key: 'monthly-term', label: 'Dönem içinde aylık brüt kazanç (hesaplama)', formula: 'hourly-2026 * student-weekly-hours * 52 / 12', unitWord: 'euro' }], FACTS);
  assert.deepEqual(dropped, []);
  assert.equal(derived.length, 1);
  const d = derived[0];
  assert.equal(d.key, 'calc-monthly-term');
  assert.equal(d.value, '1.226 euro');
  assert.equal(d.derived.display, '14,15 euro × 20 saat × 52 ÷ 12');
  assert.equal(d.quote, 'Hesaplama: 14,15 euro × 20 saat × 52 ÷ 12 = 1.226 euro');
  assert.deepEqual(d.derived.inputs, ['hourly-2026', 'student-weekly-hours']);
  assert.equal(d.sourceIndex, 1);
  assert.equal(d.attested, true);
});

test('proposals over unknown, unattested or non-numeric facts, foreign constants or bad units are dropped with a reason', () => {
  const { derived, dropped } = computeDerived(
    [
      { key: 'a', label: 'Bir', formula: 'missing * 2', unitWord: 'euro' },
      { key: 'b', label: 'İki', formula: 'loose * 52', unitWord: 'euro' },
      { key: 'c', label: 'Üç', formula: 'no-amount * 12', unitWord: 'euro' },
      { key: 'd', label: 'Dört', formula: 'hourly-2026 * 38', unitWord: 'euro' },
      { key: 'e', label: 'Beş', formula: 'hourly-2026 * 52', unitWord: 'dolar' },
      { key: 'f', label: 'Altı 6', formula: 'hourly-2026 * 52', unitWord: 'euro' },
      { key: 'g', label: 'Yedi', formula: '(hourly-2026 * 52', unitWord: 'euro' },
      { key: 'h', label: 'Sekiz', formula: 'hourly-2026 - hourly-2026', unitWord: 'euro' },
    ],
    FACTS,
  );
  assert.deepEqual(derived, []);
  const reasons = Object.fromEntries(dropped.map((d) => [d.key, d.reason]));
  assert.match(reasons['calc-a'], /unknown fact/);
  assert.match(reasons['calc-b'], /not attested/);
  assert.match(reasons['calc-c'], /no numeric amount/);
  assert.match(reasons['calc-d'], /constant 38/);
  assert.match(reasons['calc-e'], /no input prints the unit/);
  assert.match(reasons['calc-f'], /without digits/);
  assert.match(reasons['calc-g'], /parenthesis/);
  assert.match(reasons['calc-h'], /not above zero/);
});

test('a derived fact goes into the facts file in a shape the site schema accepts, with the formula as its source', () => {
  const { derived } = computeDerived([{ key: 'monthly-term', label: 'Dönem içinde aylık brüt kazanç (hesaplama)', formula: 'hourly-2026 * student-weekly-hours * 52 / 12', unitWord: 'euro' }], FACTS);
  const research = {
    sources: [
      { index: 1, url: 'https://www.citizensinformation.ie/a', name: 'Citizens Information, minimum wage' },
      { index: 2, url: 'https://www.irishimmigration.ie/b', name: 'Irish Immigration, students' },
    ],
    facts: [...FACTS.slice(0, 3), ...derived],
  };
  const file = buildFactsFile({ brief: { slug: 'irlanda-asgari-ucret', primary: 'irlanda asgari ücret' }, research, today: '2026-11-12' });
  const item = file.items.find((i) => i.key === 'calc-monthly-term');
  assert.equal(item.sourceName, 'Hesaplama: 14,15 euro × 20 saat × 52 ÷ 12');
  assert.equal(item.sourceUrl, 'https://www.citizensinformation.ie/a');
  assert.equal('amount' in item, false);
  const r = factsFileSchema.safeParse(file);
  assert.equal(r.success, true, JSON.stringify(r.error?.issues));
});

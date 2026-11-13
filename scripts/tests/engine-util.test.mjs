import test from 'node:test';
import assert from 'node:assert/strict';
import { EM_DASH, attestQuote, hasEmDash, normalizeText, plainSentence, slugify, splitSentences, today } from '../engine/util.mjs';

test('slugify folds Turkish letters and keeps only a-z, 0-9 and hyphens', () => {
  assert.equal(slugify('Almanya’da Öğrenci Çalışma İzni!'), 'almanya-da-ogrenci-calisma-izni');
  assert.equal(slugify('  IELTS 6.5 hangi seviye? '), 'ielts-6-5-hangi-seviye');
  assert.equal(slugify('ığüşöç ĞÜŞİÖÇ'), 'igusoc-gusioc');
});

test('hasEmDash finds U+2014 anywhere in nested values', () => {
  assert.equal(hasEmDash(`a ${EM_DASH} b`), true);
  assert.equal(hasEmDash({ a: ['x', { b: `y${EM_DASH}` }] }), true);
  assert.equal(hasEmDash({ a: ['x - y', 'x – y'] }), false);
});

test('normalizeText collapses whitespace, drops soft hyphens and zero-width marks, folds quote marks', () => {
  assert.equal(normalizeText('Seit  1. Januar\n2026 gilt\tein Mindest­lohn'), 'Seit 1. Januar 2026 gilt ein Mindestlohn');
  assert.equal(normalizeText('it’s “quoted” ‘x’'), `it's "quoted" 'x'`);
  assert.equal(normalizeText('a​b⁠c'), 'abc');
  assert.equal(normalizeText('ﬁnal ﬂow'), 'final flow');
});

test('attestQuote finds a verbatim quote through whitespace and soft-hyphen differences', () => {
  const source = 'Aktuelles\n\nSeit 1. Januar 2026 gilt ein Mindest­lohn von 13,90 Euro.\nWeitere Informationen.';
  assert.equal(attestQuote(source, 'Seit 1. Januar 2026 gilt ein Mindestlohn von 13,90 Euro.').found, true);
});

test('attestQuote rejects a planted mismatch (one digit changed) and a too short quote', () => {
  const source = 'Seit 1. Januar 2026 gilt ein Mindestlohn von 13,90 Euro.';
  assert.equal(attestQuote(source, 'Seit 1. Januar 2026 gilt ein Mindestlohn von 12,90 Euro.').found, false);
  assert.equal(attestQuote(source, 'Seit 1. Januar 2025 gilt ein Mindestlohn von 13,90 Euro.').found, false);
  assert.equal(attestQuote(source, '13,90').found, false);
  assert.equal(attestQuote(source, '').found, false);
});

test('attestQuote returns the position in the normalised source so callers can cut an excerpt', () => {
  const source = `${'x '.repeat(50)}Der Satz steht hier mitten im Text. ${'y '.repeat(50)}`;
  const r = attestQuote(source, 'Der Satz steht hier mitten im Text.');
  assert.equal(r.found, true);
  assert.equal(r.normalized.slice(r.start, r.end), 'Der Satz steht hier mitten im Text.');
});

test('splitSentences splits prose, keeps numbers and tokens whole, and skips headings and code', () => {
  const body = [
    '## Başlık, yılı 2026',
    '',
    'Ücret {{fact:a.b}} olarak yazıyor. İkinci cümle 1.500 euro der! Üçüncü mü? Evet vb. gibi kısaltmalar bölünmez.',
    '',
    '- Madde bir tamamdır.',
    '- Madde iki de tamamdır.',
    '',
    '```',
    'kod. kod.',
    '```',
    '',
    '[[facts:a]]',
  ].join('\n');
  const s = splitSentences(body);
  assert.deepEqual(s, [
    'Ücret {{fact:a.b}} olarak yazıyor.',
    'İkinci cümle 1.500 euro der!',
    'Üçüncü mü?',
    'Evet vb. gibi kısaltmalar bölünmez.',
    'Madde bir tamamdır.',
    'Madde iki de tamamdır.',
  ]);
});

test('plainSentence drops markdown but keeps the words', () => {
  assert.equal(plainSentence('**Önemli:** bak [Almanya vize](/ulkeler/almanya/vize/) sayfasına, _şimdi_.'), 'önemli: bak almanya vize sayfasına, şimdi.');
  assert.equal(plainSentence('Ali’nin  evi'), "ali'nin evi");
});

test('today returns the ISO date in Istanbul time from an injected clock', () => {
  assert.equal(today(() => new Date('2026-11-10T20:30:00Z')), '2026-11-10');
  assert.equal(today(() => new Date('2026-11-10T21:30:00Z')), '2026-11-11');
});

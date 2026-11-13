import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DEFAULT_SETTINGS } from '../engine/settings.mjs';
import { StepStop } from '../engine/util.mjs';
import { excerptAround, resolveTokens, runVerify, spanFound } from '../engine/verify.mjs';
import { BRIEF, FACTS_FILE, QUOTE, QUOTE2, RESEARCH, ROUTES, SENTENCE, SENTENCE2, makeDraft, makeRun } from './engine-fixtures.mjs';

const span = { 1: QUOTE, 2: QUOTE2 };
/** One vote's answer: `[id, verdict, reason?, excerpt?]` per claim. */
const votes = (...v) => ({ verdicts: v.map(([id, verdict, reason = '', excerpt]) => ({ id, verdict, excerpt: excerpt ?? (verdict === 'SUPPORTED' ? span[id] : ''), reason })) });
const PAGES = [...ROUTES].map((path) => ({ path, title: `Sayfa ${path}` }));
const run = (s, draft = makeDraft(), over = {}) => runVerify({ brief: BRIEF, draft, research: RESEARCH, pages: PAGES, root: s.root, settings: structuredClone(DEFAULT_SETTINGS), paths: s.paths, client: s.client, routes: ROUTES, today: '2026-11-11', ...over });
const LITE = 'gemini-3.5-flash-lite';

test('resolveTokens prints the fact values into a sentence; a computed figure carries its formula', () => {
  assert.equal(resolveTokens(SENTENCE, FACTS_FILE), 'Almanya’da yasal asgari ücret saat başına brüt 13,90 euro olarak yazıyor.');
  assert.equal(resolveTokens('Bilinmeyen {{fact:x.y}} kalır.', FACTS_FILE), 'Bilinmeyen {{fact:x.y}} kalır.');
  assert.equal(resolveTokens('düz', null), 'düz');
  const calc = { ...FACTS_FILE, items: [...FACTS_FILE.items, { key: 'calc-m', value: '1.205 euro', sourceName: 'Hesaplama: 13,90 euro × 20 saat × 52 ÷ 12' }] };
  assert.equal(resolveTokens('Ayda {{fact:almanya-demo.calc-m}}.', calc), 'Ayda 1.205 euro (hesaplama: 13,90 euro × 20 saat × 52 ÷ 12).');
});

test('excerptAround returns a window of the normalised source around the quote', () => {
  const text = `${'a '.repeat(500)}${QUOTE} ${'b '.repeat(500)}`;
  const x = excerptAround(text, QUOTE, 100);
  assert.ok(x.includes(QUOTE));
  assert.ok(x.length < QUOTE.length + 230);
  assert.equal(excerptAround('kurz', QUOTE, 100), '');
});

test('spanFound: the span check needs the span, normalised, in a saved source text', () => {
  assert.equal(spanFound([`x ${QUOTE} y`], QUOTE), true);
  assert.equal(spanFound([`x ${QUOTE} y`], 'Mindestlohn von 14,90 Euro'), false);
  assert.equal(spanFound([QUOTE], 'Euro'), false, 'a span shorter than six characters proves nothing');
  assert.equal(spanFound([QUOTE], 'Mindestlohn von 13,90 euro'), true, 'round 2: case is folded');
  assert.equal(spanFound(['Studiengebühren für internationale Studierende'], 'Studiengebühren für Internationale studierende'), true);
});

test('both votes support every claim: two separate Flash-Lite calls in opposite order, verify.json says ok', async () => {
  const s = makeRun([votes([1, 'SUPPORTED'], [2, 'SUPPORTED']), votes([2, 'SUPPORTED'], [1, 'SUPPORTED'])], { versions: [LITE, LITE] });
  const r = await run(s);
  assert.equal(r.ok, true);
  assert.equal(s.requests.length, 2);
  for (const q of s.requests) assert.ok(q.url.includes(LITE));
  const [p1, p2] = s.requests.map((q) => q.body.contents[0].parts[0].text);
  assert.match(p1, /13,90 euro olarak yazıyor/);
  assert.match(p1, /Mindestlohn von 13,90 Euro/);
  assert.ok(p1.indexOf('[1] CLAIM') < p1.indexOf('[2] CLAIM'));
  assert.ok(p2.indexOf('[2] CLAIM') < p2.indexOf('[1] CLAIM'), 'the second vote sees the claims in the opposite order');
  const saved = JSON.parse(readFileSync(s.paths.verify, 'utf8'));
  assert.deepEqual([saved.ok, saved.claims, saved.supported, saved.flaggedCount, saved.rewriteRounds], [true, 2, 2, 0, 0]);
});

test('a SUPPORTED vote whose span is not in the source counts as not supported (the span check)', async () => {
  const s = makeRun([votes([1, 'SUPPORTED', '', 'Mindestlohn von 99,99 Euro pro Stunde'], [2, 'SUPPORTED']), votes([2, 'SUPPORTED'], [1, 'SUPPORTED'])], { versions: [LITE, LITE] });
  const r = await run(s);
  assert.equal(r.ok, true);
  assert.equal(r.flaggedCount, 1);
  assert.equal(r.flagged[0].sentence, SENTENCE);
  assert.deepEqual(r.flagged[0].votes.map((v) => v.spanFound), [false, true]);
});

test('the votes disagree: the claim is flagged for the person, no third model and no correction', async () => {
  const s = makeRun([votes([1, 'SUPPORTED'], [2, 'NOT_FOUND', 'no rule in the excerpt']), votes([2, 'SUPPORTED'], [1, 'SUPPORTED'])], { versions: [LITE, LITE] });
  const r = await run(s);
  assert.equal(r.ok, true);
  assert.equal(s.requests.length, 2);
  assert.deepEqual(r.flagged.map((f) => f.sentence), [SENTENCE2]);
  assert.equal(r.flagged[0].sourceUrl, 'https://www.bmas.de/a.html');
  assert.match(r.flagged[0].excerpt, /Sonderregel/);
});

test('both votes reject a claim: only its section goes back to the writer (thinking low), only the new claim is voted on again', async () => {
  const section = `## Almanya asgari ücret ne kadar?\n\n[[facts:almanya-demo]]\n\nBu sayfa ayrıntıyı resmî sayfaya bırakır. Öğrenciler için özel bir düzenleme gerekir. Öğrenciyken çalışmak isteyenler kuralları [öğrenciyken çalışmak](/ulkeler/almanya/ogrenciyken-calismak/) sayfasında bulur.`;
  const correction = { sections: [{ index: 1, markdown: section }], claims: [{ sentence: 'Öğrenciler için özel bir düzenleme gerekir.', sourceIndex: 1, quote: QUOTE2 }] };
  const s = makeRun(
    [
      votes([1, 'SUPPORTED'], [2, 'CONTRADICTED', 'the source says Sonderregel, not izin']),
      votes([2, 'NOT_FOUND', 'no permission'], [1, 'SUPPORTED']),
      correction,
      { verdicts: [{ id: 2, verdict: 'SUPPORTED', excerpt: QUOTE2, reason: 'ok' }] },
      { verdicts: [{ id: 2, verdict: 'SUPPORTED', excerpt: QUOTE2, reason: 'ok' }] },
    ],
    { versions: [LITE, LITE, 'gemini-3.8-flash', LITE, LITE] },
  );
  const r = await run(s);
  assert.equal(r.ok, true);
  assert.equal(r.rewriteRounds, 1);
  assert.equal(s.requests.length, 5);
  const corr = s.requests[2];
  assert.ok(corr.url.includes('gemini-3.8-flash'), 'the writer corrects');
  assert.equal(corr.body.generationConfig.thinkingConfig.thinkingLevel, 'low');
  assert.match(corr.body.contents[0].parts[0].text, /=== Bölüm 1 ===/);
  assert.doesNotMatch(corr.body.contents[0].parts[0].text, /=== Bölüm 2 ===/);
  const revote = s.requests[3].body.contents[0].parts[0].text;
  assert.match(revote, /Check these 1 claim/);
  assert.match(revote, /özel bir düzenleme/);
  const draft = JSON.parse(readFileSync(s.paths.draft, 'utf8'));
  assert.match(draft.body, /özel bir düzenleme gerekir/);
  assert.doesNotMatch(draft.body, /özel bir izin kuralı/);
});

test('claims still rejected by both votes after two correction rounds stop the step and keep the draft for the writer', async () => {
  const same = { sections: [{ index: 1, markdown: `## Almanya asgari ücret ne kadar?\n\n[[facts:almanya-demo]]\n\nBu sayfa ayrıntıyı resmî sayfaya bırakır. ${SENTENCE2} Öğrenciyken çalışmak isteyenler kuralları [öğrenciyken çalışmak](/ulkeler/almanya/ogrenciyken-calismak/) sayfasında bulur.` }], claims: [{ sentence: SENTENCE2, sourceIndex: 1, quote: 'Für Studierende gilt eine Sonderregel.' }] };
  const no = votes([1, 'SUPPORTED'], [2, 'NOT_FOUND', 'no']);
  const s = makeRun([no, votes([2, 'CONTRADICTED', 'x'], [1, 'SUPPORTED']), same, same, same], { versions: [LITE, LITE, 'gemini-3.8-flash', 'gemini-3.8-flash', 'gemini-3.8-flash'] });
  // the same claim (same sentence and quote) keeps its cached votes, so after two rounds it is still rejected
  await assert.rejects(() => run(s), (e) => e instanceof StepStop && e.step === 'verify' && /not supported by either vote after 2 correction/.test(e.message));
  const rejected = JSON.parse(readFileSync(`${s.paths.dir}/draft-rejected.json`, 'utf8'));
  assert.equal(rejected.from, 'verify');
  assert.equal(JSON.parse(readFileSync(s.paths.verify, 'utf8')).ok, false);
});

test('a deterministic failure stops verify before any model call', async () => {
  const s = makeRun([]);
  const draft = makeDraft({ body: `${makeDraft().body}\n\nBu tutar 75 euro.` });
  await assert.rejects(() => run(s, draft), (e) => e instanceof StepStop && /deterministic checks failed/.test(e.message) && /75 euro/.test(e.message));
  assert.equal(s.requests.length, 0);
});

test('the verifier answering as the writer model stops the step', async () => {
  const s = makeRun([votes([1, 'SUPPORTED'], [2, 'SUPPORTED']), votes([2, 'SUPPORTED'], [1, 'SUPPORTED'])], { versions: ['gemini-3.1-pro-preview', LITE] });
  await assert.rejects(() => run(s), (e) => e instanceof StepStop && /same model as the writer/.test(e.message));
});

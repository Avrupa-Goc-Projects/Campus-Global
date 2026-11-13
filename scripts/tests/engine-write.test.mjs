import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { createClient } from '../engine/gemini.mjs';
import { parseFactsFile } from '../../src/lib/facts-data.mjs';
import { DEFAULT_SETTINGS } from '../engine/settings.mjs';
import { runPaths } from '../engine/runs.mjs';
import { StepStop } from '../engine/util.mjs';
import { buildFactsFile, depthErrors, linkCandidates, runWrite, sourcePassages, stablePrefix } from '../engine/write.mjs';
import { splitSections, locateErrors } from '../engine/corrections.mjs';

const QUOTE = 'Seit 1. Januar 2026 gilt ein Mindestlohn von 13,90 Euro.';
const SENTENCE = 'Almanya’da yasal asgari ücret saat başına brüt {{fact:almanya-demo.hourly}} olarak yazıyor.';
const BODY = [
  SENTENCE,
  '',
  '## Almanya asgari ücret ne kadar?',
  '',
  '[[facts:almanya-demo]]',
  '',
  'Bu sayfa ayrıntıyı resmî sayfaya bırakır. Öğrenciyken çalışmak isteyenler kuralları [öğrenciyken çalışmak](/ulkeler/almanya/ogrenciyken-calismak/) sayfasında bulur.',
  '',
  '## Nasıl kontrol edersin?',
  '',
  'Resmî sayfadan teyit etmelisin. Kira ve yemek gibi yaşam masrafları için [yaşam maliyeti](/ulkeler/almanya/yasam-maliyeti/) sayfasına göz at. Vize için gereken bloke hesabı [bloke hesap](/ulkeler/almanya/bloke-hesap/) sayfası anlatıyor.',
  '',
  '## Başka sorular',
  '',
  'Bütçeni planlarken destekleri de düşün. Almanya’daki burs seçeneklerini [burslar](/ulkeler/almanya/burslar/) sayfasında topladık.',
].join('\n');
const ANSWER = {
  title: 'Almanya asgari ücret 2026: saatlik tutar | Campus Global',
  description: 'Almanya asgari ücret için resmî saatlik brüt tutar ve bu tutarın nasıl okunacağı, resmî kaynağıyla birlikte kısaca anlatılıyor.',
  h1: 'Almanya asgari ücret 2026: saatlik brüt tutar',
  lead: 'Almanya’da yasal asgari ücret saat başına brüt belirleniyor. Güncel tutar ve kaynağı aşağıda.',
  cardTitle: 'Almanya asgari ücret',
  cardText: 'Saatlik brüt tutar ve kaynağı.',
  pill: 'Rehber · Çalışma',
  related: ['/ulkeler/almanya/ogrenciyken-calismak/', '/ulkeler/almanya/yasam-maliyeti/'],
  body: BODY,
  factKeys: [],
  claims: [{ sentence: SENTENCE, sourceIndex: 1, quote: QUOTE }],
};
const BRIEF = { runId: '2026-11-11-almanya-demo', slug: 'almanya-demo', path: '/ulkeler/almanya/demo/', type: 'fresh', primary: 'almanya asgari ücret', volume: 1000, year: false, ymyl: true, secondaries: [{ kw: 'almanya asgari ücret aylık', v: 100 }], questions: ['almanya asgari ücret aylık'], country: 'almanya', countryName: 'Almanya', hub: { path: '/ulkeler/almanya/', file: 'x' } };
const RESEARCH = {
  checked: '2026-11-11',
  sources: [
    { index: 1, url: 'https://www.bmas.de/a.html', host: 'www.bmas.de', name: 'BMAS, Mindestlohn', rendered: false },
    { index: 2, url: 'https://www.gov.uk/b', host: 'www.gov.uk', name: 'GOV.UK rates', rendered: true },
  ],
  facts: [
    { key: 'hourly', label: 'Yasal asgari ücret, saatlik brüt', value: '13,90 euro', amount: 13.9, unit: 'EUR/hour gross', validFrom: '1 Ocak 2026’dan itibaren', sourceIndex: 1, quote: QUOTE, attested: true },
    { key: 'uk-nlw', label: 'NLW', value: '12,71 pound', amount: 12.71, sourceIndex: 2, quote: 'Ab April 2026 gilt der National Living Wage von 12,71 Pfund.', attested: false },
  ],
};
const ROUTES = new Set(['/ulkeler/almanya/ogrenciyken-calismak/', '/ulkeler/almanya/yasam-maliyeti/', '/ulkeler/almanya/bloke-hesap/', '/ulkeler/almanya/burslar/', '/ulkeler/almanya/']);

test('buildFactsFile turns research facts into a facts file the site schema accepts', () => {
  const file = buildFactsFile({ brief: BRIEF, research: RESEARCH, today: '2026-11-11' });
  assert.equal(file.topic, 'almanya-demo');
  assert.equal(file.changedAt, '2026-11-11');
  assert.equal(file.items.length, 2);
  assert.deepEqual(file.items[0], {
    key: 'hourly', label: 'Yasal asgari ücret, saatlik brüt', value: '13,90 euro', amount: 13.9, unit: 'EUR/hour gross', validFrom: '1 Ocak 2026’dan itibaren',
    sourceName: 'BMAS, Mindestlohn', sourceUrl: 'https://www.bmas.de/a.html', quote: QUOTE, checked: '2026-11-11',
  });
  const parsed = parseFactsFile(JSON.stringify(file), 'almanya-demo.json');
  assert.deepEqual(parsed.errors, []);
  assert.equal(buildFactsFile({ brief: BRIEF, research: { ...RESEARCH, facts: [] }, today: '2026-11-11' }), null);
});

const PAGES = [
  { path: '/', title: 'Ana sayfa' },
  { path: '/rehber/', title: 'Rehber' },
  { path: '/ulkeler/', title: 'Ülkeler' },
  { path: '/ulkeler/almanya/', title: 'Almanya' },
  { path: '/ulkeler/almanya/vize/', title: 'Almanya vize' },
  { path: '/ulkeler/polonya/vize/', title: 'Polonya vize' },
  { path: '/universite/almanya/tum/', title: 'TUM' },
  { path: '/rehber/erasmus/', title: 'Erasmus' },
  { path: '/okullar/x/', title: 'Okul' },
];
test('linkCandidates offers hubs, same-country pages and guides, never the page itself or unrelated families', () => {
  const c = linkCandidates({ brief: BRIEF, pages: [...PAGES, { path: '/ulkeler/almanya/demo/', title: 'kendisi' }], limit: 50 }).map((p) => p.path);
  assert.ok(c.includes('/ulkeler/almanya/') && c.includes('/ulkeler/almanya/vize/') && c.includes('/rehber/erasmus/') && c.includes('/rehber/') && c.includes('/ulkeler/'));
  assert.ok(!c.includes('/ulkeler/polonya/vize/') && !c.includes('/okullar/x/') && !c.includes('/ulkeler/almanya/demo/'));
  assert.ok(c.indexOf('/ulkeler/almanya/vize/') < c.indexOf('/rehber/erasmus/'), 'same-country pages come first');
  assert.equal(linkCandidates({ brief: BRIEF, pages: PAGES, limit: 3 }).length, 3);
});

// ---- the step with the real client over a mocked fetch -----------------------------------------------------------------
const reply = (obj) => ({
  ok: true,
  status: 200,
  json: async () => ({
    candidates: [{ content: { parts: [{ text: typeof obj === 'string' ? obj : JSON.stringify(obj) }] }, finishReason: 'STOP' }],
    usageMetadata: { promptTokenCount: 3000, candidatesTokenCount: 1500, thoughtsTokenCount: 2000, totalTokenCount: 6500 },
    modelVersion: 'gemini-3.1-pro-preview',
  }),
});
function setup(answers, { existingTopic = false } = {}) {
  const root = mkdtempSync(join(tmpdir(), 'cg-write-'));
  const paths = runPaths(root, BRIEF.runId);
  mkdirSync(paths.sourcesDir, { recursive: true });
  writeFileSync(paths.source(1), `Aktuelles\n${QUOTE}\nWeitere Hinweise.\n`);
  writeFileSync(paths.source(2), 'Ab April 2026 gilt der National Living Wage von 12,71 Pfund.\n');
  if (existingTopic) {
    mkdirSync(join(root, 'src/content/facts'), { recursive: true });
    writeFileSync(join(root, 'src/content/facts/almanya-demo.json'), '{}');
  }
  const queue = [...answers];
  const requests = [];
  const fetch = async (url, init) => {
    requests.push(JSON.parse(init.body));
    return reply(queue.shift());
  };
  const client = createClient({ apiKey: 'TESTKEY-not-real', fetch, sleep: async () => {}, runId: BRIEF.runId, maxUsd: 5, logPath: join(root, '.engine/log.jsonl') });
  return { root, paths, client, requests };
}
const run = (s, over = {}) => runWrite({ brief: BRIEF, research: RESEARCH, settings: structuredClone(DEFAULT_SETTINGS), paths: s.paths, client: s.client, root: s.root, pages: PAGES, routes: ROUTES, today: '2026-11-11', depth: { sectionMin: 0, bodyMin: 0 }, ...over });

test('runWrite: sends brief, source texts, fact tokens and link candidates, and saves a draft that passes the checks', async () => {
  const s = setup([ANSWER]);
  const d = await run(s);
  assert.equal(s.requests.length, 1);
  const prompt = s.requests[0].contents[0].parts[0].text;
  assert.match(prompt, /almanya asgari ücret/);
  assert.match(prompt, /\{\{fact:almanya-demo\.hourly\}\}/);
  assert.match(prompt, /13,90 euro/);
  assert.match(prompt, /Mindestlohn von 13,90 Euro/);
  assert.match(prompt, /\/ulkeler\/almanya\/vize\//);
  assert.equal(s.requests[0].generationConfig.responseMimeType, 'application/json');
  assert.equal(s.requests[0].tools, undefined);
  assert.match(s.requests[0].systemInstruction.parts[0].text, /sen/);
  assert.equal(d.frontmatter.headTerm, 'almanya asgari ücret');
  assert.deepEqual(d.frontmatter.supportingTerms, ['almanya asgari ücret aylık']);
  assert.equal(d.facts.topic, 'almanya-demo');
  assert.equal(d.models.writerVersion, 'gemini-3.1-pro-preview');
  assert.equal(d.warnings.length >= 0, true);
  assert.deepEqual(JSON.parse(readFileSync(s.paths.draft, 'utf8')).claims, ANSWER.claims);
});

test('runWrite: an uncovered sentence goes back alone: one correction call with only its section, thinking low', async () => {
  const bad = { ...ANSWER, body: BODY.replace('Bütçeni planlarken destekleri de düşün.', 'Bütçeni planlarken destekleri de düşün. Başvuru için pasaport gerekir.') };
  const fixedSection = '## Başka sorular\n\nBütçeni planlarken destekleri de düşün. Almanya’daki burs seçeneklerini [burslar](/ulkeler/almanya/burslar/) sayfasında topladık.';
  const s = setup([bad, { sections: [{ index: 3, markdown: fixedSection }], claims: [] }]);
  const d = await run(s);
  assert.equal(s.requests.length, 2);
  const correction = s.requests[1];
  const prompt = correction.contents[0].parts[0].text;
  assert.match(prompt, /=== Bölüm 3 ===/);
  assert.match(prompt, /Başvuru için pasaport gerekir\./);
  assert.doesNotMatch(prompt, /=== Bölüm 1 ===/, 'sections that passed are not sent again');
  assert.equal(correction.generationConfig.thinkingConfig.thinkingLevel, 'low');
  assert.equal(s.requests[0].generationConfig.thinkingConfig.thinkingLevel, 'high', 'the first draft only thinks high');
  assert.ok(prompt.startsWith(s.requests[0].contents[0].parts[0].text.slice(0, 200)), 'the correction starts with the same stable prefix');
  assert.doesNotMatch(d.body, /pasaport/);
  assert.equal(d.corrections.length, 1);
  assert.deepEqual(d.corrections[0].asked.sections, [3]);
});

test('runWrite: a correction that returns a section it was not given is refused and asked again', async () => {
  const bad = { ...ANSWER, body: BODY.replace('Bütçeni planlarken destekleri de düşün.', 'Bütçeni planlarken destekleri de düşün. Başvuru için pasaport gerekir.') };
  const fixedSection = '## Başka sorular\n\nBütçeni planlarken destekleri de düşün. Almanya’daki burs seçeneklerini [burslar](/ulkeler/almanya/burslar/) sayfasında topladık.';
  const s = setup([bad, { sections: [{ index: 1, markdown: '## X\n\nY.' }], claims: [] }, { sections: [{ index: 3, markdown: fixedSection }], claims: [] }]);
  await run(s);
  assert.equal(s.requests.length, 3);
  assert.match(s.requests[2].contents[0].parts[0].text, /section 1 was not given to you/);
});

test('runWrite: still failing after two correction rounds fails with a clear message and nothing is written', async () => {
  const bad = { ...ANSWER, claims: [] };
  const sameAgain = { sections: [{ index: 0, markdown: SENTENCE }], claims: [] };
  const s = setup([bad, sameAgain, sameAgain]);
  await assert.rejects(() => run(s), (e) => /write: model output unusable after 2 retries/.test(e.message) && /no claim/.test(e.message));
  assert.equal(s.requests.length, 3, 'one draft and two correction rounds, no more');
  assert.doesNotMatch(s.requests[1].contents[0].parts[0].text, /son düzeltme turu/);
  assert.match(s.requests[2].contents[0].parts[0].text, /son düzeltme turu.*bağlantıyı kaldır/s, 'the last round may drop a link or an unquoted sentence');
  assert.throws(() => readFileSync(s.paths.draft, 'utf8'));
  const rejected = JSON.parse(readFileSync(join(s.paths.dir, 'draft-rejected.json'), 'utf8'));
  assert.ok(rejected.errors.some((e) => /no claim/.test(e)));
  assert.equal(JSON.parse(rejected.lastText).title, ANSWER.title, 'the last rejected answer is kept for a person to read');
  assert.equal(rejected.rounds.length, 2);
});

test('runWrite: a claim whose sentence is not in the body is dropped before the check, never sent back', async () => {
  const s = setup([{ ...ANSWER, claims: [...ANSWER.claims, { sentence: 'Bu cümle gövdede yok.', sourceIndex: 1, quote: QUOTE }] }]);
  const d = await run(s);
  assert.equal(s.requests.length, 1);
  assert.deepEqual(d.claims, ANSWER.claims);
});

test('runWrite: an em-dash in the answer is rejected, never patched', async () => {
  const dash = { ...ANSWER, lead: `Almanya’da ${String.fromCharCode(0x2014)} yasal asgari ücret.` };
  const s = setup([dash, ANSWER]);
  const d = await run(s);
  assert.equal(s.requests.length, 2);
  assert.ok(!JSON.stringify(d).includes(String.fromCharCode(0x2014)));
});

test('runWrite: a fact topic that already exists stops the step', async () => {
  const s = setup([ANSWER], { existingTopic: true });
  await assert.rejects(() => run(s), (e) => e instanceof StepStop && /already exists/.test(e.message));
  assert.equal(s.requests.length, 0);
});

test('runWrite: a guide with no facts is written without a facts file or tokens', async () => {
  const body = BODY.replace(SENTENCE, 'Bu sayfa konuyu kısaca anlatır.').replace('[[facts:almanya-demo]]\n\n', '');
  const s = setup([{ ...ANSWER, body, claims: [] }]);
  const d = await run(s, { brief: { ...BRIEF, type: 'guide' }, research: { ...RESEARCH, facts: [] } });
  assert.equal(d.facts, null);
});

test('runWrite: the facts file keeps only the facts the page uses (tokens and factKeys); irrelevant ones are dropped', async () => {
  const s = setup([ANSWER]);
  const d = await run(s);
  assert.deepEqual(d.facts.items.map((i) => i.key), ['hourly']);
  assert.deepEqual(d.factsDropped, ['uk-nlw']);
  const s2 = setup([{ ...ANSWER, factKeys: ['uk-nlw'] }]);
  const d2 = await run(s2);
  assert.deepEqual(d2.facts.items.map((i) => i.key), ['hourly', 'uk-nlw']);
});

test('runWrite: the prompt carries the outline, the competitor headings, the correct spelling and the style references', async () => {
  const s = setup([ANSWER]);
  mkdirSync(join(s.root, 'src/content/pages/uni'), { recursive: true });
  mkdirSync(join(s.root, 'src/content/pages/pillars'), { recursive: true });
  writeFileSync(join(s.root, 'src/content/pages/pillars/ingiltere-asgari-ucret.md'), '---\npath: /x/\n---\nBologna stil paragrafı. İkinci cümle.\n\n> Son kontrol: Kasım 2026.\n');
  const outline = {
    angle: 'Öğrenci çalışma saatleriyle hesap.',
    firstParagraph: 'Güncel tutar.',
    sections: [{ heading: 'Öğrenci ne kadar kazanır?', needs: 'saat sınırı', covers: [1], ownData: ['page:/ulkeler/almanya/vize/'] }],
    extras: [{ what: 'öğrenci saat hesabı', ownData: 'page:/ulkeler/almanya/vize/' }],
    competitor: { headings: [{ level: 2, text: 'Asgari ücret nedir?' }] },
    own: [{ id: 'page:/ulkeler/almanya/vize/', kind: 'page', path: '/ulkeler/almanya/vize/', label: 'Almanya vize' }],
    videos: ['DYDMggjxo5j'],
  };
  const d = await run(s, { brief: { ...BRIEF, display: 'Almanya asgari ücret', searchForms: ['almanya da asgari'] }, outline, routes: new Set([...ROUTES, '/ulkeler/almanya/vize/']) });
  const prompt = s.requests[0].contents[0].parts[0].text;
  assert.match(prompt, /## Öğrenci ne kadar kazanır\?/);
  assert.match(prompt, /Asgari ücret nedir\?/);
  assert.match(prompt, /"almanya da asgari"/);
  assert.match(prompt, /Bologna stil paragrafı/);
  assert.doesNotMatch(prompt, /Son kontrol: Kasım/);
  assert.deepEqual(d.frontmatter.videos, ['DYDMggjxo5j']);
  assert.deepEqual(d.styleReferences, ['src/content/pages/pillars/ingiltere-asgari-ucret.md']);
  assert.match(s.requests[0].systemInstruction.parts[0].text, /üç ile beş cümle/);
});

test('runWrite: a rejected answer of an earlier invocation is corrected section by section, not written again', async () => {
  const fixedSection = '## Başka sorular\n\nBütçeni planlarken destekleri de düşün. Almanya’daki burs seçeneklerini [burslar](/ulkeler/almanya/burslar/) sayfasında topladık.';
  const s = setup([{ sections: [{ index: 3, markdown: fixedSection }], claims: [] }]);
  const old = { ...ANSWER, title: 'Almanya asgari ücret: eski başlık | Campus Global', body: BODY.replace('Bütçeni planlarken destekleri de düşün.', 'Bütçeni planlarken destekleri de düşün. Başvuru için pasaport gerekir.') };
  writeFileSync(join(s.paths.dir, 'draft-rejected.json'), JSON.stringify({ errors: ['uncovered-sentence: "X"'], lastText: JSON.stringify(old) }));
  const d = await run(s);
  assert.equal(s.requests.length, 1, 'no new full draft');
  assert.match(s.requests[0].contents[0].parts[0].text, /Başvuru için pasaport gerekir\./);
  assert.equal(d.resumedFromRejected, true);
  assert.equal(d.frontmatter.title, old.title);
  assert.equal(existsSync(join(s.paths.dir, 'draft-rejected.json')), false, 'a resolved rejection does not seed the next invocation');
});

test('sourcePassages keeps about 1,500 characters around each quote, merges overlaps and drops the rest', () => {
  const filler = (n, c) => `${c.repeat(9)} `.repeat(n);
  const text = `${filler(400, 'a')}Seit 1. Januar 2026 gilt ein Mindestlohn von 13,90 Euro.${filler(400, 'b')}Für Studierende gilt eine Sonderregel.${filler(400, 'c')}`;
  const out = sourcePassages(text, ['Seit 1. Januar 2026 gilt ein Mindestlohn von 13,90 Euro.']);
  assert.match(out, /13,90 Euro/);
  assert.ok(out.length < 3_200 && out.length > 2_900, String(out.length));
  assert.doesNotMatch(out, /Sonderregel/);
  const both = sourcePassages(text, ['Seit 1. Januar 2026 gilt ein Mindestlohn von 13,90 Euro.', 'Für Studierende gilt eine Sonderregel.']);
  assert.match(both, /Sonderregel/);
  assert.match(both, /\[\.\.\.\]/);
  assert.ok(sourcePassages(text, []).length <= 2_510, 'a source without a fact gives only its beginning');
});

test('the stable prefix is the same for the same style references and links, and the prompt starts with it', async () => {
  const a = stablePrefix({ styles: [{ text: 'Stil.' }], links: [{ path: '/a/', title: 'A' }] });
  assert.equal(a, stablePrefix({ styles: [{ text: 'Stil.' }], links: [{ path: '/a/', title: 'A' }] }));
  const s = setup([ANSWER]);
  await run(s);
  const prompt = s.requests[0].contents[0].parts[0].text;
  assert.ok(prompt.indexOf('İç bağlantı adayları') < prompt.indexOf('Bugünün tarihi'), 'links come before the page-specific part');
  assert.ok(prompt.indexOf('Bugünün tarihi') < prompt.indexOf('Resmî kaynaklardan alıntı çevreleri'), 'passages come last');
});

test('locateErrors sends a sentence problem to its section and a link-count problem to the whole body', () => {
  const sections = splitSections(BODY);
  assert.equal(sections.length, 4);
  const where = locateErrors(BODY, [{ code: 'uncovered-sentence', message: 'm', sentence: 'Almanya’daki burs seçeneklerini [burslar](/ulkeler/almanya/burslar/) sayfasında topladık.' }]);
  assert.deepEqual([...where.sections.keys()], [3]);
  assert.equal(where.whole, false);
  assert.equal(locateErrors(BODY, [{ code: 'link', message: 'the body needs at least 2 distinct internal links' }]).whole, true);
  assert.deepEqual(locateErrors(BODY, [{ code: 'limits', message: 'title is 70 characters' }]).frontmatter.length, 1);
});

test('depthErrors names each H2 section under the target, and the shortest ones when only the body is short', () => {
  const body = `Giriş cümlesi burada.\n\n## Bir\n\n${'kelime '.repeat(30)}\n\n## İki\n\n${'kelime '.repeat(5)}`;
  const e = depthErrors({ body }, { sectionMin: 10, bodyMin: 20 });
  assert.deepEqual(e.map((x) => [x.code, x.section]), [['depth', 2]]);
  assert.match(e[0].message, /5 words/);
  assert.deepEqual(depthErrors({ body }, { sectionMin: 1, bodyMin: 60 }).map((x) => x.section), [2, 1]);
  assert.deepEqual(depthErrors({ body }, { sectionMin: 1, bodyMin: 10 }), []);
});

test('runWrite: a short section gets one expand round (only that section), then the draft is accepted', async () => {
  const grown = '## Başka sorular\n\nBütçeni planlarken destekleri de düşün. Almanya’daki burs seçeneklerini [burslar](/ulkeler/almanya/burslar/) sayfasında topladık. Destekleri erken araştırmak planını kolaylaştırır ve son ana kalan işleri azaltır.';
  const s = setup([ANSWER, { sections: [{ index: 3, markdown: grown }], claims: [] }]);
  const d = await run(s, { depth: { sectionMin: 15, bodyMin: 0 } });
  assert.equal(s.requests.length, 2);
  const prompt = s.requests[1].contents[0].parts[0].text;
  assert.match(prompt, /=== Bölüm 3 ===/);
  assert.match(prompt, /depth: this section has \d+ words/);
  assert.doesNotMatch(prompt, /=== Bölüm 1 ===/);
  assert.match(d.body, /son ana kalan işleri azaltır/);
  assert.deepEqual(d.expand.asked.sections, [3]);
});

test('runWrite: a body still under the floor after the expand round is refused and kept for a person', async () => {
  const s = setup([ANSWER, { sections: [], claims: [] }]);
  await assert.rejects(() => run(s, { depth: { sectionMin: 0, bodyMin: 5000 } }), (e) => e.name === 'ModelOutputError' && /thin: the body has \d+ words after the expand round; the floor is 5000/.test(e.message));
  const rejected = JSON.parse(readFileSync(join(s.paths.dir, 'draft-rejected.json'), 'utf8'));
  assert.match(rejected.errors[0], /^thin:/);
  assert.equal(s.requests.length, 2, 'one draft and one expand round');
});

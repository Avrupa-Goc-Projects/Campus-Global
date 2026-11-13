import test from 'node:test';
import assert from 'node:assert/strict';
import { EM_DASH } from '../engine/util.mjs';
import { checkDraft } from '../engine/checks.mjs';

const ROUTES = new Set(['/ulkeler/almanya/ogrenciyken-calismak/', '/ulkeler/almanya/yasam-maliyeti/', '/ulkeler/almanya/bloke-hesap/', '/ulkeler/almanya/burslar/', '/ulkeler/almanya/']);
const BRIEF = { primary: 'almanya asgari ücret', secondaries: [{ kw: 'almanya asgari ücret aylık', v: 100 }], year: false, volume: 1000 };

const QUOTE = 'Seit 1. Januar 2026 gilt ein Mindestlohn von 13,90 Euro.';
const SOURCE = `Aktuelles\n${QUOTE}\nWeitere Hinweise.`;
const SENTENCE = 'Almanya’da yasal asgari ücret saat başına brüt {{fact:demo-konu.hourly}} olarak yazıyor.';
const BODY = [
  SENTENCE,
  '',
  '## Almanya asgari ücret ne kadar?',
  '',
  '[[facts:demo-konu]]',
  '',
  'Bu sayfa kısa bir giriştir ve ayrıntıyı resmî sayfaya bırakır. Öğrenciyken çalışmak isteyenler kuralları [öğrenciyken çalışmak](/ulkeler/almanya/ogrenciyken-calismak/) sayfasında bulur.',
  '',
  '## Nasıl kontrol edersin?',
  '',
  'Resmî sayfadan teyit etmelisin. Kira ve yemek gibi yaşam masrafları için [yaşam maliyeti](/ulkeler/almanya/yasam-maliyeti/) sayfasına göz at. Vize için gereken bloke hesabı [bloke hesap](/ulkeler/almanya/bloke-hesap/) sayfası anlatıyor.',
  '',
  '## Başka sorular',
  '',
  'Bütçeni planlarken destekleri de düşün. Almanya’daki burs seçeneklerini [burslar](/ulkeler/almanya/burslar/) sayfasında topladık.',
].join('\n');

const good = () => ({
  runId: '2026-11-10-demo',
  path: '/ulkeler/almanya/demo-konu/',
  topic: 'demo-konu',
  frontmatter: {
    title: 'Almanya asgari ücret 2026: saatlik tutar | Campus Global',
    description: 'Almanya asgari ücret için resmî saatlik brüt tutar ve bu tutarın nasıl okunacağı, resmî kaynağıyla birlikte kısaca anlatılıyor.',
    h1: 'Almanya asgari ücret 2026: saatlik brüt tutar',
    lead: 'Almanya’da yasal asgari ücret saat başına brüt belirleniyor. Güncel tutar ve kaynağı aşağıda.',
    cardTitle: 'Almanya asgari ücret',
    cardText: 'Saatlik brüt tutar ve kaynağı.',
    pill: 'Rehber · Çalışma',
    related: ['/ulkeler/almanya/ogrenciyken-calismak/', '/ulkeler/almanya/yasam-maliyeti/'],
  },
  body: BODY,
  claims: [{ sentence: SENTENCE, sourceIndex: 1, quote: QUOTE }],
  facts: {
    topic: 'demo-konu',
    title: 'Demo konu',
    changedAt: '2026-11-10',
    items: [
      { key: 'hourly', label: 'Yasal asgari ücret, saatlik brüt', value: '13,90 euro', amount: 13.9, unit: 'EUR/hour gross', sourceName: 'BMAS, Mindestlohn', sourceUrl: 'https://www.bmas.de/x', quote: QUOTE, checked: '2026-11-10' },
    ],
  },
});
const brief = () => ({ primary: 'almanya asgari ücret', secondaries: [{ kw: 'almanya asgari ücret aylık', v: 100 }], year: false, volume: 1000 });
const routes = new Set(['/ulkeler/almanya/ogrenciyken-calismak/', '/ulkeler/almanya/yasam-maliyeti/', '/ulkeler/almanya/bloke-hesap/', '/ulkeler/almanya/burslar/', '/ulkeler/almanya/']);
const run = (draft, over = {}) => checkDraft({ draft, brief: brief(), sourceTexts: { 1: SOURCE }, routes, today: '2026-11-10', ...over });
const codes = (r) => r.errors.map((e) => e.code);

test('a clean draft has no errors', () => {
  const r = run(good());
  assert.deepEqual(r.errors, [], JSON.stringify(r.errors));
});

test('field limits: title, description, h1, lead, cardTitle and cardText', () => {
  const d = good();
  d.frontmatter.title = 'x'.repeat(61);
  d.frontmatter.description = 'kısa';
  d.frontmatter.h1 = 'kısa';
  d.frontmatter.lead = 'y'.repeat(221);
  d.frontmatter.cardTitle = 'c'.repeat(41);
  d.frontmatter.cardText = 'c'.repeat(81);
  const msgs = run(d).errors.filter((e) => e.code === 'limits').map((e) => e.message).join('\n');
  for (const f of ['title', 'description', 'h1', 'lead', 'cardTitle', 'cardText']) assert.match(msgs, new RegExp(f), f);
});

test('an em-dash anywhere is an error', () => {
  const d = good();
  d.body += `\n\nBir cümle ${EM_DASH} bozuk.`;
  assert.ok(codes(run(d)).includes('em-dash'));
  const e = good();
  e.frontmatter.lead = `lead ${EM_DASH} x`;
  assert.ok(codes(run(e)).includes('em-dash'));
});

test('a claim quote that is not in its saved source is an error, and a bad source index too', () => {
  const d = good();
  d.claims[0].quote = 'Seit 1. Januar 2026 gilt ein Mindestlohn von 12,90 Euro.';
  assert.ok(codes(run(d)).includes('quote-not-found'));
  const e = good();
  e.claims[0].sourceIndex = 7;
  assert.ok(codes(run(e)).includes('quote-not-found'));
});

test('a factual sentence with no claim is an error that names the sentence', () => {
  const d = good();
  d.body += '\n\nBaşvuru için pasaport gerekir.';
  const r = run(d);
  const e = r.errors.find((x) => x.code === 'uncovered-sentence');
  assert.ok(e);
  assert.equal(e.sentence, 'Başvuru için pasaport gerekir.');
});

test('a claim whose sentence is not in the body is an error', () => {
  const d = good();
  d.claims.push({ sentence: 'Bu cümle metinde yok ve uydurma.', sourceIndex: 1, quote: QUOTE });
  assert.ok(codes(run(d)).includes('orphan-claim'));
});

test('a figure typed outside a token is an error', () => {
  const d = good();
  d.body += '\n\nÜcret yaklaşık 75 euro civarında.';
  d.claims.push({ sentence: 'Ücret yaklaşık 75 euro civarında.', sourceIndex: 1, quote: QUOTE });
  assert.ok(codes(run(d)).includes('figure-outside-token'));
});

test('a fact token that names an unknown key fails through the facts check', () => {
  const d = good();
  d.body = d.body.replace('{{fact:demo-konu.hourly}}', '{{fact:demo-konu.nope}}');
  d.claims[0].sentence = d.claims[0].sentence.replace('hourly', 'nope');
  const r = run(d);
  assert.ok(codes(r).includes('facts'), JSON.stringify(r.errors));
  assert.match(r.errors.find((e) => e.code === 'facts').message, /unknown fact key/);
});

test('a facts file the site schema would refuse is an error (value without its amount)', () => {
  const d = good();
  d.facts.items[0].value = '15,00 euro';
  assert.ok(codes(run(d)).includes('facts'));
});

test('the primary keyword must stand in title, h1 and description (the keyword gate on the draft)', () => {
  const d = good();
  d.frontmatter.h1 = 'Saatlik brüt tutar nasıl okunur';
  const r = run(d);
  assert.ok(codes(r).includes('keyword'));
  assert.match(r.errors.find((e) => e.code === 'keyword').message, /missing in h1/);
});

test('a year-driven topic needs the year in title and h1', () => {
  const d = good();
  d.frontmatter.title = 'Almanya asgari ücret: saatlik tutar | Campus Global';
  d.frontmatter.h1 = 'Almanya asgari ücret: saatlik brüt tutar';
  assert.deepEqual(codes(run(d)), []);
  assert.ok(codes(run(d, { brief: { ...brief(), year: true } })).includes('keyword'));
});

test('internal links must be built routes that end with a slash; at least two and at most five distinct ones', () => {
  const unknown = good();
  unknown.body += '\n\nBak [yok](/ulkeler/almanya/yok-sayfa/) sayfasına.';
  assert.ok(codes(run(unknown)).includes('link'));
  const noSlash = good();
  noSlash.body += '\n\nBak [x](/ulkeler/almanya/burslar) sayfasına.';
  assert.ok(codes(run(noSlash)).includes('link'));
  const few = good();
  few.body = few.body.replace(/\[yaşam maliyeti\]\([^)]*\)/, 'yaşam maliyeti').replace(/\[bloke hesap\]\([^)]*\)/, 'bloke hesap').replace(/\[burslar\]\([^)]*\)/, 'burslar');
  const r = run(few);
  assert.match(r.errors.find((e) => e.code === 'link').message, /at least 2/);
  const many = good();
  many.body += '\n\nAlmanya rehberi için [Almanya](/ulkeler/almanya/) sayfası, Almanya yaşam maliyeti için [Almanya yaşam](/ulkeler/almanya/yasam-maliyeti/#a) var. Ayrıca Almanya [x](/ulkeler/almanya/x1/) [y](/ulkeler/almanya/x2/).';
  assert.match(run(many, { routes: new Set([...ROUTES, '/ulkeler/almanya/x1/', '/ulkeler/almanya/x2/']) }).errors.map((e) => e.message).join(' '), /at most 5/);
});

test('an external link must go to an official host', () => {
  const d = good();
  d.body += '\n\nKaynak: [BMAS](https://www.bmas.de/x) ve [blog](https://www.onedu.com.tr/x).';
  const r = run(d);
  const link = r.errors.filter((e) => e.code === 'link');
  assert.equal(link.length, 1);
  assert.match(link[0].message, /onedu\.com\.tr/);
});

test('related cards must be built routes, at most four, not the page itself', () => {
  const d = good();
  d.frontmatter.related = ['/ulkeler/almanya/yok/', '/ulkeler/almanya/demo-konu/', '/a/', '/b/', '/c/'];
  const msgs = run(d).errors.filter((e) => e.code === 'link').map((e) => e.message).join('\n');
  assert.match(msgs, /related/);
});

test('an outcome promise and a mention of the company are errors', () => {
  const p = good();
  p.body += '\n\nSana vizeyi kesin aldırırız.';
  assert.ok(codes(run(p)).includes('promise'));
  const c = good();
  c.body += '\n\nCampus Global sana yardım eder.';
  assert.ok(codes(run(c)).includes('company'));
});

test('structure: no H1 in the body, no raw HTML, at least three H2 headings', () => {
  const h1 = good();
  h1.body = `# Başlık\n\n${h1.body}`;
  assert.ok(codes(run(h1)).includes('structure'));
  const html = good();
  html.body += '\n\n<div>ham html</div>';
  assert.ok(codes(run(html)).includes('structure'));
  const few = good();
  few.body = few.body.replace('## Başka sorular', 'Başka sorular');
  assert.ok(codes(run(few)).includes('structure'));
});

test('forbidden topics: Ausbildung and job-placement wording', () => {
  const d = good();
  d.body += '\n\nAusbildung için de bak.';
  assert.ok(codes(run(d)).includes('forbidden'));
});

test('readability: the deterministic layer fails one-sentence paragraphs, forced links and the search spelling', () => {
  const d = good();
  d.body = d.body.replace('Bu sayfa kısa bir giriştir ve ayrıntıyı resmî sayfaya bırakır. ', '').replace('Resmî sayfadan teyit etmelisin. ', '').replace('Bütçeni planlarken destekleri de düşün. ', '');
  d.body += '\n\nKısa bir paragraf.\n\nBir tane daha.\n\nVe bir tane daha.';
  assert.ok(codes(run(d)).includes('readability'));
  const forced = good();
  forced.body = forced.body.replace('Bütçeni planlarken destekleri de düşün. Almanya’daki burs seçeneklerini [burslar](/ulkeler/almanya/burslar/) sayfasında topladık.', 'Bütçeni planlarken dikkatli ol. İşveren [buraya](/ulkeler/almanya/burslar/) ceza öder.');
  assert.ok(codes(run(forced, { linkInfo: new Map([['/ulkeler/almanya/burslar/', { title: 'Almanya bursları | Campus Global', headTerm: 'almanya burs' }]]) })).includes('link-context'));
  const spelled = good();
  spelled.body += '\n\nAlmanya da asgari ücret yüksek. Bu yüzden plan yap.';
  assert.ok(codes(run(spelled, { brief: { ...BRIEF, searchForms: ['almanya da asgari'], properNames: ['Almanya'] } })).includes('spelling'));
});

test('copy: a passage of eight words from the competitor page is an error', () => {
  const competitorText = 'Resmî sayfadan teyit etmelisin ve yaşam maliyeti için başka sayfaya göz at lütfen.';
  const d = good();
  d.body += '\n\nResmî sayfadan teyit etmelisin ve yaşam maliyeti için başka sayfaya bakarsın.';
  assert.ok(codes(run(d, { competitorText })).includes('copy'));
  assert.ok(!codes(run(good(), { competitorText })).includes('copy'));
});

test('warnings, not errors: word count outside 1,100 to 1,800 and unanswered secondaries', () => {
  const r = run(good());
  assert.ok(r.warnings.some((w) => /words/.test(w)));
  assert.equal(r.errors.length, 0);
});

test('round 2: a heading phrased like the competitor’s (the reader’s question) is not a copy; a copied sentence still is', async () => {
  const { checkDraft } = await import('../engine/checks.mjs');
  const { BRIEF, ROUTES, makeDraft } = await import('./engine-fixtures.mjs');
  const competitorText = 'Tezsiz yüksek lisans ne işe yarar ve kimler için uygundur sorusunun cevabı burada. Bu cümle rakip sayfanın kendi uzun cümlesidir ve kopyalanmamalıdır.';
  const base = makeDraft();
  const withHeading = { ...base, body: `${base.body}\n\n## Tezsiz yüksek lisans ne işe yarar ve kimler için uygundur\n\nKısa bir paragraf.` };
  const codes = (d) => checkDraft({ draft: d, brief: BRIEF, routes: ROUTES, today: '2026-11-11', competitorText }).errors.map((e) => e.code);
  assert.equal(codes(withHeading).includes('copy'), false);
  const copied = { ...base, body: `${base.body}\n\nBu cümle rakip sayfanın kendi uzun cümlesidir ve kopyalanmamalıdır.` };
  assert.equal(codes(copied).includes('copy'), true);
});

// Shared fixtures of the engine step tests (not a test file itself: the node:test glob only runs *.test.mjs).
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createClient } from '../engine/gemini.mjs';
import { runPaths } from '../engine/runs.mjs';

export const QUOTE = 'Seit 1. Januar 2026 gilt ein Mindestlohn von 13,90 Euro.';
export const QUOTE2 = 'Für Studierende gilt eine Sonderregel.';
export const SOURCE1 = `Aktuelles\n${QUOTE}\n${QUOTE2}\nWeitere Hinweise.\n`;
export const SOURCE2 = 'Ab April 2026 gilt der National Living Wage von 12,71 Pfund.\n';
export const SENTENCE = 'Almanya’da yasal asgari ücret saat başına brüt {{fact:almanya-demo.hourly}} olarak yazıyor.';
export const SENTENCE2 = 'Öğrenciler için özel bir izin kuralı gerekir.';

export const BODY = [
  SENTENCE,
  '',
  '## Almanya asgari ücret ne kadar?',
  '',
  '[[facts:almanya-demo]]',
  '',
  `Bu sayfa ayrıntıyı resmî sayfaya bırakır. ${SENTENCE2} Öğrenciyken çalışmak isteyenler kuralları [öğrenciyken çalışmak](/ulkeler/almanya/ogrenciyken-calismak/) sayfasında bulur.`,
  '',
  '## Nasıl kontrol edersin?',
  '',
  'Resmî sayfadan teyit etmelisin. Kira ve yemek gibi yaşam masrafları için [yaşam maliyeti](/ulkeler/almanya/yasam-maliyeti/) sayfasına göz at. Vize için gereken bloke hesabı [bloke hesap](/ulkeler/almanya/bloke-hesap/) sayfası anlatıyor.',
  '',
  '## Başka sorular',
  '',
  'Bütçeni planlarken destekleri de düşün. Almanya’daki burs seçeneklerini [burslar](/ulkeler/almanya/burslar/) sayfasında topladık.',
  '',
].join('\n');

export const BRIEF = {
  runId: '2026-11-11-almanya-demo',
  date: '2026-11-11',
  slug: 'almanya-demo',
  path: '/ulkeler/almanya/demo/',
  type: 'fresh',
  kind: 'country-topic',
  line: 'rehber',
  country: 'almanya',
  countryName: 'Almanya',
  primary: 'almanya asgari ücret',
  volume: 1000,
  year: false,
  ymyl: true,
  secondaries: [{ kw: 'almanya asgari ücret aylık', v: 100 }],
  questions: ['almanya asgari ücret aylık'],
  hub: { path: '/ulkeler/almanya/', file: 'src/content/pages/pillars/almanya.md' },
  breadcrumb: [['Ana sayfa', '/'], ['Ülkeler', '/ulkeler/'], ['Almanya', '/ulkeler/almanya/'], ['Almanya asgari ücret', '/ulkeler/almanya/demo/']],
};

export const RESEARCH = {
  runId: BRIEF.runId,
  checked: '2026-11-11',
  sources: [
    { index: 1, url: 'https://www.bmas.de/a.html', host: 'www.bmas.de', name: 'BMAS, Mindestlohn', rendered: false },
    { index: 2, url: 'https://www.gov.uk/b', host: 'www.gov.uk', name: 'GOV.UK rates', rendered: false },
    { index: 3, url: 'https://www.daad.de/c', host: 'www.daad.de', name: 'DAAD, work', rendered: false },
  ],
  facts: [{ key: 'hourly', label: 'Yasal asgari ücret, saatlik brüt', value: '13,90 euro', amount: 13.9, unit: 'EUR/hour gross', validFrom: '1 Ocak 2026’dan itibaren', sourceIndex: 1, quote: QUOTE, attested: true }],
};

export const FACTS_FILE = {
  topic: 'almanya-demo',
  title: 'Almanya asgari ücret: resmî rakamlar',
  changedAt: '2026-11-11',
  items: [{ key: 'hourly', label: 'Yasal asgari ücret, saatlik brüt', value: '13,90 euro', amount: 13.9, unit: 'EUR/hour gross', validFrom: '1 Ocak 2026’dan itibaren', sourceName: 'BMAS, Mindestlohn', sourceUrl: 'https://www.bmas.de/a.html', quote: QUOTE, checked: '2026-11-11' }],
};

export const ROUTES = new Set(['/ulkeler/almanya/ogrenciyken-calismak/', '/ulkeler/almanya/yasam-maliyeti/', '/ulkeler/almanya/bloke-hesap/', '/ulkeler/almanya/burslar/', '/ulkeler/almanya/']);

export const makeDraft = (over = {}) => ({
  runId: BRIEF.runId,
  path: BRIEF.path,
  topic: BRIEF.slug,
  frontmatter: {
    title: 'Almanya asgari ücret 2026: saatlik tutar | Campus Global',
    description: 'Almanya asgari ücret için resmî saatlik brüt tutar ve bu tutarın nasıl okunacağı, resmî kaynağıyla birlikte kısaca anlatılıyor.',
    h1: 'Almanya asgari ücret 2026: saatlik brüt tutar',
    lead: 'Almanya’da yasal asgari ücret saat başına brüt belirleniyor. Güncel tutar ve kaynağı aşağıda.',
    cardTitle: 'Almanya asgari ücret',
    cardText: 'Saatlik brüt tutar ve kaynağı.',
    pill: 'Rehber · Çalışma',
    related: ['/ulkeler/almanya/ogrenciyken-calismak/', '/ulkeler/almanya/yasam-maliyeti/'],
    headTerm: 'almanya asgari ücret',
    supportingTerms: ['almanya asgari ücret aylık'],
  },
  body: BODY,
  claims: [
    { sentence: SENTENCE, sourceIndex: 1, quote: QUOTE },
    { sentence: SENTENCE2, sourceIndex: 1, quote: QUOTE2 },
  ],
  facts: FACTS_FILE,
  warnings: [],
  models: { writer: 'gemini-pro-latest', writerVersion: 'gemini-3.1-pro-preview' },
  usage: { promptTokens: 1, outputTokens: 1, thoughtsTokens: 0, toolUseTokens: 0 },
  costUsd: 0.05,
  durationMs: 1000,
  rewrites: [],
  ...over,
});

/** A Gemini-shaped HTTP response whose single text part is `obj` (JSON-encoded unless already a string). */
export const geminiReply = (obj, modelVersion = 'gemini-3.8-flash') => ({
  ok: true,
  status: 200,
  json: async () => ({
    candidates: [{ content: { parts: [{ text: typeof obj === 'string' ? obj : JSON.stringify(obj) }] }, finishReason: 'STOP' }],
    usageMetadata: { promptTokenCount: 2000, candidatesTokenCount: 300, thoughtsTokenCount: 200, totalTokenCount: 2500 },
    modelVersion,
  }),
});

/** A run folder in a temp repo root with the saved sources, plus a real client over a queue of mocked answers. */
export function makeRun(answers = [], { versions = [] } = {}) {
  const root = mkdtempSync(join(tmpdir(), 'cg-step-'));
  const paths = runPaths(root, BRIEF.runId);
  mkdirSync(paths.sourcesDir, { recursive: true });
  writeFileSync(paths.source(1), SOURCE1);
  writeFileSync(paths.source(2), SOURCE2);
  writeFileSync(paths.source(3), 'DAAD page text.\n');
  const queue = [...answers];
  const requests = [];
  const fetch = async (url, init) => {
    requests.push({ url: String(url), body: JSON.parse(init.body) });
    const next = queue.shift();
    return geminiReply(next, versions.shift());
  };
  const client = createClient({ apiKey: 'TESTKEY-not-real', fetch, sleep: async () => {}, runId: BRIEF.runId, maxUsd: 5, logPath: join(root, '.engine/log.jsonl') });
  return { root, paths, client, requests };
}

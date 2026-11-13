import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DEFAULT_SETTINGS } from '../engine/settings.mjs';
import { runPaths } from '../engine/runs.mjs';
import { StepStop } from '../engine/util.mjs';
import { attestFacts, fetchSource, htmlToText, resolveRedirect, runResearch, validateFacts } from '../engine/research.mjs';

const resp = ({ status = 200, type = 'text/html; charset=utf-8', body = '', location } = {}) => ({
  ok: status >= 200 && status < 300,
  status,
  headers: { get: (k) => ({ 'content-type': type, location }[k.toLowerCase()] ?? null) },
  arrayBuffer: async () => new TextEncoder().encode(body).buffer,
});
const page = (title, text) => `<html><head><title>${title}</title><script>var x = "secret 99 euro";</script><style>p{}</style></head><body><nav>Menü</nav><main><h1>${title}</h1><p>${text}</p></main></body></html>`;
const LONG = ' Weitere Hinweise zur Anwendung dieser Regelung finden Sie auf den folgenden Seiten des Ministeriums und in den Merkblättern.'.repeat(4);

test('resolveRedirect reads the Location header of a grounding redirect without downloading the target', async () => {
  const calls = [];
  const fetch = async (url, init) => {
    calls.push({ url, redirect: init.redirect });
    return resp({ status: 302, location: 'https://www.bmas.de/DE/x.html' });
  };
  const r = await resolveRedirect('https://vertexaisearch.cloud.google.com/grounding-api-redirect/AAA', { fetch });
  assert.deepEqual(r, { url: 'https://www.bmas.de/DE/x.html' });
  assert.equal(calls[0].redirect, 'manual');
});

test('resolveRedirect reports an expired or broken redirect instead of throwing', async () => {
  assert.match((await resolveRedirect('https://v.example/r/1', { fetch: async () => resp({ status: 404 }) })).error, /404/);
  assert.match((await resolveRedirect('https://v.example/r/1', { fetch: async () => { throw new Error('boom'); } })).error, /boom/);
  assert.match((await resolveRedirect('https://v.example/r/1', { fetch: async () => resp({ status: 302, location: 'ftp://x' }) })).error, /not an http/);
});

test('htmlToText keeps the page title and visible text, drops scripts and styles, and breaks lines at blocks', () => {
  const { title, text } = htmlToText(page('Mindestlohn', 'Seit 1. Januar 2026 gilt ein Mindest&shy;lohn von 13,90 Euro.'));
  assert.equal(title, 'Mindestlohn');
  assert.match(text, /Seit 1\. Januar 2026 gilt ein Mindest­lohn von 13,90 Euro\./);
  assert.doesNotMatch(text, /secret|p\{\}/);
  assert.ok(text.includes('\n'));
});

test('fetchSource: a plain GET with a browser User-Agent, HTML turned into text', async () => {
  let seen;
  const fetch = async (url, init) => {
    seen = init;
    return resp({ body: page('Titel', `Satz eins.${LONG}`) });
  };
  const r = await fetchSource('https://www.bmas.de/x', { fetch, spawn: () => { throw new Error('no spawn for html'); } });
  assert.equal(r.ok, true);
  assert.equal(r.title, 'Titel');
  assert.match(r.text, /Satz eins\./);
  assert.match(seen.headers['user-agent'], /^Mozilla\/5\.0/);
  assert.equal(seen.headers['x-goog-api-key'], undefined);
});

test('fetchSource: a PDF goes through pdftotext and the text is returned', async () => {
  const calls = [];
  const spawn = (cmd, args) => {
    calls.push([cmd, ...args]);
    return { status: 0, stdout: `Beschreibung der Regel.${LONG}`, stderr: '' };
  };
  const fetch = async () => resp({ type: 'application/pdf', body: '%PDF-1.4 fake' });
  const r = await fetchSource('https://www.bmas.de/x.pdf', { fetch, spawn });
  assert.equal(r.ok, true);
  assert.match(r.text, /Beschreibung der Regel/);
  assert.equal(calls[0][0], 'pdftotext');
  assert.ok(calls[0].includes('-layout'));
  assert.equal(r.title, 'x.pdf');
});

test('fetchSource: a missing pdftotext, an HTTP error and a near-empty page are failures with a reason', async () => {
  const pdf = await fetchSource('https://a.gov/x.pdf', { fetch: async () => resp({ type: 'application/pdf', body: 'x' }), spawn: () => ({ status: null, error: new Error('spawn pdftotext ENOENT') }) });
  assert.equal(pdf.ok, false);
  assert.match(pdf.error, /pdftotext/);
  const err = await fetchSource('https://a.gov/x', { fetch: async () => resp({ status: 403, body: 'Forbidden' }), spawn: () => {} });
  assert.deepEqual([err.ok, err.status], [false, 403]);
  const empty = await fetchSource('https://a.gov/x', { fetch: async () => resp({ body: page('T', 'JavaScript is required.') }), spawn: () => {} });
  assert.equal(empty.ok, false);
  assert.match(empty.error, /too little text/);
});

const SRC1 = { index: 1, rendered: false, text: 'Aktuelles\nSeit 1. Januar 2026 gilt ein Mindest­lohn von 13,90 Euro.\nWeiteres.' };
const SRC2 = { index: 2, rendered: true, text: 'Ab 1. Januar 2027 beträgt der Mindestlohn 14,60 Euro brutto je Zeitstunde.' };
const fact = (over = {}) => ({ key: 'hourly-2026', label: 'Saatlik brüt', value: '13,90 euro', amount: 13.9, unit: 'EUR/hour gross', sourceIndex: 1, quote: 'Seit 1. Januar 2026 gilt ein Mindestlohn von 13,90 Euro.', ...over });

test('attestFacts keeps a fact whose quote stands in the saved source text, through soft hyphens and whitespace', () => {
  const { kept, dropped } = attestFacts([fact()], [SRC1, SRC2]);
  assert.equal(kept.length, 1);
  assert.equal(kept[0].attested, true);
  assert.deepEqual(dropped, []);
});

test('attestFacts drops a planted mismatch: one changed digit in the quote', () => {
  const { kept, dropped } = attestFacts([fact({ quote: 'Seit 1. Januar 2026 gilt ein Mindestlohn von 12,90 Euro.', value: '12,90 euro', amount: 12.9 })], [SRC1, SRC2]);
  assert.deepEqual(kept, []);
  assert.equal(dropped.length, 1);
  assert.match(dropped[0].reason, /quote not found in source 1/);
});

test('attestFacts drops a quote that points at the wrong source and one with an unknown source index', () => {
  const wrong = attestFacts([fact({ sourceIndex: 2 })], [SRC1, SRC2]);
  assert.equal(wrong.kept.length, 0);
  const unknown = attestFacts([fact({ sourceIndex: 9 })], [SRC1, SRC2]);
  assert.match(unknown.dropped[0].reason, /unknown source index 9/);
});

test('attestFacts keeps a fact from a rendered source but flags it attested: false', () => {
  const { kept } = attestFacts([fact({ key: 'hourly-2027', value: '14,60 euro', amount: 14.6, sourceIndex: 2, quote: 'Ab 1. Januar 2027 beträgt der Mindestlohn 14,60 Euro brutto je Zeitstunde.' })], [SRC1, SRC2]);
  assert.equal(kept.length, 1);
  assert.equal(kept[0].attested, false);
});

test('attestFacts drops a fact the facts schema would refuse (value without its amount, a quote without the amount digits)', () => {
  const badValue = attestFacts([fact({ value: '15,00 euro' })], [SRC1]);
  assert.match(badValue.dropped[0].reason, /schema/);
  const badAmount = attestFacts([fact({ amount: 99 })], [SRC1]);
  assert.match(badAmount.dropped[0].reason, /schema/);
});

test('attestFacts keeps a fact whose source spells the number out, without its amount', () => {
  const src = { index: 1, text: 'Tezsiz yüksek lisans programını tamamlama süresi en çok üç yarıyıldır.' };
  const { kept, dropped } = attestFacts([fact({ key: 'tezsiz-sure', value: '3 yarıyıl', amount: 3, unit: 'semester', quote: 'Tezsiz yüksek lisans programını tamamlama süresi en çok üç yarıyıldır.' })], [src]);
  assert.deepEqual(dropped, []);
  assert.equal(kept[0].value, '3 yarıyıl');
  assert.equal('amount' in kept[0], false);
  assert.equal(attestFacts([fact({ value: '4 yarıyıl', amount: 4, quote: 'Tezsiz yüksek lisans programını tamamlama süresi en çok üç yarıyıldır.' })], [src]).kept.length, 0, 'a different number word is still dropped');
});

test('validateFacts asks for a retry on unknown sources, duplicate or malformed keys and short quotes', () => {
  const ok = validateFacts({ facts: [fact()] }, 2);
  assert.deepEqual(ok, []);
  const errs = validateFacts({ facts: [fact({ sourceIndex: 5 }), fact({ key: 'Hourly 2026' }), fact({ key: 'a-b', quote: 'kurz' }), fact({ key: 'a-b' })] }, 2);
  assert.ok(errs.some((e) => /sourceIndex/.test(e)));
  assert.ok(errs.some((e) => /key/.test(e)));
  assert.ok(errs.some((e) => /quote/.test(e)));
  assert.ok(errs.some((e) => /duplicate/.test(e)));
});

// ---- the whole step with injected network, process and model ---------------------------------------------------------

const BRIEF = { runId: '2026-11-10-demo', slug: 'demo', country: 'almanya', countryName: 'Almanya', primary: 'almanya asgari ücret', type: 'fresh', questions: ['almanya asgari ücret aylık'], secondaries: [], path: '/ulkeler/almanya/demo/' };
const setup = (over = {}) => {
  const root = mkdtempSync(join(tmpdir(), 'cg-res-'));
  const paths = runPaths(root, BRIEF.runId);
  const urls = {
    redirects: { 'https://v.example/r/1': 'https://www.bmas.de/a.html', 'https://v.example/r/2': 'https://www.destatis.de/b', 'https://v.example/r/3': 'https://www.onedu.com.tr/c', 'https://v.example/r/4': 'https://www.bmas.de/a.html#frag', ...over.urls?.redirects },
    pages: {
      'https://www.bmas.de/a.html': page('BMAS Mindestlohn', `Seit 1. Januar 2026 gilt ein Mindestlohn von 13,90 Euro.${LONG}`),
      'https://www.destatis.de/b': page('Gov UK rates', `Ab April 2026 gilt der National Living Wage von 12,71 Pfund.${LONG}`),
      ...over.urls?.pages,
    },
  };
  const fetch = async (url, init) => {
    if (init?.redirect === 'manual') return urls.redirects[url] ? resp({ status: 302, location: urls.redirects[url] }) : resp({ status: 404 });
    const body = urls.pages[url];
    return body ? resp({ body }) : resp({ status: 403, body: 'Forbidden' });
  };
  const searchResult = {
    text: 'Antwort',
    modelVersion: 'gemini-3.8-flash',
    costUsd: 0.01,
    usage: { promptTokens: 10, outputTokens: 10, thoughtsTokens: 0, toolUseTokens: 0, totalTokens: 20 },
    grounding: { queries: ['q'], chunks: [{ uri: 'https://v.example/r/1', title: 'bmas.de' }, { uri: 'https://v.example/r/2', title: 'gov.uk' }, { uri: 'https://v.example/r/3', title: 'onedu.com.tr' }, { uri: 'https://v.example/r/4', title: 'bmas.de' }], supports: [] },
    urlContext: [],
  };
  const extraction = {
    json: { facts: [fact(), fact({ key: 'uk-nlw', label: 'NLW', value: '12,71 pound', amount: 12.71, unit: 'GBP/hour', sourceIndex: 2, quote: 'Ab April 2026 gilt der National Living Wage von 12,71 Pfund.' })] },
    costUsd: 0.02,
    modelVersion: 'gemini-3.8-flash',
    usage: { promptTokens: 100, outputTokens: 50, thoughtsTokens: 0, toolUseTokens: 0, totalTokens: 150 },
  };
  const calls = [];
  const client = {
    generate: async (o) => {
      calls.push(o);
      return (over.generate ?? (() => searchResult))(o, calls.length);
    },
    generateJson: async (o) => {
      calls.push(o);
      const r = (over.extract ?? (() => extraction))(o, calls.length);
      const errors = o.validate ? o.validate(r.json) : [];
      if (errors.length) throw new Error(`validate: ${errors.join('; ')}`);
      return r;
    },
    spent: () => 0,
  };
  return { root, paths, fetch, client, calls, spawn: () => { throw new Error('no spawn'); } };
};
const run = (s, extra = {}) => runResearch({ brief: BRIEF, settings: structuredClone(DEFAULT_SETTINGS), paths: s.paths, client: s.client, fetch: s.fetch, spawn: s.spawn, now: () => new Date('2026-11-10T10:00:00Z'), cited: [], ...extra });

test('runResearch: grounded search, redirects resolved, only official hosts kept, texts saved, facts attested', async () => {
  const s = setup();
  const r = await run(s);
  assert.deepEqual(r.sources.map((x) => [x.index, x.host, x.rendered]), [[1, 'www.bmas.de', false], [2, 'www.destatis.de', false]]);
  assert.deepEqual(r.dropped.hosts.map((d) => d.host), ['www.onedu.com.tr']);
  assert.match(r.dropped.hosts[0].reason, /not on the official-host list/);
  assert.equal(r.facts.length, 2);
  assert.ok(r.facts.every((f) => f.attested === true));
  assert.equal(readFileSync(s.paths.source(1), 'utf8').includes('13,90 Euro'), true);
  assert.ok(existsSync(s.paths.research));
  assert.equal(JSON.parse(readFileSync(s.paths.research, 'utf8')).sources.length, 2);
  const search = s.calls[0];
  assert.deepEqual(search.tools, ['google_search']);
  assert.equal(search.alias, 'gemini-3.5-flash-lite');
  assert.equal(r.discovery.searched, true, 'no cited source: discovery is short, so one search runs');
  assert.equal(r.costUsd > 0, true);
});

test('runResearch: the same page cited twice (with and without a fragment) is fetched once', async () => {
  const s = setup();
  const r = await run(s);
  assert.equal(r.candidates.filter((c) => c.url?.startsWith('https://www.bmas.de/a.html')).length, 1);
});

test('runResearch: fewer than two usable official sources stops with a clear message and keeps the evidence', async () => {
  const s = setup({ urls: { redirects: { 'https://v.example/r/2': 'https://www.onedu.com.tr/z' } } });
  await assert.rejects(
    () => run(s),
    (e) => e instanceof StepStop && e.step === 'research' && /fewer than two usable official sources/.test(e.message) && /onedu\.com\.tr/.test(e.message),
  );
  const saved = JSON.parse(readFileSync(s.paths.research, 'utf8'));
  assert.match(saved.stopped, /fewer than two/);
  assert.equal(s.calls.filter((c) => c.tools?.includes('google_search')).length, 1, 'engine v2: one grounded search only');
});

test('runResearch: a source a plain GET cannot read is dropped; URL context is never asked for evidence', async () => {
  const s = setup({ urls: { pages: { 'https://www.destatis.de/b': undefined } } });
  await assert.rejects(() => run(s), /fewer than two usable official sources/);
  assert.equal(s.calls.some((c) => c.tools?.includes('url_context')), false);
  const saved = JSON.parse(readFileSync(s.paths.research, 'utf8'));
  assert.match(saved.dropped.sources.find((d) => d.url === 'https://www.destatis.de/b').reason, /never evidence/);
});

// ---- engine v2: deterministic discovery before any search ------------------------------------------------------------

const CITED = [
  { url: 'https://www.bmas.de/a.html', name: 'BMAS, Mindestlohn: national minimum wage per hour', path: '/ulkeler/almanya/asgari-ucret/', country: 'almanya' },
  { url: 'https://www.destatis.de/b', name: 'GOV.UK, National Living Wage rates', path: '/ulkeler/almanya/x/', country: 'almanya' },
  { url: 'https://www.onedu.com.tr/mindestlohn', name: 'Agency page on Mindestlohn', path: '/ulkeler/almanya/y/', country: 'almanya' },
  { url: 'https://www.daad.de/unrelated', name: 'DAAD, housing', path: '/ulkeler/almanya/z/', country: 'almanya' },
];
const OUTLINE = { researchQuestions: ['What is the Mindestlohn (minimum wage) per hour in 2026?', 'What is the National Living Wage?'] };

test('runResearch: sources our pages already cite are found, fetched and kept without any search call', async () => {
  const s = setup({
    urls: {
      pages: {
        'https://www.bmas.de/a.html': page('BMAS Mindestlohn', `Seit 1. Januar 2026 gilt ein Mindestlohn von 13,90 Euro. Der Mindestlohn (minimum wage) gilt pro Stunde (per hour).${LONG}`),
        'https://www.destatis.de/b': page('National Living Wage', `Ab April 2026 gilt der National Living Wage von 12,71 Pfund. The minimum wage and living wage rates.${LONG}`),
      },
    },
  });
  const r = await run(s, { cited: CITED, outline: OUTLINE });
  assert.deepEqual(r.sources.map((x) => [x.host, x.via]), [['www.bmas.de', 'cited'], ['www.destatis.de', 'cited']]);
  assert.equal(s.calls.some((c) => c.tools?.includes('google_search')), false, 'enough sources: no search');
  assert.equal(r.discovery.searched, false);
  assert.ok(r.discovery.candidates.every((c) => !c.url.includes('onedu')), 'a cited host that is not official is never a candidate');
  assert.ok(r.discovery.candidates.every((c) => !c.url.includes('daad.de/unrelated')), 'a cited URL that shares no term with the topic is not fetched');
});

test('runResearch: a cited page whose text does not carry the topic is dropped and the step searches once', async () => {
  const s = setup({ urls: { pages: { 'https://www.destatis.de/b': page('Gov UK', `Nothing about wages here, only a passport form.${LONG}`) } } });
  await assert.rejects(() => run(s, { cited: CITED, outline: OUTLINE }), /fewer than two usable official sources/);
  const saved = JSON.parse(readFileSync(s.paths.research, 'utf8'));
  assert.match(saved.dropped.sources.find((d) => d.url === 'https://www.destatis.de/b').reason, /carries only/);
  assert.equal(saved.discovery.searched, true);
  assert.equal(s.calls.filter((c) => c.tools?.includes('google_search')).length, 1, 'one search, and the page found off topic is not fetched again');
});

test('runResearch: a university page searches when no kept source names the university', async () => {
  const s = setup();
  const brief = { ...BRIEF, type: 'university-profile', place: { kind: 'university', name: 'Mannheim Üniversitesi', slug: 'mannheim-universitesi' } };
  const r = await run(s, { brief, cited: CITED, outline: OUTLINE }).catch((e) => e);
  const saved = JSON.parse(readFileSync(s.paths.research, 'utf8'));
  assert.equal(saved.discovery.searched, true, String(r?.message ?? ''));
  assert.ok(saved.dropped.sources.some((d) => /does not name Mannheim Üniversitesi/.test(d.reason)), 'a cited source about another place is not kept');
});

test('runResearch: a derived fact proposed by the extraction is computed by the engine, a bad one is dropped', async () => {
  const s = setup({
    extract: () => ({
      json: {
        facts: [fact(), fact({ key: 'weekly-hours', label: 'Haftalık saat', value: '20 saat', amount: 20, unit: 'hour/week', sourceIndex: 2, quote: 'Ab April 2026 gilt der National Living Wage von 12,71 Pfund.'.replace('12,71 Pfund', '20 Stunden') })],
        derived: [
          { key: 'weekly-pay', label: 'Haftalık brüt kazanç (hesaplama)', formula: 'hourly-2026 * weekly-hours', unitWord: 'euro' },
          { key: 'guess', label: 'Tahmin', formula: 'hourly-2026 * 40', unitWord: 'euro' },
        ],
      },
      costUsd: 0.001,
      modelVersion: 'gemini-3.5-flash-lite',
      usage: { promptTokens: 1, outputTokens: 1, thoughtsTokens: 0, toolUseTokens: 0, totalTokens: 2 },
    }),
    urls: { pages: { 'https://www.destatis.de/b': page('Gov UK rates', `Ab April 2026 gilt der National Living Wage von 20 Stunden.${LONG}`) } },
  });
  const r = await run(s);
  const calc = r.facts.find((f) => f.key === 'calc-weekly-pay');
  assert.equal(calc.value, '278,00 euro'.replace(',00', ''));
  assert.match(calc.derived.display, /13,90 euro × 20 saat/);
  assert.match(r.dropped.facts.find((d) => d.key === 'calc-guess').reason, /constant 40/);
});

test('runResearch: a fresh topic with no attested fact stops; a guide topic may go on without facts', async () => {
  const noFacts = { json: { facts: [] }, costUsd: 0, modelVersion: 'm', usage: { promptTokens: 0, outputTokens: 0, thoughtsTokens: 0, toolUseTokens: 0, totalTokens: 0 } };
  await assert.rejects(() => run(setup({ extract: () => noFacts })), (e) => e instanceof StepStop && /no usable fact/.test(e.message));
  const r = await run(setup({ extract: () => noFacts }), { brief: { ...BRIEF, type: 'guide' } });
  assert.deepEqual(r.facts, []);
});

test('runResearch: the model key never appears in the saved files', async () => {
  const s = setup();
  await run(s);
  assert.equal(readFileSync(s.paths.research, 'utf8').includes('x-goog-api-key'), false);
});

test('validateFacts refuses a label with digits and a web address as a value (they leak typed figures into the text)', () => {
  assert.match(validateFacts({ facts: [fact({ label: '6 aylık eğitim için azami süre' })] }, 2).join(' '), /label must not contain digits/);
  assert.match(validateFacts({ facts: [fact({ value: 'https://www.service-public.fr/x', amount: undefined })] }, 2).join(' '), /not a web address/);
});

test('the search prompt names today and the outline questions, and asks for current values', async () => {
  const s = setup();
  await run(s, { brief: { ...BRIEF, date: '2026-11-11' }, outline: { researchQuestions: ['What is the minimum wage in 2024?', 'How many hours may students work?'] } }).catch(() => {});
  const prompt = s.calls[0].prompt;
  assert.match(prompt, /Today is 2026-11-11/);
  assert.match(prompt, /\(1\) What is the minimum wage in 2024\? \(2\) How many hours/);
});

test('runResearch: a fact from another country’s host is dropped, so it never reaches the page (round 2)', async () => {
  const r = await run(setup(), { brief: { ...BRIEF, type: 'guide', country: 'irlanda', countryName: 'İrlanda' } });
  assert.deepEqual(r.facts, []);
  assert.ok(r.dropped.facts.length > 0 && r.dropped.facts.every((d) => /belongs to almanya, not to this page \(irlanda\)/.test(d.reason)), JSON.stringify(r.dropped.facts));
  const own = await run(setup());
  assert.equal(own.facts.length, 2, 'the same facts stay on a page about Germany');
});

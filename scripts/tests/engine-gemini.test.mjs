import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { BudgetError, ModelError, ModelOutputError, PRICES, PRICES_SOURCE, costOf, createClient } from '../engine/gemini.mjs';
import { EM_DASH } from '../engine/util.mjs';

const KEY = 'TESTKEY-not-a-real-key-0123456789';

const reply = (text, over = {}) => ({
  candidates: [{ content: { role: 'model', parts: [{ text }] }, finishReason: 'STOP', ...(over.candidate ?? {}) }],
  usageMetadata: { promptTokenCount: 1000, candidatesTokenCount: 200, thoughtsTokenCount: 800, totalTokenCount: 2000, ...(over.usage ?? {}) },
  modelVersion: over.modelVersion ?? 'gemini-3.8-flash',
});
const ok = (body) => ({ ok: true, status: 200, json: async () => body, text: async () => JSON.stringify(body) });
const fail = (status, message) => ({ ok: false, status, json: async () => ({ error: { message } }), text: async () => JSON.stringify({ error: { message } }) });

/** A fetch mock that serves the queued responses in order and records every request. */
function mockFetch(...queue) {
  const calls = [];
  const fn = async (url, init) => {
    calls.push({ url: String(url), init, body: JSON.parse(init.body) });
    const next = queue.shift();
    if (!next) throw new Error('mock fetch: queue is empty');
    return typeof next === 'function' ? next(url, init) : next;
  };
  fn.calls = calls;
  return fn;
}
const logs = () => {
  const entries = [];
  return { entries, appendLog: (e) => entries.push(e) };
};
const client = (fetch, over = {}) => {
  const l = logs();
  const c = createClient({ apiKey: KEY, fetch, sleep: async () => {}, now: () => new Date('2026-11-10T10:00:00Z'), runId: 'run-1', maxUsd: 1.5, appendLog: l.appendLog, ...over });
  return { c, l };
};

test('the price table names the page and the date it was read from', () => {
  assert.match(PRICES_SOURCE.url, /^https:\/\/ai\.google\.dev\/gemini-api\/docs\/pricing$/);
  assert.match(PRICES_SOURCE.readOn, /^2026-11-12$/);
  assert.ok(PRICES['gemini-3.8-flash'] && PRICES['gemini-3.1-pro-preview']);
});

test('costOf prices tokens per million, counts thinking tokens as output and switches Flash prices on 2027-01-01', () => {
  const usage = { promptTokens: 1_000_000, outputTokens: 500_000, thoughtsTokens: 500_000, toolUseTokens: 0 };
  const before = costOf({ modelVersion: 'gemini-3.8-flash', usage, date: '2026-11-10' });
  assert.equal(before.priceKnown, true);
  assert.ok(Math.abs(before.usd - (0.75 + 3.75)) < 1e-9);
  const after = costOf({ modelVersion: 'gemini-3.8-flash', usage, date: '2027-01-02' });
  assert.ok(Math.abs(after.usd - (1.5 + 7.5)) < 1e-9);
});

test('costOf adds tool-use tokens at the input rate and Google Search queries at the per-query price', () => {
  const usage = { promptTokens: 100_000, outputTokens: 0, thoughtsTokens: 0, toolUseTokens: 900_000 };
  const c = costOf({ modelVersion: 'gemini-3.8-flash', usage, searchQueries: 2, date: '2026-11-10' });
  assert.ok(Math.abs(c.usd - (0.75 + 2 * 0.014)) < 1e-9);
});

test('costOf uses the higher long-prompt tier of Pro and never guesses low for an unknown model', () => {
  const small = costOf({ modelVersion: 'gemini-3.1-pro-preview', usage: { promptTokens: 100_000, outputTokens: 100_000, thoughtsTokens: 0, toolUseTokens: 0 }, date: '2026-11-10' });
  assert.ok(Math.abs(small.usd - (0.1 * 2 + 0.1 * 12)) < 1e-9);
  const big = costOf({ modelVersion: 'gemini-3.1-pro-preview', usage: { promptTokens: 300_000, outputTokens: 100_000, thoughtsTokens: 0, toolUseTokens: 0 }, date: '2026-11-10' });
  assert.ok(Math.abs(big.usd - (0.3 * 4 + 0.1 * 18)) < 1e-9);
  const unknown = costOf({ modelVersion: 'gemini-9-mystery', usage: { promptTokens: 1_000_000, outputTokens: 0, thoughtsTokens: 0, toolUseTokens: 0 }, date: '2026-11-10' });
  assert.equal(unknown.priceKnown, false);
  assert.ok(unknown.usd >= 4);
});

test('generate sends the key only in the x-goog-api-key header and returns text, usage, model version and cost', async () => {
  const fetch = mockFetch(ok(reply('merhaba')));
  const { c, l } = client(fetch);
  const r = await c.generate({ step: 'smoke', alias: 'gemini-flash-latest', system: 'Kısa yaz.', prompt: 'Selam', maxOutputTokens: 500 });
  assert.equal(r.text, 'merhaba');
  assert.equal(r.modelVersion, 'gemini-3.8-flash');
  assert.deepEqual(r.usage, { promptTokens: 1000, outputTokens: 200, thoughtsTokens: 800, toolUseTokens: 0, totalTokens: 2000 });
  const call = fetch.calls[0];
  assert.equal(call.url, 'https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent');
  assert.equal(call.init.headers['x-goog-api-key'], KEY);
  assert.equal(call.url.includes(KEY), false);
  assert.equal(JSON.stringify(call.body).includes(KEY), false);
  assert.deepEqual(call.body.systemInstruction, { parts: [{ text: 'Kısa yaz.' }] });
  assert.equal(call.body.generationConfig.maxOutputTokens, 500);
  assert.equal(l.entries.length, 1);
  const e = l.entries[0];
  assert.equal(e.step, 'smoke');
  assert.equal(e.alias, 'gemini-flash-latest');
  assert.equal(e.modelVersion, 'gemini-3.8-flash');
  assert.equal(e.runId, 'run-1');
  assert.equal(e.tokens.thoughts, 800);
  assert.equal(typeof e.durationMs, 'number');
  assert.ok(e.costUsd > 0);
  assert.equal(JSON.stringify(e).includes(KEY), false);
});

test('thought parts are not part of the answer text', async () => {
  const body = reply('x');
  body.candidates[0].content.parts = [{ text: 'düşünce', thought: true }, { text: 'cevap' }];
  const { c } = client(mockFetch(ok(body)));
  assert.equal((await c.generate({ step: 's', alias: 'a', prompt: 'p' })).text, 'cevap');
});

test('JSON mode sends the schema as responseJsonSchema; tools and a schema in one request are refused', async () => {
  const fetch = mockFetch(ok(reply('{"a":1}')));
  const { c } = client(fetch);
  const schema = { type: 'object', properties: { a: { type: 'integer' } }, required: ['a'], additionalProperties: false };
  const r = await c.generate({ step: 's', alias: 'a', prompt: 'p', schema });
  assert.deepEqual(r.json, { a: 1 });
  assert.equal(fetch.calls[0].body.generationConfig.responseMimeType, 'application/json');
  assert.deepEqual(fetch.calls[0].body.generationConfig.responseJsonSchema, schema);
  await assert.rejects(() => c.generate({ step: 's', alias: 'a', prompt: 'p', schema, tools: ['google_search'] }), /grounding and JSON mode/);
});

test('search grounding: tools are sent, queries and chunks come back and the queries are priced', async () => {
  const body = reply('cevap');
  body.candidates[0].groundingMetadata = {
    webSearchQueries: ['q1', 'q2'],
    groundingChunks: [{ web: { uri: 'https://vertexaisearch.cloud.google.com/grounding-api-redirect/AAA', title: 'bmas.de' } }],
    groundingSupports: [{ segment: { startIndex: 0, endIndex: 5, text: 'cevap' }, groundingChunkIndices: [0] }],
  };
  const fetch = mockFetch(ok(body));
  const { c, l } = client(fetch);
  const r = await c.generate({ step: 'research', alias: 'a', prompt: 'p', tools: ['google_search'] });
  assert.deepEqual(fetch.calls[0].body.tools, [{ google_search: {} }]);
  assert.deepEqual(r.grounding.queries, ['q1', 'q2']);
  assert.equal(r.grounding.chunks[0].uri, 'https://vertexaisearch.cloud.google.com/grounding-api-redirect/AAA');
  assert.equal(l.entries[0].searchQueries, 2);
});

test('url context metadata is returned', async () => {
  const body = reply('metin');
  body.candidates[0].urlContextMetadata = { urlMetadata: [{ retrievedUrl: 'https://a.gov/x', urlRetrievalStatus: 'URL_RETRIEVAL_STATUS_SUCCESS' }] };
  const fetch = mockFetch(ok(body));
  const { c } = client(fetch);
  const r = await c.generate({ step: 'research', alias: 'a', prompt: 'p', tools: ['url_context'] });
  assert.deepEqual(fetch.calls[0].body.tools, [{ url_context: {} }]);
  assert.deepEqual(r.urlContext, [{ retrievedUrl: 'https://a.gov/x', status: 'URL_RETRIEVAL_STATUS_SUCCESS' }]);
});

test('budget: once the logged cost of the run reaches the limit no further request is sent', async () => {
  const fetch = mockFetch(ok(reply('bir', { usage: { promptTokenCount: 1_000_000, candidatesTokenCount: 0, thoughtsTokenCount: 0 } })), ok(reply('iki')));
  const { c } = client(fetch, { maxUsd: 0.5 });
  await c.generate({ step: 's', alias: 'a', prompt: 'p' }); // about USD 0.75
  assert.ok(c.spent() >= 0.5);
  await assert.rejects(() => c.generate({ step: 's', alias: 'a', prompt: 'p' }), (e) => e instanceof BudgetError && /maxUsdPerRun/.test(e.message));
  assert.equal(fetch.calls.length, 1);
});

test('budget: cost already logged for the same run id counts, and a call whose worst case would pass the per-run cap is never made', async () => {
  const { appendFileSync } = await import('node:fs');
  const dir = mkdtempSync(join(tmpdir(), 'cg-eng-'));
  const logPath = join(dir, 'log.jsonl');
  appendFileSync(logPath, `${JSON.stringify({ runId: 'run-1', costUsd: 1.499 })}\n${JSON.stringify({ runId: 'other', costUsd: 9 })}\n`);
  const fetch = mockFetch(ok(reply('x')));
  const c = createClient({ apiKey: KEY, fetch, sleep: async () => {}, runId: 'run-1', maxUsd: 1.5, logPath });
  assert.ok(Math.abs(c.spent() - 1.499) < 1e-9);
  await assert.rejects(() => c.generate({ step: 's', alias: 'a', prompt: 'p' }), (e) => e instanceof BudgetError && /may cost up to/.test(e.message));
  assert.equal(fetch.calls?.length ?? 0, 0);
  const roomy = createClient({ apiKey: KEY, fetch: mockFetch(ok(reply('x'))), sleep: async () => {}, runId: 'run-1', maxUsd: 3, logPath });
  await roomy.generate({ step: 's', alias: 'a', prompt: 'p', maxOutputTokens: 1000 });
  assert.equal(readFileSync(logPath, 'utf8').includes(KEY), false);
});

test('HTTP 429 and 5xx are retried with a pause, then succeed', async () => {
  const sleeps = [];
  const fetch = mockFetch(fail(429, 'quota'), fail(503, 'busy'), ok(reply('geldi')));
  const { c } = client(fetch, { sleep: async (ms) => sleeps.push(ms) });
  assert.equal((await c.generate({ step: 's', alias: 'a', prompt: 'p' })).text, 'geldi');
  assert.equal(fetch.calls.length, 3);
  assert.equal(sleeps.length, 2);
  assert.ok(sleeps[1] > sleeps[0]);
});

test('an HTTP 400 is not retried and its message never carries the key', async () => {
  const fetch = mockFetch(fail(400, `bad request for key ${KEY}`));
  const { c } = client(fetch);
  await assert.rejects(
    () => c.generate({ step: 's', alias: 'a', prompt: 'p' }),
    (e) => e instanceof ModelError && e.status === 400 && !e.message.includes(KEY) && /bad request/.test(e.message),
  );
  assert.equal(fetch.calls.length, 1);
});

test('generateJson retries once with the validation error appended, then returns the good answer', async () => {
  const fetch = mockFetch(ok(reply('not json at all')), ok(reply('{"a":2}')));
  const { c, l } = client(fetch);
  const r = await c.generateJson({ step: 'write', alias: 'a', prompt: 'ilk istek', schema: { type: 'object' }, validate: (j) => (j.a === 2 ? [] : ['a must be 2']) });
  assert.deepEqual(r.json, { a: 2 });
  assert.equal(fetch.calls.length, 2);
  const retryPrompt = fetch.calls[1].body.contents[0].parts[0].text;
  assert.match(retryPrompt, /ilk istek/);
  assert.match(retryPrompt, /not valid JSON/);
  assert.equal(l.entries.find((e) => e.event === 'rejected').attempt, 1, 'the reason an answer was refused is logged');
  assert.match(l.entries.find((e) => e.event === 'rejected').errors[0], /not valid JSON/);
  assert.equal(l.entries.filter((e) => e.event !== 'rejected')[1].attempt, 2);
});

test('generateJson fails with a clear message after the second unusable answer and never patches the output', async () => {
  const fetch = mockFetch(ok(reply('{"a":1}')), ok(reply('{"a":1}')));
  const { c } = client(fetch);
  await assert.rejects(
    () => c.generateJson({ step: 'write', alias: 'a', prompt: 'p', schema: { type: 'object' }, validate: () => ['a must be 2'] }),
    (e) => e instanceof ModelOutputError && /write: model output unusable after one retry/.test(e.message) && /a must be 2/.test(e.message),
  );
  assert.equal(fetch.calls.length, 2);
});

test('generateJson treats an em-dash in the answer as an error', async () => {
  const fetch = mockFetch(ok(reply(`{"a":"x ${EM_DASH} y"}`)), ok(reply('{"a":"x - y"}')));
  const { c } = client(fetch);
  const r = await c.generateJson({ step: 'write', alias: 'a', prompt: 'p', schema: { type: 'object' }, validate: () => [] });
  assert.deepEqual(r.json, { a: 'x - y' });
  assert.match(fetch.calls[1].body.contents[0].parts[0].text, /em-dash/);
});

test('generateJson: a cut-off answer (MAX_TOKENS) is retried with a doubled output limit', async () => {
  const cut = reply('{"a":', { candidate: { finishReason: 'MAX_TOKENS' } });
  const fetch = mockFetch(ok(cut), ok(reply('{"a":3}')));
  const { c } = client(fetch);
  const r = await c.generateJson({ step: 'write', alias: 'a', prompt: 'p', schema: { type: 'object' }, maxOutputTokens: 4000, validate: () => [] });
  assert.deepEqual(r.json, { a: 3 });
  assert.equal(fetch.calls[0].body.generationConfig.maxOutputTokens, 4000);
  assert.equal(fetch.calls[1].body.generationConfig.maxOutputTokens, 8000);
});

test('a missing key is refused before any request', () => {
  assert.throws(() => createClient({ apiKey: '', fetch: async () => {} }), /GEMINI_API_KEY/);
  assert.equal(existsSync('/nonexistent'), false);
});

test('generateJson with attempts and showPrevious: the retry shows the rejected answer, and the limit counts attempts', async () => {
  const fetch = mockFetch(ok(reply('{"a":1}')), ok(reply('{"a":3}')), ok(reply('{"a":2}')));
  const { c } = client(fetch);
  const r = await c.generateJson({ step: 'write', alias: 'a', prompt: 'ilk istek', schema: { type: 'object' }, attempts: 3, showPrevious: true, validate: (j) => (j.a === 2 ? [] : ['a must be 2']) });
  assert.deepEqual(r.json, { a: 2 });
  assert.equal(fetch.calls.length, 3);
  const third = fetch.calls[2].body.contents[0].parts[0].text;
  assert.match(third, /Your previous answer was:\n\{"a":3\}/);
  assert.match(third, /keeping everything else/);
  const fetch2 = mockFetch(ok(reply('{"a":1}')), ok(reply('{"a":1}')), ok(reply('{"a":1}')));
  const { c: c2 } = client(fetch2);
  await assert.rejects(() => c2.generateJson({ step: 'write', alias: 'a', prompt: 'p', schema: { type: 'object' }, attempts: 3, validate: () => ['a must be 2'] }), /after 2 retries/);
  assert.equal(fetch2.calls.length, 3);
});

test('generateJson: a correction runs with correctionThinking, the first draft with the default', async () => {
  const fetch = mockFetch(ok(reply('{"a":1}')), ok(reply('{"a":2}')));
  const { c } = client(fetch);
  await c.generateJson({ step: 'write', alias: 'a', prompt: 'p', schema: { type: 'object' }, attempts: 3, showPrevious: true, correctionThinking: { thinkingLevel: 'low' }, validate: (j) => (j.a === 2 ? [] : ['a must be 2']) });
  assert.equal(fetch.calls[0].body.generationConfig.thinkingConfig, undefined);
  assert.deepEqual(fetch.calls[1].body.generationConfig.thinkingConfig, { thinkingLevel: 'low' });
  const f2 = mockFetch(ok(reply('{"a":2}')));
  const { c: c2 } = client(f2);
  await c2.generateJson({ step: 'write', alias: 'a', prompt: 'p', schema: { type: 'object' }, seed: { text: '{"a":1}', errors: ['x'] }, correctionThinking: { thinkingLevel: 'low' }, validate: () => [] });
  assert.deepEqual(f2.calls[0].body.generationConfig.thinkingConfig, { thinkingLevel: 'low' });
});

test('round 2: a request that times out is not retried and its worst case goes to the ledger as a lost call', async () => {
  const { openLedger } = await import('../engine/ledger.mjs');
  const ledger = openLedger(':memory:');
  let sent = 0;
  const fetch = async () => {
    sent++;
    const e = new Error('The operation was aborted due to timeout');
    e.name = 'TimeoutError';
    throw e;
  };
  const c = createClient({ apiKey: KEY, fetch, sleep: async () => {}, runId: 'r-lost', ledger });
  await assert.rejects(() => c.generate({ step: 'write', alias: 'gemini-3.8-flash', prompt: 'p', maxOutputTokens: 1000 }), /network error/);
  assert.equal(sent, 1, 'no retry after a timeout');
  const row = ledger.db.prepare('SELECT step, cost_usd, worst_case_usd FROM calls').get();
  assert.equal(row.step, 'write-lost');
  assert.ok(row.cost_usd > 0 && row.cost_usd === row.worst_case_usd);
  ledger.close();
});

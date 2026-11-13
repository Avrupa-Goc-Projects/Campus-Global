// Engine v2: pinned model ids, the dated price table and the models check.
import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_MODELS, THINKING, checkModels, validateModelId } from '../engine/models.mjs';
import { PRICES, PRICES_SOURCE, costOf, priceOf, worstCaseUsd } from '../engine/prices.mjs';

test('the v2 models: Flash writes at thinking high and corrects at low, Flash-Lite does the rest', () => {
  assert.deepEqual(DEFAULT_MODELS, { writer: 'gemini-3.8-flash', outline: 'gemini-3.5-flash-lite', research: 'gemini-3.5-flash-lite', verifier: 'gemini-3.5-flash-lite' });
  assert.equal(THINKING.write.thinkingLevel, 'high');
  assert.equal(THINKING.correction.thinkingLevel, 'low');
  for (const id of Object.values(DEFAULT_MODELS)) assert.deepEqual(validateModelId(id), [], id);
});

test('aliases and unpriced ids are refused', () => {
  assert.match(validateModelId('gemini-flash-latest')[0], /alias/);
  assert.match(validateModelId('gemini-pro-latest')[0], /alias/);
  assert.match(validateModelId('gemini-3.9-flash')[0], /no price/);
  assert.match(validateModelId('')[0], /non-empty/);
});

test('the price table is dated and has the 2027 Flash price and both Flash-Lite models', () => {
  assert.equal(PRICES_SOURCE.url, 'https://ai.google.dev/gemini-api/docs/pricing');
  assert.match(PRICES_SOURCE.readOn, /^\d{4}-\d{2}-\d{2}$/);
  assert.deepEqual(priceOf('gemini-3.8-flash', '2026-12-31').price, { until: '2026-12-31', in: 0.75, out: 3.75 });
  assert.deepEqual(priceOf('gemini-3.8-flash', '2027-01-01').price, { in: 1.5, out: 7.5 });
  assert.deepEqual(priceOf('gemini-3.5-flash-lite', '2027-06-01').price, { in: 0.3, out: 2.5 });
  assert.ok(PRICES['gemini-3.1-flash-lite']);
  assert.equal(priceOf('unknown-model', '2026-11-12').known, false);
  // thinking tokens are billed as output
  const { usd } = costOf({ modelVersion: 'gemini-3.8-flash', usage: { promptTokens: 1_000_000, outputTokens: 0, thoughtsTokens: 1_000_000, toolUseTokens: 0 }, date: '2026-11-12' });
  assert.equal(usd, 4.5);
});

test('the worst case of a call covers the prompt, the output limit, the thinking allowance and grounding', () => {
  const plain = worstCaseUsd({ model: 'gemini-3.8-flash', promptChars: 30_000, maxOutputTokens: 32_000, thinkingLevel: 'medium', date: '2026-11-12' });
  // 10,000 prompt tokens at 0.75 + (32,000 + 32,000) output tokens at 3.75 per million
  assert.equal(Number(plain.toFixed(6)), 0.2475);
  const grounded = worstCaseUsd({ model: 'gemini-3.5-flash-lite', promptChars: 3_000, maxOutputTokens: 8_000, tools: ['google_search'], date: '2026-11-12' });
  assert.ok(grounded > 0.14, 'ten search queries at USD 0.014 are part of the worst case');
});

test('checkModels lists the models (paged) and names a pinned id that is gone; the key is only in the header', async () => {
  const seen = [];
  const fetch = async (url, init) => {
    seen.push({ url: String(url), key: init.headers['x-goog-api-key'] });
    if (!String(url).includes('pageToken')) return { ok: true, json: async () => ({ models: [{ name: 'models/gemini-3.8-flash', supportedGenerationMethods: ['generateContent'] }], nextPageToken: 'p2' }) };
    return { ok: true, json: async () => ({ models: [{ name: 'models/text-embedding-9', supportedGenerationMethods: ['embedContent'] }, { name: 'models/gemini-3.5-flash' }] }) };
  };
  const r = await checkModels({ apiKey: 'TESTKEY-not-real', fetch, ids: ['gemini-3.8-flash', 'gemini-3.5-flash-lite'] });
  assert.equal(r.ok, false);
  assert.deepEqual(r.missing, ['gemini-3.5-flash-lite']);
  assert.equal(seen.length, 2);
  assert.ok(seen.every((s) => !s.url.includes('TESTKEY') && s.key === 'TESTKEY-not-real'));
  const ok = await checkModels({ apiKey: 'k', fetch, ids: ['gemini-3.8-flash', 'gemini-3.5-flash'] });
  assert.equal(ok.ok, true);
  await assert.rejects(() => checkModels({ apiKey: 'k', fetch: async () => ({ ok: false, status: 403 }), ids: [] }), /HTTP 403/);
  await assert.rejects(() => checkModels({ apiKey: '', fetch, ids: [] }), /GEMINI_API_KEY/);
});

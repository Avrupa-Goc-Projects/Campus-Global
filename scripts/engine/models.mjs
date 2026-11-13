// Pinned models of the content engine (engine v2). Every model is named by its exact id from the live model list,
// never by a `-latest` alias (an alias moves to another model with two weeks' notice). The ids live in the tracked
// settings file (src/data/engine/settings.json, `models`); this module checks them:
//
//   - `validateModelId(id)`: refuses an alias and an id the price table does not know (the budget gate needs a price);
//   - `checkModels({ apiKey, fetch, ids })`: one free `models.list` call; a pinned id that is gone is reported, and the
//     CLI command `models` stops with a clear message. The engine never switches to another model by itself.
//
// Thinking levels per step are fixed here (output-shaping, changed only through a commit and a pilot rerun).
import { PRICES } from './prices.mjs';

const LIST_ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/models';

/** The models of the v2 pipeline: Flash writes, Flash-Lite plans, searches, extracts and votes. */
export const DEFAULT_MODELS = Object.freeze({
  writer: 'gemini-3.8-flash',
  outline: 'gemini-3.5-flash-lite',
  research: 'gemini-3.5-flash-lite',
  verifier: 'gemini-3.5-flash-lite',
});

/**
 * Thinking per call kind. The writer drafts at high (engine v2 round 2: the first draft carries the page, so it gets
 * the most thinking) and corrects at low; Flash-Lite steps run at their default.
 */
export const THINKING = Object.freeze({
  write: { thinkingLevel: 'high' },
  correction: { thinkingLevel: 'low' },
  outline: null,
  research: null,
  verify: null,
});

/** The thinking level a config stands for, for the worst-case estimate (null = the model default). */
export const levelOf = (thinking) => thinking?.thinkingLevel ?? 'minimal';

/** Problems with one model id (empty when it is a pinned id the price table knows). */
export function validateModelId(id) {
  if (typeof id !== 'string' || id.trim() === '') return ['must be a non-empty model id'];
  if (/latest/i.test(id)) return [`"${id}" is an alias; pin the exact id from the model list (npm run engine -- models)`];
  if (!(id in PRICES)) return [`"${id}" has no price in scripts/engine/prices.mjs; add its Standard price (dated) before using it`];
  return [];
}

/**
 * Lists the models the key can use (paged) and compares them with the pinned ids. Returns
 * `{ ok, missing: [id], available: [id], checkedAt }`. Throws on an HTTP or network error (the key is never in a message).
 */
export async function checkModels({ apiKey, fetch: fetchImpl = globalThis.fetch, ids, now = () => new Date() }) {
  if (!apiKey) throw new Error('GEMINI_API_KEY is not set: export it in the environment before running the models check');
  const available = [];
  let pageToken = '';
  for (let page = 0; page < 20; page++) {
    const url = `${LIST_ENDPOINT}?pageSize=1000${pageToken ? `&pageToken=${encodeURIComponent(pageToken)}` : ''}`;
    let res;
    try {
      res = await fetchImpl(url, { headers: { 'x-goog-api-key': apiKey }, signal: AbortSignal.timeout(30_000) });
    } catch (e) {
      throw new Error(`models list: network error: ${String(e.message).split(apiKey).join('[redacted]')}`);
    }
    if (!res.ok) throw new Error(`models list: HTTP ${res.status}`);
    const data = await res.json();
    for (const m of data.models ?? []) {
      if ((m.supportedGenerationMethods ?? ['generateContent']).includes('generateContent')) available.push(String(m.name ?? '').replace(/^models\//, ''));
    }
    pageToken = data.nextPageToken ?? '';
    if (!pageToken) break;
  }
  const have = new Set(available);
  const missing = [...new Set(ids)].filter((id) => !have.has(id));
  return { ok: missing.length === 0, missing, available: available.sort(), checkedAt: now().toISOString() };
}

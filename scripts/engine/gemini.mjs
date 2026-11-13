// Gemini REST client of the content engine (seo-engine plan 3, decisions 1, 5 and 9).
//
//   const client = createClient({ apiKey: process.env.GEMINI_API_KEY, fetch, runId, maxUsd, logPath });
//   await client.generate({ step, alias, system, prompt, schema?, tools?: ['google_search' | 'url_context'], maxOutputTokens });
//   await client.generateJson({ ..., validate })   // one retry with the validation error appended, then a clear failure
//
// The key is sent only in the `x-goog-api-key` header to generativelanguage.googleapis.com. It is never put in a URL, a
// request body, a log line or an error message. The HTTP client and the clock are injected, so tests never touch the network.
// Every call is logged as one JSON line: step, alias, the model version the API returned (an alias can be served by a
// different model), token counts, duration and the computed cost. A run stops when its logged cost reaches maxUsd.
import { appendFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { levelOf } from './models.mjs';
import { costOf, worstCaseUsd } from './prices.mjs';
import { EM_DASH, hasEmDash, sleep as realSleep } from './util.mjs';

const ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/models';

// Prices live in one dated module (engine v2); re-exported here for the callers of version 1.
export { PRICES, PRICES_SOURCE, SEARCH_USD_PER_QUERY, costOf } from './prices.mjs';

export class ModelError extends Error {
  constructor(status, message) {
    super(message);
    this.name = 'ModelError';
    this.status = status;
  }
}
export class BudgetError extends Error {
  constructor(spent, maxUsd, worstCase = 0) {
    super(`maxUsdPerRun reached: the logged cost of this run is USD ${spent.toFixed(4)}${worstCase ? `, the next call may cost up to USD ${worstCase.toFixed(4)}` : ''} and the limit is USD ${maxUsd}; the run stops here`);
    this.name = 'BudgetError';
  }
}
export class ModelOutputError extends Error {
  constructor(step, errors, lastText, attempts = 2) {
    super(`${step}: model output unusable after ${attempts === 2 ? 'one retry' : `${attempts - 1} retries`}: ${errors.join('; ')}`);
    this.name = 'ModelOutputError';
    this.step = step;
    this.errors = errors;
    this.lastText = lastText;
  }
}

const RETRY_STATUSES = new Set([429, 500, 502, 503, 504]);
/** A first draft at thinking "high" took 228 s in the round-2 pilot; the old 240 s limit cut the next one off. */
export const REQUEST_TIMEOUT_MS = 600_000;
const RETRY_PAUSES_MS = [2000, 5000, 10000];
const MAX_OUTPUT_CAP = 65_000;

/** Sum of `costUsd` in the log lines of one run (a re-run of a later step adds to the same run id). */
function loggedSpend(logPath, runId) {
  if (!logPath || !existsSync(logPath)) return 0;
  let total = 0;
  for (const line of readFileSync(logPath, 'utf8').split('\n')) {
    if (!line.trim()) continue;
    try {
      const e = JSON.parse(line);
      if (e.runId === runId && typeof e.costUsd === 'number') total += e.costUsd;
    } catch {
      /* a half-written log line is ignored */
    }
  }
  return total;
}

const parseJson = (text) => {
  const trimmed = String(text ?? '').trim();
  const unfenced = trimmed.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
  try {
    return { json: JSON.parse(unfenced) };
  } catch (e) {
    return { error: e.message };
  }
};

// `ledger` (engine v2, scripts/engine/ledger.mjs): every call is refused when month-to-date spend plus its worst case
// would pass the engine limit (the reserve needs `releaseReserve`), and recorded after it ran. The per-run cap `maxUsd`
// is checked the same way against the run's own spend.
export function createClient({ apiKey, fetch: fetchImpl = globalThis.fetch, sleep = realSleep, now = () => new Date(), runId = 'adhoc', maxUsd, logPath, appendLog, ledger = null, releaseReserve = false } = {}) {
  if (!apiKey) throw new Error('GEMINI_API_KEY is not set: export it in the environment (the repo-root .env is git-ignored) before running a step that calls Gemini');
  let spent = ledger ? ledger.runSpend(runId) : loggedSpend(logPath, runId);
  const writeLog =
    appendLog ??
    ((entry) => {
      if (!logPath) return;
      mkdirSync(dirname(logPath), { recursive: true });
      appendFileSync(logPath, `${JSON.stringify(entry)}\n`);
    });
  const scrub = (s) => String(s).split(apiKey).join('[redacted]');

  // `onLost(error)`: a request that was sent but got no answer (a timeout or a dropped connection) may still be billed;
  // the caller records its worst case in the ledger. A timeout is not retried: a retry would bill the same work twice.
  async function post(alias, body, onLost = () => {}) {
    let lastError;
    for (let i = 0; i <= RETRY_PAUSES_MS.length; i++) {
      let res;
      try {
        res = await fetchImpl(`${ENDPOINT}/${alias}:generateContent`, {
          method: 'POST',
          headers: { 'content-type': 'application/json', 'x-goog-api-key': apiKey },
          body: JSON.stringify(body),
          signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
        });
      } catch (e) {
        lastError = new ModelError(0, scrub(`network error: ${e.message}`));
        onLost(lastError);
        if (e?.name === 'TimeoutError') throw lastError;
        if (i < RETRY_PAUSES_MS.length) {
          await sleep(RETRY_PAUSES_MS[i]);
          continue;
        }
        throw lastError;
      }
      if (res.ok) return res.json();
      let message = `HTTP ${res.status}`;
      try {
        const payload = await res.json();
        message = `HTTP ${res.status}: ${payload?.error?.message ?? JSON.stringify(payload).slice(0, 300)}`;
      } catch {
        /* keep the status line */
      }
      lastError = new ModelError(res.status, scrub(message));
      if (RETRY_STATUSES.has(res.status) && i < RETRY_PAUSES_MS.length) {
        await sleep(RETRY_PAUSES_MS[i]);
        continue;
      }
      throw lastError;
    }
    throw lastError;
  }

  async function generate({ step, alias, system, prompt, schema, tools = [], maxOutputTokens = 16_000, temperature, thinking, attempt = 1 }) {
    if (schema && tools.length) throw new Error('search grounding and JSON mode are not combined in one request (inventory B.2 item 4); use two calls');
    const date = now().toISOString().slice(0, 10);
    const worstCase = worstCaseUsd({ model: alias, promptChars: String(system ?? '').length + String(prompt ?? '').length, maxOutputTokens, thinkingLevel: levelOf(thinking), tools, date });
    if (maxUsd !== undefined && (spent >= maxUsd || spent + worstCase > maxUsd)) throw new BudgetError(spent, maxUsd, worstCase);
    if (ledger) ledger.assertBudget(worstCase, { releaseReserve });
    const generationConfig = { maxOutputTokens };
    if (temperature !== undefined) generationConfig.temperature = temperature;
    if (thinking) generationConfig.thinkingConfig = thinking;
    if (schema) {
      generationConfig.responseMimeType = 'application/json';
      generationConfig.responseJsonSchema = schema;
    }
    const body = { contents: [{ role: 'user', parts: [{ text: prompt }] }], generationConfig };
    if (system) body.systemInstruction = { parts: [{ text: system }] };
    if (tools.length) body.tools = tools.map((t) => ({ [t]: {} }));

    const started = Date.now();
    const data = await post(alias, body, () => {
      // Counted at its worst case, the safe side: the API may have billed the lost answer.
      spent += worstCase;
      if (ledger) ledger.recordCall({ runId, step: `${step}-lost`, model: alias, modelVersion: null, tokens: {}, costUsd: worstCase, worstCaseUsd: worstCase, durationMs: Date.now() - started });
      writeLog({ ts: now().toISOString(), runId, step, alias, event: 'lost', costUsd: Number(worstCase.toFixed(6)) });
    });
    const durationMs = Date.now() - started;

    const cand = data?.candidates?.[0];
    if (!cand) throw new ModelError(200, `${step}: the API returned no candidate${data?.promptFeedback?.blockReason ? ` (blocked: ${data.promptFeedback.blockReason})` : ''}`);
    const text = (cand.content?.parts ?? []).filter((p) => typeof p.text === 'string' && !p.thought).map((p) => p.text).join('');
    const u = data.usageMetadata ?? {};
    const usage = {
      promptTokens: u.promptTokenCount ?? 0,
      outputTokens: u.candidatesTokenCount ?? 0,
      thoughtsTokens: u.thoughtsTokenCount ?? 0,
      toolUseTokens: u.toolUsePromptTokenCount ?? 0,
      totalTokens: u.totalTokenCount ?? 0,
    };
    const gm = cand.groundingMetadata ?? {};
    const grounding = {
      queries: gm.webSearchQueries ?? [],
      chunks: (gm.groundingChunks ?? []).map((c) => ({ uri: c.web?.uri, title: c.web?.title })).filter((c) => c.uri),
      supports: gm.groundingSupports ?? [],
    };
    const urlContext = (cand.urlContextMetadata?.urlMetadata ?? []).map((m) => ({ retrievedUrl: m.retrievedUrl, status: m.urlRetrievalStatus }));
    const modelVersion = data.modelVersion ?? alias;
    // Priced at the requested id when the returned version is a dated variant of it, never below the table.
    const { usd, priceKnown } = costOf({ modelVersion: costOf({ modelVersion, usage, date }).priceKnown ? modelVersion : alias, usage, searchQueries: grounding.queries.length, date });
    spent += usd;
    const tokens = { prompt: usage.promptTokens, output: usage.outputTokens, thoughts: usage.thoughtsTokens, toolUse: usage.toolUseTokens, total: usage.totalTokens };
    if (ledger) ledger.recordCall({ runId, step, model: alias, modelVersion, tokens, searchQueries: grounding.queries.length, costUsd: usd, worstCaseUsd: worstCase, durationMs });
    writeLog({
      ts: now().toISOString(),
      runId,
      step,
      alias,
      modelVersion,
      attempt,
      finishReason: cand.finishReason ?? null,
      tokens,
      searchQueries: grounding.queries.length,
      durationMs,
      costUsd: Number(usd.toFixed(6)),
      worstCaseUsd: Number(worstCase.toFixed(6)),
      priceKnown,
    });
    const result = { text, modelVersion, finishReason: cand.finishReason ?? null, truncated: cand.finishReason === 'MAX_TOKENS', usage, costUsd: usd, durationMs, grounding, urlContext };
    if (schema) {
      const parsed = parseJson(text);
      if ('json' in parsed) result.json = parsed.json;
      else result.jsonError = parsed.error;
    }
    return result;
  }

  // `attempts` (default 2: one retry). `showPrevious`: the retry prompt carries the rejected answer, so the model fixes
  // exactly the named problems instead of writing a new answer with new problems (engine-quality pass, write step).
  // `seed` ({ text, errors }): an answer rejected in an earlier invocation; the first attempt corrects it instead of
  // starting over (the write step resumes from draft-rejected.json).
  // `correctionThinking`: the thinking config of a correction (a retry that sees its previous answer, or a seeded first
  // attempt); a correction needs less thinking than the first draft, and thinking tokens are most of the cost.
  async function generateJson({ validate = () => [], maxOutputTokens = 16_000, attempts = 2, showPrevious = false, seed = null, correctionThinking, ...opts }) {
    let prompt = seed?.text ? `${opts.prompt}\n\nYour previous answer was:\n${seed.text}\n\nYour previous answer was rejected: ${seed.errors.join('; ')}. Answer again in the same JSON shape and fix exactly these problems, keeping everything else of the previous answer.` : opts.prompt;
    let limit = maxOutputTokens;
    let errors = [];
    let last;
    for (let attempt = 1; attempt <= attempts; attempt++) {
      const correcting = correctionThinking && (attempt > 1 ? showPrevious : Boolean(seed?.text));
      last = await generate({ ...opts, ...(correcting ? { thinking: correctionThinking } : {}), prompt, maxOutputTokens: limit, attempt });
      errors = [];
      if (last.truncated) {
        errors.push(`the answer was cut off at the output limit of ${limit} tokens`);
        limit = Math.min(limit * 2, MAX_OUTPUT_CAP);
      } else if (last.json === undefined) {
        errors.push(`the answer is not valid JSON (${last.jsonError})`);
      } else {
        errors.push(...validate(last.json, last));
        if (hasEmDash(last.json)) errors.push(`the answer contains an em-dash (U+${EM_DASH.charCodeAt(0).toString(16).toUpperCase()}); use a comma, a colon, parentheses or a short hyphen instead`);
      }
      if (errors.length === 0) return last;
      // The reasons an answer was refused go to the call log (no cost field, so the budget sum ignores the line).
      writeLog({ ts: now().toISOString(), runId, step: opts.step, event: 'rejected', attempt, errors: errors.map((e) => String(e).slice(0, 600)) });
      const previous = showPrevious && last.json !== undefined ? `\n\nYour previous answer was:\n${last.text}` : '';
      prompt = `${opts.prompt}${previous}\n\nYour previous answer was rejected: ${errors.join('; ')}. Answer again in the same JSON shape and fix exactly these problems${previous ? ', keeping everything else of the previous answer' : ''}.`;
    }
    throw new ModelOutputError(opts.step, errors, last?.text, attempts);
  }

  return { generate, generateJson, spent: () => spent };
}

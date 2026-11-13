// Price table of the content engine (engine v2): the one place where Gemini prices live, with the date and the page
// they were read from. The ledger prices every call at these Standard-tier prices (the engine runs Standard only).
//
// Prices change on fixed dates (3.8 Flash doubles on 2027-01-01, Gemini 4 on 2026-12-01): a tier carries an `until`
// date and the next tier applies after it. Re-read PRICES_SOURCE before trusting an old table, change the table in a
// commit, and rerun the three pilot topics before a model change goes live.

/** Where the prices below were read, and when. */
export const PRICES_SOURCE = { url: 'https://ai.google.dev/gemini-api/docs/pricing', readOn: '2026-11-12', tier: 'standard (paid)' };

/**
 * USD per million tokens, Standard tier, keyed by model id. A tier applies when its `until` date has not passed and the
 * prompt is not longer than `maxPromptTokens`; the first matching tier wins. Thinking tokens are billed as output.
 */
export const PRICES = {
  'gemini-3.8-flash': { tiers: [{ until: '2026-12-31', in: 0.75, out: 3.75 }, { in: 1.5, out: 7.5 }] },
  'gemini-3.5-flash-lite': { tiers: [{ in: 0.3, out: 2.5 }] },
  'gemini-3.1-flash-lite': { tiers: [{ in: 0.25, out: 1.5 }] },
  'gemini-3.1-pro-preview': { tiers: [{ maxPromptTokens: 200_000, in: 2, out: 12 }, { in: 4, out: 18 }] },
  'gemini-4-carbon': { tiers: [{ until: '2026-11-30', in: 2, out: 10 }, { in: 4, out: 20 }] },
  'gemini-4-argon': { tiers: [{ until: '2026-11-30', in: 2, out: 10 }, { in: 4, out: 20 }] },
};

/** Used for a model that is not in the table: never lower than the dearest known price. */
export const FALLBACK_PRICE = { in: 4, out: 20 };

/** Grounding with Google Search: USD 14 per 1,000 queries after the free allowance (charged in full here, the safe side). */
export const SEARCH_USD_PER_QUERY = 0.014;

/** The worst case assumes at most this many search queries in one grounded call, and this much grounding input. */
export const WORST_SEARCH_QUERIES = 10;
export const WORST_TOOL_TOKENS = 30_000;

/**
 * Thinking tokens a call may spend on top of its visible output, by thinking level, for the worst-case estimate (the
 * API may count thinking outside maxOutputTokens). Flash-Lite without a level thinks "minimal".
 */
export const WORST_THINKING_TOKENS = { minimal: 2_000, low: 12_000, medium: 32_000, high: 48_000 };

/** The price tier of a model on a date (YYYY-MM-DD) for a prompt of `promptTokens`: `{ price, known }`. */
export function priceOf(model, date, promptTokens = 0) {
  const key = Object.keys(PRICES).find((k) => model === k || String(model ?? '').startsWith(`${k}-`));
  if (!key) return { price: FALLBACK_PRICE, known: false };
  const price = PRICES[key].tiers.find((t) => (!t.until || date <= t.until) && (!t.maxPromptTokens || promptTokens <= t.maxPromptTokens)) ?? FALLBACK_PRICE;
  return { price, known: true };
}

/** Cost of one call: `{ usd, priceKnown }`. `usage`: { promptTokens, outputTokens, thoughtsTokens, toolUseTokens }. */
export function costOf({ modelVersion, usage, searchQueries = 0, date }) {
  const { price, known } = priceOf(modelVersion, date, usage.promptTokens);
  const input = usage.promptTokens + usage.toolUseTokens;
  const output = usage.outputTokens + usage.thoughtsTokens;
  const usd = (input * price.in + output * price.out) / 1_000_000 + searchQueries * SEARCH_USD_PER_QUERY;
  return { usd, priceKnown: known };
}

/** Prompt tokens of a text, estimated on the safe side (Turkish and German run at about 3.5 to 4 characters a token). */
export const estimateTokens = (chars) => Math.ceil(Number(chars || 0) / 3);

/**
 * The most a call can cost before it is made: the whole prompt, the output limit, the thinking allowance of its level,
 * and for a grounded call the search queries and their input. Priced at the model's Standard price of `date`.
 */
export function worstCaseUsd({ model, promptChars, maxOutputTokens, thinkingLevel, tools = [], date }) {
  const promptTokens = estimateTokens(promptChars);
  const { price } = priceOf(model, date, promptTokens);
  const grounded = tools.includes('google_search');
  const input = promptTokens + (tools.length ? WORST_TOOL_TOKENS : 0);
  const output = maxOutputTokens + (WORST_THINKING_TOKENS[thinkingLevel ?? 'minimal'] ?? WORST_THINKING_TOKENS.high);
  return (input * price.in + output * price.out) / 1_000_000 + (grounded ? WORST_SEARCH_QUERIES * SEARCH_USD_PER_QUERY : 0);
}

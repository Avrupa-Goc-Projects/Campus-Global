// verify: the deterministic layer and two independent votes (seo-engine plan 3, decision 6; engine v2).
//   1. deterministic: checkDraft (quotes found in their saved sources, every factual sentence covered by a claim, no figure
//      outside a token, limits, keyword gate, links, promises, company);
//   2. two votes: the verifier model (never the writer's model) is asked twice, in two separate calls with the claims in
//      opposite order, about every claim with its source excerpt: SUPPORTED, CONTRADICTED or NOT_FOUND plus the span.
//      A SUPPORTED vote counts only when its span is found mechanically in the saved source (the span check).
//      Both votes supported: the claim passes. Both not supported: the sentence goes back to the writer (a section-level
//      correction, thinking low), at most MAX_ROUNDS rounds, and only new or changed claims are voted on again.
//      The votes disagree: the claim is flagged for the person who approves the page (no third model, no loop).
// Nothing the model returns is patched by the engine.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { checkDraft } from './checks.mjs';
import { MAX_ROUNDS, correctRound } from './corrections.mjs';
import { THINKING } from './models.mjs';
import { writeStep } from './runs.mjs';
import { assertEnabled } from './settings.mjs';
import { StepStop, attestQuote, normalizeText, plainSentence, writeJson } from './util.mjs';
import { assembleDraft, correctUntilClean, writerContextFor } from './write.mjs';

const BATCH = 20;
const EXCERPT_RADIUS = 700;
const MIN_SPAN_CHARS = 6;
const VERDICTS = ['SUPPORTED', 'CONTRADICTED', 'NOT_FOUND'];

/** The writer-answer shape of a draft (what the write step's model returns), for a later correction. */
export function answerOf(draft) {
  const fm = draft.frontmatter ?? {};
  return { title: fm.title, description: fm.description, h1: fm.h1, lead: fm.lead, cardTitle: fm.cardTitle, cardText: fm.cardText, pill: fm.pill, related: fm.related ?? [], body: draft.body, factKeys: (draft.facts?.items ?? []).map((i) => i.key), claims: draft.claims };
}

/** A sentence with its fact tokens printed (the verifier must see the figure the visitor will see). */
export function resolveTokens(sentence, facts) {
  if (!facts) return sentence;
  return sentence.replace(/\{\{fact:([a-z0-9-]+)\.([a-z0-9-]+)\}\}/g, (m, topic, key) => {
    if (topic !== facts.topic) return m;
    const it = facts.items.find((i) => i.key === key);
    if (!it) return m;
    return it.sourceName?.startsWith('Hesaplama: ') ? `${it.value} (${it.sourceName.toLocaleLowerCase('tr')})` : it.value;
  });
}

/** The part of a source text around a quote (normalised text), or '' when the quote is not in it. */
export function excerptAround(text, quote, radius = EXCERPT_RADIUS) {
  const r = attestQuote(text, quote);
  if (!r.found) return '';
  return r.normalized.slice(Math.max(0, r.start - radius), Math.min(r.normalized.length, r.end + radius));
}

/** The span check: a verifier's span counts only when it stands, normalised, in one of the saved source texts. */
export function spanFound(texts, span) {
  // Case is folded (round 2: a vote wrote "1.500 euro" for the source's "1.500 Euro"); every word must still match.
  const s = normalizeText(span).toLocaleLowerCase('de');
  if (s.length < MIN_SPAN_CHARS) return false;
  return texts.some((t) => normalizeText(t).toLocaleLowerCase('de').includes(s));
}

const VERIFIER_SYSTEM = `You are a strict fact checker for a Turkish study-abroad advice site. For each numbered claim you get the Turkish sentence as readers will see it (figures already printed) and one or more excerpts of the official sources it relies on. A figure marked "(hesaplama: ...)" was computed by the site from the figures in that formula: check the formula's inputs against the excerpts, not the result. Decide using ONLY the excerpts, never your own knowledge:
- SUPPORTED: every assertion of the sentence (figure, date, duration, unit, age, scope, condition, qualifier such as "each month", "at least", "only", "all") is stated by the excerpts.
- CONTRADICTED: an excerpt states something different (another figure, date, unit, period, scope).
- NOT_FOUND: the excerpts do not state it, state less than the sentence says, or the sentence generalises, adds an exception, an absolute ("always", "never", "everyone"), a ranking or a superlative the excerpts do not contain.
For SUPPORTED copy the supporting span of the excerpt into "excerpt", character for character (no "..."). Give a one-sentence "reason" in English. Never write the em-dash character.`;

const VERDICT_SCHEMA = {
  type: 'object',
  properties: {
    verdicts: {
      type: 'array',
      items: {
        type: 'object',
        properties: { id: { type: 'integer' }, verdict: { type: 'string', enum: VERDICTS }, excerpt: { type: 'string' }, reason: { type: 'string' } },
        required: ['id', 'verdict', 'excerpt', 'reason'],
        additionalProperties: false,
      },
    },
  },
  required: ['verdicts'],
  additionalProperties: false,
};

const sumUsage = (a, u) => ({ promptTokens: a.promptTokens + (u?.promptTokens ?? 0), outputTokens: a.outputTokens + (u?.outputTokens ?? 0), thoughtsTokens: a.thoughtsTokens + (u?.thoughtsTokens ?? 0), toolUseTokens: a.toolUseTokens + (u?.toolUseTokens ?? 0) });
const claimKey = (c) => `${plainSentence(c.sentence)}\u0000${c.sourceIndex}\u0000${normalizeText(c.quote)}`;

/**
 * The evidence of one claim: its own excerpt, plus the excerpts of the inputs of every derived figure in the sentence.
 * Returns `{ blocks: [text], texts: [source text] }`.
 */
function evidenceOf(claim, { draft, sourceTexts, research }) {
  const blocks = [];
  const texts = [];
  const own = sourceTexts[claim.sourceIndex] ?? '';
  blocks.push(`SOURCE ${claim.sourceIndex} EXCERPT: ${excerptAround(own, claim.quote) || '(the quote was not found in the source)'}`);
  texts.push(own);
  const facts = draft.facts;
  for (const m of String(claim.sentence).matchAll(/\{\{fact:([a-z0-9-]+)\.([a-z0-9-]+)\}\}/g)) {
    const f = research?.facts?.find((x) => x.key === m[2]);
    if (!facts || m[1] !== facts.topic || !f?.derived) continue;
    for (const key of f.derived.inputs) {
      const input = research.facts.find((x) => x.key === key);
      const text = sourceTexts[input?.sourceIndex] ?? '';
      if (!input || !text) continue;
      blocks.push(`SOURCE ${input.sourceIndex} EXCERPT (input "${input.value}" of the computed figure): ${excerptAround(text, input.quote, 300)}`);
      texts.push(text);
    }
  }
  return { blocks, texts };
}

/** One vote over the given claims (in batches). Returns `{ verdicts: Map<id, verdict>, versions }`. */
async function vote({ claims, order, draft, sourceTexts, research, client, alias, account, n }) {
  const list = order === 'reverse' ? [...claims].reverse() : claims;
  const verdicts = new Map();
  const versions = [];
  for (let at = 0; at < list.length; at += BATCH) {
    const batch = list.slice(at, at + BATCH);
    const blocks = batch.map((c) => `[${c.id}] CLAIM: ${resolveTokens(c.sentence, draft.facts)}\n${evidenceOf(c, { draft, sourceTexts, research }).blocks.join('\n')}`);
    const ids = batch.map((c) => c.id);
    const r = await client.generateJson({
      step: `verify-vote-${n}`,
      alias,
      system: VERIFIER_SYSTEM,
      prompt: `Check these ${batch.length} claim(s).\n\n${blocks.join('\n\n')}\n\nReturn one verdict per claim id (${ids.join(', ')}).`,
      schema: VERDICT_SCHEMA,
      maxOutputTokens: 12_000,
      ...(THINKING.verify ? { thinking: THINKING.verify } : {}),
      validate: (json) => {
        const errors = [];
        const got = (json.verdicts ?? []).map((v) => v.id);
        for (const id of ids) if (got.filter((g) => g === id).length !== 1) errors.push(`exactly one verdict is required for claim ${id}`);
        for (const v of json.verdicts ?? []) if (!ids.includes(v.id)) errors.push(`unknown claim id ${v.id}`);
        return errors;
      },
    });
    account(r);
    versions.push(r.modelVersion);
    for (const v of r.json.verdicts) verdicts.set(v.id, v);
  }
  return { verdicts, versions };
}

/**
 * Runs both layers. Writes verify.json (and draft.json after a correction). Returns `{ ok: true, draft, flagged, ... }`;
 * throws StepStop when a layer fails for good. `research`, `outline`, `pages` and `root` let the verify step build the
 * writer's correction context; without them a claim both votes reject stops the step.
 */
export async function runVerify({ brief, draft, research = null, outline = null, pages = [], root = process.cwd(), settings, paths, client, routes, today, linkInfo = new Map(), competitorText = '' }) {
  assertEnabled(settings);
  const started = Date.now();
  const sourceTexts = {};
  const indices = new Set([...(draft.claims ?? []).map((c) => c.sourceIndex), ...(research?.sources ?? []).map((s) => s.index)]);
  for (const i of indices) {
    try {
      sourceTexts[i] = readFileSync(paths.source(i), 'utf8');
    } catch {
      /* an unknown source index is reported by the deterministic layer */
    }
  }
  let costUsd = 0;
  let usage = { promptTokens: 0, outputTokens: 0, thoughtsTokens: 0, toolUseTokens: 0 };
  const account = (r) => {
    costUsd += r.costUsd ?? 0;
    usage = sumUsage(usage, r.usage);
  };
  const rounds = [];
  const versions = new Set();
  const cache = new Map(); // claimKey -> { votes: [verdict, verdict] }
  let current = draft;
  let corrections = 0;
  let flagged = [];

  const finish = (ok, extra = {}) => {
    const last = rounds.at(-1)?.claims ?? [];
    const result = {
      ok,
      runId: brief.runId,
      claims: current.claims.length,
      supported: last.filter((c) => c.outcome === 'supported').length,
      flaggedCount: flagged.length,
      flagged,
      rewriteRounds: corrections,
      rounds,
      models: { verifier: settings.models.verifier, verifierVersions: [...versions], writerVersion: draft.models?.writerVersion },
      usage,
      costUsd,
      durationMs: Date.now() - started,
      ...extra,
    };
    writeStep(paths, 'verify', result);
    return result;
  };
  const stop = (message, extra = {}) => {
    finish(false, { stopped: message, ...extra });
    throw new StepStop('verify', message, { verify: paths.verify });
  };

  const writer = research ? writerContextFor({ brief, research, outline, root, pages, routes, today, paths, competitorText, alias: settings.models.writer }) : null;

  for (let round = 0; round <= MAX_ROUNDS; round++) {
    const det = checkDraft({ draft: current, brief, sourceTexts, routes, today, linkInfo, competitorText });
    const entry = { round, deterministic: { errors: det.errors, warnings: det.warnings, words: det.words } };
    rounds.push(entry);
    if (det.errors.length) stop(`deterministic checks failed: ${det.errors.map((e) => `${e.code}: ${e.message}`).join('; ')}`);

    const claims = current.claims.map((c, i) => ({ id: i + 1, ...c }));
    const open = claims.filter((c) => !cache.has(claimKey(c)));
    if (open.length) {
      const args = { claims: open, draft: current, sourceTexts, research, client, alias: settings.models.verifier, account };
      const a = await vote({ ...args, order: 'forward', n: 1 });
      const b = await vote({ ...args, order: 'reverse', n: 2 });
      [...a.versions, ...b.versions].forEach((v) => versions.add(v));
      if ([...a.versions, ...b.versions].some((v) => v === draft.models?.writerVersion)) stop(`the verifier answered as the same model as the writer (${draft.models.writerVersion}); the check must run on a different model`);
      for (const c of open) {
        const { texts } = evidenceOf(c, { draft: current, sourceTexts, research });
        const votes = [a.verdicts.get(c.id), b.verdicts.get(c.id)].map((v) => ({ ...v, spanFound: v.verdict === 'SUPPORTED' && spanFound(texts, v.excerpt) }));
        cache.set(claimKey(c), { votes });
      }
    }
    entry.claims = claims.map((c) => {
      const { votes } = cache.get(claimKey(c));
      const ok = votes.map((v) => v.verdict === 'SUPPORTED' && v.spanFound);
      const outcome = ok[0] && ok[1] ? 'supported' : !ok[0] && !ok[1] ? 'unsupported' : 'flagged';
      return { id: c.id, sentence: c.sentence, sourceIndex: c.sourceIndex, quote: c.quote, outcome, votes };
    });
    const unsupported = entry.claims.filter((c) => c.outcome === 'unsupported');
    flagged = entry.claims
      .filter((c) => c.outcome === 'flagged')
      .map((c) => ({ ...c, sourceUrl: research?.sources?.find((s) => s.index === c.sourceIndex)?.url ?? null, excerpt: excerptAround(sourceTexts[c.sourceIndex] ?? '', c.quote, 400) }));
    if (unsupported.length === 0) {
      const result = finish(true);
      return { ...result, draft: current };
    }
    const reasons = (c) => c.votes.map((v) => `${v.verdict}${v.verdict === 'SUPPORTED' && !v.spanFound ? ' (its span is not in the source)' : ''}: ${v.reason}`).join(' / ');
    const errors = unsupported.map((c) => ({ code: 'unsupported', sentence: c.sentence, message: `both independent checks found this claim not supported by source ${c.sourceIndex} (${reasons(c)}); say only what the passage says, or delete the sentence: "${c.sentence}"` }));
    if (round === MAX_ROUNDS || !writer) {
      writeJson(join(paths.dir, 'draft-rejected.json'), { errors: errors.map((e) => `${e.code}: ${e.message}`), lastText: JSON.stringify(answerOf(current)), from: 'verify' });
      stop(`${unsupported.length} claim(s) not supported by either vote${writer ? ` after ${corrections} correction round(s)` : ''}: ${unsupported.map((c) => `[${c.id}] "${c.sentence}" (${reasons(c)})`).join('; ')}`);
    }

    // Back to the writer: only the sections that hold these sentences, then the deterministic layer again.
    const ctx = { ...writer.ctx, client, step: 'verify-correction' };
    const fixed = await correctRound({ answer: answerOf(current), errors, ctx });
    account(fixed);
    const clean = await correctUntilClean({ answer: fixed.answer, check: writer.check, ctx, step: 'verify-correction', maxRounds: 1 }).catch((e) => {
      stop(`the correction of unsupported claims left the draft failing the deterministic checks: ${e.message}`);
    });
    costUsd += clean.costUsd;
    usage = sumUsage(usage, clean.usage);
    corrections++;
    entry.correction = { asked: fixed.asked, rounds: clean.rounds };
    const next = assembleDraft({ brief, answer: clean.answer, factsFile: writer.factsFile, outline });
    current = { ...current, ...next, rewrites: [...(current.rewrites ?? []), { round: round + 1, asked: fixed.asked, modelVersion: fixed.modelVersion }] };
    writeStep(paths, 'draft', current);
  }
  throw new StepStop('verify', 'verify loop ended without a result');
}

// research: find, fetch and read the official sources of a topic and store its figures as quoted facts
// (seo-engine plan 3, decision 4; engine v2).
//
//   a) deterministic discovery first (scripts/engine/discover.mjs): official URLs that our committed pages of the same
//      country or URL family already cite, ranked by the topic's terms, fetched with a plain GET and kept when their text
//      carries the topic's terms;
//   b) only when that is short (fewer than 2 sources, 3 for a ymyl topic, no source that carries the terms of the
//      outline's main question, or no source naming the city or university of the page) one grounded Google Search call
//      asks for more official sources; the Google redirect URLs are resolved;
//   c) only hosts of the official-host list are kept (scripts/engine/official-hosts.mjs); the rest is dropped and logged;
//      each kept source is fetched with a plain GET and a generic browser User-Agent, PDFs through `pdftotext`. A page a
//      plain GET cannot read is dropped: text rendered by a model (URL context) is never evidence;
//   d) one extraction call returns the facts the page needs as { key, label, value, amount?, unit?, validFrom?,
//      sourceIndex, quote }, plus formulas for derived facts. Every quote is compared mechanically with the saved source
//      text: a fact whose quote is not found is dropped. Derived facts are computed by the engine (scripts/engine/derived.mjs).
// Fewer than two usable official sources stops the run. Everything is saved in the run folder (research.json, sources/<n>.txt).
import { mkdirSync, writeFileSync } from 'node:fs';
import { factsFileSchema, valueNumbers } from '../../src/lib/facts-data.mjs';
import { computeDerived } from './derived.mjs';
import { MIN_TEXT_HITS, answersMain, citedSources, discoverCandidates, hostCountry, hostFitsCountry, mentionsPlace, relatedPagesFor, termHits } from './discover.mjs';
import { THINKING } from './models.mjs';
import { classifyUrl, hostOf } from './official-hosts.mjs';
import { assertEnabled } from './settings.mjs';
import { StepStop, attestQuote, defaultSpawn, today as todayIso } from './util.mjs';
import { writeStep } from './runs.mjs';
import { USER_AGENT, fetchSource, htmlToText } from './fetch-source.mjs';

// The plain fetch helpers live in fetch-source.mjs (shared with the figure watcher); re-exported for old callers.
export { USER_AGENT, fetchSource, htmlToText };

const MAX_SOURCES = 6;
const MAX_SOURCE_PROMPT_CHARS = 30_000;
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

// ---- network helpers -----------------------------------------------------------------------------------------------

/** Follows nothing: reads the Location header of a grounding redirect. Returns `{ url }` or `{ error }`. */
export async function resolveRedirect(uri, { fetch = globalThis.fetch } = {}) {
  let res;
  try {
    res = await fetch(uri, { redirect: 'manual', headers: { 'user-agent': USER_AGENT }, signal: AbortSignal.timeout(20_000) });
  } catch (e) {
    return { error: `redirect lookup failed: ${e.message}` };
  }
  const location = res.headers.get('location');
  if (res.status >= 300 && res.status < 400 && location) {
    if (!/^https?:\/\//i.test(location)) return { error: `redirect target is not an http(s) URL: ${location}` };
    return { url: location };
  }
  return { error: `HTTP ${res.status} without a redirect target` };
}

// ---- facts ---------------------------------------------------------------------------------------------------------

/** Problems of the extraction answer that are worth a retry. */
export function validateFacts(json, sourceCount) {
  const errors = [];
  if (!json || !Array.isArray(json.facts)) return ['"facts" must be an array'];
  const seen = new Set();
  json.facts.forEach((f, i) => {
    const at = `facts[${i}]`;
    if (typeof f.key !== 'string' || !SLUG.test(f.key)) errors.push(`${at}.key must be lower-case letters, digits and hyphens`);
    else if (seen.has(f.key)) errors.push(`${at}.key duplicate "${f.key}"`);
    else seen.add(f.key);
    if (!Number.isInteger(f.sourceIndex) || f.sourceIndex < 1 || f.sourceIndex > sourceCount) errors.push(`${at}.sourceIndex must be a number from 1 to ${sourceCount}`);
    if (typeof f.quote !== 'string' || f.quote.trim().length < 12) errors.push(`${at}.quote must be a verbatim source sentence of at least 12 characters`);
    if (typeof f.value !== 'string' || f.value.trim() === '') errors.push(`${at}.value must be a non-empty string`);
    if (typeof f.label !== 'string' || f.label.trim().length < 2) errors.push(`${at}.label must be at least 2 characters`);
    else if (/\d/.test(f.label)) errors.push(`${at}.label must not contain digits (write the figure in value only): "${f.label}"`);
    if (typeof f.value === 'string' && /https?:\/\/|www\./i.test(f.value)) errors.push(`${at}.value must be a figure, not a web address`);
  });
  return errors;
}

/** The fact as a facts-file item (the shape the site validates), with placeholders where the research source has no name yet. */
export function toFactItem(f, src, checked) {
  const item = { key: f.key, label: f.label, value: f.value, sourceName: src?.name ?? 'source', sourceUrl: src?.url ?? 'https://example.org/', quote: f.quote, checked };
  if (typeof f.amount === 'number') item.amount = f.amount;
  if (f.unit) item.unit = f.unit;
  if (f.validFrom) item.validFrom = f.validFrom;
  return item;
}

/** Number words 1 to 12 in the languages our sources use (Turkish, English, German, French, Italian, Spanish). */
const NUMBER_WORDS = {
  1: ['bir', 'one', 'ein', 'eins', 'eine', 'un', 'une', 'uno', 'una'], 2: ['iki', 'two', 'zwei', 'deux', 'due', 'dos'], 3: ['üç', 'three', 'drei', 'trois', 'tre', 'tres'],
  4: ['dört', 'four', 'vier', 'quatre', 'quattro', 'cuatro'], 5: ['beş', 'five', 'fünf', 'cinq', 'cinque', 'cinco'], 6: ['altı', 'six', 'sechs', 'sei', 'seis'],
  7: ['yedi', 'seven', 'sieben', 'sept', 'sette', 'siete'], 8: ['sekiz', 'eight', 'acht', 'huit', 'otto', 'ocho'], 9: ['dokuz', 'nine', 'neun', 'neuf', 'nove', 'nueve'],
  10: ['on', 'ten', 'zehn', 'dix', 'dieci', 'diez'], 11: ['onbir', 'eleven', 'elf', 'onze', 'undici', 'once'], 12: ['oniki', 'twelve', 'zwölf', 'douze', 'dodici', 'doce'],
};
/** True when the quote spells out `amount` as a word (whole numbers 1 to 12 only). */
export function spellsNumber(quote, amount) {
  const words = NUMBER_WORDS[amount];
  if (!words) return false;
  const text = String(quote ?? '').toLocaleLowerCase('tr');
  return words.some((w) => new RegExp(`(?<![\\p{L}])${w}(?![\\p{L}])`, 'u').test(text));
}

/**
 * Mechanical attestation: `{ kept, dropped }`. A fact is dropped when its source index is unknown, when the facts schema
 * would refuse it (value without its amount, a quote without the amount digits), or when its quote is not found in the
 * saved source text (whitespace and soft hyphens normalised). A fact from a rendered source is kept with `attested: false`.
 */
export function attestFacts(facts, sources, checked = '2026-01-01') {
  const kept = [];
  const dropped = [];
  for (let f of facts) {
    const src = sources.find((s) => s.index === f.sourceIndex);
    if (!src) {
      dropped.push({ key: f.key, reason: `unknown source index ${f.sourceIndex}` });
      continue;
    }
    let schema = factsFileSchema.safeParse({ topic: 'tmp', title: 'tmp', changedAt: checked, items: [toFactItem(f, src, checked)] });
    // A source that spells its number out ("en çok üç yarıyıl", "three semesters") cannot hold the amount's digits: the
    // fact is kept without `amount` (the printed value stays; it cannot feed a derived fact).
    if (!schema.success && typeof f.amount === 'number' && spellsNumber(f.quote, f.amount)) {
      const { amount: _amount, ...rest } = f;
      f = rest;
      schema = factsFileSchema.safeParse({ topic: 'tmp', title: 'tmp', changedAt: checked, items: [toFactItem(f, src, checked)] });
    }
    if (!schema.success) {
      dropped.push({ key: f.key, reason: `facts schema: ${schema.error.issues.map((i) => i.message).join('; ')}` });
      continue;
    }
    if (typeof f.amount === 'number' && !valueNumbers(f.value).some((n) => Math.abs(n - f.amount) < 1e-9)) {
      dropped.push({ key: f.key, reason: `facts schema: value "${f.value}" does not hold the amount ${f.amount}` });
      continue;
    }
    if (!attestQuote(src.text, f.quote).found) {
      dropped.push({ key: f.key, reason: `quote not found in source ${f.sourceIndex}${src.rendered ? ' (rendered text)' : ''}: "${f.quote.slice(0, 80)}"` });
      continue;
    }
    kept.push({ ...f, attested: !src.rendered });
  }
  return { kept, dropped };
}

// ---- prompts -------------------------------------------------------------------------------------------------------

const SEARCH_SYSTEM = 'You help a study-abroad advice site find primary sources. You only name official sources: government and ministry pages, city and state authorities, statistics offices, embassy and consulate pages, EU institutions, exam boards, scholarship bodies, national agencies and, for a page about one university, that university\'s own website. You never rely on blogs, agencies, language-school sites, rankings or news sites.';

function searchPrompt(brief, avoidHosts, outline) {
  const qs = (brief.questions ?? []).slice(0, 6).join('; ');
  const rq = (outline?.researchQuestions ?? []).slice(0, 8);
  return [
    `Today is ${brief.date}. Look for the figures and rules valid today (a question that names an earlier year still asks for the current value).`,
    `Topic of a Turkish web page: "${brief.primary}" (page type: ${brief.type}; related questions readers ask: ${qs || 'none'}). Readers are prospective students and their parents living in Türkiye.`,
    rq.length ? `The page must answer, from official sources: ${rq.map((q, i) => `(${i + 1}) ${q}`).join(' ')}` : '',
    'Find the official source pages that state the current rules, figures, dates and conditions this page needs. Search in the language of the country concerned as well as in English, and prefer the deepest page that states the figure (not a home page).',
    avoidHosts.length ? `These hosts were already seen and must not be used again: ${avoidHosts.join(', ')}.` : '',
    'Answer briefly: for each official page, its title and what it states (figures with units, dates, conditions).',
  ].filter(Boolean).join('\n');
}

const EXTRACT_SYSTEM = `You extract checkable facts from official source texts for a Turkish study-abroad advice site.
Rules:
- Use only what a source text states. Never use your own knowledge, never calculate, never convert currencies, never round.
- Take figures that readers search for: fees, amounts, rates, thresholds, durations, ages, deadlines, dates of validity. Skip general prose.
- "quote" is copied verbatim from the source text (same language, same spelling and number format, one sentence or table row that contains the figure, at least 12 characters). It must be findable by exact search in that source text.
- "value" is how the figure is printed on the Turkish page: Turkish number format and the unit, for example "13,90 euro", "1.250 TL", "3 ay", "1 Ocak 2027". "amount" is the same figure as a plain number when the value is a number (13.9), and its digits must occur in the quote.
- "validFrom" is optional Turkish text close to the source's own wording about when the figure applies ("1 Ocak 2026'dan itibaren"); leave it out when the source says nothing.
- "key" is a short lower-case slug with hyphens ("hourly-2026"); "label" is a short Turkish row name ("Yasal asgari ücret, saatlik brüt") without any digit (the figure belongs in "value" only).
- A value is a figure (amount, rate, duration, date), never a web address or a sentence.
- "sourceIndex" is the number of the source the quote comes from.
- Never write the em-dash character; use a comma, a colon, parentheses or a short hyphen.
- Return at most 25 facts. Return an empty list when the sources hold no such figure.
Derived facts ("derived"): you never calculate, but you may propose a formula the site computes itself, when a reader
needs a figure that follows from two or more extracted facts (for example a monthly earning from an hourly wage and the
weekly hours a student may work: "hourly-2026 * student-weekly-hours * 52 / 12"). A formula uses only keys of facts you
return with an "amount", the operators + - * / and parentheses, and only the constants 52 (weeks a year), 12 (months a
year), 7, 24, 365, 100 and 2; put spaces around every operator. "unitWord" is the unit of the result as printed in an
input value ("euro", "saat"). "label" is a short Turkish row name without digits that ends with "(hesaplama)". Propose at
most 3; an empty list when nothing useful follows.`;

const FACTS_SCHEMA = {
  type: 'object',
  properties: {
    facts: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          key: { type: 'string' },
          label: { type: 'string' },
          value: { type: 'string' },
          amount: { type: 'number' },
          unit: { type: 'string' },
          validFrom: { type: 'string' },
          sourceIndex: { type: 'integer' },
          quote: { type: 'string' },
        },
        required: ['key', 'label', 'value', 'sourceIndex', 'quote'],
        additionalProperties: false,
      },
    },
    derived: {
      type: 'array',
      items: {
        type: 'object',
        properties: { key: { type: 'string' }, label: { type: 'string' }, formula: { type: 'string' }, unitWord: { type: 'string' } },
        required: ['key', 'label', 'formula', 'unitWord'],
        additionalProperties: false,
      },
    },
  },
  required: ['facts', 'derived'],
  additionalProperties: false,
};

function extractPrompt(brief, sources, outline) {
  const blocks = sources.map((s) => `### Source [${s.index}] ${s.url}\n${s.text.slice(0, MAX_SOURCE_PROMPT_CHARS)}${s.text.length > MAX_SOURCE_PROMPT_CHARS ? '\n[text cut here]' : ''}`);
  const rq = outline?.researchQuestions?.length ? `\nThe page outline needs answers to: ${outline.researchQuestions.join('; ')}.` : '';
  return `Page topic: "${brief.primary}" (${brief.type} page). Readers: prospective students and parents in Türkiye. Questions the page must answer: ${(brief.questions ?? []).join('; ') || 'none'}.${rq}

Extract only the facts such a reader needs (for a student: what they may earn, pay, need or must meet), and only facts about ${brief.countryName ? `${brief.countryName} (the page's country)` : 'the page topic itself (in Türkiye, or with no country)'}: skip facts about any other country even when a source mentions them. Skip figures that do not concern them: rates of overseas or special territories, penalties paid by employers, internal reference amounts of payroll or tax rules, figures for other groups.

Extract the facts from these official sources.\n\n${blocks.join('\n\n')}`;
}

// ---- the step ------------------------------------------------------------------------------------------------------

const normalizeUrl = (u) => {
  try {
    const x = new URL(u);
    x.hash = '';
    return x.toString();
  } catch {
    return u;
  }
};
const sumUsage = (a, b) => ({ promptTokens: a.promptTokens + (b?.promptTokens ?? 0), outputTokens: a.outputTokens + (b?.outputTokens ?? 0), thoughtsTokens: a.thoughtsTokens + (b?.thoughtsTokens ?? 0), toolUseTokens: a.toolUseTokens + (b?.toolUseTokens ?? 0) });

/**
 * Runs the step and writes research.json and sources/<n>.txt into the run folder. Returns the research object.
 * `pages`: committed pages ({ path, file, country }) whose cited sources seed the discovery; `cited` may be given
 * directly (tests). Throws StepStop (after saving the evidence) when fewer than two usable official sources were found,
 * or when a fresh-data topic has no usable fact.
 */
export async function runResearch({ brief, outline = null, settings, paths, client, root = process.cwd(), pages = [], cited = null, fetch = globalThis.fetch, spawn = defaultSpawn, policy = { classify: classifyUrl }, now = () => new Date(), maxSources = MAX_SOURCES }) {
  assertEnabled(settings);
  const started = Date.now();
  const checked = todayIso(now);
  const alias = settings.models.research;
  let costUsd = 0;
  let usage = { promptTokens: 0, outputTokens: 0, thoughtsTokens: 0, toolUseTokens: 0 };
  const spend = (r) => {
    costUsd += r.costUsd ?? 0;
    usage = sumUsage(usage, r.usage);
  };

  const candidates = [];
  const sources = [];
  const dropped = { hosts: [], sources: [], facts: [] };
  const rounds = [];
  const seenUrls = new Set();
  const need = brief.ymyl ? 3 : 2;
  const placeType = ['university-profile', 'city-guide'].includes(brief.type);

  // a) deterministic discovery from the sources our own pages cite
  const { terms, candidates: discovered } = discoverCandidates({ brief, outline, cited: cited ?? citedSources(root, relatedPagesFor(brief, pages)), classify: policy.classify });
  const discovery = { terms, candidates: discovered.map((c) => ({ url: c.url, score: c.score, hits: c.hits, citedBy: c.citedBy.slice(0, 3) })), kept: 0 };
  for (const c of discovered) {
    if (sources.length >= maxSources) break;
    const url = normalizeUrl(c.url);
    if (seenUrls.has(url)) continue;
    seenUrls.add(url);
    candidates.push({ url, host: hostOf(url), title: c.name, official: true, via: 'cited' });
    const got = await fetchSource(url, { fetch, spawn });
    if (!got.ok) {
      dropped.sources.push({ url, reason: got.error });
      continue;
    }
    const hits = termHits(got.text, terms);
    if (hits.length < MIN_TEXT_HITS) {
      dropped.sources.push({ url, reason: `cited by ${c.citedBy[0]} but its text carries only ${hits.length} of the topic's terms (${hits.join(', ') || 'none'})` });
      continue;
    }
    // A city or university page takes from our cited sources only those that name its place: the TUM page's sources
    // are about Munich, not Mannheim.
    if (placeType && !mentionsPlace(got.text, brief)) {
      dropped.sources.push({ url, reason: `cited by ${c.citedBy[0]} but its text does not name ${brief.place?.name}` });
      continue;
    }
    sources.push({ index: sources.length + 1, url, host: hostOf(url), name: (c.name || got.title || hostOf(url)).slice(0, 160), via: 'cited', text: got.text, chars: got.text.length, fetchedAt: checked });
  }
  discovery.kept = sources.length;

  // b) one grounded search, only when discovery is short
  // Short: too few sources, none that can answer the page's main question, or (city, university) none naming the place.
  const short = () => sources.length < need || !sources.some((s) => answersMain(s.text, outline, brief)) || (placeType && !sources.some((s) => mentionsPlace(s.text, brief)));
  discovery.searched = short();
  if (discovery.searched && sources.length < maxSources) {
    const avoid = [...new Set(sources.map((s) => s.host))];
    const search = await client.generate({ step: 'research', alias, system: SEARCH_SYSTEM, prompt: searchPrompt(brief, avoid, outline), tools: ['google_search'], maxOutputTokens: 8_000, ...(THINKING.research ? { thinking: THINKING.research } : {}) });
    spend(search);
    rounds.push({ round: 1, queries: search.grounding.queries, chunkCount: search.grounding.chunks.length, costUsd: search.costUsd, answer: String(search.text).slice(0, 4000), modelVersion: search.modelVersion });

    const resolved = await Promise.all(search.grounding.chunks.map(async (c) => ({ chunk: c, ...(await resolveRedirect(c.uri, { fetch })) })));
    for (const r of resolved) {
      if (r.error) {
        dropped.sources.push({ url: r.chunk.uri, reason: r.error });
        continue;
      }
      const url = normalizeUrl(r.url);
      if (seenUrls.has(url)) continue;
      seenUrls.add(url);
      const verdict = policy.classify(url);
      candidates.push({ url, host: hostOf(url), title: r.chunk.title, official: verdict.official, via: verdict.via });
      if (!verdict.official) {
        dropped.hosts.push({ url, host: hostOf(url), reason: verdict.reason });
        continue;
      }
      if (sources.length >= maxSources) continue;
      const got = await fetchSource(url, { fetch, spawn });
      if (!got.ok) {
        dropped.sources.push({ url, reason: `${got.error}; a page a plain GET cannot read is not used (model-rendered text is never evidence)` });
        continue;
      }
      sources.push({ index: sources.length + 1, url, host: hostOf(url), name: (got.title || hostOf(url)).slice(0, 160), via: 'search', text: got.text, chars: got.text.length, fetchedAt: checked });
    }
  }

  mkdirSync(paths.sourcesDir, { recursive: true });
  for (const s of sources) writeFileSync(paths.source(s.index), `${s.text}\n`);
  const publicSources = sources.map(({ text, ...rest }) => ({ ...rest, rendered: false, file: `sources/${rest.index}.txt` }));
  const result = {
    runId: brief.runId,
    topic: brief.slug,
    primary: brief.primary,
    checked,
    discovery,
    searchRounds: rounds,
    candidates,
    sources: publicSources,
    dropped,
    facts: [],
    models: { research: alias },
    usage,
    costUsd,
    durationMs: 0,
  };

  const save = (extra = {}) => {
    result.durationMs = Date.now() - started;
    result.costUsd = costUsd;
    result.usage = usage;
    Object.assign(result, extra);
    writeStep(paths, 'research', result);
  };

  if (sources.length < 2) {
    const reason = `fewer than two usable official sources for "${brief.primary}": found ${sources.length} (${sources.map((s) => s.host).join(', ') || 'none'}); dropped hosts: ${[...new Set(dropped.hosts.map((d) => d.host))].join(', ') || 'none'}; unreadable or off topic: ${dropped.sources.map((d) => `${d.url} (${d.reason})`).join('; ') || 'none'}`;
    save({ stopped: reason });
    throw new StepStop('research', reason, { research: paths.research });
  }

  const extraction = await client.generateJson({
    step: 'research',
    alias,
    system: EXTRACT_SYSTEM,
    prompt: extractPrompt(brief, sources, outline),
    schema: FACTS_SCHEMA,
    maxOutputTokens: 16_000,
    ...(THINKING.research ? { thinking: THINKING.research } : {}),
    validate: (json) => validateFacts(json, sources.length),
  });
  spend(extraction);
  result.models.extract = extraction.modelVersion;
  const attested = attestFacts(extraction.json.facts, sources, checked);
  // Facts must belong to the page's country (round 2): a fact from another country's host is dropped with the reason.
  const droppedFacts = [...attested.dropped];
  const kept = attested.kept.filter((f) => {
    const host = sources.find((s) => s.index === f.sourceIndex)?.host;
    if (hostFitsCountry(host, brief)) return true;
    droppedFacts.push({ key: f.key, reason: `the source ${host} belongs to ${hostCountry(host) ?? 'another country'}, not to this page (${brief.country ?? 'Türkiye or no country'})` });
    return false;
  });
  dropped.facts.push(...droppedFacts);
  const { derived, dropped: droppedDerived } = computeDerived(extraction.json.derived ?? [], kept);
  dropped.facts.push(...droppedDerived.map((d) => ({ ...d, reason: `derived: ${d.reason}` })));
  result.facts = [...kept, ...derived];

  if (kept.length === 0 && brief.type === 'fresh') {
    const reason = `no usable fact: ${extraction.json.facts.length} extracted, ${droppedFacts.length} dropped (${droppedFacts.map((d) => `${d.key}: ${d.reason}`).join('; ') || 'none returned'})`;
    save({ stopped: reason });
    throw new StepStop('research', reason, { research: paths.research });
  }
  save();
  return result;
}

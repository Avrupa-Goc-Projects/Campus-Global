// Deterministic layer of the verify step (seo-engine plan 3, decision 6). One function over an assembled draft:
// `checkDraft({ draft, brief, sourceTexts, routes, today, linkInfo?, competitorText? })` returns `{ errors, warnings }`. An error is
// `{ code, message, sentence? }`; the write step retries once with the messages, the verify step fails on any error.
//
// Draft shape: { path, topic, frontmatter: { title, description, h1, lead, cardTitle?, cardText?, pill?, related? },
//                body, claims: [{ sentence, sourceIndex, quote }], facts: <facts file or null> }
// The checks run on the text the writer produced; the engine's own additions (dated banner, the owner-approved company
// sentence, sources) are added at publish time and are covered by the final `npm run verify`.
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parseHTML } from 'linkedom';
import { auditPage } from '../check-keywords.mjs';
import { checkPage } from '../facts-page.mjs';
import { copiedRuns } from './competitor.mjs';
import { claimCoverage, claimReasons, companyMentions, figuresOutsideTokens, promiseSentences } from './detect.mjs';
import { readabilityErrors } from './readability.mjs';
import { classifyUrl } from './official-hosts.mjs';
import { EM_DASH, attestQuote, hasEmDash } from './util.mjs';

export const LIMITS = { title: [25, 60], description: [70, 155], h1: [10, 90], lead: [1, 220], cardTitle: [1, 40], cardText: [1, 80] };
export const WORD_TARGET = [1100, 1800];
/** Distinct internal links in a body: a few, each placed where the sentence is about the linked page. */
export const LINKS = [2, 5];

const LINK = /(?<!!)\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
const FORBIDDEN = [
  [/\bausbildung\b/iu, 'Ausbildung is not a topic of the site'],
  [/avrupa\s*göç/iu, 'the name of the sister site must never appear'],
  [/%\s?100/u, '"%100" claims are forbidden'],
];

const err = (code, message, extra = {}) => ({ code, message, ...extra });
const wordCount = (s) => (String(s).match(/[\p{L}\p{N}]+/gu) ?? []).length;

function stripCode(body) {
  return String(body).replace(/^(`{3,}|~{3,})[\s\S]*?^\1[ \t]*$/gm, '').replace(/(`+)(.+?)\1/g, ' ');
}

function limitErrors(fm) {
  const out = [];
  for (const [field, [min, max]] of Object.entries(LIMITS)) {
    const v = fm[field];
    const required = ['title', 'description', 'h1', 'lead'].includes(field);
    if (v === undefined || v === null || v === '') {
      if (required) out.push(err('limits', `${field} is missing`));
      continue;
    }
    if (typeof v !== 'string') {
      out.push(err('limits', `${field} must be a string`));
      continue;
    }
    // The title minimum is only a WARN on the site; the other minimums are hard.
    if (v.length > max) out.push(err('limits', `${field} is ${v.length} characters (max ${max})`));
    else if (v.length < min && field !== 'title') out.push(err('limits', `${field} is ${v.length} characters (min ${min})`));
  }
  if (typeof fm.h1 === 'string' && /["]/.test(fm.h1)) out.push(err('limits', 'h1 must not contain a double quote (the route reader is not a full YAML parser)'));
  return out;
}

/** The facts check of the site (tokens, schema, dates) run on the draft in a scratch folder, plus the rendered body. */
function factsCheck(draft, today) {
  const dir = mkdtempSync(join(tmpdir(), 'cg-draft-'));
  try {
    if (draft.facts) {
      mkdirSync(join(dir, 'src/content/facts'), { recursive: true });
      writeFileSync(join(dir, `src/content/facts/${draft.facts.topic}.json`), JSON.stringify(draft.facts));
    }
    const file = join(dir, 'page.md');
    writeFileSync(file, `---\npath: ${draft.path}\nupdatedDate: ${today}\n---\n\n${draft.body}\n`);
    return checkPage(file, { root: dir });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

function auditDocument(draft, html) {
  const { document } = parseHTML('<!doctype html><html lang="tr"><head><title></title><meta name="description" content=""></head><body><main><h1></h1><div id="body"></div></main></body></html>');
  const fm = draft.frontmatter;
  document.querySelector('title').textContent = fm.title ?? '';
  document.querySelector('meta[name="description"]').setAttribute('content', fm.description ?? '');
  document.querySelector('h1').textContent = fm.h1 ?? '';
  document.querySelector('#body').innerHTML = html;
  return document;
}

function linkErrors(draft, routes, policy) {
  const out = [];
  const internal = new Set();
  for (const m of stripCode(draft.body).matchAll(LINK)) {
    const url = m[2];
    if (url.startsWith('/')) {
      const path = url.split('#')[0].split('?')[0];
      if (!path.endsWith('/')) out.push(err('link', `internal link ${url} must end with a slash`, { link: url }));
      else if (!routes.has(path)) out.push(err('link', `internal link ${url} is not a built route`, { link: url }));
      else if (path !== draft.path) internal.add(path);
    } else if (/^https?:\/\//i.test(url)) {
      const v = policy.classify(url);
      if (!v.official) out.push(err('link', `external link to ${v.host ?? url} is not an official source (${v.reason ?? 'not official'})`, { link: url }));
    } else if (!url.startsWith('#') && !/^mailto:/i.test(url)) {
      out.push(err('link', `link ${url} is neither an internal path nor an https URL`));
    }
  }
  if (internal.size < LINKS[0]) out.push(err('link', `the body needs at least ${LINKS[0]} distinct internal links to built pages, found ${internal.size}`));
  if (internal.size > LINKS[1]) out.push(err('link', `the body has ${internal.size} distinct internal links; at most ${LINKS[1]}, each in a sentence about the linked page`));
  const related = draft.frontmatter.related ?? [];
  if (!Array.isArray(related) || related.length > 4) out.push(err('link', 'related must be a list of at most 4 paths'));
  else {
    for (const r of related) {
      if (typeof r !== 'string' || !routes.has(r)) out.push(err('link', `related path ${r} is not a built route`));
      else if (r === draft.path) out.push(err('link', `related path ${r} is the page itself`));
    }
  }
  return out;
}

function structureErrors(body) {
  const out = [];
  const text = stripCode(body);
  if (/^#\s/m.test(text)) out.push(err('structure', 'the body must not contain an H1 (the template renders it)'));
  if (/<\/?[a-z][a-z0-9-]*(?:\s[^>]*)?>/i.test(text.replace(/\{\{fact:[^}]*\}\}/g, ''))) out.push(err('structure', 'raw HTML is not allowed in the body'));
  const h2 = (text.match(/^##\s+\S/gm) ?? []).length;
  if (h2 < 3) out.push(err('structure', `the body needs at least 3 H2 headings (questions the reader asks), found ${h2}`));
  return out;
}

/**
 * Runs every deterministic check. `sourceTexts`: `{ [sourceIndex]: text }`. `routes`: Set of built route paths.
 * `minWords` (default 0) makes a thin body an error; the word target of 1,100 to 1,800 is only a warning, as on the site.
 */
export function checkDraft({ draft, brief, sourceTexts = {}, routes = new Set(), today, policy = { classify: classifyUrl }, minWords = 0, linkInfo = new Map(), competitorText = '' }) {
  const errors = [];
  const warnings = [];
  const fm = draft.frontmatter ?? {};

  errors.push(...limitErrors(fm));
  if (hasEmDash(draft)) errors.push(err('em-dash', `the draft contains an em-dash (U+${EM_DASH.charCodeAt(0).toString(16).toUpperCase()}); use a comma, a colon, parentheses or a short hyphen`));

  // Claims: the quote must stand in the saved source; sentences that state something need a claim.
  const claims = draft.claims ?? [];
  claims.forEach((c, i) => {
    const text = sourceTexts[c.sourceIndex];
    if (typeof text !== 'string') errors.push(err('quote-not-found', `claim ${i + 1}: unknown sourceIndex ${c.sourceIndex}`, { sentence: c.sentence }));
    else if (!attestQuote(text, c.quote).found) errors.push(err('quote-not-found', `claim ${i + 1}: the quote is not found in source ${c.sourceIndex}: "${String(c.quote).slice(0, 90)}"`, { sentence: c.sentence }));
  });
  const { uncovered, orphanClaims } = claimCoverage(draft.body, claims);
  for (const s of uncovered) errors.push(err('uncovered-sentence', `this sentence states something checkable (${claimReasons(s).join(', ') || 'a rule word'}) and has no claim; give it a claim with a verbatim source quote or remove it: "${s}"`, { sentence: s }));
  for (const s of orphanClaims) errors.push(err('orphan-claim', `a claim sentence is not in the body: "${s}"`, { sentence: s }));
  for (const f of figuresOutsideTokens(draft.body)) errors.push(err('figure-outside-token', `figure "${f.text}" (line ${f.line}) is typed by hand; write it only as a {{fact:topic.key}} token`, { line: f.line }));

  // The site's own facts check and the keyword gate, on the rendered draft.
  const page = factsCheck(draft, today);
  for (const e of page.errors) errors.push(err('facts', e));
  if (page.errors.length === 0) {
    const year = Number(String(today).slice(0, 4));
    const target = { primary: brief.primary, secondary: (brief.secondaries ?? []).map((s) => s.kw), year: brief.year === true };
    const audit = auditPage(auditDocument(draft, page.html), target, year);
    for (const h of audit.hard) errors.push(err('keyword', h));
    for (const s of audit.soft) warnings.push(s);
  }

  errors.push(...linkErrors(draft, routes, policy));
  errors.push(...structureErrors(draft.body));

  for (const s of promiseSentences(draft.body)) errors.push(err('promise', `this sentence promises an outcome (visa, admission, job or scholarship): "${s}"`, { sentence: s }));
  const visible = [draft.body, fm.lead, fm.description, fm.h1, fm.cardText, fm.cardTitle].filter(Boolean).join('\n');
  if (companyMentions(visible).length) errors.push(err('company', 'the text names the company; the engine says nothing about the company unless the owner-approved sentence in the settings is set'));
  for (const [re, why] of FORBIDDEN) if (re.test(visible)) errors.push(err('forbidden', why));

  errors.push(...readabilityErrors({ draft, brief, linkInfo }));
  // Headings are left out of the copy check (round 2): an H2 phrased as the reader's question ("tezsiz yüksek lisans
  // ne işe yarar") is the search query itself, and the competitor uses the same words.
  const prose = visible.split('\n').filter((l) => !/^#{1,6}\s/.test(l.trim())).join('\n');
  for (const run of copiedRuns(prose, competitorText)) errors.push(err('copy', `the text repeats the competitor page word for word: "${run}"; write it in your own words`));

  const words = wordCount(draft.body);
  if (words < minWords) errors.push(err('thin', `the body has ${words} words, fewer than the minimum of ${minWords}`));
  if (words < WORD_TARGET[0] || words > WORD_TARGET[1]) warnings.push(`the body has ${words} words (the guide target is ${WORD_TARGET[0]} to ${WORD_TARGET[1]})`);
  return { errors, warnings, words };
}

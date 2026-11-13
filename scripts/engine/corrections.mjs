// Section-level corrections (engine v2). When a draft fails a check, only the failing sections go back to the writer,
// with their problems, their claims, the fact tokens and the source passages they rely on, at thinking level low. The
// writer returns those sections (and any frontmatter field that failed), the engine puts them in place and checks the
// whole draft again. At most MAX_ROUNDS rounds; sentences that already passed are never sent again.
//
// A problem that belongs to no single section (too few links, the share of one-sentence paragraphs, the keyword in
// the body) sends the whole body; a frontmatter problem (limits, keyword in title or H1) sends the frontmatter fields.
// The write step and the verify step (claims both votes found unsupported) use the same function.
import { THINKING } from './models.mjs';
import { plainSentence } from './util.mjs';

export const MAX_ROUNDS = 2;
const FRONTMATTER_FIELDS = ['title', 'description', 'h1', 'lead', 'cardTitle', 'cardText', 'pill', 'related'];
/** Codes of problems that sit in the frontmatter, or in the body as a whole. */
const FRONTMATTER_CODES = new Set(['limits']);
const WHOLE_BODY_CODES = new Set(['structure', 'readability', 'facts', 'company', 'forbidden', 'copy', 'thin', 'em-dash']);

/** Sections of a Markdown body: index 0 is the text before the first H2 (may be empty), then one per "## " heading. */
export function splitSections(body) {
  const sections = [{ index: 0, lines: [], start: 1 }];
  String(body ?? '').split('\n').forEach((line, i) => {
    if (/^##\s/.test(line)) sections.push({ index: sections.length, lines: [], start: i + 1 });
    sections.at(-1).lines.push(line);
  });
  return sections.map((s) => ({ index: s.index, start: s.start, end: s.start + s.lines.length - 1, text: s.lines.join('\n').replace(/^\n+|\s+$/g, '') }));
}

export const joinSections = (sections) => `${sections.map((s) => s.text.replace(/^\n+|\s+$/g, '')).filter((t, i) => t || i > 0).join('\n\n')}\n`;

const squash = (s) => plainSentence(s).replace(/\s+/g, ' ');
/** The index of the section that holds a sentence, or -1. */
export function sectionOf(sections, sentence) {
  const want = squash(sentence);
  if (!want) return -1;
  return sections.findIndex((s) => squash(s.text).includes(want));
}

/** Claims whose sentence is nowhere in the body check nothing; they are dropped before a check (never sent back). */
export function pruneOrphanClaims(answer) {
  const body = squash(answer.body);
  const kept = (answer.claims ?? []).filter((c) => body.includes(squash(c.sentence)));
  return { answer: { ...answer, claims: kept }, dropped: (answer.claims ?? []).length - kept.length };
}

/**
 * Groups check errors by where they must be fixed: `{ sections: Map<index, [message]>, frontmatter: [message], whole: bool }`.
 * An error is `{ code, message, sentence?, line?, link?, section? }`.
 */
export function locateErrors(body, errors) {
  const sections = splitSections(body);
  const bySection = new Map();
  const frontmatter = [];
  let whole = false;
  const add = (i, m) => bySection.set(i, [...(bySection.get(i) ?? []), m]);
  for (const e of errors) {
    const msg = `${e.code}: ${e.message}`;
    if (FRONTMATTER_CODES.has(e.code)) {
      frontmatter.push(msg);
      continue;
    }
    if (e.code === 'keyword') {
      // the keyword gate names the place: title, description, H1, or the first words of the body
      if (/title|description|h1|H1|meta/.test(e.message)) frontmatter.push(msg);
      else add(0, msg);
      continue;
    }
    let at = -1;
    if (e.sentence) at = sectionOf(sections, e.sentence);
    if (at === -1 && e.line) at = sections.findIndex((s) => e.line >= s.start && e.line <= s.end);
    if (at === -1 && e.link) at = sections.findIndex((s) => s.text.includes(`](${e.link}`));
    if (at === -1 && Number.isInteger(e.section) && e.section < sections.length) at = e.section;
    if (at === -1 || WHOLE_BODY_CODES.has(e.code)) {
      whole = true;
      add(at === -1 ? 0 : at, msg);
    } else add(at, msg);
  }
  return { sections: bySection, frontmatter, whole };
}

const CORRECTION_SCHEMA = {
  type: 'object',
  properties: {
    sections: { type: 'array', items: { type: 'object', properties: { index: { type: 'integer' }, markdown: { type: 'string' } }, required: ['index', 'markdown'], additionalProperties: false } },
    claims: { type: 'array', items: { type: 'object', properties: { sentence: { type: 'string' }, sourceIndex: { type: 'integer' }, quote: { type: 'string' } }, required: ['sentence', 'sourceIndex', 'quote'], additionalProperties: false } },
    frontmatter: {
      type: 'object',
      properties: { ...Object.fromEntries(FRONTMATTER_FIELDS.filter((f) => f !== 'related').map((f) => [f, { type: 'string' }])), related: { type: 'array', items: { type: 'string' } } },
      additionalProperties: false,
    },
    factKeys: { type: 'array', items: { type: 'string' } },
  },
  required: ['sections', 'claims'],
  additionalProperties: false,
};

/**
 * Applies a correction answer to a writer answer. Returns `{ answer }` or `{ errors }` (a reply that touches a section
 * it was not given, or drops a heading, is refused and asked again).
 */
export function applyCorrection(answer, reply, asked) {
  const sections = splitSections(answer.body);
  const errors = [];
  const allowed = new Set(asked.sections);
  const replaced = new Set();
  for (const s of reply.sections ?? []) {
    if (!allowed.has(s.index)) errors.push(`section ${s.index} was not given to you; return only sections ${[...allowed].join(', ') || '(none)'}`);
    else if (s.index > 0 && !/^##\s+\S/.test(String(s.markdown).trim())) errors.push(`section ${s.index} must start with its "## " heading`);
    else if (s.index === 0 && /^##\s/m.test(String(s.markdown))) errors.push('section 0 is the text before the first heading and must not contain a "## " heading');
    else replaced.add(s.index);
  }
  if (errors.length) return { errors };
  const oldOwner = (c) => sectionOf(sections, c.sentence);
  const kept = (answer.claims ?? []).filter((c) => !replaced.has(oldOwner(c)));
  const next = sections.map((s) => (replaced.has(s.index) ? { ...s, text: String(reply.sections.find((r) => r.index === s.index).markdown) } : s));
  const fm = {};
  for (const [k, v] of Object.entries(reply.frontmatter ?? {})) if (FRONTMATTER_FIELDS.includes(k) && asked.frontmatter) fm[k] = v;
  return { answer: { ...answer, ...fm, body: joinSections(next), claims: [...kept, ...(reply.claims ?? [])], factKeys: reply.factKeys ?? answer.factKeys } };
}

/**
 * One correction round. `ctx`: { client, alias, system, prefix (the stable prompt prefix), context (page, facts,
 * passages: text), step, attempt? }. Returns `{ answer, asked, costUsd, usage, modelVersion }`.
 */
export async function correctRound({ answer, errors, ctx, last = false }) {
  const where = locateErrors(answer.body, errors);
  const sections = splitSections(answer.body);
  const askedSections = where.whole ? sections.map((s) => s.index) : [...where.sections.keys()].sort((a, b) => a - b);
  const asked = { sections: askedSections, frontmatter: where.frontmatter.length > 0 };
  const claimsOf = (i) => (answer.claims ?? []).filter((c) => sectionOf(sections, c.sentence) === i);
  const lines = [ctx.prefix, ctx.context, '\nTaslağın aşağıdaki kısımları denetimden geçmedi. Yalnızca bu kısımları düzelt; listelenmeyen bölümlere dokunma, denetimden geçen cümleleri olduğu gibi bırak.'];
  for (const i of askedSections) {
    const s = sections[i];
    const problems = where.sections.get(i) ?? [];
    lines.push(`\n=== Bölüm ${i}${i === 0 ? ' (ilk başlıktan önceki giriş)' : ''} ===\n${s.text || '(boş)'}`);
    if (problems.length) lines.push(`Sorunlar:\n${problems.map((p) => `- ${p}`).join('\n')}`);
    lines.push(`Bu bölümün şimdiki iddia kayıtları: ${JSON.stringify(claimsOf(i))}`);
  }
  if (asked.frontmatter) {
    const fm = Object.fromEntries(FRONTMATTER_FIELDS.map((f) => [f, answer[f]]));
    lines.push(`\n=== Ön bilgiler (frontmatter) ===\n${JSON.stringify(fm)}\nSorunlar:\n${where.frontmatter.map((p) => `- ${p}`).join('\n')}`);
  }
  // The safe way out of a rule the writer keeps missing: drop the link (keep its words) or the unsupported sentence.
  lines.push(last ? '\nBu son düzeltme turu. Bir bağlantı kuralını karşılayamıyorsan bağlantıyı kaldır ve bağlantı metnini düz metin olarak bırak; alıntısını bulamadığın cümleyi sil. Sayfa en az iki iç bağlantı taşımalı.' : '');
  lines.push(`\nJSON olarak yanıtla: sections (yalnızca düzelttiğin bölümler: { index, markdown }; markdown bölümün tamamı, ${askedSections.some((i) => i > 0) ? '"## " başlığıyla birlikte' : 'başlıksız'}), claims (döndürdüğün bölümlerdeki kayıt gerektiren HER cümle için { sentence, sourceIndex, quote }), ${asked.frontmatter ? 'frontmatter (yalnızca düzelttiğin alanlar), ' : ''}factKeys (gerekirse). Bir cümle için kaynakta alıntı yoksa cümleyi sil.`);

  let applied;
  const r = await ctx.client.generateJson({
    step: ctx.step ?? 'write-correction',
    alias: ctx.alias,
    system: ctx.system,
    prompt: lines.join('\n'),
    schema: CORRECTION_SCHEMA,
    maxOutputTokens: 16_000,
    thinking: THINKING.correction,
    validate: (json) => {
      applied = applyCorrection(answer, json, asked);
      return applied.errors ?? [];
    },
  });
  return { answer: applied.answer, asked, costUsd: r.costUsd, usage: r.usage, modelVersion: r.modelVersion };
}

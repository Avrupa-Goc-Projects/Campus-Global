// check-facts: figures that change are read from src/content/facts/*.json, and no stale copy survives
// (seo-engine plan 2, decision 3). Reads the source tree, not dist, so a content agent can run it without a build:
//
//   node scripts/check-facts.mjs [--root dir] [--today YYYY-MM-DD] [--stale-days 120]
//
// FAIL: a facts file that does not pass the schema (src/lib/facts-data.mjs), or a `stale` value that is the current
//       value of another fact;
//       a `stale` literal (a former value) anywhere in src/content/** (any file type) or src/data/budgetPresets.ts;
//       a page that uses a token while its `updatedDate` is earlier than the topic's `changedAt` (the visible
//       "Son guncelleme" and JSON-LD dateModified would lie), or has no updatedDate;
//       a token that names an unknown topic or key, a malformed token, or a token in a place that is never
//       replaced (page frontmatter, FAQ or other json, ts).
// WARN (list only): a file that types a current value by hand (a token could stand in a page body; frontmatter,
//       FAQ json and src/data/budgetPresets.ts have no token mechanism, so they must be edited by hand);
//       a fact whose source was opened more than --stale-days (120) days ago; a fact whose validUntil is near or past.
//
// Matching: a value (current or stale) is searched as printed ("992 euro") and in the other spellings of its
// currency ("992 EUR", "992 €", "€992"), case-insensitive, never inside a longer number ("1.992 euro" is not
// "992 euro"). A stale value without a currency word ("%10") is searched as written only.
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { FACTS_DIR, TOKEN_MARKER, dueItems, findLiteral, literalForms, loadFacts, scanTokens } from '../src/lib/facts-data.mjs';
import { Reporter, isMain, parseArgs } from './lib/common.mjs';
import { contentFiles, splitPage, updatedDateOf } from './lib/facts-scan.mjs';

const listLines = (lines) => `${lines.length === 1 ? 'line' : 'lines'} ${lines.join(', ')}`;

export function run(opts = {}) {
  const root = resolve(opts.root ?? process.cwd());
  const rep = new Reporter('check-facts');
  const { topics, errors } = loadFacts(join(root, FACTS_DIR));
  for (const e of errors) rep.fail(`${FACTS_DIR}/${e.slice(0, e.indexOf(': '))}`, e.slice(e.indexOf(': ') + 2));

  const items = [...topics.values()].flatMap((t) => t.items.map((it) => ({ topic: t.topic, id: `${t.topic}.${it.key}`, ...it })));
  // Items that print the same value are one group for the hand-typed warning.
  const groups = new Map();
  for (const it of items) groups.set(it.value, [...(groups.get(it.value) ?? []), it]);
  const staleOf = items.flatMap((it) => (it.stale ?? []).map((literal) => ({ literal, id: it.id })));

  const files = contentFiles(root);
  let pagesWithTokens = 0;
  for (const { abs, rel } of files) {
    const text = readFileSync(abs, 'utf8');
    const isPage = rel.endsWith('.md');
    const { fmEndLine, frontmatter, body } = isPage ? splitPage(text) : { fmEndLine: 0, frontmatter: '', body: text };

    // Stale copies.
    for (const s of staleOf) {
      const lines = [...new Set(literalForms({ value: s.literal }).flatMap((form) => findLiteral(text, form)))].sort((a, b) => a - b);
      if (lines.length > 0) rep.fail(rel, `stale value "${s.literal}" of ${s.id} at ${listLines(lines)}; use {{fact:${s.id}}} or the current value`);
    }

    // Tokens: where they stand and what they name.
    const textLines = text.split(/\r?\n/);
    if (!isPage) {
      textLines.forEach((l, i) => {
        if (l.search(TOKEN_MARKER) !== -1) rep.fail(`${rel}:${i + 1}`, 'fact token in a json or ts file is not replaced; type the value or move the text into a page body');
      });
    } else {
      textLines.slice(0, fmEndLine).forEach((l, i) => {
        if (l.search(TOKEN_MARKER) !== -1) rep.fail(`${rel}:${i + 1}`, 'fact token in frontmatter is not replaced; frontmatter keeps literal values');
      });
      const { inline, blocks, malformed } = scanTokens(body);
      const at = (n) => `${rel}:${fmEndLine + n}`;
      const known = (topic, line) => {
        if (topics.has(topic)) return true;
        rep.fail(at(line), `unknown fact topic "${topic}" (no ${FACTS_DIR}/${topic}.json)`);
        return false;
      };
      for (const t of inline) {
        if (!known(t.topic, t.line)) continue;
        const data = topics.get(t.topic);
        if (!data.items.some((i) => i.key === t.key)) rep.fail(at(t.line), `unknown fact key "${t.topic}.${t.key}"; known keys of ${t.topic}: ${data.items.map((i) => i.key).join(', ')}`);
      }
      for (const b of blocks) known(b.topic, b.line);
      for (const m of malformed) rep.fail(at(m.line), `malformed fact token: "${m.text}"`);
      // updatedDate against changedAt of every topic the page uses.
      const usedTopics = new Set([...inline, ...blocks].map((t) => t.topic).filter((t) => topics.has(t)));
      if (usedTopics.size > 0) {
        pagesWithTokens++;
        const updated = updatedDateOf(frontmatter);
        if (!updated) rep.fail(rel, 'uses fact tokens but has no updatedDate');
        else {
          for (const topic of usedTopics) {
            const { changedAt } = topics.get(topic);
            if (updated < changedAt) rep.fail(rel, `updatedDate ${updated} is earlier than changedAt ${changedAt} of fact topic "${topic}"; update the page date after checking the page against the new figures`);
          }
        }
      }
    }

    // Hand-typed current values.
    for (const [, group] of groups) {
      const lines = [...new Set(literalForms(group[0]).flatMap((form) => findLiteral(text, form)))].sort((a, b) => a - b);
      if (lines.length === 0) continue;
      const id = group[0].id;
      const others = group.slice(1).map((g) => g.id);
      const alt = others.length ? ` (or ${others.join(', ')})` : '';
      if (isPage) {
        const front = lines.filter((n) => n <= fmEndLine);
        const inBody = lines.filter((n) => n > fmEndLine);
        const where = [front.length ? `frontmatter ${listLines(front)}` : null, inBody.length ? `body ${listLines(inBody)}` : null].filter(Boolean).join('; ');
        rep.warn(rel, inBody.length ? `${id} typed by hand (${where}); use {{fact:${id}}}${alt} in the body` : `${id} typed by hand (${where}); no token mechanism in frontmatter, change it by hand when the fact changes`);
      } else {
        rep.warn(rel, `${id} typed by hand (${listLines(lines)}); no token mechanism here, change it by hand when the fact changes`);
      }
    }
  }

  // Checked long ago, or about to expire.
  for (const d of dueItems(topics, { today: opts.today, staleDays: opts.staleDays })) {
    const where = `${FACTS_DIR}/${d.topic}.json`;
    for (const r of d.reasons) {
      if (r.kind === 'old-check') rep.warn(where, `${d.topic}.${d.key} checked ${d.checked} (${d.ageDays} days ago), open ${d.sourceUrl} again`);
      else if (r.kind === 'expires-soon') rep.warn(where, `${d.topic}.${d.key} is valid until ${d.validUntil} (${d.daysLeft} days left), prepare the next value`);
      else rep.warn(where, `${d.topic}.${d.key} was valid until ${d.validUntil} (${-d.daysLeft} days ago), update it`);
    }
  }
  return { rep, topics: topics.size, items: items.length, pagesWithTokens, files: files.length };
}

export const summaryOf = (r) =>
  `${r.topics} fact topic(s), ${r.items} item(s), ${r.pagesWithTokens} page(s) with tokens, ${r.files} file(s) scanned, ${r.rep.warnings.length} warning(s)`;

if (isMain(import.meta.url)) {
  const { flags } = parseArgs(process.argv.slice(2), { strings: ['root', 'today', 'stale-days'] });
  const r = run({ root: flags.root, today: flags.today, staleDays: flags['stale-days'] === undefined ? undefined : Number(flags['stale-days']) });
  process.exit(r.rep.finish(summaryOf(r)));
}

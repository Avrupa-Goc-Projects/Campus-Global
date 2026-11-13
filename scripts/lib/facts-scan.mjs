// What the facts gate and the due list read from the source tree (no build needed): the content files that can
// hold a figure, the frontmatter of a page, and which pages use which fact.
import { readFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { FACTS_DIR, scanTokens } from '../../src/lib/facts-data.mjs';
import { walkFiles } from './common.mjs';

const TEXT = /\.(md|mdx|json|ts|yaml|yml|txt)$/;
/** Files that may carry a figure: everything under src/content except the facts folder, plus the budget presets. */
export function contentFiles(root) {
  const factsDir = join(root, FACTS_DIR);
  const files = walkFiles(join(root, 'src/content')).filter((f) => TEXT.test(f) && !f.startsWith(factsDir + sep));
  files.push(...walkFiles(join(root, 'src/data')).filter((f) => f.endsWith(`${sep}budgetPresets.ts`)));
  return files.map((abs) => ({ abs, rel: relative(root, abs).split(sep).join('/') }));
}

/** `{ fmEndLine, frontmatter, body }`: fmEndLine is the 1-based line of the closing `---` (0 when there is none). */
export function splitPage(text) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---[ \t]*(\r?\n|$)/);
  if (!m) return { fmEndLine: 0, frontmatter: '', body: text };
  const fmEndLine = m[0].split(/\r?\n/).length - (m[2] === '' ? 0 : 1);
  return { fmEndLine, frontmatter: m[1], body: text.slice(m[0].length) };
}

/** The `updatedDate` of a page as YYYY-MM-DD, or null. */
export function updatedDateOf(frontmatter) {
  return /^updatedDate:[ \t]*['"]?(\d{4}-\d{2}-\d{2})/m.exec(frontmatter)?.[1] ?? null;
}

/**
 * Pages that use each fact: `Map<"topic.key", string[] (relative files)>`. An inline token names its key, a table
 * token uses every key of its topic.
 */
export function tokenUsage(root, topics) {
  const usage = new Map();
  const add = (id, rel) => usage.set(id, [...new Set([...(usage.get(id) ?? []), rel])]);
  for (const { abs, rel } of contentFiles(root).filter((f) => f.rel.endsWith('.md'))) {
    const { body } = splitPage(readFileSync(abs, 'utf8'));
    const { inline, blocks } = scanTokens(body);
    for (const t of inline) add(`${t.topic}.${t.key}`, rel);
    for (const b of blocks) for (const it of topics.get(b.topic)?.items ?? []) add(`${b.topic}.${it.key}`, rel);
  }
  return usage;
}

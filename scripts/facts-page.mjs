// facts-page: check one Markdown page's fact tokens without a build.
//
//   node scripts/facts-page.mjs <page.md> [--root dir] [--html]
//
// Lists every {{fact:topic.key}} and [[facts:topic]] of the page body with the value it prints, renders the body with
// the same Satteri plugin the build uses (so any error the build would raise shows here), and compares the page's
// updatedDate with the changedAt of each topic it uses. `--html` also prints the rendered body. Exit 1 on any problem.
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { markdownToHtml } from 'satteri';
import { FACTS_DIR, loadFacts, scanTokens } from '../src/lib/facts-data.mjs';
import { satteriFacts } from '../src/lib/remark-facts.mjs';
import { isMain, parseArgs } from './lib/common.mjs';
import { splitPage, updatedDateOf } from './lib/facts-scan.mjs';

/** `{ tokens: [{ line, token, value }], errors: [string], html }` for one page file. */
export function checkPage(file, { root = process.cwd() } = {}) {
  const factsDir = join(resolve(root), FACTS_DIR);
  const { topics, errors: dataErrors } = loadFacts(factsDir);
  const errors = dataErrors.map((e) => `facts: ${e}`);
  const { fmEndLine, frontmatter, body } = splitPage(readFileSync(file, 'utf8'));
  const { inline, blocks, malformed } = scanTokens(body);
  const at = (n) => `line ${fmEndLine + n}`;
  const tokens = [];
  for (const t of inline) {
    const data = topics.get(t.topic);
    if (!data) errors.push(`${at(t.line)}: unknown fact topic "${t.topic}" (no ${FACTS_DIR}/${t.topic}.json)`);
    else {
      const item = data.items.find((i) => i.key === t.key);
      if (!item) errors.push(`${at(t.line)}: unknown fact key "${t.topic}.${t.key}"; known keys of ${t.topic}: ${data.items.map((i) => i.key).join(', ')}`);
      else tokens.push({ line: fmEndLine + t.line, token: `{{fact:${t.topic}.${t.key}}}`, value: item.value });
    }
  }
  for (const b of blocks) {
    const data = topics.get(b.topic);
    if (!data) errors.push(`${at(b.line)}: unknown fact topic "${b.topic}" (no ${FACTS_DIR}/${b.topic}.json)`);
    else tokens.push({ line: fmEndLine + b.line, token: `[[facts:${b.topic}]]`, value: `table of ${data.items.length} item(s)` });
  }
  for (const m of malformed) errors.push(`${at(m.line)}: malformed fact token: "${m.text}"`);
  tokens.sort((a, b) => a.line - b.line);

  const used = new Set([...inline, ...blocks].map((t) => t.topic).filter((t) => topics.has(t)));
  if (used.size > 0) {
    const updated = updatedDateOf(frontmatter);
    if (!updated) errors.push('uses fact tokens but has no updatedDate');
    else for (const topic of used) if (updated < topics.get(topic).changedAt) errors.push(`updatedDate ${updated} is earlier than changedAt ${topics.get(topic).changedAt} of fact topic "${topic}"`);
  }

  let html = '';
  try {
    html = markdownToHtml(body, { mdastPlugins: [satteriFacts({ factsDir })], fileURL: new URL(`file://${resolve(file)}`) }).html;
  } catch (e) {
    if (errors.length === 0) errors.push(e.message);
  }
  return { tokens, errors, html };
}

if (isMain(import.meta.url)) {
  const { flags, positional } = parseArgs(process.argv.slice(2), { strings: ['root'] });
  if (positional.length !== 1) {
    console.error('usage: node scripts/facts-page.mjs <page.md> [--root dir] [--html]');
    process.exit(2);
  }
  const r = checkPage(positional[0], { root: flags.root });
  for (const t of r.tokens) console.log(`line ${t.line}  ${t.token}  ->  ${t.value}`);
  if (flags.html) console.log(r.html);
  for (const e of r.errors) console.log(`FAIL ${positional[0]}: ${e}`);
  if (r.errors.length === 0) console.log(`OK facts-page: ${r.tokens.length} token(s) in ${positional[0]}`);
  else console.log(`FAILED facts-page: ${r.errors.length} problem(s)`);
  process.exit(r.errors.length === 0 ? 0 : 1);
}

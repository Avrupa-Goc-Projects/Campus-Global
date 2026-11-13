// Draft of src/data/seo/keyword-targets.json from the 2026-11-10 page audit. The draft is reviewed
// by hand (plan 0, task 2) before anything is copied into src/.
import { readFileSync, writeFileSync } from 'node:fs';

const DATA = '_bmad-output/planning-artifacts/research/seo-2026-11-10/data';
const map = JSON.parse(readFileSync(`${DATA}/page-keyword-map.json`, 'utf8'));
const pick = (row, names) => names.map((n) => row[n]).find((v) => v !== undefined && v !== null);

const pages = {};
for (const row of map.pages) {
  if (!row.seo_scope) continue;
  // page-keyword-map.json rows: primary = { kw, v, ... } or null; secondary = [{ kw, v, ... }].
  const primary = pick(row, ['primary']);
  const kw = typeof primary === 'string' ? primary : primary?.kw;
  if (!kw) continue;
  const secondaryRaw = pick(row, ['secondary']) ?? [];
  pages[row.route] = {
    primary: kw,
    volume: Number((typeof primary === 'object' ? primary.v : 0) ?? 0),
    secondary: secondaryRaw.map((s) => (typeof s === 'string' ? s : s.kw)).filter(Boolean).slice(0, 8),
    year: row.year_signal?.driven === true,
  };
}
writeFileSync(`${DATA}/keyword-targets.draft.json`, `${JSON.stringify({ version: 1, source: 'draft from page-keyword-map.json', pages }, null, 2)}\n`);
console.log(`draft: ${Object.keys(pages).length} page(s)`);

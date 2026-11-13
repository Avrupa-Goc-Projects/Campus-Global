// refresh: keep the stored facts honest (seo-engine plan 3, decision 8). Reads the due list (`facts:due`), re-fetches
// the source of each due fact and checks that the stored quote still stands in it:
//   yes -> `checked` is set to today in the facts file (one commit "engine: refresh facts checked <date>");
//   no  -> the item goes to .engine/needs-person.json with the passage of the new text nearest to the old quote;
//   a source that cannot be fetched also goes to needs-person.json.
// It never changes a value by itself in this version. School price lists are listed only. No model is used.
// A derived fact (key "calc-...", engine v2) is listed for a person with its formula: it is recomputed, not re-fetched.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { FACTS_DIR, loadFacts } from '../../src/lib/facts-data.mjs';
import { dueReport } from '../facts-due.mjs';
import { isDerivedKey } from './derived.mjs';
import { fetchSource } from './research.mjs';
import { assertEnabled } from './settings.mjs';
import { StepStop, attestQuote, defaultSpawn, nearestExcerpt } from './util.mjs';

export { nearestExcerpt };

export const REFRESH_COMMIT = 'engine: refresh facts checked ';

/** Sets `checked` of one item in the raw JSON text of a facts file without touching any other byte. */
export function setChecked(raw, key, date) {
  const keyAt = raw.search(new RegExp(`"key"\\s*:\\s*"${key}"`));
  if (keyAt === -1) throw new Error(`item "${key}" not found in the facts file`);
  const re = /("checked"\s*:\s*")(\d{4}-\d{2}-\d{2})(")/g;
  re.lastIndex = keyAt;
  const m = re.exec(raw);
  if (!m) throw new Error(`no checked date after item "${key}"`);
  return `${raw.slice(0, m.index)}${m[1]}${date}${m[3]}${raw.slice(m.index + m[0].length)}`;
}

export async function runRefresh({ root, settings, fetch = globalThis.fetch, spawn = defaultSpawn, today, due, now = () => new Date() }) {
  assertEnabled(settings);
  const list = due ?? dueReport({ root, today });
  const { topics } = loadFacts(join(root, FACTS_DIR));
  const confirmed = [];
  const needsPerson = [];
  const fetched = new Map();
  const edits = new Map(); // relative facts file -> raw text
  const read = async (url) => {
    if (!fetched.has(url)) fetched.set(url, await fetchSource(url, { fetch, spawn }));
    return fetched.get(url);
  };

  for (const d of list) {
    const base = { topic: d.topic, key: d.key, label: d.label, sourceUrl: d.sourceUrl, reasons: d.reasons.map((r) => r.kind), usedBy: d.usedBy };
    if (d.topic === 'priceSheets') {
      needsPerson.push({ ...base, kind: 'price-sheet', validUntil: d.validUntil, daysLeft: d.daysLeft });
      continue;
    }
    const item = topics.get(d.topic)?.items.find((i) => i.key === d.key);
    if (!item) continue;
    // A derived fact (engine v2) has a formula, not a source quote: a person recomputes it when its inputs change.
    if (isDerivedKey(item.key)) {
      needsPerson.push({ ...base, kind: 'derived', formula: item.sourceName, value: item.value });
      continue;
    }
    const got = await read(d.sourceUrl);
    if (!got.ok) {
      needsPerson.push({ ...base, kind: 'fetch-failed', reason: got.error, quote: item.quote });
      continue;
    }
    if (attestQuote(got.text, item.quote).found) {
      const rel = `${FACTS_DIR}/${d.topic}.json`;
      edits.set(rel, setChecked(edits.get(rel) ?? readFileSync(join(root, rel), 'utf8'), d.key, today));
      confirmed.push({ topic: d.topic, key: d.key, checked: today });
    } else {
      needsPerson.push({ ...base, kind: 'quote-changed', quote: item.quote, value: item.value, excerpt: nearestExcerpt(got.text, item.quote) });
    }
  }

  for (const [rel, text] of edits) {
    JSON.parse(text);
    writeFileSync(join(root, rel), text);
  }
  const file = join(root, '.engine', 'needs-person.json');
  const evaluated = new Set(list.map((d) => `${d.topic}.${d.key}`));
  const previous = existsSync(file) ? (JSON.parse(readFileSync(file, 'utf8')).items ?? []).filter((i) => !evaluated.has(`${i.topic}.${i.key}`)) : [];
  if (list.length > 0) {
    mkdirSync(join(root, '.engine'), { recursive: true });
    writeFileSync(file, `${JSON.stringify({ updatedAt: now().toISOString(), items: [...previous, ...needsPerson] }, null, 2)}\n`);
  }

  let commit = null;
  if (edits.size > 0) {
    const files = [...edits.keys()];
    const add = spawn('git', ['add', '--', ...files], { cwd: root });
    const done = add.status === 0 ? spawn('git', ['commit', '-q', '-m', `${REFRESH_COMMIT}${today}`, '--', ...files], { cwd: root }) : add;
    if (done.status !== 0) throw new StepStop('refresh', `git commit failed: ${done.stderr || done.stdout}`);
    commit = String(spawn('git', ['rev-parse', 'HEAD'], { cwd: root }).stdout ?? '').trim();
  }
  return { due: list.length, confirmed, needsPerson, commit };
}

// facts:due prints the figures that need a person: a source that was opened long ago, a figure whose validUntil has
// passed or is near, most urgent first, with the pages that print each one (the content engine reads --json).
// The school price lists (src/content/priceSheets) are listed too, as topic "priceSheets" (key = campus id), when
// they are expired or end within 30 days; their page is the campus page.
//
//   node scripts/facts-due.mjs [--root dir] [--today YYYY-MM-DD] [--days 120] [--soon 45] [--json]
//
// Exit code 0 whatever the list holds: it is a to-do list, check-facts.mjs is the gate.
import { join, resolve } from 'node:path';
import { FACTS_DIR, dueItems, loadFacts } from '../src/lib/facts-data.mjs';
import { isMain, parseArgs } from './lib/common.mjs';
import { tokenUsage } from './lib/facts-scan.mjs';
import { PRICE_SHEETS_TOPIC, SHEET_SOON_DAYS, campusPageOf, priceSheetTopic } from './lib/price-sheets.mjs';

/** `[{ topic, key, label, sourceUrl, checked, ageDays, validUntil?, daysLeft?, reasons, usedBy: [relative files] }]`. */
export function dueReport({ root = process.cwd(), today, staleDays, soonDays } = {}) {
  const base = resolve(root);
  const { topics } = loadFacts(join(base, FACTS_DIR));
  const due = dueItems(topics, { today, staleDays, soonDays });
  const usage = due.length > 0 ? tokenUsage(base, topics) : new Map();
  const facts = due.map((d) => ({ ...d, usedBy: usage.get(`${d.topic}.${d.key}`) ?? [] }));
  // A price list is never "checked long ago" here: only its own end date puts it on the list.
  const sheets = priceSheetTopic(base);
  const sheetsDue = sheets ? dueItems(new Map([[PRICE_SHEETS_TOPIC, sheets]]), { today, staleDays: Number.POSITIVE_INFINITY, soonDays: SHEET_SOON_DAYS }) : [];
  const priceSheets = sheetsDue.map((d) => ({ ...d, usedBy: [campusPageOf(base, d.key)].filter(Boolean) }));
  return [...facts, ...priceSheets].sort((a, b) => rank(a) - rank(b) || `${a.topic}.${a.key}`.localeCompare(`${b.topic}.${b.key}`));
}

const SEVERITY = { expired: 0, 'old-check': 1, 'expires-soon': 2 };
const rank = (d) => Math.min(...d.reasons.map((r) => SEVERITY[r.kind]));

const reasonText = (d) =>
  [
    d.reasons.some((r) => r.kind === 'old-check') ? `checked ${d.checked} (${d.ageDays} days ago)` : null,
    d.validUntil ? (d.daysLeft < 0 ? `validUntil ${d.validUntil} passed ${-d.daysLeft} days ago` : `validUntil ${d.validUntil} (${d.daysLeft} days left)`) : null,
  ]
    .filter(Boolean)
    .join('; ');

if (isMain(import.meta.url)) {
  const { flags } = parseArgs(process.argv.slice(2), { strings: ['root', 'today', 'days', 'soon'] });
  const num = (v) => (v === undefined ? undefined : Number(v));
  const due = dueReport({ root: flags.root, today: flags.today, staleDays: num(flags.days), soonDays: num(flags.soon) });
  if (flags.json) console.log(JSON.stringify(due, null, 2));
  else if (due.length === 0) console.log('facts:due: nothing is due');
  else {
    const width = Math.max(...due.map((d) => `${d.topic}.${d.key}`.length));
    console.log(`facts:due: ${due.length} item(s) need a person, most urgent first`);
    for (const d of due) {
      console.log(`${`${d.topic}.${d.key}`.padEnd(width)}  ${d.reasons.map((r) => r.kind).join('+')}  ${reasonText(d)}`);
      console.log(`${' '.repeat(width)}  open ${d.sourceUrl}`);
      console.log(`${' '.repeat(width)}  used by ${d.usedBy.length ? d.usedBy.join(', ') : 'no page token yet'}`);
    }
  }
}

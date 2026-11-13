// Builder-only helpers of the content engine jobs (server/builder/runner.mjs, job types engine-*): the list of open
// backlog topics the pick step may choose (computed here so the app never loads the pick code), and the approval edit
// that takes the "engine-review" flag off an engine page. No model call happens in this file: model steps run as
// child processes of the engine CLI (scripts/engine/cli.mjs) with GEMINI_API_KEY in their environment only.
// Plain JavaScript (the builder runs unbundled from the repo).
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import YAML from 'yaml';
import { BACKLOG_FILE, loadPickInputs, pickTopic } from '../../scripts/engine/pick.mjs';
import { pagePathFor, REVIEW_GAP } from '../../scripts/engine/publish.mjs';
import { loadSettings } from '../../scripts/engine/settings.mjs';
import { setMeta } from '../db.mjs';
import { joinDoc, setList, splitDoc } from './content.mjs';
import { META_ENGINE_TOPICS } from './engine-state.mjs';

export { pagePathFor, REVIEW_GAP };

/**
 * The open topics the pick step would accept, best first: `{ default, topics: [{ id, topic, type, path, volume,
 * traffic, rank }], skipped }`. `default` is what `pick` without --topic chooses. Each candidate is checked with the
 * pick step itself (pickTopic with that topic), so the list never offers a topic the step would refuse.
 */
export function openTopics(repo, { today, limit = 40, inputs = null, settings = null } = {}) {
  const pick = inputs ?? loadPickInputs(repo);
  const s = settings ?? loadSettings(repo);
  const ranked = [...pick.topics].sort((a, b) => a.rank - b.rank);
  const topics = [];
  let skipped = 0;
  for (const t of ranked) {
    if (topics.length >= limit) break;
    try {
      const { brief } = pickTopic({ ...pick, settings: s, topic: t.id, today });
      topics.push({ id: t.id, topic: brief.display ?? t.topic, type: brief.type, path: brief.path, volume: brief.volume ?? 0, traffic: brief.competitorTraffic ?? 0, rank: brief.backlogRank ?? t.rank });
    } catch {
      skipped++;
    }
  }
  return { default: topics[0]?.id ?? null, topics, skipped };
}

/** Recomputes the open topics into the meta table (META_ENGINE_TOPICS). Never throws; an error is stored instead. */
export function refreshTopics(db, repo, { now = new Date(), head = null } = {}) {
  const at = now.toISOString();
  let value;
  if (!existsSync(join(repo, BACKLOG_FILE))) value = { at, head, error: `${BACKLOG_FILE} is not in the repo`, topics: [], default: null };
  else {
    try {
      value = { at, head, ...openTopics(repo, { today: at.slice(0, 10) }) };
    } catch (err) {
      value = { at, head, error: String(err?.message ?? err).slice(0, 400), topics: [], default: null };
    }
  }
  setMeta(db, META_ENGINE_TOPICS, JSON.stringify(value));
  return value;
}

/** The page text without the "engine-review" flag (the person's approval), or null when the flag is not there. */
export function approvedPageText(text) {
  const doc = splitDoc(text);
  if (!doc) throw new Error('the page has no frontmatter');
  const data = YAML.parse(doc.fm) ?? {};
  const gaps = Array.isArray(data.dataGaps) ? data.dataGaps.map(String) : [];
  if (!gaps.includes(REVIEW_GAP)) return null;
  const fm = setList(doc.fm, 'dataGaps', gaps.filter((g) => g !== REVIEW_GAP));
  return joinDoc(fm, doc.body, doc.eol);
}

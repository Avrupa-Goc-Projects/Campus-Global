// Engine settings that shape the output (engine v2): src/data/engine/settings.json, tracked, changed only by a commit.
//
//   { "types": ["country-guide", "city-guide", "university-profile", "program", "exam", "fresh"], "blockedTopics": [],
//     "models": { "writer": "gemini-3.8-flash", "outline": "gemini-3.5-flash-lite", "research": "gemini-3.5-flash-lite",
//                 "verifier": "gemini-3.5-flash-lite" },
//     "companySentence": "" }
//
// Operational settings (enabled, monthly new-page cap, per-run cap) live in the SQLite ledger (scripts/engine/ledger.mjs)
// and are merged in by the CLI. There is no publishing mode any more: every page the engine writes waits for a person
// (dataGaps ["engine-review"]). A missing file means the defaults. Unknown keys and bad values are refused with every
// problem named, so a typo (or an old `mode: "auto"`) never silently changes what the engine does.
// Models are exact ids from the live model list, never `-latest` aliases (scripts/engine/models.mjs).
// `companySentence` is the one owner-approved sentence the engine may print about Campus Global; empty means the
// page says nothing about the company (the verify step rejects any other statement about it).
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DEFAULT_MODELS, validateModelId } from './models.mjs';
import { StepStop, hasEmDash } from './util.mjs';

export const SETTINGS_FILE = 'src/data/engine/settings.json';

export const DEFAULT_SETTINGS = Object.freeze({
  types: ['country-guide', 'city-guide', 'university-profile', 'program', 'exam', 'fresh'],
  blockedTopics: [],
  models: { ...DEFAULT_MODELS },
  companySentence: '',
});

/** Keys that moved out of the tracked file, with where they went (a clear message instead of "unknown key"). */
const MOVED = {
  mode: 'was removed: the engine has no auto mode, every page waits for a person (dataGaps ["engine-review"])',
  enabled: 'moved to the ledger (npm run engine -- settings --set enabled=false)',
  dailyLimit: 'was replaced by the monthly new-page cap in the ledger (npm run engine -- settings --set monthlyNewPageCap=4)',
  maxUsdPerRun: 'moved to the ledger (npm run engine -- settings --set maxUsdPerRun=1)',
};

/**
 * Backlog types the engine may write (the types that carry the open competitor traffic). School pages, price pages and
 * domestic topics are never produced by the engine: their types are not on this list and the pick step refuses them.
 */
export const ENGINE_TYPES = ['country-guide', 'city-guide', 'university-profile', 'program', 'exam', 'fresh'];
export const ALLOWED_TYPES = ENGINE_TYPES;
export const MODEL_ROLES = Object.keys(DEFAULT_MODELS);

export class SettingsError extends Error {
  constructor(problems) {
    super(`${SETTINGS_FILE} is not valid:\n- ${problems.join('\n- ')}`);
    this.name = 'SettingsError';
    this.problems = problems;
  }
}

const isPlainObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

/** Reads and validates the tracked settings of the repository at `root`. Returns a fresh object (never the frozen default). */
export function loadSettings(root = process.cwd()) {
  const file = join(root, SETTINGS_FILE);
  let given = {};
  if (existsSync(file)) {
    try {
      given = JSON.parse(readFileSync(file, 'utf8'));
    } catch (e) {
      throw new SettingsError([`not valid JSON (${e.message})`]);
    }
    if (!isPlainObject(given)) throw new SettingsError(['the top level must be a JSON object']);
  }
  const problems = [];
  const known = new Set(Object.keys(DEFAULT_SETTINGS));
  for (const k of Object.keys(given)) {
    if (k in MOVED) problems.push(`"${k}" ${MOVED[k]}`);
    else if (!known.has(k)) problems.push(`unknown key "${k}" (allowed: ${[...known].join(', ')})`);
  }

  const settings = {
    ...structuredClone(DEFAULT_SETTINGS),
    ...Object.fromEntries(Object.entries(given).filter(([k]) => known.has(k) && k !== 'models')),
    models: { ...DEFAULT_SETTINGS.models },
  };
  if (given.models !== undefined) {
    if (!isPlainObject(given.models)) problems.push(`models must be an object { ${MODEL_ROLES.join(', ')} }`);
    else {
      for (const k of Object.keys(given.models)) {
        if (!MODEL_ROLES.includes(k)) problems.push(`unknown models key "${k}" (allowed: ${MODEL_ROLES.join(', ')})`);
        else settings.models[k] = given.models[k];
      }
    }
  }

  if (!Array.isArray(settings.types) || settings.types.length === 0 || !settings.types.every((t) => ALLOWED_TYPES.includes(t))) {
    problems.push(`types must be a non-empty list of: ${ALLOWED_TYPES.join(', ')} (school, price and domestic topics are not written by the engine)`);
  }
  if (!Array.isArray(settings.blockedTopics) || !settings.blockedTopics.every((t) => typeof t === 'string' && t.trim() !== '')) problems.push('blockedTopics must be a list of non-empty strings (cluster ids or primary terms)');
  for (const [k, v] of Object.entries(settings.models)) for (const p of validateModelId(v)) problems.push(`models.${k} ${p}`);
  if (settings.models.writer === settings.models.verifier) problems.push('models.writer and models.verifier must be different models, so that the check stays independent');
  if (typeof settings.companySentence !== 'string') problems.push('companySentence must be a string (empty means: say nothing about the company)');
  else if (hasEmDash(settings.companySentence)) problems.push('companySentence must not contain the em-dash character');

  if (problems.length) throw new SettingsError(problems);
  return settings;
}

/** Every step calls this first: the ledger's `enabled: false` (merged into the settings by the CLI) stops the engine. */
export function assertEnabled(settings) {
  if (settings?.enabled === false) throw new StepStop('settings', 'the engine is switched off: operational setting "enabled" is false in the ledger (npm run engine -- settings --set enabled=true)');
}

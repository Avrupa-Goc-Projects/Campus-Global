import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DEFAULT_SETTINGS, SETTINGS_FILE, SettingsError, assertEnabled, loadSettings } from '../engine/settings.mjs';
import { StepStop } from '../engine/util.mjs';

const REPO = fileURLToPath(new URL('../..', import.meta.url));

function root(settings) {
  const dir = mkdtempSync(join(tmpdir(), 'cg-set-'));
  if (settings !== undefined) {
    mkdirSync(dirname(join(dir, SETTINGS_FILE)), { recursive: true });
    writeFileSync(join(dir, SETTINGS_FILE), typeof settings === 'string' ? settings : JSON.stringify(settings));
  }
  return dir;
}

test('a missing settings file gives the documented defaults: pinned models, no mode, no operational keys', () => {
  const s = loadSettings(root());
  assert.deepEqual(s, DEFAULT_SETTINGS);
  assert.deepEqual(s.types, ['country-guide', 'city-guide', 'university-profile', 'program', 'exam', 'fresh']);
  assert.deepEqual(s.blockedTopics, []);
  assert.deepEqual(s.models, { writer: 'gemini-3.8-flash', outline: 'gemini-3.5-flash-lite', research: 'gemini-3.5-flash-lite', verifier: 'gemini-3.5-flash-lite' });
  assert.equal(s.companySentence, '');
  for (const gone of ['mode', 'enabled', 'dailyLimit', 'maxUsdPerRun']) assert.equal(gone in s, false, gone);
});

test('a partial file is merged over the defaults', () => {
  const s = loadSettings(root({ blockedTopics: ['til'], models: { writer: 'gemini-3.1-pro-preview' } }));
  assert.deepEqual(s.blockedTopics, ['til']);
  assert.equal(s.models.writer, 'gemini-3.1-pro-preview');
  assert.equal(s.models.verifier, 'gemini-3.5-flash-lite');
});

test('auto mode is gone: "mode" in the tracked file is refused with the reason, and so are the moved operational keys', () => {
  assert.throws(() => loadSettings(root({ mode: 'auto' })), (e) => e instanceof SettingsError && /no auto mode/.test(e.message));
  assert.throws(() => loadSettings(root({ mode: 'approval' })), (e) => e instanceof SettingsError && /mode/.test(e.message));
  assert.throws(
    () => loadSettings(root({ enabled: false, dailyLimit: 3, maxUsdPerRun: 1 })),
    (e) => e instanceof SettingsError && /enabled.*ledger/.test(e.message) && /dailyLimit.*monthly new-page cap/.test(e.message) && /maxUsdPerRun.*ledger/.test(e.message),
  );
});

test('model ids must be pinned: a -latest alias or an id without a price is refused', () => {
  assert.throws(() => loadSettings(root({ models: { writer: 'gemini-flash-latest' } })), (e) => e instanceof SettingsError && /alias/.test(e.message));
  assert.throws(() => loadSettings(root({ models: { outline: 'gemini-9-ultra' } })), (e) => e instanceof SettingsError && /no price/.test(e.message));
  assert.throws(() => loadSettings(root({ models: { critic: 'gemini-3.8-flash' } })), (e) => e instanceof SettingsError && /unknown models key/.test(e.message));
});

test('invalid values are refused with every problem named', () => {
  assert.throws(
    () => loadSettings(root({ types: ['school'], colour: 'red', blockedTopics: [''] })),
    (e) => e instanceof SettingsError && /types/.test(e.message) && /colour/.test(e.message) && /blockedTopics/.test(e.message),
  );
  assert.throws(() => loadSettings(root('{ not json')), (e) => e instanceof SettingsError && /not valid JSON/.test(e.message));
});

test('the writer and the verifier must be different models', () => {
  assert.throws(() => loadSettings(root({ models: { writer: 'gemini-3.5-flash-lite', verifier: 'gemini-3.5-flash-lite' } })), (e) => e instanceof SettingsError && /different/.test(e.message));
});

test('a company sentence may not contain an em-dash', () => {
  assert.throws(() => loadSettings(root({ companySentence: `a ${String.fromCharCode(0x2014)} b` })), SettingsError);
});

test('enabled: false (merged in from the ledger) stops every step with a clear message', () => {
  assert.throws(() => assertEnabled({ ...loadSettings(root()), enabled: false }), (e) => e instanceof StepStop && /enabled/.test(e.message));
  assert.doesNotThrow(() => assertEnabled({ ...loadSettings(root()), enabled: true }));
});

test('the tracked settings file of the repository is valid and pins the v2 models', () => {
  const s = loadSettings(REPO);
  assert.equal(s.models.writer, 'gemini-3.8-flash');
  assert.equal(s.models.verifier, 'gemini-3.5-flash-lite');
  assert.equal('mode' in s, false);
});

test('types: the backlog types of the open traffic are allowed; school, price, domestic and the old guide type are refused', () => {
  assert.deepEqual(loadSettings(root({ types: ['city-guide', 'university-profile'] })).types, ['city-guide', 'university-profile']);
  for (const bad of [['language-school-list'], ['domestic'], ['university-list'], ['guide'], []]) {
    assert.throws(() => loadSettings(root({ types: bad })), /types must be a non-empty list/, JSON.stringify(bad));
  }
});

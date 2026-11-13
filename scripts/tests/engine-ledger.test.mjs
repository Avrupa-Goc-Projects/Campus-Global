// Engine v2: the SQLite ledger (monthly budget with a released reserve, per-run spend, operational settings, pages,
// review flags, model checks) and its use by the Gemini client.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { ENGINE_LIMIT_USD, MONTHLY_CAP_USD, MonthlyBudgetError, OPERATIONAL_DEFAULTS, RESERVE_USD, SCHEMA_VERSION, monthOf, openLedger, parseOperational } from '../engine/ledger.mjs';
import { createClient } from '../engine/gemini.mjs';
import { geminiReply } from './engine-fixtures.mjs';

const at = (iso) => () => new Date(iso);
const call = (over = {}) => ({ runId: 'r1', step: 'write', model: 'gemini-3.8-flash', modelVersion: 'gemini-3.8-flash', tokens: { prompt: 1000, output: 100, thoughts: 50, toolUse: 0 }, costUsd: 1, worstCaseUsd: 2, durationMs: 10, ...over });

test('the budget numbers: cap 20, reserve 4, the engine stops itself at 16', () => {
  assert.equal(MONTHLY_CAP_USD, 20);
  assert.equal(RESERVE_USD, 4);
  assert.equal(ENGINE_LIMIT_USD, 16);
});

test('months are Istanbul calendar months', () => {
  assert.equal(monthOf(new Date('2026-11-30T21:30:00Z')), '2026-12');
  assert.equal(monthOf(new Date('2026-11-30T20:30:00Z')), '2026-11');
});

test('a call is refused when month-to-date plus its worst case would pass USD 16; the reserve needs --release-reserve', () => {
  const l = openLedger(':memory:', { now: at('2026-11-12T10:00:00Z') });
  l.recordCall(call({ costUsd: 15.5 }));
  assert.doesNotThrow(() => l.assertBudget(0.4));
  assert.throws(() => l.assertBudget(0.6), (e) => e instanceof MonthlyBudgetError && /USD 16/.test(e.message) && /--release-reserve/.test(e.message));
  assert.equal(l.assertBudget(0.6, { releaseReserve: true }).reserve, true);
  l.recordCall(call({ costUsd: 4.2 }));
  assert.throws(() => l.assertBudget(0.5, { releaseReserve: true }), (e) => e instanceof MonthlyBudgetError && /cap of USD 20/.test(e.message));
  l.close();
});

test('spend of earlier months does not count; per-run spend sums one run id', () => {
  let now = new Date('2026-10-31T12:00:00Z');
  const l = openLedger(':memory:', { now: () => now });
  l.recordCall(call({ costUsd: 15.9, runId: 'old' }));
  now = new Date('2026-11-02T12:00:00Z');
  assert.equal(l.monthToDate(), 0);
  assert.doesNotThrow(() => l.assertBudget(10));
  l.recordCall(call({ costUsd: 0.25, runId: 'r2' }));
  l.recordCall(call({ costUsd: 0.5, runId: 'r2' }));
  assert.equal(l.runSpend('r2'), 0.75);
  assert.equal(l.report().spent, 0.75);
  assert.equal(l.report().rows[0].calls, 2);
  l.close();
});

test('operational settings: defaults, validation, persisted across opens', () => {
  const file = join(mkdtempSync(join(tmpdir(), 'cg-ledger-')), '.engine', 'engine.db');
  const l = openLedger(file);
  assert.deepEqual(l.getSettings(), OPERATIONAL_DEFAULTS);
  assert.equal(OPERATIONAL_DEFAULTS.monthlyNewPageCap, 4);
  assert.throws(() => l.setSetting('monthlyNewPageCap', 11), /0 to 10/);
  assert.throws(() => l.setSetting('enabled', 'no'), /true or false/);
  assert.throws(() => l.setSetting('mode', 'auto'), /unknown operational setting/);
  assert.throws(() => l.setSetting('maxUsdPerRun', 0), /above 0/);
  l.setSetting('enabled', parseOperational('enabled', 'false'));
  l.setSetting('monthlyNewPageCap', parseOperational('monthlyNewPageCap', '10'));
  l.close();
  const again = openLedger(file);
  assert.deepEqual(again.getSettings(), { ...OPERATIONAL_DEFAULTS, enabled: false, monthlyNewPageCap: 10 });
  again.close();
});

test('the schema is documented by its version and readable by a plain SQLite reader (the panel)', () => {
  const file = join(mkdtempSync(join(tmpdir(), 'cg-ledger-')), 'engine.db');
  const l = openLedger(file, { now: at('2026-11-12T10:00:00Z') });
  l.recordCall(call());
  l.recordPage({ action: 'publish', path: '/rehber/x/', runId: 'r1', commit: 'abc', registerId: 'R900' });
  l.addFlags('r1', '/rehber/x/', [{ sentence: 'S.', sourceIndex: 1, sourceUrl: 'https://www.gov.ie/a', excerpt: 'E', votes: [{ verdict: 'SUPPORTED' }, { verdict: 'NOT_FOUND' }] }]);
  l.recordModelCheck({ ok: false, ids: ['a', 'b'], missing: ['b'] });
  l.close();
  const db = new DatabaseSync(file, { readOnly: true });
  assert.equal(db.prepare("SELECT value FROM meta WHERE key = 'schema_version'").get().value, String(SCHEMA_VERSION));
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM calls').get().n, 1);
  assert.equal(db.prepare('SELECT month FROM pages').get().month, '2026-11');
  assert.deepEqual(JSON.parse(db.prepare('SELECT votes FROM review_flags').get().votes).map((v) => v.verdict), ['SUPPORTED', 'NOT_FOUND']);
  db.close();
  const reopened = openLedger(file);
  assert.deepEqual(reopened.lastModelCheck().missing, ['b']);
  assert.equal(reopened.openFlags('/rehber/x/').length, 1);
  assert.equal(reopened.newPagesThisMonth('2026-11'), 1);
  reopened.close();
});

test('the Gemini client asks the ledger before a call and records the call at Standard prices', async () => {
  const l = openLedger(':memory:', { now: at('2026-11-12T10:00:00Z') });
  const fetch = async () => geminiReply('ok', 'gemini-3.5-flash-lite');
  const c = createClient({ apiKey: 'TESTKEY-not-real', fetch, sleep: async () => {}, runId: 'r9', now: at('2026-11-12T10:00:00Z'), ledger: l });
  const r = await c.generate({ step: 'outline', alias: 'gemini-3.5-flash-lite', prompt: 'p', maxOutputTokens: 1000 });
  // 2000 prompt tokens at 0.30 and 300 + 200 output tokens at 2.50 per million
  assert.equal(Number(r.costUsd.toFixed(6)), 0.00185);
  const row = l.db.prepare('SELECT * FROM calls').get();
  assert.equal(row.run_id, 'r9');
  assert.equal(row.model, 'gemini-3.5-flash-lite');
  assert.equal(row.thoughts_tokens, 200);
  assert.ok(row.worst_case_usd > row.cost_usd);
  l.recordCall(call({ costUsd: 15.999 }));
  let asked = 0;
  const c2 = createClient({ apiKey: 'TESTKEY-not-real', fetch: async () => (asked++, geminiReply('ok')), sleep: async () => {}, runId: 'r10', now: at('2026-11-12T10:00:00Z'), ledger: l });
  await assert.rejects(() => c2.generate({ step: 'write', alias: 'gemini-3.8-flash', prompt: 'p', maxOutputTokens: 32000, thinking: { thinkingLevel: 'medium' } }), MonthlyBudgetError);
  assert.equal(asked, 0, 'a refused call never reaches the API');
  const c3 = createClient({ apiKey: 'TESTKEY-not-real', fetch: async () => geminiReply('ok'), sleep: async () => {}, runId: 'r10', now: at('2026-11-12T10:00:00Z'), ledger: l, releaseReserve: true });
  await c3.generate({ step: 'write', alias: 'gemini-3.8-flash', prompt: 'p', maxOutputTokens: 32000, thinking: { thinkingLevel: 'medium' } });
  assert.equal(l.db.prepare('SELECT reserve FROM calls ORDER BY id DESC LIMIT 1').get().reserve, 1);
  l.close();
});

test('resolveFlags closes the open review flags of one run with the person decision; other runs stay open', () => {
  const l = openLedger(':memory:', { now: at('2026-11-12T10:00:00Z') });
  const flag = { sentence: 'S.', sourceIndex: 1, votes: [{ verdict: 'SUPPORTED' }, { verdict: 'NOT_FOUND' }] };
  l.addFlags('r1', '/rehber/x/', [flag, { ...flag, sentence: 'T.' }]);
  l.addFlags('r2', '/rehber/y/', [flag]);
  assert.equal(l.resolveFlags('r1', 'approved by Ayşe'), 2);
  assert.equal(l.openFlags().length, 1);
  assert.equal(l.openFlags()[0].run_id, 'r2');
  const closed = l.db.prepare('SELECT resolved_at, resolution FROM review_flags WHERE run_id = ?').all('r1');
  assert.deepEqual(closed.map((r) => r.resolution), ['approved by Ayşe', 'approved by Ayşe']);
  assert.equal(closed[0].resolved_at, '2026-11-12T10:00:00.000Z');
  assert.equal(l.resolveFlags('r1', 'again'), 0, 'already resolved flags are not touched');
  l.close();
});

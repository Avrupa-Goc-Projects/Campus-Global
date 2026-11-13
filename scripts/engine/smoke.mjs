// engine:smoke: one small real Gemini call (opt-in; run by a person with the key in the environment). It prints which
// model the alias was served by, the token counts and the cost, so a changed alias or price is noticed early.
//
//   set -a; . ./.env; set +a; npm run engine:smoke
import { createClient } from './gemini.mjs';
import { loadSettings } from './settings.mjs';
import { isMain } from '../lib/common.mjs';

export async function runSmoke({ client, alias, out = console.log }) {
  const r = await client.generate({ step: 'smoke', alias, prompt: 'Reply with the single word: ok', maxOutputTokens: 1000 });
  out(`smoke: ${alias} -> ${r.modelVersion}`);
  out(`answer: ${r.text.trim()}`);
  out(`tokens: prompt ${r.usage.promptTokens}, output ${r.usage.outputTokens}, thoughts ${r.usage.thoughtsTokens}; ${r.durationMs} ms; cost USD ${r.costUsd.toFixed(6)}`);
  return 0;
}

if (isMain(import.meta.url)) {
  if (!process.env.GEMINI_API_KEY) {
    console.error('engine:smoke needs GEMINI_API_KEY in the environment (the repo-root .env is git-ignored): set -a; . ./.env; set +a');
    process.exit(2);
  }
  const settings = loadSettings(process.cwd());
  const client = createClient({ apiKey: process.env.GEMINI_API_KEY, runId: 'smoke', maxUsd: 0.05, logPath: '.engine/log.jsonl' });
  runSmoke({ client, alias: settings.models.verifier }).then(process.exit, (e) => {
    console.error(`engine:smoke failed: ${e.message}`);
    process.exit(1);
  });
}

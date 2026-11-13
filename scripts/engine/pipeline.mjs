// The whole pipeline in order: pick, outline, research, write, verify, publish (seo-engine plan 3, decision 1; the
// outline step was added in the engine-quality pass).
// Every step is a function over the files of the step before; this module only sequences them, keeps the run status
// current and applies the guards that belong to a whole run (engine switched off, monthly new-page cap, a pinned model
// that the last models check found gone).
import { DEFAULT_MONTHLY_CAP, newPagesThisMonth } from './publish.mjs';
import { setStatus, stepFailure } from './runs.mjs';
import { assertEnabled } from './settings.mjs';
import { StepStop, defaultSpawn } from './util.mjs';

export const PIPELINE = ['outline', 'research', 'write', 'verify', 'publish'];

/** Stops when the last weekly models check found a pinned model gone (the engine never switches models by itself). */
export function assertModelsPresent(ledger) {
  const last = ledger?.lastModelCheck?.();
  if (last && !last.ok) throw new StepStop('models', `the last models check (${last.ts}) found pinned model(s) gone: ${last.missing.join(', ')}. Pick a replacement by hand in src/data/engine/settings.json (and its price in scripts/engine/prices.mjs), rerun the three pilot topics, then run \`npm run engine -- models\` again`);
}

/**
 * `steps`: { pick({ topic, type }) -> { brief, paths }, outline(ctx), research(ctx), write(ctx), verify(ctx), publish(ctx) } where
 * ctx collects the results so far ({ brief, paths, outline, research, write, verify }). Returns the ctx. A StepStop (or any error) is recorded
 * in status.json and rethrown; later steps never start.
 */
export async function runPipeline({ steps, root, settings, topic, type, today, spawn = defaultSpawn, ledger = null, countPages = newPagesThisMonth, onStep = () => {} }) {
  assertEnabled(settings);
  assertModelsPresent(ledger);
  const cap = settings.monthlyNewPageCap ?? DEFAULT_MONTHLY_CAP;
  const made = countPages({ ledger, root, today, spawn });
  if (made >= cap) throw new StepStop('run', `monthly new-page cap reached: ${made} page(s) published this month, the cap is ${cap}`);

  onStep('pick', 'start');
  const { brief, paths, ...rest } = await steps.pick({ topic, type });
  setStatus(paths, { step: 'pick', state: 'running' });
  const ctx = { brief, paths, ...rest };
  onStep('pick', 'done', ctx);

  for (const name of PIPELINE) {
    setStatus(paths, { step: name, state: 'running' });
    onStep(name, 'start');
    try {
      ctx[name] = await steps[name](ctx);
    } catch (e) {
      setStatus(paths, stepFailure(e) ?? { step: name, state: 'stopped', message: e.message });
      throw e;
    }
    onStep(name, 'done', ctx[name]);
  }
  setStatus(paths, { step: 'publish', state: 'done', commit: ctx.publish?.commit });
  return ctx;
}

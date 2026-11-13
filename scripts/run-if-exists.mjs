// Runs `node <script> [args...]` when the script exists. Otherwise prints a notice and exits 0,
// so `npm run verify` works while later work packages (WP-16, WP-18) are not landed yet.
// With RUN_STRICT=1 (used by deploy:prod) a missing script is a failure instead.
import { existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

const [script, ...args] = process.argv.slice(2);
if (!script) {
  console.error('usage: node scripts/run-if-exists.mjs <script.mjs> [args...]');
  process.exit(2);
}
if (!existsSync(script)) {
  if (process.env.RUN_STRICT === '1') {
    console.error(`FAIL ${script}: script missing (RUN_STRICT=1)`);
    process.exit(1);
  }
  console.log(`SKIP ${script}: not implemented yet (owned by a later work package)`);
  process.exit(0);
}
const res = spawnSync(process.execPath, [script, ...args], { stdio: 'inherit' });
process.exit(res.status ?? 1);

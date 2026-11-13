// Switches `current` back to an earlier release (atomic symlink). Default: the release before the live one.
//   node server/ops/rollback.mjs --home /srv/campusglobal/web [--to 20261112-101500] [--list]
// Then restart the app and reload the web server (deploy/rollback.sh does all three).
import { readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { currentRelease, switchCurrent } from './build-site.mjs';

const arg = (name, def) => {
  const i = process.argv.indexOf(name);
  return i === -1 ? def : process.argv[i + 1];
};
const home = resolve(arg('--home', process.env.CG_HOME ? `${process.env.CG_HOME}/web` : '/srv/campusglobal/web'));
const releases = readdirSync(join(home, 'releases')).filter((n) => /^\d{8}-\d{6}$/.test(n)).sort();
const live = currentRelease(home);

if (process.argv.includes('--list')) {
  for (const r of releases) console.log(`${r === live ? '*' : ' '} ${r}`);
  process.exit(0);
}

const wanted = arg('--to', null);
const target = wanted ?? releases[releases.indexOf(live) - 1];
if (!target || !releases.includes(target)) {
  console.error(`FAIL rollback: no release to go back to (live: ${live ?? 'none'}, available: ${releases.join(', ') || 'none'})`);
  process.exit(1);
}
switchCurrent(home, target);
console.log(`OK rollback: current -> releases/${target} (was ${live ?? 'none'})`);

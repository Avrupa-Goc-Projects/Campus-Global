// Releases in <web home>/releases/<YYYYMMDD-HHMMSS>/ (made by server/ops/build-site.mjs) and the live one
// (<web home>/current, a symlink). Read-only helpers for the panel; the builder switches releases.
import { existsSync, readdirSync, readFileSync, readlinkSync } from 'node:fs';
import { join } from 'node:path';

export const RELEASE_RE = /^\d{8}-\d{6}$/;

export function liveRelease(home) {
  try {
    return readlinkSync(join(home, 'current')).split('/').pop();
  } catch {
    return null;
  }
}

/** Releases newest first: `[{ release, live, info }]`, `info` = RELEASE.json or null. */
export function listReleases(home) {
  const dir = join(home ?? '', 'releases');
  if (!home || !existsSync(dir)) return [];
  const live = liveRelease(home);
  return readdirSync(dir)
    .filter((n) => RELEASE_RE.test(n))
    .sort()
    .reverse()
    .map((name) => {
      let info = null;
      try {
        info = JSON.parse(readFileSync(join(dir, name, 'RELEASE.json'), 'utf8'));
      } catch {
        /* a release without RELEASE.json is still listed */
      }
      return { release: name, live: name === live, info };
    });
}

import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { site } from './helpers.mjs';

const SCRIPTS = fileURLToPath(new URL('../', import.meta.url));
const { NODE_TEST_CONTEXT, ...ENV } = process.env;
const cli = (name, s, ...extra) =>
  spawnSync(process.execPath, [join(SCRIPTS, name), s.dist, '--env', 'production', '--root', s.root, ...extra], { encoding: 'utf8', env: ENV });

for (const name of ['check-seo', 'check-jsonld', 'check-links', 'check-placeholders']) {
  test(`${name}.mjs CLI: exit 0 and an OK line on the passing site`, () => {
    const r = cli(`${name}.mjs`, site());
    assert.equal(r.status, 0, r.stdout + r.stderr);
    assert.match(r.stdout, new RegExp(`^OK ${name}: `, 'm'));
  });
}

const BROKEN = { 'check-seo': 'seo-lang', 'check-jsonld': 'jsonld-none', 'check-links': 'links-unresolved', 'check-placeholders': 'ph-gap-attr' };
for (const [name, overlay] of Object.entries(BROKEN)) {
  test(`${name}.mjs CLI: exit 1 and FAIL lines on ${overlay}`, () => {
    const r = cli(`${name}.mjs`, site(overlay));
    assert.equal(r.status, 1);
    assert.match(r.stdout, /^FAIL \S+: /m);
    assert.match(r.stdout, new RegExp(`^FAILED ${name}: `, 'm'));
  });
}

test('check CLIs fail on a dist with no html and reject a bad --env', () => {
  const empty = site();
  const r = spawnSync(process.execPath, [join(SCRIPTS, 'check-seo.mjs'), join(empty.root, 'nowhere'), '--env', 'production'], { encoding: 'utf8', env: ENV });
  assert.equal(r.status, 1);
  assert.match(r.stdout, /no \.html files found/);
  const bad = spawnSync(process.execPath, [join(SCRIPTS, 'check-seo.mjs'), empty.dist, '--env', 'staging'], { encoding: 'utf8', env: ENV });
  assert.notEqual(bad.status, 0);
});

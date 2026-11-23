// scripts/lib/common.mjs htmlFiles(): the build checks walk every page, but a Search Console ownership file
// (public/google<hex>.html, one text line) is not a page and crashed check-seo (no <html lang>).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { htmlFiles } from '../lib/common.mjs';

test('htmlFiles skips root Search Console verification files and keeps real pages', () => {
  const dist = mkdtempSync(join(tmpdir(), 'cg-html-'));
  mkdirSync(join(dist, 'rehber'), { recursive: true });
  writeFileSync(join(dist, 'index.html'), '<!doctype html><html lang="tr"></html>');
  writeFileSync(join(dist, 'rehber', 'index.html'), '<!doctype html><html lang="tr"></html>');
  writeFileSync(join(dist, '404.html'), '<!doctype html><html lang="tr"></html>');
  writeFileSync(join(dist, 'google8a2cf21918ad99a6.html'), 'google-site-verification: google8a2cf21918ad99a6.html');
  const paths = htmlFiles(dist).map((f) => f.path).sort();
  assert.deepEqual(paths, ['/', '/404.html', '/rehber/']);
  rmSync(dist, { recursive: true });
});

// Content-clusters prep (plan 30 sections 4.4 and 6.1): gated content links, supportingTerms parsing,
// the register file shape.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { internalPagePath, unwrapGatedLinks } from '../../src/lib/gated-links.mjs';
import { parseFrontmatter } from '../lib/routes.mjs';

const ROOT = fileURLToPath(new URL('../..', import.meta.url));

test('internalPagePath keeps internal page links only', () => {
  assert.equal(internalPagePath('/universite/italya/#tip'), '/universite/italya/');
  assert.equal(internalPagePath('/a/b/?x=1'), '/a/b/');
  assert.equal(internalPagePath('https://example.org/a/'), null);
  assert.equal(internalPagePath('//cdn.example.org/a/'), null);
  assert.equal(internalPagePath('/favicon.svg'), null);
  assert.equal(internalPagePath('#faq'), null);
});

test('unwrapGatedLinks unwraps planned unbuilt links inside .prose-cg only', () => {
  const html = [
    '<nav><a href="/planned/">nav</a></nav>',
    '<div class="prose-cg"><p>See <a href="/planned/">the planned page</a>, <a href="/built/">built</a>,',
    ' <a href="/typo/">typo</a> and <a href="https://x.org/">out</a>.</p><div><a href="/planned/#x">deep</a></div></div>',
    '<footer><a href="/planned/">foot</a></footer>',
  ].join('');
  const built = new Set(['/built/']);
  const planned = new Set(['/planned/', '/built/']);
  const res = unwrapGatedLinks(html, (p) => built.has(p), (p) => planned.has(p));
  assert.deepEqual(res.removed, ['/planned/', '/planned/']);
  assert.match(res.html, /See the planned page, <a href="\/built\/">built<\/a>/);
  assert.match(res.html, /<a href="\/typo\/">typo<\/a>/); // typos stay, check-links fails on them
  assert.match(res.html, /<div>deep<\/div>/);
  assert.match(res.html, /<nav><a href="\/planned\/">nav<\/a><\/nav>/); // chrome untouched
  assert.match(res.html, /<footer><a href="\/planned\/">foot<\/a><\/footer>/);
});

test('unwrapGatedLinks handles extra classes and several prose regions', () => {
  const html = '<div class="prose-cg max-w-[46rem]"><a href="/p/">a</a></div><p><a href="/p/">b</a></p><div class="prose-cg"><a href="/p/">c</a></div>';
  const res = unwrapGatedLinks(html, () => false, () => true);
  assert.equal(res.removed.length, 2);
  assert.equal(res.html, '<div class="prose-cg max-w-[46rem]">a</div><p><a href="/p/">b</a></p><div class="prose-cg">c</div>');
});

test('parseFrontmatter reads supportingTerms in flow and block style', () => {
  const flow = parseFrontmatter('---\npath: /a/\nsupportingTerms: ["imat sınavı", \'imat 2026\']\n---\n');
  assert.deepEqual(flow.supportingTerms, ['imat sınavı', 'imat 2026']);
  const block = parseFrontmatter('---\npath: /a/\nsupportingTerms:\n  - "italya tıp"\n  - italya tıp fakültesi\nupdatedDate: 2026-11-04\n---\n');
  assert.deepEqual(block.supportingTerms, ['italya tıp', 'italya tıp fakültesi']);
  assert.deepEqual(parseFrontmatter('---\npath: /a/\n---\n').supportingTerms, []);
});

test('register.json rows are unique, well formed and cover the priority countries', () => {
  const rows = JSON.parse(readFileSync(`${ROOT}/src/data/register.json`, 'utf8'));
  assert.ok(rows.length > 200);
  const paths = new Set();
  const heads = new Set();
  for (const r of rows) {
    assert.match(r.id, /^R\d{3}$/);
    assert.match(r.path, /^\/([a-z0-9-]+\/)*$/, r.path);
    assert.ok(['exists', 'new', 'new-cond', 'legacy'].includes(r.status), `${r.id} status ${r.status}`);
    assert.ok(!paths.has(r.path), `duplicate path ${r.path}`);
    assert.ok(!heads.has(r.headTerm), `duplicate head ${r.headTerm}`);
    assert.ok(!r.headTerm.includes(String.fromCharCode(0x2014)));
    paths.add(r.path);
    heads.add(r.headTerm);
  }
  for (const c of ['italya', 'almanya', 'polonya', 'macaristan', 'cekya', 'ingiltere', 'amerika']) {
    assert.ok(paths.has(`/ulkeler/${c}/`), `pillar /ulkeler/${c}/ missing`);
  }
});

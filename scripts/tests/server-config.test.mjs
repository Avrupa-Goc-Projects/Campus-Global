// scripts/server-config.mjs: _redirects and _headers turned into Caddy, nginx and Apache config.
// The generated files were also run for real (Caddy 2.11.1, nginx 1.29.3, Apache 2.4.65 in Docker)
// against scripts/smoke-site.mjs; these tests pin the translation rules.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseHeaders, parseRedirects, renderApache, renderCaddy, renderNginx } from '../server-config.mjs';

const REDIRECTS = parseRedirects(['# generated', '/universite/hub/ /universite/ 301', '/universite/hub /universite/ 301', ''].join('\n'));
const HEADERS = parseHeaders(readFileSync(new URL('../../public/_headers', import.meta.url), 'utf8'));

test('parses the real public/_headers', () => {
  const all = HEADERS.find((r) => r.kind === 'all');
  assert.ok(all.headers.some(([n]) => n === 'X-Frame-Options'));
  assert.deepEqual(HEADERS.find((r) => r.pattern === '/tesekkurler/*'), { pattern: '/tesekkurler/*', kind: 'prefix', prefix: '/tesekkurler/', headers: [['X-Robots-Tag', 'noindex']] });
  assert.ok(HEADERS.some((r) => r.pattern === '/data/*'));
});

test('refuses dynamic redirect rules and odd characters (they would need a different translation)', () => {
  assert.throws(() => parseRedirects('/blog/* /x/:splat 301'), /dynamic/);
  assert.throws(() => parseRedirects('/a b 301'), /unexpected/);
  assert.throws(() => parseRedirects('/a/ /b/"; 301'), /unexpected/);
});

test('Caddy: 301 with the query kept, 307 trailing slash, noindex, app paths keep their own headers, real 404', () => {
  const c = renderCaddy({ redirects: REDIRECTS, headers: HEADERS });
  assert.match(c, /^redir \/universite\/hub\/ \/universite\/\{\?query\} 301$/m);
  assert.match(c, /^redir @cg_dir \{path\}\/\{\?query\} 307$/m);
  assert.match(c, /^redir @cg_index \{re\.cg_index\.1\}\{\?query\} 307$/m);
  assert.match(c, /^@cg_static not path \/api\/\* \/yonetim \/yonetim\/\*$/m);
  assert.match(c, /^@cg_h\d path \/tesekkurler\/ \/tesekkurler\/\*$/m);
  assert.match(c, /^handle_errors 404 \{$/m);
  assert.match(c, /^@cg_hidden path \/_redirects \/_headers \/_redirects-report\.md \/404\.html$/m);
});

test('nginx: exact-match redirects, no `if` inside locations, no duplicate locations', () => {
  const n = renderNginx({ redirects: REDIRECTS, headers: HEADERS, app: 'http://127.0.0.1:8787' });
  assert.match(n, /^location = \/universite\/hub\/ \{ return 301 \/universite\/\$is_args\$args; \}$/m);
  const locations = [...n.matchAll(/^location (.+?) \{/gm)].map((m) => m[1]);
  assert.equal(new Set(locations).size, locations.length, 'duplicate location');
  // `if` only at server level (before any location block that contains try_files).
  const firstLocation = n.indexOf('\nlocation / {');
  assert.ok(!/^\s+if \(/m.test(n.slice(firstLocation)), 'if inside a location');
  assert.match(n, /proxy_pass http:\/\/127\.0\.0\.1:8787;/);
  assert.match(n, /try_files \$\{uri\}index\.html \$uri =404;/);
});

test('Apache: mod_rewrite redirects keep the query, app paths are proxied', () => {
  const a = renderApache({ redirects: REDIRECTS, headers: HEADERS, app: 'http://127.0.0.1:8787', root: '/srv/campusglobal/web/current/site' });
  assert.match(a, /^RewriteRule "\^\/universite\/hub\/\$" "\/universite\/" \[R=301,L\]$/m);
  assert.match(a, /^ProxyPass "\/api\/" "http:\/\/127\.0\.0\.1:8787\/api\/"$/m);
  assert.match(a, /DirectorySlash Off/);
  assert.ok(!a.includes(String.fromCharCode(0x2014)));
});

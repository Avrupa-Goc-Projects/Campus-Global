import test from 'node:test';
import assert from 'node:assert/strict';
import { run } from '../check-jsonld.mjs';
import { lines, site, toPreview } from './helpers.mjs';

const check = (s, env = 'production') => lines(run(s.dist, { env }).rep);

test('check-jsonld passes the passing fixture site', () => {
  const r = check(site());
  assert.equal(r.code, 0, r.text);
  assert.match(r.text, /^OK check-jsonld:/m);
  assert.match(r.text, /WARN index\.html: Organization on "\/" has no sameAs/);
});

test('check-jsonld passes the same site as a preview build', () => {
  const s = site();
  toPreview(s.dist);
  assert.equal(check(s, 'preview').code, 0);
});

const CASES = [
  ['jsonld-parse', /universite\/index\.html: JSON-LD does not parse/],
  ['jsonld-two-graphs', /2 JSON-LD blocks, expected exactly 1 graph/],
  ['jsonld-none', /0 JSON-LD blocks, expected exactly 1 graph/],
  ['jsonld-no-webpage', /no #webpage node/],
  ['jsonld-webpage-id', /#webpage @id .* is not the page's own canonical/],
  ['jsonld-org-home-compact', /Organization on "\/" must be full: missing (telephone|email)/],
  ['jsonld-org-full-elsewhere', /Organization must be compact off the home page, has: telephone/],
  ['jsonld-aggregate-rating', /forbidden property "aggregateRating"/],
  ['jsonld-review-type', /forbidden type "Review"/],
  ['jsonld-potential-action', /forbidden property "potentialAction"/],
  ['jsonld-breadcrumb-position', /BreadcrumbList item 2 needs position, name and an absolute item/],
  ['jsonld-breadcrumb-relative', /BreadcrumbList item 1 needs position, name and an absolute item/],
  ['jsonld-breadcrumb-last', /last breadcrumb item .* is not the canonical/],
  ['jsonld-faq-invisible', /FAQ question 3 is not visible on the page/],
  ['jsonld-localbusiness', /LocalBusiness needs name \+ address/],
];
for (const [name, pattern] of CASES) {
  test(`check-jsonld fails: ${name}`, () => {
    const r = check(site(name));
    assert.equal(r.code, 1, r.text);
    assert.match(r.text, pattern);
  });
}

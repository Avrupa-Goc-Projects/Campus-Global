import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { EXACT_HOSTS, OFFICIAL_SUFFIXES, citedHosts, classifyUrl, createHostPolicy, hostOf, reviewList } from '../engine/official-hosts.mjs';

const REPO = fileURLToPath(new URL('../..', import.meta.url));

test('hostOf returns the lower-case host of an https URL and null for anything else', () => {
  assert.equal(hostOf('https://WWW.BMAS.de/DE/Arbeit/x.html?a=1#b'), 'www.bmas.de');
  assert.equal(hostOf('http://example.org/'), 'example.org');
  assert.equal(hostOf('ftp://example.org/'), null);
  assert.equal(hostOf('not a url'), null);
  assert.equal(hostOf(''), null);
});

test('government and EU suffixes are official: gov.uk, .gov.pl, .gov.tr, europa.eu, .gouv.fr, .gov', () => {
  for (const url of [
    'https://www.gov.uk/student-visa',
    'https://study.gov.pl/pl',
    'https://www.ua.gov.tr/x',
    'https://erasmus-plus.ec.europa.eu/programme-guide',
    'https://www.service-public.gouv.fr/x',
    'https://www.bmas.de/DE/Arbeit/Mindestlohn/mindestlohn.html',
    'https://www.travel.state.gov/content',
  ]) assert.equal(classifyUrl(url).official, true, url);
});

test('look-alike hosts are not official', () => {
  for (const url of [
    'https://gov.uk.evil.example/x',
    'https://notgov.uk/x',
    'https://europa.eu.example.com/x',
    'https://evil-bmas.de/x',
    'https://www.timeshighereducation.com/x',
    'https://rennert.com/x',
    'https://www.onedu.com.tr/x',
    'https://www.academix.com.tr/x',
  ]) assert.equal(classifyUrl(url).official, false, url);
});

test('a dropped host carries a reason and the list stays data: exact hosts and suffixes are plain arrays', () => {
  const r = classifyUrl('https://www.onedu.com.tr/x');
  assert.equal(r.official, false);
  assert.match(r.reason, /not on the official-host list/);
  assert.ok(Array.isArray(EXACT_HOSTS) && Array.isArray(OFFICIAL_SUFFIXES));
  assert.ok(EXACT_HOSTS.includes('www.daad.de'));
  assert.ok(EXACT_HOSTS.includes('www.ielts.org'));
});

test('national administration portals and statistics offices are on the list', () => {
  for (const url of ['https://www.service-public.fr/particuliers/vosdroits/F2300', 'https://www.insee.fr/fr/statistiques/1', 'https://travail-emploi.gouv.fr/x', 'https://www.destatis.de/DE/Themen/x']) {
    assert.equal(classifyUrl(url).official, true, url);
  }
  assert.equal(classifyUrl('https://service-public.fr.evil.example/').official, false);
});

test('official exam and scholarship bodies are on the list', () => {
  for (const url of ['https://www.daad.de/en/', 'https://www2.daad.de/x', 'https://www.ielts.org/x', 'https://www.ets.org/toefl', 'https://www.chevening.org/', 'https://www.testdaf.de/', 'https://www.ucas.com/x', 'https://www.fulbright.org.tr/x']) {
    assert.equal(classifyUrl(url).official, true, url);
  }
});

test('extra hosts can be added by a person in the policy (the list is extended, never bypassed per run)', () => {
  const policy = createHostPolicy({ extraHosts: ['www.example-exam.org'], extraSuffixes: ['.example-gov.test'] });
  assert.equal(policy.classify('https://www.example-exam.org/x').official, true);
  assert.equal(policy.classify('https://a.example-gov.test/x').official, true);
  assert.equal(policy.classify('https://other.example.org/x').official, false);
  assert.equal(classifyUrl('https://www.example-exam.org/x').official, false);
});

test('citedHosts reads the hosts of the sources already cited in the pages frontmatter', () => {
  const dir = mkdtempSync(join(tmpdir(), 'cg-hosts-'));
  const page = (name, body) => {
    const f = join(dir, 'src/content/pages', name);
    mkdirSync(dirname(f), { recursive: true });
    writeFileSync(f, body);
  };
  page('a.md', '---\npath: /a/\nsources:\n  - { name: "X kurumu", url: "https://www.kurum-x.example/a", accessed: 2026-11-10 }\n  - { name: "Y", url: "https://consistanbul.esteri.it/b", accessed: 2026-11-10 }\n---\nBody https://bodylink.example/z\n');
  page('b.md', '---\npath: /b/\nsources: []\n---\nBody\n');
  const hosts = citedHosts(dir);
  assert.deepEqual([...hosts].sort(), ['consistanbul.esteri.it', 'www.kurum-x.example']);
});

test('a cited host is not official just because a page cites it: it lands on the review list', () => {
  const dir = mkdtempSync(join(tmpdir(), 'cg-hosts-'));
  const f = join(dir, 'src/content/pages/a.md');
  mkdirSync(dirname(f), { recursive: true });
  writeFileSync(f, '---\npath: /a/\nsources:\n  - { name: "Kurum", url: "https://www.kurum-x.example/a", accessed: 2026-11-10 }\n  - { name: "BMAS", url: "https://www.bmas.de/x", accessed: 2026-11-10 }\n---\nBody\n');
  assert.deepEqual(reviewList(dir), ['www.kurum-x.example']);
});

test('every government, consular or EU host cited in the real pages is covered by the list; only other hosts need review', () => {
  const cited = [...citedHosts(REPO)];
  assert.ok(cited.length > 50, `expected many cited hosts, got ${cited.length}`);
  const review = reviewList(REPO);
  const officialLooking = review.filter((h) => /(^|\.)(gov|gouv|gob|esteri|diplo|europa|mfa|admin)\b|\.gov\./.test(h));
  assert.deepEqual(officialLooking, [], `official-looking hosts missing from the list: ${officialLooking.join(', ')}`);
  assert.ok(review.length < cited.length, 'the list must cover part of the cited hosts');
  assert.ok(EXACT_HOSTS.length + OFFICIAL_SUFFIXES.length < 160, 'the list stays small data');
});

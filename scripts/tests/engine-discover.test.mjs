// Engine v2: deterministic source discovery from the sources our own pages cite.
import test from 'node:test';
import assert from 'node:assert/strict';
import { answersMain, citedSources, discoverCandidates, hostCountry, hostFitsCountry, mentionsPlace, queryTerms, relatedPagesFor, termHits } from '../engine/discover.mjs';

const PAGE = `---
path: /ulkeler/irlanda/
country: irlanda
sources:
  - { name: "Irish Immigration, Stamp 2 work conditions", url: "https://www.irishimmigration.ie/my-situation-has-changed-since-i-arrived-in-ireland/stamp-2/", accessed: 2026-11-11 }
  - { name: "Atlas, prices", url: "https://atlaslanguageschool.com/course-fees/", accessed: 2026-11-11 }
  - { name: "Citizens Information, \\"minimum wage\\"", url: "https://www.citizensinformation.ie/en/employment/minimum-wage/", accessed: 2026-11-11 }
---
Body with a [link](https://www.gov.ie/not-a-source/).
`;

test('citedSources reads name and https URL of every frontmatter source, never links in the body', () => {
  const out = citedSources('/x', [{ path: '/ulkeler/irlanda/', file: 'p.md', country: 'irlanda' }], () => PAGE);
  assert.deepEqual(out.map((c) => c.url), ['https://www.irishimmigration.ie/my-situation-has-changed-since-i-arrived-in-ireland/stamp-2/', 'https://atlaslanguageschool.com/course-fees/', 'https://www.citizensinformation.ie/en/employment/minimum-wage/']);
  assert.equal(out[0].path, '/ulkeler/irlanda/');
});

test('relatedPagesFor: same country when the page has one, else the same URL family, plus the backlog related pages', () => {
  const pages = [
    { path: '/ulkeler/irlanda/', country: 'irlanda' },
    { path: '/dil-okullari/irlanda/dublin/', country: null },
    { path: '/ulkeler/almanya/', country: 'almanya' },
    { path: '/rehber/master-ne-demek/', country: null },
    { path: '/yuksek-lisans/', country: null },
  ];
  assert.deepEqual(relatedPagesFor({ path: '/ulkeler/irlanda/asgari-ucret/', country: 'irlanda' }, pages).map((p) => p.path), ['/ulkeler/irlanda/', '/dil-okullari/irlanda/dublin/']);
  assert.deepEqual(relatedPagesFor({ path: '/rehber/tezsiz-yuksek-lisans/', relatedPages: ['/yuksek-lisans/'] }, pages).map((p) => p.path), ['/rehber/master-ne-demek/', '/yuksek-lisans/']);
});

test('discoverCandidates keeps official hosts sharing a term with the topic, best match first', () => {
  const cited = citedSources('/x', [{ path: '/ulkeler/irlanda/', file: 'p.md', country: 'irlanda' }], () => PAGE);
  const brief = { country: 'irlanda', primary: 'irlanda asgari ücret', display: 'İrlanda’da asgari ücret', secondaries: [{ kw: 'irlanda saatlik ücret' }] };
  const outline = { researchQuestions: ['What is the national minimum wage in Ireland per hour?', 'How many hours may a student with Stamp 2 work?'] };
  const { terms, candidates } = discoverCandidates({ brief, outline, cited, classify: (u) => ({ official: !u.includes('atlas'), host: new URL(u).host }) });
  assert.ok(terms.includes('minimum') && terms.includes('stamp') && !terms.includes('what') && !terms.includes('student'));
  assert.deepEqual(candidates.map((c) => c.host).sort(), ['www.citizensinformation.ie', 'www.irishimmigration.ie']);
  assert.ok(candidates.find((c) => c.host === 'www.citizensinformation.ie').hits.includes('minimum'));
  assert.ok(candidates[0].score >= candidates[1].score);
});

test('termHits matches whole folded words or a shared five-letter stem; queryTerms drops generic words', () => {
  assert.deepEqual(termHits('The Minimum Wages are set yearly', ['minimum', 'wage', 'tuition']), ['minimum', 'wage']);
  const terms = queryTerms({ primary: 'mannheim üniversitesi', place: { name: 'Mannheim Üniversitesi', slug: 'mannheim-universitesi' } }, { researchQuestions: ['What are the tuition fees at the University of Mannheim?'] });
  assert.deepEqual(terms.sort(), ['fees', 'mannheim', 'tuition']);
});

test('a country page takes only that country’s own hosts from discovery (Ireland pages also cite GOV.UK)', () => {
  assert.equal(hostFitsCountry('www.irishimmigration.ie', { country: 'irlanda' }), true);
  assert.equal(hostFitsCountry('www.gov.uk', { country: 'irlanda' }), false);
  assert.equal(hostFitsCountry('european-union.europa.eu', { country: 'irlanda' }), false);
  assert.equal(hostFitsCountry('www.yok.gov.tr', {}), true, 'a page without a country takes Turkish hosts');
  assert.equal(hostFitsCountry('www.ielts.org', {}), true, 'and hosts of no country');
  assert.equal(hostFitsCountry('tuerkei.diplo.de', {}), false, 'but no foreign country (the blocked-account case)');
  assert.equal(hostFitsCountry('studyin.gov.cz', {}), false);
  const cited = [{ url: 'https://www.gov.uk/national-minimum-wage-rates', name: 'GOV.UK minimum wage', path: '/ulkeler/irlanda/' }, { url: 'https://www.gov.ie/en/minimum-wage/', name: 'gov.ie minimum wage', path: '/ulkeler/irlanda/' }];
  const { candidates } = discoverCandidates({ brief: { country: 'irlanda', primary: 'irlanda asgari ücret' }, outline: { researchQuestions: ['What is the minimum wage in Ireland?'] }, cited, classify: (u) => ({ official: true, host: new URL(u).host }) });
  assert.deepEqual(candidates.map((c) => c.host), ['www.gov.ie']);
});

test('answersMain: a source must carry most terms of the outline’s main question', () => {
  const outline = { researchQuestions: ['What is the national minimum wage per hour in Ireland?'] };
  assert.equal(answersMain('The national minimum wage in Ireland is €14.15 per hour.', outline), true);
  assert.equal(answersMain('Stamp 2 students in Ireland may work 20 hours a week.', outline), false);
  assert.equal(answersMain('anything', {}), true);
  const tr = { primary: 'tezsiz yüksek lisans kaç yıl' };
  const q = { researchQuestions: ['How long does a non-thesis master degree take?'] };
  assert.equal(answersMain('A master degree with or without a thesis may take long.', q, tr), false, 'a page without a country needs a source in Turkish words');
  assert.equal(answersMain('Tezsiz yüksek lisans programı uzun sürmez; master degree thesis long take.', q, tr), true);
});

test('mentionsPlace: a city or university page needs a source that names the place', () => {
  const brief = { place: { name: 'Mannheim Üniversitesi' } };
  assert.equal(mentionsPlace('Tuition fees at the University of Mannheim', brief), true);
  assert.equal(mentionsPlace('Tuition fees in Baden-Württemberg', brief), false);
  assert.equal(mentionsPlace('anything', {}), true);
});

test('hostCountry reads the country from the host ending', () => {
  assert.equal(hostCountry('www.irishimmigration.ie'), 'irlanda');
  assert.equal(hostCountry('denklik.yok.gov.tr'), 'turkiye');
  assert.equal(hostCountry('tuerkei.diplo.de'), 'almanya');
  assert.equal(hostCountry('www.ets.org'), null);
});

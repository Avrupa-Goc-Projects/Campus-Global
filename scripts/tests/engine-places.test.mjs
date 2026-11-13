import test from 'node:test';
import assert from 'node:assert/strict';
import { countryIn, findPlace, properNamesFor, restOfTopic, spellingOf } from '../engine/places.mjs';

const COUNTRIES = { fransa: 'Fransa', ingiltere: 'İngiltere', 'guney-kore': 'Güney Kore', amerika: 'Amerika', almanya: 'Almanya' };

test('spellingOf joins a detached suffix with an apostrophe, capitalises names and lists the search form', () => {
  const names = properNamesFor({ countries: COUNTRIES });
  assert.deepEqual(spellingOf('fransa da asgari ücret', names), { display: 'Fransa’da asgari ücret', searchForms: ['fransa da asgari'], properNames: ['Fransa'] });
  assert.equal(spellingOf("fransa'da asgari ücret", names).display, 'Fransa’da asgari ücret');
  assert.deepEqual(spellingOf("fransa'da asgari ücret", names).searchForms, []);
  assert.equal(spellingOf('ingiltere de yaşam', names).display, 'İngiltere’de yaşam');
  assert.equal(spellingOf('los angeles', names).display, 'Los Angeles');
  assert.equal(spellingOf('liverpool hangi ülkede', names).display, 'Liverpool hangi ülkede');
  assert.equal(spellingOf('güney kore üniversiteleri', names).display, 'Güney Kore üniversiteleri');
  assert.equal(spellingOf('vize ücreti', names).display, 'vize ücreti');
});

test('findPlace takes the longest known name; countryIn reads suffixed and URL forms', () => {
  assert.equal(findPlace('liverpool üniversitesi').place.kind, 'university');
  assert.equal(findPlace('liverpool hangi ülkede').place.kind, 'city');
  assert.equal(findPlace('frankfurt am main').place.slug, 'frankfurt');
  assert.equal(findPlace('bilinmeyen yer'), null);
  assert.equal(countryIn('/almanyada-universite-egitimi/x', COUNTRIES), 'almanya');
  assert.equal(countryIn('Fransa’da asgari', COUNTRIES), 'fransa');
  assert.equal(countryIn('guney-kore-universiteleri', COUNTRIES), 'guney-kore');
  assert.equal(countryIn('amerikan ingilizcesi', COUNTRIES), 'amerika', 'a suffix of up to 6 letters is accepted');
  assert.equal(countryIn('kimya', COUNTRIES), null);
});

test('restOfTopic drops the country, the place and question words', () => {
  assert.equal(restOfTopic('isviçre asgari ücret', { countryName: 'İsviçre' }), 'asgari-ucret');
  assert.equal(restOfTopic('fransa da asgari ücret', { countryName: 'Fransa' }), 'asgari-ucret');
  assert.equal(restOfTopic('malta nerede', { countryName: 'Malta' }), '');
  assert.equal(restOfTopic('toronto nerede', { place: { key: 'toronto' } }), '');
  assert.equal(restOfTopic('londra havaalanı', { place: { key: 'londra' }, countryName: 'İngiltere' }), 'havaalani');
});

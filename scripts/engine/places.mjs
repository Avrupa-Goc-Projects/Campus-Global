// Places the engine writes about (seo-engine engine-quality pass): the country of a backlog topic, the city, region or
// university it names, and the correct Turkish spelling of a search keyword ("fransa da asgari ücret" is typed by
// searchers; the page writes "Fransa’da asgari ücret").
//
// The table is data. A topic whose place is not in it (and whose country cannot be read from the topic, the competitor
// URL or a related page) is skipped by the pick step with a reason, so a person adds the row instead of the engine
// guessing. `name` is the Turkish display spelling, `slug` the URL segment, `country` an id of src/data/countries.json.
import { fold } from '../check-keywords.mjs';
import { slugify } from './util.mjs';

const city = (name, country, slug = slugify(name)) => ({ kind: 'city', name, country, slug });
const region = (name, country, slug = slugify(name)) => ({ kind: 'region', name, country, slug });
const uni = (name, country, slug = slugify(name)) => ({ kind: 'university', name, country, slug });

/** Keyed by the folded search form (`fold()` of check-keywords: lower case, ASCII letters, single spaces). */
export const PLACES = {
  // United States
  'los angeles': city('Los Angeles', 'amerika'), la: city('Los Angeles', 'amerika', 'los-angeles'),
  'san diego': city('San Diego', 'amerika'), houston: city('Houston', 'amerika'), 'san francisco': city('San Francisco', 'amerika'),
  boston: city('Boston', 'amerika'), chicago: city('Chicago', 'amerika'), 'new york': city('New York', 'amerika'),
  'santa barbara': city('Santa Barbara', 'amerika'),
  kaliforniya: region('Kaliforniya', 'amerika'), 'new jersey': region('New Jersey', 'amerika'), alaska: region('Alaska', 'amerika'),
  'harvard universitesi': uni('Harvard Üniversitesi', 'amerika', 'harvard-universitesi'), harvard: uni('Harvard Üniversitesi', 'amerika', 'harvard-universitesi'),
  'michigan universitesi': uni('Michigan Üniversitesi', 'amerika'), mit: uni('MIT', 'amerika', 'mit'), ucla: uni('UCLA', 'amerika', 'ucla'),
  // United Kingdom
  londra: city('Londra', 'ingiltere'), manchester: city('Manchester', 'ingiltere'), bristol: city('Bristol', 'ingiltere'),
  liverpool: city('Liverpool', 'ingiltere'), oxford: city('Oxford', 'ingiltere'), newcastle: city('Newcastle', 'ingiltere'),
  bournemouth: city('Bournemouth', 'ingiltere'), chester: city('Chester', 'ingiltere'), york: city('York', 'ingiltere'),
  galler: region('Galler', 'ingiltere'),
  'greenwich universitesi': uni('Greenwich Üniversitesi', 'ingiltere'), 'liverpool universitesi': uni('Liverpool Üniversitesi', 'ingiltere'),
  westminster: uni('Westminster Üniversitesi', 'ingiltere', 'westminster-universitesi'),
  // Ireland
  cork: city('Cork', 'irlanda'), dublin: city('Dublin', 'irlanda'),
  // Germany
  freiburg: city('Freiburg', 'almanya'), heidelberg: city('Heidelberg', 'almanya'), dresden: city('Dresden', 'almanya'),
  'frankfurt am main': city('Frankfurt am Main', 'almanya', 'frankfurt'), frankfurt: city('Frankfurt am Main', 'almanya', 'frankfurt'),
  bonn: city('Bonn', 'almanya'), berlin: city('Berlin', 'almanya'),
  'munih teknik universitesi': uni('Münih Teknik Üniversitesi', 'almanya'), 'aachen teknik universitesi': uni('Aachen Teknik Üniversitesi', 'almanya'),
  'darmstadt teknik universitesi': uni('Darmstadt Teknik Üniversitesi', 'almanya'), 'duisburg essen universitesi': uni('Duisburg-Essen Üniversitesi', 'almanya'),
  'giessen universitesi': uni('Giessen Üniversitesi', 'almanya'), 'stuttgart universitesi': uni('Stuttgart Üniversitesi', 'almanya'),
  'wuppertal universitesi': uni('Wuppertal Üniversitesi', 'almanya'), 'mannheim universitesi': uni('Mannheim Üniversitesi', 'almanya'),
  'bochum universitesi': uni('Bochum Üniversitesi', 'almanya'), 'mainz universitesi': uni('Mainz Üniversitesi', 'almanya'),
  // Canada, Australia, South Africa
  toronto: city('Toronto', 'kanada'), vancouver: city('Vancouver', 'kanada'), montreal: city('Montreal', 'kanada'),
  ottawa: city('Ottawa', 'kanada'), calgary: city('Calgary', 'kanada'),
  'toronto universitesi': uni('Toronto Üniversitesi', 'kanada'),
  sydney: city('Sydney', 'avustralya'), brisbane: city('Brisbane', 'avustralya'), adelaide: city('Adelaide', 'avustralya'),
  'cape town': city('Cape Town', 'guney-afrika'),
  // Spain, Italy, Netherlands
  barcelona: city('Barselona', 'ispanya', 'barselona'), cadiz: city('Cádiz', 'ispanya', 'cadiz'), salamanca: city('Salamanca', 'ispanya'),
  sicilya: region('Sicilya', 'italya'), bocconi: uni('Bocconi Üniversitesi', 'italya', 'bocconi'),
  'vrije university': uni('Vrije Universiteit Amsterdam', 'hollanda', 'vrije-universiteit-amsterdam'),
  // Central and Eastern Europe, Korea
  'riga teknik universitesi': uni('Riga Teknik Üniversitesi', 'letonya'),
  'budapeste uluslararasi isletme okulu': uni('IBS Budapeşte Uluslararası İşletme Okulu', 'macaristan', 'ibs-budapeste'),
  'obuda university': uni('Óbuda Üniversitesi', 'macaristan', 'obuda-universitesi'), corvinus: uni('Corvinus Üniversitesi', 'macaristan', 'corvinus-universitesi'),
  nyiregyhaza: uni('Nyíregyháza Üniversitesi', 'macaristan', 'nyiregyhaza-universitesi'),
  krakow: city('Krakow', 'polonya'), 'krakow agh': uni('AGH Bilim ve Teknoloji Üniversitesi (Krakow)', 'polonya', 'krakow-agh'),
  'swps universitesi': uni('SWPS Üniversitesi', 'polonya'),
  'st petersburg devlet universitesi': uni('St. Petersburg Devlet Üniversitesi', 'rusya'),
  'seul ulusal universitesi': uni('Seul Ulusal Üniversitesi', 'guney-kore'),
};

/** Words a search query adds around a place that are not part of the page's subject. */
export const QUESTION_WORDS = new Set(['nerede', 'neresi', 'nedir', 'ne', 'demek', 'hangi', 'ulkede', 'ulkesinde', 'saat', 'kac', 'mi', 'mu', 'nasil', 'sehri', 'sehir', 'hakkinda', 'bilgi', 'bilgiler', 'bolumleri']);

/** Suffixes searchers type as a separate word ("fransa da"); the correct spelling joins them with an apostrophe. */
export const DETACHED_SUFFIXES = new Set(['da', 'de', 'ta', 'te', 'dan', 'den', 'tan', 'ten', 'daki', 'deki', 'taki', 'teki', 'nin', 'nın', 'nun', 'nün', 'in', 'ın', 'un', 'ün', 'ya', 'ye', 'yı', 'yi', 'yu', 'yü', 'a', 'e', 'ı', 'i', 'u', 'ü', 'ta', 'la', 'le']);

const words = (s) => fold(s).split(' ').filter(Boolean);
const startsWithPhrase = (hay, needle) => needle.every((w, i) => hay[i] === w);

/** The longest PLACES key found as a word run in the text, with its position: `{ key, place, at, length }` or null. */
export function findPlace(text) {
  const ws = words(text);
  let best = null;
  for (const [key, place] of Object.entries(PLACES)) {
    const k = key.split(' ');
    for (let i = 0; i + k.length <= ws.length; i++) {
      if (startsWithPhrase(ws.slice(i), k) && (!best || k.length > best.length)) best = { key, place, at: i, length: k.length };
    }
  }
  return best;
}

/** Country id named in a text: "almanyada", "Almanya’da", "almanya" all give "almanya". `countries`: { id: nameTr }. */
export function countryIn(text, countries) {
  const ws = words(String(text ?? '').replace(/[-_/]+/g, ' '));
  const names = Object.entries(countries ?? {}).map(([id, name]) => ({ id, w: words(name) })).sort((a, b) => b.w.join(' ').length - a.w.join(' ').length);
  for (let i = 0; i < ws.length; i++) {
    for (const { id, w } of names) {
      const head = w.slice(0, -1);
      const last = w.at(-1);
      if (!startsWithPhrase(ws.slice(i), head)) continue;
      const word = ws[i + head.length];
      if (word && (word === last || (word.startsWith(last) && word.length - last.length <= 6))) return id;
    }
  }
  return null;
}

/** Turkish display form of a proper name: "ingiltere" -> "İngiltere" (Turkish upper case for i). */
const capital = (w) => w.charAt(0).toLocaleUpperCase('tr') + w.slice(1);

/**
 * The correct spelling of a search keyword and the search forms that must not appear on the page.
 * `names`: proper names the keyword may contain, as display strings ("Fransa", "Los Angeles").
 * Returns `{ display, searchForms, properNames }`:
 *   display:     "Fransa’da asgari ücret" (names capitalised, a detached suffix joined with U+2019);
 *   searchForms: lower-case phrases that are the misspelled search form ("fransa da asgari");
 *   properNames: the names found in the keyword (display spelling).
 */
export function spellingOf(keyword, names = []) {
  const raw = String(keyword ?? '').trim().split(/\s+/).filter(Boolean);
  const nameWords = [...new Set(names)].map((n) => ({ n, w: n.split(/\s+/), f: words(n) })).sort((a, b) => b.f.length - a.f.length);
  const out = [];
  const searchForms = [];
  const properNames = new Set();
  for (let i = 0; i < raw.length; ) {
    const tail = raw.slice(i).map((w) => fold(w.replace(/['’].*$/, '')));
    const hit = nameWords.find(({ f }) => f.length && startsWithPhrase(tail, f));
    if (!hit) {
      out.push(raw[i]);
      i++;
      continue;
    }
    properNames.add(hit.n);
    const lastRaw = raw[i + hit.f.length - 1];
    const apostrophe = /['’](\p{L}+)$/u.exec(lastRaw)?.[1];
    const next = raw[i + hit.f.length];
    if (apostrophe) {
      out.push(`${hit.n}’${apostrophe.toLocaleLowerCase('tr')}`);
      i += hit.f.length;
    } else if (next && DETACHED_SUFFIXES.has(next.toLocaleLowerCase('tr'))) {
      out.push(`${hit.n}’${next.toLocaleLowerCase('tr')}`);
      const following = raw[i + hit.f.length + 1];
      searchForms.push([...raw.slice(i, i + hit.f.length + 1), ...(following ? [following] : [])].join(' ').toLocaleLowerCase('tr'));
      i += hit.f.length + 1;
    } else {
      out.push(hit.n);
      i += hit.f.length;
    }
  }
  return { display: out.join(' '), searchForms, properNames: [...properNames] };
}

/** Display names known for a set of countries plus a place: what spellingOf may capitalise. */
export function properNamesFor({ countries = {}, place = null } = {}) {
  const names = Object.values(countries);
  if (place) names.push(place.name);
  for (const p of Object.values(PLACES)) if (p.kind !== 'university') names.push(p.name);
  return [...new Set(names)].map((n) => (/^\p{Ll}/u.test(n) ? capital(n) : n));
}

/**
 * The page subject of a topic without its country name, the place and the search's question words: "malta nerede" ->
 * "", "amerika eyaletleri" -> "eyaletleri", "isviçre asgari ücret" -> "asgari ücret" (as a slug: "asgari-ucret").
 */
export function restOfTopic(topic, { countryName = '', place = null } = {}) {
  let ws = words(topic);
  if (place) {
    const k = words(place.key ?? '');
    const at = ws.findIndex((_, i) => k.length && startsWithPhrase(ws.slice(i), k));
    if (at !== -1) ws = [...ws.slice(0, at), ...ws.slice(at + k.length)];
  }
  if (countryName) {
    const c = words(countryName);
    const at = ws.findIndex((w, i) => startsWithPhrase(ws.slice(i), c.slice(0, -1)) && ws[i + c.length - 1]?.startsWith(c.at(-1)));
    if (at !== -1) ws = [...ws.slice(0, at), ...ws.slice(at + c.length)];
  }
  ws = ws.filter((w) => !QUESTION_WORDS.has(w) && !DETACHED_SUFFIXES.has(w));
  return slugify(ws.join(' '));
}

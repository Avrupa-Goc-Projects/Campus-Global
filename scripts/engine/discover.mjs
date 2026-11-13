// Deterministic source discovery (engine v2): before any search call, the research step looks at the official URLs
// our own committed pages already cite in their `sources` for the same country (or, for a page without a country, the
// same URL family and the backlog's related pages). Candidates are ranked by how many of the topic's terms their URL
// and source name carry, fetched with a plain GET, and kept when their text carries enough of those terms. Only when
// this yields too few sources does the research step run one grounded search.
//
// Terms come from the outline's research questions (English) and the topic's own words (Turkish and the place name),
// folded to lower-case ASCII; generic words ("what", "student", "university") do not count.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fold } from '../check-keywords.mjs';
import { classifyUrl } from './official-hosts.mjs';

const STOP = new Set(
  (
    'what which when where while does with from that this into about their there these those have will would should could also than then they them your more most much many many ' +
    'student students study studying university universities universitat college school course courses program programme programs programmes page pages official current ' +
    'today year years country countries information info guide apply applying application applicant applicants requirement requirements turkey turkiye turkish international ' +
    'nedir nasil kadar icin hangi neler nelerdir olan gibi veya ancak daha yurtdisi yurtdisinda egitim ogrenci ogrenciler universite universitesi rehber sayfa ulke'
  ).split(/\s+/),
);

const fromUrl = (url) => {
  try {
    const u = new URL(url);
    return `${u.hostname.replace(/^www\./, '')} ${decodeURIComponent(u.pathname)}`;
  } catch {
    return String(url);
  }
};

/** Folded words of a text, at least four letters, without generic words. */
export function termsOf(text) {
  return fold(text)
    .split(' ')
    .filter((w) => w.length >= 4 && !/^\d+$/.test(w) && !STOP.has(w));
}

/** The topic's search terms: research questions, primary keyword, its display spelling, secondaries and the place. */
export function queryTerms(brief, outline) {
  const parts = [...(outline?.researchQuestions ?? []), brief.primary, brief.display, ...(brief.secondaries ?? []).map((s) => s.kw), brief.place?.name, brief.place?.slug?.replace(/-/g, ' ')];
  return [...new Set(parts.filter(Boolean).flatMap(termsOf))];
}

/** Distinct terms of `terms` that occur in `text`: a word that starts with the term, or shares its first five letters. */
export function termHits(text, terms) {
  const words = [...new Set(fold(text).split(' '))];
  const stems = new Set(words.map((w) => w.slice(0, 5)));
  return terms.filter((t) => (t.length >= 5 && stems.has(t.slice(0, 5))) || words.some((w) => w.startsWith(t)));
}

/**
 * Every `{ url, name, path, country }` cited in the `sources` frontmatter of the given pages (path, file, country).
 * `read(file)` returns a page's text (injected in tests).
 */
export function citedSources(root, pages, read = (f) => readFileSync(join(root, f), 'utf8')) {
  const out = [];
  for (const p of pages) {
    let text;
    try {
      text = read(p.file);
    } catch {
      continue;
    }
    const fm = text.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '';
    for (const m of fm.matchAll(/\{\s*name:\s*"((?:[^"\\]|\\.)*)"\s*,\s*url:\s*"(https:\/\/[^"]+)"/g)) out.push({ url: m[2], name: m[1], path: p.path, country: p.country ?? null });
  }
  return out;
}

/** Pages whose sources count for this brief: same country, else same URL family; the backlog's related pages always. */
export function relatedPagesFor(brief, pages) {
  const family = brief.path.split('/').filter(Boolean)[0];
  const related = new Set(brief.relatedPages ?? []);
  return pages.filter((p) => {
    if (p.path === brief.path) return false;
    if (related.has(p.path)) return true;
    if (brief.country) return p.country === brief.country || new RegExp(`^/[a-z-]+/${brief.country}/`).test(p.path);
    return p.path.split('/').filter(Boolean)[0] === family;
  });
}

/**
 * Host endings of each country's own authorities. A page about a country cites other countries' official pages too
 * (the Ireland pages cite GOV.UK for a comparison); for that country's topic only its own hosts are candidates.
 * A country without an entry has no such filter.
 */
export const COUNTRY_HOSTS = {
  irlanda: ['.ie'], almanya: ['.de'], ingiltere: ['.uk'], fransa: ['.fr'], italya: ['.it'], ispanya: ['.es'], hollanda: ['.nl'],
  polonya: ['.pl'], macaristan: ['.hu'], cekya: ['.cz'], avusturya: ['.at'], isvicre: ['.ch'], kanada: ['.ca'], avustralya: ['.au'],
  belcika: ['.be'], isvec: ['.se'], danimarka: ['.dk'], malta: ['.mt'], letonya: ['.lv'], litvanya: ['.lt'], amerika: ['.gov', '.us'],
};

/** The country a host belongs to by its ending ("www.irishimmigration.ie" -> irlanda, "yok.gov.tr" -> turkiye), or null. */
export function hostCountry(host) {
  const h = String(host ?? '').toLowerCase();
  if (h.endsWith('.tr')) return 'turkiye';
  for (const [country, ends] of Object.entries(COUNTRY_HOSTS)) if (ends.some((e) => h.endsWith(e))) return country;
  return null;
}

/**
 * True when a host may serve as a source for the brief: a country page takes only that country's hosts; a page without
 * a country (a Turkish rule, an exam, a term) takes no host of a foreign country (round 2: a German consulate PDF cited
 * by a guide put a blocked-account paragraph on the "tezsiz yüksek lisans" page).
 */
export function hostFitsCountry(host, brief) {
  const ends = COUNTRY_HOSTS[brief.country];
  if (ends) return ends.some((e) => String(host ?? '').endsWith(e));
  if (brief.country) return true;
  const c = hostCountry(host);
  return c === null || c === 'turkiye';
}

/** The terms of the outline's first research question: the page's main question. */
export const mainTerms = (outline) => termsOf(outline?.researchQuestions?.[0] ?? '');

/**
 * True when a text can answer the page's main question: it carries every term of the outline's first research
 * question, and, for a page without a country (a Turkish rule or term), also every word of the Turkish keyword: such a
 * page's main source is Turkish (round 2: an English qualifications-framework page "answered" "tezsiz yüksek lisans
 * kaç yıl" and the YÖK regulation was never searched for). A false "no" only costs one cheap search.
 */
export function answersMain(text, outline, brief = {}) {
  const want = mainTerms(outline);
  if (want.length && termHits(text, want).length !== want.length) return false;
  if (brief.country || !brief.primary) return true;
  const own = termsOf(brief.primary);
  return termHits(text, own).length === own.length;
}

/**
 * Ranked official candidates `[{ url, name, host, score, hits, citedBy }]`: cited by a related page, on the
 * official-host list and the country's own hosts, sharing at least one term with the topic in their URL or name.
 * Best first, at most `limit`.
 */
export function discoverCandidates({ brief, outline, cited, classify = classifyUrl, limit = 10 }) {
  const terms = queryTerms(brief, outline);
  const byUrl = new Map();
  for (const c of cited) {
    const url = c.url.split('#')[0];
    const v = classify(url);
    if (!v.official || !hostFitsCountry(v.host ?? new URL(url).host, brief)) continue;
    const e = byUrl.get(url) ?? { url, name: c.name, host: v.host, citedBy: [] };
    e.citedBy.push(c.path);
    byUrl.set(url, e);
  }
  const ranked = [...byUrl.values()]
    .map((e) => {
      const hits = termHits(`${fromUrl(e.url)} ${e.name}`, terms);
      return { ...e, hits, score: hits.length + Math.min(2, e.citedBy.length - 1) * 0.1 };
    })
    .filter((e) => e.hits.length > 0)
    .sort((a, b) => b.score - a.score || a.url.localeCompare(b.url));
  return { terms, candidates: ranked.slice(0, limit) };
}

/** Minimum distinct topic terms a fetched source text must carry to be kept. */
export const MIN_TEXT_HITS = 3;

/** True when the text names the brief's place (a city or university page needs a source about that place). */
export function mentionsPlace(text, brief) {
  if (!brief.place?.name) return true;
  const want = termsOf(brief.place.name);
  if (!want.length) return true;
  return termHits(text, want).length === want.length;
}

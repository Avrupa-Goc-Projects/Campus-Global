// pick: choose the next open topic of the traffic-gap backlog (seo-engine plan 3, decision 3; engine-quality pass).
//
// Candidates are the topics competitors earn traffic on (`traffic-gap-backlog.json`, key `backlog_top150_on_mission`,
// ranked by competitor traffic; `--topic` may also name any on-mission row of `all_topics`). A topic is skipped when the
// backlog already marks it covered or partly covered by one of our pages, when its type is not written by the engine
// (only country-guide, city-guide, university-profile, program, exam and fresh, and only those in `settings.types`),
// when it is a school, price or domestic topic, when it is blocked, when its primary term or a strong secondary is
// already owned by a page (keyword-targets primaries, register head terms, page head and supporting terms, titles and
// H1s), or when its place is unknown. The brief names a free path in a known URL family, the hub that carries the
// inbound link, the competitor page that ranks for the topic, the correct Turkish spelling of the keyword and the
// questions the page must answer.
import { readFileSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';
import { covers, fold, tokens } from '../check-keywords.mjs';
import { contentPages, plannedRoutes } from '../lib/routes.mjs';
import { countryIn, findPlace, properNamesFor, restOfTopic, spellingOf } from './places.mjs';
import { ENGINE_TYPES } from './settings.mjs';
import { StepStop, defaultSpawn, slugify } from './util.mjs';

export const BACKLOG_FILE = '_bmad-output/planning-artifacts/seo-engine/plans/traffic-gap-backlog.json';
const YMYL = /vize|burs|asgari|çalış|oturum|bloke|mali kanıt|tıp|diş hekim|eczac|sağlık|sigorta|harç|hibe|erasmus|başvuru süre|son başvuru/iu;
/** Language schools, high schools and course providers: their pages are built from price sheets, never by the engine. */
const SCHOOL = /dil okul|\bokul(?:u|ları|lari)?\b|\blise|kolej|\bcollege\b|\bschool\b|dil kursu/iu;
/** Price topics (school, course or university fees) belong to price sheets; a minimum wage is not a price topic. */
const PRICE = /fiyat|maliyet|ücretleri|kaç para|kaç tl/iu;
const KEY = (term) => tokens(term).join(' ');
const AUDIENCE = 'Türkiye’de yaşayan, yurtdışında okumayı düşünen öğrenciler ve velileri';

/** One backlog row in the shape the pick step works with. */
export function normalizeTopic(row, rank) {
  const keywords = (row.keywords ?? []).map((k) => (typeof k === 'string' ? { kw: k, v: 0 } : { kw: k.keyword ?? k.kw, v: k.volume ?? k.v ?? 0 }));
  const head = keywords.find((k) => KEY(k.kw) === KEY(row.topic));
  return {
    id: slugify(row.topic),
    topic: row.topic,
    type: row.type,
    subtype: row.subtype ?? '',
    onMission: row.on_mission !== false,
    state: row.state ?? 'open',
    rank: row.rank ?? row.topic_rank_by_traffic ?? rank,
    traffic: row.traffic ?? 0,
    volume: head?.v || keywords[0]?.v || row.volume_top5 || 0,
    keywords,
    competitorUrl: row.best_url ? `https://${String(row.best_url).replace(/^https?:\/\//, '')}` : null,
    competitorTraffic: row.best_url_traffic ?? 0,
    competitors: row.competitors ?? [],
    cgPages: row.cg_pages ?? [],
    relatedPages: row.related_cg_pages ?? [],
  };
}

/** Paths of git-tracked files under `dir` (relative to root), or null when git is not available. */
export function trackedFiles(root, dir, spawn = defaultSpawn) {
  const r = spawn('git', ['ls-files', '-z', '--', dir], { cwd: root });
  if (r.error || r.status !== 0) return null;
  return new Set(String(r.stdout).split('\0').filter(Boolean));
}

/** `{ topics, extraTopics, targets, register, pages, redirects, countries, planned }` read from a repository. */
export function loadPickInputs(root = process.cwd(), { spawn = defaultSpawn } = {}) {
  const readJson = (rel) => JSON.parse(readFileSync(join(root, rel), 'utf8'));
  const backlog = readJson(BACKLOG_FILE);
  // Pages written by other work that is not committed yet are not linked to and do not own terms of the engine's pages:
  // the site gate runs on the committed tree. Untracked page paths stay taken (see `planned`), so they are never reused.
  const tracked = trackedFiles(root, 'src/content/pages', spawn);
  const all = contentPages(root).map((p) => {
    const text = readFileSync(p.file, 'utf8');
    const fm = text.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '';
    const title = fm.match(/^title:[ \t]*(.*)$/m)?.[1]?.trim().replace(/^(['"])(.*)\1$/, '$2') ?? '';
    const country = fm.match(/^country:[ \t]*(\S+)/m)?.[1] ?? null;
    const city = fm.match(/^city:[ \t]*(\S+)/m)?.[1] ?? null;
    const legacyLine = fm.match(/^legacyPaths:[ \t]*(\[.*\]|\r?\n(?:[ \t]+-.*\r?\n?)+)/m)?.[1] ?? '';
    const legacyPaths = [...legacyLine.matchAll(/\/[a-z0-9/-]*\//g)].map((m) => m[0]);
    const file = relative(resolve(root), resolve(p.file)).split(sep).join('/');
    return { path: p.path, title, h1: p.h1 ?? '', headTerm: p.headTerm, supportingTerms: p.supportingTerms ?? [], legacyPaths, file, template: p.template, line: p.line, country, city, noindex: p.noindex };
  });
  const pages = tracked ? all.filter((p) => tracked.has(p.file)) : all;
  const countries = Object.fromEntries(readJson('src/data/countries.json').map((c) => [c.id, c.nameTr]));
  const top = backlog.backlog_top150_on_mission ?? [];
  return {
    topics: top.map((r, i) => normalizeTopic(r, i + 1)),
    extraTopics: (backlog.all_topics ?? []).map((r, i) => normalizeTopic(r, i + 1)),
    targets: readJson('src/data/seo/keyword-targets.json').pages,
    register: readJson('src/data/register.json'),
    pages,
    untrackedPaths: all.filter((p) => !pages.includes(p)).map((p) => p.path),
    redirects: readJson('src/data/redirects.json'),
    countries,
    planned: [...plannedRoutes(root)],
  };
}

/** Everything that already owns a term, as `Map<folded term, description>`. */
function ownerMap({ targets, register, pages }) {
  const owners = new Map();
  const add = (term, why) => {
    const k = KEY(term);
    if (k && !owners.has(k)) owners.set(k, why);
  };
  for (const [path, t] of Object.entries(targets ?? {})) add(t.primary, `keyword-targets primary of ${path}`);
  for (const r of register ?? []) add(r.headTerm, `register head term of ${r.id}`);
  for (const p of pages ?? []) {
    if (p.headTerm) add(p.headTerm, `head term of ${p.path}`);
    for (const s of p.supportingTerms ?? []) add(s, `supporting term of ${p.path}`);
  }
  return owners;
}

/** Why the primary is owned, or null: an owner with the same folded term, or a page whose title, H1 or head term covers it. */
function primaryOwner(primary, owners, pages) {
  const same = owners.get(KEY(primary));
  if (same) return same;
  for (const p of pages ?? []) {
    if ([p.title, p.h1, p.headTerm].some((text) => text && covers(primary, text))) return `${p.path} already covers it in its title, H1 or head term`;
  }
  return null;
}

const takenPaths = ({ pages, register, redirects, planned, untrackedPaths }) =>
  new Set([
    ...(pages ?? []).flatMap((p) => [p.path, ...(p.legacyPaths ?? [])]),
    ...(register ?? []).map((r) => r.path),
    ...(redirects ?? []).flatMap((r) => [r.from, r.to, r.fallback]).filter(Boolean),
    ...(planned ?? []),
    ...(untrackedPaths ?? []),
  ]);

/** The country, place and page subject of a topic. */
function placeOf(t, countries) {
  const found = findPlace(t.topic);
  const place = found ? { key: found.key, ...found.place } : null;
  const country =
    place?.country ??
    countryIn(t.topic, countries) ??
    // A fresh figure is about the country its topic names: a competitor page "minimum wage by country" names many.
    (t.type === 'fresh' ? null : countryIn(t.competitorUrl ? new URL(t.competitorUrl).pathname : '', countries)) ??
    (t.type === 'fresh' ? [] : t.relatedPages).map((p) => /^\/(?:universite|ulkeler|yuksek-lisans|dil-okullari)\/([a-z-]+)\//.exec(p)?.[1]).find((c) => c && countries[c]) ??
    null;
  return { place, country };
}

/** A free path for the topic in a known URL family, or `{ reason }`. */
function proposePath(t, { place, country }, countries, taken) {
  const countryName = country ? countries[country] : '';
  const rest = restOfTopic(t.topic, { countryName, place });
  let path;
  if (t.type === 'city-guide') {
    if (!place || !country) return { reason: `no place entry for "${t.topic}" (add it to PLACES in scripts/engine/places.mjs)` };
    path = `/ulkeler/${country}/${place.slug}${rest ? `-${rest}` : ''}/`;
  } else if (t.type === 'country-guide') {
    if (!country) return { reason: `no country found for "${t.topic}" (add the place to scripts/engine/places.mjs)` };
    path = place ? `/ulkeler/${country}/${place.slug}${rest ? `-${rest}` : ''}/` : `/ulkeler/${country}/${rest || 'rehber'}/`;
  } else if (t.type === 'university-profile') {
    if (!country) return { reason: `no country found for the university "${t.topic}" (add it to scripts/engine/places.mjs)` };
    path = `/universite/${country}/${place?.kind === 'university' ? place.slug : rest || slugify(t.topic)}/`;
  } else if (t.type === 'fresh') {
    path = country && rest ? `/ulkeler/${country}/${rest}/` : `/rehber/${slugify(t.topic)}/`;
  } else if (t.type === 'exam') {
    path = `/sinavlar/${slugify(t.topic)}/`;
  } else {
    path = `/rehber/${slugify(t.topic)}/`;
  }
  if (taken.has(path)) return { reason: `the path ${path} is already used by a page, a planned route, a redirect or the register` };
  return { path };
}

/** The page that carries the inbound link: the country page of the family when it exists, else the family hub. */
function hubFor(path, pages) {
  const parts = path.split('/').filter(Boolean);
  const candidates = [];
  if (['ulkeler', 'universite'].includes(parts[0]) && parts.length > 2) candidates.push(`/${parts[0]}/${parts[1]}/`);
  candidates.push(`/${parts[0]}/`);
  for (const c of candidates) {
    const p = (pages ?? []).find((x) => x.path === c);
    if (p) return { path: c, file: p.file };
  }
  return null;
}

const LABELS = { rehber: 'Rehber', sinavlar: 'Sınavlar', ulkeler: 'Ülkeler', universite: 'Üniversite' };

function breadcrumbFor(path, pages, countries, label) {
  const parts = path.split('/').filter(Boolean);
  const crumbs = [['Ana sayfa', '/']];
  crumbs.push([LABELS[parts[0]], `/${parts[0]}/`]);
  if (['ulkeler', 'universite'].includes(parts[0]) && parts.length > 2 && (pages ?? []).some((p) => p.path === `/${parts[0]}/${parts[1]}/`)) {
    crumbs.push([countries?.[parts[1]] ?? parts[1], `/${parts[0]}/${parts[1]}/`]);
  }
  const text = label.charAt(0).toLocaleUpperCase('tr') + label.slice(1);
  crumbs.push([text.length > 40 ? `${text.slice(0, 37)}...` : text, path]);
  return crumbs;
}

/**
 * Picks the next topic. Returns `{ brief, skipped }` (skipped: why the topics ranked above the pick were passed over).
 * `type` limits the pick to one engine type. Throws StepStop when nothing is open or a named topic cannot be written.
 */
export function pickTopic({ topics, extraTopics = [], targets, register, pages, redirects, countries, planned = [], untrackedPaths = [], settings, topic, type, today }) {
  const owners = ownerMap({ targets, register, pages });
  const taken = takenPaths({ pages, register, redirects, planned, untrackedPaths });
  const blocked = new Set((settings.blockedTopics ?? []).map((t) => t.toLowerCase()));
  const skipped = [];
  if (type && !ENGINE_TYPES.includes(type)) throw new StepStop('pick', `--type must be one of: ${ENGINE_TYPES.join(', ')}`);

  const ranked = [...topics].sort((a, b) => a.rank - b.rank);
  let named = null;
  if (topic) {
    const want = String(topic).toLowerCase();
    const match = (t) => t.id === want || t.topic.toLowerCase() === want || KEY(t.topic) === KEY(want);
    named = ranked.find(match) ?? extraTopics.find((t) => match(t) && t.onMission);
    if (!named) throw new StepStop('pick', `no backlog topic matches --topic "${topic}" (use the topic text or its slug)`);
  }

  const evaluate = (t) => {
    if (!t.onMission || t.type === 'domestic') return { reason: 'domestic or off-mission topic' };
    if (!ENGINE_TYPES.includes(t.type)) return { reason: `type "${t.type}" is not written by the engine (${ENGINE_TYPES.join(', ')})` };
    if (!settings.types.includes(t.type)) return { reason: `type "${t.type}" is not in settings.types` };
    if (type && t.type !== type) return { reason: `type "${t.type}" is not the requested --type ${type}` };
    if (SCHOOL.test(t.topic)) return { reason: 'school topic (school pages come from price sheets, not from the engine)' };
    if (PRICE.test(t.topic) && !/asgari ücret/iu.test(t.topic)) return { reason: 'price topic (prices come from price sheets, not from the engine)' };
    if ([t.id, t.topic].some((x) => blocked.has(String(x).toLowerCase()))) return { reason: 'blocked in settings.blockedTopics' };
    if (t.state === 'covered') return { reason: `covered by ${t.cgPages.join(', ') || 'a page'} (backlog state)` };
    if (t.state === 'partial') return { reason: `partly covered by ${t.cgPages.join(', ') || 'a page'}: improve that page instead (backlog state)` };
    const own = primaryOwner(t.topic, owners, pages);
    if (own) return { reason: `primary "${t.topic}" is owned: ${own}` };
    const headV = Math.max(...t.keywords.map((k) => k.v), 0);
    const strong = t.keywords.filter((k) => KEY(k.kw) !== KEY(t.topic) && k.v >= Math.max(200, 0.25 * headV));
    const ownedStrong = strong.find((k) => owners.has(KEY(k.kw)));
    if (ownedStrong) return { reason: `strong secondary "${ownedStrong.kw}" is owned: ${owners.get(KEY(ownedStrong.kw))}` };
    if (!t.competitorUrl) return { reason: 'the backlog names no competitor page for the topic' };
    const where = placeOf(t, countries);
    const p = proposePath(t, where, countries, taken);
    if (p.reason) return p;
    const hub = hubFor(p.path, pages);
    if (!hub) return { reason: `no hub page found for ${p.path}` };
    return { path: p.path, hub, ...where };
  };

  const candidates = named ? [named] : ranked;
  for (const t of candidates) {
    const r = evaluate(t);
    if (r.reason) {
      if (named) throw new StepStop('pick', `topic "${t.topic}" cannot be written: ${r.reason}`);
      if (skipped.length < 150) skipped.push({ id: t.id, topic: t.topic, type: t.type, traffic: t.traffic, reason: r.reason });
      continue;
    }
    const secondaries = t.keywords
      .filter((k) => KEY(k.kw) !== KEY(t.topic) && !owners.has(KEY(k.kw)))
      .sort((a, b) => b.v - a.v)
      .slice(0, 8)
      .map((k) => ({ kw: k.kw, v: k.v }));
    const parts = r.path.split('/').filter(Boolean);
    const country = parts[0] === 'ulkeler' || parts[0] === 'universite' ? r.country ?? undefined : undefined;
    const slug = slugify(parts.slice(1).join('-') || t.topic);
    const names = properNamesFor({ countries, place: r.place });
    const spelling = spellingOf(t.topic, names);
    const searchForms = [...new Set([spelling, ...secondaries.map((s) => spellingOf(s.kw, names))].flatMap((s) => s.searchForms))];
    const properNames = [...new Set([spelling, ...secondaries.map((s) => spellingOf(s.kw, names))].flatMap((s) => s.properNames))];
    const brief = {
      id: t.id,
      date: today,
      runId: `${today}-${slug}`,
      slug,
      path: r.path,
      type: t.type,
      kind: t.subtype || t.type,
      line: parts[0] === 'sinavlar' ? 'sinav' : parts[0] === 'universite' ? 'uni' : 'rehber',
      ...(country ? { country, countryName: countries?.[country] ?? country } : {}),
      ...(r.place ? { place: { kind: r.place.kind, name: r.place.name, slug: r.place.slug } } : {}),
      primary: t.topic,
      display: spelling.display,
      searchForms,
      properNames,
      volume: t.volume,
      backlogRank: t.rank,
      competitorTraffic: t.traffic,
      competitor: { url: t.competitorUrl, traffic: t.competitorTraffic, sites: t.competitors },
      relatedPages: t.relatedPages,
      audience: AUDIENCE,
      year: t.type === 'fresh',
      ymyl: t.type === 'fresh' || YMYL.test([t.topic, ...secondaries.map((s) => s.kw)].join(' ')),
      secondaries,
      questions: secondaries.map((s) => s.kw).slice(0, 6),
      hub: r.hub,
      breadcrumb: breadcrumbFor(r.path, pages, countries, spelling.display),
    };
    return { brief, skipped };
  }
  throw new StepStop('pick', `no open topic: ${skipped.length} candidate(s) were skipped (first reason: ${skipped[0]?.reason ?? 'none'})`, { skipped });
}

export { fold };

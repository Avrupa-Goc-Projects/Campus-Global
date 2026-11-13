// The official-source allow-list of the research step (seo-engine plan 3, decision 4b).
//
// Only a source on this list may feed a page. A host that is not on it is dropped and logged by the research step.
// The list is data: two plain arrays below. To extend it, add the host (exact, with its "www." when that is what
// the source uses) to EXACT_HOSTS, or a suffix (leading dot) to OFFICIAL_SUFFIXES, and commit the change, so a
// person decided it. `npm run engine -- hosts` prints the hosts that pages already cite but the list does not
// cover, which is where to look for candidates. Hosts cited in page frontmatter are NOT official by themselves:
// pages also cite schools and rankings (commercial sites), which must not feed a fact.
//
// A suffix matches the host itself and every subdomain ("gov.uk", "www.gov.uk"), never a look-alike ("notgov.uk",
// "gov.uk.evil.example").
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { walkFiles } from '../lib/common.mjs';

/** Government, ministry, consular and EU suffixes. */
export const OFFICIAL_SUFFIXES = [
  '.gov', '.gov.uk', '.gov.pl', '.gov.tr', '.gov.cz', '.gov.hu', '.gov.it', '.gov.au', '.gov.ie', '.gov.mt', '.gov.sk', '.gov.gr', '.gov.nl', '.gov.za',
  '.gouv.fr', '.gob.es', '.gv.at', '.admin.ch', '.bund.de',
  '.europa.eu', '.esteri.it', '.diplo.de', '.canada.ca', '.gov.bc.ca',
  '.bmas.de', '.daad.de', '.bamf.de', '.collegeboard.org',
  // National statistics offices and administration portals
  '.insee.fr', '.destatis.de', '.istat.it', '.stat.gov.pl', '.cbs.nl',
];

/** Exam bodies, scholarship bodies and national agencies that do not sit under a government suffix. */
export const EXACT_HOSTS = [
  // Germany
  'www.daad.de', 'www2.daad.de', 'www.daad-turkiye.org', 'www.uni-assist.de', 'uni-assist.de', 'www.hochschulstart.de', 'www.testdaf.de', 'www.testas.de',
  'www.kmk.org', 'www.hrk.de', 'www.hochschulkompass.de', 'www.gesetze-im-internet.de', 'www.auswaertiges-amt.de', 'www.germany.info', 'www.bmas.de',
  'www.minijob-zentrale.de', 'www.deutschlandstipendium.de', 'www.study-in-germany.com',
  // German city and state authorities, student services (public bodies)
  'www.berlin.de', 'service.berlin.de', 'stadt.muenchen.de', 'mwk.baden-wuerttemberg.de', 'www.stwdo.de', 'www.stw-bremen.de',
  // France, Spain, Belgium (official administration portals run by the state)
  'www.service-public.fr', 'www.urssaf.fr', 'www.campusfrance.org', 'www.belgium.be', 'www.mpr.gob.es',
  // Netherlands, Ireland, intergovernmental
  'ind.nl', 'www.studielink.nl', 'www.studyinnl.org', 'www.irishimmigration.ie', 'www.hcch.net',
  // Italy (national agencies and regional right-to-study bodies)
  'www.universitaly.it', 'www.cimea.it', 'www.cisiaonline.it', 'cisiaonline.it', 'ardi.cimea.it',
  'www.laziodisco.it', 'laziodisco.it', 'www.edisu.piemonte.it', 'clio.edisu-piemonte.it', 'www.esu.pd.it', 'www.er-go.it',
  // United Kingdom, United States, Canada
  'www.ucas.com', 'www.chevening.org', 'www.britishcouncil.org.tr', 'www.ukcisa.org.uk', 'www.ucat.ac.uk',
  'www.commonapp.org', 'www.act.org', 'www.gmac.com', 'www.mba.com', 'www.fulbright.org.tr', 'fulbright.org.tr', 'www.fulbright.org',
  // Language exams
  'www.ielts.org', 'ielts.org', 'ielts.idp.com', 'www.ets.org', 'www.tr.ets.org', 'www.cambridgeenglish.org', 'www.telc.net', 'shop.telc.net',
  // Hungary and Poland scholarship and agency sites
  'stipendiumhungaricum.hu', 'tka.hu', 'www.gov.pl', 'nawa.gov.pl',
  // Turkey
  'www.yok.gov.tr', 'denklik.yok.gov.tr',
  // Universities, for a profile page of that university only (each host opened by a person before it was added)
  'www.tum.de', // Technical University of Munich, opened 2026-11-11
  'www.uni-mannheim.de', // University of Mannheim, opened 2026-11-12 (title "University of Mannheim")

];

const LOWER = (s) => String(s ?? '').toLowerCase();

/** The lower-case host of an http(s) URL, or null. */
export function hostOf(url) {
  try {
    const u = new URL(String(url));
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.hostname.toLowerCase() : null;
  } catch {
    return null;
  }
}

const suffixMatches = (host, suffix) => host === suffix.slice(1) || host.endsWith(suffix);

/** A policy over the shared list plus extras (extras exist for tests and for a person's one-off extension in code). */
export function createHostPolicy({ extraHosts = [], extraSuffixes = [] } = {}) {
  const exact = new Set([...EXACT_HOSTS, ...extraHosts].map(LOWER));
  const suffixes = [...OFFICIAL_SUFFIXES, ...extraSuffixes].map(LOWER);
  return {
    /** `{ official, host, via?, reason? }` for one URL. */
    classify(url) {
      const host = hostOf(url);
      if (!host) return { official: false, host: null, reason: 'not a usable http(s) URL' };
      if (exact.has(host)) return { official: true, host, via: 'exact-host' };
      const s = suffixes.find((x) => suffixMatches(host, x));
      if (s) return { official: true, host, via: `suffix ${s}` };
      return { official: false, host, reason: `host ${host} is not on the official-host list (scripts/engine/official-hosts.mjs)` };
    },
  };
}

const defaultPolicy = createHostPolicy();
export const classifyUrl = (url) => defaultPolicy.classify(url);

/** Hosts of the `sources:` entries in the frontmatter of every page under src/content/pages. */
export function citedHosts(root = process.cwd()) {
  const hosts = new Set();
  for (const file of walkFiles(join(root, 'src/content/pages')).filter((f) => f.endsWith('.md'))) {
    const m = readFileSync(file, 'utf8').match(/^---\r?\n([\s\S]*?)\r?\n---/);
    if (!m) continue;
    const lines = m[1].split(/\r?\n/);
    let inSources = false;
    for (const line of lines) {
      if (/^sources:/.test(line)) {
        inSources = true;
        continue;
      }
      if (inSources && /^\S/.test(line) && !/^\s*-/.test(line)) inSources = false;
      if (!inSources) continue;
      for (const u of line.matchAll(/url:\s*["']?(https?:\/\/[^"'\s,}]+)/g)) {
        const h = hostOf(u[1]);
        if (h) hosts.add(h);
      }
    }
  }
  return hosts;
}

/** Cited hosts the list does not cover, sorted: the candidates a person looks at when the list is too strict. */
export function reviewList(root = process.cwd(), policy = defaultPolicy) {
  return [...citedHosts(root)].filter((h) => !policy.classify(`https://${h}/`).official).sort();
}

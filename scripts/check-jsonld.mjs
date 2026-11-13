// check-jsonld: structured-data gate over a built dist/ (plan section 14). Port of Avrupa Goc
// jsonld.mjs check() lines 164-173, plus page-level rules that need the rendered HTML.
//
// Usage: node scripts/check-jsonld.mjs [dist] [--env production|preview]
// Rules: every application/ld+json block parses; exactly one graph per page; the `#webpage` node of the
// page's own canonical exists; Organization is full on "/" and compact elsewhere; no aggregateRating,
// review or potentialAction; breadcrumb items are complete and the last one is the canonical; every
// FAQPage question is visible on the page (answers: warning); LocalBusiness has a name and an address.
import { resolve } from 'node:path';
import {
  EM_DASH, ORIGIN, Reporter, canonicalHref, htmlFiles, isMain, parseArgs, parsePage, resolveEnv, visibleText,
} from './lib/common.mjs';

const FORBIDDEN_KEYS = ['aggregateRating', 'review', 'reviews', 'potentialAction'];
const FORBIDDEN_TYPES = ['AggregateRating', 'Review', 'SearchAction'];
const ABSOLUTE_URL = /^https:\/\/[^/\s]+\/\S*$/;
const COMPACT_ORG_KEYS = new Set(['@type', '@id', 'name', 'url', 'logo']);
// sameAs is optional: it is empty until the client confirms the social profile URLs (decision U1).
const FULL_ORG_KEYS = ['email', 'telephone', 'areaServed'];

const norm = (s) => String(s).replace(/\s+/g, ' ').trim();
const typesOf = (node) => (Array.isArray(node?.['@type']) ? node['@type'].map(String) : node?.['@type'] ? [String(node['@type'])] : []);
const stripTags = (s) => norm(String(s).replace(/<[^>]*>/g, ' '));

function walk(value, visit, where = '@graph') {
  if (Array.isArray(value)) value.forEach((v, i) => walk(v, visit, `${where}[${i}]`));
  else if (value && typeof value === 'object') {
    visit(value, where);
    for (const [k, v] of Object.entries(value)) walk(v, visit, `${where}.${k}`);
  }
}

/** Problems of one page's graph. `page` = { path, canonical, text }. */
export function graphProblems(graph, page, warnings = []) {
  const out = [];
  const nodes = graph?.['@graph'];
  if (graph?.['@context'] !== 'https://schema.org') out.push('@context must be https://schema.org');
  if (!Array.isArray(nodes)) return [...out, '@graph must be an array'];

  walk(nodes, (obj, where) => {
    for (const key of FORBIDDEN_KEYS) if (key in obj) out.push(`${where}: forbidden property "${key}"`);
    for (const t of typesOf(obj)) if (FORBIDDEN_TYPES.includes(t)) out.push(`${where}: forbidden type "${t}"`);
    for (const [k, v] of Object.entries(obj)) {
      if (typeof v === 'string' && v.includes(EM_DASH)) out.push(`${where}.${k}: contains U+2014`);
    }
  });

  const ids = new Set();
  nodes.forEach((node, i) => {
    const at = `@graph[${i}] ${typesOf(node).join('/') || '(no type)'}`;
    const id = node?.['@id'];
    if (typesOf(node).length === 0) out.push(`${at}: node without @type`);
    if (typeof id !== 'string' || !ABSOLUTE_URL.test(id)) out.push(`${at}: @id must be an absolute URL`);
    else if (ids.has(id)) out.push(`${at}: duplicate @id ${id}`);
    else ids.add(id);
  });

  const webPage = nodes.find((n) => typeof n?.['@id'] === 'string' && n['@id'].endsWith('#webpage'));
  if (!webPage) out.push('no #webpage node');
  else if (page.canonical && webPage['@id'] !== `${page.canonical}#webpage`) {
    out.push(`#webpage @id "${webPage['@id']}" is not the page's own canonical + #webpage`);
  }

  const orgs = nodes.filter((n) => typesOf(n).includes('Organization'));
  if (orgs.length !== 1) out.push(`expected 1 Organization node, found ${orgs.length}`);
  else {
    const org = orgs[0];
    if (org['@id'] !== `${ORIGIN}/#organization`) out.push(`Organization @id is "${org['@id']}"`);
    if (page.path === '/') {
      for (const key of FULL_ORG_KEYS) if (!org[key]) out.push(`Organization on "/" must be full: missing ${key}`);
      if (!org.sameAs) warnings.push('Organization on "/" has no sameAs (social profiles not confirmed yet)');
    } else {
      const extra = Object.keys(org).filter((k) => !COMPACT_ORG_KEYS.has(k));
      if (extra.length) out.push(`Organization must be compact off the home page, has: ${extra.join(', ')}`);
    }
  }

  nodes.forEach((node, i) => {
    const at = `@graph[${i}]`;
    const types = typesOf(node);
    if (types.includes('LocalBusiness')) {
      const a = node.address;
      if (!node.name || !a || !a.streetAddress || !a.addressLocality) out.push(`${at}: LocalBusiness needs name + address`);
    }
    if (types.includes('BreadcrumbList')) {
      const items = node.itemListElement;
      if (!Array.isArray(items) || items.length < 2) out.push(`${at}: BreadcrumbList needs 2+ items`);
      else {
        items.forEach((li, k) => {
          const ok = li?.['@type'] === 'ListItem' && li.position === k + 1 && typeof li.name === 'string' && li.name.trim() !== '' &&
            typeof li.item === 'string' && ABSOLUTE_URL.test(li.item);
          if (!ok) out.push(`${at}: BreadcrumbList item ${k + 1} needs position, name and an absolute item`);
        });
        const last = items[items.length - 1];
        if (page.canonical && last?.item !== page.canonical) out.push(`${at}: last breadcrumb item "${last?.item}" is not the canonical`);
      }
    }
    if ((types.includes('Article') || types.includes('BlogPosting')) && !node.headline) out.push(`${at}: Article without headline`);
    if (types.includes('FAQPage')) {
      const qs = node.mainEntity;
      if (!Array.isArray(qs) || qs.length === 0) out.push(`${at}: FAQPage without questions`);
      else {
        const text = norm(page.text);
        qs.forEach((q, k) => {
          const answer = q?.acceptedAnswer?.text;
          if (q?.['@type'] !== 'Question' || !q.name || !answer) out.push(`${at}: FAQ question ${k + 1} incomplete`);
          else {
            if (!text.includes(norm(q.name))) out.push(`${at}: FAQ question ${k + 1} is not visible on the page: "${norm(q.name).slice(0, 60)}"`);
            if (!text.includes(stripTags(answer))) warnings.push(`${at}: FAQ answer ${k + 1} is not found verbatim in the visible text`);
          }
        });
      }
    }
  });
  return out;
}

export function run(distArg, opts = {}) {
  const dist = resolve(distArg);
  const env = opts.env ?? resolveEnv({});
  const rep = new Reporter('check-jsonld');
  const files = htmlFiles(dist);
  if (files.length === 0) rep.fail(dist, 'no .html files found (did the build run?)');
  for (const file of files) {
    if (env === 'preview' && file.path.startsWith('/dev/')) continue; // preview dev pages have no SEO head
    const { document } = parsePage(file.abs);
    const blocks = [...document.querySelectorAll('script[type="application/ld+json"]')];
    if (blocks.length !== 1) {
      rep.fail(file.rel, `${blocks.length} JSON-LD blocks, expected exactly 1 graph`);
      continue;
    }
    let graph;
    try {
      graph = JSON.parse(blocks[0].textContent ?? '');
    } catch (e) {
      rep.fail(file.rel, `JSON-LD does not parse: ${e.message}`);
      continue;
    }
    const body = document.body ?? document.documentElement;
    const text = visibleText(body);
    const faqPage = ((graph['@graph'] ?? []).find((n) => typesOf(n).includes('FAQPage')));
    // Collapsed FAQ answers still count as visible text: they are in the DOM (details/accordion), not display:none by script.
    const warnings = [];
    const problems = graphProblems(graph, { path: file.path, canonical: canonicalHref(document), text: faqPage ? text : '' }, warnings);
    problems.forEach((p) => rep.fail(file.rel, p));
    warnings.forEach((w) => rep.warn(file.rel, w));
  }
  return { rep, pages: files.length };
}

if (isMain(import.meta.url)) {
  const { flags, positional } = parseArgs(process.argv.slice(2), { strings: ['env'] });
  const env = resolveEnv(flags);
  const { rep, pages } = run(positional[0] ?? 'dist', { env });
  process.exit(rep.finish(`${pages} page(s) checked (${env})`));
}

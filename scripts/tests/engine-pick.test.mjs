import test from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { DEFAULT_SETTINGS } from '../engine/settings.mjs';
import { StepStop } from '../engine/util.mjs';
import { loadPickInputs, normalizeTopic, pickTopic } from '../engine/pick.mjs';

const REPO = fileURLToPath(new URL('../..', import.meta.url));

let rank = 0;
const row = (over = {}) =>
  normalizeTopic(
    {
      topic: 'los angeles',
      type: 'city-guide',
      subtype: '',
      on_mission: true,
      state: 'open',
      rank: ++rank,
      traffic: 3547,
      best_url: 'academix.com.tr/sehir-rehberi/los-angeles',
      best_url_traffic: 3547,
      competitors: ['academix.com.tr'],
      cg_pages: [],
      related_cg_pages: [],
      keywords: [
        { keyword: 'los angeles', traffic: 2025, volume: 40500 },
        { keyword: 'abd los angeles', traffic: 41, volume: 590 },
        { keyword: 'los angeles kaliforniya', traffic: 29, volume: 90 },
      ],
      ...over,
    },
    rank,
  );
const page = (path, over = {}) => ({ path, title: `${path} | Campus Global`, h1: `${path} h1`, headTerm: null, supportingTerms: [], file: `src/content/pages${path}index.md`, ...over });
const COUNTRIES = { amerika: 'Amerika', fransa: 'Fransa', almanya: 'Almanya', ingiltere: 'İngiltere', malta: 'Malta' };
const base = () => ({
  topics: [row()],
  extraTopics: [],
  targets: { '/sinavlar/ielts/': { primary: 'ielts sınavı', volume: 1, secondary: [], year: false } },
  register: [{ id: 'R001', path: '/sinavlar/', headTerm: 'sınavlar' }],
  pages: [
    page('/'),
    page('/sinavlar/', { file: 'src/content/pages/sinav/index.md' }),
    page('/rehber/', { file: 'src/content/pages/rehber/index.md' }),
    page('/ulkeler/', { file: 'src/content/pages/pillars/index.md' }),
    page('/ulkeler/amerika/', { file: 'src/content/pages/pillars/amerika.md' }),
    page('/universite/', { file: 'src/content/pages/uni/hub.md' }),
    page('/universite/almanya/', { file: 'src/content/pages/uni/almanya.md' }),
  ],
  redirects: [],
  countries: COUNTRIES,
  settings: structuredClone(DEFAULT_SETTINGS),
  today: '2026-11-11',
});

test('normalizeTopic reads a backlog row: keywords with volumes, competitor URL with https, rank', () => {
  const t = row({ rank: 7 });
  assert.equal(t.rank, 7);
  assert.equal(t.competitorUrl, 'https://academix.com.tr/sehir-rehberi/los-angeles');
  assert.equal(t.volume, 40500);
  assert.deepEqual(t.keywords[1], { kw: 'abd los angeles', v: 590 });
  const plain = normalizeTopic({ topic: 'x konu', type: 'fresh', keywords: ['x konu', 'x konu ne'], best_url: 'a.com/b', topic_rank_by_traffic: 711 }, 1);
  assert.deepEqual(plain.keywords[1], { kw: 'x konu ne', v: 0 });
  assert.equal(plain.rank, 711);
});

test('a city guide becomes /ulkeler/<country>/<city>/ with the country hub, competitor, spelling and questions', () => {
  const { brief } = pickTopic(base());
  assert.equal(brief.path, '/ulkeler/amerika/los-angeles/');
  assert.equal(brief.type, 'city-guide');
  assert.equal(brief.country, 'amerika');
  assert.deepEqual(brief.place, { kind: 'city', name: 'Los Angeles', slug: 'los-angeles' });
  assert.deepEqual(brief.hub, { path: '/ulkeler/amerika/', file: 'src/content/pages/pillars/amerika.md' });
  assert.equal(brief.competitor.url, 'https://academix.com.tr/sehir-rehberi/los-angeles');
  assert.equal(brief.display, 'Los Angeles');
  assert.equal(brief.slug, 'amerika-los-angeles');
  assert.equal(brief.line, 'rehber');
  assert.ok(brief.questions.includes('abd los angeles'));
  assert.deepEqual(brief.breadcrumb.at(-2), ['Amerika', '/ulkeler/amerika/']);
  assert.match(brief.audience, /veli/);
});

test('a university profile goes to /universite/<country>/<slug>/ with the line uni and the country hub', () => {
  const input = base();
  input.topics = [row({ topic: 'münih teknik üniversitesi', type: 'university-profile', best_url: 'elt.com.tr/almanyada-universite-egitimi/munih-teknik-universitesi', keywords: [{ keyword: 'münih teknik üniversitesi', volume: 2400 }, { keyword: 'tum', volume: 900 }] })];
  const { brief } = pickTopic(input);
  assert.equal(brief.path, '/universite/almanya/munih-teknik-universitesi/');
  assert.equal(brief.line, 'uni');
  assert.equal(brief.hub.path, '/universite/almanya/');
  assert.equal(brief.display, 'Münih Teknik Üniversitesi');
  assert.deepEqual(brief.breadcrumb[1], ['Üniversite', '/universite/']);
});

test('a fresh topic keeps the country segment and the correct spelling; the search form is listed', () => {
  const input = base();
  input.topics = [row({ topic: 'fransa da asgari ücret', type: 'fresh', best_url: 'endlessabroad.com.tr/blog/fransa-asgari-ucret', keywords: [{ keyword: 'fransa da asgari ücret', volume: 6600 }, { keyword: 'fransa da asgari ücret ne kadar', volume: 300 }] })];
  const { brief } = pickTopic(input);
  assert.equal(brief.path, '/ulkeler/fransa/asgari-ucret/');
  assert.equal(brief.slug, 'fransa-asgari-ucret');
  assert.equal(brief.display, 'Fransa’da asgari ücret');
  assert.ok(brief.searchForms.includes('fransa da asgari'));
  assert.deepEqual(brief.properNames, ['Fransa']);
  assert.equal(brief.hub.path, '/ulkeler/', '/ulkeler/fransa/ is not a page, so the link goes to the countries hub');
  assert.equal(brief.ymyl, true);
  assert.equal(brief.year, true);
});

test('a country guide without a place uses the rest of the topic, or "rehber" when only question words are left', () => {
  const input = base();
  input.topics = [row({ topic: 'amerika eyaletleri', type: 'country-guide', keywords: [] })];
  assert.equal(pickTopic(input).brief.path, '/ulkeler/amerika/eyaletleri/');
  input.topics = [row({ topic: 'malta nerede', type: 'country-guide', keywords: [] })];
  assert.equal(pickTopic(input).brief.path, '/ulkeler/malta/rehber/');
});

test('covered, partial, domestic, school, price and unsupported types are skipped with a reason', () => {
  const input = base();
  input.topics = [
    row({ topic: 'aaa', state: 'covered', cg_pages: ['/x/'] }),
    row({ topic: 'bbb', state: 'partial', cg_pages: ['/y/'] }),
    row({ topic: 'ccc', type: 'domestic', on_mission: false }),
    row({ topic: 'iskoçya dil okulu', type: 'country-guide' }),
    row({ topic: 'amerika üniversite fiyatları', type: 'country-guide' }),
    row({ topic: 'dünya üniversite sıralaması', type: 'university-list' }),
    row({ topic: 'los angeles film okulu', type: 'program' }),
  ];
  assert.throws(() => pickTopic(input), (e) => {
    const reasons = e.details.skipped.map((s) => s.reason);
    assert.match(reasons[0], /covered by \/x\//);
    assert.match(reasons[1], /partly covered by \/y\//);
    assert.match(reasons[2], /domestic/);
    assert.match(reasons[3], /school/);
    assert.match(reasons[4], /price/);
    assert.match(reasons[5], /not written by the engine/);
    assert.match(reasons[6], /school/);
    return e instanceof StepStop;
  });
});

test('ownership: a topic owned by a page, a register head term or a strong secondary is skipped', () => {
  for (const patch of [
    (i) => i.register.push({ id: 'R002', path: '/x/', headTerm: 'los angeles' }),
    (i) => i.pages.push(page('/dil-okullari/amerika/los-angeles/', { title: 'Los Angeles dil okulları | Campus Global' })),
    (i) => {
      i.topics = [row({ keywords: [{ keyword: 'los angeles', volume: 40500 }, { keyword: 'la', volume: 27100 }] })];
      i.register.push({ id: 'R003', path: '/z/', headTerm: 'la' });
    },
  ]) {
    const input = base();
    patch(input);
    assert.throws(() => pickTopic(input), /owned/);
  }
});

test('a taken path (page, planned route, untracked page) is never proposed', () => {
  for (const patch of [(i) => (i.planned = ['/ulkeler/amerika/los-angeles/']), (i) => (i.untrackedPaths = ['/ulkeler/amerika/los-angeles/'])]) {
    const input = base();
    patch(input);
    assert.throws(() => pickTopic(input), /already used/);
  }
});

test('a city guide with an unknown place is skipped and names the table to extend', () => {
  const input = base();
  input.topics = [row({ topic: 'atlantis', keywords: [] })];
  assert.throws(() => pickTopic(input), /PLACES/);
});

test('ranking follows the backlog rank; --type and blockedTopics narrow it; settings.types is honoured', () => {
  const input = base();
  input.topics = [row({ topic: 'amerika eyaletleri', type: 'country-guide', rank: 2, keywords: [] }), row({ topic: 'houston', rank: 5, keywords: [] })];
  assert.equal(pickTopic(input).brief.primary, 'amerika eyaletleri');
  assert.equal(pickTopic({ ...input, type: 'city-guide' }).brief.primary, 'houston');
  input.settings.blockedTopics = ['amerika eyaletleri'];
  assert.equal(pickTopic(input).brief.primary, 'houston');
  input.settings.types = ['fresh'];
  assert.throws(() => pickTopic(input), /no open topic/);
  assert.throws(() => pickTopic({ ...base(), type: 'school' }), /--type must be one of/);
});

test('--topic names a backlog topic by text or slug, also outside the top 150 when it is on mission', () => {
  const input = base();
  input.extraTopics = [row({ topic: "fransa'da asgari ücret", type: 'fresh', rank: 711, keywords: [] }), row({ topic: 'fransa nın meşhur yerleri', type: 'domestic', on_mission: false })];
  assert.equal(pickTopic({ ...input, topic: "fransa'da asgari ücret" }).brief.path, '/ulkeler/fransa/asgari-ucret/');
  assert.equal(pickTopic({ ...input, topic: 'los-angeles' }).brief.primary, 'los angeles');
  assert.throws(() => pickTopic({ ...input, topic: 'fransa nın meşhur yerleri' }), /no backlog topic/);
  assert.throws(() => pickTopic({ ...input, topic: 'yok' }), /no backlog topic/);
});

test('the real inputs load: backlog rows, tracked pages only, and a real pick of each needed type', () => {
  const input = loadPickInputs(REPO);
  assert.equal(input.topics.length, 150);
  assert.ok(input.pages.length > 300 && input.register.length > 200);
  assert.ok(input.pages.every((p) => !p.file.startsWith('src/content/pages/okullar/') || !input.untrackedPaths.includes(p.path)));
  for (const type of ['city-guide', 'country-guide', 'university-profile']) {
    const { brief } = pickTopic({ ...input, settings: structuredClone(DEFAULT_SETTINGS), type, today: '2026-11-11' });
    assert.equal(brief.type, type);
    assert.ok(!input.pages.some((p) => p.path === brief.path));
    assert.match(brief.competitor.url, /^https:\/\//);
  }
});

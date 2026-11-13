// WP-06 sections: rendered markup (Astro Container API) and the pure helpers.
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { parseHTML } from 'linkedom';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import Hero from '@/components/sections/Hero.astro';
import ProofStrip from '@/components/sections/ProofStrip.astro';
import MiniProofBar from '@/components/sections/MiniProofBar.astro';
import Process from '@/components/sections/Process.astro';
import QuestionForm from '@/components/sections/QuestionForm.astro';
import SubChooser from '@/components/sections/SubChooser.astro';
import LaneChooser from '@/components/sections/LaneChooser.astro';
import DestinationGrid from '@/components/sections/DestinationGrid.astro';
import ProofPanel from '@/components/sections/ProofPanel.astro';
import ResultTicker from '@/components/sections/ResultTicker.astro';
import SocialProofToast from '@/components/sections/SocialProofToast.astro';
import StoryCards from '@/components/sections/StoryCards.astro';
import { ticker } from '@/data/proof';
import StoryViewer from '@/components/story/StoryViewer.astro';
import KitchenSink from '@/components/dev/KitchenSink.astro';
import { filterCounts, resolveTiles } from '@/components/sections/destinations';
import { homeDestinations, homeFilters, homeProcessSteps } from '@/components/sections/defaults';
import { countAttrs, figureText } from '@/components/sections/proof-format';
import { gravity, type StoryRef } from '@/components/sections/stories';
import { isProd } from '@/lib/placeholder';

vi.mock('astro:content', () => {
  const files = import.meta.glob('/src/content/offices/*.json', { eager: true, import: 'default' });
  return {
    getCollection: async (name: string) =>
      name === 'offices' ? Object.entries(files).map(([id, data]) => ({ id, collection: name, data })) : [],
  };
});

let container: AstroContainer;
beforeAll(async () => {
  container = await AstroContainer.create();
});
const docOf = (html: string) => parseHTML(`<!doctype html><html><body><main>${html}</main></body></html>`).document;

const story = (key: string, sample = true): StoryRef => ({
  key, sub: `${key} sub`, place: 'Almanya', flag: 'de', railLabel: key, railSub: 'Lisans',
  formProgram: 'uni', formCountry: 'Almanya', parent: false, isSample: sample, thumb: `/t/${key}.webp`,
  mention: null, card: null,
  slides: [{ img: `/s/${key}.webp`, alt: 'Örnek görsel', kicker: 'Başlarken', title: 'İlk endişesi neydi?', text: '[veri: x]', end: true }],
});

describe('proof-format', () => {
  it('prints figures like the mock', () => {
    expect(figureText({ value: 12500, kind: '+' })).toBe('12.500+');
    expect(figureText({ value: 96, kind: '%' })).toBe('%96');
    expect(figureText({ value: 4.9, kind: 'plain', decimals: 1 })).toBe('4,9');
    expect(countAttrs({ value: 96, kind: '%' })).toEqual({ 'data-cg-count': '96', 'data-prefix': '%' });
  });
  it('maps percent focal points to sharp gravity', () => {
    expect(gravity('72% 66%')).toBe('right');
    expect(gravity('10% 90%')).toBe('bottom left');
    expect(gravity('50% 50%')).toBe('center');
    expect(gravity(undefined)).toBeUndefined();
  });
});

describe('resolveTiles (destinations)', () => {
  // resolveLink() keeps planned paths on preview only, so this case is preview-only.
  it.skipIf(isProd)('preview: the 16 home tiles with counts 16/12/7/11, all conditional', () => {
    const tiles = resolveTiles(homeDestinations, false);
    expect(tiles).toHaveLength(16);
    expect(filterCounts(tiles, homeFilters)).toEqual([16, 12, 7, 11]);
    expect(tiles.every((t) => t.conditional)).toBe(true);
    // Priority countries first (user decision 2026-11-04); Çekya got its tile once its pages were built.
    expect(tiles.slice(0, 7).map((t) => t.country)).toEqual(['italya', 'almanya', 'polonya', 'macaristan', 'cekya', 'ingiltere', 'amerika']);
    expect(tiles[1]).toMatchObject({ name: 'Almanya', flag: 'de', href: '/universite/almanya/', programs: ['dil', 'universite', 'yukseklisans'] });
  });
  it('production: unconfirmed country lines render no tile', () => {
    expect(resolveTiles(homeDestinations, true)).toEqual([]);
  });
  it('unknown country fails the build', () => {
    expect(() => resolveTiles([{ country: 'atlantis', line: 'dil' }], false)).toThrow(/unknown country/);
  });
});

describe.skipIf(isProd)('section markup (preview build)', () => {
  it('Hero inner: one h1#hero-title, pill, rail + ring-add, player, no home markers', async () => {
    const html = await container.renderToString(Hero, {
      props: { variant: 'inner', pill: 'Üniversite · Lisans', h1: 'Lisansı dünyanın başka bir yerinde yaz.', lead: 'Lead', stories: [story('a'), story('b')] },
    });
    const doc = docOf(html);
    expect(doc.querySelectorAll('h1').length).toBe(1);
    expect(doc.querySelector('section[aria-labelledby="hero-title"] h1#hero-title .hl')?.textContent).toContain('Lisansı');
    expect(doc.querySelector('.pill')?.textContent).toBe('Üniversite · Lisans');
    expect(doc.querySelectorAll('#rail .story-btn[data-story]').length).toBe(2);
    expect(doc.querySelector('#ring-add')).not.toBeNull();
    expect(doc.querySelector('#hero-player[data-cg~="story-player"]')).not.toBeNull();
    expect(doc.querySelector('#hero-cta')?.getAttribute('data-local-anchor')).toBe('#ucretsiz-danismanlik');
    expect(doc.querySelector('.cg-hero-proof, .cg-l-short, .cg-hv')).toBeNull();
    // UX pass A4: one sample label per block, the rail caption, no badge per ring.
    expect(doc.querySelectorAll('.ring-badge').length).toBe(0);
    expect(doc.querySelector('.rail-note[data-sample]')).not.toBeNull();
  });

  it('Hero without stories: no rail, no player column', async () => {
    const doc = docOf(await container.renderToString(Hero, { props: { h1: 'Başlık burada duruyor', lead: 'Lead' } }));
    expect(doc.querySelector('#rail, #hero-player')).toBeNull();
  });

  it('Hero splits "Kicker: hook" into a kicker line and the highlighted hook, without the pill (A1)', async () => {
    const doc = docOf(await container.renderToString(Hero, {
      props: { variant: 'inner', pill: 'Üniversite · İtalya', h1: 'İtalya’da üniversite okumak: önce bölümün sınavına bak.', lead: 'Lead' },
    }));
    const h1 = doc.querySelector('h1#hero-title');
    expect(h1?.querySelector('.h1-kw')?.textContent).toBe('İtalya’da üniversite okumak: ');
    expect(h1?.querySelector('.hl')?.textContent).toBe('Önce bölümün sınavına bak.');
    expect(h1?.textContent).toBe('İtalya’da üniversite okumak: Önce bölümün sınavına bak.');
    expect(doc.querySelector('.pill')).toBeNull();
    const q = docOf(await container.renderToString(Hero, { props: { h1: 'Work & Travel nedir? Tatile benzer, ama bir programdır.', lead: 'Lead' } }));
    expect(q.querySelector('h1')?.textContent).toBe('Work & Travel nedir? Tatile benzer, ama bir programdır.');
  });

  it('Hero with one parent story: no rail, no player; the toc card takes the right column (A6, A7)', async () => {
    const veli = { ...story('veli'), parent: true };
    const toc = Array.from({ length: 8 }, (_, i) => ({ id: `h-${i}`, text: `Başlık ${i}` }));
    const doc = docOf(await container.renderToString(Hero, { props: { h1: 'Başlık burada duruyor', lead: 'Lead', stories: [veli], toc } }));
    expect(doc.querySelector('#rail, #hero-player')).toBeNull();
    expect(doc.querySelectorAll('.hero-side-list a[href^="#h-"]').length).toBe(6);
    expect(doc.querySelector('.hero-side-more')?.getAttribute('href')).toBe('#icerik');
    const facts = docOf(await container.renderToString(Hero, { props: { h1: 'Başlık burada duruyor', lead: 'Lead', facts: [{ value: '4', label: 'a' }, { value: '', label: 'b', gap: 'x' }, { value: '2', label: 'c' }] } }));
    expect(Array.from(facts.querySelectorAll('.hero-side-fact dd')).map((d) => d.textContent)).toEqual(['4', '2']);
  });

  it('ProofStrip: final figures in the HTML, sample badge, no ICEF pill (2026-11-10)', async () => {
    const doc = docOf(await container.renderToString(ProofStrip, { props: { line: 'uni' } }));
    const stats = Array.from(doc.querySelectorAll('.cg-strip-stats [data-cg-count]')).map((e) => e.textContent);
    expect(stats).toEqual(['2.100+', '%93', '4,9']);
    expect(doc.querySelector('.cg-strip-t [data-sample]')).not.toBeNull();
    expect(doc.querySelector('.cg-icef-pill')).toBeNull();
  });

  it('ProofStrip for a line without a strip renders nothing (A5)', async () => {
    const doc = docOf(await container.renderToString(ProofStrip, { props: { line: 'sinav' } }));
    expect(doc.querySelector('.cg-strip')).toBeNull();
  });

  it('ProofStrip on a country page keeps only that country’s results (A5)', async () => {
    const it = docOf(await container.renderToString(ProofStrip, { props: { line: 'uni', country: 'it' } }));
    expect(it.querySelector('.cg-strip-res')).toBeNull();
    const de = docOf(await container.renderToString(ProofStrip, { props: { line: 'uni', country: 'de' } }));
    expect(de.querySelectorAll('.cg-strip-res .cg-res').length).toBe(1);
  });

  it('MiniProofBar: sample figures, no IAS item (2026-11-10)', async () => {
    const doc = docOf(await container.renderToString(MiniProofBar));
    expect(Array.from(doc.querySelectorAll('.cg-mini-list b')).map((b) => b.textContent)).toEqual(['%96', '4,9']);
  });

  it('Process full: marks, outputs, assure, stepper, parent thread hidden', async () => {
    const doc = docOf(await container.renderToString(Process, { props: { variant: 'full', steps: homeProcessSteps } }));
    expect(doc.querySelectorAll('svg.step-mark').length).toBe(10);
    expect(doc.querySelectorAll('svg.step-mark--done').length).toBe(2);
    expect(doc.querySelectorAll('#panel-student .msg-out').length).toBe(5);
    expect(doc.querySelectorAll('.msg-assure').length).toBe(1);
    expect(doc.querySelectorAll('[data-cgs-go]').length).toBe(5);
    expect(doc.querySelector('.how-side .how-intro')).not.toBeNull();
    expect(doc.querySelector('.how-side .how-notes')).not.toBeNull();
    expect(doc.getElementById('panel-parent')?.hasAttribute('hidden')).toBe(true);
    expect(doc.querySelector('.chat-head [data-for="student"]')?.textContent).toBe('Beş adım, senin sorularınla');
  });

  // 2026-11-05 (user): inner pages use the home's logo assembly marks too, and the notes sit under the
  // intro in the side column instead of after the chat.
  it('Process basic: logo marks on numbered pills, intro and notes in the side column, hl title', async () => {
    const doc = docOf(await container.renderToString(Process, { props: { steps: homeProcessSteps.slice(0, 4), title: 'Başlık' } }));
    expect(doc.querySelectorAll('.msg-out, .cg-stepper').length).toBe(0);
    expect(doc.querySelectorAll('#panel-student svg.step-mark').length).toBe(4);
    expect(doc.querySelectorAll('#panel-student .sep-num').length).toBe(4);
    expect(doc.querySelector('#how-title .hl')?.textContent).toBe('Başlık');
    expect(doc.querySelector('#nasil-calisiyoruz')?.getAttribute('data-cg')).toContain('assembly');
    const grid = doc.querySelector('.how-grid');
    expect(Array.from(grid?.children ?? []).map((c) => c.className)).toEqual(['how-side', 'how-chat']);
    expect(Array.from(doc.querySelector('.how-side')?.children ?? []).map((c) => c.className)).toEqual(['how-intro', 'how-notes']);
  });

  it('QuestionForm: DOM contract ids, real POST, hidden store fields, opens empty', async () => {
    const doc = docOf(await container.renderToString(QuestionForm, { props: { program: 'uni' } }));
    const form = doc.querySelector('form#soru');
    expect(form?.getAttribute('method')).toBe('post');
    expect(form?.getAttribute('action')).toBe('/api/lead');
    for (const id of ['q-name', 'q-phone', 'q-kvkk', 'q-done', 'q-name-err', 'q-phone-err', 'q-kvkk-err', 'q-program-text']) {
      expect(doc.getElementById(id), id).not.toBeNull();
    }
    expect(doc.getElementById('q-program-text')?.textContent).toBe('Seçtiğin yol: Üniversite (lisans)');
    expect(doc.querySelector('input[data-store="program"]')?.getAttribute('value')).toBe('uni');
    expect(doc.querySelector('input[name="form"]')?.getAttribute('value')).toBe('soru');
    expect((doc.getElementById('q-name') as HTMLInputElement | null)?.getAttribute('value')).toBeNull();
    expect(doc.querySelectorAll('.err:not([hidden])').length).toBe(0);
  });

  it('LaneChooser: 6 lanes with mock keys, gap chips, more links', async () => {
    const doc = docOf(await container.renderToString(LaneChooser));
    expect(Array.from(doc.querySelectorAll('.poll-opt')).map((b) => b.getAttribute('data-program'))).toEqual([
      'dil', 'universite', 'yukseklisans', 'lise', 'yazokulu', 'workandtravel',
    ]);
    expect(doc.querySelectorAll('.poll-detail[hidden]').length).toBe(6);
    expect(doc.querySelectorAll('.pd-places .ph').length).toBe(3);
    expect(doc.querySelector('#q-program-change')).not.toBeNull();
    expect(doc.querySelector('.poll-more')?.textContent).toContain('sınav hazırlığı (IELTS');
  });

  it('SubChooser: data-choices toggle markup, link resolved, optional form', async () => {
    const options = [
      { icon: 'route', name: 'A', hint: 'h', detail: 'Metin', link: { label: 'İletişim', path: '/iletisim/' } },
      { icon: 'school', name: 'B', hint: 'h', detail: '<p>HTML</p>' },
    ];
    const doc = docOf(await container.renderToString(SubChooser, { props: { options, question: 'Soru?', title: 'Başlık', qid: 'x', form: false } }));
    expect(doc.querySelector('.poll[data-choices]')).not.toBeNull();
    expect(doc.querySelectorAll('[data-choice]').length).toBe(2);
    expect(doc.querySelector('#x-d0 a')?.getAttribute('href')).toBe('/iletisim/');
    expect(doc.querySelector('#x-d1 p')?.textContent).toBe('HTML');
    expect(doc.querySelector('form#soru')).toBeNull();
  });

  it('DestinationGrid home: chips with build-time counts, data-programs, koşullu chip', async () => {
    const doc = docOf(await container.renderToString(DestinationGrid, { props: { tiles: homeDestinations, filters: homeFilters } }));
    expect(Array.from(doc.querySelectorAll('.fcount')).map((c) => c.textContent)).toEqual(['16', '12', '7', '11']);
    expect(doc.querySelectorAll('#dest-grid > li[data-programs]').length).toBe(16);
    expect(doc.querySelectorAll('.flag-round').length).toBe(16);
    expect(doc.querySelectorAll('[data-conditional]').length).toBe(16);
  });

  it('KitchenSink inner variant: one h1, unique mock ids, cg-page JSON', async () => {
    const html = await container.renderToString(KitchenSink, { props: { variant: 'inner' } });
    const doc = docOf(html);
    expect(doc.querySelectorAll('h1').length).toBe(1);
    for (const id of ['hero-title', 'soru', 'ulkeler', 'nasil-calisiyoruz', 'viewer', 'cg-page']) {
      expect(doc.querySelectorAll(`#${id}`).length, id).toBe(1);
    }
    expect(JSON.parse(doc.getElementById('cg-page')?.textContent ?? '{}').program).toBe('uni');
    expect(doc.querySelector('.cg-strip')).not.toBeNull();
    expect(doc.querySelector('.poll[data-choices]')).not.toBeNull();
  });

  it('StoryViewer: shell, player template with 7 build-time icons', async () => {
    const html = await container.renderToString(StoryViewer);
    const doc = docOf(html);
    expect(doc.querySelector('#viewer[hidden][data-cg="viewer"]')).not.toBeNull();
    expect(doc.querySelector('template#cg-player')).not.toBeNull();
    // template content is an inert fragment, so check the markup itself
    for (const n of ['pause', 'play', 'maximize-2', 'x', 'send', 'chevron-left', 'chevron-right']) {
      expect(html.includes(`lucide lucide-${n}`), n).toBe(true);
    }
    expect(html).not.toContain('data-lucide');
  });
});

// D5 + U1: in production every sample-only block disappears and no gap chip or sample marker leaks.
describe.runIf(isProd)('section markup (production build)', () => {
  const noLeaks = (html: string) => {
    expect(html).not.toContain('data-sample');
    expect(html).not.toContain('[veri:');
    expect(html).not.toContain('class="ph');
    expect(html).not.toContain('örnek');
  };

  it('ProofPanel keeps head, ICEF card and the 6-pin map only', async () => {
    const html = await container.renderToString(ProofPanel);
    const doc = docOf(html);
    expect(doc.querySelector('#kanit .cg-icef')).not.toBeNull();
    expect(doc.querySelectorAll('#kanit .cg-map .cg-pin').length).toBe(6);
    expect(doc.querySelector('.cg-counters, .cg-car, .cg-note')).toBeNull();
    noLeaks(html);
  });

  it('SocialProofToast with sample items renders nothing (D5)', async () => {
    expect((await container.renderToString(SocialProofToast, { props: { items: ticker } })).trim()).toBe('');
  });

  it('ResultTicker with sample items renders nothing', async () => {
    expect((await container.renderToString(ResultTicker, { props: { items: ticker } })).trim()).toBe('');
  });

  it('MiniProofBar with only sample figures renders nothing (2026-11-10: no IAS item)', async () => {
    expect((await container.renderToString(MiniProofBar)).trim()).toBe('');
  });

  it('ProofStrip with a sample strip renders nothing (2026-11-10: no ICEF pill)', async () => {
    const html = await container.renderToString(ProofStrip, { props: { line: 'uni' } });
    expect(docOf(html).querySelector('.cg-strip, .cg-icef-pill')).toBeNull();
    noLeaks(html);
  });

  it('Hero home without stories: no photo cards, no gap trust item, no rail', async () => {
    const html = await container.renderToString(Hero, { props: { variant: 'home', eyebrow: 'Yurtdışı eğitim danışmanlığı', h1: 'Gidenlerden dinle, sonra kendi planını yap.', lead: 'Lead' } });
    const doc = docOf(html);
    expect(doc.querySelectorAll('h1#hero-title').length).toBe(1);
    expect(doc.querySelector('.cg-hv, #rail, #hero-player')).toBeNull();
    // ICEF is not repeated under the hero (user 2026-11-05; top bar only), so no trust item is left.
    expect(Array.from(doc.querySelectorAll('.trust li')).map((li) => li.textContent)).toEqual([]);
    noLeaks(html);
  });

  it('StoryCards without visible stories renders nothing; LaneChooser has no gap chips', async () => {
    expect((await container.renderToString(StoryCards, { props: { stories: [] } })).trim()).toBe('');
    const lanes = await container.renderToString(LaneChooser);
    expect(docOf(lanes).querySelectorAll('.poll-opt').length).toBe(6);
    noLeaks(lanes);
  });
});

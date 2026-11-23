// Blog search (2026-11-23): Turkish folding and prefix matching, guide countries (city table), country counts and
// the browser driver (src/scripts/guide-search.ts) against a small DOM.
import { parseHTML } from 'linkedom';
import { describe, expect, it } from 'vitest';
import { CITY_COUNTRY, countryInKey, countryLabel, guideCountry } from '@/lib/guides/countries';
import { foldText, matchesQuery, queryWords, searchText } from '@/lib/guides/search';
import { bindGuideSearch } from '@/scripts/guide-search';
import { countryCounts, type GuideCard } from '@/templates/guide-data';

describe('foldText / matchesQuery', () => {
  it('folds Turkish letters, case and apostrophes', () => {
    expect(foldText('Almanya’da ÖĞRENCİ Vizesi, Işık Çağ Şüphe')).toBe('almanyada ogrenci vizesi isik cag suphe');
    expect(foldText('İNGİLTERE')).toBe('ingiltere');
    expect(foldText('  ')).toBe('');
  });

  const text = searchText(['Almanya öğrenci vizesi', 'Yüksek lisans için hesapta para', 'Vize ve izinler', 'Almanya']);

  it('needs every query word as the start of a word, in any order and any spelling', () => {
    for (const q of ['almanya vize', 'ALMANYA VİZE', 'vize almanya', 'yuksek lisans', 'yüksek lis', 'ögrenci', 'ogr'])
      expect(matchesQuery(queryWords(q), text), q).toBe(true);
    for (const q of ['ingiltere', 'almanya ingiltere', 'anya', 'vizeler']) expect(matchesQuery(queryWords(q), text), q).toBe(false);
  });

  it('a blank query matches everything', () => {
    expect(matchesQuery(queryWords(' '), '')).toBe(true);
  });
});

describe('guide countries', () => {
  it('maps every current city guide to its country', () => {
    const cases: Record<string, string> = {
      barcelona: 'ispanya', berlin: 'almanya', bonn: 'almanya', boston: 'amerika', bristol: 'ingiltere', 'cape-town': 'guney-afrika',
      chicago: 'amerika', dresden: 'almanya', dublin: 'irlanda', frankfurt: 'almanya', freiburg: 'almanya', heidelberg: 'almanya',
      houston: 'amerika', krakow: 'polonya', liverpool: 'ingiltere', londra: 'ingiltere', 'los-angeles': 'amerika', manchester: 'ingiltere',
      newcastle: 'ingiltere', ottawa: 'kanada', oxford: 'ingiltere', salamanca: 'ispanya', 'san-diego': 'amerika', 'santa-barbara': 'amerika',
      toronto: 'kanada', vancouver: 'kanada',
    };
    for (const [city, country] of Object.entries(cases)) {
      expect(CITY_COUNTRY[city], city).toBe(country);
      expect(guideCountry(`/rehber/sehirler/${city}/`), city).toBe(country);
    }
  });

  it('a country named in the key wins over a city; nations and case endings count', () => {
    expect(guideCountry('/rehber/ulkeler/amerika/eyaletler/kaliforniya/')).toBe('amerika');
    expect(guideCountry('/rehber/ulkeler/italya/sicilya/')).toBe('italya');
    expect(guideCountry('/rehber/ulkeler/galler/')).toBe('galler');
    expect(guideCountry('/rehber/irlanda-ogrenci-vizesi/')).toBe('irlanda');
    expect(guideCountry('/rehber/almanyada-yuksek-lisans/')).toBe('almanya');
    expect(guideCountry('/rehber/guney-afrika-vizesi/')).toBe('guney-afrika');
    expect(guideCountry('/rehber/londra-havalimanlari/')).toBe('ingiltere');
    expect(guideCountry('/rehber/gpa-nedir/')).toBeNull();
    expect(guideCountry('/rehber/almanca-konusulan-ulkeler/')).toBeNull();
    expect(countryInKey('romanya-gezisi')).toBeNull(); // not a countries.json id, and "roma" is a city, not a country
    expect(guideCountry('/rehber/romanya-gezisi/')).toBeNull();
    expect(countryLabel('ingiltere')).toBe('İngiltere');
    expect(countryLabel('iskocya')).toBe('İskoçya');
  });
});

const card = (path: string, country: string | null, words: string): GuideCard => ({
  path, href: path, title: path, text: '', category: 'sehirler', updated: new Date('2026-11-01'), country,
  search: searchText([words, country ? countryLabel(country) : null]), cover: { kind: 'none', image: null, alt: '' },
});

describe('countryCounts', () => {
  it('counts with the search matcher, keeps countries with enough guides, most first', () => {
    const guides = [
      card('/rehber/a/', 'almanya', 'Berlin'),
      card('/rehber/b/', 'almanya', 'Bonn'),
      card('/rehber/c/', null, 'Almanya ve Avusturya’da Almanca'), // mentions Almanya: a search finds it too
      card('/rehber/d/', 'ingiltere', 'Londra'),
      card('/rehber/e/', 'ingiltere', 'Oxford'),
      card('/rehber/f/', 'kanada', 'Toronto'),
    ];
    expect(countryCounts(guides, 2)).toEqual([
      { id: 'almanya', name: 'Almanya', count: 3 },
      { id: 'ingiltere', name: 'İngiltere', count: 2 },
    ]);
    expect(countryCounts(guides, 1).map((c) => c.id)).toEqual(['almanya', 'ingiltere', 'kanada']);
  });
});

describe('guide-search driver', () => {
  const MARKUP = (scope: string) => `
    <form data-guide-search-form><input data-guide-search-input></form>
    <section data-search-hide id="rows"><a href="/rehber/?q=Almanya" data-q="Almanya" id="tile">Almanya</a></section>
    <section data-cg="guide-search" data-search-scope="${scope}" id="res" ${scope === 'hub' ? 'hidden' : ''}>
      <div class="gfilter"><button data-q="Almanya" aria-pressed="false" id="chip">Almanya</button></div>
      <p data-search-count></p>
      <ul>
        <li data-s="${searchText(['Berlin şehir rehberi', 'Almanya'])}" id="berlin"></li>
        <li data-s="${searchText(['Almanya öğrenci vizesi', 'Vize'])}" id="vize"></li>
        <li data-s="${searchText(['Londra şehir rehberi', 'İngiltere'])}" id="londra"></li>
      </ul>
      <div data-search-empty hidden></div>
    </section>`;

  const setup = (scope: string, url = 'https://campusglobal.com.tr/rehber/') => {
    const { document, window } = parseHTML(`<!doctype html><html><body>${MARKUP(scope)}</body></html>`);
    const doc = document as unknown as Document;
    const state = { href: url };
    const win = {
      location: state as unknown as Location,
      history: { state: null, replaceState: (_s: unknown, _t: string, u: string) => (state.href = new URL(u, url).href) } as unknown as History,
    };
    const run = bindGuideSearch({ doc, root: doc.getElementById('res')!, win });
    const $ = (id: string) => doc.getElementById(id)!;
    return { doc, window, run, $, state };
  };

  it('filters the cards, counts them, hides the hub rows and writes ?q=', () => {
    const { run, $, state, doc } = setup('hub');
    expect($('res').hidden).toBe(true);
    expect(run('almanya')).toBe(2);
    expect($('berlin').hidden).toBe(false);
    expect($('londra').hidden).toBe(true);
    expect($('res').hidden).toBe(false);
    expect($('rows').hidden).toBe(true);
    expect(doc.querySelector('[data-search-count]')!.textContent).toBe('2 rehber');
    expect(state.href).toBe('https://campusglobal.com.tr/rehber/?q=almanya');
    expect(run('almanya vize')).toBe(1);
    expect(run('')).toBe(3);
    expect($('res').hidden).toBe(true);
    expect($('rows').hidden).toBe(false);
    expect(state.href).toBe('https://campusglobal.com.tr/rehber/');
  });

  it('shows the empty state when nothing matches', () => {
    const { run, doc } = setup('category');
    expect(run('japonya')).toBe(0);
    expect(doc.querySelector<HTMLElement>('[data-search-empty]')!.hidden).toBe(false);
    expect(doc.querySelector('[data-search-count]')!.textContent).toBe('0 rehber');
  });

  it('reads ?q= on load and marks the matching country chip', () => {
    const { $, doc } = setup('category', 'https://campusglobal.com.tr/rehber/kategori/sehirler/?q=ALMANYA');
    expect((doc.querySelector('[data-guide-search-input]') as HTMLInputElement).value).toBe('ALMANYA');
    expect($('londra').hidden).toBe(true);
    expect($('chip').getAttribute('aria-pressed')).toBe('true');
  });

  it('a country chip or tile runs its search; a pressed chip clears it', () => {
    const { $, window } = setup('category');
    $('chip').dispatchEvent(new window.Event('click', { bubbles: true }));
    expect($('londra').hidden).toBe(true);
    expect($('chip').getAttribute('aria-pressed')).toBe('true');
    $('chip').dispatchEvent(new window.Event('click', { bubbles: true }));
    expect($('londra').hidden).toBe(false);
    $('tile').dispatchEvent(new window.Event('click', { bubbles: true }));
    expect($('vize').hidden).toBe(false);
    expect($('londra').hidden).toBe(true);
  });
});

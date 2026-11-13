// WP-05 chrome: link resolution, rendered markup (Astro Container API) and the client modules.
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { parseHTML } from 'linkedom';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import Header from '@/components/chrome/Header.astro';
import MobileMenu from '@/components/chrome/MobileMenu.astro';
import TopBar from '@/components/chrome/TopBar.astro';
import Breadcrumbs from '@/components/chrome/Breadcrumbs.astro';
import SkipLink from '@/components/chrome/SkipLink.astro';
import Footer from '@/components/chrome/Footer.astro';
import { headerMain, headerMore, localHref, mobileMenu, resolveEntries, resolveLink } from '@/data/nav';
import { footerPrograms } from '@/data/footer';
import { markNotBuilt, registerRoutes, routeIndex } from '@/lib/urls';
import { isProd } from '@/lib/placeholder';
import { applyLocalAnchors, boot, collectAnchors, readPageConfig } from '@/scripts/boot';
import { lockLayers, lockScroll } from '@/scripts/lock';
import initMenu from '@/scripts/menu';
import initDetailsClose from '@/scripts/details-close';

// The content store is not loaded under vitest (getCollection returns []). Serve the real
// office seed files instead; every other collection is empty here.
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

const docOf = (html: string) => parseHTML(`<!doctype html><html><body>${html}</body></html>`).document;

describe.skipIf(isProd)('resolveLink (preview build)', () => {
  it('is a preview test run', () => expect(isProd).toBe(false));

  it('returns href() for a known built route', () => {
    expect(resolveLink('/iletisim/')).toBe('/iletisim/');
    expect(resolveLink('/')).toBe('/');
  });

  it('keeps a planned route that has no page yet on preview', () => {
    expect(routeIndex.has('/wp05-planned/')).toBe(false);
    expect(resolveLink('/wp05-planned/')).toBe('/wp05-planned/');
  });

  it('strict mode (onlyIfBuilt) drops an unknown route', () => {
    expect(resolveLink('/teach-in-usa/', true)).toBeNull();
  });

  it('drops a route that a gate marked as not built', () => {
    registerRoutes([{ path: '/wp05-gated/', title: 'x', template: 'T04', built: true }]);
    expect(resolveLink('/wp05-gated/')).toBe('/wp05-gated/');
    markNotBuilt('/wp05-gated/');
    expect(resolveLink('/wp05-gated/')).toBeNull();
  });

  it('local targets point at real pages', () => {
    expect(localHref('lead')).toBe('/ucretsiz-danismanlik/');
    expect(localHref('parents')).toBe('/nasil-calisiyoruz/#veliler');
  });

  it('nav data: paths from lines.json, data-program from mockKey, Teach in USA hidden', () => {
    const main = resolveEntries(headerMain);
    expect(main.map((l) => l.href)).toEqual([
      '/dil-okullari/', '/universite/', '/yuksek-lisans/', '/lise/', '/yaz-okulu/', '/work-and-travel/',
      '/araclar/', '/rehber/',
    ]);
    expect(main.map((l) => l.program)).toEqual(['dil', 'universite', 'yukseklisans', 'lise', 'yazokulu', 'workandtravel', undefined, undefined]);
    const more = resolveEntries(headerMore);
    expect(more.map((l) => l.label)).toEqual(['Work & Study', 'Diploma & sertifika', 'Sınav hazırlık: IELTS, TOEFL iBT, SAT, GRE / GMAT']);
    expect(more.every((l) => l.program === undefined)).toBe(true);
    expect(resolveEntries(mobileMenu)).toHaveLength(10);
    expect(resolveEntries(footerPrograms).map((l) => l.label)).not.toContain('Teach in USA');
  });
});

describe.skipIf(isProd)('chrome markup (preview build)', () => {
  it('SkipLink matches the mock', async () => {
    const html = await container.renderToString(SkipLink);
    expect(html.trim()).toBe('<a class="skip" href="#main">İçeriğe geç</a>');
  });

  it('TopBar: ICEF id, office count, parent link with local anchor, phone, hours', async () => {
    const doc = docOf(await container.renderToString(TopBar));
    expect(doc.querySelector('.topbar .tb-item')?.textContent).toBe('ICEF akrediteli acente, IAS #7081');
    const parent = doc.querySelector('a.tb-link[data-parent-link]');
    expect(parent?.getAttribute('href')).toBe('/nasil-calisiyoruz/#veliler');
    expect(parent?.getAttribute('data-local-anchor')).toBe('#nasil-calisiyoruz');
    expect(doc.querySelector('a[href="tel:+902129092034"]')?.textContent).toBe('0212 909 20 34');
    expect(doc.body.textContent).toContain('6 şehirde ofis, istersen online');
    expect(doc.body.textContent).toContain('Hafta içi 09:00-18:30');
  });

  it('Header: mock ids, classes and aria-current on the current main line', async () => {
    const doc = docOf(await container.renderToString(Header, { props: { current: 'uni' } }));
    expect(doc.querySelector('header.site-header#top')).not.toBeNull();
    expect(doc.querySelector('a.shrink-0.cg-logo-link > img[width="500"][height="166"]')).not.toBeNull();
    const current = doc.querySelectorAll('[aria-current="page"]');
    expect(current).toHaveLength(1);
    expect(current[0].textContent).toBe('Üniversite');
    expect(doc.querySelector('#header-cta')?.getAttribute('data-local-anchor')).toBe('#ucretsiz-danismanlik');
    const btn = doc.querySelector('#menu-btn');
    expect(btn?.getAttribute('aria-controls')).toBe('mnav');
    expect(btn?.getAttribute('aria-expanded')).toBe('false');
    expect(btn?.getAttribute('data-cg')).toBe('menu');
    expect(doc.querySelector('details.nav-more')?.getAttribute('data-cg')).toBe('details-close');
    // chevron-down + menu, outside the mega menu items (2026-11-05: each main line carries a mega panel)
    expect([...doc.querySelectorAll('svg.lucide')].filter((s) => !s.closest('.mega-li'))).toHaveLength(2);
  });

  it('Header: a "Diğer" line marks the summary', async () => {
    const doc = docOf(await container.renderToString(Header, { props: { current: 'ws' } }));
    const current = doc.querySelectorAll('[aria-current="page"]');
    expect(current).toHaveLength(1);
    expect(current[0].tagName.toLowerCase()).toBe('summary');
  });

  it('Header: no current line, no aria-current', async () => {
    const doc = docOf(await container.renderToString(Header));
    expect(doc.querySelectorAll('[aria-current]')).toHaveLength(0);
  });

  it('MobileMenu: hidden dialog with 11 rows (lines + Araçlar + Blog), close button and CTAs', async () => {
    const doc = docOf(await container.renderToString(MobileMenu, { props: { current: 'dil' } }));
    const mnav = doc.querySelector('#mnav');
    expect(mnav?.hasAttribute('hidden')).toBe(true);
    expect(mnav?.getAttribute('role')).toBe('dialog');
    expect(mnav?.getAttribute('aria-modal')).toBe('true');
    expect(doc.querySelectorAll('.mnav-list > li')).toHaveLength(11);
    expect(doc.querySelector('#mnav-close')?.getAttribute('aria-label')).toBe('Menüyü kapat');
    expect(doc.querySelector('.mnav-list [aria-current="page"]')?.textContent).toBe('Dil okulu');
    expect(doc.querySelectorAll('.mt-6.grid a.btn')).toHaveLength(2);
  });

  it('Breadcrumbs: home link, middle link, current page text', async () => {
    const items = [['Ana sayfa', '/'], ['İletişim', '/iletisim/'], ['Ankara', '/wp05-x/']] as const;
    const doc = docOf(await container.renderToString(Breadcrumbs, { props: { items } }));
    const lis = doc.querySelectorAll('nav.crumbs[aria-label="Sayfa yolu"] ol > li');
    expect(lis).toHaveLength(3);
    expect(lis[0].querySelector('a')?.getAttribute('href')).toBe('/');
    expect(lis[0].querySelector('svg')).toBeNull();
    expect(lis[1].querySelector('svg.lucide-chevron-right')).not.toBeNull();
    expect(lis[1].querySelector('a')?.getAttribute('href')).toBe('/iletisim/');
    expect(lis[2].querySelector('span[aria-current="page"]')?.textContent).toBe('Ankara');
  });

  it('Breadcrumbs: rejects a trail that does not start at home', async () => {
    const items = [['İletişim', '/iletisim/'], ['Ankara', '/x/']] as const;
    await expect(container.renderToString(Breadcrumbs, { props: { items } })).rejects.toThrow(/first item/);
  });
});

describe('boot.ts', () => {
  afterEach(() => vi.restoreAllMocks());

  it('collects anchors by name, with several names per element', () => {
    const doc = docOf('<div data-cg="menu"></div><p data-cg="a b"></p><i data-cg="b"></i>');
    const found = collectAnchors(doc);
    expect([...found.keys()]).toEqual(['menu', 'a', 'b']);
    expect(found.get('b')).toHaveLength(2);
  });

  it('swaps chrome links to in-page anchors only when the target exists', () => {
    const doc = docOf(
      '<a id="l1" href="/ucretsiz-danismanlik/" data-local-anchor="#ucretsiz-danismanlik"></a>' +
        '<a id="l2" href="/nasil-calisiyoruz/#veliler" data-local-anchor="#nasil-calisiyoruz"></a>' +
        '<section id="ucretsiz-danismanlik"></section>',
    );
    applyLocalAnchors(doc);
    expect(doc.getElementById('l1')?.getAttribute('href')).toBe('#ucretsiz-danismanlik');
    expect(doc.getElementById('l2')?.getAttribute('href')).toBe('/nasil-calisiyoruz/#veliler');
  });

  it('reads #cg-page and tolerates bad JSON', () => {
    const ok = docOf('<script type="application/json" id="cg-page">{"program":"dil","stories":[{"key":"a"}]}</script>');
    expect(readPageConfig(ok)).toEqual({ program: 'dil', stories: [{ key: 'a' }] });
    vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(readPageConfig(docOf('<script type="application/json" id="cg-page">{oops</script>'))).toEqual({ stories: [] });
    expect(readPageConfig(docOf(''))).toEqual({ stories: [] });
  });

  it('loads only anchored modules, passes their elements, isolates failures', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const doc = docOf('<b data-cg="good"></b><b data-cg="good bad"></b><b data-cg="missing"></b>');
    const calls: Array<[string, number]> = [];
    const loaders = {
      './good.ts': async () => ({ default: (els: HTMLElement[]) => void calls.push(['good', els.length]) }),
      './bad.ts': async () => ({ default: () => { throw new Error('boom'); } }),
      './unused.ts': async () => { throw new Error('must not load'); },
    };
    const started = await boot(doc, loaders);
    expect(started).toEqual(['good', 'bad']);
    expect(calls).toEqual([['good', 2]]);
    expect(console.error).toHaveBeenCalledTimes(1);
    expect(console.warn).toHaveBeenCalledWith('[boot] no module for data-cg="missing"');
  });
});

describe.skipIf(isProd)('Footer (preview build)', () => {
  it('mock structure, hook classes, branches in mock order, Ankara address, preview chips', async () => {
    const doc = docOf(await container.renderToString(Footer));
    const footer = doc.querySelector('footer.site-footer#iletisim');
    expect(footer?.hasAttribute('data-hide-cta')).toBe(true);
    expect(doc.querySelector('.site-footer > .grid.cg-footer-grid')).not.toBeNull();
    expect(doc.querySelectorAll('.site-footer ul.grid.cg-footer-list')).toHaveLength(2);
    expect([...doc.querySelectorAll('li.branch > span:first-child')].map((e) => e.textContent)).toEqual([
      'İstanbul', 'Ankara', 'İzmir', 'Bursa', 'Antalya', 'Adana',
    ]);
    expect(doc.querySelector('address p')?.textContent).toBe(
      'Barbaros, Tunalı Hilmi Cad. No:81 Yavuz İş Merkezi 5. Kat D:9, 06660 Çankaya/Ankara',
    );
    // İstanbul has no district but is the headquarters: the mock's 'Merkez' label, no chip.
    expect([...doc.querySelectorAll('li.branch')][0]?.textContent).toBe('İstanbulMerkez');
    const gaps = [...doc.querySelectorAll('.ph[data-gap]')].map((e) => e.getAttribute('data-gap'));
    expect(gaps).toEqual([
      'site.social.instagram', 'site.social.youtube', 'site.social.tiktok',
    ]);
    expect(doc.querySelector('a#kvkk')?.getAttribute('href')).toBe('/kvkk/');
    expect(doc.querySelector('a[href="/cerez-politikasi/"]')?.textContent).toBe('Çerez politikası');
    expect(doc.querySelector('a[href="#top"]')?.textContent).toBe('Başa dön');
    expect(doc.querySelectorAll('.cg-footer-contact')).toHaveLength(2);
    expect(doc.body.textContent).not.toContain('Teach in USA');
  });
});

describe('client modules (linkedom DOM)', () => {
  function install(html: string) {
    const { document, window } = parseHTML(`<!doctype html><html><body>${html}</body></html>`);
    vi.stubGlobal('document', document);
    vi.stubGlobal('window', window);
    return document;
  }
  const fire = (el: Element, type: string, init: Record<string, unknown> = {}) => {
    const ev = new (el.ownerDocument.defaultView as unknown as { Event: typeof Event }).Event(type, { bubbles: true });
    Object.assign(ev, init);
    el.dispatchEvent(ev);
    return ev;
  };
  afterEach(() => vi.unstubAllGlobals());

  it('lockScroll counts layers and keeps html.is-locked while any is open', () => {
    const doc = install('');
    lockScroll(true);
    lockScroll(true);
    lockScroll(false);
    expect(doc.documentElement.classList.contains('is-locked')).toBe(true);
    lockScroll(false);
    lockScroll(false); // never below zero
    expect(lockLayers()).toBe(0);
    expect(doc.documentElement.classList.contains('is-locked')).toBe(false);
  });

  it('menu opens, locks, closes on Esc, on the close button and on a link', () => {
    const doc = install(
      '<button id="menu-btn" aria-expanded="false" aria-controls="mnav"></button>' +
        '<div id="mnav" hidden><button id="mnav-close"></button><ul><li><a id="lnk" href="#x">x</a></li></ul></div>',
    );
    initMenu();
    const btn = doc.getElementById('menu-btn')!;
    const mnav = doc.getElementById('mnav')!;
    fire(btn, 'click');
    expect(mnav.hidden).toBe(false);
    expect(btn.getAttribute('aria-expanded')).toBe('true');
    expect(doc.documentElement.classList.contains('is-locked')).toBe(true);
    fire(mnav, 'keydown', { key: 'Escape' });
    expect(mnav.hidden).toBe(true);
    expect(btn.getAttribute('aria-expanded')).toBe('false');
    expect(doc.documentElement.classList.contains('is-locked')).toBe(false);
    fire(btn, 'click');
    fire(doc.getElementById('lnk')!, 'click');
    expect(mnav.hidden).toBe(true);
    fire(btn, 'click');
    fire(doc.getElementById('mnav-close')!, 'click');
    expect(mnav.hidden).toBe(true);
    expect(lockLayers()).toBe(0);
  });

  it('"Diğer" closes on an outside click and on a menu link, stays open on the summary', () => {
    const doc = install(
      '<details class="nav-more" open><summary id="sum">Diğer</summary><div class="nav-menu"><a id="m" href="#">a</a></div></details><p id="out">x</p>',
    );
    initDetailsClose();
    const d = doc.querySelector('details') as HTMLDetailsElement;
    // linkedom does not reflect the `open` IDL attribute; browsers do (HTML spec).
    Object.defineProperty(d, 'open', {
      get() { return this.hasAttribute('open'); },
      set(v: boolean) { if (v) this.setAttribute('open', ''); else this.removeAttribute('open'); },
    });
    fire(doc.getElementById('sum')!, 'click');
    expect(d.hasAttribute('open')).toBe(true);
    fire(doc.getElementById('out')!, 'click');
    expect(d.hasAttribute('open')).toBe(false);
    d.setAttribute('open', '');
    fire(doc.getElementById('m')!, 'click');
    expect(d.hasAttribute('open')).toBe(false);
  });
});

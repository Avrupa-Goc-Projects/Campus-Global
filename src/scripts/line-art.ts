// Route hero art behaviour (LineArt.astro). Anchor: data-cg="line-art" with data-art = kind.
// deck: the front postcard rotates once through the cards (a click on a back card brings it forward) and the
// greeting bubble follows it. hex: the photos crossfade every 3.6 s and the caption (country,
// flag, story index) follows. Other kinds are CSS only. Reduced motion: no autoplay.
import type { BootContext } from './boot';

export default function initLineArt(els: HTMLElement[], ctx: BootContext): void {
  for (const el of els) {
    if (el.dataset.art === 'deck') deck(el, ctx.reduced);
    if (el.dataset.art === 'map') map(el);
    if (el.dataset.art === 'alts') alts(el, ctx.reduced);
  }
}

function deck(root: HTMLElement, reduced: boolean): void {
  const cards = [...root.querySelectorAll<HTMLElement>('.rg-card')];
  const bubble = root.querySelector<HTMLElement>('[data-bubble]');
  if (cards.length < 2) return;
  let current = 0;
  let timer: number | undefined;
  const show = (i: number) => {
    current = i;
    cards.forEach((c, k) => {
      c.dataset.pos = String((k - i + cards.length) % cards.length);
      c.inert = k !== i;
    });
    if (bubble) {
      bubble.textContent = cards[i].dataset.hello ?? '';
      bubble.classList.remove('pop');
      void bubble.offsetWidth;
      bubble.classList.add('pop');
    }
  };
  const stop = () => window.clearInterval(timer);
  cards.forEach((c, k) => c.addEventListener('click', (e) => {
    if (k === current) return;
    e.preventDefault();
    stop();
    show(k);
  }));
  show(0);
  // 2026-11-05: one tour through the cards, then the deck rests on the first one.
  let steps = 0;
  if (!reduced) timer = window.setInterval(() => {
    steps += 1;
    show((current + 1) % cards.length);
    if (steps >= cards.length) stop();
  }, 4500);
  root.addEventListener('pointerenter', stop);
  root.addEventListener('focusin', stop);
}

// University map: every country is a link to its page. Hovering or focusing one shows its label
// and pin; leaving the map returns to the page's own country (or the first one on the hub).
function map(root: HTMLElement): void {
  const links = [...root.querySelectorAll<SVGAElement>('.um-a')];
  const pins = [...root.querySelectorAll<SVGGElement>('.um-pin')];
  const tags = [...root.querySelectorAll<HTMLElement>('.um-tag')];
  const initial = root.dataset.initial ?? '';
  const show = (id: string) => {
    links.forEach((a) => a.querySelector('.um-c')?.classList.toggle('is-on', a.dataset.c === id));
    pins.forEach((p) => p.classList.toggle('is-on', p.dataset.pin === id));
    tags.forEach((t) => (t.hidden = t.dataset.tag !== id));
  };
  links.forEach((a) => {
    const id = a.dataset.c ?? '';
    a.addEventListener('pointerenter', () => show(id));
    a.addEventListener('focus', () => show(id));
  });
  root.querySelector('.um-svg')?.addEventListener('pointerleave', () => show(initial));
  root.addEventListener('focusout', (e) => { if (!root.contains(e.relatedTarget as Node | null)) show(initial); });
}

// Preview-only switcher between the lise stairs and its alternatives (2026-11-05; the university
// one was retired 2026-11-12). ?art=photo, ?art=cards or ?art=family in the URL opens that one directly.
function alts(root: HTMLElement, reduced: boolean): void {
  const panes = [...root.querySelectorAll<HTMLElement>('[data-alt]')];
  const btns = [...root.querySelectorAll<HTMLButtonElement>('[data-show]')];
  let deckReady = false;
  const show = (name: string) => {
    panes.forEach((p) => (p.hidden = p.dataset.alt !== name));
    btns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.show === name)));
    if (name === 'cards' && !deckReady) {
      const d = root.querySelector<HTMLElement>('[data-alt="cards"] [data-art="deck"]');
      if (d) { deck(d, reduced); deckReady = true; }
    }
  };
  btns.forEach((b) => b.addEventListener('click', () => show(b.dataset.show ?? 'map')));
  const q = new URLSearchParams(location.search).get('art');
  if (q && panes.some((p) => p.dataset.alt === q)) show(q);
}

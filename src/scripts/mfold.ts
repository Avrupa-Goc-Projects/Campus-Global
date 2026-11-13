// Phone-only folds (2026-11-07, user: pages must not make phones scroll on and on).
// Anchor: data-cg="mfold" on a block. Below 768px the block is shortened and a "show more" button
// opens it; from 768px up nothing changes. Content stays in the DOM, so SEO and find-in-page keep it.
//   data-mfold-h="560"     clip the block to this height (px) with a soft fade
//   data-mfold-items="4"   instead of clipping, hide the block's children after the first N
//   data-mfold-label="…"   button text (default "Devamını oku"); "{n}" becomes the hidden count
//   on a <details open>     closes it (its <summary> is the toggle); it opens again from 768px up
// Folding is only applied by this script, so without JS everything stays open.

const MQ = '(max-width: 767px)';

function button(label: string): HTMLButtonElement {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'mfold-btn';
  b.setAttribute('aria-expanded', 'false');
  b.innerHTML = `<span>${label}</span><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>`;
  return b;
}

/** Open buttons by fold, so an in-page link into a folded block can open it first. */
const openers = new Map<HTMLElement, () => void>();

function foldHeight(el: HTMLElement, max: number, label: string): void {
  // Only fold when it saves real space; a block barely over the limit stays open.
  if (el.scrollHeight < max + 200) return;
  el.style.setProperty('--mfold-h', `${max}px`);
  el.classList.add('mfold-on');
  const b = button(label);
  const open = () => {
    el.classList.remove('mfold-on');
    b.remove();
    openers.delete(el);
  };
  b.addEventListener('click', open);
  openers.set(el, open);
  el.after(b);
}

function foldItems(el: HTMLElement, keep: number, label: string): void {
  const extra = Array.from(el.children).slice(keep) as HTMLElement[];
  if (extra.length < 2) return;
  extra.forEach((c) => c.classList.add('mfold-hide'));
  const b = button(label.replace('{n}', String(extra.length)));
  const open = () => {
    extra.forEach((c) => c.classList.remove('mfold-hide'));
    b.remove();
    openers.delete(el);
  };
  b.addEventListener('click', open);
  openers.set(el, open);
  el.after(b);
}

function foldDetails(el: HTMLDetailsElement, mq: MediaQueryList): void {
  el.open = false;
  openers.set(el, () => (el.open = true));
  mq.addEventListener('change', () => { if (!mq.matches) el.open = true; });
}

/** Opens the fold that holds the element with this id (table of contents, #anchor links). */
function openFor(id: string): boolean {
  const target = id ? document.getElementById(id) : null;
  if (!target) return false;
  let opened = false;
  for (const [el, open] of openers) {
    if (el !== target && el.contains(target)) {
      open();
      opened = true;
    }
  }
  return opened;
}

export default function initMfold(els: HTMLElement[]): void {
  const mq = window.matchMedia(MQ);
  if (!mq.matches) return;
  for (const el of els) {
    if (el instanceof HTMLDetailsElement) { foldDetails(el, mq); continue; }
    const label = el.dataset.mfoldLabel ?? 'Devamını oku';
    const items = Number(el.dataset.mfoldItems ?? 0);
    if (items > 0) foldItems(el, items, label);
    else foldHeight(el, Number(el.dataset.mfoldH ?? 560), label);
  }
  if (openers.size === 0) return;
  // Capture phase: open before the browser scrolls to the anchor.
  document.addEventListener('click', (e) => {
    const a = (e.target as Element | null)?.closest<HTMLAnchorElement>('a[href*="#"]');
    if (!a || a.pathname !== location.pathname) return;
    openFor(decodeURIComponent(a.hash.slice(1)));
  }, true);
  const id = decodeURIComponent(location.hash.slice(1));
  if (id && openFor(id)) document.getElementById(id)?.scrollIntoView();
}

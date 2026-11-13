// Sticky actions (J13, plan 11.4): the mobile bar and the header CTA step aside while a form or
// the footer is on screen. On phones the bar also waits until the hero CTA has scrolled away, so
// there is never more than one red button in view and the bar never covers it.
import type { BootContext } from './boot';

export interface StickyDeps {
  doc: Document;
  /** IntersectionObserver constructor; absent in non-browser environments. */
  IO?: typeof IntersectionObserver;
}

/** Wires the visibility rules. Returns the update function (for tests). */
export function bindSticky(deps: StickyDeps): (() => void) | null {
  const { doc } = deps;
  const IO = deps.IO ?? (typeof IntersectionObserver === 'undefined' ? undefined : IntersectionObserver);
  const mbar = doc.getElementById('mbar');
  const headerCta = doc.getElementById('header-cta');
  const heroCta = doc.getElementById('hero-cta');
  if (!IO || (!mbar && !headerCta)) return null;

  const onScreen = new Set<Element>();
  let heroCtaInView = false;
  const update = () => {
    const nearForm = onScreen.size > 0;
    mbar?.classList.toggle('is-hidden', nearForm || heroCtaInView);
    headerCta?.classList.toggle('is-quiet', nearForm);
  };

  // 15% of a form or the footer visible is "near".
  const formIo = new IO(
    (entries) => {
      for (const en of entries) {
        if (en.isIntersecting) onScreen.add(en.target);
        else onScreen.delete(en.target);
      }
      update();
    },
    { threshold: 0.15 },
  );
  doc.querySelectorAll('[data-hide-cta]').forEach((el) => formIo.observe(el));

  if (heroCta) {
    new IO(
      (entries) => {
        for (const en of entries) heroCtaInView = en.isIntersecting;
        update();
      },
      { threshold: 0 },
    ).observe(heroCta);
  }
  return update;
}

export default function init(_els: HTMLElement[], _ctx: BootContext): void {
  bindSticky({ doc: document });
}

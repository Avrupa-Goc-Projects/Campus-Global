// Horizontal review strip (ProofPanel V2): the arrow buttons scroll by one card; the strip also
// scrolls by touch, trackpad and keyboard (it is focusable). Arrows disable at the ends.
export default function initGrScroll(els: HTMLElement[]): void {
  for (const list of els) {
    const wrap = list.parentElement;
    const prev = wrap?.querySelector<HTMLButtonElement>('[data-gr-prev]');
    const next = wrap?.querySelector<HTMLButtonElement>('[data-gr-next]');
    const step = () => (list.querySelector('li')?.getBoundingClientRect().width ?? 300) + 12;
    const update = () => {
      if (prev) prev.disabled = list.scrollLeft <= 2;
      if (next) next.disabled = list.scrollLeft + list.clientWidth >= list.scrollWidth - 2;
    };
    prev?.addEventListener('click', () => list.scrollBy({ left: -step(), behavior: 'smooth' }));
    next?.addEventListener('click', () => list.scrollBy({ left: step(), behavior: 'smooth' }));
    list.addEventListener('scroll', update, { passive: true });
    update();
  }
}

// Preview-only colour switch for the topic illustrations (TopicArt.astro): swaps every
// img[data-illu] on the page between the teal and coral variants.
export default function initIlluSwitch(els: HTMLElement[]): void {
  for (const root of els) {
    const btns = [...root.querySelectorAll<HTMLButtonElement>('[data-illu-color]')];
    btns.forEach((b) => b.addEventListener('click', () => {
      const color = b.dataset.illuColor ?? 'teal';
      document.querySelectorAll<HTMLImageElement>('img[data-illu]').forEach((img) => {
        img.src = `/illu/${img.dataset.illu}-${color}.svg`;
      });
      document.documentElement.dataset.illu = color; // warm blob behind the coral variant
      btns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    }));
  }
}

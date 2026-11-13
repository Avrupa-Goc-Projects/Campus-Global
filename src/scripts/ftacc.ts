// Phone footer (2026-11-07): the link columns (Programlar, Rehberler, Şubeler) become closed
// accordions below 768px so the footer is one short screen. Anchor: data-cg="ftacc" on the footer.
// Each `h3` followed by a list gets a toggle button; the hiding CSS only applies under `.ft-acc`,
// which this script adds, so without JS the lists stay visible.

const MQ = '(max-width: 767px)';

export default function initFtacc(els: HTMLElement[]): void {
  if (!window.matchMedia(MQ).matches) return;
  for (const footer of els) {
    footer.querySelectorAll<HTMLHeadingElement>('h3').forEach((h, i) => {
      const list = h.nextElementSibling as HTMLElement | null;
      if (!list || list.tagName !== 'UL') return;
      const col = h.parentElement;
      if (!col) return;
      const id = list.id || `ft-list-${i}`;
      list.id = id;
      col.classList.add('ft-col');
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'ft-toggle';
      b.setAttribute('aria-expanded', 'false');
      b.setAttribute('aria-controls', id);
      b.innerHTML = `<span>${h.textContent ?? ''}</span><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>`;
      h.textContent = '';
      h.append(b);
      b.addEventListener('click', () => {
        const open = col.classList.toggle('is-open');
        b.setAttribute('aria-expanded', String(open));
      });
    });
    footer.classList.add('ft-acc');
  }
}

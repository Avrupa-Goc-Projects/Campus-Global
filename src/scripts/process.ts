// Process tabs "Öğrenciysen / Veliysen" (mock J9, index.html lines 1671-1692). Anchor:
// data-cg="process" on section#nasil-calisiyoruz. ARIA tabs with roving tabindex; Left/Right
// cycle; `[data-for]` blocks inside the section follow the tab. "Veli gözüyle oku"
// ([data-switch-parent]) switches and focuses the parent tab. Every [data-parent-link] on the page
// (TopBar "Veliler için") also switches the tab and sets the form "who" to parent (store).
import type { BootContext } from './boot';
import { initStore, setWho } from '@/lib/store';

export default function initProcess(els: HTMLElement[], ctx: BootContext): void {
  const section = els[0];
  if (!section) return;
  initStore(ctx.page);
  const tabs = Array.from(section.querySelectorAll<HTMLButtonElement>('[role="tab"]'));

  function setTab(which: string): void {
    tabs.forEach((t) => {
      const on = t.dataset.tab === which;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      const panel = document.getElementById(t.getAttribute('aria-controls') ?? '');
      if (panel) panel.hidden = !on;
    });
    section.querySelectorAll<HTMLElement>('[data-for]').forEach((el) => {
      el.hidden = el.dataset.for !== which;
    });
  }

  tabs.forEach((t, idx) => {
    t.addEventListener('click', () => setTab(t.dataset.tab ?? 'student'));
    t.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      const n = tabs[(idx + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length];
      setTab(n.dataset.tab ?? 'student');
      n.focus();
    });
  });

  if (tabs.length === 0) return;
  document.querySelectorAll<HTMLElement>('[data-parent-link]').forEach((a) =>
    a.addEventListener('click', () => {
      setTab('parent');
      setWho('parent');
    }),
  );
  section.querySelectorAll<HTMLElement>('[data-switch-parent]').forEach((b) =>
    b.addEventListener('click', () => {
      setTab('parent');
      document.getElementById('tab-parent')?.focus();
    }),
  );
}

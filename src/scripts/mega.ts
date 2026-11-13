// Desktop mega menu (user decision 2026-11-05). Anchor: data-cg="mega" on each li.mega-li.
// Without JS every tab pane is visible in the open panel (CSS); with JS the panes become tabs:
// click a tab (or rest the pointer on it) to show its pane, arrow keys move between tabs, Escape closes the panel.
// Opening is CSS (:hover / :focus-within); `is-closed` suppresses it after Escape or a link click.

export default function initMega(els: HTMLElement[]): void {
  for (const li of els) {
    const tabs = [...li.querySelectorAll<HTMLButtonElement>('.mega-tab')];
    const panes = [...li.querySelectorAll<HTMLElement>('.mega-pane')];
    if (tabs.length === 0) continue;
    li.classList.add('is-tabbed');

    const select = (i: number, focus = false) => {
      tabs.forEach((t, k) => {
        const on = k === i;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        panes[k].hidden = !on;
      });
      if (focus) tabs[i].focus();
    };
    select(0);

    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(i));
      // Hover switches a tab only when the pointer rests on it (intent), so crossing other tabs on
      // the way to the links does not change the pane.
      let rest: number | undefined;
      t.addEventListener('pointerenter', (e) => {
        if ((e as PointerEvent).pointerType !== 'mouse') return;
        rest = window.setTimeout(() => select(i), 220);
      });
      t.addEventListener('pointerleave', () => window.clearTimeout(rest));
      t.addEventListener('keydown', (e) => {
        const n = tabs.length;
        if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); select((i + 1) % n, true); }
        if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); select((i - 1 + n) % n, true); }
      });
    });

    const close = () => {
      li.classList.add('is-closed');
      (document.activeElement as HTMLElement | null)?.blur();
    };
    li.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        close();
        li.querySelector<HTMLAnchorElement>('.nav-link')?.focus();
      }
    });
    li.addEventListener('click', (e) => {
      if ((e.target as Element).closest('.mega-panel a')) close();
    });
    li.addEventListener('pointerleave', () => li.classList.remove('is-closed'));
    li.addEventListener('focusout', (e) => {
      if (!li.contains(e.relatedTarget as Node | null)) li.classList.remove('is-closed');
    });
  }
}

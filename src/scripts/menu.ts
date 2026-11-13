// Mobile and tablet menu (mock J2, index.html lines 1385-1398). Anchor: data-cg="menu" on
// #menu-btn. Opens #mnav, locks scroll through the shared layer counter, moves focus to
// #mnav-close, traps Tab, closes on Esc, on the close button and on any link inside.
import { lockScroll, trapTab } from './lock';

export default function initMenu(): void {
  const menuBtn = document.getElementById('menu-btn');
  const mnav = document.getElementById('mnav');
  const closeBtn = document.getElementById('mnav-close');
  if (!menuBtn || !mnav || !closeBtn) return;

  function setMenu(open: boolean): void {
    if (!mnav || !menuBtn || !closeBtn || mnav.hidden === !open) return;
    mnav.hidden = !open;
    menuBtn.setAttribute('aria-expanded', String(open));
    lockScroll(open);
    if (open) closeBtn.focus();
  }

  menuBtn.addEventListener('click', () => setMenu(true));
  closeBtn.addEventListener('click', () => {
    setMenu(false);
    menuBtn.focus();
  });
  mnav.addEventListener('click', (e) => {
    if ((e.target as Element | null)?.closest('a')) setMenu(false);
  });
  mnav.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      setMenu(false);
      menuBtn.focus();
    }
    if (e.key === 'Tab') trapTab(mnav, e);
  });
}

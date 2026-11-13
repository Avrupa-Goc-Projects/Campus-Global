// Shared overlay helpers (mock index.html lines 1361-1373). The menu (menu.ts), the WhatsApp
// sheet (WP-13) and the story viewer (WP-06) all use ONE layer counter, so closing one overlay
// never unlocks the page while another is still open. ES modules are singletons, so every
// chunk that imports this file shares the counter.

let layers = 0;

/** Adds (on) or removes (off) one scroll-lock layer; `html.is-locked` is set while any is open. */
export function lockScroll(on: boolean): void {
  layers = Math.max(0, layers + (on ? 1 : -1));
  document.documentElement.classList.toggle('is-locked', layers > 0);
}

/** Current number of open layers (for tests and debugging). */
export function lockLayers(): number {
  return layers;
}

const FOCUSABLE = 'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])';

/** Visible focusable elements inside `root`, in DOM order. */
export function focusables(root: ParentNode): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((el) => el.getClientRects().length > 0);
}

/** Keeps Tab and Shift+Tab inside `root` (call from a keydown handler for the Tab key). */
export function trapTab(root: ParentNode, e: KeyboardEvent): void {
  const f = focusables(root);
  if (!f.length) return;
  const first = f[0];
  const last = f[f.length - 1];
  if (e.shiftKey && document.activeElement === first) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault();
    first.focus();
  }
}

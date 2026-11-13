// WhatsApp line chooser (J12, plan 11.4). Any `[data-wa]` element on the page opens the sheet
// (event delegation, so buttons added later, like the form error block, work too). The three
// options become wa.me links whose message ends with the page code, for example `[DO-MALTA]`.
import type { BootContext } from './boot';
import { focusables, lockScroll, trapTab } from './lock';
import { track } from '@/lib/lead/analytics';
import { pageCode, waUrl, type WhatsAppLine } from '@/data/whatsapp';

/** Rewrites each option's href with the page code. Exported for tests. */
export function applyPageCode(sheet: ParentNode, page: { program?: string; country?: string }): string {
  const code = pageCode(page.program, page.country);
  sheet.querySelectorAll<HTMLAnchorElement>('a[data-wa-line]').forEach((a) => {
    a.setAttribute('href', waUrl(a.dataset.waLine as WhatsAppLine, code));
  });
  return code;
}

export default function init(els: HTMLElement[], ctx: BootContext): void {
  const sheet = els[0];
  if (!sheet) return;
  const code = applyPageCode(sheet, ctx.page);
  let trigger: HTMLElement | null = null;

  const setSheet = (open: boolean, from?: HTMLElement | null) => {
    if (open && sheet.hidden) {
      trigger = from ?? null;
      sheet.hidden = false;
      lockScroll(true);
      setTimeout(() => {
        const first = sheet.querySelector<HTMLElement>('.sheet-card button[data-close]') ?? focusables(sheet)[0];
        first?.focus();
      }, 20);
    } else if (!open && !sheet.hidden) {
      sheet.hidden = true;
      lockScroll(false);
      trigger?.focus?.({ preventScroll: true });
    }
  };

  document.addEventListener('click', (e) => {
    const target = e.target as Element | null;
    const opener = target?.closest<HTMLElement>('[data-wa]');
    if (opener && !sheet.contains(opener)) {
      e.preventDefault();
      setSheet(true, opener);
    }
  });

  sheet.addEventListener('click', (e) => {
    const closer = (e.target as Element | null)?.closest<HTMLElement>('[data-close]');
    if (!closer) return;
    const option = closer.closest<HTMLAnchorElement>('a[data-wa-line]');
    if (option) {
      // Real wa.me link: let the browser follow it, count it, close the sheet.
      track('whatsapp_click', { line: option.dataset.waLine, page_code: code });
    } else {
      e.preventDefault();
    }
    setSheet(false);
  });

  sheet.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setSheet(false);
    if (e.key === 'Tab') trapTab(sheet, e);
  });
}

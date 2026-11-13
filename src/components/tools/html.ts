// Tiny HTML string helpers shared by the tool views. The tool markup is produced by pure functions
// (eligibility-view.ts, price-view.ts) so the Astro component (first HTML) and the client script
// (updates) render exactly the same thing. Everything that reaches the string goes through esc().

const ESCAPES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** Escapes text for HTML text and attribute positions. */
export function esc(value: unknown): string {
  return String(value ?? '').replace(/[&<>"']/g, (c) => ESCAPES[c]);
}

/** Straight apostrophes between letters become the typographic one used across the site ("Almanya'da" -> "Almanya’da"). */
export function typo(text: string): string {
  return text.replace(/(\p{L})'(\p{L})/gu, '$1’$2');
}

/** Lucide `check` (same markup as <Icon name="check" />), inlined so the client bundle stays small. */
export const CHECK_ICON =
  '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check" focusable="false" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';

/** Lucide `circle-alert`, inlined for the same reason. */
export const ALERT_ICON =
  '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-circle-alert" focusable="false" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>';

/** `**bold**` markers of the live language notes to <strong>, everything else escaped. */
export function boldMarks(text: string): string {
  return typo(text)
    .split(/(\*\*[^*]+\*\*)/g)
    .map((part) => (part.startsWith('**') && part.endsWith('**') ? `<strong>${esc(part.slice(2, -2))}</strong>` : esc(part)))
    .join('');
}

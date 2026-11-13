// WhatsApp lines (plan 11.4). User answer 2026-11-04 (plan 1.0, Q3): every line uses the central
// number 0212 909 20 34 for now. A line that gets its own number later becomes
// `{ number: '905xxxxxxxxx', label: '...' }` (country code and digits only); null means unknown.
// The sheet shows three options (dil, uni, veli); sinav and genel serve exam and general pages.
export type WhatsAppLine = 'dil' | 'uni' | 'sinav' | 'veli' | 'genel';

export interface WhatsAppEntry {
  number: string;
  label: string;
}

/**
 * The only WhatsApp number seen on the live site (wa.me/902129092034, same as the central phone).
 * Confirmed by the user on 2026-11-04 for every line; also the fallback for a line set to null.
 */
export const LIVE_FALLBACK: WhatsAppEntry = { number: '902129092034', label: 'Merkez hat' };

export const whatsapp: Record<WhatsAppLine, WhatsAppEntry | null> = {
  dil: LIVE_FALLBACK,
  uni: LIVE_FALLBACK,
  sinav: LIVE_FALLBACK,
  veli: LIVE_FALLBACK,
  genel: LIVE_FALLBACK,
};

/** True when every line resolves to the same number (one shared line, not topic lines). */
export function sharedWhatsApp(lines: readonly WhatsAppLine[] = ['dil', 'uni', 'veli']): boolean {
  return new Set(lines.map((l) => resolveWhatsApp(l).number)).size === 1;
}

/** Display form of a wa.me number: '902129092034' -> '0212 909 20 34' (Turkish numbers only). */
export function waDisplay(number: string): string {
  const d = number.replace(/^90/, '0');
  return d.length === 11 ? `${d.slice(0, 4)} ${d.slice(4, 7)} ${d.slice(7, 9)} ${d.slice(9)}` : `+${number}`;
}

/** Opening text per line. The page code is appended by waUrl(). */
export const WA_MESSAGES: Record<WhatsAppLine, string> = {
  dil: 'Merhaba, dil okulu ve yaz okulu hakkında bilgi alabilir miyim?',
  uni: 'Merhaba, üniversite ve yüksek lisans hakkında bilgi alabilir miyim?',
  sinav: 'Merhaba, sınav hazırlığı hakkında bilgi alabilir miyim?',
  veli: 'Merhaba, veli olarak bilgi almak istiyorum.',
  genel: 'Merhaba, bilgi alabilir miyim?',
};

/** Page-code prefix per line id (plan 11.4: `[DO-MALTA]`). */
const LINE_CODES: Record<string, string> = {
  dil: 'DO',
  uni: 'UN',
  yl: 'YL',
  lise: 'LS',
  yaz: 'YO',
  sertifika: 'DS',
  ws: 'WS',
  wt: 'WT',
  sinav: 'SN',
  rehber: 'RH',
  arac: 'AR',
};

const ascii = (s: string) =>
  s
    .toLocaleUpperCase('en-US')
    .replace(/İ/g, 'I')
    .replace(/Ç/g, 'C')
    .replace(/Ğ/g, 'G')
    .replace(/Ö/g, 'O')
    .replace(/Ş/g, 'S')
    .replace(/Ü/g, 'U');

/**
 * Page code for the prefilled message, built from the page's line and country:
 * `[DO-MALTA]`, `[UN]`, `[ALMANYA]`, or `[GENEL]` when the page has neither.
 */
export function pageCode(line?: string | null, country?: string | null): string {
  const parts: string[] = [];
  if (line && LINE_CODES[line]) parts.push(LINE_CODES[line]);
  if (country) parts.push(ascii(country).replace(/[^A-Z0-9]+/g, '-').replace(/^-|-$/g, ''));
  return `[${parts.length > 0 ? parts.join('-') : 'GENEL'}]`;
}

export interface ResolvedWhatsApp {
  number: string;
  label: string;
  /** True while the line has no client number and the live fallback is used (render a gap chip on preview). */
  isGap: boolean;
}

export function resolveWhatsApp(line: WhatsAppLine): ResolvedWhatsApp {
  const entry = whatsapp[line];
  if (entry) return { ...entry, isGap: false };
  return { ...LIVE_FALLBACK, isGap: true };
}

/** `https://wa.me/<number>?text=<message> <page code>`. */
export function waUrl(line: WhatsAppLine, code?: string): string {
  const { number } = resolveWhatsApp(line);
  const text = code ? `${WA_MESSAGES[line]} ${code}` : WA_MESSAGES[line];
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}

/** Server-side link for a page: the page code comes from its line and country. */
export function waLink(line: WhatsAppLine, page: { line?: string | null; country?: string | null } = {}): string {
  return waUrl(line, pageCode(page.line, page.country));
}

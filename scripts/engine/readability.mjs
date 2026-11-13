// Deterministic readability checks of a draft (engine-quality pass). They fail a draft that reads machine-made in
// ways an editor spots at once:
//   - mostly one-sentence paragraphs (a list of facts dressed as prose);
//   - an internal link inside a sentence that is not about the linked page (a link bolted onto an unrelated sentence),
//     or a link text that copies the linked page's title;
//   - the keyword's search spelling in the text ("fransa da asgari" for "Fransa’da asgari", "fransa" in lower case).
// Each error is `{ code, message, sentence? }` like the other checks, so the writer's retry gets the exact sentence.
import { fold } from '../check-keywords.mjs';
import { splitSentences } from './util.mjs';

/** Share of one-sentence prose paragraphs above which a draft fails (only with at least MIN_PARAGRAPHS paragraphs). */
export const ONE_SENTENCE_MAX_SHARE = 0.5;
const MIN_PARAGRAPHS = 3;
const LINK = /(?<!!)\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
const TOKEN = /\{\{fact:[a-z0-9-]+\.[a-z0-9-]+\}\}/g;
/** Words that say nothing about what a page is about (folded). */
const GENERIC = new Set([
  'rehber', 'rehberi', 'rehberimiz', 'rehberimize', 'rehberinde', 'sayfa', 'sayfasi', 'sayfasina', 'sayfamiz', 'nedir', 'nasil', 'kadar', 'icin', 'ulkeler', 'ulke',
  'campus', 'global', 'yurtdisi', 'yurtdisinda', 'yurt', 'disi', 'hakkinda', 'bilgi', 'bilgiler', 'genel', 'guncel', 'olarak', 'daha', 'gibi', 'veya', 'ancak', 'sonra',
  'once', 'ayrica', 'kendi', 'olan', 'neler', 'nelerdir', 'hangi', 'yolu', 'haritasi', 'adim', 'adimlar', 'adimlari', 'liste', 'listesi', 'tutarlar', 'rakamlar',
  'resmi', 'ayrinti', 'ayrintilar', 'ayrintilari', 'bakabilirsin', 'bakin', 'nerede', 'ulkeler', 'karsilastirma', 'secimi', 'nelerdir', 'tablo', 'tablosu',
]);

const err = (code, message, extra = {}) => ({ code, message, ...extra });
const contentWords = (s) => fold(String(s ?? '').replace(TOKEN, ' ')).split(' ').filter((w) => w.length >= 4 && !/^\d+$/.test(w) && !GENERIC.has(w));

/** Two folded words share a stem: a common prefix of at least min(5, shorter length), the shorter at least 4 letters. */
export function sameStem(a, b) {
  const n = Math.min(a.length, b.length);
  if (n < 4) return a === b;
  const need = Math.min(5, n);
  return a.slice(0, need) === b.slice(0, need);
}

/** Prose paragraphs of a Markdown body (no headings, lists, tables, quotes, code, facts blocks), as text blocks. */
export function proseParagraphs(body) {
  const blocks = String(body ?? '').replace(/^(`{3,}|~{3,})[\s\S]*?^\1[ \t]*$/gm, '').split(/\n[ \t]*\n/);
  return blocks
    .map((b) => b.trim())
    .filter((b) => b && !/^(#{1,6}\s|[-*+]\s|\d+[.)]\s|\||>|\[\[facts:|<)/.test(b));
}

/** `{ paragraphs, oneSentence }` counts of the body. */
export function paragraphStats(body) {
  const paras = proseParagraphs(body);
  const oneSentence = paras.filter((p) => splitSentences(p).length <= 1).length;
  return { paragraphs: paras.length, oneSentence };
}

/** Words of the page itself (its keyword, country and place): sharing them with a link target proves nothing. */
function ownWords(brief) {
  return new Set(contentWords([brief?.primary, brief?.display, brief?.countryName, brief?.place?.name].filter(Boolean).join(' ')));
}

/** Sentences (list items and table rows count as sentences) with their internal links. */
function linkSentences(body) {
  const out = [];
  const lines = String(body ?? '').split(/\r?\n/);
  const tableRows = lines.filter((l) => /^\s*\|/.test(l)).map((l) => l.trim());
  for (const s of [...splitSentences(body), ...tableRows]) {
    const links = [...s.matchAll(LINK)].filter((m) => m[2].startsWith('/'));
    if (links.length) out.push({ sentence: s, links });
  }
  return out;
}

/**
 * Link problems: the sentence around an internal link must mention the linked page's topic in its own words (not only
 * in the link text), and a link text must not copy the linked page's title. `linkInfo`: Map<path, { title, headTerm }>.
 */
export function linkContextErrors(body, { brief, linkInfo = new Map() } = {}) {
  const errors = [];
  const own = ownWords(brief);
  for (const { sentence, links } of linkSentences(body)) {
    for (const m of links) {
      const [whole, text, url] = m;
      const path = url.split('#')[0].split('?')[0];
      const info = linkInfo.get(path) ?? {};
      const title = String(info.title ?? '').replace(/\s*\|\s*Campus Global\s*$/, '');
      const target = [...new Set(contentWords(`${title} ${info.headTerm ?? ''} ${path.replace(/[/-]+/g, ' ')}`))].filter((w) => ![...own].some((o) => sameStem(o, w)));
      const anchorFold = fold(text);
      if (title && anchorFold && anchorFold === fold(title) && anchorFold.split(' ').length >= 4) {
        errors.push(err('link-anchor', `the link text "${text}" copies the title of ${path}; write a short natural link text inside a sentence about that page${target.length ? `, and keep one of these words in the sentence outside the link text (the link-context rule): ${target.slice(0, 6).join(', ')}` : ''}`, { sentence }));
        continue;
      }
      if (target.length === 0) continue;
      const outside = contentWords(sentence.replace(whole, ' ').replace(LINK, '$1'));
      // Round 2: a link text of two or more content words that names the linked page's topic (and is not its title)
      // also counts; both writers looped on "[İrlanda’da eğitim](/ulkeler/irlanda/)" under the outside-words-only rule.
      // Two or more words in all (the Pro writer's "[yurtdışında okumak için](/rehber/)" has one content word).
      const anchorWords = contentWords(text);
      const anchorNames = fold(text).split(' ').filter(Boolean).length >= 2 && anchorWords.some((w) => target.some((t) => sameStem(w, t)));
      if (!anchorNames && !outside.some((w) => target.some((t) => sameStem(w, t)))) {
        errors.push(err('link-context', `the sentence around the link to ${path} is not about that page (its own words share nothing with "${title || path}"); outside the link text the sentence needs one of: ${target.slice(0, 6).join(', ')} (and the link text must not copy the page title); or move the link to a sentence about that topic, or drop it: "${sentence}"`, { sentence }));
      }
    }
  }
  return errors;
}

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** The visible text the reader sees, without link targets, fact tokens and facts blocks. */
function visibleText(draft) {
  const fm = draft.frontmatter ?? {};
  const body = String(draft.body ?? '').replace(/\[\[facts:[a-z0-9-]+\]\]/g, ' ').replace(TOKEN, ' ').replace(/\]\([^)]*\)/g, '] ');
  return [fm.title, fm.description, fm.h1, fm.lead, fm.cardTitle, fm.cardText, body].filter(Boolean).join('\n');
}

/** The keyword's search spelling in the text: a detached suffix ("fransa da asgari") or a proper name in lower case. */
export function spellingErrors(draft, brief) {
  const errors = [];
  const text = visibleText(draft);
  const folded = ` ${fold(text)} `;
  for (const form of brief?.searchForms ?? []) {
    if (folded.includes(` ${fold(form)} `)) errors.push(err('spelling', `the search spelling "${form}" is in the text; write it as correct Turkish ("${brief.display ?? form}")`));
  }
  for (const name of brief?.properNames ?? []) {
    const lower = name.toLocaleLowerCase('tr');
    if (lower === name) continue;
    const re = new RegExp(`(?<![\\p{L}\\p{N}/.-])${escapeRe(lower)}(?![\\p{L}\\p{N}/-])`, 'u');
    const hit = re.exec(text);
    if (hit) errors.push(err('spelling', `the proper name "${name}" is written in lower case ("${text.slice(Math.max(0, hit.index - 30), hit.index + lower.length + 30).replace(/\s+/g, ' ')}")`));
  }
  return errors;
}

/** Every readability error of a draft. */
export function readabilityErrors({ draft, brief, linkInfo = new Map() }) {
  const errors = [];
  const { paragraphs, oneSentence } = paragraphStats(draft.body);
  if (paragraphs >= MIN_PARAGRAPHS && oneSentence / paragraphs > ONE_SENTENCE_MAX_SHARE) {
    errors.push(err('readability', `${oneSentence} of ${paragraphs} prose paragraphs are a single sentence; write paragraphs of three to five connected sentences (a single-sentence paragraph only where it stands out on purpose)`));
  }
  errors.push(...linkContextErrors(draft.body, { brief, linkInfo }));
  errors.push(...spellingErrors(draft, brief));
  return errors;
}

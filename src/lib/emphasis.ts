// One hand-drawn emphasis per H1 (user 2026-11-05, Rough Notation via src/scripts/rough.ts).
// Splits a heading hook around the emphasised phrase: the given phrase when it occurs, otherwise
// the last two words (trailing punctuation stays outside the emphasis).
export interface Emphasis {
  before: string;
  em: string;
  after: string;
}

export function splitEmphasis(text: string, phrase?: string): Emphasis {
  if (phrase) {
    const i = text.indexOf(phrase);
    if (i >= 0) return { before: text.slice(0, i), em: phrase, after: text.slice(i + phrase.length) };
  }
  const m = text.match(/^(.*?)(\S+\s+\S+?)([.!?…:]*)$/s);
  if (!m) return { before: '', em: text, after: '' };
  return { before: m[1], em: m[2], after: m[3] };
}

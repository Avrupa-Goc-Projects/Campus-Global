// Derived facts (engine v2): figures the reader wants that no source prints, computed by the engine from attested
// facts ("964 hours a year at 12,31 euro an hour is about X a month"). The extraction model may only PROPOSE a formula
// over fact keys; the engine parses it with a tiny grammar, computes the value itself and keeps the formula, so the
// page shows how the figure was reached. A proposal that uses an unknown, unattested or non-numeric fact, an operator
// outside + - * / and parentheses, or a constant outside CONSTANTS is dropped with the reason.
//
// A derived fact becomes a normal facts-file item (key "calc-...", no `amount`, so the schema does not ask the quote
// to hold its digits): `sourceName` is "Hesaplama: <formula with values>", `sourceUrl` is the source of its first
// input, and `quote` is the formula with its inputs' values and the result. The refresh step recomputes nothing and
// skips these items; when an input changes, the page is rewritten by a person or a new run.

/** Constants a formula may use, with what they stand for (calendar facts only, never a figure about the world). */
export const CONSTANTS = { 52: 'yıldaki hafta', 12: 'yıldaki ay', 7: 'haftadaki gün', 24: 'gündeki saat', 365: 'yıldaki gün', 100: 'yüzde', 2: 'iki' };
/** Units a derived value may carry; the unit must be printed in the value of at least one input. */
export const UNIT_WORDS = ['euro', 'dolar', 'sterlin', 'pound', 'TL', 'frank', 'zloti', 'forint', 'kron', 'won', 'yen', 'saat', 'gün', 'hafta', 'ay', 'yıl'];
export const DERIVED_PREFIX = 'calc-';
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/**
 * Tokens of a formula: fact keys (they start with a letter; a hyphen inside a key belongs to it, so a minus needs
 * spaces around it), numbers, operators and parentheses. Null when a character is not allowed.
 */
export function tokenize(formula) {
  const out = [];
  const re = /\s*(?:([a-z][a-z0-9]*(?:-[a-z0-9]+)*)|(\d+(?:\.\d+)?)|([*/+\-()]))\s*/y;
  const s = String(formula ?? '');
  let at = 0;
  while (at < s.length) {
    re.lastIndex = at;
    const m = re.exec(s);
    if (!m || re.lastIndex === at) return s.slice(at).trim() === '' ? out : null;
    at = re.lastIndex;
    if (m[1] !== undefined) out.push({ kind: 'key', value: m[1] });
    else if (m[2] !== undefined) out.push({ kind: 'num', value: Number(m[2]), text: m[2] });
    else out.push({ kind: 'op', value: m[3] });
  }
  return out;
}

/** Parses and evaluates tokens (precedence: parentheses, then * /, then + -). Returns `{ value }` or `{ error }`. */
function evaluate(tokens, valueOf) {
  let i = 0;
  const peek = () => tokens[i];
  const primary = () => {
    const t = tokens[i++];
    if (!t) throw new Error('the formula ends too early');
    if (t.kind === 'num') return t.value;
    if (t.kind === 'key') return valueOf(t.value);
    if (t.value === '(') {
      const v = sum();
      if (tokens[i++]?.value !== ')') throw new Error('a parenthesis is not closed');
      return v;
    }
    throw new Error(`unexpected "${t.value}"`);
  };
  const product = () => {
    let v = primary();
    while (peek()?.kind === 'op' && ['*', '/'].includes(peek().value)) {
      const op = tokens[i++].value;
      const r = primary();
      if (op === '/' && r === 0) throw new Error('division by zero');
      v = op === '*' ? v * r : v / r;
    }
    return v;
  };
  const sum = () => {
    let v = product();
    while (peek()?.kind === 'op' && ['+', '-'].includes(peek().value)) {
      const op = tokens[i++].value;
      const r = product();
      v = op === '+' ? v + r : v - r;
    }
    return v;
  };
  try {
    const value = sum();
    if (i !== tokens.length) return { error: `unexpected "${tokens[i].value}"` };
    if (!Number.isFinite(value)) return { error: 'the result is not a finite number' };
    return { value };
  } catch (e) {
    return { error: e.message };
  }
}

/** A number in Turkish format: thousands with ".", decimals with ","; whole above 100, else two decimals. */
export function formatTr(n) {
  const rounded = Math.abs(n) >= 100 ? Math.round(n) : Math.round(n * 100) / 100;
  const [int, dec] = Math.abs(rounded).toFixed(Math.abs(n) >= 100 ? 0 : 2).split('.');
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${rounded < 0 ? '-' : ''}${grouped}${dec ? `,${dec}` : ''}`;
}

const OP_SIGN = { '*': '×', '/': '÷', '+': '+', '-': '-', '(': '(', ')': ')' };

/**
 * Computes the proposals over the attested facts. `proposals`: [{ key, label, formula, unitWord }]. `facts`: kept
 * research facts ({ key, value, amount, attested, sourceIndex }). Returns `{ derived: [fact], dropped: [{ key, reason }] }`
 * where a derived fact is `{ key, label, value, unit, sourceIndex, quote, attested: true, derived: { formula, display, inputs } }`.
 */
export function computeDerived(proposals, facts) {
  const derived = [];
  const dropped = [];
  const byKey = new Map(facts.map((f) => [f.key, f]));
  for (const p of proposals ?? []) {
    const key = String(p.key ?? '').startsWith(DERIVED_PREFIX) ? p.key : `${DERIVED_PREFIX}${p.key}`;
    const drop = (reason) => dropped.push({ key, reason });
    if (!SLUG.test(key)) {
      drop('key must be lower-case letters, digits and hyphens');
      continue;
    }
    if (byKey.has(key) || derived.some((d) => d.key === key)) {
      drop('duplicate key');
      continue;
    }
    if (typeof p.label !== 'string' || p.label.trim().length < 2 || /\d/.test(p.label)) {
      drop('label must be Turkish text without digits');
      continue;
    }
    const tokens = tokenize(p.formula);
    if (!tokens || tokens.length === 0) {
      drop(`formula "${p.formula}" has characters outside numbers, fact keys and + - * / ( )`);
      continue;
    }
    const inputs = [];
    let problem = null;
    for (const t of tokens) {
      if (t.kind === 'num' && !(t.value in CONSTANTS)) problem = `constant ${t.text} is not allowed (allowed: ${Object.keys(CONSTANTS).join(', ')})`;
      if (t.kind === 'key') {
        const f = byKey.get(t.value);
        if (!f) problem = `unknown fact "${t.value}"`;
        else if (f.attested !== true) problem = `fact "${t.value}" is not attested`;
        else if (typeof f.amount !== 'number') problem = `fact "${t.value}" has no numeric amount`;
        else if (!inputs.includes(f)) inputs.push(f);
      }
      if (problem) break;
    }
    if (!problem && inputs.length === 0) problem = 'the formula uses no fact';
    const unitWord = String(p.unitWord ?? '').trim();
    if (!problem && !UNIT_WORDS.includes(unitWord)) problem = `unitWord "${unitWord}" is not one of: ${UNIT_WORDS.join(', ')}`;
    if (!problem && !inputs.some((f) => new RegExp(`(?<![\\p{L}])${unitWord}(?![\\p{L}])`, 'iu').test(f.value))) problem = `no input prints the unit "${unitWord}" in its value`;
    if (problem) {
      drop(problem);
      continue;
    }
    const r = evaluate(tokens, (k) => byKey.get(k).amount);
    if (r.error) {
      drop(`formula "${p.formula}": ${r.error}`);
      continue;
    }
    if (r.value <= 0) {
      drop('the result is not above zero');
      continue;
    }
    const display = tokens.map((t) => (t.kind === 'key' ? byKey.get(t.value).value : t.kind === 'num' ? formatTr(t.value).replace(/,00$/, '') : OP_SIGN[t.value])).join(' ').replace(/\( /g, '(').replace(/ \)/g, ')');
    const value = `${formatTr(r.value)} ${unitWord}`;
    derived.push({
      key,
      label: p.label.trim(),
      value,
      unit: `${unitWord} (calculated)`,
      sourceIndex: inputs[0].sourceIndex,
      quote: `Hesaplama: ${display} = ${value}`,
      attested: true,
      derived: { formula: String(p.formula).trim(), display, inputs: inputs.map((f) => f.key) },
    });
  }
  return { derived, dropped };
}

export const isDerivedKey = (key) => String(key ?? '').startsWith(DERIVED_PREFIX);

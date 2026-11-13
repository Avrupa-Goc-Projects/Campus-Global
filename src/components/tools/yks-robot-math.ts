// Engine of the YKS robot (/araclar/yks-ile-almanya-tercih-robotu/), a port of Avrupa Göç's
// "YKS ile Almanya Tercih Robotu" motor layer (app.html, sections 2-4 and 7) as pure functions.
// Data: src/data/yks-robot/ (fields, programmes, universities, the MyGermanUniversity snapshot and
// the placeholder NC table). The view (yks-robot-view.ts) and the driver (src/scripts/yks-robot.ts)
// only call what is exported here, so the sorting can be unit tested without a DOM.
import { FIELD_NEAR, MAX_FIELDS, FIELDS, type FieldKey } from '@/data/yks-robot/fields';
import { NC_TABLES, NC_TABLES_PLACEHOLDER, type NcTable } from '@/data/yks-robot/nc-tables';
import { PROGRAMS, SRC_BROKEN, type Program, type ScoreType } from '@/data/yks-robot/programs';
import { UNIVERSITIES, type University } from '@/data/yks-robot/universities';
import snapshot from '@/data/yks-robot/universities.json';

export type { FieldKey } from '@/data/yks-robot/fields';
export type { ScoreType } from '@/data/yks-robot/programs';

export const YEARS = ['2026', '2025', '2024', 'Önce'] as const;
export const SCORE_TYPES: readonly ScoreType[] = ['SAY', 'EA', 'SÖZ', 'DİL'];
export const SCORE_MIN = 100;
export const SCORE_MAX = 560;

// ---------------------------------------------------------------- NC (YKS score -> German grade)

/** Table for a year and score type: '<year>:<type>', then '<type>', then 'default'. */
export function ncTableKey(year: string, type: string, tables: Readonly<Record<string, NcTable>> = NC_TABLES): string {
  if (tables[`${year}:${type}`]) return `${year}:${type}`;
  if (tables[type]) return type;
  return 'default';
}

/** AG's calculateNc: clamps to the table ends, interpolates linearly, rounds to one decimal. */
export function calculateNc(
  input: { year: string; type: string; score: string | number },
  tables: Readonly<Record<string, NcTable>> = NC_TABLES,
): number | null {
  const s = Number.parseFloat(String(input.score ?? '').replace(',', '.'));
  if (!s || Number.isNaN(s)) return null;
  const p = tables[ncTableKey(input.year, input.type, tables)].points;
  const x = Math.max(p[0][0], Math.min(p[p.length - 1][0], s));
  let nc = p[0][1];
  for (let i = 0; i < p.length - 1; i++) {
    if (x >= p[i][0] && x <= p[i + 1][0]) {
      const span = p[i + 1][0] - p[i][0];
      const f = span === 0 ? 0 : (x - p[i][0]) / span;
      nc = p[i][1] + (p[i + 1][1] - p[i][1]) * f;
      break;
    }
  }
  return Math.round(nc * 10) / 10;
}

/** 2.7 -> '2,7'; null -> '-'. */
export function ncText(n: number | null): string {
  return n == null ? '-' : n.toFixed(1).replace('.', ',');
}

export interface ScoreCheck {
  /** Digits only, at most 6 characters (what the input keeps). */
  digits: string;
  value: number | null;
  valid: boolean;
  /** Something typed and out of range: red frame and the error line. */
  bad: boolean;
}

/** AG md 6: placement score is digits only, up to 6 characters, 100-560. */
export function checkScore(raw: string): ScoreCheck {
  const digits = String(raw ?? '').replace(/[^0-9]/g, '').slice(0, 6);
  const value = digits ? Number.parseInt(digits, 10) : null;
  const valid = value !== null && value >= SCORE_MIN && value <= SCORE_MAX;
  return { digits, value, valid, bad: digits.length > 0 && !valid };
}

/** NC note of the result step (AG wording, three bands). */
export function ncNote(nc: number | null): string {
  const n = nc ?? 2.7;
  if (n <= 2.4) return 'Bu ortalamayla NC şartı olan Tıp, Moleküler Biyoloji gibi kontenjanlı bölümler de listende yer alabilir.';
  if (n <= 3.0) return 'Almanya’da devlet üniversitelerinin çoğunda puan şartı yok; bu ortalama NC’li bölümlerin büyük kısmı için de değerlendirilebilir.';
  return 'Almanya’da devlet üniversiteleri YKS puan şartı aramaz; bir bölüme yerleşmiş olman başvuru için yeterli.';
}

/** One-line version for the result panel. */
export function ncShort(nc: number | null): string {
  const n = nc ?? 2.7;
  if (n <= 2.4) return 'NC şartı olan bölümler de listende.';
  if (n <= 3.0) return 'Çoğu bölüm için değerlendirilebilirsin.';
  return 'Devlet üniversiteleri puan şartı aramaz.';
}

// ---------------------------------------------------------------- field picking

/** AG toggle rule: ANY clears the others, the others clear ANY, never more than `max`. */
export function toggleField(picked: readonly FieldKey[], key: FieldKey, max: number = MAX_FIELDS): FieldKey[] {
  const has = picked.includes(key);
  if (key === 'ANY') return has ? [] : ['ANY'];
  const rest = picked.filter((x) => x !== 'ANY');
  if (has) return rest.filter((x) => x !== key);
  if (rest.length >= max) return rest;
  return [...rest, key];
}

/** Suggested extra fields in the panel: neighbours of the picked ones first, then the rest; two at most. */
export function suggestedFields(picked: readonly FieldKey[], max: number = MAX_FIELDS): FieldKey[] {
  if (picked.includes('ANY') || picked.length >= max) return [];
  const order: FieldKey[] = [];
  for (const k of picked) for (const n of FIELD_NEAR[k as Exclude<FieldKey, 'ANY'>] ?? []) if (!order.includes(n)) order.push(n);
  for (const f of FIELDS) if (!order.includes(f.key)) order.push(f.key);
  return order.filter((k) => k !== 'ANY' && !picked.includes(k)).slice(0, 2);
}

/** Same selection, order ignored. */
export function sameFields(a: readonly string[], b: readonly string[]): boolean {
  return [...a].sort().join(',') === [...b].sort().join(',');
}

// ---------------------------------------------------------------- Turkish department index

/** A Turkish YKS department (or wildcard rule) and the German programmes it opens. */
export interface TrDepartment {
  name: string;
  tur: ScoreType;
  wild: boolean;
  /** Programme ids. */
  opens: string[];
  fields: FieldKey[];
}

/**
 * AG's buildTrIndex: the reverse of PROGRAMS[].src, so row 1 always agrees with the guide. Rows
 * without a score type are skipped (a suggestion without a score type is not actionable), and
 * SRC_BROKEN programmes never contribute.
 */
export function buildTrIndex(programs: readonly Program[] = PROGRAMS): TrDepartment[] {
  const byKey = new Map<string, TrDepartment>();
  const out: TrDepartment[] = [];
  for (const p of programs) {
    if (SRC_BROKEN.includes(p.id)) continue;
    for (const [name, tur, wild] of p.src) {
      if (!tur) continue;
      const key = `${name}|${tur}`;
      let e = byKey.get(key);
      if (!e) {
        e = { name, tur, wild, opens: [], fields: [] };
        byKey.set(key, e);
        out.push(e);
      }
      if (!e.opens.includes(p.id)) e.opens.push(p.id);
      if (!e.fields.includes(p.field)) e.fields.push(p.field);
      if (wild) e.wild = true;
    }
  }
  return out;
}

/** University id -> the guide's programmes at that university. */
export function buildUniPrograms(programs: readonly Program[] = PROGRAMS): Map<string, Program[]> {
  const m = new Map<string, Program[]>();
  for (const p of programs) for (const id of p.unis) m.set(id, [...(m.get(id) ?? []), p]);
  return m;
}

/** Key of a department chip: 'name|type'. */
export const trKey = (d: Pick<TrDepartment, 'name' | 'tur'>): string => `${d.name}|${d.tur}`;

// ---------------------------------------------------------------- MyGermanUniversity snapshot

export interface SnapshotEntry {
  sourceName?: string;
  sourceUrl?: string;
  type?: string;
  students?: number | null;
  programs?: number | null;
  tuition?: string | null;
  tags?: string[];
  ranking?: { rank?: string; name?: string; bucket?: number } | null;
}

export interface Snapshot {
  source: string;
  sourceUrl: string;
  fetchedAt: string;
  universities: Record<string, SnapshotEntry>;
}

export type RobotUni = University & { mygu?: SnapshotEntry };

/** AG's applyData: attaches the snapshot entry of each university as `mygu`. */
export function withSnapshot(unis: readonly University[], snap: Pick<Snapshot, 'universities'>): RobotUni[] {
  return unis.map((u) => (snap.universities[u.id] ? { ...u, mygu: snap.universities[u.id] } : { ...u }));
}

export const SNAPSHOT = snapshot as unknown as Snapshot;

/** '2 Ağustos 2026 verisi', or '' when the date is unreadable. */
export function snapshotDateLabel(fetchedAt: string): string {
  const d = new Date(fetchedAt);
  if (Number.isNaN(d.getTime())) return '';
  return `${d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Istanbul' })} verisi`;
}

// ---------------------------------------------------------------- matching (AG section 4)

/** 1 exact field, 0.5 neighbouring field, 0 none; 0.6 when nothing (or ANY) is picked. */
export function fieldHit(itemFields: readonly string[], picked: readonly FieldKey[]): number {
  if (!picked.length || picked.includes('ANY')) return 0.6;
  let best = 0;
  for (const want of picked) {
    if (itemFields.includes(want)) return 1;
    for (const n of FIELD_NEAR[want as Exclude<FieldKey, 'ANY'>] ?? []) if (itemFields.includes(n) && best < 0.5) best = 0.5;
  }
  return best;
}

export function turHit(progs: readonly Program[], userTur: string): number {
  if (!userTur) return 0.5;
  if (!progs.length) return 0.4;
  for (const p of progs) {
    for (const row of p.src) {
      if (row[1] === userTur) return 1;
      if (row[1] == null) return 0.6;
    }
  }
  return 0.15;
}

/** NC proximity: the guide's recommended YKS minimum of the programmes in the picked fields. */
export function ncHit(progs: readonly Program[], yksScore: number, picked: readonly FieldKey[]): number {
  if (!progs.length) return 0.7;
  let rel: readonly Program[] = progs;
  if (picked.length && !picked.includes('ANY')) {
    const inField = progs.filter((p) => picked.includes(p.field));
    if (inField.length) rel = inField;
  }
  let sum = 0;
  for (const p of rel) {
    if (!p.nc || !p.nc.min) sum += 1;
    else if (!yksScore) sum += 0.6;
    else if (yksScore >= p.nc.min) sum += 1;
    else sum += Math.max(0.15, 1 - (p.nc.min - yksScore) / 120);
  }
  return sum / rel.length;
}

export const tierHit = (tier: number | undefined): number => (6 - (tier || 3)) / 5;

/** Art academies (KH) rank up for design/media picks, HAW/FH one tier up for applied fields (sort only). */
export const TYPE_BOOST: Readonly<Partial<Record<University['type'], readonly FieldKey[]>>> = {
  KH: ['MED', 'MIM'],
  FH: ['MIM', 'MED', 'SAG'],
};

export function effectiveTier(uni: University, picked: readonly FieldKey[]): number {
  const t = uni.tier || 3;
  const want = TYPE_BOOST[uni.type];
  if (!want || !picked.length || picked.includes('ANY')) return t;
  return picked.some((p) => want.includes(p)) ? (uni.type === 'KH' ? 2 : Math.max(2, t - 1)) : t;
}

const WORLD_RE = /Top\s+(\d+)\s+worldwide/i;
const NATIONAL_RE = /Top\s+(\d+)\s+national/i;

/** Sort key from the snapshot's 'Top N worldwide' tag (lower is better); tier fallback without data. */
export function rankingPriority(uni: RobotUni): number {
  const m = uni.mygu;
  for (const tag of m?.tags ?? []) {
    const hit = String(tag).match(WORLD_RE);
    if (hit) return Number(hit[1]);
  }
  if (m?.ranking?.bucket) return Number(m.ranking.bucket);
  return 1000 + (uni.tier || 3) * 100;
}

export function rankingLabel(uni: RobotUni): string {
  const m = uni.mygu;
  for (const tag of m?.tags ?? []) {
    const hit = String(tag).match(WORLD_RE);
    if (hit) return `Dünya Top ${hit[1]}`;
  }
  if (m?.ranking?.bucket) return `Dünya Top ${m.ranking.bucket}`;
  if (uni.badges.includes('exzellenz')) return 'Mükemmeliyet Üniversitesi';
  if (uni.tier === 1) return 'Sıralaması yüksek';
  return 'Güçlü akademik profil';
}

/** The one ranking badge of a card: world rank, else national rank, else none. */
export function prestigeTag(uni: RobotUni): string | null {
  let world: string | null = null;
  let national: string | null = null;
  for (const tag of uni.mygu?.tags ?? []) {
    const s = String(tag);
    const w = s.match(WORLD_RE);
    if (w && !world) {
      world = `Dünyada ilk ${w[1]}`;
      continue;
    }
    const n = s.match(NATIONAL_RE);
    if (n && !national) national = `Almanya’da ilk ${n[1]}`;
  }
  return world ?? national;
}

/** Weighted score (AG brief, recognition raised to 20 % at the client's request, NC down to 10 %). */
export function scoreUni(uni: University, progs: readonly Program[], st: { picked: readonly FieldKey[]; tur: string; yks: number }): number {
  return (
    0.4 * fieldHit(uni.fields, st.picked) +
    0.25 * turHit(progs, st.tur) +
    0.1 * ncHit(progs, st.yks, st.picked) +
    0.2 * tierHit(uni.tier) +
    0.05 * (uni.lang ? 1 : 0)
  );
}

/** Variety: at most `perState` cards from one state and `perType` of one type, then fill up. */
export function diversify<T extends { state: string; type: string }>(sorted: readonly T[], take: number, perState: number, perType: number): T[] {
  const out: T[] = [];
  const st = new Map<string, number>();
  const ty = new Map<string, number>();
  for (const u of sorted) {
    if (out.length >= take) break;
    const s = st.get(u.state) ?? 0;
    const t = ty.get(u.type) ?? 0;
    if (s >= perState || t >= perType) continue;
    st.set(u.state, s + 1);
    ty.set(u.type, t + 1);
    out.push(u);
  }
  for (const u of sorted) {
    if (out.length >= take) break;
    if (!out.includes(u)) out.push(u);
  }
  return out;
}

export interface Scored<T> {
  item: T;
  /** Weighted score. */
  s: number;
  /** Field bucket (universities). */
  f?: number;
  /** Effective tier (universities). */
  t?: number;
}

/** Departments: score, then tier, then name (tr collation). */
export function sortScored<T extends { name: string; tier?: number }>(list: readonly Scored<T>[]): Scored<T>[] {
  return [...list].sort((a, b) => {
    if (b.s !== a.s) return b.s - a.s;
    const ta = a.item.tier || 9;
    const tb = b.item.tier || 9;
    if (ta !== tb) return ta - tb;
    return a.item.name.localeCompare(b.item.name, 'tr');
  });
}

/**
 * Universities, as AG sorts them: field bucket first (exact, neighbour, none), then the real ranking
 * tag, then the effective tier, then the weighted score, then the name. "Among the ones that fit
 * your field, the best known first"; an unrelated art academy never tops an engineering list.
 */
export function sortUnis(scored: readonly Scored<RobotUni>[]): Scored<RobotUni>[] {
  return [...scored].sort((a, b) => {
    if ((b.f ?? 0) !== (a.f ?? 0)) return (b.f ?? 0) - (a.f ?? 0);
    const ra = rankingPriority(a.item);
    const rb = rankingPriority(b.item);
    if (ra !== rb) return ra - rb;
    const ta = a.t || a.item.tier || 9;
    const tb = b.t || b.item.tier || 9;
    if (ta !== tb) return ta - tb;
    if (b.s !== a.s) return b.s - a.s;
    return a.item.name.localeCompare(b.item.name, 'tr');
  });
}

export const LEVEL_ORDER: Readonly<Record<string, number>> = { A0: 0, A1: 1, A2: 2, B1: 3, B2: 4 };

export interface RobotData {
  trIndex: TrDepartment[];
  uniProgs: Map<string, Program[]>;
  unis: RobotUni[];
  progById: Map<string, Program>;
}

let cached: RobotData | null = null;

/** Indices over the bundled data, built once (AG section 8). */
export function robotData(): RobotData {
  cached ??= {
    trIndex: buildTrIndex(PROGRAMS),
    uniProgs: buildUniPrograms(PROGRAMS),
    unis: withSnapshot(UNIVERSITIES, SNAPSHOT),
    progById: new Map(PROGRAMS.map((p) => [p.id, p])),
  };
  return cached;
}

export interface RobotQuery {
  /** Fields applied to the list (the panel can hold a different, not yet applied pick). */
  applied: readonly FieldKey[];
  type: string;
  score: string;
  /** Picked department chip key ('name|type'), or null. */
  trApplied: string | null;
}

export interface RobotMatch {
  /** Turkish departments, 8 at most. */
  tr: TrDepartment[];
  /** German universities, 15 at most, diversified. */
  de: RobotUni[];
  /** Universities with a language course or conditional admission, 7 at most. */
  lang: RobotUni[];
  boosted: Set<string>;
  boostChip: TrDepartment | null;
  boostHits: number;
}

export const LIST_SIZES = { tr: 8, de: 15, lang: 7, perState: 4, perType: 8 } as const;

/** AG's match(): the three rows of the result page for one query. */
export function matchRobot(q: RobotQuery, data: RobotData = robotData()): RobotMatch {
  const picked = q.applied;
  const yks = Number.parseFloat(String(q.score).replace(',', '.')) || 0;
  const st = { picked, tur: q.type, yks };

  // Concrete department names first; long wildcard rules ("isminde 'Biyo' geçen...") go last.
  const trScored = data.trIndex.map((d) => ({
    item: d,
    s: 0.5 * fieldHit(d.fields, picked) + 0.35 * (d.tur === q.type ? 1 : 0.2) + 0.15 * (d.wild ? 0.2 : 1),
  }));
  const tr = sortScored(trScored).slice(0, LIST_SIZES.tr).map((x) => x.item);

  const uniScored = data.unis.map((u) => ({
    item: u,
    f: fieldHit(u.fields, picked),
    t: effectiveTier(u, picked),
    s: scoreUni(u, data.uniProgs.get(u.id) ?? [], st),
  }));
  let de = diversify(sortUnis(uniScored).map((x) => x.item), LIST_SIZES.de, LIST_SIZES.perState, LIST_SIZES.perType);

  const langScored = data.unis
    .filter((u) => u.lang)
    .map((u) => {
      const lv = LEVEL_ORDER[u.lang!.level] ?? 3;
      const f = fieldHit(u.fields, picked);
      return { item: u, f, l: lv, r: rankingPriority(u), s: 0.5 * f + 0.3 * (1 - lv / 4) + 0.2 * tierHit(u.tier) };
    })
    .sort((a, b) => b.f - a.f || a.l - b.l || a.r - b.r || b.s - a.s);
  const lang = langScored.slice(0, LIST_SIZES.lang).map((x) => x.item);

  // Department chip picked: universities that open one of its programmes move to the top.
  const boosted = new Set<string>();
  const boostChip = q.trApplied ? tr.find((d) => trKey(d) === q.trApplied) ?? null : null;
  let boostHits = 0;
  if (boostChip) {
    const hit: RobotUni[] = [];
    const rest: RobotUni[] = [];
    for (const u of de) {
      const opens = (data.uniProgs.get(u.id) ?? []).some((p) => boostChip.opens.includes(p.id));
      if (opens) {
        boosted.add(u.id);
        hit.push(u);
      } else rest.push(u);
    }
    boostHits = hit.length;
    if (hit.length) de = [...hit, ...rest];
  }
  return { tr, de, lang, boosted, boostChip, boostHits };
}

/** Programme name on a card only when it matches an applied field (otherwise an honest generic label). */
export function matchedProgram(u: RobotUni, applied: readonly FieldKey[], data: RobotData = robotData()): Program | null {
  const ps = data.uniProgs.get(u.id) ?? [];
  if (!applied.length || applied.includes('ANY')) return ps[0] ?? null;
  return ps.find((p) => applied.includes(p.field)) ?? null;
}

// ---------------------------------------------------------------- card labels (AG section 7)

export const STATE_LABEL: Readonly<Record<string, string>> = {
  BW: 'Baden-Württemberg', BAY: 'Bayern', BER: 'Berlin', BRA: 'Brandenburg', HB: 'Bremen', HH: 'Hamburg',
  HE: 'Hessen', MV: 'Mecklenburg-Vorpommern', NDS: 'Niedersachsen', NRW: 'Nordrhein-Westfalen',
  RLP: 'Rheinland-Pfalz', SL: 'Saarland', SAX: 'Sachsen', SAA: 'Sachsen-Anhalt', SH: 'Schleswig-Holstein', THU: 'Thüringen',
};

export const TYPE_LABEL: Readonly<Record<string, string>> = {
  U: 'Üniversite',
  TU: 'Teknik Üniversite',
  FH: 'Uygulamalı Bilimler (HAW)',
  KH: 'Sanat Yüksekokulu',
};

/** Tuition line of a card. No euro amounts: the data set has none that AG verified. */
export const FEE_MAIN: Readonly<Record<string, string>> = {
  free: 'Lisansta harç yok',
  bw: 'Baden-Württemberg: harçlı',
  tum: 'Harçlı (tek istisna)',
  private: 'Ücretli kurum',
};

export const feeMainText = (u: University): string => FEE_MAIN[u.fee] ?? 'Harç bilgisi programa göre değişir';
export const stateText = (u: University): string => STATE_LABEL[u.state] ?? u.state;

/** Two short lines of a language/conditional-admission row. */
export function langLines(u: University): { fee: string; cat: string } {
  const l = u.lang;
  if (!l) return { fee: '', cat: '' };
  if (l.type === 'FREE_INTERNAL') return { fee: 'Ücretsiz dil kursu', cat: 'Üniversite içi · şartlı kabul' };
  if (l.type === 'PAID_INTERNAL') {
    return { fee: l.fee != null ? `${trNum(l.fee)} € / ${l.feeNote || 'kur'}` : 'Ücretli dil kursu', cat: 'Üniversite içi ücretli kurs' };
  }
  return { fee: 'Harici dil kursu', cat: '0 Almanca ile başvuru seçeneği' };
}

export function trNum(n: unknown): string {
  if (n == null || n === '' || Number.isNaN(Number(n))) return '';
  return Number(n).toLocaleString('tr-TR');
}

/** "RWTH Aachen" -> "RWTH", otherwise the city in capitals (typographic emblem, no logos). */
export function monogram(u: Pick<University, 'name' | 'city'>): string {
  const t = String(u.name).split(/[\s-]+/)[0];
  const generic = ['TU', 'FH', 'TH', 'HS', 'PH', 'HAW', 'Universität', 'Hochschule', 'Technische', 'Fachhochschule', 'Bergische', 'Freie', 'Staatliche', 'Evangelische'];
  if (/^[A-ZÄÖÜ]{3,5}$/.test(t) && !generic.includes(t)) return t;
  return String(u.city || u.name).toUpperCase();
}

// ---------------------------------------------------------------- lead payload (`calc`)

/** Step 2 of the gate (AG's two-step panel form): high school type and English level chips. */
export const LISE_OPTIONS = ['Anadolu', 'Fen', 'Özel Anadolu', 'Özel Fen', 'Açık', 'Diğer'] as const;
export const ENGLISH_LEVELS = ['A0', 'A1', 'A2', 'B1', 'B2', 'C1+'] as const;

/** Plain shape check (something@domain.tld); the CRM gets the address as typed, trimmed. */
export function emailOk(value: unknown): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(value ?? '').trim());
}

/** Step 2 answers. The Worker has no flat fields for them, so they travel inside `calc`. */
export interface RobotProfile {
  email: string;
  highSchoolType: string;
  englishLevel: string;
}

export interface RobotState {
  year: string;
  type: string;
  score: string;
  nc: number | null;
  picked: readonly FieldKey[];
  applied: readonly FieldKey[];
  trApplied: string | null;
}

/**
 * `calc` of a yks-robot lead: the YKS inputs, the NC result (with the table it came from and a
 * placeholder flag), the picked and applied fields, the department filter and what the visitor saw.
 * `profile` is step 2 of the gate (e-mail, high school type, English level), null on a card question
 * from a returning visitor. `requestType` tells the gate (`list_unlock`) from a card's "Bu üniversiteyi sor" after the unlock
 * (`university_interest`); `interestedUniversity` is the card the visitor asked about, if any.
 */
export function robotCalcPayload(
  s: RobotState,
  m: RobotMatch,
  opts: { requestType?: 'list_unlock' | 'university_interest'; interestedUniversity?: string | null; profile?: RobotProfile | null } = {},
): Record<string, unknown> {
  return {
    tool: 'yks-robot',
    inputs: { yksYear: s.year, scoreType: s.type, yksScore: s.score },
    result: { nc: s.nc, ncText: ncText(s.nc), ncTable: ncTableKey(s.year, s.type), ncTablePlaceholder: NC_TABLES_PLACEHOLDER },
    fields: { picked: [...s.picked], applied: [...s.applied] },
    filters: { trDepartment: s.trApplied ? s.trApplied.split('|')[0] : null },
    shown: {
      universities: m.de.map((u) => u.name),
      turkishDepartments: m.tr.map((d) => d.name),
      languageUniversities: m.lang.map((u) => u.name),
    },
    requestType: opts.requestType ?? 'list_unlock',
    interestedUniversity: opts.interestedUniversity ?? null,
    profile: opts.profile ?? null,
  };
}

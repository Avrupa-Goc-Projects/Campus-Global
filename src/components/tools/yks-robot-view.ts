// Markup of the YKS robot as pure string functions. The island (tool-yks-ile-almanya-tercih-robotu.astro)
// renders the first state with them, src/scripts/yks-robot.ts every later one. Mock C parts: `.poll`
// card, `.fchip` chips, `.btn`, `.input`, `.note-card`; robot-only helpers are `.yr-*` (styles in the
// island). Copy follows Avrupa Göç's robot; every dynamic string goes through esc().
import { FIELDS, MAX_FIELDS, fieldLabel, type FieldKey } from '@/data/yks-robot/fields';
import { CHECK_ICON, esc } from './html';
import {
  SCORE_TYPES, YEARS, checkScore, feeMainText, langLines, matchedProgram, monogram, ncNote, ncShort, ncText,
  prestigeTag, robotData, sameFields, stateText, suggestedFields, trKey,
  type RobotData, type RobotMatch, type RobotUni,
} from './yks-robot-math';

export type Step = 1 | 2 | 3 | 4 | 5;

/** Everything the views read. The driver owns it; nothing here mutates it. */
export interface ViewState {
  step: Step;
  year: string;
  type: string;
  score: string;
  nc: number | null;
  picked: FieldKey[];
  applied: FieldKey[];
  trApplied: string | null;
  trBusy: boolean;
  refreshing: boolean;
  unlocked: boolean;
  unlocking: boolean;
  returning: boolean;
  name: string;
  askedUni: string | null;
  askedSent: Record<string, 'sent' | 'failed'>;
  /** Scene progress of step 4. */
  pct: number;
  phase: number;
  /** Blurred teaser cards after the open ones; the driver passes 1 on phones (default BLUR_CARDS). */
  blurCards?: number;
}

export const STEP_LABEL: Record<Step, string> = {
  1: 'YKS puanı',
  2: 'Hesaplanıyor',
  3: 'Hedef alanlar',
  4: 'Eşleştiriliyor',
  5: 'Sana özel liste',
};

/** Open university cards before the gate (AG md 3) and open language rows. */
export const FREE_CARDS = 3;
export const FREE_LANG = 3;
/** Blurred teaser cards after the open ones (AG panel layout). */
export const BLUR_CARDS = 2;

const pressed = (on: boolean) => `aria-pressed="${on}"`;
const firstName = (name: string) => name.trim().split(/\s+/)[0] ?? '';

/** Profil -> Analiz -> Sonuçlar, with AG's step label and three progress bars. */
export function stepperHtml(s: Pick<ViewState, 'step' | 'unlocked'>): string {
  const phase = s.step === 5 ? 2 : s.step === 2 || s.step === 4 ? 1 : 0;
  const names = ['Profil', 'Analiz', 'Sonuçlar'];
  const items = names
    .map((n, i) => `<li${i === phase ? ' aria-current="step"' : ''} data-done="${i < phase}">${esc(n)}</li>`)
    .join('');
  const bars = [s.step >= 3, s.step >= 5, s.unlocked]
    .map((done) => `<span class="yr-bar"><span style="width:${done ? 100 : 0}%"></span></span>`)
    .join('');
  return (
    `<div class="yr-stepper"><ol class="yr-steps" aria-label="Robotun adımları">${items}</ol>` +
    `<span class="yr-step-label">${esc(STEP_LABEL[s.step])}</span></div>` +
    `<div class="yr-bars" aria-hidden="true">${bars}</div>`
  );
}

function chipGroup(label: string, id: string, key: 'year' | 'type', options: readonly string[], current: string): string {
  const chips = options
    .map((o) => `<button type="button" class="fchip" data-yr-${key}="${esc(o)}" ${pressed(o === current)}>${esc(o)}</button>`)
    .join('');
  return (
    `<div class="yr-group"><span class="yr-label" id="${id}">${esc(label)}</span>` +
    `<div class="yr-chips" role="group" aria-labelledby="${id}">${chips}</div></div>`
  );
}

/** Step 1: YKS year, score type and placement score (100-560). */
export function yksStepHtml(s: Pick<ViewState, 'year' | 'type' | 'score'>): string {
  const sc = checkScore(s.score);
  const ok = Boolean(s.year && s.type && sc.valid);
  return (
    `<div class="poll yr-card">` +
    `<div class="yr-card-head"><h3 class="h3" tabindex="-1" data-yr-focus>Puanını gir, gerisini robot yapsın</h3><span class="micro">3 seçim</span></div>` +
    chipGroup('YKS yılı', 'yr-year-label', 'year', YEARS, s.year) +
    chipGroup('Puan türü', 'yr-type-label', 'type', SCORE_TYPES, s.type) +
    `<div class="yr-group"><label class="yr-label" for="yr-score">YKS yerleştirme puanın</label>` +
    `<input id="yr-score" class="input yr-score" type="text" inputmode="numeric" maxlength="6" autocomplete="off" placeholder="440" value="${esc(sc.digits)}" aria-invalid="${sc.bad}" aria-describedby="yr-score-err" data-yr-score>` +
    `<p class="err" id="yr-score-err" data-yr-score-err${sc.bad ? '' : ' hidden'}>YKS yerleştirme puanı 100 ile 560 arasında olmalı.</p></div>` +
    `<button type="button" class="btn btn-primary btn-lg mt-6 w-full" data-yr-action="calculate" aria-disabled="${!ok}">NC puanımı hesapla</button>` +
    `<p class="micro mt-3">Almanya’da 16 eyaletin 15’inde devlet üniversiteleri harçsızdır; NC yalnızca kontenjanı sınırlı bölümlerde uygulanır.</p>` +
    `</div>` +
    `<ul class="yr-trust" aria-label="Kısaca">` +
    `<li><strong>15/16</strong><span>Eyalette devlet üniversitesi harçsız</span></li>` +
    `<li><strong>61</strong><span>Alman bölümü eşleştirmede</span></li>` +
    `<li><strong>2 dk</strong><span>Yaklaşık tamamlama süresi</span></li></ul>`
  );
}

/** Step 2: the short "converting" screen. */
export function ncCalcHtml(type: string): string {
  return (
    `<div class="poll yr-card yr-wait" role="status"><span class="yr-spin" aria-hidden="true"></span>` +
    `<h3 class="h3" tabindex="-1" data-yr-focus>Puanın NC sistemine çevriliyor</h3>` +
    `<p class="micro">${esc(type || 'YKS')} puanın Alman not sistemine çevriliyor…</p></div>`
  );
}

/** NC ring: 1,0 fills it, 4,0 leaves a sliver (AG's ring formula). */
function ringHtml(nc: number | null): string {
  const n = nc ?? 2.7;
  const fill = Math.max(0.04, (1 - (n - 1) / 3) * 0.92);
  const c = 339.3;
  return (
    `<div class="yr-ring" aria-hidden="true"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="54" class="yr-ring-bg"></circle>` +
    `<circle cx="60" cy="60" r="54" class="yr-ring-fg" stroke-dasharray="${c}" stroke-dashoffset="${(c * (1 - fill)).toFixed(1)}"></circle></svg>` +
    `<span><strong>${esc(ncText(nc))}</strong><small>NC</small></span></div>`
  );
}

function fieldButtons(picked: readonly FieldKey[]): string {
  return FIELDS.map((f) => {
    const on = picked.includes(f.key);
    const full = picked.length >= MAX_FIELDS && !on && f.key !== 'ANY';
    return (
      `<li><button type="button" class="yr-field" data-yr-field="${f.key}" ${pressed(on)} aria-disabled="${full}">` +
      `<span class="yr-field-top"><span class="yr-field-code" aria-hidden="true">${esc(f.code)}</span><span class="poll-check" aria-hidden="true">${CHECK_ICON}</span></span>` +
      `<span class="yr-field-name">${esc(f.label)}</span><span class="yr-field-hint">${esc(f.hint)}</span></button></li>`
    );
  }).join('');
}

/** Step 3: the NC result and the field picker (2-3 fields). */
export function fieldsStepHtml(s: Pick<ViewState, 'nc' | 'picked'>): string {
  const count = s.picked.length ? `${s.picked.length} / ${MAX_FIELDS} alan seçildi` : `En fazla ${MAX_FIELDS} alan`;
  return (
    `<div class="poll yr-card yr-nc">${ringHtml(s.nc)}<div class="min-w-0">` +
    `<p class="yr-kicker">Hesaplandı</p><h3 class="h3" tabindex="-1" data-yr-focus>NC Puanın: <span data-yr-nc>${esc(ncText(s.nc))}</span></h3>` +
    `<p class="mt-2 text-[0.98rem] text-ink-700">${esc(ncNote(s.nc))}</p>` +
    `<p class="micro mt-2">Alman not sistemi: 1,0 en yüksek · 4,0 geçme sınırı</p>` +
    `<p class="micro mt-2">Sonuç, girdiğin YKS bilgileri üzerinden oluşturulmuştur. Kesin başvuru ve kabul koşulları üniversiteye göre değişebilir.</p></div></div>` +
    `<div class="poll yr-card mt-5"><div class="yr-card-head"><h3 class="h3" id="yr-fields-title">Almanya’da hangi alanda okumak istiyorsun?</h3>` +
    `<span class="yr-count" data-on="${s.picked.length > 0}">${esc(count)}</span></div>` +
    `<p class="micro mt-1">Hedeflediğin alanı seç, çoğu öğrenci 2-3 tane işaretliyor.</p>` +
    `<ul class="yr-fields" aria-labelledby="yr-fields-title">${fieldButtons(s.picked)}</ul>` +
    `<div class="mt-5 flex flex-wrap gap-3"><button type="button" class="btn btn-primary btn-lg grow" data-yr-action="submit-fields" aria-disabled="${s.picked.length === 0}">` +
    `${s.picked.length ? 'Üniversite seçeneklerimi oluştur' : 'En az bir alan seç'}</button>` +
    `<button type="button" class="btn btn-soft btn-lg" data-yr-action="back-to-score">Puanı değiştir</button></div></div>`
  );
}

/** The five scene lines of step 4 as [label, value shown once the line is done]. */
export function sceneRows(s: Pick<ViewState, 'picked'>, m: RobotMatch): Array<[string, string]> {
  return [
    ['Seçtiğin alanlar profiline işleniyor', `${s.picked.length || 12} alan`],
    ['Türkiye’de tercih edebileceğin bölümler listeleniyor', `${m.tr.length} bölüm`],
    ['Alman üniversiteleri alanına ve harç durumuna göre süzülüyor', `${m.de.length} üniversite`],
    ['Şartlı kabul ve dil hazırlık seçenekleri ekleniyor', `${m.lang.length} seçenek`],
    ['Kişisel tercih listen sıralanıyor', `${m.tr.length + m.de.length + m.lang.length} seçenek`],
  ];
}

/** Sub line of the scene per phase. */
export const SCENE_SUBS = [
  'Seçtiğin alanlar profiline işleniyor…',
  'Türkiye’deki tercih listen oluşturuluyor…',
  'Alman üniversiteleri süzülüyor…',
  'Dil hazırlık seçenekleri ekleniyor…',
  'Listen sıralanıyor…',
] as const;

export const sceneSub = (phase: number): string => SCENE_SUBS[Math.max(0, Math.min(phase, SCENE_SUBS.length - 1))];
export const sceneState = (phase: number, i: number): 'done' | 'active' | 'todo' => (phase > i ? 'done' : phase === i ? 'active' : 'todo');

/**
 * Step 4: AG's five-line scene ("Listen sana göre kuruluyor"). Rendered once; the driver then
 * patches the percentage, the line states and the sub line in place (data-yr-pct, data-yr-row,
 * data-yr-sub), so the spinner keeps turning and the focused heading stays.
 */
export function sceneHtml(s: Pick<ViewState, 'pct' | 'phase' | 'picked'>, m: RobotMatch): string {
  const rows = sceneRows(s, m)
    .map(([label, value], i) => {
      const state = sceneState(s.phase, i);
      return `<li data-yr-row="${i}" data-value="${esc(value)}" data-state="${state}"><span class="yr-dot" aria-hidden="true">${state === 'done' ? CHECK_ICON : ''}</span><span>${esc(label)}</span><strong>${state === 'done' ? esc(value) : ''}</strong></li>`;
    })
    .join('');
  return (
    `<div class="poll yr-card yr-wait"><div class="yr-pct" aria-hidden="true"><span class="yr-spin"></span><strong data-yr-pct>${s.pct}%</strong></div>` +
    `<h3 class="h3" tabindex="-1" data-yr-focus>Listen sana göre kuruluyor</h3><p class="micro" role="status" data-yr-sub>${esc(sceneSub(s.phase))}</p>` +
    `<ol class="yr-scene">${rows}</ol></div>`
  );
}

/** The wizard area for steps 1-4 (step 5 shows the results instead). */
export function wizardHtml(s: ViewState, m: RobotMatch): string {
  switch (s.step) {
    case 1: return yksStepHtml(s);
    case 2: return ncCalcHtml(s.type);
    case 3: return fieldsStepHtml(s);
    case 4: return sceneHtml(s, m);
    default: return '';
  }
}

/** Panel top: NC, picked fields (remove / add), "Listeyi yenile" when the pick differs from the list. */
export function summaryHtml(s: ViewState): string {
  const pickedNow = s.picked.length ? s.picked : s.applied;
  const chips = pickedNow
    .map((k) => `<button type="button" class="fchip yr-pchip" data-yr-toggle="${k}" aria-label="${esc(fieldLabel(k))} alanını kaldır" ${pressed(true)}>${esc(fieldLabel(k))}<span aria-hidden="true">×</span></button>`)
    .join('');
  const adds = suggestedFields(pickedNow)
    .map((k) => `<button type="button" class="fchip yr-pchip" data-yr-toggle="${k}" ${pressed(false)}>+ ${esc(fieldLabel(k))}</button>`)
    .join('');
  const showRefresh = !sameFields(pickedNow, s.applied) && pickedNow.length > 0;
  return (
    `<div class="yr-nc-line"><strong class="yr-nc-big">${esc(ncText(s.nc))}</strong><span class="yr-nc-cap">NC<br>karşılığın</span></div>` +
    `<p class="micro mt-1">${esc(ncShort(s.nc))}</p>` +
    `<button type="button" class="yr-link mt-2" data-yr-action="back-to-score">Puanı değiştir</button>` +
    `<p class="yr-kicker mt-5">Hedef alanların</p><div class="yr-chips mt-2">${chips}${adds}</div>` +
    (showRefresh
      ? `<button type="button" class="btn btn-soft btn-sm mt-3 w-full" data-yr-action="refresh" ${s.refreshing ? 'aria-disabled="true" aria-busy="true"' : ''}>${s.refreshing ? 'Hesaplanıyor…' : 'Listeyi yenile'}</button>`
      : '')
  );
}

/** Locked counts before the gate. */
export function lockedCounts(s: Pick<ViewState, 'unlocked'>, m: RobotMatch): { de: number; lang: number } {
  if (s.unlocked) return { de: 0, lang: 0 };
  return { de: Math.max(0, m.de.length - FREE_CARDS), lang: Math.max(0, m.lang.length - FREE_LANG) };
}

/** Gate title and line: a card's "Bu üniversiteyi sor" turns the gate into a question about it. */
export function gateTexts(s: Pick<ViewState, 'askedUni' | 'unlocked'>, m: RobotMatch): { title: string; sub: string } {
  if (s.askedUni) return { title: `Bilgi al: ${s.askedUni}`, sub: 'Formu doldur, danışmanın sana dönsün.' };
  return { title: `${lockedCounts(s, m).de} üniversite kilitli`, sub: 'Formu doldur, hepsi açılsın.' };
}

/** Panel box after the unlock (first time or a returning visitor). */
export function doneHtml(s: Pick<ViewState, 'returning' | 'name'>, m: RobotMatch): string {
  const first = firstName(s.name);
  const title = s.returning ? `Tekrar hoş geldin${first ? `, ${first}` : ''}` : 'Listenin tamamı açıldı';
  const sub = `${s.returning ? 'Bilgilerin kayıtlı, liste açık. ' : ''}${m.de.length} üniversite, ${m.lang.length} hazırlık seçeneği.`;
  return (
    `<p class="yr-done-title">${CHECK_ICON}<span>${esc(title)}</span></p><p class="micro mt-1">${esc(sub)}</p>` +
    `<p class="micro mt-2">${s.returning
      ? 'Bir üniversiteyi danışmanına sormak için kartlardaki “Bu üniversiteyi sor” düğmesini kullan.'
      : 'Danışmanın listeni seninle birlikte değerlendirmek için arayacak.'}</p>`
  );
}

const TINTS = ['var(--color-ink-50)', 'var(--color-teal-50)', 'var(--color-amber-50)'];

export interface CardInfo {
  no: string;
  title: string;
  state: string;
  city: string;
  mono: string;
  program: string;
  programDe: string;
  tag: string | null;
  fee: string;
  boosted: boolean;
}

function cardHtml(c: CardInfo, i: number, ask: { label: string; done: boolean }): string {
  return (
    `<li><article class="yr-uni" aria-labelledby="yr-uni-${i}">` +
    `<div class="yr-uni-media" style="background:${TINTS[i % 3]}"><span class="yr-uni-no">${esc(c.no)}</span><span class="yr-uni-mono" aria-hidden="true">${esc(c.mono)}</span><span class="yr-uni-city">${esc(c.city)}</span></div>` +
    `<div class="yr-uni-body"><h4 class="yr-uni-title" id="yr-uni-${i}">${esc(c.title)}</h4><p class="yr-uni-state">${esc(c.state)}</p>` +
    `<p class="yr-uni-prog">${esc(c.program)}${c.programDe ? `<span> · ${esc(c.programDe)}</span>` : ''}</p>` +
    `<p class="yr-tags">${c.boosted ? '<span class="yr-tag yr-tag-hit">Bu bölümle başvurabilirsin</span>' : ''}${c.tag ? `<span class="yr-tag">${esc(c.tag)}</span>` : ''}</p>` +
    `<p class="yr-uni-fee">${esc(c.fee)}</p>` +
    `<button type="button" class="btn btn-soft btn-sm w-full" data-yr-ask="${esc(c.title)}"${ask.done ? ' aria-disabled="true"' : ''}>${esc(ask.label)}</button>` +
    `</div></article></li>`
  );
}

function lockedCardHtml(no: string): string {
  return (
    `<li><article class="yr-uni yr-uni-locked" aria-label="${esc(no)}. üniversite kilitli">` +
    `<div class="yr-uni-media yr-skel" aria-hidden="true"></div><div class="yr-uni-body" aria-hidden="true"><span class="yr-skel-line"></span><span class="yr-skel-line yr-skel-short"></span><span class="yr-skel-line"></span></div>` +
    `<span class="yr-lock-pill"><span>${esc(no)}</span>Kilitli</span></article></li>`
  );
}

export interface LangRow {
  title: string;
  city: string;
  program: string;
  level: string;
  fee: string;
}

function langRowHtml(r: LangRow): string {
  return (
    `<li class="yr-lang"><div class="min-w-0"><p class="yr-lang-title">${esc(r.title)} <span>· ${esc(r.city)}</span></p><p class="yr-uni-prog">${esc(r.program)}</p></div>` +
    `<div class="yr-lang-side"><span class="yr-tag">${esc(r.level)} ile başvuru</span><span class="micro">${esc(r.fee)}</span></div></li>`
  );
}

const pad = (n: number) => (n < 10 ? `0${n}` : String(n));

/** AG programTrLabel: the matched programme, or "<field> alanında lisans programları". */
function programLabels(u: RobotUni, applied: readonly FieldKey[], data: RobotData): { tr: string; de: string } {
  const p = matchedProgram(u, applied, data);
  return p ? { tr: p.tr, de: p.de } : { tr: `${fieldLabel(u.fields[0] ?? '')} alanında lisans programları`, de: '' };
}

export function cardInfos(m: RobotMatch, applied: readonly FieldKey[], data: RobotData = robotData()): CardInfo[] {
  return m.de.map((u, i) => {
    const p = programLabels(u, applied, data);
    return {
      no: pad(i + 1),
      title: u.name,
      state: stateText(u),
      city: u.city,
      mono: monogram(u),
      program: p.tr,
      programDe: p.de,
      tag: prestigeTag(u),
      fee: feeMainText(u),
      boosted: m.boosted.has(u.id),
    };
  });
}

export function langRows(m: RobotMatch, applied: readonly FieldKey[], data: RobotData = robotData()): LangRow[] {
  return m.lang.map((u) => {
    const tag = prestigeTag(u);
    const rank = tag && tag.startsWith('Dünyada') ? ` · ${tag}` : '';
    return { title: u.name, city: u.city, program: `${programLabels(u, applied, data).tr}${rank}`, level: u.lang?.level ?? '', fee: langLines(u).fee };
  });
}

/** Busy line or chip detail under the department rail (which German programmes the chip opens); '' when none. */
export function trDetailText(s: Pick<ViewState, 'trBusy'>, m: RobotMatch, data: RobotData = robotData()): string {
  if (s.trBusy) return 'Bu bölümle başvurabileceğin üniversiteler öne alınıyor…';
  const cd = m.boostChip;
  if (!cd) return '';
  if (!m.boostHits) return `${cd.name} için listendeki üniversitelerde doğrudan eşleşen program yok; liste değişmedi.`;
  const progs = cd.opens.slice(0, 4).map((id) => data.progById.get(id)?.de ?? id);
  const more = cd.opens.length > 4 ? ` ve ${cd.opens.length - 4} bölüm daha.` : '.';
  return `${cd.name} → Almanya’da ${progs.join(', ')}${more}`;
}

/** Turkish department chips plus the busy line or the chip detail. */
function trSectionHtml(s: ViewState, m: RobotMatch, data: RobotData): string {
  const chips = m.tr
    .map((d) => `<button type="button" class="fchip yr-trchip" data-yr-tr="${esc(trKey(d))}" ${pressed(s.trApplied === trKey(d))}>${esc(d.name)}<span class="yr-tur">${esc(d.tur)}</span></button>`)
    .join('');
  const text = trDetailText(s, m, data);
  const detail = text ? `<p class="yr-note">${esc(text)}</p>` : '';
  return (
    `<section class="yr-block" aria-labelledby="yr-tr-title"><div class="yr-block-head"><h3 class="h3" id="yr-tr-title">Türkiye’de tercih edebileceğin bölümler</h3><span class="micro">${m.tr.length} bölüm</span></div>` +
    `<p class="micro mt-1">Bir bölüme dokun, Almanya’da hangi kapıları açtığını göster.</p>` +
    `<div class="yr-rail" role="group" aria-label="Türkiye’deki bölümler">${chips}</div>${detail}</section>`
  );
}

/** Label of a card's ask button. */
export function askLabel(s: Pick<ViewState, 'askedSent'>, uni: string): { label: string; done: boolean } {
  const st = s.askedSent[uni];
  if (st === 'sent') return { label: 'Talebin iletildi ✓', done: true };
  if (st === 'failed') return { label: 'Gönderilemedi, tekrar dene', done: false };
  return { label: 'Bu üniversiteyi sor', done: false };
}

/** Result area (step 5): headline, departments, universities (preview + lock), language rows, source. */
export function mainHtml(s: ViewState, m: RobotMatch, sourceLabel: string, data: RobotData = robotData()): string {
  const applied = s.applied.length ? s.applied : s.picked;
  const cards = cardInfos(m, applied, data);
  const locked = lockedCounts(s, m);
  const open = s.unlocked ? cards : cards.slice(0, FREE_CARDS);
  const blur = s.unlocked ? [] : cards.slice(FREE_CARDS, FREE_CARDS + (s.blurCards ?? BLUR_CARDS));
  const plus = s.unlocked ? 0 : Math.max(0, cards.length - FREE_CARDS - blur.length);
  const head =
    `<div class="yr-result-head"><h3 class="yr-result-title" tabindex="-1" data-yr-focus>${m.de.length} üniversite eşleşti</h3>` +
    `<p class="micro mt-1">NC karşılığın ${esc(ncText(s.nc))} · ${m.tr.length} uygun bölüm · ${m.de.length} üniversite eşleşmesi · ${m.lang.length} alternatif. ` +
    `${s.unlocked ? 'Tamamı açık.' : `İlk ${FREE_CARDS}’ü açık, sıralamaya göre.`}</p></div>`;
  const grid =
    open.map((c, i) => cardHtml(c, i, askLabel(s, c.title))).join('') +
    blur.map((c) => lockedCardHtml(c.no)).join('') +
    (plus > 0
      ? `<li><button type="button" class="yr-plus" data-yr-action="to-gate"><strong>+${plus}</strong><span>üniversite daha</span><span class="yr-plus-cta">Formu doldur, aç</span></button></li>`
      : '');
  const lockLine = locked.de > 0
    ? `<p class="yr-lockline">${pad(FREE_CARDS + 1)}–${pad(m.de.length)} arası ${locked.de} üniversite kilitli. <button type="button" class="yr-link" data-yr-action="to-gate">Formu doldur, liste anında açılsın</button></p>`
    : '';
  const rows = langRows(m, applied, data);
  const langOpen = s.unlocked ? rows : rows.slice(0, FREE_LANG);
  const uniSection =
    `<section class="yr-block" aria-labelledby="yr-de-title"><div class="yr-block-head"><h3 class="h3" id="yr-de-title">Sıralamaya göre üniversiteler</h3><span class="micro">${s.unlocked ? `${m.de.length} üniversite` : `${FREE_CARDS} açık · ${locked.de} kilitli`}</span></div>` +
    `<p class="micro mt-1">Alanına ve profiline göre sıralandı · 16 eyaletin 15’inde devlet üniversiteleri harçsız</p>` +
    `<ul class="yr-grid">${grid}</ul>${lockLine}</section>`;
  const langSection =
    `<section class="yr-block" aria-labelledby="yr-lang-title"><div class="yr-block-head"><h3 class="h3" id="yr-lang-title">Hazırlık / şartlı kabul verenler</h3><span class="micro">${m.lang.length} alternatif</span></div>` +
    `<p class="micro mt-1">Şartlı kabul · dil kursu genellikle 8-10 ay sürer</p>` +
    `<ul class="yr-langs">${langOpen.map(langRowHtml).join('')}</ul>` +
    (locked.lang > 0 ? `<p class="yr-lockline">${locked.lang} alternatif daha, form sonrası açılır.</p>` : '') +
    `</section>`;
  return head + trSectionHtml(s, m, data) + uniSection + langSection + `<p class="micro">${esc(sourceLabel)}</p>`;
}

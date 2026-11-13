// "Yapay zekâ ile yazı": the content engine (scripts/engine, Gemini) from the panel. The screen explains the seven steps
// of a page (with the pinned model of each step and the real average cost and time when there is data), shows the
// switch, this month's spend against the cap and the new-page cap, starts a run on a backlog topic, follows every run
// as a stepper and shows what each step produced (brief, outline, sources kept and dropped, facts, the draft with its
// figure tokens, the claims with both verdicts, the check failures, cost per step, logs). A person approves a draft
// ("Onayla ve yayınla") or rejects it ("Reddet", with a reason).
// The app never runs the engine and never sees the model key: every action is a builder job (server/builder/runner.mjs,
// engine-step, engine-approve, engine-reject, engine-topics). The only direct write is the operational settings in
// the engine ledger (admin, audited).
// Roles: viewer reads; editor also approves and rejects (a content decision, like "Yayına al" of a panel draft); admin
// also starts and continues runs (they spend money), releases the USD 4 reserve and changes the settings.
// JSON API: /yonetim/api/v1/yapay-zeka... (docs/PANEL-API.md).
import { audit } from '../db.mjs';
import { ENGINE_TYPES } from '../../scripts/engine/settings.mjs';
import { MAX_NEW_PAGE_CAP, OPERATIONAL_DEFAULTS, validateOperational } from '../../scripts/engine/ledger.mjs';
import { enqueueJob, engineTarget, openJobsFor } from '../builder/queue.mjs';
import { engineBlockers, FLOW, RUN_ID_RE } from '../builder/engine-state.mjs';
import { builderStatus } from './yayinlar.mjs';
import { engineOverview, engineRun, engineRuns, ENGINE_LIMIT_USD, MONTHLY_CAP_USD, openEngineJobs, RESERVE_USD, withLedger } from './yapayzeka-data.mjs';
import { apiError, csrfField, esc, formatTime, formOf, html, json, jsonOf, layout, option, redirect } from './ui.mjs';

const READ = ['admin', 'editor', 'viewer'];
const REVIEW = ['admin', 'editor'];
const ADMIN = ['admin'];
const HOME = '/yonetim/yapay-zeka/';
const RUN_PAGE = (id) => `${HOME}calisma/${id}/`;

export const STEP_INFO = {
  pick: { label: 'Konu seçimi', text: 'Rakiplerin trafik aldığı, bizde sayfası olmayan konulardan sıradakini seçer.' },
  outline: { label: 'Plan', role: 'outline', text: 'Rakip sayfanın başlıklarını ve bizdeki veriyi okuyup sayfanın bölümlerini çıkarır.' },
  research: { label: 'Kaynak toplama', role: 'research', text: 'Yalnız resmî sitelerden kaynak alır; her bilgi kaynaktaki cümlesiyle eşleşmek zorunda.' },
  write: { label: 'Yazım', role: 'writer', text: 'Yazar model metni yazar; rakamlar elle değil, kaynağa bağlı etiketlerle girer.' },
  verify: { label: 'Kontrol', role: 'verifier', text: 'Kurallar makineyle denetlenir, sonra başka bir model her iddiayı kaynağına karşı iki kez okur.' },
  review: { label: 'Senin onayın', text: 'Taslağı, kaynakları ve iddiaları burada okursun. Onaylamadığın hiçbir sayfa yayına çıkmaz.' },
  publish: { label: 'Yayın', text: 'Sitenin bütün kontrolleri (npm run verify) geçerse sayfa kaydedilir, site derlenip yayına çıkar.' },
};
export const TYPE_LABEL = { 'country-guide': 'Ülke rehberi', 'city-guide': 'Şehir rehberi', 'university-profile': 'Üniversite', program: 'Program', exam: 'Sınav', fresh: 'Güncel bilgi' };
export const VERDICT_LABEL = { SUPPORTED: 'Kaynakta var', NOT_FOUND: 'Kaynakta yok', CONTRADICTED: 'Kaynakla çelişiyor' };
const OUTCOME = { supported: ['Geçti', 'done'], unsupported: ['Geçmedi', 'failed'], flagged: ['Oylar ayrıştı, sana soruluyor', 'new'] };
const STAGE = { running: ['Sürüyor', 'running'], stopped: ['Durdu', 'failed'], waiting: ['Onayını bekliyor', 'new'], approved: ['Yayında', 'live'], rejected: ['Reddedildi', 'queued'], ready: ['Sıradaki adımı bekliyor', 'queued'] };
const STATE_TEXT = { done: 'bitti', now: 'şu an', fail: 'durdu', todo: 'sırada' };

const now = (ctx) => ctx.now?.() ?? new Date();
const authorOf = (ctx) => ({ name: ctx.user?.name ?? 'Panel', email: ctx.user?.email ?? 'panel@campusglobal.local' });
const actorLabel = (ctx) => `${ctx.user?.name ?? 'panel'} <${ctx.user?.email ?? ''}>`;
const role = (ctx) => ctx.user?.role ?? 'viewer';
const can = (ctx, roles) => roles.includes(role(ctx));
const isRunId = (id) => RUN_ID_RE.test(String(id ?? ''));

/** `2,73 USD`; amounts under a cent say so instead of rounding to zero. */
export function usd(n) {
  if (n === null || n === undefined || !Number.isFinite(Number(n))) return '-';
  const v = Number(n);
  if (v > 0 && v < 0.005) return '0,01 USD altı';
  return `${v.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD`;
}
export function dur(ms) {
  if (!Number.isFinite(Number(ms))) return '-';
  const s = Math.max(1, Math.round(Number(ms) / 1000));
  return s < 60 ? `${s} sn` : `${Math.floor(s / 60)} dk${s % 60 ? ` ${s % 60} sn` : ''}`;
}
const num = (n) => Number(n ?? 0).toLocaleString('tr-TR');

/** The model of a step from the tracked settings, or a word for the steps without one. */
function modelOf(step, settings) {
  if (step === 'review') return 'sen';
  const r = STEP_INFO[step]?.role;
  if (!r) return 'yok';
  return settings?.models?.[r] ?? 'ayar okunamadı';
}

/** The average line of a step in the explainer: real numbers only. */
function averageLine(step, averages) {
  if (step === 'pick') return 'Ücretsiz, model çağrısı yok';
  if (step === 'review') return 'Süre sende';
  const a = averages?.[step];
  if (!a) return 'Henüz veri yok';
  if (step === 'publish') return a.ms ? `Ortalama ${dur(a.ms)}, ücretsiz (${a.runs} yayından)` : 'Henüz veri yok';
  const parts = [a.usd !== null ? usd(a.usd) : null, a.ms !== null ? dur(a.ms) : null].filter(Boolean);
  return `Ortalama ${parts.join(' · ')} (${a.runs} yazıdan)`;
}

export function stepper(steps, { labels = false } = {}) {
  return `<ol class="flow${labels ? ' big' : ''}" aria-label="Adımlar">${steps
    .map((s, i) => {
      const info = STEP_INFO[s.id];
      return `<li class="${esc(s.state)}" title="${i + 1}. ${esc(info.label)}: ${STATE_TEXT[s.state]}"><span>${i + 1}</span>${labels ? `<b>${esc(info.label)}</b>` : `<i class="sr">${esc(info.label)}: ${STATE_TEXT[s.state]}</i>`}</li>`;
    })
    .join('')}</ol>`;
}

/** Short words for where a run stands. */
function whereText(run) {
  const cur = run.steps.find((s) => s.state === 'now' || s.state === 'fail');
  if (run.stage === 'approved' || run.stage === 'rejected' || run.stage === 'waiting') return STAGE[run.stage][0];
  if (!cur) {
    const next = run.next?.step ? STEP_INFO[run.next.step].label : '';
    return next ? `Sıradaki: ${next}` : STAGE[run.stage][0];
  }
  return `${STEP_INFO[cur.id].label} ${cur.state === 'fail' ? 'durdu' : 'sürüyor'}`;
}
const stagePill = (stage) => `<span class="pill ${STAGE[stage]?.[1] ?? ''}">${esc(STAGE[stage]?.[0] ?? stage)}</span>`;

function blockersHtml(list) {
  if (!list.length) return '';
  return `<ul class="errs why">${list.map((b) => `<li>${esc(b.tr)}</li>`).join('')}</ul>`;
}

/** The separate confirm that releases the last USD 4 for one request (only when the USD 16 limit is the only blocker). */
function reserveForm(ctx, action, hidden = '') {
  if (!can(ctx, ADMIN) || ctx.user?.via === 'token') return '';
  return `<details class="reserve"><summary>Yedek bütçeyi aç (son ${RESERVE_USD} USD)</summary>
<form method="post" action="${esc(action)}">${csrfField(ctx.session)}${hidden}<input type="hidden" name="reserve" value="1">
<p class="muted">Aylık tavan ${MONTHLY_CAP_USD} USD. Motor ${ENGINE_LIMIT_USD} USD'de durur; kalan ${RESERVE_USD} USD yalnız senin ayrı kararınla harcanır ve kayıtlara yazılır.</p>
<label class="inline"><input type="checkbox" name="reserve_ok" value="1" required> Yedek ${RESERVE_USD} USD'nin bu iş için harcanmasını onaylıyorum</label>
<p><button class="btn danger">Yedekle devam et</button></p></form></details>`;
}

/** A run that already spent its per-run cap stops at its first model call; say so before a job is queued. */
function runCapBlockers(o, run) {
  const cap = Number(o.ops.maxUsdPerRun ?? 0);
  if (!(cap > 0) || run.totalUsd < cap) return [];
  return [{ code: 'run_cap', tr: `Bu yazı, yazı başına sınıra ulaştı (${usd(run.totalUsd)} harcandı, sınır ${usd(cap)}). Devam için sınırı Motor ayarlarından yükselt.`, en: `the run has spent USD ${run.totalUsd.toFixed(4)}, the per-run cap is USD ${cap}` }];
}

const onlyLimit = (list) => list.length > 0 && list.every((b) => b.code === 'limit');

// ---- main screen -------------------------------------------------------------------------------------------------

function explainer(o) {
  return `<ol class="how">${FLOW.map(
    (id, i) => `<li${id === 'review' ? ' class="you"' : ''}><div class="row"><span class="n">${i + 1}</span><b>${esc(STEP_INFO[id].label)}</b></div>
<span>${esc(STEP_INFO[id].text)}</span><span class="meta">${id === 'review' ? 'Karar senin' : `Model: <b>${esc(modelOf(id, o.settings))}</b>`}<br>${esc(averageLine(id, o.averages))}</span></li>`,
  ).join('')}</ol>`;
}

function statusLine(ctx, o) {
  const b = builderStatus(ctx.db, now(ctx));
  const spent = Number(o.budget.spent ?? 0);
  const key = o.keyConfigured === null ? 'bilinmiyor' : o.keyConfigured ? 'var' : 'yok';
  return `<div class="health">
<span>Motor: <b class="${o.ops.enabled ? '' : 'warn'}">${o.ops.enabled ? 'açık' : 'kapalı'}</b></span>
<span>Bu ay: <b class="${spent >= ENGINE_LIMIT_USD ? 'warn' : ''}">${esc(usd(spent))}</b> / ${ENGINE_LIMIT_USD} USD <span class="muted">(+${RESERVE_USD} yedek)</span></span>
<span>Yeni sayfa: <b class="${o.budget.newPages >= o.ops.monthlyNewPageCap ? 'warn' : ''}">${o.budget.newPages}</b> / ${o.ops.monthlyNewPageCap}</span>
<span>Yazı başına en çok: <b>${esc(usd(o.ops.maxUsdPerRun))}</b></span>
<span>Gemini anahtarı: <b class="${o.keyConfigured ? '' : 'warn'}">${key}</b> <span class="muted">(derleyicide)</span></span>
<span>Derleyici: <b class="${b.alive ? '' : 'warn'}">${b.alive ? (b.busyWith ? `çalışıyor (iş #${b.busyWith})` : 'hazır') : 'yanıt vermiyor'}</b></span>
${o.openFlags ? `<span>Açık işaret: <b>${o.openFlags}</b></span>` : ''}</div>`;
}

function startCard(ctx, o, url) {
  const admin = can(ctx, ADMIN);
  const t = o.topics;
  const type = ENGINE_TYPES.includes(url.searchParams.get('tur') ?? '') ? url.searchParams.get('tur') : '';
  const runs = engineRuns(ctx);
  const active = new Map(runs.filter((r) => r.stage !== 'rejected').map((r) => [r.path, r]));
  const rejected = new Set(runs.filter((r) => r.stage === 'rejected').map((r) => r.path));
  const list = (t?.topics ?? []).filter((x) => !type || x.type === type);
  const free = list.filter((x) => !active.has(x.path));
  const chosen = free[0]?.id ?? '';
  const blockers = o.blockers.start;
  const disabled = blockers.length > 0 || !admin;
  const csrf = csrfField(ctx.session);
  const topicOptions = list
    .map((x) => {
      const busy = active.get(x.path);
      const label = `${x.topic} (${TYPE_LABEL[x.type] ?? x.type}, ${num(x.volume)} arama)${x.id === t?.default ? ' · motorun seçimi' : ''}${busy ? ' · zaten bir çalışması var' : rejected.has(x.path) ? ' · daha önce reddedildi' : ''}`;
      return `<option value="${esc(x.id)}"${x.id === chosen ? ' selected' : ''}${busy ? ' disabled' : ''}>${esc(label)}</option>`;
    })
    .join('');
  const filter = `<form class="filters" method="get" action="${HOME}"><label>Tür<select name="tur">${option('', 'Hepsi', type)}${ENGINE_TYPES.map((x) => option(x, TYPE_LABEL[x] ?? x, type)).join('')}</select></label><button class="btn ghost">Süz</button></form>`;
  let topicField;
  if (!t) topicField = `<p class="muted">Konu listesi henüz hazır değil: derleyici açılınca kendisi hazırlar.</p>`;
  else if (t.error) topicField = `<p class="msg err">Konu listesi okunamadı: ${esc(t.error)}</p>`;
  else if (!list.length) topicField = `<p class="muted">Bu türde açık konu yok.</p>`;
  else topicField = `<label>Konu<select name="topic">${topicOptions}</select></label>${t.at ? `<p class="muted">Liste ${esc(formatTime(t.at, ctx.config.jobs.timeZone))} tarihli; sıra, rakiplerin bu konudan aldığı trafiğe göre.</p>` : ''}`;
  const canSubmit = !disabled && t && !t.error && free.length > 0;
  return `<section class="card start"><h2>Yeni yazı başlat</h2>
${t && !t.error ? filter : ''}
<form method="post" action="${HOME}baslat/">${csrf}<input type="hidden" name="type" value="${esc(type)}">
${topicField}
${blockersHtml(blockers)}${!admin ? '<p class="muted">Yazıyı yönetici başlatır.</p>' : ''}
<p><button class="btn"${canSubmit ? '' : ' disabled'}>Yazıyı başlat</button> <span class="muted">Adımlar sırayla çalışır, her biri birkaç dakika sürebilir. Bitince onayını bekler.</span></p></form>
${admin && onlyLimit(blockers) && t && free.length ? reserveForm(ctx, `${HOME}baslat/`, `<input type="hidden" name="topic" value="${esc(chosen)}"><input type="hidden" name="type" value="${esc(type)}">`) : ''}
${admin ? `<form method="post" action="${HOME}konulari-yenile/" class="inline-form">${csrf}<button class="btn ghost small">Konu listesini yenile</button></form>` : ''}
</section>`;
}

function runsTable(ctx, runs) {
  if (!runs.length) return '<div class="card">Henüz çalışma yok. İlk yazıyı yukarıdan başlat.</div>';
  const tz = ctx.config.jobs.timeZone;
  return `<table class="runs"><thead><tr><th>Konu</th><th>Adımlar</th><th>Durum</th></tr></thead><tbody>${runs
    .map(
      (r) => `<tr><td><a href="${RUN_PAGE(r.runId)}"><b>${esc(r.topic)}</b></a><div class="muted">${esc(r.path ?? '')}</div><div class="muted">${esc(TYPE_LABEL[r.type] ?? r.type ?? '-')} · ${esc(r.status?.at ? formatTime(r.status.at, tz) : (r.date ?? '-'))}</div></td>
<td>${stepper(r.steps)}<div class="muted">${esc(whereText(r))}</div></td>
<td>${stagePill(r.stage)}<div class="muted">${esc(usd(r.costUsd))}</div></td></tr>`,
    )
    .join('')}</tbody></table>`;
}

function settingsForm(ctx, o, errors = []) {
  if (!can(ctx, ADMIN)) return '';
  const ops = o.ops;
  return `<details class="settings"${errors.length ? ' open' : ''}><summary>Motor ayarları</summary>
${errors.length ? `<div class="msg err"><ul class="errs">${errors.map((e) => `<li>${esc(e)}</li>`).join('')}</ul></div>` : ''}
<form method="post" action="${HOME}ayarlar/" class="card">${csrfField(ctx.session)}
<label class="inline"><input type="checkbox" name="enabled" value="1"${ops.enabled ? ' checked' : ''}> Motor açık</label>
<div class="row"><label>Aylık yeni sayfa sınırı (0 ile ${MAX_NEW_PAGE_CAP})<input type="number" name="monthlyNewPageCap" min="0" max="${MAX_NEW_PAGE_CAP}" step="1" value="${esc(ops.monthlyNewPageCap)}"></label>
<label>Yazı başına en çok USD (en fazla ${ENGINE_LIMIT_USD})<input type="number" name="maxUsdPerRun" min="0.1" max="${ENGINE_LIMIT_USD}" step="0.1" value="${esc(ops.maxUsdPerRun)}"></label></div>
<p class="muted">Aylık tavan ${MONTHLY_CAP_USD} USD: motor ${ENGINE_LIMIT_USD} USD'de kendini durdurur, son ${RESERVE_USD} USD yalnız senin ayrı onayınla harcanır. Modeller ayar dosyasında sabit: src/data/engine/settings.json.</p>
<p><button class="btn">Kaydet</button></p></form></details>`;
}

function openJobsLine(jobs) {
  if (!jobs.length) return '';
  return `<div class="msg">${jobs
    .map((j) => `<div>İş <a href="/yonetim/yayinlar/is/${j.id}/">#${j.id}</a>: ${esc(jobLabel(j))} ${j.status === 'running' ? 'çalışıyor' : 'sırada'}${j.target && j.target.startsWith('engine:') && isRunId(j.target.slice(7)) ? ` (<a href="${RUN_PAGE(j.target.slice(7))}">${esc(j.target.slice(7))}</a>)` : ''}</div>`)
    .join('')}<div class="muted">Bu sayfa 5 saniyede bir yenilenir.</div></div>`;
}
function jobLabel(j) {
  const p = j.payload ?? {};
  if (j.type === 'engine-step') return STEP_INFO[p.step]?.label ?? 'Motor adımı';
  return { 'engine-approve': 'Onay ve yayın', 'engine-reject': 'Ret', 'engine-topics': 'Konu listesi' }[j.type] ?? j.type;
}

const MESSAGES = {
  basladi: 'Yazı başladı. Adımlar sırayla çalışır; aşağıdaki listeden izle.',
  ayar: 'Ayarlar kaydedildi.',
  konular: 'Konu listesi yenilenmek üzere sıraya alındı.',
};

function mainPage(ctx, req, { errors = [], status = 200 } = {}) {
  if (!ctx.config.content.repoDir) return disabled(ctx);
  const url = new URL(req.url);
  const o = engineOverview(ctx);
  const open = openEngineJobs(ctx.db);
  const msg = MESSAGES[url.searchParams.get('m') ?? ''] ?? '';
  const body = `<h1>Yapay zekâ ile yazı</h1>
<p class="lead">Motor, rakiplerin trafik aldığı ama bizde olmayan bir konuyu seçer, resmî kaynaklardan bilgi toplar ve taslak yazar. Sen onaylamadan hiçbir sayfa yayına çıkmaz.</p>
${msg ? `<p class="msg ok">${esc(msg)}</p>` : ''}
${openJobsLine(open)}
<h2>Nasıl çalışır</h2>
${explainer(o)}
${statusLine(ctx, o)}
${o.ledgerError ? `<p class="msg err">Bütçe defteri okunamadı: ${esc(o.ledgerError)}</p>` : ''}
${o.settingsError ? `<p class="msg err">Motor ayar dosyası geçersiz: ${esc(o.settingsError)}</p>` : ''}
${startCard(ctx, o, url)}
<h2>Çalışmalar</h2>
${runsTable(ctx, engineRuns(ctx))}
${settingsForm(ctx, o, errors)}`;
  return html(status, layout(ctx, 'Yapay zekâ ile yazı', body, { current: HOME, head: open.length ? '<meta http-equiv="refresh" content="5">' : '' }));
}

function disabled(ctx) {
  return html(503, layout(ctx, 'Yapay zekâ ile yazı', '<h1>Yapay zekâ ile yazı</h1><div class="card">Bu ekran depoyu okuyamıyor: <code>REPO_DIR</code> tanımlı değil. Kurulum: README-KURULUM.md, bölüm 7.</div>', { current: HOME }));
}

// ---- run page ----------------------------------------------------------------------------------------------------

/** Escaped text with figure tokens as chips showing the value (when the draft's facts know it). */
function withTokens(text, facts) {
  return esc(text).replace(/\{\{fact:([a-z0-9-]+)\.([a-z0-9-]+)\}\}/g, (m, t, k) => {
    const v = facts[`${t}.${k}`];
    return `<span class="tok" title="${esc(`${t}.${k}`)}">${v ? esc(v) : esc(`${t}.${k}`)}</span>`;
  });
}
/** Engine messages are long (they quote sentences); the full text stays in the run folder and the API. */
const clip = (text, max = 700) => {
  const t = String(text ?? '');
  return t.length > max ? `${t.slice(0, max)}…` : t;
};
const link = (url, text = url) => (/^https?:\/\//.test(String(url ?? '')) ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(text)}</a>` : esc(text ?? ''));
const hostOf = (url) => {
  try {
    return new URL(url).host;
  } catch {
    return '';
  }
};

function section(id, title, inner, { open = false, state = '' } = {}) {
  return `<details class="step-sec" id="${id}"${open ? ' open' : ''}><summary>${esc(title)}${state ? ` <span class="pill ${state === 'done' ? 'done' : state === 'fail' ? 'failed' : state === 'now' ? 'running' : 'queued'}">${STATE_TEXT[state]}</span>` : ''}</summary><div class="sec-body">${inner}</div></details>`;
}

function briefSection(b) {
  if (!b) return '<p class="muted">Henüz yok.</p>';
  const qs = (b.questions ?? []).map((q) => `<li>${esc(q)}</li>`).join('');
  return `<dl class="kv"><dt>Anahtar kelime</dt><dd>${esc(b.primary ?? '-')}${b.volume ? ` <span class="muted">(${num(b.volume)} aylık arama)</span>` : ''}</dd>
<dt>Sayfa adresi</dt><dd>${esc(b.path ?? '-')}</dd><dt>Tür</dt><dd>${esc(TYPE_LABEL[b.type] ?? b.type ?? '-')}${b.ymyl ? ' <span class="pill due">dikkat gerektiren konu</span>' : ''}</dd>
<dt>Rakip sayfa</dt><dd>${b.competitor?.url ? link(b.competitor.url, hostOf(b.competitor.url) || b.competitor.url) : '-'}${b.competitorTraffic ? ` <span class="muted">(${num(b.competitorTraffic)} ziyaret)</span>` : ''}</dd>
<dt>Bağlantı verecek sayfa</dt><dd>${esc(b.hub?.path ?? '-')}</dd></dl>${qs ? `<p class="muted">Cevaplanacak sorular</p><ul>${qs}</ul>` : ''}`;
}

function outlineSection(o) {
  if (!o) return '<p class="muted">Henüz yok.</p>';
  const secs = (o.sections ?? []).map((s) => `<li><b>${esc(s.heading)}</b><div class="muted">${esc(s.needs ?? '')}</div></li>`).join('');
  const comp = (o.competitor?.headings ?? []).map((h) => `<li>${'&nbsp;'.repeat(Math.max(0, (h.level ?? 2) - 1) * 2)}${esc(h.text)}</li>`).join('');
  const skipped = (o.skippedCompetitor ?? []).map((s) => `<li>${esc(o.competitor?.headings?.[s.n - 1]?.text ?? `#${s.n}`)}: <span class="muted">${esc(s.reason)}</span></li>`).join('');
  const own = (o.own ?? []).map((x) => `<li>${esc(x.label ?? x.id)}${x.path ? ` <span class="muted">${esc(x.path)}</span>` : ''}</li>`).join('');
  return `${o.angle ? `<p><b>Açı:</b> ${esc(o.angle)}</p>` : ''}
<h3>Bölümler (${(o.sections ?? []).length})</h3><ol>${secs}</ol>
${own ? `<h3>Bizdeki veri</h3><ul>${own}</ul>` : ''}
<h3>Rakibin başlıkları</h3>${comp ? `<ul class="plain">${comp}</ul>` : '<p class="muted">Rakip sayfa okunamadı.</p>'}
${skipped ? `<h3>Alınmayan rakip başlıkları</h3><ul>${skipped}</ul>` : ''}
${(o.researchQuestions ?? []).length ? `<h3>Kaynaklarda aranacak sorular</h3><ul>${o.researchQuestions.map((q) => `<li>${esc(q)}</li>`).join('')}</ul>` : ''}`;
}

function researchSection(r) {
  if (!r) return '<p class="muted">Henüz yok.</p>';
  const kept = (r.sources ?? []).map((s) => `<tr><td data-l="No">${esc(s.index)}</td><td data-l="Kaynak">${link(s.url, s.name || s.url)}<div class="muted">${esc(s.host)}</div></td><td data-l="Nasıl bulundu">${esc(s.via === 'search' ? 'arama' : 'bizim sayfalardan')}</td></tr>`).join('');
  const dropped = [...(r.dropped?.hosts ?? []), ...(r.dropped?.sources ?? [])].map((s) => `<tr><td data-l="Adres">${link(s.url, s.host || s.url)}</td><td data-l="Neden">${esc(s.reason ?? '')}</td></tr>`).join('');
  const facts = (r.facts ?? []).map((f) => `<tr><td data-l="Bilgi">${esc(f.label ?? f.key)}</td><td data-l="Değer"><b>${esc(f.value ?? '')}</b></td><td data-l="Kaynak">[${esc(f.sourceIndex)}]</td><td data-l="Kaynakta">${f.attested ? '<span class="pill done">birebir var</span>' : f.derived ? '<span class="pill">hesaplandı</span>' : '<span class="pill failed">yok</span>'}${f.quote ? `<div class="quote">${esc(f.quote)}</div>` : ''}</td></tr>`).join('');
  const droppedFacts = (r.dropped?.facts ?? []).map((f) => `<li>${esc(f.label ?? f.key ?? '')}: <span class="muted">${esc(f.reason ?? '')}</span></li>`).join('');
  return `<h3>Alınan kaynaklar (${(r.sources ?? []).length})</h3>${kept ? `<table><thead><tr><th>No</th><th>Kaynak</th><th>Nasıl bulundu</th></tr></thead><tbody>${kept}</tbody></table>` : '<p class="muted">Yok.</p>'}
<h3>Bırakılan adresler (${(r.dropped?.hosts ?? []).length + (r.dropped?.sources ?? []).length})</h3>${dropped ? `<table><thead><tr><th>Adres</th><th>Neden</th></tr></thead><tbody>${dropped}</tbody></table>` : '<p class="muted">Yok.</p>'}
<h3>Bilgiler (${(r.facts ?? []).length})</h3>${facts ? `<table><thead><tr><th>Bilgi</th><th>Değer</th><th>Kaynak</th><th>Kaynakta</th></tr></thead><tbody>${facts}</tbody></table>` : '<p class="muted">Yok.</p>'}
${droppedFacts ? `<h3>Bırakılan bilgiler</h3><ul>${droppedFacts}</ul>` : ''}`;
}

function factMapOf(draft) {
  const out = {};
  const topic = draft?.facts?.topic;
  for (const i of draft?.facts?.items ?? []) if (topic && i.key) out[`${topic}.${i.key}`] = String(i.value ?? '');
  return out;
}

function draftSection(d) {
  if (!d?.body) return '<p class="muted">Henüz yok.</p>';
  const fm = d.frontmatter ?? {};
  const facts = factMapOf(d);
  return `<dl class="kv"><dt>Başlık (title)</dt><dd>${esc(fm.title ?? '')}</dd><dt>Açıklama</dt><dd>${esc(fm.description ?? '')}</dd><dt>H1</dt><dd>${esc(fm.h1 ?? '')}</dd><dt>Giriş</dt><dd>${esc(fm.lead ?? '')}</dd></dl>
<p class="muted">${d.models?.writerVersion ? `Yazar: ${esc(d.models.writerVersion)}. ` : ''}Sarı kutular rakam etiketleri: değer kaynaktan gelir, sitede de aynı görünür.</p>
${(d.warnings ?? []).length ? `<div class="msg"><ul class="errs">${d.warnings.map((w) => `<li>${esc(w)}</li>`).join('')}</ul></div>` : ''}
<textarea id="f-body" hidden readonly>${esc(d.body)}</textarea><div class="preview draft" id="preview" data-facts="${esc(JSON.stringify(facts))}"></div>`;
}

/** The claims of the last verify round, from either verify.json shape (v2 votes, v1 single verdicts). */
function claimsOf(v, draft = null) {
  const last = v?.rounds?.at(-1);
  if (!last) return [];
  // v1 verdicts carry no source index: it comes from the draft's claim with the same sentence (or the same position).
  const srcOf = (x) => x.sourceIndex ?? (draft?.claims ?? []).find((c) => c.sentence === x.sentence)?.sourceIndex ?? draft?.claims?.[x.id - 1]?.sourceIndex ?? null;
  if (Array.isArray(last.claims)) return last.claims.map((c) => ({ id: c.id, sentence: c.sentence, sourceIndex: c.sourceIndex, outcome: c.outcome, votes: (c.votes ?? []).map((x) => ({ verdict: x.verdict, reason: x.reason, spanFound: x.spanFound })) }));
  if (Array.isArray(last.verdicts)) return last.verdicts.map((x) => ({ id: x.id, sentence: x.sentence, sourceIndex: srcOf(x), outcome: x.verdict === 'SUPPORTED' ? 'supported' : 'unsupported', votes: [{ verdict: x.verdict, reason: x.reason, spanFound: true }] }));
  return [];
}

function verifySection(v, draft, research) {
  if (!v) return '<p class="muted">Henüz yok.</p>';
  const facts = factMapOf(draft);
  const claims = claimsOf(v, draft);
  const det = v.rounds?.at(-1)?.deterministic ?? {};
  const counts = { supported: 0, unsupported: 0, flagged: 0 };
  for (const c of claims) counts[c.outcome] = (counts[c.outcome] ?? 0) + 1;
  const src = (i) => research?.sources?.find((s) => s.index === i);
  const order = { unsupported: 0, flagged: 1, supported: 2 };
  const cards = [...claims]
    .sort((a, b) => (order[a.outcome] ?? 3) - (order[b.outcome] ?? 3))
    .map((c) => {
      const [label, cls] = OUTCOME[c.outcome] ?? [c.outcome, ''];
      const s = src(c.sourceIndex);
      return `<li class="claim ${esc(c.outcome)}"><div class="row"><span class="pill ${cls}">${esc(label)}</span>${c.sourceIndex !== null && c.sourceIndex !== undefined ? `<span class="muted">Kaynak [${esc(c.sourceIndex)}] ${s ? link(s.url, s.host) : ''}</span>` : ''}</div>
<p>${withTokens(c.sentence ?? '', facts)}</p>${c.votes
        .map((x, i) => `<div class="vote"><b>${c.votes.length > 1 ? `${i + 1}. okuma` : 'Okuma'}:</b> ${esc(VERDICT_LABEL[x.verdict] ?? x.verdict)}${x.verdict === 'SUPPORTED' && x.spanFound === false ? ' <span class="warn">(gösterdiği cümle kaynakta bulunamadı)</span>' : ''}${x.reason ? ` <span class="muted">${esc(x.reason)}</span>` : ''}</div>`)
        .join('')}</li>`;
    })
    .join('');
  return `<div class="health"><span>İddia: <b>${claims.length}</b></span><span>Geçen: <b>${counts.supported}</b></span><span>Geçmeyen: <b class="${counts.unsupported ? 'warn' : ''}">${counts.unsupported}</b></span><span>Sana soruluyor: <b>${counts.flagged}</b></span>${v.rewriteRounds ? `<span>Düzeltme turu: <b>${v.rewriteRounds}</b></span>` : ''}${v.models?.verifierVersions?.length ? `<span>Kontrol modeli: <b>${esc(v.models.verifierVersions.join(', '))}</b></span>` : ''}</div>
${v.ok ? '<p class="msg ok">Kontrol geçti.</p>' : `<div class="msg err"><b>Kontrol geçmedi.</b>${v.stopped ? `<div class="engine-msg">${withTokens(clip(v.stopped), facts)}</div>` : ''}</div>`}
${(det.errors ?? []).length ? `<h3>Kural hataları</h3><ul class="errs">${det.errors.map((e) => `<li>${esc(typeof e === 'string' ? e : `${e.code}: ${e.message}`)}</li>`).join('')}</ul>` : ''}
${(det.warnings ?? []).length ? `<h3>Uyarılar</h3><ul>${det.warnings.map((w) => `<li>${esc(typeof w === 'string' ? w : w.message)}</li>`).join('')}</ul>` : ''}
<h3>İddialar</h3><p class="muted">Her olgu cümlesi bir iddia. Başka bir model onu kaynağına karşı iki kez, ayrı ayrı okur; ikisi de "kaynakta var" derse geçer.</p><ul class="claims">${cards || '<li class="muted">İddia yok.</li>'}</ul>`;
}

function publishSection(files, state, ctx) {
  const p = files.publish;
  const st = state.status ?? {};
  const rows = [];
  if (st.state === 'approved') rows.push(`<p class="msg ok">Onaylandı${st.by ? `: ${esc(st.by)}` : ''}. ${st.release ? `Yayın ${esc(st.release)}.` : ''} ${files.brief?.path ? link(`${ctx.config.publicUrl}${files.brief.path}`, 'Sayfayı aç') : ''}</p>`);
  if (st.state === 'rejected') rows.push(`<p class="msg">Reddedildi${st.by ? ` (${esc(st.by)})` : ''}: ${esc(st.message ?? '')}</p>`);
  if (p?.ok) rows.push(`<dl class="kv"><dt>Commit</dt><dd><code>${esc(String(p.commit ?? '').slice(0, 10))}</code></dd><dt>Kayıt no</dt><dd>${esc(p.registerId ?? '-')}</dd><dt>Dosyalar</dt><dd>${(p.files ?? []).map((f) => `<code>${esc(f)}</code>`).join('<br>')}</dd></dl>`);
  else if (p && !p.ok) rows.push(`<div class="msg err"><b>Yayın adımı durdu.</b><pre>${esc(String(p.stopped ?? '').slice(0, 1500))}</pre></div>`);
  if (!rows.length) rows.push('<p class="muted">Onayını bekliyor. Onaylayınca sitenin kontrolleri çalışır, geçerse sayfa yayına çıkar.</p>');
  return rows.join('');
}

function costSection(run) {
  const rows = run.costs.map((c) => `<tr><td data-l="Adım">${esc(STEP_INFO[c.step].label)}</td><td data-l="Maliyet">${c.step === 'publish' ? 'ücretsiz' : esc(usd(c.usd))}</td><td data-l="Süre">${esc(c.ms === null ? '-' : dur(c.ms))}</td><td data-l="Model">${esc(c.models.join(', ') || '-')}</td></tr>`).join('');
  return `<table><thead><tr><th>Adım</th><th>Maliyet</th><th>Süre</th><th>Model</th></tr></thead><tbody>${rows}<tr><td data-l="Adım"><b>Toplam</b></td><td data-l="Maliyet"><b>${esc(usd(run.totalUsd))}</b></td><td></td><td></td></tr></tbody></table>`;
}

function logSection(run, ctx) {
  const tz = ctx.config.jobs.timeZone;
  const jobs = run.jobs.map((j) => `<li><a href="/yonetim/yayinlar/is/${j.id}/">#${j.id}</a> ${esc(jobLabel({ ...j, payload: { step: j.result?.step } }))} <span class="pill ${esc(j.status)}">${esc(j.status)}</span> <span class="muted">${esc(formatTime(j.createdAt, tz))}${j.error ? `: ${esc(j.error.split('\n')[0].slice(0, 200))}` : ''}</span></li>`).join('');
  const calls = run.log
    .map((e) => (e.event === 'rejected' ? `${e.ts?.slice(11, 19) ?? ''} ${e.step}: model cevabı reddedildi (${(e.errors ?? []).length} hata) ${(e.errors ?? [])[0]?.slice(0, 160) ?? ''}` : `${e.ts?.slice(11, 19) ?? ''} ${e.step}: ${e.modelVersion ?? e.alias ?? ''}, ${e.tokens?.total ?? '?'} token, ${usd(e.costUsd)}, ${dur(e.durationMs)}${e.finishReason && e.finishReason !== 'STOP' ? `, ${e.finishReason}` : ''}`))
    .join('\n');
  const last = run.jobs[0];
  return `${jobs ? `<h3>Panel işleri</h3><ul>${jobs}</ul>` : ''}
${last?.log ? `<h3>Son işin kaydı (#${last.id})</h3><pre class="log">${esc(last.log)}</pre>` : ''}
<h3>Model çağrıları (${run.log.length})</h3><pre class="log">${esc(calls || '(yok)')}</pre>`;
}

function actionCard(ctx, run, o) {
  const st = run.state;
  const csrf = csrfField(ctx.session);
  const open = openJobsFor(ctx.db, engineTarget(run.runId));
  if (open.length) return `<div class="msg">İş <a href="/yonetim/yayinlar/is/${open[0].id}/">#${open[0].id}</a> ${open[0].status === 'running' ? 'çalışıyor' : 'sırada'}. Bu sayfa 5 saniyede bir yenilenir.</div>`;
  const parts = [];
  const next = st.next;
  if (next && (next.kind === 'continue' || next.kind === 'retry')) {
    const label = `${next.kind === 'retry' ? 'Tekrar dene' : 'Devam et'}: ${STEP_INFO[next.step].label}`;
    const blockers = [...o.blockers.step, ...runCapBlockers(o, run)];
    if (can(ctx, ADMIN)) {
      parts.push(`<form method="post" action="${RUN_PAGE(run.runId)}devam/">${csrf}<button class="btn"${blockers.length ? ' disabled' : ''}>${esc(label)}</button> <span class="muted">Bu adımdan kontrol sonuna kadar sırayla çalışır.</span>${blockersHtml(blockers)}</form>`);
      if (onlyLimit(blockers)) parts.push(reserveForm(ctx, `${RUN_PAGE(run.runId)}devam/`));
    } else parts.push(`<p class="muted">Sıradaki adım: ${esc(STEP_INFO[next.step].label)}. Yönetici başlatır.</p>`);
  }
  if (next?.kind === 'approve') {
    const blockers = approveBlockers(o, st);
    if (can(ctx, REVIEW)) {
      parts.push(`<form method="post" action="${RUN_PAGE(run.runId)}onayla/">${csrf}<button class="btn"${blockers.length ? ' disabled' : ''}>Onayla ve yayınla</button> <span class="muted">Sitenin bütün kontrolleri çalışır; geçerse sayfa yayına çıkar (birkaç dakika).</span>${blockersHtml(blockers)}</form>`);
    } else parts.push('<p class="muted">Onayı editör ya da yönetici verir.</p>');
  }
  if (st.stage !== 'rejected' && can(ctx, REVIEW)) {
    const live = st.stage === 'approved' || st.published;
    parts.push(`<details class="reject"><summary>${live ? 'Yayından kaldır ve reddet' : 'Reddet'}</summary><form method="post" action="${RUN_PAGE(run.runId)}reddet/">${csrf}
<label>Neden? (kayıtlara yazılır)<textarea name="reason" rows="2" maxlength="500" required></textarea></label>
${live ? '<p class="muted">Sayfa, kayıt satırı, anahtar kelime satırı ve bağlantısıyla birlikte silinir; site yeniden derlenir.</p>' : '<p class="muted">Depoda değişiklik olmaz; çalışma reddedildi olarak kalır.</p>'}
<p><button class="btn danger ghost">${live ? 'Kaldır ve reddet' : 'Reddet'}</button></p></form></details>`);
  }
  return parts.length ? `<section class="card actions-card">${parts.join('')}</section>` : '';
}

/** Approval needs the engine switch only when engine publish still has to run (it makes no model call). */
function approveBlockers(o, st) {
  if (st.published) return [];
  return engineBlockers({ ops: o.ops, budget: o.budget, keyConfigured: true, modelCheck: o.modelCheck, ledgerError: o.ledgerError, settingsError: o.settingsError, forStart: true }).filter((b) => !['limit', 'cap', 'no_key'].includes(b.code));
}

const RUN_MESSAGES = { devam: 'Adım sıraya alındı.', onay: 'Onay sıraya alındı: kontroller ve derleme birkaç dakika sürer.', ret: 'Ret sıraya alındı.' };

function runPage(ctx, req, runId) {
  if (!ctx.config.content.repoDir) return disabled(ctx);
  const run = isRunId(runId) ? engineRun(ctx, runId) : null;
  if (!run) return html(404, layout(ctx, 'Bulunamadı', '<div class="card">Çalışma bulunamadı.</div>', { current: HOME }));
  const o = engineOverview(ctx);
  const f = run.files;
  const b = f.brief ?? {};
  const st = run.state;
  const url = new URL(req.url);
  const msg = RUN_MESSAGES[url.searchParams.get('m') ?? ''] ?? '';
  const open = openJobsFor(ctx.db, engineTarget(runId));
  const stepState = Object.fromEntries(st.steps.map((s) => [s.id, s.state]));
  const current = st.steps.find((s) => s.state === 'now' || s.state === 'fail')?.id ?? (st.stage === 'waiting' ? 'verify' : null);
  const stopMsg = st.status && ['stopped', 'stuck'].includes(st.status.state) && st.status.message ? `<div class="msg err"><b>${esc(STEP_INFO[st.status.step]?.label ?? st.status.step)} adımında durdu.</b> Motorun kaydı:<div class="engine-msg">${withTokens(clip(st.status.message), factMapOf(f.draft))}</div></div>` : '';
  const body = `<p class="muted"><a href="${HOME}">Yapay zekâ ile yazı</a> / ${esc(runId)}</p>
<h1>${esc(b.display ?? b.primary ?? runId)}</h1>
<div class="health"><span>Adres: <b>${esc(b.path ?? '-')}</b></span><span>Tür: <b>${esc(TYPE_LABEL[b.type] ?? b.type ?? '-')}</b></span><span>Tarih: <b>${esc(b.date ?? '-')}</b></span><span>Maliyet: <b>${esc(usd(run.totalUsd))}</b></span><span>Durum: ${stagePill(st.stage)}</span></div>
${stepper(st.steps, { labels: true })}
${msg ? `<p class="msg ok">${esc(msg)}</p>` : ''}
${stopMsg}
${actionCard(ctx, run, o)}
${section('konu', '1. Konu seçimi', briefSection(f.brief), { state: stepState.pick })}
${section('plan', '2. Plan', outlineSection(f.outline), { state: stepState.outline, open: current === 'outline' })}
${section('kaynak', '3. Kaynak toplama', researchSection(f.research), { state: stepState.research, open: current === 'research' })}
${section('yazim', '4. Yazım', draftSection(f.draft), { state: stepState.write, open: current === 'write' || st.stage === 'waiting' })}
${section('kontrol', '5. Kontrol', verifySection(f.verify, f.draft, f.research), { state: stepState.verify, open: current === 'verify' })}
${section('onay', '6-7. Onay ve yayın', publishSection(f, st, ctx), { state: stepState.publish === 'done' ? 'done' : stepState.review, open: ['approved', 'rejected'].includes(st.stage) })}
${section('maliyet', 'Maliyet ve süre', costSection(run))}
${section('kayit', 'Kayıtlar', logSection(run, ctx))}`;
  return html(200, layout(ctx, b.display ?? runId, body, { current: HOME, scripts: f.draft?.body ? ['/yonetim/static/editor.js'] : [], head: open.length ? '<meta http-equiv="refresh" content="5">' : '' }));
}

// ---- actions (shared by the HTML forms and the API) --------------------------------------------------------------

/** `{ ok: true, id } | { ok: false, status, error, message }`. */
function reserveCheck(ctx, input) {
  if (!input.reserve) return null;
  if (ctx.user?.via === 'token') return { ok: false, status: 403, error: 'session_only', message: 'only a person logged in with a session may release the reserve' };
  if (!input.reserveOk) return { ok: false, status: 422, error: 'reserve_not_confirmed', message: 'releasing the reserve needs the separate confirmation (reserveConfirmed: true)' };
  return null;
}

export function startRun(ctx, { topic = '', type = '', reserve = false, reserveOk = false } = {}) {
  const o = engineOverview(ctx);
  const bad = reserveCheck(ctx, { reserve, reserveOk });
  if (bad) return bad;
  if (topic && !/^[a-z0-9][a-z0-9-]{0,150}$/.test(topic)) return { ok: false, status: 422, error: 'bad_topic', message: 'topic must be a backlog topic id (slug)' };
  if (type && !ENGINE_TYPES.includes(type)) return { ok: false, status: 422, error: 'bad_type', message: `type must be one of ${ENGINE_TYPES.join(', ')}` };
  if (topic && o.topics?.topics && !o.topics.topics.some((t) => t.id === topic)) return { ok: false, status: 422, error: 'unknown_topic', message: 'the topic is not in the open topic list' };
  const blockers = reserve ? o.blockers.reserveStart : o.blockers.start;
  if (blockers.length) return { ok: false, status: 409, error: 'blocked', message: blockers.map((b) => b.en).join('; '), blockers };
  const active = engineRuns(ctx).filter((r) => r.stage !== 'rejected');
  const chosen = o.topics?.topics?.find((t) => t.id === topic);
  if (chosen && active.some((r) => r.path === chosen.path)) return { ok: false, status: 409, error: 'run_exists', message: `a run for ${chosen.path} already exists` };
  if (reserve) audit(ctx.db, 'engine_reserve', JSON.stringify({ for: 'start', topic: topic || null }), now(ctx));
  const id = enqueueJob(ctx.db, { type: 'engine-step', target: 'engine:yeni', payload: { step: 'pick', topic: topic || null, type: type || null, chain: true, releaseReserve: Boolean(reserve) }, author: authorOf(ctx), now: now(ctx) });
  return { ok: true, id };
}

function busy(ctx, runId) {
  const open = openJobsFor(ctx.db, engineTarget(runId));
  return open.length ? { ok: false, status: 409, error: 'busy', message: `job #${open[0].id} of this run is ${open[0].status}` } : null;
}

export function continueRun(ctx, runId, { reserve = false, reserveOk = false } = {}) {
  const run = isRunId(runId) ? engineRun(ctx, runId) : null;
  if (!run) return { ok: false, status: 404, error: 'not_found' };
  const b = busy(ctx, runId);
  if (b) return b;
  const next = run.state.next;
  if (!next || !['continue', 'retry'].includes(next.kind)) return { ok: false, status: 409, error: 'no_step', message: 'this run has no engine step to run now' };
  const bad = reserveCheck(ctx, { reserve, reserveOk });
  if (bad) return bad;
  const o = engineOverview(ctx);
  const blockers = [...(reserve ? o.blockers.reserveStep : o.blockers.step), ...runCapBlockers(o, run)];
  if (blockers.length) return { ok: false, status: 409, error: 'blocked', message: blockers.map((x) => x.en).join('; '), blockers };
  if (reserve) audit(ctx.db, 'engine_reserve', JSON.stringify({ for: 'step', runId, step: next.step }), now(ctx));
  const id = enqueueJob(ctx.db, { type: 'engine-step', target: engineTarget(runId), payload: { step: next.step, runId, chain: true, releaseReserve: Boolean(reserve) }, author: authorOf(ctx), now: now(ctx) });
  return { ok: true, id, step: next.step };
}

export function approveRun(ctx, runId) {
  const run = isRunId(runId) ? engineRun(ctx, runId) : null;
  if (!run) return { ok: false, status: 404, error: 'not_found' };
  const b = busy(ctx, runId);
  if (b) return b;
  if (run.state.next?.kind !== 'approve') return { ok: false, status: 409, error: 'not_ready', message: 'only a draft that passed the verify step can be approved' };
  const blockers = approveBlockers(engineOverview(ctx), run.state);
  if (blockers.length) return { ok: false, status: 409, error: 'blocked', message: blockers.map((x) => x.en).join('; '), blockers };
  const id = enqueueJob(ctx.db, { type: 'engine-approve', target: engineTarget(runId), payload: { runId }, author: authorOf(ctx), now: now(ctx) });
  return { ok: true, id };
}

export function rejectRun(ctx, runId, reason) {
  const run = isRunId(runId) ? engineRun(ctx, runId) : null;
  if (!run) return { ok: false, status: 404, error: 'not_found' };
  const b = busy(ctx, runId);
  if (b) return b;
  const why = String(reason ?? '').replace(/\s+/g, ' ').trim();
  if (!why || why.length > 500) return { ok: false, status: 422, error: 'bad_reason', message: 'a reason of 1 to 500 characters is required' };
  if (run.state.stage === 'rejected') return { ok: false, status: 409, error: 'already_rejected' };
  const id = enqueueJob(ctx.db, { type: 'engine-reject', target: engineTarget(runId), payload: { runId, reason: why }, author: authorOf(ctx), now: now(ctx) });
  return { ok: true, id };
}

/** Changes the operational settings in the ledger (only the keys given). Returns `{ ok, settings }` or the problems. */
export function changeSettings(ctx, input) {
  const want = {};
  const problems = [];
  for (const key of Object.keys(OPERATIONAL_DEFAULTS)) {
    if (!(key in input) || input[key] === undefined) continue;
    const p = validateOperational(key, input[key]);
    if (p.length) problems.push(...p);
    else want[key] = input[key];
  }
  if (problems.length) return { ok: false, status: 422, error: 'invalid', message: problems.join('; '), problems };
  const r = withLedger(
    ctx,
    (ledger) => {
      const before = ledger.getSettings();
      const changed = [];
      for (const [key, value] of Object.entries(want)) {
        if (before[key] === value) continue;
        ledger.setSetting(key, value, actorLabel(ctx));
        changed.push({ key, from: before[key], to: value });
      }
      return { settings: ledger.getSettings(), changed };
    },
    { create: true },
  );
  if (r.error) return { ok: false, status: 503, error: 'ledger', message: r.error };
  for (const c of r.value.changed) audit(ctx.db, 'engine_setting', JSON.stringify(c), now(ctx));
  return { ok: true, settings: r.value.settings, changed: r.value.changed };
}

const failText = (r) => (r.blockers?.length ? r.blockers.map((b) => b.tr).join(' ') : { busy: 'Bu çalışmanın bir işi zaten sırada.', bad_reason: 'Ret için bir neden yaz (en fazla 500 karakter).', reserve_not_confirmed: 'Yedeği açmak için onay kutusunu işaretle.', run_exists: 'Bu konunun zaten bir çalışması var.', unknown_topic: 'Bu konu açık konu listesinde yok; listeyi yenile.', not_ready: 'Bu taslak henüz onaylanamaz.', no_step: 'Bu çalışmada çalıştırılacak adım yok.', session_only: 'Yedeği yalnız oturum açmış bir kişi açabilir.' }[r.error] ?? r.message ?? 'İşlem yapılamadı.');
const errorPage = (ctx, r, back) => html(r.status ?? 400, layout(ctx, 'Yapılamadı', `<div class="msg err">${esc(failText(r))}</div><p><a class="btn ghost" href="${esc(back)}">Geri dön</a></p>`, { current: HOME }));
const runIdOf = (m) => m[1];
const bool = (v) => v === true || v === 'true' || v === '1' || v === 1;

function settingsFromForm(form) {
  const n = (k) => {
    const v = String(form.get(k) ?? '').trim().replace(',', '.');
    return v === '' ? undefined : Number(v);
  };
  return { enabled: form.get('enabled') === '1', monthlyNewPageCap: n('monthlyNewPageCap'), maxUsdPerRun: n('maxUsdPerRun') };
}

function apiOverview(ctx) {
  const o = engineOverview(ctx);
  return {
    ok: true,
    enabled: o.ops.enabled,
    settings: o.ops,
    budget: { month: o.budget.month, spentUsd: o.budget.spent, engineLimitUsd: ENGINE_LIMIT_USD, capUsd: MONTHLY_CAP_USD, reserveUsd: RESERVE_USD, newPages: o.budget.newPages, newPageCap: o.ops.monthlyNewPageCap, rows: o.budget.rows },
    models: o.settings?.models ?? null,
    keyConfigured: o.keyConfigured,
    builder: builderStatus(ctx.db, now(ctx)),
    modelCheck: o.modelCheck,
    openFlags: o.openFlags,
    ledgerError: o.ledgerError,
    settingsError: o.settingsError,
    canStart: o.blockers.start.length === 0,
    blockers: o.blockers.start.map(({ code, tr, en }) => ({ code, message: en, text: tr })),
    steps: FLOW.map((id) => ({ id, label: STEP_INFO[id].label, text: STEP_INFO[id].text, model: modelOf(id, o.settings), average: o.averages[id] ?? null })),
    openJobs: openEngineJobs(ctx.db).map(({ payload, ...j }) => ({ ...j, step: payload?.step ?? null })),
    runs: engineRuns(ctx).map((r) => ({ runId: r.runId, topic: r.topic, type: r.type, path: r.path, date: r.date, stage: r.stage, steps: r.steps, next: r.next, costUsd: r.costUsd, status: r.status })),
  };
}

function apiRun(ctx, runId) {
  const run = isRunId(runId) ? engineRun(ctx, runId) : null;
  if (!run) return null;
  const f = run.files;
  return {
    ok: true,
    runId,
    stage: run.state.stage,
    steps: run.state.steps,
    next: run.state.next,
    status: run.state.status,
    published: run.state.published,
    costUsd: run.totalUsd,
    costs: run.costs,
    brief: f.brief,
    outline: f.outline && { angle: f.outline.angle, sections: f.outline.sections, competitor: f.outline.competitor, skippedCompetitor: f.outline.skippedCompetitor, extras: f.outline.extras, researchQuestions: f.outline.researchQuestions, own: f.outline.own },
    research: f.research && { sources: f.research.sources, dropped: f.research.dropped, facts: f.research.facts },
    draft: f.draft && { frontmatter: f.draft.frontmatter, body: f.draft.body, facts: f.draft.facts, warnings: f.draft.warnings, models: f.draft.models },
    verify: f.verify && { ok: f.verify.ok, stopped: f.verify.stopped ?? null, claims: claimsOf(f.verify, f.draft), deterministic: f.verify.rounds?.at(-1)?.deterministic ?? null, rewriteRounds: f.verify.rewriteRounds ?? 0 },
    publish: f.publish,
    log: run.log,
    jobs: run.jobs.map(({ log: _log, ...j }) => j),
  };
}

const accepted = (r, extra = {}) => json(202, { ok: true, job: { id: r.id, url: `/yonetim/api/v1/isler/${r.id}` }, ...extra });
const apiFail = (r) => apiError(r.status ?? 400, r.error, r.message ?? '', { ...(r.blockers ? { blockers: r.blockers.map(({ code, en }) => ({ code, message: en })) } : {}), ...(r.problems ? { problems: r.problems } : {}) });

export default {
  id: 'yapayzeka',
  nav: [{ href: HOME, label: 'Yapay zekâ ile yazı', roles: READ }],
  routes: [
    { method: 'GET', path: /^\/yonetim\/yapay-zeka\/?$/, roles: READ, handler: (ctx, req) => mainPage(ctx, req) },
    { method: 'GET', path: /^\/yonetim\/yapay-zeka\/calisma\/([a-z0-9][a-z0-9-]*)\/?$/, roles: READ, handler: (ctx, req, _s, m) => runPage(ctx, req, runIdOf(m)) },
    {
      method: 'POST',
      path: '/yonetim/yapay-zeka/baslat/',
      roles: ADMIN,
      handler(ctx, req) {
        const f = formOf(req);
        const r = startRun(ctx, { topic: String(f.get('topic') ?? ''), type: String(f.get('type') ?? ''), reserve: f.get('reserve') === '1', reserveOk: f.get('reserve_ok') === '1' });
        return r.ok ? redirect(`${HOME}?m=basladi`) : errorPage(ctx, r, HOME);
      },
    },
    {
      method: 'POST',
      path: /^\/yonetim\/yapay-zeka\/calisma\/([a-z0-9][a-z0-9-]*)\/devam\/$/,
      roles: ADMIN,
      handler(ctx, req, _s, m) {
        const f = formOf(req);
        const r = continueRun(ctx, runIdOf(m), { reserve: f.get('reserve') === '1', reserveOk: f.get('reserve_ok') === '1' });
        return r.ok ? redirect(`${RUN_PAGE(runIdOf(m))}?m=devam`) : errorPage(ctx, r, RUN_PAGE(runIdOf(m)));
      },
    },
    {
      method: 'POST',
      path: /^\/yonetim\/yapay-zeka\/calisma\/([a-z0-9][a-z0-9-]*)\/onayla\/$/,
      roles: REVIEW,
      handler(ctx, _req, _s, m) {
        const r = approveRun(ctx, runIdOf(m));
        return r.ok ? redirect(`${RUN_PAGE(runIdOf(m))}?m=onay`) : errorPage(ctx, r, RUN_PAGE(runIdOf(m)));
      },
    },
    {
      method: 'POST',
      path: /^\/yonetim\/yapay-zeka\/calisma\/([a-z0-9][a-z0-9-]*)\/reddet\/$/,
      roles: REVIEW,
      handler(ctx, req, _s, m) {
        const r = rejectRun(ctx, runIdOf(m), formOf(req).get('reason'));
        return r.ok ? redirect(`${RUN_PAGE(runIdOf(m))}?m=ret`) : errorPage(ctx, r, RUN_PAGE(runIdOf(m)));
      },
    },
    {
      method: 'POST',
      path: '/yonetim/yapay-zeka/ayarlar/',
      roles: ADMIN,
      handler(ctx, req) {
        const r = changeSettings(ctx, settingsFromForm(formOf(req)));
        return r.ok ? redirect(`${HOME}?m=ayar`) : mainPage(ctx, req, { errors: r.problems ?? [r.message], status: r.status });
      },
    },
    {
      method: 'POST',
      path: '/yonetim/yapay-zeka/konulari-yenile/',
      roles: ADMIN,
      handler(ctx) {
        enqueueJob(ctx.db, { type: 'engine-topics', target: 'engine:konular', author: authorOf(ctx), now: now(ctx) });
        return redirect(`${HOME}?m=konular`);
      },
    },
    // ---- API ----
    { method: 'GET', path: '/yonetim/api/v1/yapay-zeka', roles: READ, handler: (ctx) => (ctx.config.content.repoDir ? json(200, apiOverview(ctx)) : apiError(503, 'no_repo', 'REPO_DIR is not set')) },
    {
      method: 'GET',
      path: '/yonetim/api/v1/yapay-zeka/konular',
      roles: READ,
      handler(ctx, req) {
        const type = new URL(req.url).searchParams.get('type') ?? '';
        const t = engineOverview(ctx).topics;
        return json(200, { ok: true, at: t?.at ?? null, default: t?.default ?? null, error: t?.error ?? null, topics: (t?.topics ?? []).filter((x) => !type || x.type === type) });
      },
    },
    {
      method: 'GET',
      path: /^\/yonetim\/api\/v1\/yapay-zeka\/calismalar\/([a-z0-9][a-z0-9-]*)$/,
      roles: READ,
      handler(ctx, _req, _s, m) {
        const r = apiRun(ctx, runIdOf(m));
        return r ? json(200, r) : apiError(404, 'not_found');
      },
    },
    {
      method: 'POST',
      path: '/yonetim/api/v1/yapay-zeka/baslat',
      roles: ADMIN,
      handler(ctx, req) {
        const b = jsonOf(req) ?? {};
        const r = startRun(ctx, { topic: String(b.topic ?? ''), type: String(b.type ?? ''), reserve: bool(b.releaseReserve), reserveOk: bool(b.reserveConfirmed) });
        return r.ok ? accepted(r) : apiFail(r);
      },
    },
    {
      method: 'POST',
      path: /^\/yonetim\/api\/v1\/yapay-zeka\/calismalar\/([a-z0-9][a-z0-9-]*)\/devam$/,
      roles: ADMIN,
      handler(ctx, req, _s, m) {
        const b = jsonOf(req) ?? {};
        const r = continueRun(ctx, runIdOf(m), { reserve: bool(b.releaseReserve), reserveOk: bool(b.reserveConfirmed) });
        return r.ok ? accepted(r, { step: r.step }) : apiFail(r);
      },
    },
    {
      method: 'POST',
      path: /^\/yonetim\/api\/v1\/yapay-zeka\/calismalar\/([a-z0-9][a-z0-9-]*)\/onayla$/,
      roles: REVIEW,
      handler(ctx, _req, _s, m) {
        const r = approveRun(ctx, runIdOf(m));
        return r.ok ? accepted(r) : apiFail(r);
      },
    },
    {
      method: 'POST',
      path: /^\/yonetim\/api\/v1\/yapay-zeka\/calismalar\/([a-z0-9][a-z0-9-]*)\/reddet$/,
      roles: REVIEW,
      handler(ctx, req, _s, m) {
        const r = rejectRun(ctx, runIdOf(m), (jsonOf(req) ?? {}).reason);
        return r.ok ? accepted(r) : apiFail(r);
      },
    },
    {
      method: 'POST',
      path: '/yonetim/api/v1/yapay-zeka/ayarlar',
      roles: ADMIN,
      handler(ctx, req) {
        const b = jsonOf(req) ?? {};
        const r = changeSettings(ctx, { enabled: b.enabled, monthlyNewPageCap: b.monthlyNewPageCap, maxUsdPerRun: b.maxUsdPerRun });
        return r.ok ? json(200, { ok: true, settings: r.settings, changed: r.changed }) : apiFail(r);
      },
    },
    {
      method: 'POST',
      path: '/yonetim/api/v1/yapay-zeka/konular/yenile',
      roles: ADMIN,
      handler(ctx) {
        const id = enqueueJob(ctx.db, { type: 'engine-topics', target: 'engine:konular', author: authorOf(ctx), now: now(ctx) });
        return accepted({ id });
      },
    },
  ],
};

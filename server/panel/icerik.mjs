// "İçerik": list, search and edit the site's pages (frontmatter fields people change, the Markdown body with a live
// preview, the page's FAQs), create a new page from a template, see a page's git history and go back to a version.
// Nothing is written here: a save is checked cheaply (lengths, em-dash, fact tokens, internal links) and queued as a
// builder job (server/builder/queue.mjs) with the git blob hash of the file as it was opened; the builder's full
// production gate is the final word. JSON API under /yonetim/api/v1/icerik (docs/PANEL-API.md).
import { applyFaqEdit, applyPageEdit, DRAFT_GAP, EDITABLE_FIELDS, FAQ_DIR, faqSlug, faqWithoutScope, newFaqText, validatePage } from '../builder/content.mjs';
import { enqueueJob, getJob, jobView, openJobsFor } from '../builder/queue.mjs';
import { contentStore, FAMILIES } from './content-store.mjs';
import { apiError, csrfField, esc, formatTime, formOf, html, json, jsonOf, layout, option, redirect } from './ui.mjs';

const READ = ['admin', 'editor', 'viewer'];
const WRITE = ['admin', 'editor'];
const MAX_BODY = 2 * 1024 * 1024;
const PAGE_SIZE = 100;

const FIELD_LABEL = {
  title: 'Başlık (title, arama sonucunda görünür)',
  description: 'Açıklama (description, arama sonucundaki özet)',
  h1: 'Sayfa başlığı (h1)',
  lead: 'Giriş cümlesi (lead)',
  cardTitle: 'Kart başlığı (başka sayfalardaki bağlantı kartı)',
  cardText: 'Kart metni',
};
const JOB_STATUS_LABEL = { queued: 'sırada', running: 'derleniyor', done: 'tamamlandı', failed: 'başarısız', cancelled: 'iptal' };
const JOB_TYPE_LABEL = { 'publish-edit': 'Düzenleme', 'create-page': 'Yeni yazı', 'revert-page': 'Sürüme dönüş', rollback: 'Yayına geri dönüş', rebuild: 'Yeniden derleme', insights: 'Eksik taraması', 'engine-step': 'Yapay zekâ adımı', 'engine-approve': 'Yapay zekâ yazısı onayı', 'engine-reject': 'Yapay zekâ yazısı reddi', 'engine-topics': 'Yapay zekâ konu listesi' };
export { JOB_STATUS_LABEL, JOB_TYPE_LABEL };

const todayIn = (timeZone, now = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
const storeOf = (ctx) => contentStore(ctx.config, ctx.now);
const canWrite = (ctx) => WRITE.includes(ctx.user?.role);
const authorOf = (ctx) => ({ name: ctx.user?.name ?? 'Panel', email: ctx.user?.email ?? 'panel@campusglobal.local' });

function disabledCard(ctx) {
  return html(
    503,
    layout(ctx, 'İçerik', '<h1>İçerik</h1><div class="card">İçerik düzenleme kapalı: <code>REPO_DIR</code> tanımlı değil ya da depo okunamıyor. Kurulum: README-KURULUM.md, "Panelden içerik düzenleme".</div>', { current: '/yonetim/icerik/' }),
  );
}

// ---- prepare an edit (shared by the HTML form and the API) -----------------------------------------------------

/** FAQ folder for a page's new questions: the folder of its existing FAQs, else one by content family. */
const FAQ_DIR_OF_FAMILY = { rehber: 'rehber', uni: 'uni', yl: 'yl', dil: 'dil', okullar: 'dil', 'lise-yaz': 'lise', 'sert-ws-wt': 'sertifika', sinav: 'sinav', offices: 'ofis', core: 'core' };
export const faqDirFor = (page) => page.faqRefs.find((r) => r.includes('/'))?.split('/')[0] ?? FAQ_DIR_OF_FAMILY[page.family] ?? 'genel';

/**
 * `input`: { path, baseBlob, fields: {title, ...}, body, faqs, bumpUpdated, dataGaps? }. `faqs` (optional) is the
 * page's FAQ list in the desired order: every current one as `{ ref, baseBlob, q, a, reviewed }` (with `remove: true`
 * to take it off the page), plus new ones as `{ q, a, reviewed }` without a ref. A removed FAQ file is deleted when no
 * other page lists it, else only this page leaves its scope. Returns { status: 'ok', files, page, warnings, message }
 * or { status, errors, ... }.
 */
export function prepareEdit(store, input, { today }) {
  const page = store.readPage(String(input.path ?? ''));
  if (!page) return { status: 'not_found', errors: [{ field: 'path', message: 'Sayfa bulunamadı.' }] };
  if (input.baseBlob !== page.blob) return { status: 'conflict', page, errors: [{ field: 'base', message: 'Sayfa sen açtıktan sonra değişti. Sayfayı yeniden aç, değişikliğini tekrar yap.' }] };
  const fields = {};
  for (const key of EDITABLE_FIELDS) if (input.fields && key in input.fields) fields[key] = String(input.fields[key] ?? '').trim();
  const body = input.body === undefined ? page.body : String(input.body).replace(/\r\n/g, '\n');
  const faqsIn = Array.isArray(input.faqs) ? input.faqs : null;
  const errors = [];
  const entries = (faqsIn ?? []).map((f) => ({ ref: f.ref ? String(f.ref) : null, q: String(f.q ?? '').trim(), a: String(f.a ?? '').trim(), reviewed: Boolean(f.reviewed), baseBlob: f.baseBlob, remove: f.remove === true }));
  if (faqsIn) {
    const known = new Set(page.faqRefs);
    const seen = new Set();
    for (const f of entries.filter((e) => e.ref)) {
      if (!known.has(f.ref)) errors.push({ field: 'faqs', message: `${f.ref} bu sayfanın SSS listesinde yok.` });
      if (seen.has(f.ref)) errors.push({ field: 'faqs', message: `${f.ref} listede iki kez var.` });
      seen.add(f.ref);
    }
    const missing = page.faqRefs.filter((r) => !seen.has(r));
    if (missing.length) errors.push({ field: 'faqs', message: `SSS listesinde sayfanın her sorusu olmalı (kaldırmak için işaretle): ${missing.join(', ')}` });
  }
  const kept = entries.filter((e) => !e.remove);
  const removed = entries.filter((e) => e.remove && e.ref);
  const merged = { ...page.fields, ...fields };
  const { errors: vErrors, warnings } = validatePage(
    { fields: merged, body, faqs: kept.filter((e) => !e.ref || !page.faqs.some((x) => x.ref === e.ref && (x.missing || x.broken))) },
    { limits: store.limits(), facts: store.facts(), pathExists: (p) => store.pathExists(p) },
  );
  errors.push(...vErrors);
  if (errors.length) return { status: 'invalid', page, errors, warnings };

  // Refs for the new questions: <folder>/<question slug>, with -2, -3 ... when the file exists.
  const taken = new Set(page.faqRefs);
  const dir = faqDirFor(page);
  for (const f of kept.filter((e) => !e.ref)) {
    const base = `${dir}/${faqSlug(f.q)}`;
    let ref = base;
    for (let n = 2; taken.has(ref) || store.faqExists(ref); n++) ref = `${base}-${n}`;
    taken.add(ref);
    f.ref = ref;
    f.isNew = true;
  }

  const files = [];
  const faqRefs = faqsIn ? kept.map((f) => f.ref) : undefined;
  const pageText = applyPageEdit(page.text, {
    fields,
    body: input.body === undefined ? undefined : body,
    faqRefs: faqRefs && faqRefs.join('\n') !== page.faqRefs.join('\n') ? faqRefs : undefined,
    dataGaps: input.dataGaps,
  });
  let finalText = pageText;
  const faqFiles = [];
  for (const f of kept) {
    if (f.isNew) {
      faqFiles.push({ file: `${FAQ_DIR}/${f.ref}.json`, baseBlob: null, content: newFaqText({ q: f.q, a: f.a, path: page.path, reviewed: f.reviewed, today }) });
      continue;
    }
    const cur = page.faqs.find((x) => x.ref === f.ref);
    if (!cur || cur.missing || cur.broken) continue;
    if (f.baseBlob !== undefined && f.baseBlob !== cur.blob) return { status: 'conflict', page, errors: [{ field: 'faqs', message: `${f.ref} sen açtıktan sonra değişti. Sayfayı yeniden aç.` }] };
    if (cur.q === f.q && cur.a === f.a && cur.reviewed === f.reviewed) continue;
    const text = store.readFaqText(cur.file);
    faqFiles.push({ file: cur.file, baseBlob: cur.blob, content: applyFaqEdit(text, { q: f.q, a: f.a, reviewed: f.reviewed, updated: today }) });
  }
  for (const f of removed) {
    const cur = page.faqs.find((x) => x.ref === f.ref);
    if (!cur || cur.missing) continue;
    if (f.baseBlob !== undefined && f.baseBlob !== cur.blob) return { status: 'conflict', page, errors: [{ field: 'faqs', message: `${f.ref} sen açtıktan sonra değişti. Sayfayı yeniden aç.` }] };
    if (!store.faqUsers(f.ref, page.path).length) {
      faqFiles.push({ file: cur.file, baseBlob: cur.blob, delete: true });
      continue;
    }
    const narrowed = cur.broken ? null : faqWithoutScope(store.readFaqText(cur.file), page.path);
    if (narrowed) faqFiles.push({ file: cur.file, baseBlob: cur.blob, content: narrowed });
  }
  const changed = pageText !== page.text || faqFiles.length > 0;
  if (!changed) return { status: 'nochange', page, errors: [], warnings };
  if (input.bumpUpdated !== false) finalText = applyPageEdit(pageText, { updatedDate: today });
  if (finalText !== page.text) files.push({ file: page.file, baseBlob: page.blob, content: finalText });
  files.push(...faqFiles);
  const added = kept.filter((f) => f.isNew).length;
  const faqNote = faqFiles.length || faqRefs?.join('\n') !== page.faqRefs.join('\n') ? `faqs${added ? ` +${added}` : ''}${removed.length ? ` -${removed.length}` : ''}` : null;
  const what = [...Object.keys(fields).filter((k) => String(page.fields[k]) !== fields[k]), input.body !== undefined && body !== page.body ? 'body' : null, faqsIn ? faqNote : null, input.dataGaps ? 'dataGaps' : null].filter(Boolean);
  return { status: 'ok', page, files, warnings, message: `Panel: edit ${page.path} (${what.join(', ') || 'updatedDate'})` };
}

function queueEdit(ctx, prepared) {
  const stillHidden = (prepared.files.find((f) => f.file === prepared.page.file)?.content ?? prepared.page.text).match(/^dataGaps:.*$/m);
  return enqueueJob(ctx.db, {
    type: 'publish-edit',
    target: prepared.page.path,
    author: authorOf(ctx),
    payload: { files: prepared.files, message: prepared.message, indexPaths: stillHidden ? [] : [prepared.page.path] },
    now: ctx.now?.() ?? new Date(),
  });
}

// ---- HTML -------------------------------------------------------------------------------------------------------

const pills = (p) =>
  [
    p.draft ? '<span class="pill due">Taslak</span>' : '',
    p.hasGaps && !(p.draft && p.dataGaps.length === 1) ? `<span class="pill changed" title="${esc(p.dataGaps.join(', '))}">Eksik veri</span>` : '',
    p.reviewPassed ? `<span class="pill new" title="reviewBy ${esc(p.reviewBy)}">Gözden geçir</span>` : '',
    p.noindex ? '<span class="pill">noindex</span>' : '',
    p.error ? `<span class="pill changed" title="${esc(p.error)}">Okunamadı</span>` : '',
  ].join(' ');

function listFilters(url) {
  const s = url.searchParams;
  return {
    q: (s.get('q') ?? '').trim().slice(0, 80),
    family: Object.hasOwn(FAMILIES, s.get('aile') ?? '') ? s.get('aile') : '',
    gaps: s.get('eksik') === '1',
    review: s.get('gozden') === '1',
    draft: s.get('taslak') === '1',
    page: Math.max(1, Number.parseInt(s.get('sayfa') ?? '1', 10) || 1),
  };
}

const fold = (s) => String(s).toLocaleLowerCase('tr-TR');

function filterPages(pages, f) {
  const q = fold(f.q);
  return pages.filter(
    (p) =>
      (!f.family || p.family === f.family) &&
      (!f.gaps || p.hasGaps) &&
      (!f.review || p.reviewPassed) &&
      (!f.draft || p.draft) &&
      (!q || fold(`${p.path} ${p.title} ${p.h1} ${p.headTerm ?? ''} ${p.register}`).includes(q)),
  );
}

function listPage(ctx, req) {
  const store = storeOf(ctx);
  if (!store.enabled) return disabledCard(ctx);
  const url = new URL(req.url);
  const f = listFilters(url);
  const all = store.listPages();
  const rows = filterPages(all, f);
  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const shown = rows.slice((f.page - 1) * PAGE_SIZE, f.page * PAGE_SIZE);
  const qs = (extra = {}) => {
    const p = new URLSearchParams();
    if (f.q) p.set('q', f.q);
    if (f.family) p.set('aile', f.family);
    if (f.gaps) p.set('eksik', '1');
    if (f.review) p.set('gozden', '1');
    if (f.draft) p.set('taslak', '1');
    for (const [k, v] of Object.entries(extra)) p.set(k, String(v));
    const s = p.toString();
    return s ? `?${s}` : '';
  };
  const counts = { gaps: all.filter((p) => p.hasGaps).length, review: all.filter((p) => p.reviewPassed).length, draft: all.filter((p) => p.draft).length };
  const tz = ctx.config.jobs.timeZone;
  const recent = ctx.db.prepare("SELECT id, type, status, target, created_at, author_name FROM jobs WHERE type IN ('publish-edit','create-page','revert-page') ORDER BY id DESC LIMIT 5").all();
  const body = `<h1>İçerik</h1>
<div class="health"><span>Sayfa: <b>${all.length}</b></span><span>Eksik verili: <b>${counts.gaps}</b></span><span>Gözden geçirme tarihi geçen: <b class="${counts.review ? 'warn' : ''}">${counts.review}</b></span><span>Taslak: <b>${counts.draft}</b></span>${store.liveRelease() ? `<span>Canlı yayın: <b>${esc(store.liveRelease())}</b></span>` : ''}</div>
<form class="filters" method="get" action="/yonetim/icerik/">
<label>Ara (adres, başlık, anahtar kelime)<input name="q" value="${esc(f.q)}" placeholder="almanya vize"></label>
<label>Bölüm<select name="aile">${option('', 'Hepsi', f.family)}${Object.entries(FAMILIES).map(([k, v]) => option(k, v, f.family)).join('')}</select></label>
<label><span>Eksik verisi olan</span><input type="checkbox" name="eksik" value="1"${f.gaps ? ' checked' : ''}></label>
<label><span>Gözden geçirme tarihi geçen</span><input type="checkbox" name="gozden" value="1"${f.review ? ' checked' : ''}></label>
<label><span>Taslaklar</span><input type="checkbox" name="taslak" value="1"${f.draft ? ' checked' : ''}></label>
<button class="btn">Filtrele</button>
${canWrite(ctx) ? '<a class="btn ghost" href="/yonetim/icerik/yeni/">Yeni yazı</a>' : ''}
</form>
${recent.length ? `<p class="muted">Son işler: ${recent.map((j) => `<a href="/yonetim/yayinlar/is/${j.id}/">#${j.id}</a> ${esc(JOB_TYPE_LABEL[j.type] ?? j.type)} ${esc(j.target ?? '')} <span class="pill ${esc(j.status)}">${esc(JOB_STATUS_LABEL[j.status] ?? j.status)}</span>`).join(' · ')}</p>` : ''}
<p class="muted">${rows.length} sayfa${pages > 1 ? `, sayfa ${f.page} / ${pages}` : ''}</p>
${
  shown.length
    ? `<table><thead><tr><th>Adres</th><th>Başlık</th><th>Bölüm</th><th>Durum</th><th>Güncelleme</th></tr></thead><tbody>
${shown
  .map(
    (p) => `<tr><td data-l="Adres"><a href="/yonetim/icerik/sayfa/?path=${encodeURIComponent(p.path)}">${esc(p.path || p.file)}</a></td>
<td data-l="Başlık">${esc(p.title)}<div class="muted">${esc(p.headTerm ?? '')}</div></td>
<td data-l="Bölüm">${esc(FAMILIES[p.family] ?? p.family)}<div class="muted">${esc(p.template)} ${esc(p.register)}</div></td>
<td data-l="Durum">${pills(p)}</td>
<td data-l="Güncelleme">${esc(p.updatedDate)}${p.reviewBy ? `<div class="muted">gözden geçirme: ${esc(p.reviewBy)}</div>` : ''}</td></tr>`,
  )
  .join('\n')}</tbody></table>`
    : '<div class="card">Bu filtreye uyan sayfa yok.</div>'
}
${pages > 1 ? `<div class="pager">${f.page > 1 ? `<a class="btn ghost small" href="/yonetim/icerik/${esc(qs({ sayfa: f.page - 1 }))}">Önceki</a>` : ''}${f.page < pages ? `<a class="btn ghost small" href="/yonetim/icerik/${esc(qs({ sayfa: f.page + 1 }))}">Sonraki</a>` : ''}</div>` : ''}
<p class="muted">Kaydettiğin her değişiklik sıraya girer; derleyici siteyi bütün kontrollerle yeniden üretir. Bir kontrol geçmezse değişiklik geri alınır ve canlı site olduğu gibi kalır. Saat: ${esc(formatTime(new Date().toISOString(), tz))}.</p>`;
  return html(200, layout(ctx, 'İçerik', body, { current: '/yonetim/icerik/' }));
}

function counter(id, lim) {
  if (!lim) return '';
  return `<span class="count" data-for="${id}" data-max="${lim.max ?? ''}" data-min="${lim.min ?? ''}"></span>`;
}

function fieldInput(key, value, lim, errorFields) {
  const id = `f-${key}`;
  const err = errorFields.has(key) ? ' style="border-color:var(--red)"' : '';
  const input =
    key === 'lead' || key === 'description'
      ? `<textarea id="${id}" name="${key}" rows="${key === 'lead' ? 4 : 3}"${err}>${esc(value)}</textarea>`
      : `<input id="${id}" name="${key}" value="${esc(value)}"${err}>`;
  return `<div class="field"><div class="field-head"><label for="${id}">${esc(FIELD_LABEL[key])}</label>${counter(id, lim)}</div>${input}</div>`;
}

function jobLine(job, tz) {
  const live = job.status === 'queued' || job.status === 'running';
  const text =
    job.status === 'done'
      ? `İş #${job.id} tamamlandı${job.result?.release ? `, yeni yayın ${esc(job.result.release)}` : ''}.`
      : job.status === 'failed'
        ? `İş #${job.id} başarısız: ${esc(job.error ?? '')}`
        : `İş #${job.id} ${job.status === 'running' ? 'derleniyor' : 'sırada'} (${esc(formatTime(job.createdAt, tz))}). Bu sayfa kendiliğinden yenilenir.`;
  return { live, html: `<p class="msg ${job.status === 'failed' ? 'err' : job.status === 'done' ? 'ok' : ''}">${text} <a href="/yonetim/yayinlar/is/${job.id}/">Ayrıntı ve kayıt</a></p>` };
}

function editorPage(ctx, req, { page, values = null, errors = [], warnings = [], message = '', status = 200 } = {}) {
  const store = storeOf(ctx);
  const tz = ctx.config.jobs.timeZone;
  const url = new URL(req.url);
  const writable = canWrite(ctx);
  const limits = store.limits();
  const v = values ?? { fields: page.fields, body: page.body, faqs: page.faqs, bumpUpdated: true };
  const errorFields = new Set(errors.map((e) => e.field.split('.')[0]));
  const jobId = Number.parseInt(url.searchParams.get('is') ?? '', 10);
  const lastJob = Number.isInteger(jobId) ? jobView(getJob(ctx.db, jobId), { withLog: false }) : null;
  const open = openJobsFor(ctx.db, page.path).filter((j) => j.id !== lastJob?.id);
  const jl = lastJob ? jobLine(lastJob, tz) : null;
  const refresh = jl?.live || open.length ? '<meta http-equiv="refresh" content="5">' : '';
  const history = store.history(page.file) ?? null;
  const csrf = csrfField(ctx.session);
  const removing = new Set((v.faqs ?? []).filter((f) => f.remove).map((f) => f.ref));
  const faqCards = (v.faqs ?? []).filter((f) => f.ref).map((f, i) => {
    const cur = page.faqs.find((x) => x.ref === f.ref) ?? f;
    const removeBox = `<label class="inline"><input type="checkbox" name="faq_remove" value="${esc(f.ref)}"${removing.has(f.ref) ? ' checked' : ''}> Sayfadan kaldır</label>`;
    if (cur.missing || cur.broken) return `<div class="faq"><input type="hidden" name="faq_ref" value="${esc(f.ref)}"><input type="hidden" name="faq_base" value="${esc(cur.blob ?? '')}"><input type="hidden" name="faq_order" value="${i + 1}"><input type="hidden" name="faq_q" value=""><input type="hidden" name="faq_a" value=""><b>${esc(f.ref)}</b>: dosya ${cur.missing ? 'yok' : 'okunamadı'} (${esc(cur.file ?? '')}). ${removeBox}</div>`;
    const shared = (cur.scope ?? []).filter((s) => s !== page.path);
    return `<div class="faq">
<input type="hidden" name="faq_ref" value="${esc(f.ref)}"><input type="hidden" name="faq_base" value="${esc(cur.blob)}">
<div class="row"><label>Sıra<input type="number" name="faq_order" min="1" max="99" value="${i + 1}"></label>
<label style="flex:1">Soru<input name="faq_q" value="${esc(f.q)}"></label></div>
<label>Cevap<textarea name="faq_a" rows="3">${esc(f.a)}</textarea></label>
<div class="row"><label class="inline"><input type="checkbox" name="faq_reviewed" value="${esc(f.ref)}"${f.reviewed ? ' checked' : ''}> Kontrol edildi</label>${removeBox}</div>
<div class="muted">${esc(f.ref)}${shared.length ? ` · başka sayfalarda da görünür: ${shared.map(esc).join(', ')}` : ''}</div></div>`;
  });
  const newFaqs = (v.faqs ?? []).filter((f) => !f.ref);
  const newCard = (f = { q: '', a: '', reviewed: false }, i = 0) => `<div class="faq">
<label>Soru<input name="new_q" value="${esc(f.q)}" placeholder="Ör. Başvuru ne kadar sürer?"></label>
<label>Cevap<textarea name="new_a" rows="3">${esc(f.a)}</textarea></label>
<label class="inline"><input type="checkbox" name="new_reviewed" value="${i}"${f.reviewed ? ' checked' : ''}> Kontrol edildi (işaretsiz soru canlı sitede görünmez)</label></div>`;
  const newBlock = `<details class="add-faq"${newFaqs.length ? ' open' : ''}><summary>Yeni soru ekle</summary>
<p class="muted">Boş bıraktığın kutu kaydedilmez. Yeni soru listenin sonuna eklenir; sırayı sonra değiştirebilirsin.</p>
${[...newFaqs.map((f, i) => newCard(f, i)), newCard(undefined, newFaqs.length)].join('')}</details>`;
  const body = `<p class="muted"><a href="/yonetim/icerik/">İçerik</a> / ${esc(page.path)}</p>
<h1>${esc(page.fields.h1 || page.path)}</h1>
<div class="health"><span>Adres: <a href="${esc(ctx.config.publicUrl + page.path)}" target="_blank" rel="noopener">${esc(page.path)}</a></span><span>Dosya: <b>${esc(page.file)}</b></span><span>Şablon: <b>${esc(page.template)}</b></span>${page.register ? `<span>Kayıt: <b>${esc(page.register)}</b></span>` : ''}<span>Güncelleme: <b>${esc(page.updatedDate)}</b></span>${page.reviewBy ? `<span>Gözden geçirme: <b class="${page.reviewPassed ? 'warn' : ''}">${esc(page.reviewBy)}</b></span>` : ''} ${pills(page)}</div>
${jl ? jl.html : ''}
${open.map((j) => `<p class="msg">Bu sayfa için iş #${j.id} ${j.status === 'running' ? 'derleniyor' : 'sırada'}. Bitmeden yeni kayıt yaparsan, sen açtıktan sonra değişmiş sayılabilir. <a href="/yonetim/yayinlar/is/${j.id}/">Ayrıntı</a></p>`).join('')}
${message ? `<p class="msg ok">${esc(message)}</p>` : ''}
${errors.length ? `<div class="msg err"><b>Kaydedilmedi.</b><ul class="errs">${errors.map((e) => `<li>${esc(e.message)}</li>`).join('')}</ul></div>` : ''}
${warnings.length ? `<div class="msg"><ul class="errs">${warnings.map((e) => `<li>${esc(e.message)}</li>`).join('')}</ul></div>` : ''}
${page.draft && writable ? `<form method="post" action="/yonetim/icerik/yayina-al/" class="card" style="margin-bottom:1rem">${csrf}<input type="hidden" name="path" value="${esc(page.path)}"><input type="hidden" name="base" value="${esc(page.blob)}"><b>Bu sayfa taslak:</b> canlı sitede görünmüyor. Metni bitirdiysen <button class="btn small">Yayına al</button>${page.dataGaps.length > 1 ? `<div class="muted">Başka eksik veri işaretleri de var (${esc(page.dataGaps.filter((g) => g !== DRAFT_GAP).join(', '))}); onlar kalkmadan sayfa yine görünmez.</div>` : ''}</form>` : ''}
<form method="post" action="/yonetim/icerik/kaydet/" id="editor">${csrf}
<input type="hidden" name="path" value="${esc(page.path)}"><input type="hidden" name="base" value="${esc(page.blob)}">
<fieldset style="border:0;padding:0;margin:0"${writable ? '' : ' disabled'}>
<div class="grid2"><div>
${['title', 'description', 'h1'].map((k) => fieldInput(k, v.fields[k], limits[k], errorFields)).join('')}
</div><div>
${['lead', 'cardTitle', 'cardText'].map((k) => fieldInput(k, v.fields[k], limits[k], errorFields)).join('')}
<div class="field"><label>Ana anahtar kelime (headTerm, panelden değişmez)</label><input value="${esc(page.headTerm ?? '-')}" readonly></div>
</div></div>
<h2>Metin</h2>
<p class="muted">Markdown: <code>## Ara başlık</code>, <code>**kalın**</code>, <code>[bağlantı](/rehber/erasmus/)</code>, liste için <code>- </code>. Rakamlar <code>{{fact:konu.anahtar}}</code> etiketiyle gelir; etiketi silme ya da elle rakam yazma. Uzun tire kullanma.</p>
<div class="grid2 editor-body"><div><textarea name="body" id="f-body" spellcheck="true">${esc(v.body)}</textarea></div>
<div><div class="muted">Önizleme (yaklaşık; asıl görünüm yayından sonra sitede)</div><div class="preview" id="preview"></div></div></div>
<h2>Sık sorulan sorular (${faqCards.length})</h2>${faqCards.length ? `<p class="muted">Sırayı numarayla değiştir. "Kontrol edildi": cevabı bir danışman doğruladı; işaretsiz soru canlı sitede görünmez. "Sayfadan kaldır": soru bu sayfadan çıkar (başka sayfa kullanmıyorsa dosyası da silinir).</p>${faqCards.join('')}` : '<p class="muted">Bu sayfada SSS yok.</p>'}
${writable ? newBlock : ''}
${
  writable
    ? `<div class="sticky"><label style="flex-direction:row;gap:.4rem;align-items:center;display:inline-flex;margin-right:1rem"><input type="checkbox" name="bump" value="1"${v.bumpUpdated === false ? '' : ' checked'}> Güncelleme tarihini bugüne çek</label><button class="btn">Kaydet ve yayınla</button> <span class="muted">Derleme ve kontroller birkaç dakika sürer.</span></div>`
    : '<p class="muted">Bu hesap yalnız okuyabilir.</p>'
}
</fieldset></form>
${writable ? `<p><a class="btn ghost small" href="/yonetim/icerik/yeni/?sablon=${encodeURIComponent(page.path)}">Bu sayfayı şablon yapıp yeni yazı aç</a></p>` : ''}
<h2>Geçmiş</h2>
${history?.length > 1 && writable ? '<p class="muted">"Bu sürüme dön" sayfayı ve sayfanın SSS dosyalarını o sürümdeki hâline getirir. Başka sayfalarla ortak bir SSS varsa onlarda da değişir.</p>' : ''}
${
  history === null
    ? '<div class="card">Geçmiş gösterilemiyor (bu sunucuda git yok ya da depo okunamadı).</div>'
    : history.length
      ? `<table><thead><tr><th>Tarih</th><th>Kim</th><th>Değişiklik</th><th>İşlem</th></tr></thead><tbody>${history
          .map(
            (h, i) => `<tr><td data-l="Tarih">${esc(formatTime(h.at, tz))}</td><td data-l="Kim">${esc(h.author)}</td><td data-l="Değişiklik">${esc(h.subject)}<div class="muted">${esc(h.commit.slice(0, 10))}</div></td>
<td data-l="İşlem">${i > 0 && writable ? `<form method="post" action="/yonetim/icerik/surume-don/">${csrf}<input type="hidden" name="path" value="${esc(page.path)}"><input type="hidden" name="base" value="${esc(page.blob)}"><input type="hidden" name="commit" value="${esc(h.commit)}"><button class="btn small ghost">Bu sürüme dön</button></form>` : i === 0 ? '<span class="muted">şu anki</span>' : ''}</td></tr>`,
          )
          .join('')}</tbody></table>`
      : '<div class="card">Bu dosyanın git geçmişi yok.</div>'
}`;
  return html(status, layout(ctx, `Düzenle: ${page.path}`, body, { current: '/yonetim/icerik/', scripts: ['/yonetim/static/editor.js'], head: refresh }));
}

/** Editor values from the HTML form. */
function formValues(form) {
  const refs = form.getAll('faq_ref');
  const bases = form.getAll('faq_base');
  const qs = form.getAll('faq_q');
  const as = form.getAll('faq_a');
  const orders = form.getAll('faq_order').map((n) => Number.parseInt(n, 10));
  const reviewed = new Set(form.getAll('faq_reviewed'));
  const removed = new Set(form.getAll('faq_remove'));
  const faqs = refs
    .map((ref, i) => ({ ref, baseBlob: bases[i], q: qs[i] ?? '', a: as[i] ?? '', reviewed: reviewed.has(ref), remove: removed.has(ref), order: Number.isFinite(orders[i]) ? orders[i] : i + 1, i }))
    .sort((x, y) => x.order - y.order || x.i - y.i)
    .map(({ order: _o, i: _i, ...rest }) => rest);
  const newAs = form.getAll('new_a');
  const newReviewed = new Set(form.getAll('new_reviewed'));
  form.getAll('new_q').forEach((q, i) => {
    const a = newAs[i] ?? '';
    if (q.trim() || a.trim()) faqs.push({ q, a, reviewed: newReviewed.has(String(i)) });
  });
  const fields = {};
  for (const k of EDITABLE_FIELDS) if (form.has(k)) fields[k] = form.get(k);
  return { path: form.get('path') ?? '', baseBlob: form.get('base') ?? '', fields, body: form.get('body') ?? undefined, faqs, bumpUpdated: form.get('bump') === '1' };
}

function saveForm(ctx, req) {
  const store = storeOf(ctx);
  if (!store.enabled) return disabledCard(ctx);
  const input = formValues(formOf(req));
  const today = todayIn(ctx.config.jobs.timeZone, ctx.now?.() ?? new Date());
  const r = prepareEdit(store, input, { today });
  if (r.status === 'not_found') return html(404, layout(ctx, 'Bulunamadı', '<div class="card">Sayfa bulunamadı.</div>'));
  const values = { fields: { ...r.page.fields, ...input.fields }, body: input.body ?? r.page.body, faqs: input.faqs, bumpUpdated: input.bumpUpdated };
  if (r.status === 'conflict') return editorPage(ctx, req, { page: r.page, values, errors: r.errors, status: 409 });
  if (r.status === 'invalid') return editorPage(ctx, req, { page: r.page, values, errors: r.errors, warnings: r.warnings, status: 422 });
  if (r.status === 'nochange') return editorPage(ctx, req, { page: r.page, message: 'Değişiklik yok, bir şey kaydedilmedi.' });
  const id = queueEdit(ctx, r);
  return redirect(`/yonetim/icerik/sayfa/?path=${encodeURIComponent(r.page.path)}&is=${id}`);
}

function publishDraft(ctx, req) {
  const store = storeOf(ctx);
  const form = formOf(req);
  const page = store.readPage(form.get('path') ?? '');
  if (!page) return html(404, layout(ctx, 'Bulunamadı', '<div class="card">Sayfa bulunamadı.</div>'));
  const r = prepareEdit(store, { path: page.path, baseBlob: form.get('base') ?? '', dataGaps: page.dataGaps.filter((g) => g !== DRAFT_GAP) }, { today: todayIn(ctx.config.jobs.timeZone, ctx.now?.() ?? new Date()) });
  if (r.status !== 'ok') return editorPage(ctx, req, { page: r.page ?? page, errors: r.errors ?? [], warnings: r.warnings ?? [], status: r.status === 'conflict' ? 409 : 422 });
  r.message = `Panel: publish draft ${page.path}`;
  const id = queueEdit(ctx, r);
  return redirect(`/yonetim/icerik/sayfa/?path=${encodeURIComponent(page.path)}&is=${id}`);
}

function revertTo(ctx, req) {
  const store = storeOf(ctx);
  const form = formOf(req);
  const page = store.readPage(form.get('path') ?? '');
  if (!page) return html(404, layout(ctx, 'Bulunamadı', '<div class="card">Sayfa bulunamadı.</div>'));
  const commit = form.get('commit') ?? '';
  if (!/^[0-9a-f]{40}$/.test(commit) || !(store.history(page.file) ?? []).some((h) => h.commit === commit)) return editorPage(ctx, req, { page, errors: [{ field: 'commit', message: 'Bu sürüm bu sayfanın geçmişinde yok.' }], status: 422 });
  if ((form.get('base') ?? '') !== page.blob) return editorPage(ctx, req, { page, errors: [{ field: 'base', message: 'Sayfa sen açtıktan sonra değişti. Geçmişe yeniden bak.' }], status: 409 });
  const id = enqueueJob(ctx.db, { type: 'revert-page', target: page.path, author: authorOf(ctx), payload: { file: page.file, commit, baseBlob: page.blob, indexPaths: page.hasGaps ? [] : [page.path] }, now: ctx.now?.() ?? new Date() });
  return redirect(`/yonetim/icerik/sayfa/?path=${encodeURIComponent(page.path)}&is=${id}`);
}

// ---- new page ---------------------------------------------------------------------------------------------------

/** Checks of a new page request; `{ errors, template }`. */
export function checkNewPage(store, input) {
  const errors = [];
  const template = store.readPage(String(input.templatePath ?? ''));
  if (!template) errors.push({ field: 'sablon', message: 'Şablon sayfa bulunamadı (adresini yaz, ör. /rehber/erasmus/).' });
  const problem = store.pathProblem(String(input.path ?? ''));
  if (problem) errors.push({ field: 'path', message: problem });
  const headTerm = String(input.headTerm ?? '').trim();
  if ([...headTerm].length < 3) errors.push({ field: 'headTerm', message: 'Ana anahtar kelime en az 3 karakter olmalı.' });
  if (headTerm && store.listPages().some((p) => p.headTerm && fold(p.headTerm) === fold(headTerm))) errors.push({ field: 'headTerm', message: 'Bu ana anahtar kelime başka bir sayfanın; her kelimenin tek sayfası olur.' });
  const { errors: v } = validatePage({ fields: { title: input.title, description: input.description, h1: input.h1 }, body: 'x' }, { limits: store.limits() });
  errors.push(...v);
  return { errors, template };
}

function newPageForm(ctx, req, { values = {}, errors = [], status = 200 } = {}) {
  const store = storeOf(ctx);
  if (!store.enabled) return disabledCard(ctx);
  const url = new URL(req.url);
  const limits = store.limits();
  const v = { sablon: url.searchParams.get('sablon') ?? '', path: '', title: ' | Campus Global', description: '', h1: '', headTerm: '', keepBody: true, ...values };
  const csrf = csrfField(ctx.session);
  const input = (name, label, lim, extra = '') =>
    `<div class="field"><div class="field-head"><label for="n-${name}">${label}</label>${lim ? counter(`n-${name}`, lim) : ''}</div><input id="n-${name}" name="${name}" value="${esc(v[name])}"${extra}></div>`;
  const body = `<p class="muted"><a href="/yonetim/icerik/">İçerik</a> / Yeni yazı</p><h1>Yeni yazı</h1>
${errors.length ? `<div class="msg err"><b>Oluşturulmadı.</b><ul class="errs">${errors.map((e) => `<li>${esc(e.message)}</li>`).join('')}</ul></div>` : ''}
<div class="card"><p>Yeni sayfa, seçtiğin şablon sayfanın kopyası olarak başlar ve <b>taslak</b> olur: canlı sitede görünmez. Metni düzenleyip "Yayına al" dediğinde yayına girer. Kayıt satırı ve anahtar kelime satırı kendiliğinden eklenir.</p>
<form method="post" action="/yonetim/icerik/yeni/">${csrf}
${input('sablon', 'Şablon sayfanın adresi', null, ' placeholder="/rehber/erasmus/" list="sablonlar"')}
<datalist id="sablonlar">${store
    .listPages()
    .filter((p) => p.family === 'rehber' && !p.draft)
    .slice(0, 400)
    .map((p) => `<option value="${esc(p.path)}">${esc(p.title)}</option>`)
    .join('')}</datalist>
${input('path', 'Yeni sayfanın adresi', null, ' placeholder="/rehber/yeni-konu/"')}
${input('title', esc(FIELD_LABEL.title), limits.title)}
${input('description', esc(FIELD_LABEL.description), limits.description)}
${input('h1', esc(FIELD_LABEL.h1), limits.h1)}
${input('headTerm', 'Ana anahtar kelime (başlıkta, h1 içinde ve açıklamada geçmeli)', null, ' placeholder="erasmus nedir"')}
<label style="flex-direction:row;gap:.4rem;align-items:center"><input type="checkbox" name="metin" value="1"${v.keepBody ? ' checked' : ''}> Şablonun metnini de kopyala (sonra düzenlersin)</label>
<p><button class="btn">Taslağı oluştur</button></p></form></div>`;
  return html(status, layout(ctx, 'Yeni yazı', body, { current: '/yonetim/icerik/', scripts: ['/yonetim/static/editor.js'] }));
}

function createPage(ctx, req) {
  const store = storeOf(ctx);
  if (!store.enabled) return disabledCard(ctx);
  const form = formOf(req);
  const values = { sablon: form.get('sablon') ?? '', path: (form.get('path') ?? '').trim(), title: (form.get('title') ?? '').trim(), description: (form.get('description') ?? '').trim(), h1: (form.get('h1') ?? '').trim(), headTerm: (form.get('headTerm') ?? '').trim(), keepBody: form.get('metin') === '1' };
  const { errors, template } = checkNewPage(store, { ...values, templatePath: values.sablon });
  if (errors.length) return newPageForm(ctx, req, { values, errors, status: 422 });
  const id = enqueueJob(ctx.db, {
    type: 'create-page',
    target: values.path,
    author: authorOf(ctx),
    payload: { templateFile: template.file, path: values.path, title: values.title, description: values.description, h1: values.h1, headTerm: values.headTerm, keepBody: values.keepBody },
    now: ctx.now?.() ?? new Date(),
  });
  return redirect(`/yonetim/yayinlar/is/${id}/`);
}

// ---- API --------------------------------------------------------------------------------------------------------

const apiPage = (p) => ({ path: p.path, file: p.file, family: p.family, template: p.template, register: p.register || null, title: p.title, h1: p.h1, headTerm: p.headTerm, dataGaps: p.dataGaps ?? [], draft: p.draft, reviewBy: p.reviewBy || null, reviewPassed: p.reviewPassed, updatedDate: p.updatedDate || null, noindex: p.noindex ?? false, error: p.error ?? null });

const apiStatus = { not_found: 404, conflict: 409, invalid: 422 };

function apiSave(ctx, req) {
  const store = storeOf(ctx);
  if (!store.enabled) return apiError(503, 'content_disabled', 'REPO_DIR is not set');
  const b = jsonOf(req) ?? {};
  const r = prepareEdit(store, { path: b.path, baseBlob: b.baseBlob, fields: b.fields, body: b.body, faqs: b.faqs, bumpUpdated: b.bumpUpdated !== false }, { today: todayIn(ctx.config.jobs.timeZone, ctx.now?.() ?? new Date()) });
  if (r.status === 'nochange') return json(200, { ok: true, job: null, message: 'no change' });
  if (r.status !== 'ok') return apiError(apiStatus[r.status] ?? 400, r.status, '', { errors: r.errors, warnings: r.warnings ?? [], ...(r.page ? { currentBlob: r.page.blob } : {}) });
  const id = queueEdit(ctx, r);
  return json(202, { ok: true, job: { id, url: `/yonetim/api/v1/isler/${id}` }, files: r.files.map((f) => f.file), warnings: r.warnings });
}

export default {
  id: 'icerik',
  nav: [{ href: '/yonetim/icerik/', label: 'İçerik', roles: READ }],
  routes: [
    { method: 'GET', path: /^\/yonetim\/icerik\/?$/, roles: READ, handler: (ctx, req) => listPage(ctx, req) },
    {
      method: 'GET',
      path: '/yonetim/icerik/sayfa/',
      roles: READ,
      handler(ctx, req) {
        const store = storeOf(ctx);
        if (!store.enabled) return disabledCard(ctx);
        const page = store.readPage(new URL(req.url).searchParams.get('path') ?? '');
        if (!page) return html(404, layout(ctx, 'Bulunamadı', '<div class="card">Sayfa bulunamadı. <a href="/yonetim/icerik/">İçerik</a></div>'));
        return editorPage(ctx, req, { page });
      },
    },
    {
      // Editor link by repo file (the Eksikler items link here: scripts/panel/item.mjs EDITOR_PATH).
      method: 'GET',
      path: /^\/yonetim\/icerik\/duzenle\/?$/,
      roles: READ,
      handler(ctx, req) {
        const store = storeOf(ctx);
        if (!store.enabled) return disabledCard(ctx);
        const file = new URL(req.url).searchParams.get('file') ?? '';
        const page = store.listPages().find((p) => p.file === file && p.path);
        if (!page) return html(404, layout(ctx, 'Bulunamadı', '<div class="card">Bu dosyanın sayfası bulunamadı. <a href="/yonetim/icerik/">İçerik</a></div>'));
        return redirect(`/yonetim/icerik/sayfa/?path=${encodeURIComponent(page.path)}`);
      },
    },
    { method: 'POST', path: '/yonetim/icerik/kaydet/', roles: WRITE, maxBody: MAX_BODY, handler: (ctx, req) => saveForm(ctx, req) },
    { method: 'POST', path: '/yonetim/icerik/yayina-al/', roles: WRITE, handler: (ctx, req) => publishDraft(ctx, req) },
    { method: 'POST', path: '/yonetim/icerik/surume-don/', roles: WRITE, handler: (ctx, req) => revertTo(ctx, req) },
    { method: 'GET', path: '/yonetim/icerik/yeni/', roles: WRITE, handler: (ctx, req) => newPageForm(ctx, req) },
    { method: 'POST', path: '/yonetim/icerik/yeni/', roles: WRITE, maxBody: 64 * 1024, handler: (ctx, req) => createPage(ctx, req) },
    // ---- API ----
    {
      method: 'GET',
      path: '/yonetim/api/v1/icerik',
      roles: READ,
      handler(ctx, req) {
        const store = storeOf(ctx);
        if (!store.enabled) return apiError(503, 'content_disabled', 'REPO_DIR is not set');
        const url = new URL(req.url);
        const f = listFilters(url);
        const limit = Math.min(1000, Math.max(1, Number.parseInt(url.searchParams.get('limit') ?? '', 10) || PAGE_SIZE));
        const rows = filterPages(store.listPages(), f);
        return json(200, { ok: true, total: rows.length, page: f.page, limit, families: FAMILIES, liveRelease: store.liveRelease(), pages: rows.slice((f.page - 1) * limit, f.page * limit).map(apiPage) });
      },
    },
    {
      method: 'GET',
      path: '/yonetim/api/v1/icerik/sayfa',
      roles: READ,
      handler(ctx, req) {
        const store = storeOf(ctx);
        if (!store.enabled) return apiError(503, 'content_disabled', 'REPO_DIR is not set');
        const page = store.readPage(new URL(req.url).searchParams.get('path') ?? '');
        if (!page) return apiError(404, 'not_found');
        return json(200, {
          ok: true,
          page: { ...apiPage(page), blob: page.blob, fields: page.fields, body: page.body, faqs: page.faqs.map(({ ref, file, blob, q, a, reviewed, scope, missing, broken }) => ({ ref, file, blob, q, a, reviewed, scope, missing: missing ?? false, broken: broken ?? false })) },
          limits: store.limits(),
          openJobs: openJobsFor(ctx.db, page.path),
        });
      },
    },
    { method: 'POST', path: '/yonetim/api/v1/icerik/sayfa', roles: WRITE, maxBody: MAX_BODY, handler: (ctx, req) => apiSave(ctx, req) },
    {
      method: 'POST',
      path: '/yonetim/api/v1/icerik/dogrula',
      roles: READ,
      maxBody: MAX_BODY,
      handler(ctx, req) {
        const store = storeOf(ctx);
        if (!store.enabled) return apiError(503, 'content_disabled', 'REPO_DIR is not set');
        const b = jsonOf(req) ?? {};
        const r = prepareEdit(store, { path: b.path, baseBlob: b.baseBlob, fields: b.fields, body: b.body, faqs: b.faqs, bumpUpdated: b.bumpUpdated !== false }, { today: todayIn(ctx.config.jobs.timeZone) });
        return json(200, { ok: r.status === 'ok' || r.status === 'nochange', status: r.status, errors: r.errors ?? [], warnings: r.warnings ?? [], files: (r.files ?? []).map((f) => f.file) });
      },
    },
    {
      method: 'GET',
      path: '/yonetim/api/v1/icerik/gecmis',
      roles: READ,
      handler(ctx, req) {
        const store = storeOf(ctx);
        const page = store.enabled ? store.pageByPath(new URL(req.url).searchParams.get('path') ?? '') : null;
        if (!page) return apiError(404, 'not_found');
        const history = store.history(page.file);
        return history === null ? apiError(503, 'git_unavailable', 'git log could not run in REPO_DIR') : json(200, { ok: true, path: page.path, file: page.file, history });
      },
    },
    {
      method: 'POST',
      path: '/yonetim/api/v1/icerik/surume-don',
      roles: WRITE,
      handler(ctx, req) {
        const store = storeOf(ctx);
        const b = jsonOf(req) ?? {};
        const page = store.enabled ? store.readPage(String(b.path ?? '')) : null;
        if (!page) return apiError(404, 'not_found');
        if (b.baseBlob !== page.blob) return apiError(409, 'conflict', 'the page changed since baseBlob', { currentBlob: page.blob });
        if (!(store.history(page.file) ?? []).some((h) => h.commit === b.commit)) return apiError(422, 'unknown_commit', 'commit is not in the history of this page');
        const id = enqueueJob(ctx.db, { type: 'revert-page', target: page.path, author: authorOf(ctx), payload: { file: page.file, commit: b.commit, baseBlob: page.blob, indexPaths: page.hasGaps ? [] : [page.path] }, now: ctx.now?.() ?? new Date() });
        return json(202, { ok: true, job: { id, url: `/yonetim/api/v1/isler/${id}` } });
      },
    },
    {
      method: 'POST',
      path: '/yonetim/api/v1/icerik/yayina-al',
      roles: WRITE,
      handler(ctx, req) {
        const store = storeOf(ctx);
        const b = jsonOf(req) ?? {};
        const page = store.enabled ? store.readPage(String(b.path ?? '')) : null;
        if (!page) return apiError(404, 'not_found');
        if (!page.draft) return apiError(422, 'not_draft', `the page has no "${DRAFT_GAP}" flag`);
        const r = prepareEdit(store, { path: page.path, baseBlob: b.baseBlob, dataGaps: page.dataGaps.filter((g) => g !== DRAFT_GAP) }, { today: todayIn(ctx.config.jobs.timeZone) });
        if (r.status !== 'ok') return apiError(apiStatus[r.status] ?? 400, r.status, '', { errors: r.errors ?? [], ...(r.page ? { currentBlob: r.page.blob } : {}) });
        r.message = `Panel: publish draft ${page.path}`;
        const id = queueEdit(ctx, r);
        return json(202, { ok: true, job: { id, url: `/yonetim/api/v1/isler/${id}` }, stillHidden: page.dataGaps.length > 1 });
      },
    },
    {
      method: 'POST',
      path: '/yonetim/api/v1/icerik/yeni',
      roles: WRITE,
      maxBody: 64 * 1024,
      handler(ctx, req) {
        const store = storeOf(ctx);
        if (!store.enabled) return apiError(503, 'content_disabled', 'REPO_DIR is not set');
        const b = jsonOf(req) ?? {};
        const values = { templatePath: String(b.templatePath ?? ''), path: String(b.path ?? '').trim(), title: String(b.title ?? '').trim(), description: String(b.description ?? '').trim(), h1: String(b.h1 ?? '').trim(), headTerm: String(b.headTerm ?? '').trim() };
        const { errors, template } = checkNewPage(store, values);
        if (errors.length) return apiError(422, 'invalid', '', { errors });
        const id = enqueueJob(ctx.db, { type: 'create-page', target: values.path, author: authorOf(ctx), payload: { templateFile: template.file, ...values, keepBody: b.keepBody !== false }, now: ctx.now?.() ?? new Date() });
        return json(202, { ok: true, job: { id, url: `/yonetim/api/v1/isler/${id}` } });
      },
    },
  ],
};

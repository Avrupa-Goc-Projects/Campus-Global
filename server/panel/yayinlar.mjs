// "Yayınlar": the builder's jobs (status, author, log, the failing gate lines), the releases in WEB_HOME/releases with
// the live one, "Bu yayına geri dön" (a rollback job that switches the symlink) and "Şimdi yeniden derle" (a rebuild
// job). The page only queues; the builder service (server/builder.mjs) does the work. JSON API: /yonetim/api/v1/isler,
// /yonetim/api/v1/yayinlar (docs/PANEL-API.md).
import { getMeta } from '../db.mjs';
import { cancelJob, enqueueJob, getJob, HEARTBEAT_KEY, JOB_STATUSES, JOB_TYPES, jobView, listJobs } from '../builder/queue.mjs';
import { listReleases, liveRelease, RELEASE_RE } from '../builder/releases.mjs';
import { JOB_STATUS_LABEL, JOB_TYPE_LABEL } from './icerik.mjs';
import { apiError, csrfField, esc, formatTime, formOf, html, json, jsonOf, layout, option, redirect } from './ui.mjs';

const ADMIN = ['admin'];
const READ = ['admin', 'editor', 'viewer'];
const STALE_MS = 2 * 60_000;

const authorOf = (ctx) => ({ name: ctx.user?.name ?? 'Panel', email: ctx.user?.email ?? 'panel@campusglobal.local' });
const webHomeOf = (ctx) => ctx.config.content.webHome;

/** `{ alive, at, busy }`: alive when the builder wrote its heartbeat in the last 2 minutes. */
export function builderStatus(db, now = new Date()) {
  const at = getMeta(db, HEARTBEAT_KEY);
  const running = db.prepare("SELECT id, heartbeat_at FROM jobs WHERE status = 'running' ORDER BY id LIMIT 1").get();
  const last = [at, running?.heartbeat_at].filter(Boolean).sort().at(-1) ?? null;
  return { alive: Boolean(last) && now.getTime() - Date.parse(last) < STALE_MS, at: last, busyWith: running?.id ?? null, queued: db.prepare("SELECT COUNT(*) AS n FROM jobs WHERE status = 'queued'").get().n, paused: getMeta(db, 'builder_paused') === '1' };
}

const statusPill = (s) => `<span class="pill ${esc(s)}">${esc(JOB_STATUS_LABEL[s] ?? s)}</span>`;
const duration = (a, b) => {
  if (!a || !b) return '';
  const sec = Math.max(0, Math.round((Date.parse(b) - Date.parse(a)) / 1000));
  return sec < 60 ? `${sec} sn` : `${Math.floor(sec / 60)} dk ${sec % 60} sn`;
};

function builderLine(ctx) {
  const tz = ctx.config.jobs.timeZone;
  const b = builderStatus(ctx.db, ctx.now?.() ?? new Date());
  return `<div class="health"><span>Derleyici: <b class="${b.alive ? '' : 'warn'}">${b.alive ? (b.busyWith ? `çalışıyor (iş #${b.busyWith})` : 'hazır') : 'yanıt vermiyor'}</b>${b.at ? ` <span class="muted">(son sinyal ${esc(formatTime(b.at, tz))})</span>` : ''}</span><span>Sırada: <b>${b.queued}</b></span>${liveRelease(webHomeOf(ctx) ?? '') ? `<span>Canlı yayın: <b>${esc(liveRelease(webHomeOf(ctx)))}</b></span>` : ''}</div>
${b.paused ? '<p class="msg">Derleyici duraklatıldı: yeni işler sırada bekler. Açmak için <a href="/yonetim/ayarlar/">Ayarlar</a>.</p>' : ''}${b.alive ? '' : '<p class="msg">Derleyici servisinden sinyal yok: kaydedilen işler sırada bekler. Sunucuda <code>docker compose --profile full ps builder</code> ve <code>logs builder</code> ile bak (RUNBOOK.md).</p>'}`;
}

/** Where a job's target leads: the page editor, the engine run, or nowhere (a release). */
function targetHref(j) {
  if (j.type === 'rollback') return '#';
  if (String(j.target).startsWith('engine:')) {
    const id = String(j.target).slice(7);
    return /^[a-z0-9][a-z0-9-]*$/.test(id) && id !== 'yeni' && id !== 'konular' ? `/yonetim/yapay-zeka/calisma/${id}/` : '/yonetim/yapay-zeka/';
  }
  return `/yonetim/icerik/sayfa/?path=${encodeURIComponent(j.target)}`;
}

function jobsTable(jobs, tz) {
  if (!jobs.length) return '<div class="card">Henüz iş yok.</div>';
  return `<table><thead><tr><th>İş</th><th>Ne</th><th>Kim</th><th>Durum</th><th>Zaman</th></tr></thead><tbody>${jobs
    .map(
      (j) => `<tr><td data-l="İş"><a href="/yonetim/yayinlar/is/${j.id}/">#${j.id}</a></td>
<td data-l="Ne">${esc(JOB_TYPE_LABEL[j.type] ?? j.type)}${j.target ? ` <a href="${targetHref(j)}">${esc(j.target)}</a>` : ''}${j.error ? `<div class="muted warn">${esc(j.error.split('\n')[0].slice(0, 160))}</div>` : ''}</td>
<td data-l="Kim">${esc(j.author?.name ?? '-')}</td>
<td data-l="Durum">${statusPill(j.status)}${j.result?.release ? `<div class="muted">yayın ${esc(j.result.release)}</div>` : ''}</td>
<td data-l="Zaman">${esc(formatTime(j.createdAt, tz))}${j.finishedAt ? `<div class="muted">${esc(duration(j.startedAt, j.finishedAt))}</div>` : ''}</td></tr>`,
    )
    .join('')}</tbody></table>`;
}

function releasesPage(ctx, req) {
  const tz = ctx.config.jobs.timeZone;
  const url = new URL(req.url);
  const csrf = csrfField(ctx.session);
  const f = { status: JOB_STATUSES.includes(url.searchParams.get('durum') ?? '') ? url.searchParams.get('durum') : '', type: JOB_TYPES.includes(url.searchParams.get('tur') ?? '') ? url.searchParams.get('tur') : '' };
  const { total, jobs } = listJobs(ctx.db, { status: f.status || undefined, type: f.type || undefined, limit: 50 });
  const home = webHomeOf(ctx);
  const releases = home ? listReleases(home) : [];
  const msg = { sirada: 'İş sıraya alındı. Derleyici sırayla çalıştırır; durumu aşağıdan izle.', iptal: 'İş iptal edildi.' }[url.searchParams.get('m') ?? ''] ?? '';
  const body = `<h1>Yayınlar</h1>
${msg ? `<p class="msg ok">${esc(msg)}</p>` : ''}
${builderLine(ctx)}
<div class="actions" style="margin-bottom:1rem">
<form method="post" action="/yonetim/yayinlar/yeniden-derle/">${csrf}<button class="btn small">Şimdi yeniden derle</button></form>
<form method="post" action="/yonetim/yayinlar/eksik-tara/">${csrf}<button class="btn small ghost">Eksikleri yeniden tara</button></form>
</div>
<h2>Yayınlar (${releases.length})</h2>
${
  !home
    ? '<div class="card">WEB_HOME tanımlı değil: yayın listesi okunamıyor.</div>'
    : releases.length
      ? `<table><thead><tr><th>Yayın</th><th>Commit</th><th>Derleme</th><th>İşlem</th></tr></thead><tbody>${releases
          .map(
            (r) => `<tr><td data-l="Yayın"><b>${esc(r.release)}</b> ${r.live ? '<span class="pill live">canlı</span>' : ''}<div class="muted">${esc(r.info?.builtAt ? formatTime(r.info.builtAt, tz) : '')}</div></td>
<td data-l="Commit"><code>${esc(String(r.info?.commit ?? '-').slice(0, 10))}</code></td>
<td data-l="Derleme">${r.info?.totalMs ? `${Math.round(r.info.totalMs / 1000)} sn` : '-'}<div class="muted">${esc(r.info?.node ?? '')}</div></td>
<td data-l="İşlem">${r.live ? '' : `<form method="post" action="/yonetim/yayinlar/geri-don/">${csrf}<input type="hidden" name="yayin" value="${esc(r.release)}"><button class="btn small ghost">Bu yayına geri dön</button></form>`}</td></tr>`,
          )
          .join('')}</tbody></table>
<p class="muted">Geri dönüş yalnız canlı yayını değiştirir, içerik deposu aynı kalır: bir sonraki kayıt ya da derleme depodaki son hâli yeniden yayınlar. Bir sayfayı kalıcı geri almak için İçerik, sayfa, Geçmiş, "Bu sürüme dön".</p>`
      : '<div class="card">Henüz yayın yok.</div>'
}
<h2>İşler (${total})</h2>
<form class="filters" method="get" action="/yonetim/yayinlar/">
<label>Durum<select name="durum">${option('', 'Hepsi', f.status)}${JOB_STATUSES.map((s) => option(s, JOB_STATUS_LABEL[s] ?? s, f.status)).join('')}</select></label>
<label>Tür<select name="tur">${option('', 'Hepsi', f.type)}${JOB_TYPES.map((s) => option(s, JOB_TYPE_LABEL[s] ?? s, f.type)).join('')}</select></label>
<button class="btn">Filtrele</button></form>
${jobsTable(jobs, tz)}`;
  return html(200, layout(ctx, 'Yayınlar', body, { current: '/yonetim/yayinlar/' }));
}

function jobPage(ctx, req, id) {
  const tz = ctx.config.jobs.timeZone;
  const job = jobView(getJob(ctx.db, id), { withPayload: false });
  if (!job) return html(404, layout(ctx, 'Bulunamadı', '<div class="card">İş bulunamadı.</div>'));
  const live = job.status === 'queued' || job.status === 'running';
  const r = job.result ?? {};
  const facts = [
    r.commit ? `Commit: <code>${esc(r.commit.slice(0, 10))}</code>` : '',
    r.release ? `Yayın: <b>${esc(r.release)}</b>${r.previous ? ` (önceki ${esc(r.previous)})` : ''}` : '',
    r.revertedBy ? `Geri alındı: <code>${esc(r.revertedBy.slice(0, 10))}</code>` : '',
    r.registerId ? `Kayıt: <b>${esc(r.registerId)}</b>` : '',
    r.insights ? `Eksik taraması: ${esc(r.insights)}` : '',
    r.indexNow ? `IndexNow: ${esc(r.indexNow)}` : '',
  ].filter(Boolean);
  const hints = [
    r.webServerReloadNeeded ? 'Yönlendirme veya başlık ayarları değişti: sunucuda Caddy yeniden yüklenmeli (RUNBOOK.md, "Caddy ayarını yeniden yükle").' : '',
    r.appRestartNeeded ? 'Uygulama kodu değişti: yeni kod uygulama yeniden başlatılınca devreye girer (RUNBOOK.md, "Uygulamayı yeniden başlat").' : '',
  ].filter(Boolean);
  const isAdmin = ADMIN.includes(ctx.user?.role);
  const body = `<p class="muted">${isAdmin ? '<a href="/yonetim/yayinlar/">Yayınlar</a> / ' : ''}İş #${job.id}</p>
<h1>${esc(JOB_TYPE_LABEL[job.type] ?? job.type)} ${job.target ? esc(job.target) : ''}</h1>
<div class="health"><span>Durum: ${statusPill(job.status)}</span><span>Kim: <b>${esc(job.author?.name ?? '-')}</b></span><span>Sıraya giriş: <b>${esc(formatTime(job.createdAt, tz))}</b></span>${job.startedAt ? `<span>Başlangıç: <b>${esc(formatTime(job.startedAt, tz))}</b></span>` : ''}${job.finishedAt ? `<span>Süre: <b>${esc(duration(job.startedAt ?? job.createdAt, job.finishedAt))}</b></span>` : ''}</div>
${live ? '<p class="msg">İş sürüyor; bu sayfa 5 saniyede bir yenilenir.</p>' : ''}
${job.status === 'done' ? `<p class="msg ok">Tamamlandı.${r.release ? ' Yeni yayın canlıda.' : ''}${r.noChange ? ' Değişiklik yoktu.' : ''}</p>` : ''}
${job.status === 'failed' ? `<div class="msg err"><b>Başarısız.</b> ${r.revertedBy || /live release is unchanged/.test(job.error ?? '') ? 'Değişiklik geri alındı, canlı site değişmedi. ' : ''}<pre>${esc(job.error ?? '')}</pre></div>` : ''}
${hints.map((h) => `<p class="msg">${esc(h)}</p>`).join('')}
${facts.length ? `<div class="card" style="margin-bottom:1rem">${facts.join('<br>')}</div>` : ''}
${job.gateLines?.length ? `<h2>Geçmeyen kontrol satırları</h2><pre class="log">${esc(job.gateLines.join('\n'))}</pre>` : ''}
${job.target && job.type !== 'rollback' ? `<p><a class="btn ghost small" href="${targetHref(job)}">${String(job.target).startsWith('engine:') ? 'Çalışmaya dön' : 'Sayfaya dön'}</a></p>` : ''}
${job.status === 'queued' && isAdmin ? `<form method="post" action="/yonetim/yayinlar/is/${job.id}/iptal/">${csrfField(ctx.session)}<button class="btn small ghost">Sıradan çıkar</button></form>` : ''}
<h2>Kayıt (son 200 satır)</h2><pre class="log">${esc(job.log || '(henüz yok)')}</pre>`;
  return html(200, layout(ctx, `İş #${job.id}`, body, { current: isAdmin ? '/yonetim/yayinlar/' : '', head: live ? '<meta http-equiv="refresh" content="5">' : '' }));
}

function queueRollback(ctx, release) {
  const home = webHomeOf(ctx);
  if (!RELEASE_RE.test(release) || !listReleases(home).some((r) => r.release === release)) return null;
  return enqueueJob(ctx.db, { type: 'rollback', target: release, author: authorOf(ctx), payload: { release }, now: ctx.now?.() ?? new Date() });
}

const idOf = (match) => Number.parseInt(match[1], 10);

export default {
  id: 'yayinlar',
  nav: [{ href: '/yonetim/yayinlar/', label: 'Yayınlar', roles: ADMIN }],
  routes: [
    { method: 'GET', path: /^\/yonetim\/yayinlar\/?$/, roles: ADMIN, handler: (ctx, req) => releasesPage(ctx, req) },
    { method: 'GET', path: /^\/yonetim\/yayinlar\/is\/(\d+)\/?$/, roles: READ, handler: (ctx, req, _s, m) => jobPage(ctx, req, idOf(m)) },
    {
      method: 'POST',
      path: /^\/yonetim\/yayinlar\/is\/(\d+)\/iptal\/$/,
      roles: ADMIN,
      handler(ctx, _req, _s, m) {
        cancelJob(ctx.db, idOf(m), ctx.now?.() ?? new Date());
        return redirect('/yonetim/yayinlar/?m=iptal');
      },
    },
    {
      method: 'POST',
      path: '/yonetim/yayinlar/geri-don/',
      roles: ADMIN,
      handler(ctx, req) {
        const id = queueRollback(ctx, formOf(req).get('yayin') ?? '');
        return id ? redirect(`/yonetim/yayinlar/is/${id}/`) : redirect('/yonetim/yayinlar/');
      },
    },
    {
      method: 'POST',
      path: '/yonetim/yayinlar/yeniden-derle/',
      roles: ADMIN,
      handler(ctx) {
        const id = enqueueJob(ctx.db, { type: 'rebuild', author: authorOf(ctx), now: ctx.now?.() ?? new Date() });
        return redirect(`/yonetim/yayinlar/is/${id}/`);
      },
    },
    {
      method: 'POST',
      path: '/yonetim/yayinlar/eksik-tara/',
      roles: ['admin', 'editor'],
      handler(ctx) {
        const id = enqueueJob(ctx.db, { type: 'insights', author: authorOf(ctx), now: ctx.now?.() ?? new Date() });
        return redirect(`/yonetim/yayinlar/is/${id}/`);
      },
    },
    // ---- API ----
    {
      method: 'GET',
      path: '/yonetim/api/v1/isler',
      roles: READ,
      handler(ctx, req) {
        const s = new URL(req.url).searchParams;
        const limit = Math.min(200, Math.max(1, Number.parseInt(s.get('limit') ?? '', 10) || 50));
        const offset = Math.max(0, Number.parseInt(s.get('offset') ?? '', 10) || 0);
        const status = JOB_STATUSES.includes(s.get('status') ?? '') ? s.get('status') : undefined;
        const type = JOB_TYPES.includes(s.get('type') ?? '') ? s.get('type') : undefined;
        const { total, jobs } = listJobs(ctx.db, { status, type, target: s.get('target') || undefined, limit, offset });
        return json(200, { ok: true, total, limit, offset, builder: builderStatus(ctx.db, ctx.now?.() ?? new Date()), jobs });
      },
    },
    {
      method: 'GET',
      path: /^\/yonetim\/api\/v1\/isler\/(\d+)$/,
      roles: READ,
      handler(ctx, _req, _s, m) {
        const job = jobView(getJob(ctx.db, idOf(m)));
        return job ? json(200, { ok: true, job }) : apiError(404, 'not_found');
      },
    },
    {
      method: 'POST',
      path: /^\/yonetim\/api\/v1\/isler\/(\d+)\/iptal$/,
      roles: ADMIN,
      handler(ctx, _req, _s, m) {
        return cancelJob(ctx.db, idOf(m), ctx.now?.() ?? new Date()) ? json(200, { ok: true }) : apiError(409, 'not_queued', 'only a queued job can be cancelled');
      },
    },
    {
      method: 'GET',
      path: '/yonetim/api/v1/yayinlar',
      roles: ADMIN,
      handler(ctx) {
        const home = webHomeOf(ctx);
        return json(200, { ok: true, live: home ? liveRelease(home) : null, releases: home ? listReleases(home) : [], builder: builderStatus(ctx.db, ctx.now?.() ?? new Date()) });
      },
    },
    {
      method: 'POST',
      path: '/yonetim/api/v1/yayinlar/geri-don',
      roles: ADMIN,
      handler(ctx, req) {
        const id = queueRollback(ctx, String((jsonOf(req) ?? {}).release ?? ''));
        return id ? json(202, { ok: true, job: { id, url: `/yonetim/api/v1/isler/${id}` } }) : apiError(404, 'unknown_release');
      },
    },
    {
      method: 'POST',
      path: '/yonetim/api/v1/yayinlar/yeniden-derle',
      roles: ADMIN,
      handler(ctx) {
        const id = enqueueJob(ctx.db, { type: 'rebuild', author: authorOf(ctx), now: ctx.now?.() ?? new Date() });
        return json(202, { ok: true, job: { id, url: `/yonetim/api/v1/isler/${id}` } });
      },
    },
    {
      method: 'POST',
      path: '/yonetim/api/v1/yayinlar/eksik-tara',
      roles: ['admin', 'editor'],
      handler(ctx) {
        const id = enqueueJob(ctx.db, { type: 'insights', author: authorOf(ctx), now: ctx.now?.() ?? new Date() });
        return json(202, { ok: true, job: { id, url: `/yonetim/api/v1/isler/${id}` } });
      },
    },
  ],
};

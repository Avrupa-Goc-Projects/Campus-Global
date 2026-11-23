// "Ayarlar" (admin): the health of this server's configuration in one place (environment, leads, e-mail, Analytics,
// Turnstile, backups, IndexNow, Search Console, figure watcher, builder, disk, accounts), read from the running config
// and never showing a secret (only "set" or "empty"). Three safe switches, stored in the `meta` table so they need no
// .env edit and no restart: pause the builder queue, pause the weekly figure watcher's scheduled runs, mark Search
// Console as verified. Everything else changes in deploy/.env (README-KURULUM.md). JSON API: /yonetim/api/v1/ayarlar.
import { existsSync, statfsSync, statSync } from 'node:fs';
import { forwardTargets } from '../config.mjs';
import { audit, getMeta, setMeta } from '../db.mjs';
import { liveRelease } from '../builder/releases.mjs';
import { builderStatus } from './yayinlar.mjs';
import { csrfField, esc, formatBytes, formatTime, formOf, html, json, jsonOf, layout, apiError, redirect } from './ui.mjs';

const ADMIN = ['admin'];

/** The switches: meta key, label and what it does. */
export const TOGGLES = {
  builder_paused: { label: 'Derleyiciyi duraklat', help: 'Sıradaki işler bekler, çalışan iş biter. Sunucu bakımı ya da toplu düzeltme öncesi.' },
  watch_paused: { label: 'Rakam bekçisinin haftalık turunu duraklat', help: 'Zamanlanmış kontrol atlanır; Rakamlar ekranındaki "Şimdi kontrol et" yine çalışır.' },
  search_console_verified: { label: 'Search Console doğrulandı', help: 'Alan adını Search Console’da doğrulayıp site haritasını gönderdiysen aç; Eksikler listesindeki uyarı kalkar.' },
};
export const toggleOn = (db, key) => getMeta(db, key) === '1';

const set = (v) => String(v ?? '').trim() !== '';
const freeBytes = (dir) => {
  if (!dir) return null;
  try {
    const s = statfsSync(dir);
    return s.bavail * s.bsize;
  } catch {
    return null;
  }
};
const sizeOf = (file) => {
  try {
    return statSync(file).size;
  } catch {
    return null;
  }
};
const mtimeOf = (file) => {
  try {
    return statSync(file).mtime.toISOString();
  } catch {
    return null;
  }
};

/**
 * The checks: `[{ group, rows: [{ label, value, state: 'ok'|'warn'|'off'|'info', note? }] }]`. Values are never secrets.
 */
export function settingsModel(ctx) {
  const { db, config } = ctx;
  const env = ctx.env ?? process.env;
  const now = ctx.now?.() ?? new Date();
  const row = (label, value, state = 'info', note = '') => ({ label, value: String(value), state, note });
  const targets = forwardTargets(config);
  const mail = config.mail;
  const tsKey = set(env.PUBLIC_TURNSTILE_SITE_KEY);
  const tsSecret = set(config.lead.turnstileSecret);
  const backupKey = config.jobs.backupPublicKeyFile;
  const backupLast = getMeta(db, 'backup_last');
  const backupOld = backupLast && now.getTime() - Date.parse(backupLast) > 36 * 3_600_000;
  const b = builderStatus(db, now);
  const dataFree = freeBytes(config.dataDir);
  const webFree = freeBytes(config.content.webHome);
  const minFree = config.jobs.minFreeDiskMb * 1e6;
  const users = db.prepare('SELECT COUNT(*) AS n, SUM(disabled = 0) AS active, SUM(role = \'admin\' AND disabled = 0) AS admins FROM users').get();
  const tokens = db.prepare('SELECT COUNT(*) AS n FROM api_tokens WHERE revoked_at IS NULL').get().n;
  const insightsAt = mtimeOf(config.content.insightsFile);
  const watchNext = getMeta(db, 'watch_next_at');
  const lastWatch = db.prepare('SELECT status, finished_at FROM watch_runs ORDER BY id DESC LIMIT 1').get();
  const gsc = toggleOn(db, 'search_console_verified') || ['1', 'true', 'yes', 'on', 'evet'].includes(String(env.SEARCH_CONSOLE_VERIFIED ?? '').toLowerCase());
  return [
    {
      group: 'Ortam',
      rows: [
        row('Ortam (DEPLOY_ENV)', config.deployEnv, config.deployEnv === 'production' ? 'ok' : 'warn', config.deployEnv === 'production' ? '' : 'Canlı sunucuda production olmalı.'),
        row('Site adresi (PUBLIC_URL)', config.publicUrl),
        row('Saat dilimi', config.jobs.timeZone),
        row('Zamanlanmış işler (JOBS_ENABLED)', config.jobs.enabled ? 'açık' : 'kapalı', config.jobs.enabled ? 'ok' : 'warn', config.jobs.enabled ? '' : 'İletim, KVKK silme, yedek ve rakam bekçisi çalışmaz.'),
      ],
    },
    {
      group: 'Başvurular',
      rows: [
        row('Başvuru modu (LEAD_MODE)', config.lead.mode),
        row('İletim hedefleri', targets.length ? targets.join(', ') : 'yok (yalnız panel)', targets.length ? 'ok' : 'warn'),
        row('Turnstile (bot koruması)', tsKey && tsSecret ? 'açık' : tsKey || tsSecret ? 'yarım ayarlı' : 'kapalı', tsKey && tsSecret ? 'ok' : tsKey || tsSecret ? 'warn' : 'off', tsKey !== tsSecret ? 'Site anahtarı ve gizli anahtar birlikte dolu olmalı, yoksa formlar çalışmaz.' : ''),
        row('Hız sınırı', `${config.lead.rateLimit} başvuru / ${config.lead.rateWindowSec} sn / IP`),
        row('Saklama süresi (RETENTION_DAYS)', `${config.jobs.retentionDays} gün`),
      ],
    },
    {
      group: 'E-posta',
      rows: [
        row('Gönderim (MAIL_TRANSPORT)', mail.transport, mail.transport === 'smtp' ? 'ok' : 'warn', mail.transport === 'smtp' ? '' : 'Yeni başvuru e-postası ve uyarılar gitmez.'),
        row('SMTP sunucusu', set(mail.host) ? 'tanımlı' : 'boş', set(mail.host) ? 'ok' : mail.transport === 'smtp' ? 'warn' : 'off'),
        row('SMTP kullanıcı / şifre', set(mail.user) && set(mail.pass) ? 'tanımlı' : 'boş', set(mail.user) && set(mail.pass) ? 'ok' : 'off'),
        row('Gönderen (MAIL_FROM)', mail.from),
        row('Ofis adresi (OFFICE_EMAIL)', mail.officeTo.length ? `${mail.officeTo.length} adres` : 'boş', mail.officeTo.length ? 'ok' : 'warn'),
        row('Uyarı adresi (ALERT_EMAIL)', mail.alertTo.length ? `${mail.alertTo.length} adres` : 'boş', mail.alertTo.length ? 'ok' : 'warn'),
      ],
    },
    {
      group: 'Ölçüm ve arama',
      rows: [
        row('Google Analytics (PUBLIC_GA_ID)', set(env.PUBLIC_GA_ID) ? env.PUBLIC_GA_ID : 'boş', set(env.PUBLIC_GA_ID) ? 'ok' : 'warn', 'Değer sayfalara derlenir; değişince yeni yayın gerekir.'),
        row('Microsoft Clarity (PUBLIC_CLARITY_ID)', set(env.PUBLIC_CLARITY_ID) ? env.PUBLIC_CLARITY_ID : 'boş', set(env.PUBLIC_CLARITY_ID) ? 'ok' : 'warn', 'Değer sayfalara derlenir; değişince yeni yayın gerekir.'),
        row('IndexNow (INDEXNOW_KEY)', set(config.builder.indexNowKey) ? 'tanımlı' : 'boş', set(config.builder.indexNowKey) ? 'ok' : 'off'),
        row('Search Console', gsc ? 'doğrulandı' : 'işaretlenmedi', gsc ? 'ok' : 'warn'),
      ],
    },
    {
      group: 'Yedek',
      rows: [
        row('Açık anahtar (BACKUP_PUBLIC_KEY_FILE)', !backupKey ? 'boş' : existsSync(backupKey) ? 'var' : 'dosya bulunamadı', backupKey && existsSync(backupKey) ? 'ok' : 'warn', backupKey ? '' : 'Gece yedeği alınmıyor.'),
        row('Son yedek', backupLast ? formatTime(backupLast, config.jobs.timeZone) : 'hiç', backupLast && !backupOld ? 'ok' : 'warn', backupOld ? '36 saatten eski.' : ''),
        row('Saat ve saklanan', `${String(config.jobs.backupHour).padStart(2, '0')}:00, son ${config.jobs.backupKeep} yedek`),
      ],
    },
    {
      group: 'Rakam bekçisi',
      rows: [
        row('Haftalık tur (WATCH_CRON)', config.watch.enabled ? config.watch.cron : 'kapalı', config.watch.enabled ? (toggleOn(db, 'watch_paused') ? 'warn' : 'ok') : 'off', toggleOn(db, 'watch_paused') ? 'Duraklatıldı (aşağıda).' : ''),
        row('Sıradaki tur', watchNext ? formatTime(watchNext, config.jobs.timeZone) : '-'),
        row('Son tur', lastWatch ? `${lastWatch.status}, ${formatTime(lastWatch.finished_at, config.jobs.timeZone)}` : 'hiç'),
      ],
    },
    {
      group: 'Derleyici ve içerik',
      rows: [
        row('Derleyici', b.alive ? (b.busyWith ? `çalışıyor (iş #${b.busyWith})` : 'hazır') : 'yanıt vermiyor', b.alive ? (toggleOn(db, 'builder_paused') ? 'warn' : 'ok') : 'warn', toggleOn(db, 'builder_paused') ? 'Duraklatıldı: işler sırada bekliyor.' : b.at ? `son sinyal ${formatTime(b.at, config.jobs.timeZone)}` : ''),
        row('Sıradaki iş', b.queued),
        row('Canlı yayın', liveRelease(config.content.webHome ?? '') ?? 'yok', liveRelease(config.content.webHome ?? '') ? 'ok' : 'warn'),
        row('Depo (REPO_DIR)', config.content.repoDir ? 'bağlı' : 'tanımsız', config.content.repoDir ? 'ok' : 'warn', config.content.repoDir ? '' : 'İçerik düzenleme kapalı.'),
        row('Eksikler taraması', insightsAt ? formatTime(insightsAt, config.jobs.timeZone) : 'hiç', insightsAt ? 'ok' : 'off'),
      ],
    },
    {
      group: 'Disk ve veritabanı',
      rows: [
        row('Boş disk (veri)', dataFree === null ? '-' : formatBytes(dataFree), dataFree !== null && dataFree < minFree ? 'warn' : 'ok', `En az ${config.jobs.minFreeDiskMb} MB (MIN_FREE_DISK_MB).`),
        row('Boş disk (yayınlar)', webFree === null ? '-' : formatBytes(webFree), webFree !== null && webFree < config.builder.minFreeMb * 1e6 ? 'warn' : 'ok', `Derleme için en az ${config.builder.minFreeMb} MB (BUILDER_MIN_FREE_MB).`),
        row('Veritabanı', sizeOf(config.dbFile) === null ? '-' : formatBytes(sizeOf(config.dbFile))),
      ],
    },
    {
      group: 'Hesaplar',
      rows: [
        row('Kullanıcı', `${users.active ?? 0} etkin / ${users.n} toplam, ${users.admins ?? 0} yönetici`, (users.admins ?? 0) > 0 ? 'ok' : 'warn'),
        row('Etkin API anahtarı', tokens),
        row('Oturum süresi', `${config.panel.sessionHours} saat`),
        row('Giriş kilidi', `${config.panel.maxLoginFailures} hatalı denemede ${config.panel.lockMinutes} dk`),
      ],
    },
  ];
}

const STATE = { ok: ['done', 'tamam'], warn: ['failed', 'bak'], off: ['queued', 'kapalı'], info: ['', ''] };

function settingsPage(ctx, req) {
  const url = new URL(req.url);
  const m = url.searchParams.get('m');
  const csrf = csrfField(ctx.session);
  const groups = settingsModel(ctx)
    .map(
      (g) => `<h2>${esc(g.group)}</h2><table><tbody>${g.rows
        .map((r) => `<tr><td data-l="Ayar" style="width:40%">${esc(r.label)}</td><td data-l="Durum"><b>${esc(r.value)}</b>${STATE[r.state][0] ? ` <span class="pill ${STATE[r.state][0]}">${STATE[r.state][1]}</span>` : ''}${r.note ? `<div class="muted">${esc(r.note)}</div>` : ''}</td></tr>`)
        .join('')}</tbody></table>`,
    )
    .join('');
  const toggles = Object.entries(TOGGLES)
    .map(([key, t]) => {
      const on = toggleOn(ctx.db, key);
      return `<form method="post" action="/yonetim/ayarlar/anahtar/" class="card row" style="margin-bottom:.5rem;justify-content:space-between">${csrf}<input type="hidden" name="key" value="${key}"><input type="hidden" name="value" value="${on ? '0' : '1'}">
<div style="flex:1 1 16rem"><b>${esc(t.label)}</b>: ${on ? '<span class="pill live">açık</span>' : '<span class="pill">kapalı</span>'}<div class="muted">${esc(t.help)}</div></div><button class="btn small${on ? ' ghost' : ''}">${on ? 'Kapat' : 'Aç'}</button></form>`;
    })
    .join('');
  const body = `<h1>Ayarlar</h1>
${m === 'ok' ? '<p class="msg ok">Kaydedildi.</p>' : ''}
<p class="muted">Sunucunun ayarları burada yalnız okunur; gizli değerler (şifreler, anahtarlar) hiç gösterilmez. Değiştirmek için sunucuda <code>deploy/.env</code> dosyası ve uygulamayı yeniden başlatma (README-KURULUM.md). Aşağıdaki üç anahtar .env gerektirmez.</p>
<h2>Anahtarlar</h2>${toggles}${groups}`;
  return html(200, layout(ctx, 'Ayarlar', body, { current: '/yonetim/ayarlar/' }));
}

function setToggle(ctx, key, value) {
  if (!Object.hasOwn(TOGGLES, key)) return false;
  setMeta(ctx.db, key, value ? '1' : '0');
  audit(ctx.db, 'setting', JSON.stringify({ key, value: Boolean(value) }));
  return true;
}

export default {
  id: 'ayarlar',
  nav: [{ href: '/yonetim/ayarlar/', label: 'Ayarlar', roles: ADMIN }],
  routes: [
    { method: 'GET', path: /^\/yonetim\/ayarlar\/?$/, roles: ADMIN, handler: (ctx, req) => settingsPage(ctx, req) },
    {
      method: 'POST',
      path: '/yonetim/ayarlar/anahtar/',
      roles: ADMIN,
      handler(ctx, req) {
        const f = formOf(req);
        if (!setToggle(ctx, f.get('key') ?? '', f.get('value') === '1')) return html(400, layout(ctx, 'Ayarlar', '<div class="card">Bilinmeyen ayar.</div>'));
        return redirect('/yonetim/ayarlar/?m=ok');
      },
    },
    {
      method: 'GET',
      path: '/yonetim/api/v1/ayarlar',
      roles: ADMIN,
      handler: (ctx) => json(200, { ok: true, toggles: Object.fromEntries(Object.keys(TOGGLES).map((k) => [k, toggleOn(ctx.db, k)])), groups: settingsModel(ctx) }),
    },
    {
      method: 'POST',
      path: '/yonetim/api/v1/ayarlar',
      roles: ADMIN,
      handler(ctx, req) {
        const b = jsonOf(req) ?? {};
        if (!Object.hasOwn(TOGGLES, b.key) || typeof b.value !== 'boolean') return apiError(400, 'bad_toggle', `key: ${Object.keys(TOGGLES).join(', ')}; value: true or false`);
        setToggle(ctx, b.key, b.value);
        return json(200, { ok: true, key: b.key, value: b.value });
      },
    },
  ],
};

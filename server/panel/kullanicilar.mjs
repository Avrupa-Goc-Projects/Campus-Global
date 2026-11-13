// "Kullanıcılar" (admin): panel accounts (name, e-mail, role, disabled, last login) and API tokens, plus "Hesabım"
// for everyone (change your own password). New accounts and password resets get a generated one-time password that
// is shown once; the person must pick their own at the next login. Tokens are shown once and stored hashed
// (server/users.mjs). Managing accounts and tokens needs a logged-in session: an API token cannot mint tokens.
// JSON API: /yonetim/api/v1/kullanicilar, /yonetim/api/v1/anahtarlar, /yonetim/api/v1/hesabim/sifre.
import { deleteUserSessions, verifyPassword } from '../auth.mjs';
import { audit } from '../db.mjs';
import {
  createToken,
  createUser,
  generatePassword,
  getToken,
  getUser,
  listTokens,
  listUsers,
  lockoutProblem,
  publicToken,
  publicUser,
  revokeToken,
  ROLE_LABELS,
  ROLES,
  setPassword,
  updateUser,
  userProblems,
} from '../users.mjs';
import { apiError, csrfField, esc, formatTime, formOf, html, json, jsonOf, layout, option } from './ui.mjs';

const ADMIN = ['admin'];
const ALL = ['admin', 'editor', 'viewer'];
const ROLE_HELP = {
  admin: 'her şey: başvurular, kullanıcılar, yayına geri dönüş, ayarlar',
  editor: 'içerik düzenleme ve yayın, eksikler, rakam işaretleri',
  viewer: 'yalnız okuma',
};
const nowOf = (ctx) => ctx.now?.() ?? new Date();
const roleOptions = (selected) => ROLES.map((r) => option(r, ROLE_LABELS[r], selected)).join('');

// ---- Kullanıcılar ----------------------------------------------------------------------------------------------

function usersPage(ctx, { message = '', error = '', secret = null, values = {}, status = 200 } = {}) {
  const tz = ctx.config.jobs.timeZone;
  const csrf = csrfField(ctx.session);
  const users = listUsers(ctx.db);
  const tokens = listTokens(ctx.db);
  const userRows = users
    .map((u) => {
      const self = u.id === ctx.user.id;
      const actions = self
        ? '<span class="muted">sen</span>'
        : `<form method="post" action="/yonetim/kullanicilar/guncelle/" class="row">${csrf}<input type="hidden" name="id" value="${u.id}">
<select name="role" aria-label="Rol">${roleOptions(u.role)}</select><button class="btn small ghost" name="islem" value="rol">Rolü kaydet</button>
<button class="btn small ghost" name="islem" value="sifre">Şifre sıfırla</button>
${u.disabled ? '<button class="btn small" name="islem" value="ac">Aç</button>' : '<button class="btn small danger ghost" name="islem" value="kapat">Kapat</button>'}</form>`;
      return `<tr><td data-l="Kişi"><b>${esc(u.name)}</b><div class="muted">${esc(u.email)}</div></td>
<td data-l="Rol">${esc(ROLE_LABELS[u.role] ?? u.role)}${u.disabled ? ' <span class="pill changed">kapalı</span>' : ''}${u.must_change ? ' <span class="pill new">geçici şifre</span>' : ''}</td>
<td data-l="Son giriş">${esc(formatTime(u.last_login_at, tz))}</td><td data-l="İşlem">${actions}</td></tr>`;
    })
    .join('');
  const tokenRows = tokens
    .map(
      (t) => `<tr><td data-l="Ad"><b>${esc(t.name)}</b><div class="muted">${esc(t.prefix)}...</div></td><td data-l="Rol">${esc(ROLE_LABELS[t.role] ?? t.role)}</td>
<td data-l="Son kullanım">${esc(formatTime(t.last_used_at, tz))}<div class="muted">açan: ${esc(t.created_by ?? '-')}, ${esc(formatTime(t.created_at, tz))}</div></td>
<td data-l="İşlem">${t.revoked_at ? `<span class="pill">iptal ${esc(formatTime(t.revoked_at, tz))}</span>` : `<form method="post" action="/yonetim/anahtarlar/iptal/">${csrf}<input type="hidden" name="id" value="${t.id}"><button class="btn small danger ghost">İptal et</button></form>`}</td></tr>`,
    )
    .join('');
  const body = `<h1>Kullanıcılar</h1>
${message ? `<p class="msg ok">${esc(message)}</p>` : ''}${error ? `<p class="msg err">${esc(error)}</p>` : ''}
${secret ? `<div class="card" style="margin-bottom:1rem"><b>${esc(secret.label)}</b><p class="secret">${esc(secret.value)}</p><p class="muted">${esc(secret.note)}</p></div>` : ''}
<table><thead><tr><th>Kişi</th><th>Rol</th><th>Son giriş</th><th>İşlem</th></tr></thead><tbody>${userRows}</tbody></table>
<details${values.name || values.email ? ' open' : ''}><summary>Kullanıcı ekle</summary>
<form method="post" action="/yonetim/kullanicilar/ekle/" class="card" style="margin-top:.5rem">${csrf}
<div class="filters"><label>Ad<input name="name" value="${esc(values.name ?? '')}" required maxlength="80"></label>
<label>E-posta<input type="email" name="email" value="${esc(values.email ?? '')}" required></label>
<label>Rol<select name="role">${roleOptions(values.role ?? 'editor')}</select></label></div>
<p class="muted">Yönetici: ${ROLE_HELP.admin}. Editör: ${ROLE_HELP.editor}. İzleyici: ${ROLE_HELP.viewer}.</p>
<p class="muted">Bir kerelik şifre üretilir ve yalnız şimdi gösterilir; kişi ilk girişte kendi şifresini seçer.</p>
<button class="btn">Ekle</button></form></details>
<h2>API anahtarları</h2>
<p class="muted">Başka bir panel ya da betik <code>/yonetim/api/v1/</code> uçlarını bu anahtarla kullanır (<code>Authorization: Bearer ...</code>, belge: docs/PANEL-API.md). Anahtar yalnız oluşturulunca bir kez görünür.</p>
${tokens.length ? `<table><thead><tr><th>Ad</th><th>Rol</th><th>Son kullanım</th><th>İşlem</th></tr></thead><tbody>${tokenRows}</tbody></table>` : '<div class="card">Henüz anahtar yok.</div>'}
<details><summary>Anahtar oluştur</summary>
<form method="post" action="/yonetim/anahtarlar/ekle/" class="card" style="margin-top:.5rem">${csrf}
<div class="filters"><label>Ad (nerede kullanılacak)<input name="name" required maxlength="80" placeholder="Ör. yeni panel"></label>
<label>Rol<select name="role">${roleOptions('viewer')}</select></label></div><button class="btn">Oluştur</button></form></details>`;
  return html(status, layout(ctx, 'Kullanıcılar', body, { current: '/yonetim/kullanicilar/' }));
}

/** Applies one admin action to a user. Returns `{ error }` or `{ message, secret? }`. */
function changeUser(ctx, id, { islem, role }) {
  const row = getUser(ctx.db, id);
  if (!row) return { error: 'Kullanıcı bulunamadı.', status: 404 };
  if (row.id === ctx.user.id) return { error: 'Kendi hesabını burada değiştiremezsin (Hesabım).', status: 422 };
  const at = nowOf(ctx);
  if (islem === 'rol') {
    if (!ROLES.includes(role)) return { error: 'Bilinmeyen rol.', status: 422 };
    if (role === row.role) return { message: 'Rol aynı, bir şey değişmedi.' };
    const lock = lockoutProblem(ctx.db, row, { role });
    if (lock) return { error: lock, status: 422 };
    updateUser(ctx.db, id, { role }, at);
    deleteUserSessions(ctx.db, id);
    audit(ctx.db, 'user_role', JSON.stringify({ user: row.email, from: row.role, to: role }), at);
    return { message: `${row.name}: rol ${ROLE_LABELS[role]} oldu.` };
  }
  if (islem === 'kapat' || islem === 'ac') {
    const disabled = islem === 'kapat';
    const lock = disabled ? lockoutProblem(ctx.db, row, { disabled }) : null;
    if (lock) return { error: lock, status: 422 };
    updateUser(ctx.db, id, { disabled }, at);
    if (disabled) deleteUserSessions(ctx.db, id);
    audit(ctx.db, disabled ? 'user_disable' : 'user_enable', JSON.stringify({ user: row.email }), at);
    return { message: `${row.name}: hesap ${disabled ? 'kapatıldı' : 'açıldı'}.` };
  }
  if (islem === 'sifre') {
    const password = generatePassword();
    setPassword(ctx.db, id, password, { mustChange: true, now: at });
    deleteUserSessions(ctx.db, id);
    audit(ctx.db, 'user_password_reset', JSON.stringify({ user: row.email }), at);
    return { message: `${row.name}: şifre sıfırlandı.`, password, user: row, secret: { label: `${row.name} için bir kerelik şifre`, value: password, note: `Kişiye güvenli bir yoldan ilet (${row.email}). İlk girişte kendi şifresini seçecek. Bu şifre bir daha gösterilmez.` } };
  }
  return { error: 'Bilinmeyen işlem.', status: 400 };
}

function addUser(ctx, values) {
  const v = { name: String(values.name ?? '').trim(), email: String(values.email ?? '').trim().toLowerCase(), role: String(values.role ?? '') };
  const errors = userProblems(ctx.db, v);
  if (errors.length) return { errors, values: v };
  const { user, password } = createUser(ctx.db, v, nowOf(ctx));
  audit(ctx.db, 'user_add', JSON.stringify({ user: user.email, role: user.role }), nowOf(ctx));
  return { user, password };
}

function addToken(ctx, values) {
  const name = String(values.name ?? '').trim();
  const role = String(values.role ?? '');
  const errors = [];
  if (!name || name.length > 80) errors.push({ field: 'name', message: 'Ad 1-80 karakter olmalı.' });
  if (!ROLES.includes(role)) errors.push({ field: 'role', message: 'Bilinmeyen rol.' });
  if (errors.length) return { errors };
  const { token, row } = createToken(ctx.db, { name, role, createdBy: ctx.user.email }, nowOf(ctx));
  audit(ctx.db, 'token_add', JSON.stringify({ id: row.id, name, role }), nowOf(ctx));
  return { token, row };
}

// ---- Hesabım ---------------------------------------------------------------------------------------------------

function accountPage(ctx, { message = '', errors = [], status = 200 } = {}) {
  const u = getUser(ctx.db, ctx.user.id);
  const body = `<h1>Hesabım</h1>
${u.must_change ? '<p class="msg">Bir kerelik şifreyle girdin. Devam etmeden önce kendi şifreni seç.</p>' : ''}
${message ? `<p class="msg ok">${esc(message)}</p>` : ''}${errors.length ? `<div class="msg err"><ul class="errs">${errors.map((e) => `<li>${esc(e.message)}</li>`).join('')}</ul></div>` : ''}
<div class="health"><span>Ad: <b>${esc(u.name)}</b></span><span>E-posta: <b>${esc(u.email)}</b></span><span>Rol: <b>${esc(ROLE_LABELS[u.role])}</b></span></div>
<form method="post" action="/yonetim/hesabim/" class="card" style="max-width:28rem">${csrfField(ctx.session)}
<h2 style="margin-top:0">Şifre değiştir</h2>
<div class="field"><label>Şu anki şifre<input type="password" name="current" autocomplete="current-password" required></label></div>
<div class="field"><label>Yeni şifre (en az 10 karakter)<input type="password" name="new" autocomplete="new-password" minlength="10" required></label></div>
<div class="field"><label>Yeni şifre (tekrar)<input type="password" name="repeat" autocomplete="new-password" minlength="10" required></label></div>
<button class="btn">Şifreyi değiştir</button></form>`;
  return html(status, layout(ctx, 'Hesabım', body, { current: '/yonetim/hesabim/' }));
}

/** Own password change: `{ errors }` or `{ ok: true }`. Other sessions of the person end. */
function changeOwnPassword(ctx, { current, next, repeat = next }) {
  const row = getUser(ctx.db, ctx.user.id);
  const errors = [];
  if (!verifyPassword(String(current ?? ''), row.password_hash)) errors.push({ field: 'current', message: 'Şu anki şifre yanlış.' });
  if (String(next ?? '').length < 10) errors.push({ field: 'new', message: 'Yeni şifre en az 10 karakter olmalı.' });
  else if (next !== repeat) errors.push({ field: 'repeat', message: 'İki yeni şifre aynı değil.' });
  else if (next === current) errors.push({ field: 'new', message: 'Yeni şifre eskisiyle aynı olamaz.' });
  if (errors.length) return { errors };
  setPassword(ctx.db, row.id, next, { now: nowOf(ctx) });
  deleteUserSessions(ctx.db, row.id, ctx.session.id);
  audit(ctx.db, 'password_change', null, nowOf(ctx));
  return { ok: true };
}

// ---- module ----------------------------------------------------------------------------------------------------

const idOf = (match) => Number.parseInt(match?.[1] ?? '', 10);

export default {
  id: 'kullanicilar',
  nav: [{ href: '/yonetim/kullanicilar/', label: 'Kullanıcılar', roles: ADMIN }],
  routes: [
    { method: 'GET', path: /^\/yonetim\/kullanicilar\/?$/, roles: ADMIN, sessionOnly: true, handler: (ctx) => usersPage(ctx) },
    {
      method: 'POST',
      path: '/yonetim/kullanicilar/ekle/',
      roles: ADMIN,
      sessionOnly: true,
      handler(ctx, req) {
        const f = formOf(req);
        const r = addUser(ctx, { name: f.get('name'), email: f.get('email'), role: f.get('role') });
        if (r.errors) return usersPage(ctx, { error: r.errors.map((e) => e.message).join(' '), values: r.values, status: 422 });
        return usersPage(ctx, {
          message: `${r.user.name} eklendi (${ROLE_LABELS[r.user.role]}).`,
          secret: { label: `${r.user.name} için bir kerelik şifre`, value: r.password, note: `Kişiye güvenli bir yoldan ilet. Giriş: ${r.user.email} ve bu şifre; ilk girişte kendi şifresini seçecek. Bu şifre bir daha gösterilmez.` },
        });
      },
    },
    {
      method: 'POST',
      path: '/yonetim/kullanicilar/guncelle/',
      roles: ADMIN,
      sessionOnly: true,
      handler(ctx, req) {
        const f = formOf(req);
        const r = changeUser(ctx, Number.parseInt(f.get('id') ?? '', 10), { islem: f.get('islem'), role: f.get('role') });
        if (r.error) return usersPage(ctx, { error: r.error, status: r.status ?? 422 });
        return usersPage(ctx, { message: r.message, secret: r.secret ?? null });
      },
    },
    {
      method: 'POST',
      path: '/yonetim/anahtarlar/ekle/',
      roles: ADMIN,
      sessionOnly: true,
      handler(ctx, req) {
        const f = formOf(req);
        const r = addToken(ctx, { name: f.get('name'), role: f.get('role') });
        if (r.errors) return usersPage(ctx, { error: r.errors.map((e) => e.message).join(' '), status: 422 });
        return usersPage(ctx, {
          message: `Anahtar "${r.row.name}" oluşturuldu (${ROLE_LABELS[r.row.role]}).`,
          secret: { label: 'API anahtarı', value: r.token, note: 'Şimdi kopyala ve kullanılacağı yere kaydet. Bir daha gösterilmez; kaybolursa iptal edip yenisini oluştur.' },
        });
      },
    },
    {
      method: 'POST',
      path: '/yonetim/anahtarlar/iptal/',
      roles: ADMIN,
      sessionOnly: true,
      handler(ctx, req) {
        const id = Number.parseInt(formOf(req).get('id') ?? '', 10);
        const row = getToken(ctx.db, id);
        if (!row || !revokeToken(ctx.db, id, nowOf(ctx))) return usersPage(ctx, { error: 'Anahtar bulunamadı ya da zaten iptal.', status: 404 });
        audit(ctx.db, 'token_revoke', JSON.stringify({ id, name: row.name }), nowOf(ctx));
        return usersPage(ctx, { message: `Anahtar "${row.name}" iptal edildi.` });
      },
    },
    { method: 'GET', path: /^\/yonetim\/hesabim\/?$/, roles: ALL, sessionOnly: true, handler: (ctx) => accountPage(ctx) },
    {
      method: 'POST',
      path: '/yonetim/hesabim/',
      roles: ALL,
      sessionOnly: true,
      handler(ctx, req) {
        const f = formOf(req);
        const r = changeOwnPassword(ctx, { current: f.get('current'), next: f.get('new'), repeat: f.get('repeat') });
        if (r.errors) return accountPage(ctx, { errors: r.errors, status: 422 });
        return accountPage(ctx, { message: 'Şifren değişti. Başka cihazlardaki oturumların kapandı.' });
      },
    },

    // ---- JSON API ----
    { method: 'GET', path: '/yonetim/api/v1/kullanicilar', roles: ADMIN, handler: (ctx) => json(200, { ok: true, users: listUsers(ctx.db).map(publicUser) }) },
    {
      method: 'POST',
      path: '/yonetim/api/v1/kullanicilar',
      roles: ADMIN,
      sessionOnly: true,
      handler(ctx, req) {
        const r = addUser(ctx, jsonOf(req) ?? {});
        if (r.errors) return apiError(422, 'invalid', '', { errors: r.errors });
        return json(201, { ok: true, user: publicUser(r.user), password: r.password });
      },
    },
    {
      method: 'POST',
      path: /^\/yonetim\/api\/v1\/kullanicilar\/(\d+)$/,
      roles: ADMIN,
      sessionOnly: true,
      handler(ctx, req, _s, match) {
        const b = jsonOf(req) ?? {};
        const id = idOf(match);
        const steps = [];
        if (b.role !== undefined) steps.push({ islem: 'rol', role: b.role });
        if (b.disabled !== undefined) steps.push({ islem: b.disabled ? 'kapat' : 'ac' });
        if (b.resetPassword === true) steps.push({ islem: 'sifre' });
        if (!steps.length) return apiError(400, 'nothing_to_do', 'send role, disabled or resetPassword: true');
        let password;
        for (const step of steps) {
          const r = changeUser(ctx, id, step);
          if (r.error) return apiError(r.status ?? 422, r.status === 404 ? 'not_found' : 'refused', r.error);
          password = r.password ?? password;
        }
        return json(200, { ok: true, user: publicUser(getUser(ctx.db, id)), ...(password ? { password } : {}) });
      },
    },
    { method: 'GET', path: '/yonetim/api/v1/anahtarlar', roles: ADMIN, handler: (ctx) => json(200, { ok: true, tokens: listTokens(ctx.db).map(publicToken) }) },
    {
      method: 'POST',
      path: '/yonetim/api/v1/anahtarlar',
      roles: ADMIN,
      sessionOnly: true,
      handler(ctx, req) {
        const r = addToken(ctx, jsonOf(req) ?? {});
        if (r.errors) return apiError(422, 'invalid', '', { errors: r.errors });
        return json(201, { ok: true, token: r.token, tokenInfo: publicToken(r.row) });
      },
    },
    {
      method: 'POST',
      path: /^\/yonetim\/api\/v1\/anahtarlar\/(\d+)\/iptal$/,
      roles: ADMIN,
      sessionOnly: true,
      handler(ctx, _req, _s, match) {
        const id = idOf(match);
        const row = getToken(ctx.db, id);
        if (!row) return apiError(404, 'not_found');
        if (!revokeToken(ctx.db, id, nowOf(ctx))) return apiError(409, 'already_revoked');
        audit(ctx.db, 'token_revoke', JSON.stringify({ id, name: row.name }), nowOf(ctx));
        return json(200, { ok: true });
      },
    },
    {
      method: 'POST',
      path: '/yonetim/api/v1/hesabim/sifre',
      roles: ALL,
      sessionOnly: true,
      handler(ctx, req) {
        const b = jsonOf(req) ?? {};
        const r = changeOwnPassword(ctx, { current: b.current, next: b.new });
        if (r.errors) return apiError(422, 'invalid', '', { errors: r.errors });
        return json(200, { ok: true });
      },
    },
  ],
};

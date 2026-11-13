// Panel accounts and API tokens (panel v2). Users: name, e-mail (the login), role admin/editor/viewer, scrypt password
// hash (server/auth.mjs), disabled flag, last login. When the table is empty, the old shared PANEL_PASSWORD_HASH
// becomes the first admin (e-mail PANEL_ADMIN_EMAIL), so an existing install keeps working and then adds people.
// API tokens: `cgp_<random>`, shown once, stored as a SHA-256 hash, each with its own role; `Authorization: Bearer`
// works on /yonetim/api/v1/* only (server/panel.mjs). Plain JavaScript.
import { createHash, randomBytes, randomInt } from 'node:crypto';
import { hashPassword, verifyPassword } from './auth.mjs';

export const ROLES = ['admin', 'editor', 'viewer'];
export const ROLE_LABELS = { admin: 'Yönetici', editor: 'Editör', viewer: 'İzleyici' };
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TOKEN_PREFIX = 'cgp_';

const publicUser = (r) =>
  r && {
    id: r.id,
    name: r.name,
    email: r.email,
    role: r.role,
    disabled: r.disabled === 1,
    mustChange: r.must_change === 1,
    createdAt: r.created_at,
    updatedAt: r.updated_at ?? null,
    lastLoginAt: r.last_login_at ?? null,
  };
export { publicUser };

export const userCount = (db) => db.prepare('SELECT COUNT(*) AS n FROM users').get().n;
export const getUser = (db, id) => db.prepare('SELECT * FROM users WHERE id = ?').get(id) ?? null;
export const getUserByEmail = (db, email) => db.prepare('SELECT * FROM users WHERE email = ? COLLATE NOCASE').get(String(email ?? '').trim()) ?? null;
export const listUsers = (db) => db.prepare('SELECT * FROM users ORDER BY disabled, role, name COLLATE NOCASE').all();
export const activeAdmins = (db) => db.prepare("SELECT COUNT(*) AS n FROM users WHERE role = 'admin' AND disabled = 0").get().n;

/** Seeds the first admin from PANEL_PASSWORD_HASH when there is no user yet. Returns the new row or null. */
export function ensureBootstrapAdmin(db, config, now = new Date()) {
  if (!config.panel.passwordHash || userCount(db) > 0) return null;
  const email = config.panel.adminEmail;
  db.prepare("INSERT INTO users (name, email, role, password_hash, created_at) VALUES (?, ?, 'admin', ?, ?)").run(config.panel.adminName, email, config.panel.passwordHash, now.toISOString());
  return getUserByEmail(db, email);
}

/** The user for an e-mail and password, or null (unknown, disabled or wrong password: the caller does not say which). */
export function authenticate(db, email, password) {
  const row = getUserByEmail(db, email);
  // Verify against a dummy hash for unknown e-mails too, so the response time does not tell which e-mails exist.
  const ok = verifyPassword(String(password ?? ''), row?.password_hash ?? DUMMY_HASH);
  return row && ok && row.disabled === 0 ? row : null;
}
const DUMMY_HASH = hashPassword(randomBytes(12).toString('base64url'));

export function touchLogin(db, id, now = new Date()) {
  db.prepare('UPDATE users SET last_login_at = ? WHERE id = ?').run(now.toISOString(), id);
}

/** A readable one-time password: 4 groups of 4 letters and digits without look-alikes (e.g. `k7mq-2hxa-...`). */
export function generatePassword() {
  const alphabet = 'abcdefghjkmnpqrstuvwxyz23456789';
  return Array.from({ length: 4 }, () => Array.from({ length: 4 }, () => alphabet[randomInt(alphabet.length)]).join('')).join('-');
}

/** Problems of a new user's values, in Turkish: `[{ field, message }]`. */
export function userProblems(db, { name, email, role }, { exceptId = null } = {}) {
  const errors = [];
  if (!String(name ?? '').trim() || String(name).length > 80) errors.push({ field: 'name', message: 'Ad 1-80 karakter olmalı.' });
  if (!EMAIL_RE.test(String(email ?? '').trim())) errors.push({ field: 'email', message: 'Geçerli bir e-posta yaz.' });
  else {
    const other = getUserByEmail(db, email);
    if (other && other.id !== exceptId) errors.push({ field: 'email', message: 'Bu e-postayla bir kullanıcı zaten var.' });
  }
  if (!ROLES.includes(role)) errors.push({ field: 'role', message: 'Rol yönetici, editör ya da izleyici olmalı.' });
  return errors;
}

/** Creates a user with a generated one-time password (they must change it at first login). Returns `{ user, password }`. */
export function createUser(db, { name, email, role }, now = new Date()) {
  const password = generatePassword();
  const r = db
    .prepare('INSERT INTO users (name, email, role, password_hash, must_change, created_at) VALUES (?, ?, ?, ?, 1, ?)')
    .run(String(name).trim(), String(email).trim(), role, hashPassword(password), now.toISOString());
  return { user: getUser(db, Number(r.lastInsertRowid)), password };
}

export function updateUser(db, id, { role, disabled, name }, now = new Date()) {
  const row = getUser(db, id);
  if (!row) return null;
  db.prepare('UPDATE users SET role = ?, disabled = ?, name = ?, updated_at = ? WHERE id = ?').run(role ?? row.role, disabled === undefined ? row.disabled : disabled ? 1 : 0, name ?? row.name, now.toISOString(), id);
  return getUser(db, id);
}

/** Sets a password. `mustChange`: the user has to pick a new one at the next login (an admin reset). */
export function setPassword(db, id, password, { mustChange = false, now = new Date() } = {}) {
  db.prepare('UPDATE users SET password_hash = ?, must_change = ?, updated_at = ? WHERE id = ?').run(hashPassword(password), mustChange ? 1 : 0, now.toISOString(), id);
}

/**
 * Why a role change or disable would lock the panel (no active admin left), or null.
 * @param {{ role?: string, disabled?: boolean }} change
 */
export function lockoutProblem(db, row, { role, disabled } = {}) {
  const losesAdmin = row.role === 'admin' && row.disabled === 0 && ((role && role !== 'admin') || disabled === true);
  return losesAdmin && activeAdmins(db) <= 1 ? 'En az bir etkin yönetici kalmalı.' : null;
}

// ---- API tokens ------------------------------------------------------------------------------------------------

const sha256 = (text) => createHash('sha256').update(String(text)).digest('hex');

/** Creates a token. Returns `{ token (the secret, shown once), row }`. */
export function createToken(db, { name, role, createdBy = null }, now = new Date()) {
  const token = `${TOKEN_PREFIX}${randomBytes(32).toString('base64url')}`;
  const r = db
    .prepare('INSERT INTO api_tokens (name, role, token_hash, prefix, created_at, created_by) VALUES (?, ?, ?, ?, ?, ?)')
    .run(String(name).trim(), role, sha256(token), token.slice(0, TOKEN_PREFIX.length + 6), now.toISOString(), createdBy);
  return { token, row: getToken(db, Number(r.lastInsertRowid)) };
}

export const getToken = (db, id) => db.prepare('SELECT * FROM api_tokens WHERE id = ?').get(id) ?? null;
export const listTokens = (db) => db.prepare('SELECT * FROM api_tokens ORDER BY revoked_at IS NOT NULL, id DESC').all();
export const publicToken = (r) => r && { id: r.id, name: r.name, role: r.role, prefix: r.prefix, createdAt: r.created_at, createdBy: r.created_by, lastUsedAt: r.last_used_at, revokedAt: r.revoked_at };

export function revokeToken(db, id, now = new Date()) {
  return db.prepare('UPDATE api_tokens SET revoked_at = ? WHERE id = ? AND revoked_at IS NULL').run(now.toISOString(), id).changes > 0;
}

/** The live token row for a Bearer secret, or null. Marks it used (at most once a minute). */
export function tokenFor(db, secret, now = new Date()) {
  if (!String(secret ?? '').startsWith(TOKEN_PREFIX)) return null;
  const row = db.prepare('SELECT * FROM api_tokens WHERE token_hash = ? AND revoked_at IS NULL').get(sha256(secret));
  if (!row) return null;
  if (!row.last_used_at || now.getTime() - Date.parse(row.last_used_at) > 60_000) db.prepare('UPDATE api_tokens SET last_used_at = ? WHERE id = ?').run(now.toISOString(), row.id);
  return row;
}

// Panel authentication: scrypt password hashes (per user in the `users` table, server/users.mjs; the old shared
// PANEL_PASSWORD_HASH seeds the first admin), sessions stored in SQLite (they survive a restart), a CSRF token per
// session and a login throttle per IP.
// Plain JavaScript without TypeScript imports, so server/ops/hash-password.mjs can use it directly.
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

const N = 16384;
const R = 8;
const P = 1;
const KEYLEN = 32;

/** `scrypt:N:r:p:salt:hash` (base64url, no `$`, so it is safe in .env and compose files). */
export function hashPassword(password) {
  if (typeof password !== 'string' || password.length < 10) throw new Error('password must have at least 10 characters');
  const salt = randomBytes(16);
  const hash = scryptSync(password, salt, KEYLEN, { N, r: R, p: P });
  return `scrypt:${N}:${R}:${P}:${salt.toString('base64url')}:${hash.toString('base64url')}`;
}

export function verifyPassword(password, stored) {
  const parts = String(stored ?? '').split(':');
  if (parts.length !== 6 || parts[0] !== 'scrypt' || typeof password !== 'string') return false;
  const [, n, r, p, saltText, hashText] = parts;
  try {
    const expected = Buffer.from(hashText, 'base64url');
    const actual = scryptSync(password, Buffer.from(saltText, 'base64url'), expected.length, { N: Number(n), r: Number(r), p: Number(p), maxmem: 64 * 1024 * 1024 });
    return actual.length === expected.length && timingSafeEqual(actual, expected);
  } catch {
    return false;
  }
}

export const SESSION_COOKIE = 'cg_panel';

export function createSession(db, hours, now = new Date(), userId = null) {
  const id = randomBytes(32).toString('base64url');
  const csrf = randomBytes(24).toString('base64url');
  db.prepare('INSERT INTO sessions (id, csrf, created_at, expires_at, user_id) VALUES (?, ?, ?, ?, ?)').run(
    id,
    csrf,
    now.toISOString(),
    new Date(now.getTime() + hours * 3_600_000).toISOString(),
    userId,
  );
  return { id, csrf, user_id: userId };
}

/** Ends every session of a user (password reset, disabled account, role change). */
export function deleteUserSessions(db, userId, exceptId = null) {
  db.prepare('DELETE FROM sessions WHERE user_id = ? AND id IS NOT ?').run(userId, exceptId);
}

export function getSession(db, id, now = new Date()) {
  if (!id) return null;
  const row = db.prepare('SELECT * FROM sessions WHERE id = ?').get(id);
  if (!row || row.expires_at < now.toISOString()) return null;
  return row;
}

export function deleteSession(db, id) {
  if (id) db.prepare('DELETE FROM sessions WHERE id = ?').run(id);
}

export function safeEqual(a, b) {
  const x = Buffer.from(String(a ?? ''));
  const y = Buffer.from(String(b ?? ''));
  return x.length === y.length && x.length > 0 && timingSafeEqual(x, y);
}

export function parseCookies(header) {
  const out = {};
  for (const part of String(header ?? '').split(';')) {
    const i = part.indexOf('=');
    if (i > 0) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  }
  return out;
}

/**
 * Failed logins per IP in a sliding window, plus a global ceiling (10x the per-IP limit) so a botnet
 * spread over many addresses is slowed down too.
 */
export function createLoginThrottle({ maxFailures, lockMinutes, now = () => Date.now() }) {
  const failures = new Map();
  const windowMs = lockMinutes * 60_000;
  const recent = (list) => list.filter((t) => now() - t < windowMs);
  let global = [];
  return {
    blocked(ip) {
      const list = recent(failures.get(ip) ?? []);
      global = recent(global);
      return list.length >= maxFailures || global.length >= maxFailures * 10;
    },
    fail(ip) {
      const list = recent(failures.get(ip) ?? []);
      list.push(now());
      failures.set(ip, list);
      global.push(now());
    },
    reset(ip) {
      failures.delete(ip);
    },
  };
}

// Encrypted SQLite backups. The server holds only the owner's PUBLIC key, so a backup copied off the
// server (or stolen from it) cannot be read without the owner's private key.
// File format (version 1): "CGBK1\n" | uint32 BE length of the wrapped key | RSA-OAEP(SHA-256) wrapped
// AES-256 key | 12-byte IV | 16-byte GCM tag | AES-256-GCM ciphertext of the SQLite file.
import { createCipheriv, createDecipheriv, generateKeyPairSync, privateDecrypt, publicEncrypt, randomBytes, constants } from 'node:crypto';
import { mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { backup } from 'node:sqlite';

const MAGIC = Buffer.from('CGBK1\n');

export function generateKeys() {
  return generateKeyPairSync('rsa', {
    modulusLength: 4096,
    publicKeyEncoding: { type: 'spki', format: 'pem' },
    privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
  });
}

export function encryptBuffer(plain, publicKeyPem) {
  const key = randomBytes(32);
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  const body = Buffer.concat([cipher.update(plain), cipher.final()]);
  const tag = cipher.getAuthTag();
  const wrapped = publicEncrypt({ key: publicKeyPem, padding: constants.RSA_PKCS1_OAEP_PADDING, oaepHash: 'sha256' }, key);
  const len = Buffer.alloc(4);
  len.writeUInt32BE(wrapped.length);
  return Buffer.concat([MAGIC, len, wrapped, iv, tag, body]);
}

export function decryptBuffer(data, privateKeyPem) {
  if (!data.subarray(0, MAGIC.length).equals(MAGIC)) throw new Error('not a Campus Global backup (bad header)');
  let at = MAGIC.length;
  const len = data.readUInt32BE(at);
  at += 4;
  const wrapped = data.subarray(at, at + len);
  at += len;
  const iv = data.subarray(at, at + 12);
  at += 12;
  const tag = data.subarray(at, at + 16);
  at += 16;
  const key = privateDecrypt({ key: privateKeyPem, padding: constants.RSA_PKCS1_OAEP_PADDING, oaepHash: 'sha256' }, wrapped);
  const decipher = createDecipheriv('aes-256-gcm', key, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(data.subarray(at)), decipher.final()]);
}

const stamp = (d) => d.toISOString().slice(0, 16).replace(/[-:]/g, '').replace('T', '-');

/**
 * Online backup of an open database to an encrypted file in `dir`, then keeps the newest `keep` files.
 * Returns the written path.
 */
export async function backupDatabase(db, { dir, publicKeyPem, keep = 14, now = new Date() }) {
  mkdirSync(dir, { recursive: true });
  const tmp = join(dir, `.tmp-${process.pid}-${Date.now()}.sqlite`);
  try {
    await backup(db, tmp);
    const out = join(dir, `leads-${stamp(now)}.sqlite.enc`);
    writeFileSync(out, encryptBuffer(readFileSync(tmp), publicKeyPem), { mode: 0o600 });
    pruneBackups(dir, keep);
    return out;
  } finally {
    rmSync(tmp, { force: true });
  }
}

export function listBackups(dir) {
  try {
    return readdirSync(dir)
      .filter((f) => /^leads-\d{8}-\d{4}\.sqlite\.enc$/.test(f))
      .sort()
      .map((f) => ({ name: f, path: join(dir, f), bytes: statSync(join(dir, f)).size }));
  } catch {
    return [];
  }
}

export function pruneBackups(dir, keep) {
  const all = listBackups(dir);
  for (const b of all.slice(0, Math.max(0, all.length - keep))) rmSync(b.path, { force: true });
}

// Encrypted SQLite backup of the self-hosted server: online backup, encryption with the owner's public
// key, decryption with the private key, pruning. Uses a temp folder.
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { afterAll, describe, expect, it } from 'vitest';
import { backupDatabase, decryptBuffer, generateKeys, listBackups, pruneBackups } from '../server/backup.mjs';
import { openDb } from '../server/db.mjs';

const dir = mkdtempSync(join(tmpdir(), 'cg-backup-'));
afterAll(() => rmSync(dir, { recursive: true, force: true }));

describe('encrypted backup', () => {
  it('writes a file only the private key opens, and it restores to a readable database', async () => {
    const { publicKey, privateKey } = generateKeys();
    const db = openDb(join(dir, 'leads.sqlite'));
    db.prepare("INSERT INTO meta (key, value) VALUES ('probe', 'kayıt')").run();
    const file = await backupDatabase(db, { dir: join(dir, 'backups'), publicKeyPem: publicKey, keep: 3, now: new Date('2026-11-12T00:00:00Z') });
    expect(file).toMatch(/leads-20261112-0000\.sqlite\.enc$/);
    const enc = readFileSync(file);
    expect(enc.includes(Buffer.from('SQLite format 3'))).toBe(false);
    const restored = join(dir, 'restored.sqlite');
    writeFileSync(restored, decryptBuffer(enc, privateKey));
    const check = new DatabaseSync(restored);
    expect(check.prepare("SELECT value FROM meta WHERE key = 'probe'").get()).toEqual({ value: 'kayıt' });
    check.close();
    const other = generateKeys();
    expect(() => decryptBuffer(enc, other.privateKey)).toThrow();
    db.close();
  });

  it('keeps only the newest N backups', () => {
    const b = join(dir, 'prune');
    mkdirSync(b, { recursive: true });
    for (const day of ['01', '02', '03', '04']) writeFileSync(join(b, `leads-202611${day}-0300.sqlite.enc`), 'x');
    writeFileSync(join(b, 'unrelated.txt'), 'x');
    pruneBackups(b, 2);
    expect(listBackups(b).map((x: { name: string }) => x.name)).toEqual(['leads-20261103-0300.sqlite.enc', 'leads-20261104-0300.sqlite.enc']);
  });
});

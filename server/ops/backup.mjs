// Backup tools (no TypeScript, runs on plain Node 24):
//   node server/ops/backup.mjs keygen --out <dir>            OWNER, on his own computer: makes backup-public.pem
//                                                             (goes to the server) and backup-private.pem (stays
//                                                             with the owner, never on the server)
//   node server/ops/backup.mjs now                           backup of DB_FILE into BACKUP_DIR right now
//                                                             (reads DB_FILE, BACKUP_DIR, BACKUP_PUBLIC_KEY_FILE)
//   node server/ops/backup.mjs restore <file.enc> --key backup-private.pem --out leads.sqlite
//                                                             decrypts a backup (owner's computer or the server)
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { backupDatabase, decryptBuffer, generateKeys } from '../backup.mjs';
import { loadConfig } from '../config.mjs';

const arg = (name, def) => {
  const i = process.argv.indexOf(name);
  return i === -1 ? def : process.argv[i + 1];
};
const [cmd, file] = process.argv.slice(2);

try {
  if (cmd === 'keygen') {
    const out = resolve(arg('--out', '.'));
    mkdirSync(out, { recursive: true });
    const pub = join(out, 'backup-public.pem');
    const priv = join(out, 'backup-private.pem');
    if (existsSync(priv)) throw new Error(`${priv} exists already; refusing to overwrite a private key`);
    const { publicKey, privateKey } = generateKeys();
    writeFileSync(pub, publicKey);
    writeFileSync(priv, privateKey, { mode: 0o600 });
    console.log(`OK keygen: ${pub} (copy to the server) and ${priv} (keep it yourself, NOT on the server)`);
  } else if (cmd === 'now') {
    const config = loadConfig();
    if (!config.jobs.backupPublicKeyFile) throw new Error('BACKUP_PUBLIC_KEY_FILE is not set');
    const db = new DatabaseSync(config.dbFile, { readOnly: true });
    const out = await backupDatabase(db, { dir: config.jobs.backupDir, publicKeyPem: readFileSync(config.jobs.backupPublicKeyFile, 'utf8'), keep: config.jobs.backupKeep });
    db.close();
    console.log(`OK backup: ${out}`);
  } else if (cmd === 'restore') {
    if (!file) throw new Error('usage: backup.mjs restore <file.enc> --key backup-private.pem --out leads.sqlite');
    const key = arg('--key', null);
    const out = resolve(arg('--out', 'leads-restored.sqlite'));
    if (!key) throw new Error('--key <backup-private.pem> is required');
    if (existsSync(out)) throw new Error(`${out} exists already; choose another --out`);
    writeFileSync(out, decryptBuffer(readFileSync(file), readFileSync(key, 'utf8')), { mode: 0o600 });
    const db = new DatabaseSync(out, { readOnly: true });
    const n = db.prepare('SELECT COUNT(*) AS n FROM leads').get().n;
    db.close();
    console.log(`OK restore: ${out} (${n} lead(s))`);
  } else {
    console.error('usage: backup.mjs keygen --out <dir> | now | restore <file.enc> --key <private.pem> --out <file>');
    process.exit(2);
  }
} catch (err) {
  console.error(`FAIL backup ${cmd ?? ''}: ${err.message}`);
  process.exit(1);
}

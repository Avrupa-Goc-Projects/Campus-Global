// Panel accounts from the command line, for when nobody can log in (lost admin password, every admin disabled).
// Prints a one-time password; the person picks their own at the next login.
//   node server/ops/panel-user.mjs list
//   node server/ops/panel-user.mjs reset --email ayse@example.org          new one-time password, account enabled
//   node server/ops/panel-user.mjs add --email ayse@example.org --name "Ayşe" --role admin
// Docker: docker compose --profile tools run --rm ops node server/ops/panel-user.mjs list
// Uses DB_FILE / DATA_DIR like the app (deploy/.env).
import { loadConfig } from '../config.mjs';
import { audit, openDb } from '../db.mjs';
import { deleteUserSessions } from '../auth.mjs';
import { createUser, generatePassword, getUserByEmail, listUsers, ROLES, setPassword, updateUser, userProblems } from '../users.mjs';

const args = process.argv.slice(2);
const opt = (name) => {
  const i = args.indexOf(`--${name}`);
  return i === -1 ? '' : String(args[i + 1] ?? '');
};
const OPS = { id: null, label: 'server/ops/panel-user.mjs' };

const db = openDb(loadConfig().dbFile);
try {
  const cmd = args[0];
  if (cmd === 'list') {
    for (const u of listUsers(db)) console.log(`${u.id}\t${u.role}\t${u.disabled ? 'kapalı' : 'açık'}\t${u.email}\t${u.name}`);
  } else if (cmd === 'reset') {
    const row = getUserByEmail(db, opt('email'));
    if (!row) throw new Error(`no user with e-mail ${opt('email') || '(missing --email)'}`);
    const password = generatePassword();
    setPassword(db, row.id, password, { mustChange: true });
    updateUser(db, row.id, { disabled: false });
    deleteUserSessions(db, row.id);
    audit(db, 'user_password_reset', JSON.stringify({ user: row.email, via: 'ops' }), new Date(), OPS);
    console.log(`OK ${row.email}: one-time password ${password}`);
  } else if (cmd === 'add') {
    const v = { name: opt('name'), email: opt('email').toLowerCase(), role: opt('role') || 'admin' };
    const errors = userProblems(db, v);
    if (errors.length) throw new Error(errors.map((e) => e.message).join(' '));
    const { user, password } = createUser(db, v);
    audit(db, 'user_add', JSON.stringify({ user: user.email, role: user.role, via: 'ops' }), new Date(), OPS);
    console.log(`OK ${user.email} (${user.role}): one-time password ${password}`);
  } else {
    console.error(`usage: panel-user.mjs list | reset --email <e-mail> | add --email <e-mail> --name <name> [--role ${ROLES.join('|')}]`);
    process.exitCode = 2;
  }
} catch (err) {
  console.error(`FAIL: ${err.message}`);
  process.exitCode = 1;
} finally {
  db.close();
}

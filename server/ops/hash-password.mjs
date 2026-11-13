// Prints a PANEL_PASSWORD_HASH line for .env. The password is read from stdin (not from argv, so it
// does not end up in the shell history).
//   node server/ops/hash-password.mjs            (type the password, then Enter)
//   printf '%s' 'the password' | node server/ops/hash-password.mjs
import { createInterface } from 'node:readline';
import { hashPassword } from '../auth.mjs';

async function readPassword() {
  if (!process.stdin.isTTY) {
    let data = '';
    for await (const chunk of process.stdin) data += chunk;
    return data.replace(/\r?\n$/, '');
  }
  const rl = createInterface({ input: process.stdin, output: process.stderr, terminal: true });
  process.stderr.write('Panel sifresi (en az 10 karakter): ');
  rl._writeToOutput = () => {};
  const answer = await new Promise((resolve) => rl.question('', resolve));
  rl.close();
  process.stderr.write('\n');
  return answer;
}

try {
  const password = await readPassword();
  console.log(`PANEL_PASSWORD_HASH=${hashPassword(password)}`);
} catch (err) {
  console.error(`FAIL: ${err.message}`);
  process.exit(1);
}

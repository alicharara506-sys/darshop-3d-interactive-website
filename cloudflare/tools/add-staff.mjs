// Adds (or updates) a staff account for the admin panel.
//
//   npm run add-staff                 -> on this laptop's test database
//   npm run add-staff -- --remote     -> on the real Cloudflare database (after going live)
//
// It asks for the email, name and role, then the person types their own password twice.
// The password is never shown and never saved: only a salted PBKDF2-SHA256 hash goes into the
// database, the same recipe the API Worker uses to check it.
//
//   npm run add-staff -- --dev-test   -> laptop only: creates a test login and writes it to
//                                        dev-test-login.txt (ignored by git) for local testing.
import { pbkdf2Sync, randomBytes, randomUUID } from 'node:crypto';
import { writeFileSync, unlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import readline from 'node:readline';

const ITER = 100000; // Cloudflare Workers allow at most 100,000 PBKDF2 rounds
const here = dirname(fileURLToPath(import.meta.url));
const remote = process.argv.includes('--remote');
const devTest = process.argv.includes('--dev-test');
if (devTest && remote) { console.error('--dev-test is for the laptop only.'); process.exit(1); }

function ask(question, hidden = false) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    if (hidden) rl._writeToOutput = (s) => { if (s.includes(question)) rl.output.write(s); };
    rl.question(question, (a) => { rl.close(); if (hidden) process.stdout.write('\n'); resolve(a.trim()); });
  });
}

let email, name, role, password;
if (devTest) {
  email = 'test-admin@dar.local'; name = 'Test Admin'; role = 'admin';
  password = randomBytes(12).toString('base64url');
} else {
  email = (await ask('Email: ')).toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { console.error('That email does not look right.'); process.exit(1); }
  name = await ask('Name shown in the admin: ');
  role = (await ask('Role (admin or staff) [admin]: ')) || 'admin';
  if (!['admin', 'staff'].includes(role)) { console.error('Role must be admin or staff.'); process.exit(1); }
  password = await ask('Password (at least 10 characters, hidden): ', true);
  if (password.length < 10) { console.error('Use at least 10 characters.'); process.exit(1); }
  if ((await ask('Type the password again: ', true)) !== password) { console.error('The two passwords are different.'); process.exit(1); }
}

const salt = randomBytes(16).toString('hex');
const hash = pbkdf2Sync(password, Buffer.from(salt, 'hex'), ITER, 32, 'sha256').toString('hex');
const q = s => `'${String(s).replace(/'/g, "''")}'`;
const sql = `INSERT INTO staff (id, email, name, role, pass_hash, pass_salt, pass_iter) VALUES (${q(randomUUID())}, ${q(email)}, ${q(name)}, ${q(role)}, ${q(hash)}, ${q(salt)}, ${ITER})
ON CONFLICT (email) DO UPDATE SET name = excluded.name, role = excluded.role, pass_hash = excluded.pass_hash, pass_salt = excluded.pass_salt, pass_iter = excluded.pass_iter, active = 1;
DELETE FROM sessions WHERE staff_id = (SELECT id FROM staff WHERE email = ${q(email)});`;

const file = join(tmpdir(), `dar-staff-${Date.now()}.sql`);
writeFileSync(file, sql);
try {
  execFileSync(process.execPath, [join(here, '..', 'node_modules', 'wrangler', 'bin', 'wrangler.js'), 'd1', 'execute', 'dar-shop', remote ? '--remote' : '--local', '--file', file],
    { cwd: join(here, '..'), stdio: ['ignore', 'ignore', 'inherit'] });
} finally { unlinkSync(file); }

if (devTest) {
  writeFileSync(join(here, '..', 'dev-test-login.txt'), `Laptop test login for http://localhost:3231/admin (local database only)\nemail: ${email}\npassword: ${password}\n`);
  console.log('Test login saved to cloudflare/dev-test-login.txt');
} else {
  console.log(`${email} can now sign in to the admin${remote ? '' : ' (laptop test database)'}.`);
}

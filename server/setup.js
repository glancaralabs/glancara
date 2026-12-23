import fs from 'node:fs';
import path from 'node:path';
import { randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const target = path.join(root, '.env');

if (fs.existsSync(target)) {
  console.log('.env already exists, left untouched.');
} else {
  const example = fs.readFileSync(path.join(root, '.env.example'), 'utf8');
  const password = randomBytes(15).toString('base64url');
  fs.writeFileSync(target, example.replace(/^ADMIN_PASSWORD=.*$/m, `ADMIN_PASSWORD=${password}`), { mode: 0o600 });
  console.log('Created .env. The admin password is in that file (ADMIN_PASSWORD).');
}

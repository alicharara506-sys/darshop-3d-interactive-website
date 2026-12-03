// Laptop only: runs the website on port 3233 connected to the local Cloudflare API (npm run dev here first).
// It uses the laptop's Wi-Fi address, so a phone on the same Wi-Fi can open http://<laptop-ip>:3233 too.
// The normal site (3231 dev / 3232) keeps using whatever .env.local says.
import { spawn } from 'node:child_process';
import { networkInterfaces } from 'node:os';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const lan = Object.values(networkInterfaces()).flat().find(i => i && i.family === 'IPv4' && !i.internal && /^(192\.168|10)\./.test(i.address))?.address;
const api = process.env.API || `http://${lan || 'localhost'}:8787`;
console.log(`Website: http://${lan || 'localhost'}:3233  ->  API: ${api}`);
const child = spawn(process.execPath, [join(root, 'node_modules', 'next', 'dist', 'bin', 'next'), 'dev', root, '--port', '3233', '--hostname', '0.0.0.0'],
  { stdio: 'inherit', env: { ...process.env, NEXT_PUBLIC_API_URL: api } });
child.on('exit', code => process.exit(code ?? 0));

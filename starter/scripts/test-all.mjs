// npm run test:all   builds, starts a preview, runs every test, stops the preview, prints the score
import { spawn, spawnSync } from 'node:child_process';
import { root } from './lib.mjs';
const node = (f, ...a) => spawnSync(process.execPath, [`scripts/${f}`, ...a], { cwd: root, stdio: 'inherit' });
const url = 'http://localhost:4321';
const up = async () => fetch(url).then(() => true).catch(() => false);
spawnSync('npx', ['astro', 'preview', 'stop'], { cwd: root, stdio: 'ignore' });
const server = spawn('npx', ['astro', 'preview', '--port', '4321'], { cwd: root, stdio: 'ignore', detached: true });
for (let i = 0; i < 60 && !(await up()); i++) await new Promise((r) => setTimeout(r, 1000));
node('check-products.mjs'); node('verify-site.mjs', url); node('verify-ui.mjs', url); node('check-launch.mjs');
spawnSync('npx', ['astro', 'preview', 'stop'], { cwd: root, stdio: 'ignore' });
try { process.kill(-server.pid); } catch { /* already stopped */ }
process.exit(node('score.mjs').status ?? 1);

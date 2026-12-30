// npm run test:all   builds, starts a preview, runs every test, stops the preview, prints the score
import { spawn, spawnSync } from 'node:child_process';
import { root } from './lib.mjs';
const node = (f, ...a) => spawnSync(process.execPath, [`scripts/${f}`, ...a], { cwd: root, stdio: 'inherit' });
const url = 'http://localhost:4321';
const up = async () => fetch(url).then(() => true).catch(() => false);
spawnSync('npx', ['astro', 'preview', 'stop'], { cwd: root, stdio: 'ignore' });
// Another store on this computer may still answer here. Then every test would judge the wrong store.
for (let i = 0; i < 5 && (await up()); i++) await new Promise((r) => setTimeout(r, 1000));
if (await up()) { console.error('ERROR  Another preview is running on port 4321, perhaps of another store. Go to its folder and run: npx astro preview stop. Then start this test again.'); process.exit(1); }
const server = spawn('npx', ['astro', 'preview', '--port', '4321'], { cwd: root, stdio: 'ignore', detached: true });
for (let i = 0; i < 60 && !(await up()); i++) await new Promise((r) => setTimeout(r, 1000));
node('check-products.mjs'); node('verify-site.mjs', url); node('verify-ui.mjs', url); node('check-launch.mjs');
spawnSync('npx', ['astro', 'preview', 'stop'], { cwd: root, stdio: 'ignore' });
try { process.kill(-server.pid); } catch { /* already stopped */ }
process.exit(node('score.mjs').status ?? 1);

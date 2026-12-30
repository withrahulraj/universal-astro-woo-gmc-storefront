// npm run lock      the store is complete on its real domain, but visitors see "Opening soon"
// npm run unlock -- https://store.com      opens it, only when npm run golive says YES
import { createHash, randomBytes } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { readConfig, readJson, root, writeJson } from './lib.mjs';
const c = readConfig(), f = `${root}.preview-key`, raw = readJson('store.config.json');
if (process.argv[2] === 'on') {
  if ((c.target ?? 'astro') !== 'astro') { console.log('Not needed here. WordPress: press Prepare, the pages stay drafts. Shopify: the theme stays unpublished.'); process.exit(0); }
  const key = existsSync(f) ? readFileSync(f, 'utf8').trim() : randomBytes(24).toString('base64url');
  writeFileSync(f, `${key}\n`); writeJson('store.config.json', { ...raw, locked: createHash('sha256').update(key).digest('hex') });
  console.log(`LOCKED. Build and deploy now. Visitors see "Opening soon", Google is told to come back later.\nPrivate link, only for the owner:\n${c.siteUrl}/?preview-key=${key}`);
} else {
  if (!process.argv[3]) { console.log('Usage: npm run unlock -- https://store.com'); process.exit(1); }
  const r = spawnSync(process.execPath, ['scripts/may-go-live.mjs', process.argv[3]], { cwd: root, encoding: 'utf8' });
  console.log(r.stdout.trim()); if (r.status) process.exit(1);
  writeJson('store.config.json', { ...raw, locked: null });
  console.log('\nUNLOCKED in the settings. Now: npm run build, deploy, then npm run final -- ADDRESS --fresh');
}

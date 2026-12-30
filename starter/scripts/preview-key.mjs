// Lets the tests into a locked store (npm run lock). Imported first by every test; does nothing when the store is open.
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { readConfig, root } from './lib.mjs';
const c = readConfig(), f = `${root}.preview-key`;
if (c.locked && existsSync(f)) {
  const key = readFileSync(f, 'utf8').trim();
  const homes = new Set([c.siteUrl, 'http://localhost:4321', ...process.argv.slice(2).filter((a) => /^https?:/.test(a))].map((u) => new URL(u).origin));
  const plain = globalThis.fetch;
  globalThis.fetch = (u, o = {}) => { const url = String(u?.url ?? u); let mine = false; try { mine = homes.has(new URL(url).origin); } catch { /* relative */ } return plain(u, mine ? { ...o, headers: { ...Object.fromEntries(new Headers(o.headers ?? {})), 'x-store-preview': key } } : o); };
  try {
    const { chromium } = createRequire(import.meta.url)('playwright'), launch = chromium.launch.bind(chromium);
    chromium.launch = async (...a) => { const b = await launch(...a), make = b.newContext.bind(b); b.newContext = async (o) => { const x = await make(o); await x.addCookies([...homes].map((url) => ({ name: 'store_preview', value: key, url, httpOnly: true }))); return x; }; return b; };
  } catch { /* no Playwright */ }
}

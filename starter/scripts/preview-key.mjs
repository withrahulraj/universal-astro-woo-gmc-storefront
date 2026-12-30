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
// A hidden Shopify theme: --with "preview_theme_id=123456". Shopify remembers the choice in a cookie, so every test keeps its cookies,
// and every test makes sure that it really sees the hidden theme. Without that it would praise the old, live one.
const at = process.argv.indexOf('--with'), extra = at > 0 ? process.argv[at + 1] : process.env.STORE_WITH, theme = new URLSearchParams(extra ?? '').get('preview_theme_id'), place = process.argv.slice(2).find((a) => /^https?:/.test(a));
if (extra) process.env.STORE_WITH = extra; // the tests that this one starts get it too
if (theme && place) {
  const home = new URL(place).origin, jar = new Map(), plain = globalThis.fetch, first = `${home}/?preview_theme_id=${theme}`;
  const stop = (what) => { console.error(`The hidden theme ${theme} is not shown (${what}). Take the number from the preview address in Themes, and check that the store has no password page.`); process.exit(2); };
  globalThis.fetch = async (u, o = {}) => {
    let url = String(u?.url ?? u); if (!url.startsWith(home) || o.redirect === 'manual') return plain(u, o);
    for (let i = 0, moved = false; i < 12; i++) {
      const inside = url.startsWith(home), r = await plain(url, { ...o, redirect: 'manual', headers: { ...Object.fromEntries(new Headers(o.headers ?? {})), ...(inside && jar.size ? { cookie: [...jar].map(([k, v]) => `${k}=${v}`).join('; ') } : {}) } });
      if (inside) for (const x of r.headers.getSetCookie()) { const [, k, v] = x.match(/^([^=]+)=([^;]*)/) ?? []; if (k) jar.set(k, v); }
      const to = r.status >= 300 && r.status < 400 && r.headers.get('location');
      if (!to) { if (moved) { Object.defineProperty(r, 'url', { value: url }); Object.defineProperty(r, 'redirected', { value: true }); } return r; }
      url = new URL(to, url).href; moved = true;
    }
    throw new Error('too many redirects');
  };
  await fetch(first).catch((e) => stop(e.message));
  const seen = (await (await fetch(`${home}/`)).text()).match(/Shopify\.theme\s*=\s*\{[^}]*?"id"\s*:\s*(\d+)/)?.[1];
  if (seen !== theme) stop(seen ? `the store shows theme ${seen}` : 'the page names no theme');
  try {
    const { chromium } = createRequire(import.meta.url)('playwright'), launch = chromium.launch.bind(chromium);
    chromium.launch = async (...a) => {
      const b = await launch(...a), make = b.newContext.bind(b);
      b.newContext = async (o) => {
        const x = await make(o);
        await x.addInitScript(() => document.addEventListener('DOMContentLoaded', () => { const s = document.createElement('style'); s.textContent = '#preview-bar-iframe, #PBarNextFrameWrapper, #PBarNextFrame { display: none !important }'; document.head.append(s); })); // Shopify's own bar is not part of the design
        const p = await x.newPage(); await p.goto(first, { waitUntil: 'domcontentloaded', timeout: 60000 }); await p.goto(`${home}/`, { waitUntil: 'domcontentloaded', timeout: 60000 });
        const id = await p.evaluate(() => String(window.Shopify?.theme?.id ?? '')); await p.close(); if (id !== theme) stop(`the browser shows theme ${id || 'without a number'}`);
        return x;
      };
      return b;
    };
  } catch { /* no Playwright */ }
}
// WordPress without a staging copy: --with "st_view=KEY" from WooCommerce > Store design. The whole new design at its real addresses, for this test alone.
const view = new URLSearchParams(extra ?? '').get('st_view');
if (view && place) {
  const home = new URL(place).origin, plain = globalThis.fetch, cookie = `wp-postpass_stview=${view}`;
  globalThis.fetch = (u, o = {}) => { const url = String(u?.url ?? u); return plain(u, url.startsWith(home) ? { ...o, headers: { ...Object.fromEntries(new Headers(o.headers ?? {})), cookie: [new Headers(o.headers ?? {}).get('cookie'), cookie].filter(Boolean).join('; ') } } : o); };
  const seen = await fetch(`${home}/`).then((r) => r.text()).catch(() => '');
  if (!/<meta name="st-view" content="on">/.test(seen)) { console.error('The private view did not open. Copy the key again from WooCommerce > Store design (press Prepare first). If the design is live already, leave --with out.'); process.exit(2); }
  try {
    const { chromium } = createRequire(import.meta.url)('playwright'), launch = chromium.launch.bind(chromium);
    chromium.launch = async (...a) => { const b = await launch(...a), make = b.newContext.bind(b); b.newContext = async (o) => { const x = await make(o); await x.addCookies([{ name: 'wp-postpass_stview', value: view, url: home, httpOnly: true, sameSite: 'Lax' }]); return x; }; return b; };
  } catch { /* no Playwright */ }
}

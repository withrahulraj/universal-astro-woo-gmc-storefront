// npm run final -- https://address-you-hand-over
// npm run final -- https://store.com --with "preview_theme_id=123456"     a hidden Shopify theme
// The last cross-check before you say "done". It runs every test on that address, opens EVERY page on a phone and a desktop,
// saves them all as picture sheets, and asks you to write down what you saw. The result is FINAL-CHECK.md.
import './preview-key.mjs';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';
import { buildId, readConfig, readJson, root } from './lib.mjs';
const c = readConfig(), target = c.target ?? 'astro', id = buildId();
if (!process.argv[2]) { console.error('Usage: npm run final -- https://address-you-hand-over'); process.exit(1); }
const base = new URL(process.argv[2]).origin, LIMIT = Number(process.env.FINAL_LIMIT ?? 160);
const rows = [], row = (area, ok, what) => rows.push({ area, ok, what: what.filter(Boolean) });
const run = (f, ...a) => spawnSync(process.execPath, [`scripts/${f}`, ...a], { cwd: root, encoding: 'utf8', maxBuffer: 1e8 });
const report = (n) => (existsSync(`${root}.report/${n}.json`) ? readJson(`.report/${n}.json`) : {});
const step = (label) => console.log(`... ${label}`);
// A slow connection may stop this halfway. Parts that passed for this same build and address in the last hour are not repeated.
const again = process.argv.includes('--fresh'), young = (at) => !again && Date.now() - new Date(at ?? 0) < 36e5;
const did = (n, where) => { const r = report(n); return r.build === id && young(r.at) && (!where || (r.base ?? r.site) === where) && !r.errors?.length && !r.photos?.length; };
writeFileSync(`${root}FINAL-CHECK.md`, `# Final check\n\n**NOT FINISHED. This counts as failed.**\n\nIt was started for ${base} (build ${id}) and did not reach the end. Run the same command again: it goes on where it stopped.\n`);

step('products, photos and claims'); const p1 = did('products') ? { status: 0 } : run('check-products.mjs'); const pr = report('products');
row('Product photos', p1.status === 0 && !(pr.photos ?? []).length, p1.status ? [p1.stderr.trim()] : (pr.photos ?? []).map((x) => `${x.product}: ${x.file}: ${x.reasons.join('; ')}`));
step('facts, identity and texts'); run('check-launch.mjs'); const la = report('launch');
const who = la.fix?.filter((x) => x.startsWith('IDENTITY:')) ?? [], texts = la.fix?.filter((x) => !x.startsWith('IDENTITY:'));
row('Facts and texts', !!texts && !texts.length, texts ?? ['did not run']);
step('nothing lost'); run('backup.mjs', 'compare'); const bk = report('backup'); row('Texts and photos of the store kept', !!bk.lost && !bk.lost.length && !bk.missing, bk.missing ? ['no backup was made before the work: npm run backup'] : (bk.lost ?? []).slice(0, 12).map((x) => `${x.name}: ${x.why}`));
step('every link'); run('check-links.mjs', base); const lk = report('links'); row('Every link opens', lk.base === base && !lk.errors?.length, lk.errors ?? ['did not run']);
const wk = run('work.mjs', 'state'); row('Every station worked through', wk.status === 0, wk.stdout.trim().split('\n').slice(0, 14));
row('Whose store it is', !who.length, who);
row('Facts only the owner knows', !la.owner?.length, la.owner ?? []);
if (target === 'astro') {
  step('links, search data and Google feed'); if (!did('verify', base)) run('verify-site.mjs', base); const s = report('verify');
  row('Links, pages and feed', s.base === base && !s.errors?.length, s.errors ?? ['did not run']); row('Titles and descriptions', !s.seo?.length, s.seo ?? []);
  step('buttons, menu, cart'); if (!did('ui', base)) run('verify-ui.mjs', base); const u = report('ui');
  row('Buttons, menu and cart', u.base === base && !u.errors?.length, u.errors ?? ['did not run']);
} else {
  step('links, buttons, menu, policies'); run('verify-live.mjs', process.argv[2], ...process.argv.slice(3)); const s = report('verify'), u = report('ui');
  row('Links, pages and policies', !s.errors?.length, s.errors ?? ['did not run']); row('Titles and descriptions', !s.seo?.length, s.seo ?? []); row('Buttons, menu and cart', !u.errors?.length, u.errors ?? ['did not run']);
}
if (c.platform !== 'shopify') { step('checkout and account'); if (!did('checkout', base)) run('verify-checkout.mjs', base); const k = report('checkout'); row('Checkout and account', k.site === base && !k.errors?.length, k.errors ?? ['did not run']); }

// Every page, on both devices.
const text = async (u) => { const r = await fetch(u, { signal: AbortSignal.timeout(30000) }).catch(() => null); return r?.ok ? r.text() : ''; };
const local = (u) => { const x = new URL(u.replace(/&amp;/g, '&')); return x.pathname + x.search; };
let maps = [`${base}/sitemap.xml`, `${base}/wp-sitemap.xml`], all = new Set(['/']);
for (let i = 0; i < maps.length && i < 40; i++) for (const [, u] of (await text(maps[i])).matchAll(/<loc>\s*(?:<!\[CDATA\[)?(.*?)(?:\]\]>)?\s*<\/loc>/g)) if (/\.xml(\?|$)/.test(u)) maps.push(base + local(u)); else if (!/\/(author|tag|hello-world|sample-page|category\/uncategorized)(\/|$)/.test(u)) all.add(local(u));
const noMap = all.size < 3;
// Not every store has a sitemap, and not every page is in it: follow the links as a visitor does, two steps deep.
for (const from of ['/', ...[...(await text(base + '/')).matchAll(/href=["']([^"']+)["']/g)].map((m) => m[1])].slice(0, 80)) {
  let u; try { u = new URL(from.replace(/&amp;/g, '&'), base); } catch { continue; }
  if (u.origin !== base) continue;
  for (const [, h] of (from === '/' || /shop|collection|categor|guide|polic/i.test(u.pathname) ? await text(u.href) : `href="${u.href}"`).matchAll(/href=["']([^"'#]+)["']/g)) {
    let x; try { x = new URL(h.replace(/&amp;/g, '&'), base); } catch { continue; }
    if (x.origin === base && !x.search && !/\.[a-z0-9]{2,5}$|^\/(wp-|feed|comments|cdn-cgi|_astro|api|cart|checkout|my-account|account|author|tag|xmlrpc|buy)|\/(feed|author|tag|uncategorized)(\/|$)/i.test(x.pathname) && ![x.pathname, `${x.pathname}/`, x.pathname.replace(/\/$/, '')].some((p) => all.has(p))) all.add(x.pathname);
  }
}
for (const p of target === 'astro' ? ['/search?q=a', '/cart', '/track', '/no-such-page'] : ['/cart/']) all.add(p);
const kind = (p) => (/^\/products?\//.test(p) ? 1 : 0), list = [...all].sort((a, b) => kind(a) - kind(b)).slice(0, LIMIT);
step(`${list.length} pages on phone and desktop${all.size > LIMIT ? ` (of ${all.size}; raise FINAL_LIMIT to open all)` : ''}`);
const { chromium } = createRequire(import.meta.url)('playwright');
mkdirSync(`${root}.screens`, { recursive: true });
for (const f of readdirSync(`${root}.screens`)) if (/^all-(phone|desktop)-\d+\.png$/.test(f)) rmSync(`${root}.screens/${f}`);
const faults = new Map(), fault = (m, at) => faults.set(m, [...(faults.get(m) ?? []), at]), sheets = [];
const cacheFile = `${root}.report/final-pages.json`, tileDir = `${root}.report/tiles`;
let kept = existsSync(cacheFile) ? readJson('.report/final-pages.json') : {};
const spot = base + (process.env.STORE_WITH ? ` ${process.env.STORE_WITH}` : ''); // live and hidden theme share an address
if (again || kept.build !== id || kept.base !== spot) { kept = { build: id, base: spot, pages: {} }; rmSync(tileDir, { recursive: true, force: true }); }
mkdirSync(tileDir, { recursive: true });
const digits = (s) => (s ?? '').replace(/\D/g, '').slice(-9), browser = await chromium.launch();
const esc = (s) => s.replace(/[&<>"]/g, (x) => `&#${x.charCodeAt(0)};`);
if (noMap) fault('no sitemap was found, so Google learns about new pages late. In WordPress: Settings > Reading, search engines must be allowed once the store is live', '/sitemap.xml');
for (const [device, viewport, w, h] of [['phone', { width: 390, height: 844 }, 200, 640], ['desktop', { width: 1440, height: 900 }, 300, 420]]) {
  const ctx = await browser.newContext({ viewport, reducedMotion: 'reduce' }), tiles = [];
  const one = async (p) => {
    const at = `${device} ${p}`, png = `${tileDir}/${device}-${Buffer.from(p).toString('hex').slice(0, 180)}.png`;
    if (young(kept.pages[at]) && existsSync(png)) { tiles.push({ p, img: readFileSync(png) }); return; }
    const page = await ctx.newPage(); let mine = 0; const all = fault;
    { const fault = (m, x) => { mine++; all(m, x); };
    page.on('pageerror', (e) => /Transition was/.test(e.message) || fault(`script error: ${e.message.slice(0, 120)}`, at));
    try {
      const go = () => page.goto(base + p, { waitUntil: 'load', timeout: 60000 });
      const r = await go().catch(go), want = p === '/no-such-page' ? 404 : 200;
      if (r.status() !== want) fault(`the page answers ${r.status()}, expected ${want}`, at);
      await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 700) { scrollTo(0, y); await new Promise((f) => setTimeout(f, 35)); } scrollTo(0, 0); });
      await page.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => {});
      const f = await page.evaluate(() => {
        document.querySelectorAll('details').forEach((d) => { if (!d.open) d.dataset.wasClosed = ''; d.open = true; }); // answers inside closed questions count too
        const seen = (e) => e.checkVisibility?.() ?? true, main = document.querySelector('main, #main, #content') ?? document.body;
        const heads = [...main.querySelectorAll('h2, h3, summary')].filter((e) => seen(e) && !e.closest('.pp, article, .product-small, .product, [data-pp-related]')).map((e) => e.textContent.trim().toLowerCase()).filter((x) => x.length > 3);
        return { title: document.title, wide: document.documentElement.scrollWidth - innerWidth, words: main.innerText.trim().split(/\s+/).length, text: document.body.innerText, twice: [...new Set(heads.filter((x, i) => heads.indexOf(x) !== i))],
          photos: [...document.images].filter((i) => seen(i) && i.complete && !i.naturalWidth && i.src).map((i) => i.src.split('/').pop()), tel: [...document.querySelectorAll('a[href^="tel:"]')].map((a) => a.getAttribute('href')), mail: [...document.querySelectorAll('a[href^="mailto:"]')].map((a) => a.getAttribute('href').slice(7).split('?')[0]),
          loading: [...main.querySelectorAll('*')].some((e) => !e.children.length && seen(e) && /^loading\b/i.test(e.textContent.trim())), empty: [...main.querySelectorAll('section, ul')].filter((e) => seen(e) && e.getBoundingClientRect().height > 260 && !e.innerText.trim() && !e.querySelector('img, video, svg, iframe, picture')).length };
      });
      if (f.wide > 1) fault('scrolls sideways', at);
      if (f.words < 12 && !/^.(cart|search)/.test(p)) fault('almost no text on the page', at);
      if (f.loading) fault('still says "Loading" after eight seconds', at);
      if (f.empty) fault('an empty area where a section should be', at);
      for (const x of f.photos.slice(0, 2)) fault(`photo does not load: ${x}`, at);
      if (device === 'desktop') {
        for (const x of f.twice.slice(0, 3)) fault(`the same heading or question twice: "${x.slice(0, 60)}"`, at);
        const cut = f.title.match(/(?:\s|,)([a-z]|and|or|with|for|the|of|to|that|every|your|our|by|on|from)$/i); if (cut) fault(`the page title is cut off: "${f.title}"`, at);
        for (const t of f.tel) if (c.contact.phone && digits(t) !== digits(c.contact.phone)) fault(`another phone number than in the settings: ${t}`, at);
        for (const t of f.mail) if (c.contact.email && t.toLowerCase() !== c.contact.email.toLowerCase()) fault(`another email than in the settings: ${t}`, at);
        for (const m of f.text.matchAll(/(\d+)[- ]day (?:returns|return window|money)|within (\d+) days of delivery/gi)) if (c.returns.windowDays && Number(m[1] ?? m[2]) !== c.returns.windowDays) fault(`says "${m[0]}", but the return window is ${c.returns.windowDays} days`, at);
        const odd = f.text.match(/lorem ipsum|coming soon|\bundefined\b|\[object Object\]|\bNaN\b|Add anything here|Contact form not found|Copyright[^\n]*Flatsome Theme|Hello world!|WooCommerce|\bWordPress\b|\bdropship/i); if (odd) fault(`text that no buyer should see: "${odd[0]}"`, at);
      }
      await page.evaluate(() => { document.querySelectorAll('details[data-was-closed]').forEach((d) => { d.open = false; }); });
      const shot = await page.screenshot({ fullPage: true, clip: { x: 0, y: 0, width: viewport.width, height: Math.min(await page.evaluate(() => document.documentElement.scrollHeight), Math.round((h / w) * viewport.width)) } });
      const img = await sharp(shot).resize({ width: w }).png().toBuffer(); tiles.push({ p, img });
      if (!mine) { writeFileSync(png, img); kept.pages[at] = new Date().toISOString(); }
    } catch (e) { fault(`does not open: ${e.message.split('\n')[0].slice(0, 120)}`, at); }
    }
    await page.close();
  };
  for (let i = 0; i < list.length; i += 4) { await Promise.all(list.slice(i, i + 4).map(one)); writeFileSync(cacheFile, JSON.stringify(kept)); if (i % 40 === 36) step(`${device}: ${i + 4} of ${list.length}`); }
  tiles.sort((a, b) => list.indexOf(a.p) - list.indexOf(b.p));
  const per = device === 'phone' ? 14 : 12, cols = device === 'phone' ? 7 : 4;
  for (let s = 0; s < tiles.length; s += per) {
    const part = tiles.slice(s, s + per), W = cols * (w + 12), H = Math.ceil(part.length / cols) * (h + 34), out = `.screens/all-${device}-${s / per + 1}.png`;
    await sharp({ create: { width: W, height: H, channels: 3, background: '#9a9a9a' } }).composite(part.flatMap((t, k) => { const x = (k % cols) * (w + 12) + 6, y = Math.floor(k / cols) * (h + 34); return [{ input: Buffer.from(`<svg width="${w}" height="26"><text x="0" y="18" font-family="sans-serif" font-size="13" fill="#000">${esc(t.p.slice(0, Math.floor(w / 7)))}</text></svg>`), left: x, top: y }, { input: t.img, left: x, top: y + 26 }]; })).png().toFile(root + out);
    sheets.push(out);
  }
  await ctx.close();
}
await browser.close();
row(`Every page opened (${list.length}, phone and desktop)`, !faults.size, [...faults].map(([m, at]) => `${m} (${at.slice(0, 3).join(', ')}${at.length > 3 ? ` and ${at.length - 3} more` : ''})`));

// What a program cannot see. You look, and you write what you saw.
const questions = {
  identity: 'Whose name, address and phone is this? What did the web search find, and what proves that it is this owner?',
  photos: 'Look at every .screens/photos-*.png. Does each photo show exactly the product under it? Name the products you had doubts about.',
  phonePages: 'Look at every .screens/all-phone-*.png. Which page looks weakest, and what did you change on it?',
  desktopPages: 'Look at every .screens/all-desktop-*.png. Do all pages look like one store, also the cart, the policies and the 404 page?',
  home: 'Read the home page from top to bottom as a buyer. Is anything repeated, vague or untrue?',
  product: 'Open the cheapest, the dearest and one product with options. Are size, material, price, delivery and returns clear without scrolling far?',
  menu: 'Open the menu on the phone. Does every label say where it leads, and are all categories there?',
  checkout: 'Look at .screens/phone-checkout.png. Can a buyer pay with one thumb? Are price, shipping and total the same as on the product page?',
  policies: 'Read shipping, returns, payment, privacy and terms. Do they say the same days, costs and contact as the home page, FAQ and checkout?',
  language: 'Read ten texts aloud. Are there spelling mistakes, two spellings of one word, or claims nobody proved?',
};
const answers = existsSync(`${root}final-review.json`) ? readJson('final-review.json') : {};
const missing = Object.keys(questions).filter((k) => String(answers[k] ?? '').trim().length < 40), old = answers.build !== id;
if (!Object.keys(answers).length) writeFileSync(`${root}final-review.json`, JSON.stringify({ build: '', ...Object.fromEntries(Object.keys(questions).map((k) => [k, ''])) }, null, 2) + '\n');
row('You looked at it yourself', !missing.length && !old, [...missing.map((k) => `${k}: ${questions[k]}`), !missing.length && old ? `the site changed since you wrote your answers. Look again and set "build": "${id}"` : '']);

const open = rows.filter((r) => !r.ok), owner = open.length > 0 && open.every((r) => ['Facts only the owner knows', 'Whose store it is'].includes(r.area));
const verdict = !open.length ? 'READY TO SUBMIT' : owner ? (who.length ? 'DESIGN FINISHED, WAITING FOR THE YES. Hand over the test address and the message from npm run confirm' : 'WAITING FOR THE OWNER. Hand over the test address, not a live store') : 'DO NOT SUBMIT YET';
const md = [`# Final check`, '', `**${verdict}**`, '', `Address: ${base}  `, `Build: ${id}  `, `Checked: ${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC`, '', '| Area | Result |', '|---|---|', ...rows.map((r) => `| ${r.area} | ${r.ok ? 'Passed' : `${r.what.length || 1} open`} |`), '',
  ...open.flatMap((r) => [`## ${r.area}`, '', ...r.what.slice(0, 25).map((x) => `- [ ] ${x}`), r.what.length > 25 ? `- and ${r.what.length - 25} more` : '', '']), '## Pictures to look at', '', ...[...readdirSync(`${root}.screens`).filter((f) => /^photos-\d/.test(f)).map((f) => `.screens/${f}`), ...sheets, ...(c.platform !== 'shopify' ? ['.screens/phone-checkout.png', '.screens/phone-checkout-menu.png'] : [])].map((x) => `- ${x}`), ''].join('\n');
writeFileSync(`${root}FINAL-CHECK.md`, md);
rows.forEach((r) => { console.log(`${r.ok ? 'PASSED ' : 'OPEN   '} ${r.area}`); if (!r.ok) r.what.slice(0, 6).forEach((x) => console.log(`          - ${x}`)); });
console.log(`\n${verdict}. Details: FINAL-CHECK.md. ${open.length ? `Fix the cause, then run this again. Answers go in final-review.json with "build": "${id}".` : 'Send the table in FINAL-CHECK.md to the owner.'}`);
process.exit(open.length ? 1 : 0);

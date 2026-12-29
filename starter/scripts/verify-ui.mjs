// npm run verify:ui -- http://localhost:4321   opens the site in a real browser, on phone and desktop:
// presses every button, tests the purchase path, looks for covered buttons, sideways scroll and script errors, saves screenshots to .screens/
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { buildId, root, saveReport } from './lib.mjs';
const audit = readFileSync(new URL('./audit-page.js', import.meta.url), 'utf8');
const pages = {}, heavy = [];
const base = new URL(process.argv[2] ?? 'http://localhost:4321').origin;
let chromium;
try { ({ chromium } = createRequire(import.meta.url)('playwright')); } catch {
  console.log('SKIPPED: Playwright is not installed. Run "npm i --no-save playwright && npx playwright install chromium", or do the manual clicks in docs/quality-gates.md.');
  process.exit(3);
}
mkdirSync(`${root}.screens`, { recursive: true });
const errors = [];
const browser = await chromium.launch();
for (const [device, viewport] of [['phone', { width: 390, height: 844 }], ['desktop', { width: 1440, height: 900 }]]) {
  const ctx = await browser.newContext({ viewport, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  let at = '';
  const bad = (m) => errors.push(`${device} ${at}: ${m}`);
  page.on('pageerror', (e) => bad(`script error ${e.message}`));
  page.on('console', (m) => m.type() === 'error' && !/status of 404/.test(m.text()) && bad(`console ${m.text()}`));
  // Weight: what a first visit on this device really downloads.
  const sizes = [];
  page.on('response', async (r) => { try { const b = await r.body(); sizes.push([r.request().resourceType(), gzipSync(b).length, r.url()]); } catch { /* redirects have no body */ } });
  const weigh = async () => {
    await page.waitForLoadState('networkidle').catch(() => {});
    const kb = (t) => Math.round(sizes.filter((x) => t.includes(x[0])).reduce((n, x) => n + x[1], 0) / 1024);
    const seen = { html: kb(['document']), css: kb(['stylesheet']), js: kb(['script']), fonts: kb(['font']), photos: kb(['image']) };
    console.log(`WEIGHT ${device} ${at}: ${Object.entries(seen).map(([k, v]) => `${k} ${v} KB`).join(', ')}`);
    for (const [k, max] of Object.entries({ html: 60, css: 20, js: 25, fonts: 220 })) if (seen[k] > max) { heavy.push(`${device} ${k} ${seen[k]} KB, limit ${max}`); bad(`${k} is ${seen[k]} KB, the limit is ${max} KB`); }
    if (seen.photos > 1500) heavy.push(`${device} photos ${seen.photos} KB, limit 1500`);
    if (seen.photos > 1500) console.log(`WARN  photos on the first screen are ${seen.photos} KB. Heaviest: ${sizes.filter((x) => x[0] === 'image').sort((a, b) => b[1] - a[1]).slice(0, 3).map((x) => `${Math.round(x[1] / 1024)} KB ${x[2]}`).join(', ')}`);
  };
  // Text that is hard to read against the plain colour behind it.
  const faint = () => page.evaluate(() => {
    const ctx = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
    const rgba = (c) => { ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = c; ctx.fillRect(0, 0, 1, 1); return [...ctx.getImageData(0, 0, 1, 1).data]; };
    const lum = (c) => c.slice(0, 3).map((v) => v / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((n, v, i) => n + v * [0.2126, 0.7152, 0.0722][i], 0);
    const out = [];
    for (const e of document.querySelectorAll('body *')) {
      if (![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) || !e.checkVisibility() || e.closest('.sr-only, :disabled, [data-off]')) continue;
      let b = e; while (b && rgba(getComputedStyle(b).backgroundColor)[3] < 255) b = b.parentElement;
      const cs = getComputedStyle(e), [x, y] = [lum(rgba(cs.color)), lum(rgba(b ? getComputedStyle(b).backgroundColor : '#fff'))].sort((m, n) => n - m);
      const big = parseFloat(cs.fontSize) >= 24, ratio = (x + 0.05) / (y + 0.05);
      if (ratio < (big ? 3 : 4.5)) out.push(`"${e.textContent.trim().slice(0, 30)}" has contrast ${ratio.toFixed(1)}`);
    }
    return [...new Set(out)].slice(0, 5);
  });
  const open = async (p) => { at = p; await page.goto(base + p, { waitUntil: 'load' }); };
  await open('/');
  await weigh();
  pages[device] = await page.evaluate(audit);
  for (const f of pages[device].missingFonts) bad(`font "${f}" is not loaded, visitors see a system font. Run npm run design, then build again`);
  for (const h of pages[device].holes.slice(0, 3)) bad(`hole between product name and price: ${h}`);
  console.log(`LOOK   ${device} /: photos cover ${Math.round(pages[device].firstScreenPhotos * 100)}% of the first screen, heading ${pages[device].headingRatio} times the text, ${pages[device].sections} sections in ${pages[device].shapes} shapes, main photo after ${pages[device].lcpMs} ms, CLS ${pages[device].cls}`);
  await open('/shop');
  const product = await page.locator('main article a').first().getAttribute('href').catch(() => null);
  const all = await page.locator('main article a').evaluateAll((a) => a.map((x) => x.getAttribute('href')));
  let variable = null;
  for (const p of all.slice(0, 24)) { await open(p); if (await page.locator('[data-option]').count()) { variable = p; break; } }
  const collection = await page.goto(base + '/').then(() => page.locator('a[href^="/collections/"]').first().getAttribute('href').catch(() => null));
  for (const p of ['/', '/shop', collection, product, variable, '/cart', '/contact', '/track', '/faq', '/about', '/search?q=a', '/policies/shipping', '/policies/returns'].filter(Boolean)) {
    await open(p);
    const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    for (const f of await faint()) bad(f);
    if (wide > 1) bad(`scrolls sideways by ${wide}px`);
    await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)); } scrollTo(0, 0); });
    await page.waitForLoadState('networkidle').catch(() => {});
    for (const s of await page.evaluate(() => [...document.images].filter((i) => i.checkVisibility() && i.complete && !i.naturalWidth).map((i) => i.currentSrc || i.src))) bad(`photo did not load ${s}`);
    for (const el of await page.locator('a:visible, button:visible, summary:visible, input:visible, select:visible').all()) {
      const r = await el.evaluate((e) => {
        if (e.disabled || e.classList.contains('sr-only') || e.className?.includes?.('sr-only')) return null;
        e.scrollIntoView({ block: 'center', inline: 'start', behavior: 'instant' });
        const b = e.getClientRects()[0]; if (!b) return null;
        const hit = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2);
        const name = (e.getAttribute('aria-label') || e.textContent || e.name || '').trim().slice(0, 40);
        const label = e.closest('label');
        return { name, tag: e.tagName, blocked: !(hit && (e.contains(hit) || hit.contains(e) || label?.contains(hit) || e.closest('article')?.contains(hit))), small: (e.tagName === 'BUTTON' || e.classList.contains('btn')) && (b.width < 24 || b.height < 24) };
      });
      if (r?.blocked) bad(`"${r.name}" is covered and cannot be clicked`);
      if (r?.small) bad(`"${r.name}" is too small to tap`);
    }
    await page.evaluate(() => scrollTo(0, 0));
    await page.screenshot({ path: `${root}.screens/${device}-${p.replace(/\W+/g, '-').replace(/^-|-$/g, '') || 'home'}.png`, fullPage: true });
  }
  await open('/');
  const menu = page.locator('[data-menu-open]');
  if (await menu.isVisible()) {
    await menu.click();
    if (!(await page.locator('[data-menu]').isVisible())) bad('menu button does not open the menu');
    await page.locator('[data-menu-close]').click();
    if (await page.locator('[data-menu]').isVisible()) bad('menu does not close');
  }
  if (await page.locator('main details').count()) { const d = page.locator('main details').first(); await d.locator('summary').click(); if (!(await d.evaluate((e) => e.open))) bad('question does not open'); }
  for (const p of new Set([product, variable].filter(Boolean))) {
    await open(p);
    const thumbs = page.locator('[data-thumb]');
    if (await thumbs.count() > 1) { await thumbs.nth(1).click(); if ((await thumbs.nth(1).getAttribute('aria-pressed')) !== 'true') bad('photo button does not change the photo'); }
    if (device === 'phone') {
      const top = await page.locator('[data-price]').evaluate((e) => e.getBoundingClientRect().top + scrollY);
      if (top > 1300) bad(`price is ${Math.round(top)}px down the page: shoppers must scroll past too many photos`);
    }
    if (p === variable) {
      const before = await page.locator('[data-id]').getAttribute('value');
      for (const o of await page.locator('[data-option]').all()) { await o.check({ force: true }); if (await page.locator('[data-now]').isEnabled() && (await page.locator('[data-id]').inputValue()) !== before) break; }
      if ((await page.locator('[data-option]').count()) > 1 && (await page.locator('[data-id]').inputValue()) === before) bad('choosing an option does not change the variant');
      const live = await page.locator('[data-price]').textContent();
      const served = await (await page.request.get(page.url())).text();
      if (!served.includes(`data-price>${live}<`) && !served.includes(live)) bad('price after choosing an option differs from the server page');
    }
    if (!(await page.locator('[data-now]').count()) || !(await page.locator('[data-now]').isEnabled())) continue;
    await page.locator('[data-step="1"]').click();
    if ((await page.locator('#qty').inputValue()) !== '2') bad('plus button does not raise the quantity');
    const id = await page.locator('[data-id]').inputValue();
    const add = page.locator('[data-add]');
    if (await add.count()) {
      await add.click();
      if ((await page.locator('[data-cart-count]').textContent()) === '0' || !(await page.locator('[data-cart-count]').isVisible())) bad('Add to cart does not change the cart count');
      await open('/cart');
      await page.locator('[data-lines] li').first().waitFor({ timeout: 15000 }).catch(() => bad('cart stays empty after Add to cart'));
      const href = await page.locator('[data-checkout]').getAttribute('href');
      if (!href?.includes(`${id}:2`)) bad(`checkout link misses the item: ${href}`);
      await page.screenshot({ path: `${root}.screens/${device}-cart-with-items.png`, fullPage: true });
      await page.locator('[data-lines] button').first().click();
      await open(p); if (p === variable) await page.goto(`${base}${p}?variant=${id}`);
    }
    const [req] = await Promise.all([page.waitForRequest((r) => r.isNavigationRequest() && /\/checkout|\/cart\/\d+:/.test(r.url()), { timeout: 8000 }).catch(() => null), page.locator('[data-now]').click({ noWaitAfter: true })].map((x) => Promise.resolve(x)));
    if (!req) bad('Buy now does not open the checkout'); else if (!req.url().includes(`add-to-cart=${id}`) && !req.url().includes(`/cart/${id}:`)) bad(`Buy now sends the wrong item: ${req.url()}`);
  }
  await ctx.close();
}
await browser.close();
saveReport('ui', { base, errors: [...new Set(errors)], pages, heavy });
[...new Set(errors)].forEach((e) => console.log(`ERROR ${e}`));
console.log(`${errors.length ? 'FAILED' : 'PASSED'}: browser test on phone and desktop. Now open the pictures in .screens/ and judge them against docs/design.md. BUILD ${buildId()}`);
process.exit(errors.length ? 1 : 0);

// npm run verify:checkout -- https://store.com
// Puts one product in the cart like a buyer on a phone and on a desktop, and tests the pages that WordPress shows: checkout and account.
// It never fills in a card and never presses "Place order".
import './preview-key.mjs';
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { readConfig, root, saveReport } from './lib.mjs';
const c = readConfig(), site = new URL(process.argv[2] ?? c.siteUrl).origin;
if (c.platform === 'shopify') { console.log("SKIPPED: Shopify's own checkout needs no test here."); process.exit(0); }
// First, without a browser: does WooCommerce itself answer where the checkout talks to it? A page with status 200 proves nothing.
const bare = (u) => u.replace(/\/$/, '').replace('://www.', '://');
const local = /localhost|127\.0\.0\.1/.test(site);
const shopUrl = !local && c.wooUrl && !/example\.com/.test(c.wooUrl) && bare(c.wooUrl) !== bare(c.siteUrl) ? new URL(c.wooUrl).origin : site;
const look = async (u, init) => { try { const r = await fetch(u, { ...init, signal: AbortSignal.timeout(30000) }), t = (await r.text()).trim(); return { status: r.status, url: r.url, moved: new URL(r.url).host !== new URL(u).host, json: t.startsWith('{'), cache: r.headers.get('cf-cache-status') ?? '', guard: r.headers.get('cf-mitigated'), ours: /\/_astro\//.test(t), t }; } catch (e) { return { status: 0, t: '', cache: '', err: e.message }; } };
if (process.argv.includes('--quick')) {
  const ajax = await look(`${shopUrl}/?wc-ajax=get_refreshed_fragments`, { method: 'POST' }), api = await look(`${shopUrl}/wp-json/wc/store/v1/cart`), pay = await look(`${shopUrl}/checkout/`), why = [];
  if (c.siteUrl !== c.wooUrl && bare(c.siteUrl) === bare(c.wooUrl)) why.push('siteUrl and wooUrl differ only by "www". Write both the same, build and deploy again');
  if (!(ajax.status === 200 && ajax.json && /cart_hash|fragments/.test(ajax.t))) why.push(ajax.err ? `no answer: ${ajax.err}` : ajax.guard || ajax.status === 403 ? 'Cloudflare or a security plugin blocks the request. Add an exception for /?wc-ajax= and /wp-json/' : ajax.moved ? `the request is sent on to ${new URL(ajax.url).host}, and loses its data on the way. Use one spelling of the address everywhere` : ajax.ours ? 'the storefront answered instead of WordPress. Use the newest src/middleware.ts, the same siteUrl and wooUrl, and a Worker route, not a custom domain' : ajax.status >= 500 ? 'the WordPress server reports an error: WooCommerce > Status > Logs' : `the answer does not come from WooCommerce (${ajax.status}). Another page or a cache answers there`);
  if (!api.json) why.push(`/wp-json/wc/store/v1/cart gives no data (${api.status}): the REST interface is blocked or does not reach WordPress`);
  if (/HIT/i.test(pay.cache + ajax.cache)) why.push('the checkout comes from a cache. Exclude /checkout, /cart, /my-account, /?wc-ajax= and /wp-json/wc/ from every cache');
  console.log(why.length ? `FAILED: the checkout at ${shopUrl} cannot take orders, even if the page opens.\n${why.map((x) => `CAUSE  ${x}`).join('\n')}\nStep by step: docs/checkout.md` : `PASSED: WooCommerce answers at ${shopUrl}. This is only the first step: run verify:checkout without --quick.`);
  process.exit(why.length ? 1 : 0);
}
let chromium; try { ({ chromium } = createRequire(import.meta.url)('playwright')); } catch { console.log('SKIPPED: Playwright is not installed. Do the list "Checkout by hand" in docs/quality-gates.md.'); process.exit(3); }
mkdirSync(`${root}.screens`, { recursive: true });
const errors = [], notes = [], bad = (m) => errors.includes(m) || errors.push(m);
const browser = await chromium.launch();
for (const [device, viewport] of [['phone', { width: 390, height: 844 }], ['desktop', { width: 1440, height: 900 }]]) {
  const ctx = await browser.newContext({ viewport }), page = await ctx.newPage(); let at = '';
  const say = (m) => bad(`${device} ${at}: ${m}`);
  page.on('pageerror', (e) => /Transition was (aborted|skipped)/.test(e.message) || say(`script error ${e.message.slice(0, 160)}`));
  // The buyer's way: a product page, then "Buy now", or the shop's own button.
  at = 'product'; let opened = false, shop = site;
  await page.goto(`${site}/shop`, { waitUntil: 'load' });
  const list = await page.locator('a[href*="/products/"], a[href*="/product/"]').evaluateAll((a) => [...new Set(a.map((x) => x.href))].slice(0, 12));
  for (const p of list) {
    await page.goto(p, { waitUntil: 'load' });
    const now = page.locator('[data-now], [data-pp-buynow]').first(), add = page.locator('.single_add_to_cart_button').first();
    const button = (await now.count()) && (await now.isEnabled()) ? now : (await add.count()) && (await add.isEnabled()) ? add : null;
    if (!button) continue;
    for (const s of await page.locator('table.variations select').all()) await s.selectOption({ index: 1 }).catch(() => {});
    await button.click(); await page.waitForLoadState('load').catch(() => {}); await page.waitForTimeout(1500);
    if (!/\/checkout/.test(page.url())) await page.goto(`${site}/checkout/`, { waitUntil: 'load' });
    if (/\/checkout/.test(page.url())) { opened = true; shop = new URL(page.url()).origin; break; }
  }
  if (!opened) { say(`no product reaches the checkout. The last page was ${page.url()}`); await ctx.close(); continue; }

  at = 'checkout';
  const classic = await page.locator('form.checkout').count(), blocks = await page.locator('.wc-block-checkout').count();
  if (!classic && !blocks) say('the page has no checkout form');
  // WooCommerce calculates and places the order through this address. The storefront must not answer there.
  if (classic) {
    const ajax = await page.evaluate(async () => { const u = (window.wc_checkout_params?.wc_ajax_url ?? '/?wc-ajax=%%endpoint%%').replace('%%endpoint%%', 'get_refreshed_fragments'); const r = await fetch(u, { method: 'POST' }); const t = await r.text(); return { u, ok: r.ok && t.trim().startsWith('{'), start: t.trim().slice(0, 60) }; }).catch((e) => ({ ok: false, u: 'wc-ajax', start: e.message }));
    if (!ajax.ok) say(`${ajax.u} does not answer as WooCommerce (it starts with "${ajax.start}"). Orders cannot be placed. With one domain this address must reach WordPress: docs/deploy.md, "One domain"`);
  }
  const busy = page.locator('.blockUI.blockOverlay:visible, .wc-block-components-loading-mask:visible, .wc-block-checkout.is-loading:visible');
  let still = true; for (let i = 0; i < 24 && still; i++) { await page.waitForTimeout(500); still = (await busy.count()) > 0; }
  if (still) say('the loading mark never goes away, so the buyer cannot pay');
  await page.screenshot({ path: `${root}.screens/${device}-checkout.png`, fullPage: true });
  const f = await page.evaluate(() => {
    const seen = (e) => e.checkVisibility?.() ?? true, main = document.querySelector('form.checkout, .wc-block-checkout') ?? document.body;
    const fields = [...main.querySelectorAll('input:not([type=hidden],[type=checkbox],[type=radio]), select, iframe')].filter((e) => seen(e) && e.getBoundingClientRect().height > 24).map((e) => ({ n: e.name || e.id || e.title || 'field', w: Math.round(e.getBoundingClientRect().width), size: parseFloat(getComputedStyle(e).fontSize), frame: e.tagName === 'IFRAME' }));
    const boxed = (e) => { let n = 0; for (let x = e; x && x !== document.body; x = x.parentElement) { const s = getComputedStyle(x), b = x.getBoundingClientRect(); if (b.width < innerWidth - 4 && (parseFloat(s.borderLeftWidth) > 0 || (s.backgroundColor !== 'rgba(0, 0, 0, 0)' && s.backgroundColor !== getComputedStyle(document.body).backgroundColor))) n++; } return n; };
    const box = main.querySelector('.payment_box, .wc-block-components-radio-control-accordion-content');
    const first = main.querySelector('#billing_first_name, #billing_email, #email, #shipping-first_name');
    return { gap: first ? first.getBoundingClientRect().left / innerWidth : 0, wide: document.documentElement.scrollWidth - innerWidth, fields, boxes: box ? boxed(box) : 0, pay: main.querySelectorAll('input[name=payment_method], .wc-block-components-payment-method-label, [name=radio-control-wc-payment-method-options]').length, login: /must be logged in/i.test(main.textContent), text: document.body.innerText };
  });
  if (f.wide > 1) say(`scrolls sideways by ${f.wide}px`);
  if (!f.pay) say('no payment method is offered');
  if (f.login) say('buyers must log in first. Google expects a checkout without an account');
  if (device === 'phone') {
    for (const x of f.fields.filter((x) => x.frame && x.w < 290)) say(`the card field is only ${x.w}px wide, so the number, date and code do not fit`);
    for (const x of f.fields.filter((x) => !x.frame && x.size < 16).slice(0, 2)) say(`"${x.n}" has text of ${x.size}px: an iPhone zooms in on fields under 16px`);
    if (f.boxes > 2) say(`the payment fields sit in ${f.boxes} boxes inside each other. Use kit/wordpress/checkout.css`);
  }
  if (device === 'desktop') {
    for (const x of f.fields.filter((x) => !x.frame && !/coupon|search|card|cvc|exp/i.test(x.n) && x.w > 2 && x.w < 200).slice(0, 2)) say(`the field "${x.n}" is only ${x.w}px wide, so an address does not fit`);
    if (f.gap > 0.3) say(`the form starts at ${Math.round(f.gap * 100)}% of the page width, with nothing on its left. The columns are broken. Use kit/wordpress/checkout.css`);
  }
  if (!/privacy/i.test(f.text) || !/terms/i.test(f.text)) notes.push(`${device} checkout: no visible link to the privacy policy or the terms`);

  for (const [name, path] of [['checkout', '/checkout/'], ['account', '/my-account/']]) {
    at = name; const r = await page.goto(shop + path, { waitUntil: 'load' }).catch(() => null);
    if (!r || r.status() >= 400) { say(`${path} answers ${r?.status() ?? 'nothing'}`); continue; }
    const p = await page.evaluate(() => ({ wide: document.documentElement.scrollWidth - innerWidth, text: document.body.innerText, dead: [...document.querySelectorAll('a[href]')].filter((a) => /^(#|https?:\/\/(url|example\.com)\/?)$/.test(a.getAttribute('href'))).map((a) => a.getAttribute('href')), homes: [...document.querySelectorAll('header a[href], #masthead a[href]')].map((a) => a.href) }));
    if (p.wide > 1) say(`scrolls sideways by ${p.wide}px`);
    if (p.dead.filter((x) => x !== '#').length) say(`sample links from the theme are still there: ${[...new Set(p.dead)].join(', ')}`);
    for (const m of p.text.match(/Copyright[^\n]*Flatsome Theme|Add anything here[^\n]*|Add any text here[^\n]*|Contact form not found|Hello world!|Proudly powered by WordPress/gi) ?? []) say(`sample text from the theme: "${m}"`);
    if (p.homes.length && !p.homes.some((h) => new URL(h).pathname === '/')) say('the logo does not lead to the home page');
    const burger = page.locator('header :is(button, a, summary):is([aria-label*="menu" i], [aria-controls*="menu" i], [data-open*="menu" i], [data-menu-open]), #primary-mobile-menu').first();
    if (device === 'phone' && (await burger.count()) && (await burger.isVisible())) {
      const count = () => page.locator('a:visible').count(), before = await count();
      await burger.click().catch(() => {}); await page.waitForTimeout(700);
      if ((await count()) <= before) say('the menu button does not open a menu');
      await page.screenshot({ path: `${root}.screens/phone-${name}-menu.png` });
    }
    await page.goto(shop + path, { waitUntil: 'load' }).catch(() => {});
    if (name === 'account') await page.screenshot({ path: `${root}.screens/${device}-account.png`, fullPage: true });
  }
  await ctx.close();
}
await browser.close();
saveReport('checkout', { site, errors, notes });
errors.forEach((e) => console.log(`ERROR ${e}`)); notes.forEach((e) => console.log(`NOTE  ${e}`));
console.log(`${errors.length ? 'FAILED' : 'PASSED'}: checkout and account on phone and desktop. Look at .screens/phone-checkout.png and phone-checkout-menu.png yourself. Do not ask the owner to test what this shows.`);
process.exit(errors.length ? 1 : 0);

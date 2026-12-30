// npm run verify:live -- https://store-address [--with "preview_theme_id=123"] [--login state.json]
// Tests a Shopify or WordPress store in a real browser, on phone and desktop. It opens pages, chooses options and adds to the cart. It never checks out.
// The results go to the same reports as the storefront tests, so "npm run score" works for every platform.
import './preview-key.mjs';
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync } from 'node:fs';
import { accessFaults } from './access.mjs';
import { faintText } from './contrast.mjs';
import { buildId, readConfig, root, saveReport } from './lib.mjs';
import { formatProblems, timesIn } from '../src/lib/page-format.mjs';
const arg = (n) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : null; };
const start = new URL(process.argv[2]), base = start.origin, extra = arg('--with');
let chromium; try { ({ chromium } = createRequire(import.meta.url)('playwright')); } catch { console.log('SKIPPED: Playwright is not installed. See docs/score.md, "Without Playwright".'); process.exit(3); }
const audit = readFileSync(new URL('./audit-page.js', import.meta.url), 'utf8'), c = readConfig();
mkdirSync(`${root}.screens`, { recursive: true });
const times = { handling: new Map(), transit: new Map() };
const links = [], buttons = [], seo = [], owner = [], pages = {}, withoutIntro = [];
const browser = await chromium.launch();
const add = (list, m) => { if (!list.includes(m)) list.push(m); }, faint = new Map();
const url = (p) => { const u = new URL(p, base); if (extra) for (const [k, v] of new URLSearchParams(extra)) u.searchParams.set(k, v); return u.href; };
const kinds = { shipping: /shipping|delivery/i, returns: /refund|return/i, payment: /payment|billing/i, privacy: /privacy/i, terms: /terms/i, contact: /contact/i, about: /about/i, faq: /faq|question/i, track: /track/i, sizes: /siz(?:e|ing)-/i };
let plan = [];
for (const [device, viewport] of [['desktop', { width: 1440, height: 900 }], ['phone', { width: 390, height: 844 }]]) {
  const ctx = await browser.newContext({ viewport, reducedMotion: 'reduce', ...(arg('--login') ? { storageState: arg('--login') } : {}), ...(device === 'phone' ? { hasTouch: true } : {}) });
  const page = await ctx.newPage(); let at = '/';
  page.on('pageerror', (e) => add(buttons, `${device} ${at}: script error ${e.message.slice(0, 140)}`));
  const open = async (p) => { at = new URL(p, base).pathname; const r = await page.goto(url(p), { waitUntil: 'load', timeout: 45000 }).catch(() => null); await page.waitForTimeout(400); return r?.status() ?? 0; };
  const shot = async (name) => { await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 50)); } scrollTo(0, 0); }); await page.waitForTimeout(300); await page.screenshot({ path: `${root}.screens/${device}-${name}.png`, fullPage: true }).catch(() => {}); };
  const first = await open(start.pathname);
  if (first !== 200) { console.error(`The store answered ${first || 'nothing'} at ${start.href}. A password page or a firewall must be opened by the owner first.`); process.exit(2); }
  if (await page.locator('form[action*="/password"]').count()) { console.error('The store shows its password page. Test through the preview link of the theme.'); process.exit(2); }
  pages[device] = await page.evaluate(audit); await shot('home');
  for (const f of await accessFaults(page)) faint.set(f, new Set([...(faint.get(f) ?? []), '/']));
  for (const f of await page.evaluate(faintText)) faint.set(f, new Set([...(faint.get(f) ?? []), '/']));
  for (const f of pages[device].missingFonts) add(buttons, `${device} /: font "${f}" is not loaded, visitors see a system font`);
  if (device === 'desktop') {
    const all = await page.evaluate(() => [...document.querySelectorAll('a[href]')].map((a) => [a.getAttribute('href'), a.href, (a.textContent.trim() || a.getAttribute('aria-label') || a.querySelector('img')?.alt || '').slice(0, 60)]));
    for (const [raw, , name] of all) { if (raw === '#' || raw === '' || /^javascript:/i.test(raw)) add(links, `/: link "${name}" goes nowhere`); if (!name) add(links, `/: a link to ${raw} has no text`); }
    const own = [...new Set(all.map((x) => x[1]).filter((h) => h.startsWith(base)).map((h) => new URL(h).pathname))].filter((p) => !/\/(cart|checkout|account|my-account|wp-admin|wp-login|category|tag|author|feed|blogs|hello-world|\d{4})(\/|$)/.test(p));
    const is = (re) => own.filter((p) => re.test(p));
    plan = [...new Set([...is(/\/(collections|product-category|shop)(\/|$)/).slice(0, 4), ...is(/\/products?\/[^/]+/).slice(0, 5), ...is(/\/(policies|pages)\/|\/[^/]+\/?$/).filter((p) => p !== '/')])].slice(0, 40);
    for (const [kind, re] of Object.entries(kinds)) if (kind !== 'sizes' && !own.some((p) => re.test(p))) add(links, `the home page has no link to a ${kind} page (header or footer)`);
    // Two pages about one subject: sooner or later they promise different things.
    const found = [...own]; for (const x of ['refund-return-policy', 'refund_returns', 'refund-policy', 'return-policy', 'returns', 'shipping-delivery', 'shipping-returns', 'track-order', 'track-your-order', 'order-tracking', 'terms-and-conditions', 'terms-conditions', 'contact-us', 'about-us', 'faqs']) if (!found.some((p) => p.replace(/^\/pages/, '').replaceAll('/', '') === x)) { const r = await fetch(`${base}/${x}/`, { redirect: 'manual' }).catch(() => null); if (r?.status === 200) found.push(`/${x}/`); }
    for (const [kind, re] of Object.entries(kinds)) { const twins = [...new Set(found.filter((p) => !/\/(products?|product-category|collections|guides|blogs?)\//.test(p) && re.test(p.split('/').filter(Boolean).pop() ?? '')).map((p) => p.replace(/\/$/, '')))]; if (twins.length > 1 && kind !== 'payment') add(links, `${twins.length} pages about ${kind}: ${twins.join(', ')}. Keep one, redirect the other, correct every link`); }
    const look = await page.evaluate(() => {
      const left = (e) => (e ? Math.round(e.getBoundingClientRect().left) : null), file = (i) => (i.currentSrc || i.src).split('?')[0].split('/').pop().replace(/-\d+x\d+(?=\.)/, '');
      const cats = [...document.querySelectorAll('.st-cats li img')].map(file), logo = document.querySelector('header .logo a, header #logo a, header .header__heading-link, header a[href="/"], header a[rel=home]');
      const rows = [...document.querySelectorAll('.st-head h2, .st-foot .st-name, .st-foot .st-ask')].filter((e) => e.checkVisibility?.() ?? true), t = document.title.split(/\s[-|–]\s/);
      return { cats: cats.length, own: new Set(cats).size, logo: left(logo), text: rows.length ? Math.min(...rows.map(left)) : null, centered: !!document.querySelector('header.logo-center, header .logo-center, .show-logo-center'), twice: t.length > 1 && t[0].trim() === t[1].trim() };
    });
    if (look.cats > look.own) add(buttons, `/: ${look.cats} categories show only ${look.own} different photos. Every category needs its own`);
    if (!look.centered && look.logo !== null && look.text !== null && Math.abs(look.logo - look.text) > 24) add(buttons, `desktop /: the name in the header starts at ${look.logo}px and the content at ${look.text}px. Give both the same width`);
    if (look.twice) add(seo, `/: the page title says the store name twice. Write what is sold first`);
  } else plan = plan.filter((p, i) => /\/products?\//.test(p) || i % 3 === 0 || kinds.returns.test(p));
  const burger = page.locator('header :is(button, summary, a):is([aria-label*="menu" i], [aria-controls*="menu" i], [data-open*="menu" i], .header__icon--menu)').first();
  if (device === 'phone' && (await burger.count()) && (await burger.isVisible())) { await burger.click().catch(() => {}); await page.waitForTimeout(500); if (!(await page.locator('nav a:visible, .mobile-sidebar a:visible, .menu-drawer a:visible').count())) add(buttons, 'phone /: the menu button does not open the menu'); }
  for (const p of plan) {
    const status = await open(p);
    if (status !== 200) { add(links, `${p} answers ${status}`); continue; }
    const f = await page.evaluate(() => {
      const main = document.querySelector('main') ?? document.body, seen = (e) => e.checkVisibility?.() ?? true;
      const text = (main.querySelector('.st-page, .shopify-policy__body, .rte, .entry-content, .page-inner') ?? main).cloneNode(true); text.querySelectorAll('footer, header, script, style, .st-foot').forEach((x) => x.remove());
      return { h1: [...document.querySelectorAll('h1')].filter(seen).length, title: document.title, desc: document.querySelector('meta[name=description]')?.content ?? '', wide: document.documentElement.scrollWidth - innerWidth, html: text.innerHTML,
        broken: [...document.images].filter((i) => seen(i) && i.complete && !i.naturalWidth && i.src).map((i) => i.src.split('/').pop()).slice(0, 3), noalt: [...main.querySelectorAll('img:not([alt])')].length, dead: [...main.querySelectorAll('a')].filter((a) => ['#', '', null].includes(a.getAttribute('href')) && seen(a) && a.textContent.trim() && !a.matches('.reset_variations, [role=button], [data-toggle], [data-open]')).map((a) => a.textContent.trim().slice(0, 40)).slice(0, 3),
        ld: [...document.querySelectorAll('script[type="application/ld+json"]')].map((s) => s.textContent).join(' '), price: main.querySelector('[data-pp-price], .price')?.textContent.trim() ?? '' };
    });
    if (device === 'desktop') for (const x of await accessFaults(page)) faint.set(x, new Set([...(faint.get(x) ?? []), p]));
    for (const x of await page.evaluate(faintText)) faint.set(x, new Set([...(faint.get(x) ?? []), p]));
    if (f.wide > 1) add(buttons, `${device} ${p}: scrolls sideways by ${f.wide}px`);
    if (f.broken.length) add(links, `${p}: photos do not load: ${f.broken.join(', ')}`);
    if (f.dead.length) add(links, `${p}: links that go nowhere: ${f.dead.join(', ')}`);
    const isProduct = /\/products?\/[^/]+/.test(p), kind = Object.entries(kinds).find(([, re]) => re.test(p.split('/').filter(Boolean).pop() ?? ''))?.[0];
    if (device === 'desktop') {
      if (f.h1 === 0) add(links, `${p}: no heading. The page does not say what it is`);
      if (f.h1 !== 1) add(seo, `${p}: ${f.h1} main headings, needs exactly one`);
      if (f.title.length < 10 || f.title.length > 75) add(seo, `${p}: page title has ${f.title.length} characters`);
      if (f.desc.length < 50) add(seo, `${p}: search description is missing or short (set it in the page's SEO fields)`);
      if (f.noalt) add(seo, `${p}: ${f.noalt} photos without an alt text`);
      if (isProduct && !/"@type"\s*:\s*"Product/.test(f.ld)) add(seo, `${p}: no product data for Google`);
      const t = timesIn(f.html); for (const k of ['handling', 'transit']) for (const x of t[k]) times[k].set(x, [...new Set([...(times[k].get(x) ?? []), p])]);
      if (/\bcolour|\bgrey\b/i.test(f.html.replace(/<[^>]+>/g, ' ')) && c.locale === 'en-US') add(seo, `${p}: British spelling (colour, grey) in a US store`);
      if (kind && !isProduct) for (const x of formatProblems(kind, f.html)) add(links, `${p}: ${x}`);
    }
    if (isProduct && device === 'desktop') {
      const g = await page.evaluate(() => { const b = document.querySelector('.pp-buy')?.getBoundingClientRect(), a = document.querySelector('.pp .single_add_to_cart_button, .pp [data-pp-add]'), n = document.querySelector('.pp .pp-btn.is-line'), pr = document.querySelector('[data-pp-price]')?.getBoundingClientRect(); const bg = (e) => (e ? getComputedStyle(e).backgroundColor : null); return { price: pr ? Math.round(pr.top + scrollY) : 0, same: !!a && !!n && bg(a) === bg(n) && bg(a) !== 'rgba(0, 0, 0, 0)' }; });
      if (g.price > 900) add(buttons, `desktop ${p}: the price is ${g.price}px down the page. Price and button belong beside the photo`);
      if (g.same) add(buttons, `${p}: "Add to cart" and "Buy now" look the same. Only one button may be filled`);
    }
    if (isProduct) {
      const main = page.locator('[data-pp-add], .single_add_to_cart_button').first();
      if (device === 'phone') { const top = await page.locator('[data-pp-price], .price').first().evaluate((e) => e.getBoundingClientRect().top + scrollY).catch(() => 0); if (top > 1000) add(buttons, `phone ${p}: the price is ${Math.round(top)}px down the page`); }
      const radios = page.locator('.pp input[type=radio], .pp .pp-pill[aria-pressed], .pp .variable-item:not(.disabled)');
      const groups = page.locator('.pp-option, .pp table.variations tr, .pp .variations .pp-row');
      if (await radios.count()) for (let g = 0; g < Math.max(1, await groups.count()); g++) { const inGroup = (await groups.count()) ? groups.nth(g).locator('input[type=radio], .pp-pill[aria-pressed], .variable-item:not(.disabled)') : radios; const n = await inGroup.count(); for (let i = 0; i < n; i++) { const o = inGroup.nth(i); if ((await o.getAttribute('aria-pressed')) === 'true' || (await o.isChecked().catch(() => false))) break; if (!/is-off/.test((await o.evaluate((e) => (e.closest('.pp-pill') ?? e).className)) ?? '')) { await o.click({ force: true }).catch(() => {}); break; } } }
      await page.waitForTimeout(500);
      if (!(await main.count())) { if (!/out of stock|sold out/i.test(await page.locator('.pp-buy, main').first().innerText())) add(buttons, `${p}: no Add to cart button`); }
      else if (await main.isEnabled() && !(await main.evaluate((e) => /disabled/.test(e.className)))) {
        const items = async () => page.evaluate(async () => { const s = await fetch('/cart.js', { headers: { accept: 'application/json' } }).then((r) => (r.ok ? r.json() : null)).catch(() => null); if (s && 'item_count' in s) return s.item_count; const w = await fetch('/wp-json/wc/store/v1/cart').then((r) => (r.ok ? r.json() : null)).catch(() => null); return w ? w.items_count : null; });
        const before = await items(); await Promise.all([page.waitForLoadState('load').catch(() => {}), main.click({ timeout: 5000 }).catch((e) => add(buttons, `${device} ${p}: Add to cart cannot be pressed (${e.message.split('\n')[0].slice(0, 90)})`))]); await page.waitForTimeout(2500);
        const after = await items(); if (before !== null && !(after > before)) add(buttons, `${device} ${p}: Add to cart does not add the product`);
      }
      await open(p);
    }
    await shot(p.split('/').filter(Boolean).join('-').slice(0, 60));
  }
  for (const p of ['/cart']) { const s = await open(p); if (s !== 200) add(links, `${p} answers ${s}`); await shot('cart'); }
  await ctx.close();
}
await browser.close();
// One time on every page, and the one from the settings.
for (const [k, want] of [['handling', c.shipping.handlingDays], ['transit', c.shipping.transitDays]]) {
  const right = want && `${want.min}-${want.max}`, wrong = [...times[k]].filter(([x]) => right && x !== right);
  if (times[k].size > 1 || wrong.length) add(links, `${k} time: ${[...times[k]].map(([x, on]) => `${x} days on ${on.slice(0, 4).join(', ')}`).join('; ')}${right ? `. The settings say ${right}` : ''}. Every page must say the same, Google compares them`);
}
// The same fault in a header or footer counts once, not for each page.
for (const [x, on] of faint) add(buttons, `${[...on][0]}: ${x}${on.size > 1 ? ` (on ${on.size} pages)` : ''}`);
const err404 = await fetch(`${base}/no-such-page-xyz`).then((r) => r.status).catch(() => 0); if (err404 !== 404) add(links, `a page that does not exist answers ${err404}, must be 404`);
saveReport('verify', { base, errors: links, seo, withoutIntro }); saveReport('ui', { base, errors: buttons, pages, heavy: [] });
for (const [n, l] of [['ERROR', links], ['ERROR', buttons], ['SEO', seo]]) l.forEach((x) => console.log(`${n}  ${x}`));
console.log(`${links.length + buttons.length ? 'FAILED' : 'PASSED'}: ${plan.length + 2} pages of ${base}, phone and desktop. ${seo.length} SEO points. Pictures are in .screens/. BUILD ${buildId()}. The cart of this test browser is empty again when it closes, nothing was ordered.`);
process.exit(links.length + buttons.length ? 1 : 0);

// Proof that the owner can change the store alone. Three looks at the test place, never at a store that visitors see:
//   npm run probe -- before  https://TEST-ADDRESS [--with "preview_theme_id=123"] [--login state.json]
//   Now change, in the admin and not in code: the accent color, the phone number, and add one test product with a photo to a category.
//   npm run probe -- changed https://TEST-ADDRESS     everything must have followed, on every page
//   Change all three back and delete the test product.
//   npm run probe -- back    https://TEST-ADDRESS     everything must be as before
// --no-product "why" when the test place shares its products with the live store (a hidden Shopify theme).
import './preview-key.mjs';
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { root } from './lib.mjs';
const step = process.argv[2], where = process.argv[3], arg = (n) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : null; }, file = `${root}.report/probe.json`;
if (!['before', 'changed', 'back'].includes(step) || !/^https?:/.test(where ?? '')) { console.error('Use: npm run probe -- before|changed|back https://TEST-ADDRESS'); process.exit(1); }
const kept = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {}, base = new URL(where).origin;
if (step !== 'before' && kept.base !== base) { console.error('First: npm run probe -- before'); process.exit(1); }
if (step === 'back' && !kept.changed?.ok) { console.error('First: npm run probe -- changed, until it passes'); process.exit(1); }
let chromium; try { ({ chromium } = createRequire(import.meta.url)('playwright')); } catch { console.error('Playwright is missing: docs/score.md'); process.exit(3); }
const browser = await chromium.launch(), page = await (await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce', ...(arg('--login') ? { storageState: arg('--login') } : {}) })).newPage();
const go = async (path) => { const u = new URL(path, base); u.searchParams.set('probe', Date.now()); await page.goto(u.href, { waitUntil: 'load', timeout: 60000 }); await page.waitForTimeout(600); };
const look = (old) => page.evaluate((was) => {
  const t = document.createElement('i'); t.style.cssText = 'position:absolute;background:var(--pp-accent, var(--c-accent, var(--st-accent)))'; (document.querySelector('.st, .pp') ?? document.body).append(t); const accent = getComputedStyle(t).backgroundColor; t.remove();
  const seen = [...document.body.querySelectorAll('*')].filter((e) => e.checkVisibility()), uses = (c) => (c ? seen.filter((e) => { const s = getComputedStyle(e); return s.backgroundColor === c || (e.childElementCount === 0 && e.textContent.trim() && s.color === c); }) : []);
  const tel = [...document.querySelectorAll('a[href^="tel:"]')].map((a) => a.href.replace(/\D/g, '').slice(-9)), left = was && was !== accent ? uses(was) : [];
  const cat = [...document.querySelectorAll('a[href*="/product-category/"], a[href*="/collections/"]')].map((a) => a.pathname).filter((x) => !/collections\/(all|vendors)?\/?$/.test(x)), prod = [...document.querySelectorAll('main a[href*="/product"], #main a[href*="/product/"], #content a[href*="/product/"], .st-goods a[href]')].map((a) => a.pathname).filter((x) => /\/products?\/[^/]+/.test(x));
  const find = (re) => [...document.querySelectorAll('a[href]')].find((a) => a.origin === location.origin && re.test(a.pathname))?.pathname ?? null;
  return { accent, count: uses(accent).length, left: left.length, where: left.slice(0, 3).map((e) => `${e.tagName.toLowerCase()} "${(e.textContent || e.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 30)}"`), tel: [...new Set(tel)], cat: [...new Set(cat)], prod: [...new Set(prod)], contact: find(/contact/i), about: find(/about/i), ship: find(/shipping/i) };
}, old);
const now = { at: new Date().toISOString(), pages: {} }, first = kept.before;
await go('/'); const home = await look(first?.accent); if (/^rgba\(0, 0, 0, 0\)$|^$/.test(home.accent)) { console.error('The design is not on this page: no accent color found.'); await browser.close(); process.exit(1); }
now.accent = home.accent; now.pages.home = home;
const list = step === 'before' ? { product: home.prod[0], contact: home.contact, about: home.about, shipping: home.ship } : first.paths; now.paths = list;
for (const [k, p] of Object.entries(list)) if (p) { await go(p); now.pages[k] = await look(first?.accent); }
now.products = [...home.prod]; for (const c of (step === 'before' ? home.cat : first.cats).slice(0, 12)) { await go(c); now.products.push(...(await look()).prod); } now.cats = home.cat; now.products = [...new Set(now.products)]; now.home = home.prod;
await browser.close();
const no = [], tels = (x) => [...new Set(Object.values(x.pages).flatMap((p) => p.tel))].sort().join(), skip = arg('--no-product') ?? kept.noProduct;
if (step === 'changed') {
  if (now.accent === first.accent) no.push('the accent color is still the same. Change it in the settings of the theme, not in code');
  for (const [k, p] of Object.entries(now.pages)) if (p.left) no.push(`${k}: ${p.left} places keep the old color, such as ${p.where.join(', ')}. It is written there by hand: use the setting`);
  const was = new Set(tels(first).split(',').filter(Boolean)), is = tels(now).split(',').filter(Boolean);
  if (!is.some((t) => !was.has(t))) no.push('the phone number is still the same'); for (const [k, p] of Object.entries(now.pages)) { const old = p.tel.filter((t) => was.has(t)); if (old.length && is.some((t) => !was.has(t))) no.push(`${k}: the old phone number ${old[0]} still stands there. It is written by hand`); }
  const more = now.products.filter((x) => !first.products.includes(x)); if (!skip && !more.length) no.push('no new product appears on the home page or in a category. Rows must be filled from the store, not by hand'); else if (more.length) console.log(`appeared by itself: ${more.join(', ')}${now.home.some((x) => more.includes(x)) ? ' (also on the home page)' : ''}`);
}
if (step === 'back') { if (now.accent !== first.accent) no.push('the accent color is not back'); if (tels(now) !== tels(first)) no.push('the phone number is not back'); const more = now.products.filter((x) => !first.products.includes(x)); if (more.length) no.push(`the test product is still there: ${more.join(', ')}`); }
now.ok = !no.length; mkdirSync(`${root}.report`, { recursive: true });
writeFileSync(file, JSON.stringify(step === 'before' ? { base, before: now, noProduct: skip } : { ...kept, noProduct: skip, [step]: now }, null, 1)); no.forEach((x) => console.log(`NOT YET  ${x}`));
console.log(no.length ? 'Repair the cause and run the same command again.' : { before: `Seen: accent ${now.accent}, phone ${tels(now) || 'none'}, ${now.products.length} products. Now change the three things in the admin (target astro: in store.config.json, then build and deploy), then: npm run probe -- changed ${where}`, changed: 'PASSED: everything followed. Now change it back, then: npm run probe -- back', back: 'PASSED: the owner can change the store alone, and everything is as before.' }[step]);
process.exit(no.length ? 1 : 0);

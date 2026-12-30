// npm run check:launch   is the configuration complete, truthful-looking and readable?
import { existsSync, readFileSync } from 'node:fs';
import { fontPackage, identityProblem, paletteProblems, readConfig, root, saveReport } from './lib.mjs';
const c = readConfig();
const owner = [], fix = [], warn = [];
const need = (ok, what) => ok || owner.push(what);
need(c.contact.email, 'support email (contact.email)');
need(c.contact.address, 'real business address (contact.address)');
need(c.shipping.countries.length, 'countries you ship to (shipping.countries, two-letter codes)');
need(c.shipping.shipsFrom, 'country or region orders ship from (shipping.shipsFrom)');
need(c.shipping.handlingDays, 'handling time (shipping.handlingDays {min,max})');
need(c.shipping.transitDays, 'delivery time (shipping.transitDays {min,max})');
need(c.shipping.flatRate !== null, 'shipping cost (shipping.flatRate; 0 means free)');
need(c.returns.accepted !== null, 'whether returns are accepted (returns.accepted)');
if (c.returns.accepted) {
  need(c.returns.windowDays, 'return window in days (returns.windowDays)');
  need(c.returns.returnShippingPaidBy, 'who pays return shipping (returns.returnShippingPaidBy: "customer" or "store")');
  need(c.returns.restockingFeePercent !== null, 'restocking fee percent (returns.restockingFeePercent; 0 means none)');
  need(c.returns.refundDays, 'days until a refund is paid (returns.refundDays)');
}
if (c.returns.accepted) {
  need(Array.isArray(c.returns.nonReturnable), 'items that cannot be returned (returns.nonReturnable, a list; [] means every item can be returned)');
  need(c.returns.exchanges != null, 'whether items can be exchanged (returns.exchanges)');
}
need(c.returns.cancelHours != null, 'how long an order can be cancelled, in hours (returns.cancelHours; 0 means until it ships)');
need(c.tracking?.carriers?.length || c.tracking?.statusUrl, 'which carriers deliver the orders (tracking.carriers), or the order status page (tracking.statusUrl)');
need(c.payments.length, 'payment methods the checkout really offers (payments)');
if (!c.contact.phone) warn.push('No phone on the site. Google needs at least one contact method here, but Merchant Center itself asks for a verified phone.');
if (!c.products.ownerConfirmedNoIdentifiers) warn.push('identifier_exists=no is off. Ask the owner whether the products have any brand, GTIN or MPN. Turn it on only if they have none.');
// Whose store is it? See docs/identity.md
const identity = identityProblem(c); if (identity) fix.push(`IDENTITY: ${identity}`);
// Photos and claims of the products
const seen = existsSync(`${root}.report/products.json`) ? JSON.parse(readFileSync(`${root}.report/products.json`, 'utf8')) : null;
if (!seen) fix.push('the products were not checked: run npm run products and look at the photo sheets');
else {
  const open = seen.photos.filter((p) => ![...c.products.hidePhotos, ...c.products.keptPhotos].some((x) => x && p.file.includes(x)));
  if (open.length) fix.push(`${open.length} doubtful product photos are undecided (${open.slice(0, 3).map((p) => p.file).join(', ')}): npm run products says what to do`);
  if (seen.notes?.length) fix.push(`${seen.notes.length} product texts contain notes to the shop, such as "${seen.notes[0].text}" in ${seen.notes[0].product}. Write clean texts in products.fixes (docs/copywriting.md)`), owner.push(`whether the facts of these products are confirmed, because their texts call themselves drafts: ${seen.notes.slice(0, 5).map((x) => x.product).join('; ')}`);
  const proven = c.products.provenClaims.map((x) => x.toLowerCase().replace(/[-\s]+/g, ' ').replace(/^hand /, 'hand'));
  const claims = seen.claims.filter((x) => !proven.includes(x.claim));
  if (claims.length) owner.push(`whether these claims are true, and how they know: ${claims.map((x) => `"${x.claim}"`).join(', ')}. True ones go in products.provenClaims. The others leave your texts, and the owner corrects the product names`);
}
if (seen) {
  const say = (l, f, m) => l?.length && f.push(`${l.length} ${m(l)}`);
  say(seen.poor, fix, (l) => `products have a text that says almost nothing about the product, such as ${l[0].product} (${l[0].real} useful words). Write them from the facts of the store (docs/copywriting.md)`);
  say(seen.template, fix, (l) => `sentences stand under many products, such as "${l[0].text.slice(0, 70)}" under ${l[0].count}. Write every product its own text`);
  say(seen.colors, owner, (l) => `products show a wrong photo for some colors: ${l.slice(0, 4).map((x) => `${x.product} (${x.without.join(', ')})`).join('; ')}. Which photos belong to them, or are these colors not for sale?`);
  say(seen.noChart, owner, (l) => `products are sold by size without measurements: ${l.slice(0, 4).join('; ')}. Send the size chart of the maker (chest, length, sleeve, waist)`);
}
// Nothing the store had may get lost
const kept = existsSync(`${root}.report/backup.json`) ? JSON.parse(readFileSync(`${root}.report/backup.json`, 'utf8')) : null;
if (!existsSync(`${root}backup`)) fix.push('no backup of the store: run npm run backup before any text is changed');
else if (!kept) fix.push('nobody checked whether texts or photos were lost: run npm run compare');
else if (kept.lost.length) fix.push(`${kept.lost.length} texts or photos of the store were lost, such as ${kept.lost[0].name}: ${kept.lost[0].why}. Bring them back (npm run compare says how)`);
for (const x of c.copy.sizeCharts) { if (!x.source || x.source.length < 8) fix.push(`copy.sizeCharts "${x.title}" has no source. Only measurements from the maker or the owner count, never an estimate`); if (!x.match?.length || x.rows?.some((r) => r.length !== x.columns.length)) fix.push(`copy.sizeCharts "${x.title}": "match" is empty, or a row has another number of cells than "columns"`); }
const service = c.copy.about.join(' ').match(/business days|return shipping|restocking|\b\d{1,2}(?::\d\d)? ?(?:AM|PM)\b/i);
if (service) fix.push(`copy.about lists "${service[0]}". Hours, delivery and returns stand in the table below it by themselves. About tells what is sold, for whom, and who helps`);
if (c.copy.about.some((x) => x.split(/\s+/).length > 75)) fix.push('copy.about has a paragraph of more than 75 words. Make it two or three');
if (!c.announcement) fix.push('announcement is empty. The bar above the header needs one true sentence, such as "Free US shipping | 30-day returns"');
else if (c.announcement.length > 80) fix.push(`the announcement has ${c.announcement.length} characters, 80 are the limit on a phone`);
if (c.locale === 'en-US' && /\bcolour|\bgrey\b/i.test(JSON.stringify(c.copy))) fix.push('the text uses British spelling (colour, grey) in a US store: color, gray');
if (c.products.hidePhotos.length && (c.target ?? 'astro') !== 'astro') warn.push('products.hidePhotos works only in the Astro storefront. In a Shopify or WordPress design, show the owner the list and remove the photos from the gallery after a yes.');
if (c.siteUrl !== c.wooUrl && c.siteUrl.replace('://www.', '://') === c.wooUrl.replace('://www.', '://')) fix.push('siteUrl and wooUrl are the same store, once with www and once without. Write both the same, the way WordPress has it under Settings > General. Two spellings break the checkout (docs/checkout.md)');
for (const u of ['siteUrl', 'wooUrl']) if (!/^https:\/\/[^/]+$/.test(c[u]) || /example\.com/.test(c[u])) fix.push(`${u} must be a real https origin with no trailing path, got ${c[u]}`);
if (existsSync(`${root}.env`) && /localhost|127\.0\.0\.1/.test(readFileSync(`${root}.env`, 'utf8'))) fix.push('.env still points at the mock store: delete .env, then build again');
if ((c.target ?? 'astro') === 'astro' && c.siteUrl === c.wooUrl) warn.push(c.platform === 'shopify' ? 'siteUrl and wooUrl are the same: use the myshopify.com address as wooUrl' : 'One domain for the storefront and WordPress: connect it with a Worker ROUTE, not a custom domain, then run npm run verify:checkout on it (docs/deploy.md, "One domain")');
if (!c.name || c.name === 'Store name') fix.push('name is not set');
for (const k of ['tagline', 'description', 'policiesUpdated']) if (!c[k]) fix.push(`${k} is empty`);
const known = readFileSync(`${root}src/lib/payments.ts`, 'utf8').toLowerCase();
for (const p of c.payments) if (!new RegExp(`['\\s{]${p.toLowerCase()}'?: '`).test(known)) warn.push(`No icon for payment method "${p}". It is shown as text. Check the spelling, or add its official icon in src/lib/payments.ts`);
if ((c.copy.faq ?? []).length < 4) fix.push('copy.faq needs at least 4 real questions about these products');
for (const k of ['heroHeading', 'heroBody', 'storyHeading', 'storyBody']) if (!c.copy[k]) fix.push(`copy.${k} is empty`);
if (!c.copy.about.length) fix.push('copy.about is empty: Google looks for an About page');
if (!c.design.preset) fix.push('no design chosen: run npm run design -- <preset>, then tune it');
paletteProblems(c.design.colors).forEach((p) => fix.push(p));
if (c.copy.testimonials) fix.push('copy.testimonials is not allowed. Real reviews are read from the store. Never write one');
for (const f of Object.values(c.design.fonts)) {
  if (!existsSync(`${root}node_modules/${fontPackage(f)}`) || !readFileSync(`${root}src/styles/fonts.ts`, 'utf8').includes(fontPackage(f))) fix.push(`font "${f}" is not installed: run npm run design`);
}
for (const [k, ok] of Object.entries({ hero: ['split', 'editorial', 'mosaic', 'cover', 'collage'], card: ['plain', 'framed', 'overlay'], header: ['left', 'center', 'stacked', 'bar', 'search'], photos: ['cover', 'blend'], featured: ['grid', 'rail', 'feature'], categories: ['tiles', 'index', 'banner'], footer: ['plain', 'statement', 'help', 'center', 'split'] })) if (!ok.includes(c.design[k])) fix.push(`design.${k} "${c.design[k]}" is unknown. Use ${ok.join(', ')}`);
for (const [k, ok] of Object.entries({ gallery: ['stage', 'mosaic', 'thumbs', 'stack'], buy: ['plain', 'card', 'tint'], details: ['index', 'accordion', 'open'], side: ['right', 'left'], facts: ['list', 'row'], story: ['tint', 'plain', 'strong'] })) if (!ok.includes(c.design.product?.[k])) fix.push(`design.product.${k} "${c.design.product?.[k]}" is unknown. Use ${ok.join(', ')}`);
for (const [s, ok, how] of [['spotlight', c.copy.spotlight, 'copy.spotlight'], ['colors', c.copy.colors.length > 2, 'three or more copy.colors'], ['lookbook', c.copy.lookbook.length > 2, 'three copy.lookbook entries'], ['info', c.copy.info.length > 0, 'copy.info']]) if (c.design.sections.includes(s) && !ok) fix.push(`section "${s}" is on but empty: fill ${how}, or take it out of design.sections`);
if (['collage', 'mosaic'].includes(c.design.hero) && !(c.copy.heroProducts?.length >= 3)) fix.push('choose the products for the first screen: put 3 slugs (4 for mosaic) with the strongest photos in copy.heroProducts');
const icons = new Set([...readFileSync(`${root}src/lib/icons.ts`, 'utf8').split('export const icons')[1].matchAll(/\b([a-z]+)\b(?=,)/g)].map((m) => m[1]));
for (const v of c.copy.values) if (!icons.has(v.icon) && !existsSync(`${root}kit/icons/niche/${v.icon}.svg`)) fix.push(`copy.values icon "${v.icon}" does not exist. Names are in docs/icons.md`);
if (!['astro', 'shopify', 'wordpress'].includes(c.target ?? 'astro')) fix.push('target must be "astro", "shopify" or "wordpress"');
if (!['woocommerce', 'shopify'].includes(c.platform)) fix.push('platform must be "woocommerce" or "shopify"');
// The way to the products comes early, and flat color fields are no reason to scroll.
const early = c.design.sections.findIndex((x) => ['categories', 'featured', 'colors'].includes(x)), cats = c.design.sections.indexOf('categories');
if (early > 2) fix.push(`the first way to a product (categories, featured or colors) is section ${early + 1} of the home page. Put it in the first three`);
if (cats > 4) fix.push(`"categories" is section ${cats + 1} of the home page. A buyer must see what the store sells before scrolling far: put it in the first five`);
if (c.design.sections.includes('colors') && c.copy.colors.some((x) => !x.slug)) fix.push('copy.colors shows empty color fields: give every color the slug of a product in that color, so that people see products');
if (c.design.sections.includes('colors') && new Set(c.copy.colors.map((x) => x.slug)).size < c.copy.colors.length) fix.push('copy.colors uses the same product for two colors');
// Menu labels: "Home" for home textiles sends people to the wrong place, and two equal labels are a guess.
const labels = Object.values(c.copy.categoryNames).map((x) => x.trim().toLowerCase());
for (const l of new Set(labels)) {
  if (/^(home|shop|shop all|store|about|about us|contact|cart|search|track|more|other)$/.test(l)) fix.push(`copy.categoryNames uses "${l}", which reads like a page of the site. Say what is in it, such as "Home textiles"`);
  if (labels.filter((x) => x === l).length > 1) fix.push(`copy.categoryNames uses "${l}" for two categories`);
}
const buyer = JSON.stringify([c.tagline, c.description, c.announcement, c.copy]).match(/WooCommerce|WordPress|Shopify|Cloudflare|\bAstro\b|headless|Merchant Center|\bSEO\b|dropship\w*/i);
if (buyer) fix.push(`the text for buyers says "${buyer[0]}". Buyers do not care which software runs the store. Say "secure checkout" or leave it out`);
const words = JSON.stringify({ ...c, design: null });
for (const [re, why] of [
  [/lorem ipsum|TODO|TBD|yourdomain|your store|123 (commerce|main)|\b555[- ]?\d{4}/i, 'placeholder text'],
  [/best[- ]sell|#1|number one|award|guarantee|certified|doctor|clinically|trusted by|\d+[k+]* (happy )?customers|risk[- ]free|limited time|only \d+ left|miracle/i, 'a claim that needs proof from the owner'],
]) { const m = words.match(re); if (m) fix.push(`"${m[0]}" looks like ${why}`); }
saveReport('launch', { owner, fix });
owner.forEach((x) => console.log(`ASK OWNER  ${x}`));
fix.forEach((x) => console.log(`FIX        ${x}`));
warn.forEach((x) => console.log(`NOTE       ${x}`));
console.log(owner.length + fix.length ? `NOT READY: ${owner.length} facts missing, ${fix.length} to fix` : 'READY');
process.exit(owner.length + fix.length ? 1 : 0);

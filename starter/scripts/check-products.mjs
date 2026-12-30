// npm run products   looks at every product of the store: photos that belong to something else, claims without proof, missing facts.
// It saves all photos with their numbers as pictures in .screens/ so that you can look at them. Nothing in the store is changed.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import sharp from 'sharp';
import { readConfig, root, saveReport } from './lib.mjs';
import { TORN, repeats, sameKey, sentences, wordCount } from '../src/lib/fresh.mjs';
const c = readConfig(), shopify = c.platform === 'shopify';
const env = existsSync(`${root}.env`) ? readFileSync(`${root}.env`, 'utf8').match(/^PUBLIC_WP_URL=(.+)$/m)?.[1].trim() : null;
const store = (process.env.PUBLIC_WP_URL || env || c.wooUrl).replace(/\/$/, '');
const get = async (u) => { const r = await fetch(u, { signal: AbortSignal.timeout(20000) }); if (!r.ok) throw new Error(`${r.status} ${u}`); return r; };
const text = (h) => (h ?? '').replace(/<[^>]+>/g, ' ').replace(/&#8211;|&ndash;/g, '–').replace(/&amp;|&#0?38;/g, '&').replace(/&nbsp;|&#160;/g, ' ').replace(/&#8217;/g, '’').replace(/\s+/g, ' ').trim();
let raw = [];
try {
  for (let page = 1; page <= 10; page++) {
    const l = shopify ? (await (await get(`${store}/products.json?limit=250&page=${page}`)).json()).products : await (await get(`${store}/wp-json/wc/store/v1/products?per_page=100&page=${page}`)).json();
    raw.push(...l); if (l.length < (shopify ? 250 : 100)) break;
  }
} catch (e) { console.error(`Cannot read the products: ${e.message}`); process.exit(2); }
const products = raw.map((p) => shopify
  ? { name: p.title, slug: p.handle, body: text(p.body_html), cats: p.product_type ? [p.product_type] : [], options: p.options.map((o) => `${o.name} ${o.values.join(' ')}`).join(' '), photos: p.images.map((i) => i.src), short: '', long: p.body_html ?? '', alts: p.images.map((i) => i.alt ?? ''), choices: p.options.filter((o) => o.values.length > 1).map((o) => o.name), attrs: p.options.map((o) => o.name) }
  : { name: text(p.name), slug: p.slug, body: text(`${p.short_description} ${p.description}`), cats: (p.categories ?? []).map((x) => text(x.name)), options: (p.attributes ?? []).map((a) => `${a.name} ${a.terms.map((t) => t.name).join(' ')}`).join(' '), photos: (p.images ?? []).map((i) => i.src), short: p.short_description ?? '', long: p.description ?? '', alts: (p.images ?? []).map((i) => i.alt ?? ''), choices: (p.attributes ?? []).filter((a) => a.has_variations && a.terms.length > 1).map((a) => a.name), attrs: (p.attributes ?? []).map((a) => a.name), raw: p });

// Photos
const file = (u) => decodeURIComponent(u.split('?')[0].split('/').pop());
const listed = (list, u) => list.some((x) => x && u.includes(x));
const stop = new Set('image images photo photos picture pic img main hero lifestyle closeup close detail details front back side view product products scaled copy final edited white background model size chart large small medium new with and for the from jpeg webp main1 untitled screenshot download dsc one two three'.split(' '));
const words = (s) => s.toLowerCase().replace(/\.\w+$/, '').replace(/([a-z])([A-Z])/g, '$1 $2').split(/[^a-z]+/).filter((w) => w.length > 3 && /[aeiouy]/.test(w) && !stop.has(w));
const split = (n) => words(n.replace(/([a-z])([A-Z])/g, '$1 $2')).filter((w) => !/^[a-f]+$/.test(w));
const stem = (w) => w.replace(/(ies|es|s|ed|ing|en)$/, '').slice(0, 5);
const doubt = new Map(), why = (p, u, m) => { if (listed(c.products.keptPhotos, u) || listed(c.products.hidePhotos, u)) return; const k = `${p.slug}|${u}`; doubt.set(k, { product: p.name, slug: p.slug, file: file(u), reasons: [...(doubt.get(k)?.reasons ?? []), m] }); };
const jobs = products.flatMap((p) => p.photos.filter((u) => !listed(c.products.hidePhotos, u)).map((u, i) => ({ p, u, i })));
const byHash = new Map(), tiles = [];
const run = async (job) => {
  const { p, u, i } = job, name = file(u);
  if (/logo|icon|placeholder|banner|badge|favicon|sprite|watermark|calendar|coupon|payment|guarantee/i.test(name)) why(p, u, 'the file name says logo, icon, banner or similar');
  const mine = new Set(words(`${p.name} ${p.body} ${p.cats.join(' ')} ${p.options}`).map(stem)), theirs = split(name);
  if (theirs.length >= 2 && !theirs.some((w) => mine.has(stem(w)))) why(p, u, `the file name is about something else (${theirs.join(' ')})`);
  let buf; try { buf = Buffer.from(await (await get(u.startsWith('//') ? `https:${u}` : u)).arrayBuffer()); } catch { why(p, u, 'the photo does not load'); return; }
  try {
    const m = await sharp(buf).metadata();
    if (m.format !== 'svg' && Math.max(m.width, m.height) < 500) why(p, u, `only ${m.width} x ${m.height} pixels, too small for the product page`);
    const h = createHash('sha1').update(buf).digest('hex'); byHash.set(h, [...(byHash.get(h) ?? []), job]);
    const g = await sharp(buf).flatten({ background: '#ffffff' }).greyscale().resize(9, 8, { fit: 'fill' }).raw().toBuffer(); job.look = []; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) job.look.push(g[y * 9 + x] > g[y * 9 + x + 1] ? 1 : 0);
    job.rgb = [...await sharp(buf).flatten({ background: '#ffffff' }).toColourspace('srgb').resize(6, 6, { fit: 'fill' }).removeAlpha().raw().toBuffer()];
    job.tile = await sharp(buf).resize(220, 220, { fit: 'contain', background: '#ffffff' }).flatten({ background: '#ffffff' }).png().toBuffer();
  } catch { why(p, u, 'the file is not a readable picture'); }
};
for (let i = 0; i < jobs.length; i += 12) await Promise.all(jobs.slice(i, i + 12).map(run));
for (const same of byHash.values()) { const slugs = [...new Set(same.map((j) => j.p.slug))]; if (slugs.length > 1) for (const j of same) why(j.p, j.u, `the same photo is used by ${slugs.length} products`); }

for (const p of products) {
  const own = jobs.filter((j) => j.p === p && j.look);
  own.forEach((b, i) => { const twin = own.slice(0, i).find((a) => a.u !== b.u && a.look.reduce((n, v, k) => n + (v !== b.look[k] ? 1 : 0), 0) <= 5 && a.rgb.length === b.rgb.length && a.rgb.reduce((n, v, k) => n + Math.abs(v - b.rgb[k]), 0) / a.rgb.length < 10); if (twin) why(p, b.u, `looks almost the same as photo ${twin.i + 1} of this product`); });
}

// Picture sheets: one row or more per product, doubtful photos framed in red.
mkdirSync(`${root}.screens`, { recursive: true });
for (const f of readdirSync(`${root}.screens`)) if (/^photos-\d+\.png$/.test(f)) rmSync(`${root}.screens/${f}`);
const esc = (s) => s.replace(/[&<>"]/g, (x) => `&#${x.charCodeAt(0)};`), W = 6, CW = 230, RH = 262;
const cells = jobs.filter((j) => j.tile), sheets = [];
for (let s = 0; s < cells.length; s += W * 5) {
  const part = cells.slice(s, s + W * 5), rows = Math.ceil(part.length / W), layers = [];
  part.forEach((j, k) => {
    const x = (k % W) * CW, y = Math.floor(k / W) * RH, red = doubt.has(`${j.p.slug}|${j.u}`);
    layers.push({ input: j.tile, left: x + 5, top: y + 5 });
    layers.push({ input: Buffer.from(`<svg width="${CW}" height="${RH}"><rect x="3" y="3" width="224" height="224" fill="none" stroke="${red ? '#d00000' : '#cccccc'}" stroke-width="${red ? 5 : 1}"/><text x="5" y="242" font-family="sans-serif" font-size="12" fill="#111">${esc(j.p.name.slice(0, 34))}</text><text x="5" y="256" font-family="sans-serif" font-size="11" fill="#666">${esc(`${j.i + 1}  ${file(j.u)}`.slice(0, 38))}</text></svg>`), left: x, top: y });
  });
  const out = `.screens/photos-${sheets.length + 1}.png`;
  await sharp({ create: { width: W * CW, height: rows * RH, channels: 3, background: '#ffffff' } }).composite(layers).png().toFile(root + out); sheets.push(out);
}

// Claims a buyer pays more for. They need proof from the maker.
const claim = /\b(hand[- ]?(?:made|crafted|woven|loomed|dyed|embroidered|painted|knit(?:ted)?|stitched|carved|blown|poured)|artisan(?:al)?s?|genuine leather|full[- ]grain|real leather|cashmere|merino|silk|organic|fair[- ]?trade|recycled|sustainabl[ey]|eco[- ]friendly|bio[- ]?degradable|non[- ]?toxic|hypoallergenic|waterproof|fire[- ]?proof|bpa[- ]free|solid (?:wood|oak|brass|gold|silver)|sterling silver|made in [A-Z]\w+|patented|medical[- ]grade|ortho\w+)\b/gi;
const claims = new Map();
const tidy = (s) => s.toLowerCase().replace(/[-\s]+/g, ' ').replace(/^hand /, 'hand').replace(/^artisan\w*/, 'artisan');
const proven = new Set(c.products.provenClaims.map(tidy));
const seek = (where, s) => { for (const m of (s ?? '').matchAll(claim)) { const k = tidy(m[0]); if (!proven.has(k)) claims.set(k, new Set([...(claims.get(k) ?? []), where])); } };
for (const p of products) { seek(p.name, `${p.name}. ${p.body}`); for (const x of p.cats) seek(`category "${x}"`, x); }
seek('the text you wrote (store.config.json)', JSON.stringify([c.tagline, c.description, c.announcement, c.copy]));

// Facts a buyer needs before paying
const has = { material: /\b(cotton|wool|silk|linen|viscose|modal|polyester|acrylic|nylon|elastane|spandex|leather|suede|canvas|denim|fleece|velvet|bamboo|wood|oak|pine|walnut|plywood|mdf|steel|iron|brass|aluminium|aluminum|metal|glass|ceramic|porcelain|stoneware|plastic|silicone|rubber|vinyl|pvc|paper|marble|stone|rattan|jute|gold|silver|resin|foam|composition|material)\b/i, size: /\d\s*(?:x|×|by)\s*\d|\d[\d.,/]*\s*(?:mm|cm|m|in|inch(?:es)?|ft|feet|ml|l|oz|kg|g|lb|w|v)\b|\d\s*["”]|\bsizes?\b.*\b(?:XS|S|M|L|XL)\b/i };
const thin = products.filter((p) => p.body.length < 200).map((p) => p.name);
const noMaterial = products.filter((p) => !has.material.test(`${p.name} ${p.body} ${p.options}`)).map((p) => p.name);
const noSize = products.filter((p) => !has.size.test(`${p.name} ${p.body} ${p.options}`)).map((p) => p.name);
const all = products.map((p) => p.name).join(' | '), mixed = [['Color', 'Colour'], ['Gray', 'Grey'], ['Jewelry', 'Jewellery']].filter(([a, b]) => new RegExp(`\\b${a}`, 'i').test(all) && new RegExp(`\\b${b}`, 'i').test(all)).map((x) => x.join(' and '));

// Notes from the person or program that wrote the listing. A buyer must never read them, and they show that the facts were never checked.
const inside = /\b(draft listing|(?:before|until|once) (?:the|this) (?:product|listing) (?:goes|is) live|supplier(?:'s|’s)? sample|(?:this|the) (?:product )?(?:listing|description|page) (?:focuses|is written|covers|highlights|aims)|(?:final|exact) (?:specifications?|details|size chart|measurements?) (?:is|are|will be) (?:confirmed|verified|provided)|confirm against the final|to be confirmed|without exaggerated claims|non[- ]branded (?:look|styling)|as an ai\b|language model|lorem ipsum|placeholder|insert [^.]{2,30} here|(?:refer to|check with) (?:the )?supplier)/i;
// Words that a search-and-replace tore out: "in a-look finish", "made of with a zip". And a list of the page's own headings, copied as text.
const index = /table of contents|(?:how to style it|choosing your size|please note|explore more|specifications)\s*(?:sizing guidance|choosing your size|everyday wear[^.]{0,20}|explore more|key details|specifications|frequently asked questions)\s*(?:key details|specifications|sizing guidance|frequently asked questions)/i;
// Only the Astro store shows products.fixes. On Shopify and WordPress the text in the store itself has to be clean, because Google and the apps read it too.
const own = !c.target || c.target === 'astro';
const notes = products.filter((p) => !(own && c.products.fixes?.[p.slug]?.description)).flatMap((p) => { const m = p.body.match(inside) ?? p.body.match(TORN) ?? p.body.match(index); return m ? [{ product: p.name, slug: p.slug, text: m[0] }] : []; });
const lead = products.filter((p) => c.name && p.name.toLowerCase().startsWith(c.name.toLowerCase())).length;

// One frame for many products, texts without content, and words that say the same thing again.
const place = `${c.contact.address ?? ''} ${c.shipping.shipsFrom ?? ''}`, fixed = (p) => own && !!c.products.fixes?.[p.slug]?.description;
const poor = products.filter((p) => !fixed(p)).flatMap((p) => {
  const list = [...sentences(p.short), ...sentences(p.long.replace(/<\/(?:p|li|h\d|td|tr)>/gi, '. ').replace(/([.!?])\s*\.\s/g, '$1 '))], why = list.map((x) => repeats(x, { name: p.name, store: c.name, place, options: p.attrs })), said = new Set(), twice = list.filter((x) => { const k = sameKey(x); if (k.split(' ').length < 4) return false; if (said.has(k)) return true; said.add(k); return false; }).length;
  const total = wordCount(`${p.short} ${p.long}`), empty = list.filter((_, i) => why[i]).reduce((n, x) => n + wordCount(x), 0), real = total - empty;
  return real < 90 ? [{ product: p.name, slug: p.slug, words: total, real, twice }] : [];
});
const shape = new Map(); for (const p of products) { const mine = new Set([...sentences(p.short), ...sentences(p.long)].map((x) => sameKey(x.replaceAll(p.name, ' '))).filter((k) => k.split(' ').length >= 6)); for (const k of mine) shape.set(k, [...(shape.get(k) ?? []), p.name]); }
const template = [...shape].filter(([, l]) => l.length >= Math.max(5, products.length * 0.3)).sort((a, b) => b[1].length - a[1].length).map(([text, l]) => ({ text, count: l.length }));
const service = products.filter((p) => !fixed(p) && sentences(p.long).some((x) => repeats(x, { name: '', store: '' }) === 'shipping or returns again')).map((p) => p.name);
// Clothes, shoes and rings need measurements, not only S, M and L.
const worn = /\b(jackets?|coats?|vests?|shirts?|tees?|jerseys?|hoodies?|sweaters?|dress(?:es)?|skirts?|pants|trousers|jeans|leggings|shorts|gloves|boots|shoes|sneakers|sandals|rings?|hats?|caps?|helmets?|suits?|base layers?)\b/i;
const chart = (p) => /<table/i.test(p.long) && /chest|waist|bust|hip|length|sleeve|foot|inch|cm|circumference/i.test(p.long) || c.copy.sizeCharts.some((x) => x.source && x.match.some((m) => `${p.name} ${p.cats.join(' ')}`.toLowerCase().includes(m.toLowerCase())));
const noChart = products.filter((p) => p.choices.some((x) => /size/i.test(x)) && worn.test(`${p.name} ${p.cats.join(' ')}`) && !chart(p)).map((p) => p.name);
// Every color its own photo. A brown glove above the word "Black" is a wrong product in the parcel.
const colors = [], single = products.filter((p) => p.photos.length === 1).map((p) => p.name);
const colorJobs = products.flatMap((p) => { const a = p.raw?.attributes?.find((x) => /colou?r|shade|finish|pattern/i.test(x.name) && x.has_variations && x.terms.length > 1); if (!a) return []; const byColor = new Map(); for (const v of p.raw.variations ?? []) { const x = v.attributes.find((y) => y.name === a.name)?.value; if (x && !byColor.has(x)) byColor.set(x, v.id); } return byColor.size > 1 ? [{ p, byColor }] : []; });
for (let i = 0; i < colorJobs.length; i += 5) await Promise.all(colorJobs.slice(i, i + 5).map(async ({ p, byColor }) => {
  const own = new Map(); for (const [name, id] of byColor) { const v = await get(`${store}/wp-json/wc/store/v1/products/${id}`).then((r) => r.json()).catch(() => null); own.set(name, v?.images?.[0]?.src ?? ''); }
  const same = [...own].filter(([, u], k, l) => !u || l.findIndex((x) => x[1] === u) !== k).map(([n]) => n); if (same.length) colors.push({ product: p.name, slug: p.slug, colors: [...own.keys()], without: same });
}));
if (shopify) for (const p of raw) { const o = p.options.findIndex((x) => /colou?r/i.test(x.name) && x.values.length > 1); if (o < 0) continue; const m = new Map(); for (const v of p.variants) { const n = v[`option${o + 1}`]; if (!m.has(n)) m.set(n, v.featured_image?.id ?? 0); } const same = [...m].filter(([, u], k, l) => !u || l.findIndex((x) => x[1] === u) !== k).map(([n]) => n); if (same.length) colors.push({ product: p.title, slug: p.handle, colors: [...m.keys()], without: same }); }
const altPoor = products.filter((p) => p.alts.length && !(own && c.products.fixes?.[p.slug]?.alt?.length) && (p.alts.some((a) => !a.trim() || /\.(jpe?g|png|webp)$|^(img|dsc|image|untitled|screenshot)[\s_-]?\d*/i.test(a)) || p.alts.length > 2 && new Set(p.alts.map((a) => a.toLowerCase().replace(/\W*(photo|image|picture)?\W*\d*$/, ''))).size === 1)).map((p) => p.name);
const photos = [...doubt.values()], open = [...claims].map(([k, v]) => ({ claim: k, where: [...v] }));
saveReport('products', { store, count: products.length, photos, claims: open, notes, noMaterial, noSize, thin, poor, template, service, noChart, colors, single, altPoor });
console.log(`PRODUCTS ${products.length}, photos ${jobs.length}. Look at every picture: ${sheets.join(', ')}`);
photos.forEach((x) => console.log(`PHOTO  ${x.product}: ${x.file}: ${x.reasons.join('; ')}`));
open.forEach((x) => console.log(`CLAIM  "${x.claim}" needs proof from the owner. Used in: ${x.where.slice(0, 4).join('; ')}${x.where.length > 4 ? ` and ${x.where.length - 4} more` : ''}`));
notes.forEach((x) => console.log(`TEXT   ${x.product}: buyers read "${x.text}". That is a note to the shop or a broken sentence. Write a clean text from what is proven (products.fixes.${x.slug}${own ? '' : ', and after the owner\'s yes in the store itself'}), and tell the owner that the facts of this product were never confirmed`));
poor.slice(0, 12).forEach((x) => console.log(`EMPTY  ${x.product}: ${x.words} words, only ${x.real} of them say something about the product${x.twice ? `, ${x.twice} sentences stand there twice` : ''}. Write what it is, for whom, how it fits, what is in the box, how to care for it (docs/copywriting.md)`)); if (poor.length > 12) console.log(`EMPTY  and ${poor.length - 12} more (.report/products.json)`);
template.slice(0, 5).forEach((x) => console.log(`COPY   ${x.count} products carry the same sentence: "${x.text.slice(0, 90)}". One text for all products says nothing about any of them`));
if (service.length) console.log(`COPY   ${service.length} descriptions repeat shipping or returns. That stands beside the button and in the policies. Take it out of the text: when a rule changes, ${service.length} texts are wrong`);
colors.forEach((x) => console.log(`COLOR  ${x.product}: no own photo for ${x.without.join(', ')}. The buyer sees another color. Set the photo of the option, or ask the owner for one`));
if (lead > products.length / 2) console.log(`TEXT   ${lead} product names start with the store name "${c.name}". Lists then show the same words everywhere and cut off the part that differs. Cards leave it out by themselves; propose shorter names to the owner`);
const list = (label, a) => a.length && console.log(`FACT   ${label}: ${a.slice(0, 6).join('; ')}${a.length > 6 ? ` and ${a.length - 6} more` : ''}`);
list('no material found', noMaterial); list('no size or measurement found', noSize); list('description under 200 characters', thin);
list('sizes S, M, L without measurements. Ask the owner or the maker for the size chart, then put it in copy.sizeCharts once for all of them. Never estimate one', noChart); list('only one photo. Ask the owner for the back, a detail and one in use', single); list('photo descriptions (alt) missing, a file name, or the same for every photo', altPoor);
const oneSize = products.filter((p) => /one[- ]size/i.test(p.name) && /one[- ]size/i.test(p.options)).map((p) => p.name);
list('"One Size" is in the name and also an option, so the cart shows it twice. Ask the owner to make it a simple product', oneSize);
mixed.forEach((x) => console.log(`FACT   product names mix two spellings: ${x}. Choose one`));
console.log(photos.length ? 'For each PHOTO: put a unique part of the file name in products.hidePhotos (wrong product, logo, icon) or in products.keptPhotos (you looked, it is right). Then run this again.' : 'No doubtful photo is open. Still look at the sheets: a file name can be neutral and the picture wrong.');

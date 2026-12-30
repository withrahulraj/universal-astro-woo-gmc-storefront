// npm run verify -- http://localhost:4321   crawls every page and checks links, buttons, SEO, schema and the Google feed
import './preview-key.mjs';
const base = new URL(process.argv[2] ?? 'http://localhost:4321').origin;
const LIMIT = Number(process.env.VERIFY_LIMIT ?? 400);
const { readConfig, saveReport } = await import('./lib.mjs');
const conf = readConfig();
// Before the domains are split, siteUrl and wooUrl can be equal; then absolute links belong to WooCommerce.
const site = conf.siteUrl === conf.wooUrl ? base : conf.siteUrl.replace(/\/$/, '');
const errors = new Map(), warnings = new Map(), seo = new Map(), withoutIntro = [];
const add = (map, msg, where) => map.set(msg, [...(map.get(msg) ?? []), where]);
const err = (m, w) => add(errors, m, w), warn = (m, w) => add(warnings, m, w);
const un = (s) => s.replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&#x([\da-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16))).replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const attr = (tag, n) => { const m = tag.match(new RegExp(`\\s${n}(?:=(?:"([^"]*)"|'([^']*)'|([^\\s>]+)))?(?=[\\s/>])`, 'i')); return m ? un(m[1] ?? m[2] ?? m[3] ?? '') : null; };
const get = (u, o = {}) => fetch(u, { redirect: 'manual', signal: AbortSignal.timeout(30000), ...o }).catch((e) => ({ status: 0, headers: new Headers(), text: async () => e.message }));
const local = (href, from) => { const u = new URL(href, from); if (u.origin === site) return new URL(u.pathname + u.search, base); return u; };

const seen = new Map(), queue = [], external = new Map(), images = new Map(), titles = new Map(), descs = new Map(), pages = new Map();
const testAddress = !/^(localhost|127\.)/.test(new URL(base).host) && base !== site;
const push = (path, from) => { if (!seen.has(path) && seen.size < LIMIT) { seen.set(path, from); queue.push(path); } };
['/', '/shop', '/search', '/search?q=a', '/cart', '/about', '/contact', '/track', '/faq', '/policies/shipping', '/policies/returns', '/policies/payment', '/policies/privacy', '/policies/terms'].forEach((p) => push(p, 'required page'));
const sm = await get(`${base}/sitemap.xml`);
if (sm.status !== 200) err(`sitemap.xml answered ${sm.status}`, '/sitemap.xml');
else for (const m of (await sm.text()).matchAll(/<loc>(.*?)<\/loc>/g)) push(new URL(un(m[1])).pathname, 'sitemap');
const cartOn = conf.cart;

async function visit(path) {
  const res = await get(base + path);
  const from = `${path} (linked from ${seen.get(path)})`;
  if (path === '/cart' && !cartOn) return;
  if (res.status >= 300 && res.status < 400) return err('Internal link goes through a redirect', `${from} to ${res.headers.get('location')}`);
  if (res.status !== 200) return err(`Page answered ${res.status}`, from);
  if (!/text\/html/.test(res.headers.get('content-type') ?? '')) return;
  const html = await res.text();
  pages.set(path, html);
  const body = html.replace(/<(script|style|template|noscript)\b[\s\S]*?<\/\1>/gi, '');
  const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
  const title = un(html.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? '');
  if (!title) err('No <title>', path);
  const noindex = /name="robots" content="noindex"/.test(html);
  const main = un((body.match(/<main[\s\S]*<\/main>/)?.[0] ?? '').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
  // Pages that visitors and Google read must hold real text.
  const least = { '/about': 60, '/contact': 25, '/track': 60, '/faq': 80, '/policies/shipping': 150, '/policies/returns': 150, '/policies/payment': 100, '/policies/privacy': 150, '/policies/terms': 100 }[path];
  if (least && main.split(' ').length < least) err('Page is too thin to be useful', `${path} has ${main.split(' ').length} words, needs ${least}`);
  if (/^\/collections\/[^?]+$/.test(path) && !/<h1[\s\S]*?<\/h1>\s*<p/.test(body)) withoutIntro.push(path);
  if (!noindex && !path.includes('?')) {
    const desc = un(html.match(/name="description" content="([^"]*)"/)?.[1] ?? ''), product = path.startsWith('/products/');
    if (titles.has(title)) add(seo, 'Two pages have the same title', `${path} and ${titles.get(title)}`); else titles.set(title, path);
    if (!/rel="canonical"/.test(html) && !testAddress) add(seo, 'No canonical link', path);
    if (!product && (title.length < 8 || title.length > 65)) add(seo, 'Title should have 8 to 65 characters', `${path} has ${title.length}`);
    if (desc.length < 60 || desc.length > 165) add(seo, 'Description for Google should have 60 to 165 characters', `${path} has ${desc.length}`);
    if (descs.has(desc)) add(seo, 'Two pages have the same description', `${path} and ${descs.get(desc)}`); else descs.set(desc, path);
    const levels = [...body.matchAll(/<h([1-6])\b/g)].map((m) => +m[1]);
    if (levels.some((l, i) => i && l > levels[i - 1] + 1)) add(seo, 'Headings skip a level', path);
    if (product && !/"@type":"Product"/.test(html)) add(seo, 'Product page has no Product data', path);
  }
  const h1 = (body.match(/<h1\b/g) ?? []).length;
  if (h1 !== 1) err(`Has ${h1} h1 headings, needs 1`, path);
  if (/lorem ipsum|coming soon|under construction|yourdomain|sample page|hello world|\[(?:insert|your|store)[^\]]*\]|\bundefined\b|\[object Object\]|\bNaN\b/i.test(body.replace(/<[^>]+>/g, ' '))) err('Placeholder or broken text on the page', path);
  for (const p of ['/contact', '/about', '/policies/shipping', '/policies/returns', '/policies/privacy', '/policies/terms']) if (!body.includes(`href="${p}"`)) err(`Footer link ${p} is missing`, path);
  for (const [tag, inner] of [...body.matchAll(/(<a\b[^>]*>)([\s\S]*?)<\/a>/g)].map((m) => [m[1], m[2]])) {
    const href = attr(tag, 'href');
    const label = attr(tag, 'aria-label') || un(inner.replace(/<[^>]+>/g, '')).trim() || attr(inner.match(/<img[^>]*>/)?.[0] ?? '', 'alt');
    if (!href || href === '#' || /^javascript:/i.test(href)) { err('Dead link: no real address', `${path} "${label}"`); continue; }
    if (!label) err('Link has no text or label', `${path} ${href}`);
    if (/^(mailto|tel):/.test(href)) { if (href.replace(/^\w+:/, '').length < 5) err('Empty mailto or tel link', path); continue; }
    if (href.startsWith('#')) { if (!ids.has(href.slice(1))) err(`Anchor ${href} points nowhere`, path); continue; }
    const u = local(href, base + path);
    if (u.origin === base) push(u.pathname + u.search, path); else external.has(u.href) || external.set(u.href, path);
  }
  for (const [form] of body.matchAll(/<form\b[\s\S]*?<\/form>/g)) if (!/type="submit"/.test(form)) err('Form has no submit button', path);
  for (const m of body.matchAll(/(<button\b[^>]*>)([\s\S]*?)<\/button>/g)) {
    const [, tag, inner] = m, name = attr(tag, 'aria-label') || inner.replace(/<[^>]+>/g, '').trim();
    if (!name) err('Button has no text or label', path);
    if (attr(tag, 'type') !== 'submit' && !/\sdata-[\w-]+/.test(tag)) err('Button does nothing: no submit and no data- hook', `${path} "${name}"`);
  }
  for (const [tag] of body.matchAll(/<img\b[^>]*>/g)) {
    if (attr(tag, 'alt') === null) err('Image has no alt attribute', `${path} ${attr(tag, 'src')}`);
    const src = attr(tag, 'src'); if (src) { const u = local(src, base + path).href; images.has(u) || images.set(u, path); } else err('Image has no src', path);
  }
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) { try { JSON.parse(m[1]); } catch { err('JSON-LD does not parse', path); } }
}
while (queue.length) await Promise.all(queue.splice(0, 6).map(visit));
if (seen.size >= LIMIT) warn(`Stopped at ${LIMIT} pages. Raise VERIFY_LIMIT to check more`, base);

// Every colour stripe and hand-picked product must lead to real products.
for (const c of conf.copy.colors ?? []) { const html = await (await get(local(c.href, base))).text(); if (!/<article\b/.test(html)) err('Color link shows no products', `${c.name} ${c.href}`); }
for (const s of [...(conf.copy.heroProducts ?? []), ...(conf.copy.featuredProducts ?? []), conf.copy.spotlight?.slug, ...(conf.copy.lookbook ?? []).map((l) => l.slug), ...(conf.copy.info ?? []).map((l) => l.slug)].filter(Boolean)) { const r = await get(`${base}/products/${s}`); if (r.status !== 200) err('A product named in store.config.json does not exist', s); }

const probe = async (list, label, soft) => { const q = [...list]; await Promise.all(Array.from({ length: 6 }, async () => { for (let x; (x = q.pop());) { const r = await get(x[0], { redirect: 'follow' }); await r.body?.cancel?.(); if (r.status === 0 || r.status >= 400) ((soft && r.status !== 404) ? warn : err)(`${label} answered ${r.status || 'nothing'}`, `${x[0]} on ${x[1]}`); } })); };
await probe(images, 'Image');
await probe(external, 'Outside link', true);
for (const p of ['/no-such-page-xyz', '/products/no-such-product-xyz', '/collections/no-such-collection-xyz', '/policies/no-such-policy-xyz']) { const r = await get(base + p); if (r.status !== 404) err(`Missing page must answer 404, answered ${r.status}`, p); }
if ((await get(`${base}/robots.txt`)).status !== 200) err('robots.txt is missing', '/robots.txt');

const feed = await get(`${base}/feed/gmc.xml`);
let items = [];
if (feed.status !== 200) err(`Feed answered ${feed.status}`, '/feed/gmc.xml');
else {
  const xml = await feed.text();
  if (!xml.includes('xmlns:g="http://base.google.com/ns/1.0"')) err('Feed namespace is wrong', '/feed/gmc.xml');
  items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map((m) => { const g = (n) => { const x = m[1].match(new RegExp(`<g:${n}>([\\s\\S]*?)</g:${n}>`)); return x ? un(x[1]) : null; }; return Object.fromEntries(['id', 'title', 'description', 'link', 'image_link', 'availability', 'price', 'brand', 'gtin', 'identifier_exists'].map((n) => [n, g(n)])); });
  if (!items.length) err('Feed has no products', '/feed/gmc.xml');
  const idset = new Set();
  for (const i of items) {
    for (const k of ['id', 'title', 'description', 'link', 'image_link', 'availability', 'price']) if (!i[k]) err(`Feed item has no ${k}`, i.id ?? i.title);
    if (idset.has(i.id)) err('Feed id is used twice', i.id); idset.add(i.id);
    if (i.id?.length > 50) err('Feed id is over 50 characters', i.id);
    if (!/^\d+(\.\d+)? [A-Z]{3}$/.test(i.price ?? '')) err('Feed price format is wrong', `${i.id} ${i.price}`);
    if (/^(generic|unbranded|n\/?a|none|no brand)$/i.test(i.brand ?? '')) err('Feed has a made-up brand', `${i.id} ${i.brand}`);
    if (i.identifier_exists === 'no' && (i.gtin || i.brand)) err('identifier_exists is no but an identifier is present', i.id);
  }
  const step = Math.max(1, Math.ceil(items.length / 60));
  for (const i of items.filter((_, n) => n % step === 0)) {
    const at = new URL(i.link), r = await get(base + at.pathname + at.search), html = r.status === 200 ? await r.text() : '';
    if (!html) { err(`Feed link answered ${r.status}`, i.link); continue; }
    const ld = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1])).find((x) => x['@type'] === 'Product');
    if (!ld) { err('Product page has no Product JSON-LD', i.link); continue; }
    const [value, cur] = i.price.split(' ');
    if (Number(ld.offers.price) !== Number(value) || ld.offers.priceCurrency !== cur) err('Price differs between feed and JSON-LD', `${i.link} ${i.price} and ${ld.offers.price}`);
    const shown = un(html.match(/data-price[^>]*>([^<]*)</)?.[1] ?? '').replace(/[^\d.,]/g, '');
    const num = Number(shown.replace(/[.,](?=\d{3}(\D|$))/g, '').replace(',', '.'));
    if (num !== Number(value)) err('Price differs between feed and visible page', `${i.link} ${i.price} and ${shown}`);
    if (ld.offers.availability.endsWith('/InStock') !== (i.availability === 'in_stock')) err('Stock differs between feed and page', i.link);
  }
}
const print = (map, tag) => map.forEach((w, m) => console.log(`${tag} ${m} (${w.length})\n${w.slice(0, 4).map((x) => `       ${x}`).join('\n')}`));
print(errors, 'ERROR'); print(seo, 'SEO  '); print(warnings, 'WARN ');
const list = (m) => [...m].map(([k, w]) => `${k}: ${w.slice(0, 2).join(' | ')}${w.length > 2 ? ` and ${w.length - 2} more` : ''}`);
saveReport('verify', { base, errors: list(errors), seo: list(seo), withoutIntro });
console.log(`${errors.size ? 'FAILED' : 'PASSED'}: ${pages.size} pages, ${images.size} images, ${external.size} outside links, ${items.length} feed items, ${errors.size} kinds of error, ${seo.size} SEO points, ${warnings.size} kinds of warning`);
process.exit(errors.size ? 1 : 0);

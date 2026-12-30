// npm run backup    saves every product text, photo and information page of the store, before you change a single word.
// npm run compare   compares the store with the fullest text ever saved: what became shorter, which photos or products are gone.
//                   It writes backup/restore.csv (WooCommerce: Products > Import, tick "Update existing products") to bring lost texts back.
// It only reads the store.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { readConfig, root, saveReport } from './lib.mjs';
import { wordCount } from '../src/lib/fresh.mjs';
const c = readConfig(), shopify = c.platform === 'shopify', dir = `${root}backup/`;
const env = existsSync(`${root}.env`) ? readFileSync(`${root}.env`, 'utf8').match(/^PUBLIC_WP_URL=(.+)$/m)?.[1].trim() : null;
const store = (process.env.PUBLIC_WP_URL || env || c.wooUrl).replace(/\/$/, '');
const get = async (u) => { const r = await fetch(u, { headers: { 'cache-control': 'no-cache' }, signal: AbortSignal.timeout(30000) }); if (!r.ok) throw new Error(`${r.status} ${u}`); return r.json(); };
const all = async (url, size, pick = (x) => x) => { const out = []; for (let p = 1; p <= 40; p++) { const l = pick(await get(url(p))); out.push(...l); if (l.length < size) break; } return out; };
async function read() {
  const products = shopify
    ? (await all((p) => `${store}/products.json?limit=250&page=${p}&t=${Date.now()}`, 250, (x) => x.products)).map((p) => ({ id: p.id, slug: p.handle, name: p.title, short: '', text: p.body_html ?? '', photos: p.images.map((i) => i.src.split('?')[0]) }))
    : (await all((p) => `${store}/wp-json/wc/store/v1/products?per_page=100&page=${p}&t=${Date.now()}`, 100)).map((p) => ({ id: p.id, slug: p.slug, name: p.name, short: p.short_description ?? '', text: p.description ?? '', photos: (p.images ?? []).map((i) => i.src) }));
  const pages = shopify ? [] : await all((p) => `${store}/wp-json/wp/v2/pages?per_page=100&page=${p}&_fields=id,slug,title,content&t=${Date.now()}`, 100).then((l) => l.map((p) => ({ id: p.id, slug: p.slug, name: p.title.rendered, text: p.content.rendered }))).catch(() => []);
  return { store, at: new Date().toISOString(), products, pages };
}
const saved = () => (existsSync(dir) ? readdirSync(dir).filter((f) => /^\d.*\.json$/.test(f)).sort().map((f) => JSON.parse(readFileSync(dir + f, 'utf8'))).filter((b) => b.store === store) : []);
let now; try { now = await read(); } catch (e) { console.error(`Cannot read the store: ${e.message}`); process.exit(2); }
if (process.argv[2] !== 'compare') {
  mkdirSync(dir, { recursive: true });
  const f = `${now.at.replace(/[:.]/g, '-')}.json`; writeFileSync(dir + f, JSON.stringify(now, null, 1));
  console.log(`SAVED  backup/${f}: ${now.products.length} products (${now.products.reduce((n, p) => n + wordCount(`${p.short} ${p.text}`), 0)} words, ${now.products.reduce((n, p) => n + p.photos.length, 0)} photos), ${now.pages.length} pages. Keep this folder. It is not part of the store.`);
  console.log('In the admin make the store\'s own export too, because it holds prices, options and option photos: WooCommerce > Products > Export, or Shopify > Products > Export.');
  process.exit(0);
}
const old = saved();
if (!old.length) { console.error('NO BACKUP. Run "npm run backup" before you change any text. If texts are already lost, look in this order: the longer text kept by the plugin (WooCommerce > Store design), a backup of the host, an export file, the product feed in Merchant Center, the files from which the products were made.'); saveReport('backup', { missing: true, lost: [] }); process.exit(1); }
// The fullest version of every text and gallery that was ever saved.
const best = (kind) => { const m = new Map(); for (const b of old) for (const p of b[kind]) { const k = String(p.id), have = m.get(k), n = wordCount(`${p.short ?? ''} ${p.text}`); if (!have) m.set(k, { ...p, n, photos: p.photos ?? [] }); else { if (n > have.n) Object.assign(have, { short: p.short, text: p.text, n }); if ((p.photos ?? []).length > have.photos.length) have.photos = p.photos; } } return m; };
const lost = [], csv = [], file = (u) => u.split('?')[0].split('/').pop();
for (const [kind, word] of [['products', 'product'], ['pages', 'page']]) for (const [id, b] of best(kind)) {
  const p = now[kind].find((x) => String(x.id) === id);
  if (!p) { if (kind === 'products') lost.push({ slug: b.slug, name: b.name, why: `the ${word} is gone or not public any more` }); continue; }
  const n = wordCount(`${p.short ?? ''} ${p.text}`);
  if (b.n >= 40 && n < b.n * 0.8) { lost.push({ slug: p.slug, name: p.name, why: `the text had ${b.n} words, now ${n}` }); if (kind === 'products') csv.push(b); }
  const gone = b.photos.filter((x) => !(p.photos ?? []).some((y) => file(x) === file(y)));
  const wanted = gone.filter((x) => !c.products.hidePhotos.some((h) => h && x.includes(h)));
  if (wanted.length) lost.push({ slug: p.slug, name: p.name, why: `${wanted.length} of ${b.photos.length} photos are gone: ${wanted.slice(0, 3).map(file).join(', ')}` });
}
const q = (x) => `"${String(x).replace(/"/g, '""')}"`;
if (csv.length) writeFileSync(`${dir}restore.csv`, shopify ? ['Handle,Title,Body (HTML)', ...csv.map((b) => [b.slug, b.name, b.text].map(q).join(','))].join('\n') : ['ID,Short description,Description', ...csv.map((b) => [b.id, b.short, b.text].map(q).join(','))].join('\n'));
saveReport('backup', { store, lost });
lost.forEach((x) => console.log(`LOST  ${x.name} (${x.slug}): ${x.why}`));
console.log(lost.length ? `FAILED: ${lost.length} losses since the first backup.${csv.length ? ' backup/restore.csv brings the texts back. Ask the owner before you import it, and try it with one product first.' : ''}` : `PASSED: nothing is lost. ${now.products.length} products, ${now.pages.length} pages, compared with ${old.length} backups.`);
process.exit(lost.length ? 1 : 0);

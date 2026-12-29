// npm run tones   (also part of every build) reads the background colour of every product photo, so the product page can continue it to the edge of the screen
import { writeFileSync } from 'node:fs';
import sharp from 'sharp';
import { readConfig, root } from './lib.mjs';
const c = readConfig(), base = (process.env.PUBLIC_WP_URL || c.wooUrl).replace(/\/$/, '');
const key = (src) => decodeURIComponent(src.split('?')[0].split('/').pop()).replace(/-\d+x\d+(?=\.\w+$)/, '').replace(/-scaled(?=\.\w+$)/, '');
const json = async (u) => { const r = await fetch(u, { headers: { accept: 'application/json', 'user-agent': 'Mozilla/5.0 store-designer' }, signal: AbortSignal.timeout(20000) }); if (!r.ok) throw new Error(`${r.status} ${u}`); return r.json(); };
const photos = new Map();
try {
for (let page = 1; page <= 20; page++) {
  const list = c.platform === 'shopify' ? (await json(`${base}/products.json?limit=250&page=${page}`)).products : await json(`${base}/wp-json/wc/store/v1/products?per_page=100&page=${page}`);
  for (const p of list) for (const i of p.images ?? []) photos.set(key(i.src), c.platform === 'shopify' ? `${i.src}${i.src.includes('?') ? '&' : '?'}width=120` : i.thumbnail && !/-\d+x\d+\./.test(i.thumbnail) ? i.thumbnail : i.src);
  if (list.length < (c.platform === 'shopify' ? 250 : 100)) break;
}
} catch (e) { console.log(`TONES skipped, the store did not answer (${e.message}). The photos keep the surface color.`); process.exit(0); }
const tones = {}; let failed = 0;
const read = async ([k, src]) => {
  try {
    const r = await fetch(src, { signal: AbortSignal.timeout(20000) }); if (!r.ok) throw new Error(String(r.status));
    const { data, info } = await sharp(Buffer.from(await r.arrayBuffer())).resize(40, 40, { fit: 'fill' }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const at = [], px = (x, y) => [...data.subarray((y * 40 + x) * info.channels, (y * 40 + x) * info.channels + 4)];
    for (let i = 1; i < 39; i++) { at.push(px(i, 1)); if (i < 30) at.push(px(1, i), px(38, i)); }
    const mean = [0, 1, 2, 3].map((n) => at.reduce((t, v) => t + v[n], 0) / at.length);
    const off = Math.sqrt(at.reduce((t, v) => t + (v[0] - mean[0]) ** 2 + (v[1] - mean[1]) ** 2 + (v[2] - mean[2]) ** 2, 0) / at.length / 3);
    if (mean[3] >= 250) tones[k] = off <= 13 && Math.min(...mean.slice(0, 3)) > 246 ? 'white' : `${off > 13 ? '~' : ''}#${mean.slice(0, 3).map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;
  } catch { failed++; }
};
const queue = [...photos]; await Promise.all(Array.from({ length: 8 }, async () => { while (queue.length) await read(queue.shift()); }));
writeFileSync(`${root}src/data/tones.json`, `${JSON.stringify(Object.fromEntries(Object.entries(tones).sort()), null, 1)}\n`);
console.log(`TONES ${Object.keys(tones).length} photos read${failed ? `, ${failed} could not be opened (they get the surface colour)` : ''}`);

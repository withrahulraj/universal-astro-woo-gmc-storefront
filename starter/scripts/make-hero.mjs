// npm run hero -- [--style floor|wall|arch|row|photo] [product-slug ...]
// Makes the first-screen picture from the store's OWN product photos. Nothing is drawn, invented or generated: a product photographed on a plain
// background is placed on a set in the store's colors, with its own shadow, glass and white parts, or a strong scene photo is cropped well. Writes public/hero.webp (desktop) and public/hero-phone.webp.
import { mkdirSync, statSync } from 'node:fs';
import sharp from 'sharp';
import { contrast, readConfig, readJson, root, writeJson } from './lib.mjs';
const args = process.argv.slice(2), i = args.indexOf('--style'); let style = i >= 0 ? args.splice(i, 2)[1] : 'auto';
const styles = ['auto', 'floor', 'wall', 'arch', 'row', 'photo'];
if (!styles.includes(style)) { console.error(`--style must be ${styles.join(', ')}`); process.exit(1); }
const c = readConfig(), colors = c.design.colors, base = (process.env.PUBLIC_WP_URL || c.wooUrl).replace(/\/$/, '');
const slugs = args.length ? args : c.copy.heroProducts ?? [];
if (!slugs.length) { console.error('Name the products: npm run hero -- product-slug, or fill in copy.heroProducts. Choose photos with the whole product on a plain background.'); process.exit(1); }
const json = async (u) => { const r = await fetch(u, { headers: { accept: 'application/json', 'user-agent': 'Mozilla/5.0 store-designer' }, signal: AbortSignal.timeout(20000) }); if (!r.ok) throw new Error(`${r.status} ${u}`); return r.json(); };
const find = async (slug) => (c.platform === 'shopify' ? await json(`${base}/products/${slug}.js`).then((p) => ({ name: p.title, photos: p.images.map((x) => (x.startsWith('//') ? `https:${x}` : x)) })) : await json(`${base}/wp-json/wc/store/v1/products?slug=${encodeURIComponent(slug)}`).then((l) => l[0] && { name: l[0].name.replace(/&#8211;/g, '–').replace(/&amp;/g, '&').replace(/&#8217;/g, '’'), photos: l[0].images.map((x) => x.src) }));
const rgb = (h) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16)), hex = (a) => `#${a.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('')}`;
const mix = (a, b, t) => hex(rgb(a).map((v, k) => v * (1 - t) + rgb(b)[k] * t));

/** Lifts a product off an even background without losing white or see-through parts. Returns null when the background is not even.
 *  shade: the photo with its background turned to pure white, so it can be laid over a colored set (own shadows, glass and white paper stay).
 *  solid: the parts that are surely product, in their true colors. */
const lift = async (file) => {
  const { data, info } = await sharp(file).rotate().flatten({ background: '#ffffff' }).resize(1800, 1800, { fit: 'inside', withoutEnlargement: true }).removeAlpha().raw().toBuffer({ resolveWithObject: true }), { width: w, height: h } = info, n = w * h;
  const at = (p, k) => data[p * 3 + k], edge = []; for (let x = 0; x < w; x += 3) edge.push(x, x + (h - 1) * w); for (let y = 0; y < h; y += 3) edge.push(y * w, y * w + w - 1);
  const mid = [0, 1, 2].map((k) => { const l = edge.map((p) => at(p, k)).sort((x, y) => x - y); return l[l.length >> 1]; }), far = (p) => Math.hypot(at(p, 0) - mid[0], at(p, 1) - mid[1], at(p, 2) - mid[2]);
  if (Math.min(...mid) < 150 || edge.filter((p) => far(p) < 38).length / edge.length < 0.86) return null;
  const back = new Uint8Array(n), queue = new Int32Array(n); let head = 0, tail = 0;
  for (const p of edge) if (!back[p] && far(p) < 38) { back[p] = 1; queue[tail++] = p; }
  while (head < tail) {
    const p = queue[head++], x = p % w, y = (p / w) | 0;
    for (const [ok, q] of [[x > 0, p - 1], [x < w - 1, p + 1], [y > 0, p - w], [y < h - 1, p + w]]) if (ok && !back[q] && Math.abs(at(q, 0) - at(p, 0)) + Math.abs(at(q, 1) - at(p, 1)) + Math.abs(at(q, 2) - at(p, 2)) < 15 && far(q) < 60) { back[q] = 1; queue[tail++] = q; }
  }
  const share = 1 - tail / n; if (share < 0.02 || share > 0.92) return null;
  // The light on a studio background is never flat. Fit a smooth surface to it and divide it away.
  const fit = [0, 1, 2].map((k) => {
    const M = Array.from({ length: 6 }, () => new Float64Array(7));
    for (let p = 0; p < n; p += 23) { if (!back[p] || far(p) > 32) continue; const x = (p % w) / w - 0.5, y = ((p / w) | 0) / h - 0.5, f = [1, x, y, x * y, x * x, y * y], v = at(p, k); for (let i = 0; i < 6; i++) { for (let j = 0; j < 6; j++) M[i][j] += f[i] * f[j]; M[i][6] += f[i] * v; } }
    for (let i = 0; i < 6; i++) { let r = i; for (let j = i + 1; j < 6; j++) if (Math.abs(M[j][i]) > Math.abs(M[r][i])) r = j; [M[i], M[r]] = [M[r], M[i]]; if (Math.abs(M[i][i]) < 1e-9) return [mid[k], 0, 0, 0, 0, 0]; for (let j = 0; j < 6; j++) if (j !== i) { const t = M[j][i] / M[i][i]; for (let q = i; q < 7; q++) M[j][q] -= t * M[i][q]; } }
    return M.map((r, i) => r[6] / r[i]);
  });
  const shade = Buffer.alloc(n * 3), mask = Buffer.alloc(n); let x0 = w, x1 = 0, y0 = h, y1 = 0;
  const touch = { left: 0, right: 0, top: 0, bottom: 0 };
  for (let p = 0; p < n; p++) {
    const px = p % w, py = (p / w) | 0, x = px / w - 0.5, y = py / h - 0.5, f = [1, x, y, x * y, x * x, y * y]; let low = 255;
    for (let k = 0; k < 3; k++) { const light = fit[k].reduce((t, v, i) => t + v * f[i], 0), v = Math.min(255, (at(p, k) / Math.max(60, light)) * 255 * 1.015); shade[p * 3 + k] = v; low = Math.min(low, v); }
    // Light grey next to the product is its shadow, not the product: leave it to the soft layer.
    const high = Math.max(shade[p * 3], shade[p * 3 + 1], shade[p * 3 + 2]); if (!back[p] && (low < 150 || high - low > 40)) mask[p] = 255;
    if (low < 205) { if (px < x0) x0 = px; if (px > x1) x1 = px; if (py < y0) y0 = py; if (py > y1) y1 = py; if (px < 2) touch.left++; if (px > w - 3) touch.right++; if (py < 2) touch.top++; if (py > h - 3) touch.bottom++; }
  }
  if (x1 - x0 < w * 0.08) return null;
  // Where the product stands: the width of its lowest part.
  let b0 = w, b1 = 0; for (let y = Math.max(y0, Math.round(y1 - (y1 - y0) * 0.07)); y <= y1; y++) for (let x = x0; x <= x1; x++) { const p = (y * w + x) * 3; if (Math.min(shade[p], shade[p + 1], shade[p + 2]) < 205) { if (x < b0) b0 = x; if (x > b1) b1 = x; } }
  const cut = Object.entries(touch).filter(([k, v]) => v / 2 > (k === 'left' || k === 'right' ? h : w) * 0.03).map(([k]) => k);
  // Small islands are dust or bits of shadow, not product.
  const seen = new Uint8Array(n), parts = [];
  for (let s0 = 0; s0 < n; s0++) { if (!mask[s0] || seen[s0]) continue; let t = 0; const l = [s0]; seen[s0] = 1; while (t < l.length) { const p = l[t++], x = p % w; for (const q of [x > 0 ? p - 1 : -1, x < w - 1 ? p + 1 : -1, p - w, p + w]) if (q >= 0 && q < n && mask[q] && !seen[q]) { seen[q] = 1; l.push(q); } } parts.push(l); }
  const most = Math.max(...parts.map((l) => l.length)); for (const l of parts) if (l.length < most * 0.03) for (const p of l) mask[p] = 0;
  const soft = await sharp(mask, { raw: { width: w, height: h, channels: 1 } }).median(5).blur(1.6).linear(1.9, -200).extractChannel(0).raw().toBuffer();
  const m = Math.round(Math.max(w, h) * 0.05), l = Math.max(0, x0 - m), t = Math.max(0, y0 - m), W = Math.min(w, x1 + m) - l, H = Math.min(h, y1 + m) - t, area = { left: l, top: t, width: W, height: H };
  const rgba = Buffer.alloc(n * 4); for (let p = 0; p < n; p++) { for (let k = 0; k < 3; k++) rgba[p * 4 + k] = shade[p * 3 + k]; rgba[p * 4 + 3] = soft[p]; }
  return { shade: await sharp(shade, { raw: { width: w, height: h, channels: 3 } }).extract(area).png().toBuffer(), solid: await sharp(rgba, { raw: { width: w, height: h, channels: 4 } }).extract(area).png().toBuffer(), w: W, h: H, cut, base: [(b0 - l) / W, (b1 - l) / W], below: (y1 - t) / H, size: Math.max(x1 - x0, y1 - y0) };
};

const items = [];
for (const slug of slugs.slice(0, 3)) {
  const p = await find(slug).catch((e) => { console.error(`${slug}: ${e.message}`); return null; }); if (!p?.photos.length) { console.error(`${slug}: no product or no photo at this address`); continue; }
  let best = null;
  for (const url of p.photos.slice(0, 6)) {
    const r = await fetch(url, { signal: AbortSignal.timeout(30000) }).catch(() => null); if (!r?.ok) continue;
    const file = Buffer.from(await r.arrayBuffer()), m = await sharp(file).metadata(), up = style === 'photo' ? null : await lift(file);
    if (!best || (up && !best.lift) || (up && best.lift && up.cut.length < best.lift.cut.length)) best = { file, m, lift: up, url };
    if (style === 'photo' || (up && !up.cut.length)) break;
  }
  if (best) items.push({ ...best, slug, name: p.name });
}
if (!items.length) { console.error('No usable photo.'); process.exit(1); }
const ready = items.filter((x) => x.lift);
if (style === 'auto') style = !ready.length ? 'photo' : ready.length > 1 ? 'row' : 'wall';
if (style !== 'photo' && !ready.length) { console.error('No photo of these products has an even, light background, so the product cannot be placed on a set. Use --style photo, or choose another product.'); process.exit(1); }
const dark = contrast(colors.bg, '#000000') < 6;
if (dark && style !== 'photo') console.log('NOTE this store is dark, and the set stays light: a product photographed on white looks wrong on black. Often a real photo in low light is stronger: --style photo.');

// The set: light, calm colors made from the store's own palette.
const ground = dark ? '#eeece6' : colors.surface, ink = dark ? colors.bg : colors.ink, wall = mix(ground, colors.accent, 0.14), floor = mix(wall, ink, 0.09);
const set = (W, H, line, cx) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs>
<radialGradient id="l" cx="${cx / W}" cy=".34" r=".8"><stop offset="0" stop-color="#fff" stop-opacity="0.5"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<linearGradient id="f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${floor}"/><stop offset="1" stop-color="${mix(floor, wall, 0.55)}"/></linearGradient></defs>
<rect width="100%" height="100%" fill="${wall}"/>${style === 'arch' ? `<path d="M${cx - H * 0.33} ${H}V${H * 0.45}a${H * 0.33} ${H * 0.33} 0 0 1 ${H * 0.66} 0V${H}Z" fill="${mix(colors.accent, '#ffffff', 0.62)}"/>` : ''}
<rect width="100%" height="100%" fill="url(#l)"/>${style === 'floor' || style === 'row' ? `<rect y="${line}" width="100%" height="${H - line}" fill="url(#f)"/>` : ''}</svg>`);
const stage = async (W, H, phone) => {
  const list = style === 'row' ? ready : ready.slice(0, 1), stand = style === 'floor' || style === 'row' || style === 'arch';
  const cx = phone ? W / 2 : list.length > 1 ? W * 0.67 : W * 0.7, line = Math.round(H * (phone ? 0.7 : 0.74)), foot = H * (style === 'arch' ? 0.93 : phone ? 0.85 : 0.88);
  const room = W * (phone ? 0.9 : list.length > 1 ? 0.6 : 0.48), tall = H * (stand ? 0.8 : 0.88);
  let sizes = list.map((x) => { const k = Math.min(tall / x.lift.h, room / x.lift.w); return [x.lift.w * k, x.lift.h * k]; });
  const wide = sizes.reduce((t, z) => t + z[0], 0); if (wide > room) sizes = sizes.map((z) => z.map((v) => (v * room) / wide));
  let left = cx - Math.min(room, wide) / 2; let scene = await sharp(set(W, H, line, cx)).removeAlpha().png().toBuffer();
  for (const [k, x] of list.entries()) {
    const w = Math.round(sizes[k][0]), h = Math.round(sizes[k][1]), low = x.lift.cut.includes('bottom');
    const top = Math.round(low ? H - h : stand ? foot - h * x.lift.below : (H - h) / 2), px = Math.round(left);
    // Towards its edges the photo turns white, and white changes nothing on the set. Where the product itself reaches an edge, it stays.
    const e = 0.04, side = (id, dir, name) => (x.lift.cut.includes(name) ? '' : `<linearGradient id="${id}" ${dir}><stop offset="0" stop-color="#fff"/><stop offset="${e}" stop-color="#fff" stop-opacity="0"/></linearGradient>`), rect = (id, name) => (x.lift.cut.includes(name) ? '' : `<rect width="100%" height="100%" fill="url(#${id})"/>`);
    const fade = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><defs>${side('a', 'x1="0" x2="1"', 'left')}${side('b', 'x1="1" x2="0"', 'right')}${side('c', 'x1="0" x2="0" y1="0" y2="1"', 'top')}${side('d', 'x1="0" x2="0" y1="1" y2="0"', 'bottom')}</defs>${rect('a', 'left')}${rect('b', 'right')}${rect('c', 'top')}${rect('d', 'bottom')}</svg>`);
    const shade = await sharp(await sharp(x.lift.shade).resize(w, h, { fit: 'fill' }).png().toBuffer()).composite([{ input: fade }]).removeAlpha().png().toBuffer();
    const solid = await sharp(x.lift.solid).resize(w, h, { fit: 'fill' }).png().toBuffer();
    const fitIn = async (input) => { const a = Math.max(0, -px), b2 = Math.max(0, -top), ww = Math.min(w - a, W - Math.max(0, px)), hh = Math.min(h - b2, H - Math.max(0, top)); return { input: await sharp(input).extract({ left: a, top: b2, width: ww, height: hh }).png().toBuffer(), left: Math.max(0, px), top: Math.max(0, top) }; };
    const layers = [];
    if (stand && !low) layers.push({ input: await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><ellipse cx="${px + (w * (x.lift.base[0] + x.lift.base[1])) / 2}" cy="${foot}" rx="${Math.max(w * 0.06, (w * (x.lift.base[1] - x.lift.base[0])) * 0.58)}" ry="${H * 0.014}" fill="${ink}" opacity=".26"/></svg>`)).blur(H * 0.012).png().toBuffer() });
    layers.push({ ...(await fitIn(shade)), blend: 'multiply' }, await fitIn(solid));
    scene = await sharp(scene).composite(layers).png().toBuffer(); left += sizes[k][0];
  }
  return sharp(scene);
};
const notes = [], big = [2400, 1200], small = [1000, 1250]; let desk, phone;
if (style === 'photo') {
  const x = items.reduce((a, b) => ((b.m.width >= 1600 && b.m.width / b.m.height) > (a.m.width >= 1600 && a.m.width / a.m.height) ? b : a));
  if (x.m.width / x.m.height < 1.25) { console.error(`The best photo is ${x.m.width} x ${x.m.height}, too narrow for a wide picture: cropping would cut the product. Use hero "split", "collage" or "mosaic", which show it whole.`); process.exit(1); }
  if (x.m.width < 1600) notes.push(`the photo is only ${x.m.width} px wide, so it looks soft on a large screen. Use hero "split" or "collage", or ask for the original photo`);
  const W = Math.min(2400, x.m.width);
  desk = sharp(x.file).rotate().resize(W, Math.round(W / 2), { fit: 'cover', position: sharp.strategy.attention }); phone = sharp(x.file).rotate().resize(...small, { fit: 'cover', position: sharp.strategy.attention });
  items.splice(0, items.length, x);
} else {
  for (const x of style === 'row' ? ready : ready.slice(0, 1)) { if (x.lift.cut.length) notes.push(`${x.slug}: the product touches the ${x.lift.cut.join(' and ')} edge of its photo, so it looks cut off there. A photo of the whole product is better`); if (x.lift.size < 700) notes.push(`${x.slug}: the product is only ${x.lift.size} px large in its photo, it may look soft`); }
  desk = await stage(...big, false); phone = await stage(...small, true);
}
mkdirSync(`${root}public`, { recursive: true });
for (const [img, f] of [[desk, 'hero.webp'], [phone, 'hero-phone.webp']]) { let q = 84; do { await img.clone().webp({ quality: q }).toFile(`${root}public/${f}`); q -= 8; } while (statSync(`${root}public/${f}`).size > 300 * 1024 && q > 50); }
const raw = readJson('store.config.json'), shown = style === 'photo' ? items.slice(0, 1) : style === 'row' ? ready : ready.slice(0, 1);
raw.copy.heroImage = '/hero.webp'; raw.copy.heroImageAlt = shown.map((x) => x.name).join(', '); writeJson('store.config.json', raw);
console.log(`HERO ${style} from ${shown.map((x) => x.slug).join(', ')}: public/hero.webp ${Math.round(statSync(`${root}public/hero.webp`).size / 1024)} KB, hero-phone.webp ${Math.round(statSync(`${root}public/hero-phone.webp`).size / 1024)} KB. copy.heroImage is set.`);
notes.forEach((x) => console.log(`NOTE ${x}`));
console.log(`Look at both files now. A visible edge, a missing part or an odd angle? A product seen from above belongs on the wall, not on the floor. Try another style (${styles.slice(1).join(', ')}) or product. Fits best with hero "cover"${style === 'photo' ? '' : ' or "split"'}.`);

// A tiny WooCommerce Store API with sample products, for building when the real store cannot be reached.
// Never deploy or publish pages that show this data. Run: npm run mock  (port 4400)
import { createServer } from 'node:http';
const PORT = Number(process.env.MOCK_PORT ?? 4400);
const base = `http://localhost:${PORT}`;
const cats = [['Vinyl plank', 'vinyl-plank'], ['Carpet tile', 'carpet-tile'], ['Underlay & tools', 'underlay-tools'], ['Rugs', 'rugs']]
  .map(([name, slug], i) => ({ id: i + 1, name: name.replace('&', '&amp;'), slug, description: '', image: null }));
const img = (key, n) => ({ id: key * 10 + n, src: `${base}/img/${key}-${n}.svg`, thumbnail: `${base}/img/${key}-${n}.svg`, srcset: '', sizes: '', name: '', alt: '' });
const price = (now, was) => ({ price: String(now), regular_price: String(was ?? now), sale_price: String(now), price_range: null, currency_code: 'USD', currency_minor_unit: 2 });
const names = ['Harbor Oak Click Plank', 'Slate Loop Carpet Tile', 'Quiet Step Underlay &#8211; 3 mm', 'Fjord Grey Click Plank', 'Tapping Block & Spacer Kit'.replace('&', '&amp;'), 'Low Pile Hall Runner', 'Walnut Wide Plank', 'Moss Cut Carpet Tile', 'Seam Roller', 'Flatweave Area Rug', 'Ash Herringbone Plank', 'Charcoal Rib Carpet Tile'];
const catOf = [0, 1, 2, 0, 2, 3, 0, 1, 2, 3, 0, 1];
const products = [], variations = [];
names.forEach((name, i) => {
  const id = 100 + i, cents = 1899 + i * 1130, variable = [0, 5, 9].includes(i);
  const p = {
    id, name, slug: name.toLowerCase().replace(/&#?\w+;/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), type: variable ? 'variable' : 'simple', parent: 0,
    permalink: `${base}/product/x${id}/`, sku: `DEMO-${id}`, global_unique_id: '', on_sale: i === 3, average_rating: '0', review_count: 0,
    short_description: '<p>Sample text from the mock store, used only while building.</p>',
    description: '<p>Sample description from the mock store. The real one comes from WooCommerce.</p><ul><li>Sample point one</li><li>Sample point two</li></ul>',
    prices: price(cents, i === 3 ? cents + 600 : undefined), images: [img(id, 0), img(id, 1), img(id, 2)], categories: [cats[catOf[i]]], brands: [],
    attributes: [], variations: [], is_purchasable: true, is_in_stock: i !== 7,
  };
  if (variable) {
    const sizes = ['Small', 'Medium', 'Large'], tones = ['Natural', 'Dark'];
    const attr = (aid, n, v) => ({ id: aid, name: n, taxonomy: null, has_variations: true, terms: v.map((x, k) => ({ id: k, name: x, slug: x.toLowerCase() })) });
    p.attributes = [attr(1, 'Size', sizes), attr(2, 'Color', tones)];
    sizes.forEach((s, a) => tones.forEach((t, b) => {
      if (a === 2 && b === 1) return; // a combination that is not sold
      const vid = id * 10 + a * 2 + b;
      p.variations.push({ id: vid, attributes: [{ name: 'Size', value: s.toLowerCase() }, { name: 'Color', value: t.toLowerCase() }] });
      variations.push({ ...p, id: vid, parent: id, type: 'variation', sku: `DEMO-${vid}`, attributes: [], variations: [], categories: [], images: [img(id, b)], prices: price(cents + a * 1500), is_in_stock: !(a === 1 && b === 1) });
    }));
    p.prices = { ...price(cents), price_range: { min_amount: String(cents), max_amount: String(cents + 3000) } };
  }
  products.push(p);
});
createServer((req, res) => {
  const u = new URL(req.url, base), q = u.searchParams;
  const send = (body, type = 'application/json', status = 200, h = {}) => { res.writeHead(status, { 'content-type': type, 'access-control-allow-origin': '*', ...h }); res.end(type === 'application/json' ? JSON.stringify(body) : body); };
  const api = '/wp-json/wc/store/v1/products';
  if (process.env.MOCK_DOWN) return send({}, 'application/json', 502);
  if (process.env.MOCK_PLATFORM === 'shopify') {
    // The same sample products, answered the way a public Shopify store does.
    const vars = (p) => p.variations.length ? p.variations.map((v) => variations.find((x) => x.id === v.id)) : [p];
    const title = (p) => p.name.replace(/&#8211;/g, '–').replace(/&amp;/g, '&');
    const opt = (p, v, i) => { const r = p.variations.find((x) => x.id === v.id)?.attributes[i]; return r ? p.attributes[i].terms.find((t) => t.slug === r.value).name : null; };
    const out = (p, js) => ({ id: p.id + 9e12, title: title(p), handle: p.slug, [js ? 'description' : 'body_html']: p.description, vendor: 'Sample vendor', [js ? 'type' : 'product_type']: title(p.categories[0]), tags: [], options: p.attributes.length ? p.attributes.map((a) => ({ name: a.name, values: a.terms.map((t) => t.name) })) : [{ name: 'Title', values: ['Default Title'] }],
      images: p.images.map((i) => (js ? i.src : { src: i.src })),
      variants: vars(p).map((v) => ({ id: v.id + 4e13, title: p.variations.length ? `${opt(p, v, 0)} / ${opt(p, v, 1)}` : 'Default Title', option1: opt(p, v, 0) ?? 'Default Title', option2: opt(p, v, 1), option3: null, sku: v.sku, available: v.is_in_stock, price: js ? Number(v.prices.price) : (v.prices.price / 100).toFixed(2), compare_at_price: p.on_sale ? (js ? Number(p.prices.regular_price) : (p.prices.regular_price / 100).toFixed(2)) : null, barcode: p.id === 101 ? '4006381333931' : '', featured_image: { src: v.images[0].src } })) });
    const cut = (l) => l.slice((Number(q.get('page') ?? 1) - 1) * Number(q.get('limit') ?? 30), Number(q.get('page') ?? 1) * Number(q.get('limit') ?? 30));
    let k;
    if (u.pathname === '/meta.json') return send({ name: 'Sample store (test data)', currency: 'USD', published_products_count: products.length, ships_to_countries: ['US'], shopify_pay_enabled_card_brands: ['visa', 'master'] });
    if (u.pathname === '/collections.json') return send({ collections: cats.map((c) => ({ id: c.id, title: title(c), handle: c.slug, description: '', products_count: products.filter((p) => p.categories[0].id === c.id).length, image: null })) });
    if (u.pathname === '/products.json') return send({ products: cut(products).map((p) => out(p)) });
    if ((k = u.pathname.match(/^\/collections\/([^/]+)\/products\.json$/))) return send({ products: cut(products.filter((p) => p.categories[0].slug === k[1])).map((p) => out(p)) });
    if ((k = u.pathname.match(/^\/products\/([^/]+)\.js$/))) { const p = products.find((x) => x.slug === k[1]); return p ? send(out(p, true)) : send({}, 'application/json', 404); }
    if (u.pathname === '/recommendations/products.json') return send({ products: products.slice(5, 9).map((p) => out(p, true)) });
    if (/^\/cart\/\d+:\d+/.test(u.pathname)) return send('<title>Mock checkout</title><h1>Mock Shopify checkout</h1>', 'text/html');
    if (u.pathname.startsWith('/wp-json')) return send({}, 'application/json', 404);
  }
  if (u.pathname === `${api}/reviews`) return send(q.get('product_id') ? [] : []); // no made-up reviews, not even here
  if (u.pathname === `${api}/categories`) return send(cats.map((c) => ({ ...c, count: products.filter((p) => p.categories[0].id === c.id).length })));
  if (u.pathname === api) {
    let list = q.get('type') === 'variation' ? variations : products;
    const ids = (k) => (q.get(k) ?? '').split(',').filter(Boolean).map(Number);
    if (q.get('slug')) list = list.filter((p) => p.slug === q.get('slug'));
    if (ids('include').length) list = list.filter((p) => ids('include').includes(p.id));
    if (ids('parent').length) list = list.filter((p) => ids('parent').includes(p.parent));
    if (q.get('category')) list = list.filter((p) => p.categories[0]?.slug === q.get('category'));
    if (q.get('search')) list = list.filter((p) => p.name.toLowerCase().includes(q.get('search').toLowerCase()));
    if (q.get('min_price')) list = list.filter((p) => Number(p.prices.price) >= Number(q.get('min_price')));
    if (q.get('max_price')) list = list.filter((p) => Number(p.prices.price) <= Number(q.get('max_price')));
    if (q.get('stock_status[]')) list = list.filter((p) => p.is_in_stock);
    if (q.get('orderby') === 'price') list = [...list].sort((a, b) => (q.get('order') === 'desc' ? -1 : 1) * (a.prices.price - b.prices.price));
    const per = Number(q.get('per_page') ?? 10), page = Number(q.get('page') ?? 1);
    return send(list.slice((page - 1) * per, page * per), 'application/json', 200, { 'x-wp-total': String(list.length), 'x-wp-totalpages': String(Math.ceil(list.length / per)) });
  }
  const m = u.pathname.match(/^\/img\/(\d+)-(\d)\.svg$/);
  if (m) {
    const seed = Number(m[1]) - 100, n = Number(m[2]), hue = [32, 205, 90, 215, 12, 350, 25, 110, 48, 18, 40, 230][seed % 12], light = 62 - n * 13, id = `p${seed}`;
    const pat = { 0: `<rect width="160" height="800" fill="hsl(${hue} 28% ${light}%)"/><path d="M0 0V800M0 ${130 + seed * 20}H160M40 0q22 400-6 800M108 0q-20 380 8 800" stroke="hsl(${hue} 30% ${light - 17}%)" stroke-width="2.5" fill="none"/>`, 1: `<rect width="160" height="160" fill="hsl(${hue} 14% ${light}%)"/><path d="M0 0H160V160M0 40H160M0 80H160M0 120H160" stroke="hsl(${hue} 14% ${light - 13}%)" stroke-width="7" fill="none"/>` }[catOf[seed] === 0 ? 0 : 1];
    const small = catOf[seed] === 2 || seed % 4 === 1;
    return send(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800" preserveAspectRatio="xMidYMid slice" width="800" height="${seed % 3 === 0 ? 1200 : 800}"><defs><pattern id="${id}" width="160" height="${catOf[seed] === 0 ? 800 : 160}" patternUnits="userSpaceOnUse">${pat}</pattern></defs><rect width="800" height="800" fill="#ffffff"/><rect x="${small ? 150 : 0}" y="${small ? 190 : 0}" width="${small ? 500 : 800}" height="${small ? 420 : 800}" rx="${small ? 14 : 0}" fill="url(#${id})"/></svg>`, 'image/svg+xml');
  }
  if (/^\/(checkout|checkout-link|cart|product)\b/.test(u.pathname)) return send(`<title>Mock checkout</title><h1>Mock WooCommerce checkout</h1><pre>${u.search.replace(/[<&]/g, '')}</pre>`, 'text/html');
  if (u.pathname === '/') return send('<title>Sample store (test data)</title><meta name="description" content="Sample store"><h1>Mock store</h1>', 'text/html');
  send({ code: 'not_found' }, 'application/json', 404);
}).listen(PORT, () => console.log(`Mock WooCommerce on ${base}`));

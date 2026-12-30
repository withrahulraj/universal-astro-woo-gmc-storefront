import type { APIRoute } from 'astro';
import { SITE, store } from '../../lib/store';
import { getVariations, isBuyable, listProducts, needsWooPage, plain, toVariants, UpstreamError, type Variant, type WooProduct } from '../../lib/woocommerce';

const esc = (s: string) => s.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const tag = (name: string, value?: string | null) => (value ? `<g:${name}>${esc(value)}</g:${name}>` : '');
// Google has dedicated attributes for these; other options stay in the title.
const known: Record<string, string> = { color: 'color', colour: 'color', size: 'size', material: 'material', pattern: 'pattern' };

function item(p: WooProduct, v: Variant) {
  const brand = p.brands?.[0]?.name;
  const images = [...new Set([v.image, ...p.images.map((i) => i.src)].filter((x): x is string => !!x))];
  const text = plain(p.description || p.short_description);
  if (!images.length || !text || Number(v.priceRaw) <= 0) return ''; // Google would reject it
  const prefix = store.products.feedIdPrefix;
  return `<item>${[
    tag('id', `${prefix}${v.id}`),
    tag('title', (v.label ? `${p.name}, ${v.label}` : p.name).slice(0, 150)),
    // Google wants to know when a text was written with AI: https://support.google.com/merchants/answer/14743464
    store.products.fixes[p.slug]?.description ? `<g:structured_description>${tag('digital_source_type', 'trained_algorithmic_media')}${tag('content', text.slice(0, 5000))}</g:structured_description>` : tag('description', text.slice(0, 5000)),
    tag('link', `${SITE}/products/${p.slug}${v.label ? `?variant=${v.id}` : ''}`),
    tag('image_link', images[0]),
    ...images.slice(1, 11).map((i) => tag('additional_image_link', i)),
    tag('condition', 'new'),
    tag('availability', isBuyable(v) ? 'in_stock' : 'out_of_stock'),
    tag('price', `${v.priceRaw} ${v.currency}`),
    v.label ? tag('item_group_id', `${prefix}${p.id}`) : '',
    ...Object.entries(v.options).map(([k, x]) => (known[k.toLowerCase()] ? tag(known[k.toLowerCase()], x) : '')),
    tag('product_type', p.categories[0]?.name ?? p.product_type),
    tag('brand', brand),
    tag('gtin', v.gtin),
    // Only when the owner has confirmed that no brand, GTIN or MPN exists for these products.
    !brand && !v.gtin && store.products.ownerConfirmedNoIdentifiers ? tag('identifier_exists', 'no') : '',
  ].join('')}</item>`;
}

export const GET: APIRoute = async () => {
  try {
    const items: string[] = [];
    for (let page = 1, pages = 1; page <= pages; page++) {
      const list = await listProducts({ page, perPage: 100 });
      pages = list.pages;
      const details = await getVariations(list.items.filter((p) => p.variations.length).map((p) => p.id));
      for (const p of list.items) {
        if (needsWooPage(p)) continue;
        for (const v of toVariants(p, details)) items.push(item(p, v));
      }
    }
    return new Response(
      `<?xml version="1.0" encoding="UTF-8"?>\n<rss xmlns:g="http://base.google.com/ns/1.0" version="2.0"><channel><title>${esc(store.name)}</title><link>${esc(SITE)}</link><description>${esc(store.description ?? store.name)}</description>\n${items.filter(Boolean).join('\n')}\n</channel></rss>`,
      { headers: { 'content-type': 'application/xml; charset=utf-8', 'cache-control': 'public, max-age=0, s-maxage=300, stale-while-revalidate=600' } });
  } catch (e) {
    if (!(e instanceof UpstreamError)) throw e;
    // A 503 makes Google keep the last good feed. An empty 200 would remove every product.
    return new Response('Store temporarily unavailable', { status: 503, headers: { 'retry-after': '300', 'cache-control': 'no-store' } });
  }
};

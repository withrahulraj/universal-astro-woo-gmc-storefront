// Reads a public Shopify store and returns it in the same shape as WooCommerce, so pages do not care which one is behind them.
import { WOO, fixOf, showPhoto, store } from './store';
import { UpstreamError } from './errors';
import gtins from '../data/gtins.json';
import type { ListOptions, WooCategory, WooImage, WooProduct } from './woocommerce';

interface FeedVariant { id: number; title: string; option1: string | null; option2: string | null; option3: string | null; sku: string | null; available: boolean; price: string | number; compare_at_price: string | number | null; featured_image?: { src: string } | null }
interface FeedProduct { id: number; title: string; handle: string; body_html?: string; description?: string; vendor: string; product_type?: string; type?: string; tags: string[] | string; variants: FeedVariant[]; images: ({ src: string; alt?: string | null } | string)[]; options: { name: string; values: string[] }[] }

async function get<T>(path: string): Promise<T | null> {
  let res: Response;
  try {
    res = await fetch(`${WOO}${path}`, { headers: { accept: 'application/json' }, signal: AbortSignal.timeout(12000), cf: { cacheTtlByStatus: { '200-299': 60, '400-599': 0 }, cacheEverything: true } } as RequestInit);
  } catch (e) {
    throw new UpstreamError(`Shopify unreachable: ${path} (${(e as Error).message})`);
  }
  if (res.status === 404) return null;
  if (!res.ok) throw new UpstreamError(`Shopify answered ${res.status}: ${path}`);
  try { return (await res.json()) as T; } catch { throw new UpstreamError(`Shopify did not return JSON: ${path}`); }
}

const image = (raw: { src: string; alt?: string | null } | string, i: number): WooImage => {
  const src = (typeof raw === 'string' ? raw : raw.src).replace(/^\/\//, 'https://');
  // Shopify's image server resizes on request, so phones never download the full photo.
  const at = (w: number) => { const u = new URL(src); u.searchParams.set('width', String(w)); return u.href; };
  const resizable = /cdn\.shopify\.com|\/cdn\/shop\//.test(src);
  return { id: i, src: resizable ? at(1500) : src, thumbnail: resizable ? at(300) : src, srcset: resizable ? [300, 500, 800, 1100, 1500].map((w) => `${at(w)} ${w}w`).join(', ') : '', sizes: '', name: '', alt: (typeof raw === 'string' ? '' : raw.alt) ?? '' };
};
// products.json gives "19.99", product.js gives 1999.
const cents = (v: string | number | null) => (v === null ? 0 : typeof v === 'number' ? v : Math.round(Number(v) * 100));
const prices = (v: FeedVariant) => {
  const now = cents(v.price), was = cents(v.compare_at_price);
  return { price: String(now), regular_price: String(was > now ? was : now), sale_price: String(now), currency_code: store.shipping.currency, currency_minor_unit: 2 };
};
const base = (p: FeedProduct) => ({
  name: p.title, slug: p.handle, permalink: `${WOO}/products/${p.handle}`, short_description: '', description: fixOf(p.handle)?.description ?? p.body_html ?? p.description ?? '',
  average_rating: '0', review_count: 0, is_purchasable: true, categories: [], product_type: p.product_type || p.type || '',
  brands: store.products.vendorIsBrand && p.vendor ? [{ name: p.vendor }] : [],
});
const isSimple = (p: FeedProduct) => p.variants.length === 1 && p.variants[0].title === 'Default Title';
const gtin = (id: number) => (gtins as Record<string, string>)[id] ?? '';

function toProduct(p: FeedProduct): WooProduct {
  const images = p.images.map(image).filter(showPhoto), lead = p.variants.find((v) => v.available) ?? p.variants[0];
  const common = { ...base(p), images, prices: prices(lead), on_sale: cents(lead.compare_at_price) > cents(lead.price), is_in_stock: p.variants.some((v) => v.available), attributes: [], variations: [], parent: 0 };
  if (isSimple(p)) return { ...common, id: lead.id, type: 'simple', sku: lead.sku ?? '', global_unique_id: gtin(lead.id) };
  const all = p.variants.map((v) => cents(v.price));
  return {
    ...common, id: p.id, type: 'variable', sku: '',
    prices: { ...common.prices, price_range: { min_amount: String(Math.min(...all)), max_amount: String(Math.max(...all)) } } as WooProduct['prices'],
    attributes: p.options.map((o, i) => ({ id: i, name: o.name, taxonomy: null, has_variations: true, terms: o.values.map((x, k) => ({ id: k, name: x, slug: x })) })),
    variations: p.variants.map((v) => ({ id: v.id, attributes: p.options.map((o, i) => ({ name: o.name, value: [v.option1, v.option2, v.option3][i] })) })),
  };
}
const toVariations = (p: FeedProduct): WooProduct[] => isSimple(p) ? [] : p.variants.map((v) => ({
  ...base(p), id: v.id, parent: p.id, type: 'variation', sku: v.sku ?? '', global_unique_id: gtin(v.id), prices: prices(v), on_sale: cents(v.compare_at_price) > cents(v.price),
  images: v.featured_image ? [image(v.featured_image, 0)].filter(showPhoto) : [], attributes: [], variations: [], is_in_stock: v.available,
}));

let memo: { at: number; items: Promise<FeedProduct[]> } | null = null;
/** The whole catalog, for search, price sorting, the cart and the feed. Kept for a minute. */
const catalog = () => {
  if (memo && Date.now() - memo.at < 60_000) return memo.items;
  const items = (async () => {
    const out: FeedProduct[] = [];
    for (let page = 1; page <= 40; page++) {
      const part = (await get<{ products: FeedProduct[] }>(`/products.json?limit=250&page=${page}`))?.products ?? [];
      out.push(...part);
      if (part.length < 250) break;
    }
    return out;
  })();
  memo = { at: Date.now(), items };
  items.catch(() => { memo = null; });
  return items;
};

export async function listProducts(o: ListOptions) {
  const per = o.perPage ?? 24, page = o.page ?? 1;
  let list: FeedProduct[];
  if (o.category) {
    list = [];
    for (let n = 1; n <= 40; n++) {
      const part = (await get<{ products: FeedProduct[] }>(`/collections/${encodeURIComponent(o.category)}/products.json?limit=250&page=${n}`))?.products ?? [];
      list.push(...part);
      if (part.length < 250) break;
    }
  } else list = await catalog();
  if (o.search) {
    const words = o.search.toLowerCase().split(/\s+/).filter(Boolean);
    list = list.filter((p) => { const t = [p.title, p.product_type, p.vendor, ...[p.tags].flat()].join(' ').toLowerCase(); return words.every((w) => t.includes(w)); });
  }
  if (o.min || o.max || o.inStock) list = list.filter((p) => p.variants.some((v) => (!o.min || cents(v.price) >= o.min * 100) && (!o.max || cents(v.price) <= o.max * 100) && (!o.inStock || v.available)));
  if (o.sort === 'price-low' || o.sort === 'price-high') {
    const low = (p: FeedProduct) => Math.min(...p.variants.map((v) => cents(v.price)));
    list = [...list].sort((a, b) => (o.sort === 'price-low' ? 1 : -1) * (low(a) - low(b)));
  }
  return { items: list.slice((page - 1) * per, page * per).map(toProduct), pages: Math.ceil(list.length / per), total: list.length };
}
export async function getCategories(): Promise<WooCategory[]> {
  const r = await get<{ collections: { id: number; title: string; handle: string; description: string | null; products_count: number; image: { src: string } | null }[] }>('/collections.json?limit=250');
  return (r?.collections ?? []).filter((c) => c.products_count > 0 && !['all', 'frontpage'].includes(c.handle))
    .map((c) => ({ id: c.id, name: c.title, slug: c.handle, description: c.description ?? '', count: c.products_count, image: c.image ? image(c.image, 0) : null }));
}
export async function getProductBySlug(slug: string) {
  const p = await get<FeedProduct>(`/products/${encodeURIComponent(slug)}.js`);
  return p?.variants?.length ? { product: toProduct(p), variations: toVariations(p) } : null;
}
export async function getRelated(id: number) {
  const r = await get<{ products: FeedProduct[] }>(`/recommendations/products.json?product_id=${id}&limit=4`).catch(() => null);
  return (r?.products ?? []).map(toProduct);
}
export const getVariations = async (parents: number[]) => (await catalog()).filter((p) => parents.includes(p.id)).flatMap(toVariations);
export async function getByIds(ids: number[]) {
  const want = new Set(ids);
  return (await catalog()).flatMap((p) => [toProduct(p), ...toVariations(p)]).filter((p) => want.has(p.id));
}

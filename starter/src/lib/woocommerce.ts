import { SHOPIFY, SITE, WOO, fixOf, showPhoto, store } from './store';
import { UpstreamError } from './errors';
import * as shopify from './shopify';
export { UpstreamError };

const API = `${WOO}/wp-json/wc/store/v1`;

export interface WooPrice {
  price: string; regular_price: string; sale_price: string;
  currency_code: string; currency_minor_unit: number;
}
export interface WooImage { id: number; src: string; thumbnail: string; srcset: string; sizes: string; name: string; alt: string }
export interface WooAttribute { id: number; name: string; taxonomy: string | null; has_variations: boolean; terms: { id: number; name: string; slug: string }[] }
export interface WooVariationRef { id: number; attributes: { name: string; value: string | null }[] }
export interface WooProduct {
  id: number; name: string; slug: string; type: string; parent: number; permalink: string; sku: string;
  global_unique_id?: string; short_description: string; description: string; on_sale: boolean;
  prices: WooPrice; average_rating: string; review_count: number; images: WooImage[]; product_type?: string;
  categories: { id: number; name: string; slug: string }[]; brands?: { name: string }[];
  attributes: WooAttribute[]; variations: WooVariationRef[];
  is_purchasable: boolean; is_in_stock: boolean; is_password_protected?: boolean;
}
export interface WooCategory { id: number; name: string; slug: string; description: string; count: number; image: WooImage | null }


const entities: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', hellip: '…', ndash: '–', mdash: '—', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', times: '×', deg: '°', reg: '®', trade: '™', copy: '©' };
export const decode = (s: string) =>
  s.replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (m, e: string) =>
    e[0] === '#' ? String.fromCodePoint(e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : +e.slice(1)) : (entities[e] ?? m));
export const plain = (html: string) =>
  decode(html.replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
/** Merchant HTML without scripts, embeds, inline handlers or theme styling. */
export const safeHtml = (html: string) =>
  html.replace(/<(script|style|iframe|object|form)[\s\S]*?<\/\1>/gi, '').replace(/<(script|iframe|object|embed|form|input|button|link|meta)\b[^>]*>/gi, '')
    .replace(/\s(on\w+|style|class|id)\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '').replace(/(href|src)\s*=\s*(["']?)\s*javascript:[^"'\s>]*\2/gi, '')
    .replace(/<(\/?)h1\b/gi, '<$1h2')
    .replace(/href=(["'])(https?:\/\/[^/"']+)\/product(-category)?\/([^"']*?)\/?\1/gi, (m, q, origin, cat, rest) =>
      origin === SITE || origin === WOO ? `href=${q}/${cat ? 'collections' : 'products'}/${cat ? rest.split('/').pop() : rest}${q}` : m)
    .replace(/href=(["'])(https?:\/\/[^/"']+)(\/(?:products|collections)\/[^"']*)\1/gi, (m, q, origin, path) => (origin === SITE || origin === WOO ? `href=${q}${path}${q}` : m));

async function api<T>(path: string): Promise<{ data: T; pages: number; total: number } | null> {
  let res: Response;
  try {
    // `cf` caches the upstream answer at Cloudflare's edge; other runtimes ignore it.
    res = await fetch(`${API}${path}`, {
      headers: { accept: 'application/json' }, signal: AbortSignal.timeout(12000),
      cf: { cacheTtlByStatus: { '200-299': 60, '400-599': 0 }, cacheEverything: true },
    } as RequestInit);
  } catch (e) {
    throw new UpstreamError(`WooCommerce unreachable: ${path} (${(e as Error).message})`);
  }
  if (res.status === 404) return null;
  if (!res.ok) throw new UpstreamError(`WooCommerce answered ${res.status}: ${path}`);
  try {
    return { data: (await res.json()) as T, pages: Number(res.headers.get('x-wp-totalpages') ?? 1), total: Number(res.headers.get('x-wp-total') ?? 0) };
  } catch {
    throw new UpstreamError(`WooCommerce did not return JSON: ${path}`);
  }
}

const clean = (p: WooProduct): WooProduct => ({
  ...p, name: decode(p.name), description: fixOf(p.slug)?.description ?? p.description,
  categories: (p.categories ?? []).map((c) => ({ ...c, name: decode(c.name) })),
  images: (p.images ?? []).filter(showPhoto).map((i, n) => ({ ...i, alt: fixOf(p.slug)?.alt?.[n] || i.alt })), variations: p.variations ?? [], attributes: p.attributes ?? [],
});

export interface ListOptions { page?: number; perPage?: number; category?: string; search?: string; sort?: string; ids?: number[]; min?: number | null; max?: number | null; inStock?: boolean }
let unit: number | null = null;
/** Decimals the store uses for its prices. The price filter is sent in the smallest unit. */
const minorUnit = async () => (unit ??= (await api<WooProduct[]>('/products?per_page=1'))?.data[0]?.prices.currency_minor_unit ?? 2);
const sorts: Record<string, string> = {
  newest: 'orderby=date&order=desc', 'price-low': 'orderby=price&order=asc', 'price-high': 'orderby=price&order=desc', popular: 'orderby=popularity&order=desc',
};
export async function listProducts(o: ListOptions = {}): Promise<{ items: WooProduct[]; pages: number; total: number }> {
  if (SHOPIFY) return shopify.listProducts(o);
  const q = new URLSearchParams({ per_page: String(o.perPage ?? 24), page: String(o.page ?? 1) });
  if (o.category) q.set('category', o.category);
  if (o.search) q.set('search', o.search);
  if (o.ids) q.set('include', o.ids.join(','));
  if (o.min || o.max) { const f = 10 ** (await minorUnit()); if (o.min) q.set('min_price', String(Math.round(o.min * f))); if (o.max) q.set('max_price', String(Math.round(o.max * f))); }
  if (o.inStock) q.set('stock_status[]', 'instock');
  const r = await api<WooProduct[]>(`/products?${q}${o.sort && sorts[o.sort] ? `&${sorts[o.sort]}` : ''}`);
  return { items: (r?.data ?? []).filter((p) => !p.is_password_protected).map(clean), pages: r?.pages ?? 0, total: r?.total ?? 0 };
}
export async function getCategories(): Promise<WooCategory[]> {
  if (SHOPIFY) return shopify.getCategories();
  const r = await api<WooCategory[]>('/products/categories?per_page=100');
  return (r?.data ?? []).filter((c) => c.count > 0 && c.slug !== 'uncategorized').map((c) => ({ ...c, name: decode(c.name) }));
}
export async function getProductBySlug(slug: string): Promise<WooProduct | null> {
  if (SHOPIFY) return (await shopify.getProductBySlug(slug))?.product ?? null;
  const r = await api<WooProduct[]>(`/products?slug=${encodeURIComponent(slug)}`);
  const p = r?.data.find((x) => x.slug === slug && !x.is_password_protected);
  return p ? clean(p) : null;
}
/** Everything a product page shows. */
export async function getProductPage(slug: string) {
  if (SHOPIFY) {
    const r = await shopify.getProductBySlug(slug);
    return r && { product: r.product, details: r.variations, reviews: [] as WooReview[], related: await shopify.getRelated(r.variations[0]?.parent ?? r.product.id) };
  }
  const product = await getProductBySlug(slug);
  if (!product) return null;
  const cat = product.categories[0]?.slug;
  const [details, near, reviews] = await Promise.all([
    product.variations.length ? getVariations([product.id]) : [],
    cat ? listProducts({ category: cat, perPage: 5 }) : null,
    product.review_count > 0 ? getReviews({ product: product.id, limit: 9 }) : [],
  ]);
  return { product, details, reviews, related: (near?.items ?? []).filter((r) => r.id !== product.id).slice(0, 4) };
}
export async function getVariations(parents: number[]): Promise<WooProduct[]> {
  if (!parents.length) return [];
  if (SHOPIFY) return shopify.getVariations(parents);
  const out: WooProduct[] = [];
  for (let page = 1, pages = 1; page <= pages; page++) {
    const r = await api<WooProduct[]>(`/products?type=variation&parent=${parents.join(',')}&per_page=100&page=${page}`);
    pages = r?.pages ?? 1;
    out.push(...(r?.data ?? []));
  }
  return out.map(clean);
}
export async function getByIds(ids: number[]): Promise<WooProduct[]> {
  if (!ids.length) return [];
  if (SHOPIFY) return shopify.getByIds(ids);
  const list = ids.join(',');
  const [a, b] = await Promise.all([
    api<WooProduct[]>(`/products?include=${list}&per_page=100`),
    api<WooProduct[]>(`/products?type=variation&include=${list}&per_page=100`),
  ]);
  return [...new Map([...(a?.data ?? []), ...(b?.data ?? [])].map((p) => [p.id, clean(p)])).values()];
}

export interface WooReview { id: number; date_created: string; product_id: number; product_name: string; product_permalink: string; reviewer: string; review: string; rating: number; verified: boolean; slug: string | null }
/** Real reviews left in WooCommerce. Shopify has no public review list, so it returns none. Never fill this with written examples. */
export async function getReviews(o: { product?: number; limit?: number } = {}): Promise<WooReview[]> {
  if (SHOPIFY) return [];
  const r = await api<Omit<WooReview, 'slug'>[]>(`/products/reviews?per_page=${o.limit ?? 6}&orderby=date&order=desc${o.product ? `&product_id=${o.product}` : ''}`).catch(() => null);
  return (r?.data ?? []).filter((x) => plain(x.review)).map((x) => ({ ...x, slug: x.product_permalink?.match(/\/product\/([^/]+)/)?.[1] ?? null }));
}

export const amount = (minor: string, unit = 2) => (Number(minor) / 10 ** unit).toFixed(unit);
export const display = (minor: string, p: WooPrice) =>
  new Intl.NumberFormat(store.locale, { style: 'currency', currency: p.currency_code }).format(Number(minor) / 10 ** p.currency_minor_unit);

export interface Variant {
  id: number; label: string; options: Record<string, string>; price: string; regular: string | null;
  priceRaw: string; currency: string; inStock: boolean; image: string | null; sku: string; gtin: string;
}
/** One entry per buyable option. A simple product gives one variant with no options. */
export function toVariants(p: WooProduct, details: WooProduct[]): Variant[] {
  const row = (d: WooProduct, options: Record<string, string>): Variant => ({
    id: d.id, options, label: p.variations.length > 1 ? Object.values(options).join(' / ') : '',
    price: display(d.prices.price, d.prices),
    regular: d.on_sale && d.prices.regular_price !== d.prices.price ? display(d.prices.regular_price, d.prices) : null,
    priceRaw: amount(d.prices.price, d.prices.currency_minor_unit), currency: d.prices.currency_code,
    inStock: d.is_in_stock && d.is_purchasable, image: d.images[0]?.src ?? p.images[0]?.src ?? null,
    sku: d.sku || p.sku, gtin: d.global_unique_id ?? '',
  });
  if (!p.variations.length) return [row(p, {})];
  const byId = new Map(details.map((d) => [d.id, d]));
  return p.variations.flatMap((ref) => {
    const d = byId.get(ref.id);
    if (!d) return [];
    const options = Object.fromEntries(ref.attributes.map((a) => {
      const term = p.attributes.find((x) => x.name === a.name)?.terms.find((t) => t.slug === a.value || t.name === a.value);
      return [a.name, decode(term?.name ?? a.value ?? '')];
    }));
    return [row(d, options)];
  });
}
/** "Any colour" variations have no fixed value, so only WooCommerce's own page can sell them. */
export const needsWooPage = (p: WooProduct) =>
  p.variations.some((v) => v.attributes.some((a) => !a.value)) || !['simple', 'variable', 'variation'].includes(p.type ?? 'simple');
export const isBuyable = (v: Variant) => v.inStock && Number(v.priceRaw) > 0;

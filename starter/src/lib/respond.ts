import { UpstreamError } from './woocommerce';
/** Runs a page's data loading. If WooCommerce is down, sets 503 so Google retries instead of dropping the page. */
export async function load<T>(response: { status?: number; headers: Headers }, fn: () => Promise<T>): Promise<T | null> {
  try {
    const data = await fn();
    response.headers.set('Cache-Control', 'public, max-age=0, s-maxage=60, stale-while-revalidate=300');
    return data;
  } catch (e) {
    if (!(e instanceof UpstreamError)) throw e;
    console.error(e.message);
    response.status = 503;
    response.headers.set('Retry-After', '120');
    response.headers.set('Cache-Control', 'no-store');
    return null;
  }
}
export const pageNumber = (url: URL) => Math.max(1, Math.floor(Number(url.searchParams.get('page')) || 1));

const price = (v: string | null) => { const n = Number(v); return v && Number.isFinite(n) && n > 0 && n < 1e7 ? n : null; };
/** Sorting and filters from the address of a product list. */
export const listFilters = (url: URL) => ({ min: price(url.searchParams.get('min')), max: price(url.searchParams.get('max')), inStock: url.searchParams.get('stock') === '1' });

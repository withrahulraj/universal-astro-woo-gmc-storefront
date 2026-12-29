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

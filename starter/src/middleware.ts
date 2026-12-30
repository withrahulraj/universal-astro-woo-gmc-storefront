import { defineMiddleware } from 'astro:middleware';
import { ONE_DOMAIN, WOO, store } from './lib/store';

// One domain for both: this site shows the store, WordPress behind it keeps the checkout, the account and its files.
// WooCommerce also talks to "/?wc-ajax=..." on the home address. If the storefront answers there, the checkout loads forever.
const paths = /^\/(wp-(json|content|includes|admin|login\.php|cron\.php|signup\.php|comments-post\.php|activate\.php)|checkout|checkout-link|my-account|wc-api|wc-auth)(\/|$)/;
const params = ['wc-ajax', 'wc-api', 'add-to-cart', 'download_file', 'rest_route', 'preview', 'preview_id', 'customize_changeset_uuid', 'elementor-preview', 'uxb_iframe', 'pay_for_order', 'cancel_order', 'order_again'];
export const forWordPress = (u: URL) => paths.test(u.pathname) || params.some((p) => u.searchParams.has(p));

// A locked store is ready on its real domain but not published. WordPress admin and payment confirmations keep working.
const staff = (u: URL) => /^\/(wp-(admin|content|includes|login\.php|cron\.php)|wc-api|wc-auth)(\/|$)/.test(u.pathname) || (u.pathname.startsWith('/wp-json/') && !u.pathname.startsWith('/wp-json/wc/store')) || u.searchParams.has('wc-api');
const sha = async (t: string) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].map((b) => b.toString(16).padStart(2, '0')).join('');
const soon = '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="robots" content="noindex"><title>Opening soon</title><body style="margin:0;min-height:100vh;display:grid;place-items:center;font:18px/1.5 system-ui;text-align:center"><main><h1 style="font-size:2rem;margin:0 0 .5rem">Opening soon</h1><p style="margin:0">This store is not open yet.</p></main></body></html>';
async function closed(request: Request, url: URL): Promise<Response | null> {
  if (!store.locked || (ONE_DOMAIN && staff(url))) return null;
  const link = url.searchParams.get('preview-key');
  const key = link ?? request.headers.get('x-store-preview') ?? request.headers.get('cookie')?.match(/(?:^|;\s*)store_preview=([\w-]+)/)?.[1];
  if (key && (await sha(key)) === store.locked) {
    if (!link) return null;
    const to = new URL(url); to.searchParams.delete('preview-key');
    return new Response(null, { status: 302, headers: { location: to.pathname + to.search, 'cache-control': 'no-store', 'referrer-policy': 'no-referrer', 'set-cookie': `store_preview=${key}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=2592000` } });
  }
  return new Response(soon, { status: 503, headers: { 'content-type': 'text/html; charset=utf-8', 'retry-after': '86400', 'cache-control': 'no-store', 'x-robots-tag': 'noindex' } });
}

export const onRequest = defineMiddleware(async ({ request, url }, next) => {
  const shut = await closed(request, url);
  if (shut) return shut;
  if (!ONE_DOMAIN || !forWordPress(url)) return next();
  try {
    // On a Cloudflare route, a request to the store's own address goes on to the server behind it.
    const answer = await fetch(new Request(new URL(url.pathname + url.search, WOO), request), { redirect: 'manual' });
    return new Response(answer.body, answer);
  } catch {
    return new Response('The checkout cannot be reached right now. Please try again in a minute.', { status: 503, headers: { 'retry-after': '60', 'cache-control': 'no-store' } });
  }
});

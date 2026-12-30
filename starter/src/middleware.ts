import { defineMiddleware } from 'astro:middleware';
import { ONE_DOMAIN, WOO } from './lib/store';

// One domain for both: this site shows the store, WordPress behind it keeps the checkout, the account and its files.
// WooCommerce also talks to "/?wc-ajax=..." on the home address. If the storefront answers there, the checkout loads forever.
const paths = /^\/(wp-(json|content|includes|admin|login\.php|cron\.php|signup\.php|comments-post\.php|activate\.php)|checkout|checkout-link|my-account|wc-api|wc-auth)(\/|$)/;
const params = ['wc-ajax', 'wc-api', 'add-to-cart', 'download_file', 'rest_route', 'preview', 'preview_id', 'customize_changeset_uuid', 'elementor-preview', 'uxb_iframe', 'pay_for_order', 'cancel_order', 'order_again'];
export const forWordPress = (u: URL) => paths.test(u.pathname) || params.some((p) => u.searchParams.has(p));

export const onRequest = defineMiddleware(async ({ request, url }, next) => {
  if (!ONE_DOMAIN || !forWordPress(url)) return next();
  try {
    // On a Cloudflare route, a request to the store's own address goes on to the server behind it.
    const answer = await fetch(new Request(new URL(url.pathname + url.search, WOO), request), { redirect: 'manual' });
    return new Response(answer.body, answer);
  } catch {
    return new Response('The checkout cannot be reached right now. Please try again in a minute.', { status: 503, headers: { 'retry-after': '60', 'cache-control': 'no-store' } });
  }
});

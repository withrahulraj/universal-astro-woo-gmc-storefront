import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';
import tailwindcss from '@tailwindcss/vite';
import store from './store.config.json' with { type: 'json' };

export default defineConfig({
  site: store.siteUrl,
  output: 'server',
  adapter: cloudflare({ imageService: 'passthrough' }),
  session: false,
  // With one domain, payment services post their confirmations through this site to WordPress, which checks them itself.
  security: { checkOrigin: store.siteUrl.replace('://www.', '://') !== store.wooUrl.replace('://www.', '://') },
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' }, // the next page starts loading when a link is pointed at
  trailingSlash: 'ignore',
  // Usual WooCommerce and Shopify addresses that customers and Google may still have.
  redirects: Object.fromEntries(Object.entries({
    '/about': ['/about-us', '/pages/about', '/pages/about-us'],
    '/contact': ['/contact-us', '/pages/contact', '/pages/contact-us'],
    '/track': ['/track-your-order', '/track-order', '/order-tracking', '/pages/track-order', '/pages/track-your-order', '/apps/track123'],
    '/faq': ['/faqs', '/pages/faq', '/pages/faqs'],
    '/policies/payment': ['/billing-payment', '/payment-policy', '/pages/payment-policy'],
    '/shop': ['/collections', '/collections/all', '/products'],
    '/policies/shipping': ['/shipping-policy', '/policies/shipping-policy', '/pages/shipping-policy'],
    '/policies/returns': ['/refund_returns', '/refund-policy', '/return-policy', '/refund-return-policy', '/policies/refund-policy', '/pages/refund-policy'],
    '/policies/privacy': ['/privacy-policy', '/policies/privacy-policy'],
    '/policies/terms': ['/terms-conditions', '/terms-and-conditions', '/terms-of-service', '/policies/terms-of-service'],
  }).flatMap(([to, from]) => from.map((x) => [x, to]))),
  vite: { plugins: [tailwindcss()] },
});

import type { APIRoute } from 'astro';
import { SITE, store, policies } from '../lib/store';
import { getCategories, listProducts, UpstreamError } from '../lib/woocommerce';
export const GET: APIRoute = async () => {
  try {
    const paths = ['/', '/shop', '/about', '/contact', '/track', '/faq', ...(store.copy.sizeCharts.length ? ['/size-guide'] : []), ...(store.copy.guides.length ? ['/guides', ...store.copy.guides.map((g) => `/guides/${g.slug}`)] : []), ...Object.keys(policies).map((p) => `/policies/${p}`), ...(await getCategories()).map((c) => `/collections/${c.slug}`)];
    for (let page = 1, pages = 1; page <= pages; page++) {
      const r = await listProducts({ page, perPage: 100 });
      pages = r.pages;
      paths.push(...r.items.map((p) => `/products/${p.slug}`));
    }
    return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${paths.map((p) => `<url><loc>${encodeURI(SITE + p)}</loc></url>`).join('')}</urlset>`, { headers: { 'content-type': 'application/xml; charset=utf-8' } });
  } catch (e) {
    if (!(e instanceof UpstreamError)) throw e;
    return new Response('Temporarily unavailable', { status: 503, headers: { 'retry-after': '300' } });
  }
};

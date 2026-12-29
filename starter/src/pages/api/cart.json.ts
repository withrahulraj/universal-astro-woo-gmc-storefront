import type { APIRoute } from 'astro';
import { decode, getByIds, toVariants, UpstreamError, type WooProduct } from '../../lib/woocommerce';

export const GET: APIRoute = async ({ url }) => {
  const ids = [...new Set((url.searchParams.get('ids') ?? '').split(',').map(Number).filter((n) => Number.isInteger(n) && n > 0))].slice(0, 50);
  const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
  try {
    const found = await getByIds(ids);
    const parents = new Map((await getByIds([...new Set(found.map((p) => p.parent).filter(Boolean))])).map((p) => [p.id, p]));
    return json(found.map((p: WooProduct) => {
      const parent = parents.get(p.parent);
      const v = parent ? toVariants(parent, [p])[0] : toVariants(p, [])[0];
      const base = parent ?? p;
      return v && {
        id: p.id, name: decode(base.name), label: v.label, price: v.price, unit: Number(v.priceRaw), currency: v.currency,
        inStock: v.inStock, image: v.image, href: `/products/${base.slug}${v.label ? `?variant=${p.id}` : ''}`,
      };
    }).filter(Boolean));
  } catch (e) {
    if (e instanceof UpstreamError) return json({ error: 'unavailable' }, 503);
    throw e;
  }
};

// Shopify only: "Buy now" posts here and is sent to Shopify's checkout for that variant. Works without JavaScript.
import type { APIRoute } from 'astro';
import { SHOPIFY, WOO } from '../lib/store';
export const GET: APIRoute = ({ url, redirect }) => {
  const id = url.searchParams.get('add-to-cart') ?? '', qty = Math.min(99, Math.max(1, Math.floor(Number(url.searchParams.get('quantity'))) || 1));
  return SHOPIFY && /^\d+$/.test(id) ? redirect(`${WOO}/cart/${id}:${qty}`, 302) : redirect('/shop', 302);
};

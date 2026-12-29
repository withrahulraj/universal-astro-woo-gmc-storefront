// Old WooCommerce product addresses keep working.
import type { APIRoute } from 'astro';
export const GET: APIRoute = ({ params, url, redirect }) => redirect(`/products/${params.slug}${url.search}`, 301);

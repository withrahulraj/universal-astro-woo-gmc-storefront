// Old WooCommerce category addresses (also nested ones) keep working.
import type { APIRoute } from 'astro';
export const GET: APIRoute = ({ params, redirect }) => redirect(`/collections/${params.slug?.split('/').filter(Boolean).pop() ?? ''}`, 301);

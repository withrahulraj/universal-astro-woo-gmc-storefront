import type { APIRoute } from 'astro';
import { SITE } from '../lib/store';
export const GET: APIRoute = () => new Response(`User-agent: *\nDisallow: /api/\n\nSitemap: ${SITE}/sitemap.xml\n`, { headers: { 'content-type': 'text/plain' } });

import type { APIRoute } from 'astro';
import { carriers } from '../../lib/carriers';
import { store } from '../../lib/store';
export const GET: APIRoute = ({ url, redirect }) => {
  const number = (url.searchParams.get('number') ?? '').replace(/[\s-]/g, ''), key = url.searchParams.get('carrier') ?? '';
  const ok = /^[A-Za-z0-9]{6,40}$/.test(number) && store.tracking.carriers.includes(key) && Object.hasOwn(carriers, key);
  return redirect(ok ? carriers[key].url(number) : '/track?missing=1', 302);
};

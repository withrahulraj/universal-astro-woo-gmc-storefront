import { safeHtml, plain } from './woocommerce';
import { fresh, wordCount, type Known } from './fresh.mjs';

export interface Part { title: string; html: string }
const GUIDE = /size guide|size chart|sizing|how to measure/i;
/** Takes out a table of contents (its heading and the list that repeats the headings below) and wrappers without a purpose. A product page needs no index. */
export function tidy(raw: string) {
  const key = (t: string) => plain(t).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  let html = raw.replace(/<(h[1-6]|p|div|summary)\b[^>]*>(?:\s|<(?:strong|b|span|em)\b[^>]*>)*(?:table of contents|contents|on this page):?(?:\s|<\/(?:strong|b|span|em)>)*<\/\1>/gi, '');
  const heads = [...html.matchAll(/<h[1-6][^>]*>([\s\S]*?)<\/h[1-6]>/gi)].map((m) => key(m[1]));
  for (let i = 0; i < 2; i++) html = html.replace(/<(ul|ol)\b[^>]*>((?:(?!<(?:ul|ol)\b)[\s\S])*?)<\/\1>/gi, (all, _tag, body: string) => {
    const li = [...body.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/gi)].map((m) => m[1]);
    const links = li.filter((x) => /^\s*<a\b[^>]*href="[^"]*#[^"]*"[^>]*>[\s\S]*<\/a>\s*$/i.test(x)).length, hits = li.filter((x) => key(x) && heads.some((h) => ` ${h} `.includes(` ${key(x)} `))).length;
    return li.length >= 3 && (links === li.length || (li.length >= 4 && hits >= li.length * 0.6)) ? '' : all;
  });
  return /<div[^>]*class="[^"]*\b(?:row|col|columns|elementor|wp-block-columns)/i.test(html) ? html : html.replace(/<\/?(?:div|section|article|nav)\b[^>]*>/gi, '');
}
/** Splits a product description by its headings: the hook next to the price, the lead and highlights as the story, the rest as parts. */
export function toParts(raw: string, short: string, name: string, known: Known = {}) {
  const html = safeHtml(tidy(raw)).trim();
  const same = (a: string, b: string) => plain(a).toLowerCase().replace(/\W+/g, '') === plain(b).toLowerCase().replace(/\W+/g, '');
  let intro = html, high: Part | null = null;
  const parts: Part[] = [];
  const start = html.search(/<h[23]\b/i);
  if (start >= 0 && !/<(div|section|article|figure)\b/i.test(html.slice(0, start))) {
    intro = html.slice(0, start).trim();
    for (const piece of html.slice(start).split(/(?=<h[23]\b)/i)) {
      const m = piece.match(/^<h([23])[^>]*>([\s\S]*?)<\/h\1>([\s\S]*)$/i);
      if (!m) continue;
      const title = plain(m[2]), body = m[3].trim();
      if (!title || (!plain(body) && !/<img/i.test(body))) continue;
      const items = body.match(/<li\b/gi)?.length ?? 0;
      if (!high && !parts.length && /^<ul[^>]*>[\s\S]*<\/ul>$/i.test(body) && items >= 3 && items <= 6) high = { title, html: body };
      else parts.push({ title, html: body });
    }
  }
  let hook = short && !same(short, name) ? safeHtml(short) : '', lead = '';
  const words = plain(intro).split(' ').filter(Boolean).length;
  if (words && words <= 110) {
    const paras = intro.match(/<p\b[^>]*>[\s\S]*?<\/p>/gi) ?? [intro];
    if (!hook) hook = paras.shift() ?? '';
    lead = paras.join('');
    intro = '';
  }
  // Name, choices, shipping and returns stand on the page already. What only repeats them is left out.
  const o = { name, ...known, said: new Set<string>() };
  hook = fresh(hook, o); lead = fresh(lead, o);
  if (!hook && lead) { const all = lead.match(/<(p|ul|ol)\b[\s\S]*?<\/\1>/gi) ?? [lead]; hook = all.shift()!; lead = all.join(''); }
  if (wordCount(lead) < 8) { hook += lead; lead = ''; }
  return { hook, lead, high, parts: intro ? [{ title: 'Product details', html: intro }, ...parts] : parts, guide: parts.find((p) => GUIDE.test(p.title)) ?? null };
}
/** "Wool Scarf – 76 x 27 inches" becomes a name and a quieter second line. */
export function splitName(name: string): [string, string] {
  const m = name.match(/^(.{8,}?)\s+[–—|-]\s+([^–—|]{2,45})$/u);
  return m && /\d|size|pack|set|only/i.test(m[2]) ? [m[1], m[2]] : [name, ''];
}
export const packSize = (name: string) => { const n = Number(name.match(/\b(\d{1,3})[\s-]?pack\b/i)?.[1] ?? 0); return n > 1 ? n : 0; };
/** Name of a photo file without its size, so the same photo has one key everywhere. */
export const photoKey = (src: string) => decodeURIComponent(src.split('?')[0].split('/').pop() ?? '').replace(/-\d+x\d+(?=\.\w+$)/, '').replace(/-scaled(?=\.\w+$)/, '');

// npm run links -- https://store.com [--with "preview_theme_id=123456"]     opens every page a visitor or Google can reach and tries every link on it.
// Finds links that are dead, that take a detour, that go nowhere, and those that somebody typed wrong. It changes nothing.
import './preview-key.mjs';
import { readConfig, saveReport } from './lib.mjs';
const c = readConfig(), base = new URL(process.argv[2] ?? c.siteUrl).origin, LIMIT = Number(process.env.LINK_LIMIT ?? 600);
const skip = /\/(wp-admin|wp-login|wp-json|xmlrpc|cart|checkout|my-account|account|buy|feed)(\/|\.php|$)|add-to-cart|logout/i, files = /\.(jpe?g|png|webp|avif|gif|svg|pdf|css|js|xml|ico|woff2?)$/i;
const pages = new Map(), from = new Map(), outside = new Map(), bad = [], note = [];
const say = (l, m) => { if (!l.includes(m)) l.push(m); }, un = (h) => h.replace(/&amp;|&#038;/g, '&').replace(/&quot;|&#34;/g, '"').trim();
const open = async (u, tries = 2) => { for (let i = 0; i < tries; i++) { try { return await fetch(u, { redirect: 'follow', signal: AbortSignal.timeout(30000), headers: { 'user-agent': 'Mozilla/5.0 (link check)' } }); } catch (e) { if (i === tries - 1) return { status: 0, error: e.message, url: u, text: async () => '' }; } } };
const queue = [{ p: '/', at: 'start' }];
const maps = [`${base}/sitemap.xml`, `${base}/sitemap_index.xml`, `${base}/wp-sitemap.xml`];
for (let i = 0; i < maps.length && i < 40; i++) { const r = await open(maps[i], 1); if (r.status !== 200) continue; for (const [, u] of (await r.text()).matchAll(/<loc>\s*(?:<!\[CDATA\[)?(.*?)(?:\]\]>)?\s*<\/loc>/g)) { const x = new URL(un(u), base); if (/\.xml$/.test(x.pathname)) { if (!maps.includes(base + x.pathname)) maps.push(base + x.pathname); } else queue.push({ p: x.pathname + x.search, at: 'the sitemap' }); } }
const seenIds = new Map(), jumps = [];
async function work() {
  while (queue.length && pages.size < LIMIT) {
    const { p, at } = queue.shift(); if (pages.has(p)) continue; pages.set(p, 0); from.set(p, at);
    const r = await open(base + p); pages.set(p, r.status);
    if (r.status !== 200) { bad.push(`${p} answers ${r.status || r.error}. Linked from ${at}`); continue; }
    const end = new URL(r.url).pathname; if (end.replace(/\/$/, '') !== p.split('?')[0].replace(/\/$/, '')) say(note, `${p} leads to ${end} by a detour. Linked from ${at}. Write the final address`);
    if (!/html/.test(r.headers.get('content-type') ?? '')) continue;
    const html = (await r.text()).replace(/<!--[\s\S]*?-->|<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, '');
    seenIds.set(p, new Set([...html.matchAll(/\s(?:id|name)=["']([^"']+)/g)].map((m) => m[1])));
    for (const [, attrs, inner] of html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)) {
      const h = attrs.match(/href=(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i), raw = h ? un(h[1] ?? h[2] ?? h[3]) : null, name = (inner.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim() || attrs.match(/aria-label=["']([^"']+)/i)?.[1] || inner.match(/alt=["']([^"']+)/i)?.[1] || '').slice(0, 50);
      if (raw === null) continue;
      if (raw === '' || /^javascript:/i.test(raw)) { if (name) say(bad, `${p}: "${name}" is a link without an address`); continue; }
      if (raw === '#') continue; // Often a script's button. verify:live presses them.
      if (/^\\?["“”]|["“”\\]|%22|%5C|\s/i.test(raw)) say(bad, `${p}: the address of "${name}" is broken: ${raw.slice(0, 90)}`);
      if (/^(mailto|tel|sms|whatsapp):/i.test(raw)) { if (/^tel:/i.test(raw) && raw.replace(/\D/g, '').length < 7 || /^mailto:/i.test(raw) && !/@.+\./.test(raw)) say(bad, `${p}: ${raw} cannot be used`); continue; }
      let x; try { x = new URL(raw, base + p); } catch { say(bad, `${p}: "${raw.slice(0, 80)}" is not an address`); continue; }
      if (/\/cdn-cgi\/l\/email-protection/.test(x.pathname)) { say(note, 'email links are hidden by Cloudflare and answer 404 to Google and to visitors without scripts. The owner can switch off "Email Address Obfuscation"'); continue; }
      if (x.origin.replace('://www.', '://') !== base.replace('://www.', '://')) { if (/^https?:/.test(x.protocol)) { if (/(localhost|127\.0\.0\.1|\.test|\.local|example\.com|myshopify\.com|workers\.dev|pages\.dev|staging)/i.test(x.host) && x.host !== new URL(c.wooUrl).host) say(bad, `${p}: "${name}" leads to a test address: ${x.host}`); if (!outside.has(x.href)) outside.set(x.href, p); } continue; }
      if (x.origin !== base) say(note, `${p}: "${name}" uses ${x.host}, the store runs on ${new URL(base).host}`);
      if (x.protocol === 'http:' && base.startsWith('https:')) say(bad, `${p}: "${name}" uses http in place of https`);
      if (x.hash.length > 1 && x.pathname === new URL(base + p).pathname) jumps.push([p, decodeURIComponent(x.hash.slice(1)), name]);
      if (skip.test(x.pathname + x.search) || files.test(x.pathname) || /[?&](orderby|filter|min_price|max_price|variant|attribute|s|q|sort|page|paged|pp_)/i.test(x.search)) continue;
      if (!pages.has(x.pathname + x.search)) queue.push({ p: x.pathname + x.search, at: `${p} ("${name}")` });
    }
  }
}
// The first pages fill the list, so the workers start one after another.
await Promise.all(Array.from({ length: 6 }, async (_, i) => { await new Promise((r) => setTimeout(r, i ? 2500 : 0)); await work(); })); await work();
for (const [p, id, name] of jumps) if (!seenIds.get(p)?.has(id) && !/^(top|respond|comments?|main|content|elementor|menu|search|login)/i.test(id)) say(bad, `${p}: "${name}" jumps to #${id}, which is not on the page`);
const out = [...outside].slice(0, 80);
for (let i = 0; i < out.length; i += 8) await Promise.all(out.slice(i, i + 8).map(async ([u, p]) => { const r = await open(u, 1); if ([404, 410].includes(r.status)) say(bad, `${p}: the outside link ${u.slice(0, 100)} answers ${r.status}`); else if (r.status === 0) say(note, `${p}: ${new URL(u).host} could not be opened from here. Open it yourself`); }));
const lone = await open(`${base}/no-such-page-for-the-link-check`); if (lone.status !== 404) say(bad, `a page that does not exist answers ${lone.status}, must be 404`);
saveReport('links', { base, count: pages.size, errors: bad, notes: note });
bad.forEach((x) => console.log(`ERROR  ${x}`)); note.forEach((x) => console.log(`NOTE   ${x}`));
console.log(`${bad.length ? 'FAILED' : 'PASSED'}: ${pages.size} pages${queue.length ? ` (limit reached, ${queue.length} left: set LINK_LIMIT higher)` : ''}, ${outside.size} outside links. ${bad.length} to fix, ${note.length} notes.`);
process.exit(bad.length ? 1 : 0);

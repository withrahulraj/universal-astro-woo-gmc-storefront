// The format of an information page, checked by machine. The rules are explained in docs/policy-format.md
import { TORN } from './fresh.mjs';
/** html: the text part of the page. Returns what is wrong, in words. */
export function formatProblems(kind, html) {
  const out = [], text = (h) => h.replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&\w+;/g, ' ').replace(/\s+/g, ' ').trim(), count = (re) => (html.match(re) ?? []).length;
  const words = text(html).split(' ').filter(Boolean).length, policy = ['shipping', 'returns', 'payment', 'privacy', 'terms'].includes(kind);
  const heads = count(/<h[23]\b/gi), torn = text(html).match(TORN);
  if (torn) out.push(`a broken sentence: "…${text(html).slice(Math.max(0, torn.index - 25), torn.index + 30)}…". A word was torn out. Find out which one before you repair it`);
  if (kind === 'faq' && count(/<details\b|<h[234]\b|accordion-title|itemprop=["']name/gi) < 4) out.push('the questions are ordinary lines of text. Every question needs a heading, or opens on a tap');
  if (!policy && kind !== 'faq' && words > 140 && heads < (words < 260 && /<(table|dl)\b/i.test(html) ? 1 : 2)) out.push(`${words} words with ${heads} subheadings: a wall of text. Use headings, a table for facts, a list for steps`);
  if (kind === 'about' && !/<(table|dl|ul)\b/i.test(html)) out.push('address, hours, delivery and returns belong in a small table, not in a sentence');
  const holder = text(html).match(/lorem ipsum|\[[^\]]*(?:your|insert|company|store name|address|email|date)[^\]]*\]|\{\{.*?\}\}|suggested text:|xxx+|coming soon|\bTBD\b/i);
  if (holder) out.push(`placeholder text "${holder[0].slice(0, 40)}"`);
  if (policy) {
    if (words < 120) out.push(`only ${words} words`);
    if (count(/<h2\b/gi) < 4) out.push(`${count(/<h2\b/gi)} subheadings, needs one for each question`);
    if (!count(/<(ul|ol|table|dl)\b/gi)) out.push('no list or table');
    if (kind === 'returns' && !/<ol\b/i.test(html) && !/final sale|sales are final/i.test(html)) out.push('the steps of a return are not a numbered list');
    if (kind === 'shipping' && !/<(table|dl)\b/i.test(html)) out.push('delivery times are not in a table');
    if (!/mailto:|tel:|\/contact/i.test(html)) out.push('no way to contact the store');
  }
  for (const m of html.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)) { const n = text(m[1]).split(' ').length; if (n > 75) { out.push(`a paragraph of ${n} words, split it or make it a list: "${text(m[1]).slice(0, 50)}"`); break; } }
  const ids = new Set([...html.matchAll(/\sid=["']([^"']+)/g)].map((m) => m[1]));
  const dead = [...html.matchAll(/href=["']#([^"']+)/g)].map((m) => m[1]).filter((x) => !ids.has(x));
  if (dead.length) out.push(`jump links without a target: #${[...new Set(dead)].slice(0, 3).join(', #')}`);
  if (policy && words > 350 && !/href=["']#/.test(html)) out.push('a long page without jump links at the top');
  if (/<(b|strong)[^>]*>[^<]{4,80}<\/\1>\s*(<br\s*\/?>|<\/p>)/i.test(html) && count(/<h2\b/gi) < 3) out.push('bold text is used as a heading, use a real heading');
  return out;
}

/** Handling and delivery times that a page promises, as "1-2". Two pages with two different times can count as misrepresentation for Google. */
export function timesIn(html) {
  const t = html.replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ').replace(/<\/(?:td|th|tr|li|p|h\d|dd|dt|div|summary)>|<br\s*\/?>/gi, ' | ').replace(/<[^>]+>/g, ' ').replace(/&#8211;|&ndash;|[–—]/g, '-').replace(/&\w+;/g, ' ').replace(/\s+/g, ' ');
  const out = { handling: new Set(), transit: new Set() }, label = (w) => (/^total/i.test(w) ? null : /^(transit|delivery|deliver)/i.test(w) ? 'transit' : 'handling');
  let end = 0;
  for (const m of t.matchAll(/(\d+)\s*(?:-|to)\s*(\d+)(?=\s*(?:business |working )?days|\s*[,;.])/gi)) {
    const after = t.slice(m.index + m[0].length).match(/^\s*(?:business |working )?days?\s*(?:of |to |for )?(handling|processing|prepare|transit)/i)?.[1];
    const before = [...t.slice(Math.max(end, m.index - 60), m.index).split('. ').at(-1).matchAll(/total(?: delivery)?(?: time)?|handling|hand (?:it|them)|processing|prepar\w*|transit|delivery takes|deliver(?:ed|y) (?:in|within|time)/gi)].at(-1)?.[0];
    const k = after ? label(after) : before ? label(before) : null; if (k) out[k].add(`${m[1]}-${m[2]}`);
    end = m.index + m[0].length;
  }
  return { handling: [...out.handling], transit: [...out.transit] };
}

// The format of an information page, checked by machine. The rules are explained in docs/policy-format.md
/** html: the text part of the page. Returns what is wrong, in words. */
export function formatProblems(kind, html) {
  const out = [], text = (h) => h.replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&\w+;/g, ' ').replace(/\s+/g, ' ').trim(), count = (re) => (html.match(re) ?? []).length;
  const words = text(html).split(' ').filter(Boolean).length, policy = ['shipping', 'returns', 'payment', 'privacy', 'terms'].includes(kind);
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

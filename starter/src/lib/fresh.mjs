// Says every thing once. A product page shows the name, the choices and the shipping line anyway: the text beside them must add something.
// Used by the Astro page and by the tests. kit/wordpress/render.php has the same rules in PHP (pp_fresh).
const flat = (h) => String(h ?? '').replace(/<[^>]+>/g, ' ').replace(/&(?:nbsp|#160);/gi, ' ').replace(/&(?:amp|#0?38);/gi, '&').replace(/&(?:#8217|rsquo|#0?39|apos);/gi, '’').replace(/&\w+;|&#\d+;/g, ' ').replace(/\s+/g, ' ').trim();
const small = new Set('a an the and or for from in of on at by to with is are it its this that our your new shop buy online'.split(' '));
const bag = (t) => flat(t).toLowerCase().replace(/[’']s\b/g, 's').split(/[^a-z0-9]+/).filter((w) => w && !small.has(w));
export const sentences = (t) => flat(t).split(/(?<=[.!?])\s+(?=[A-Z0-9])/).map((x) => x.trim()).filter(Boolean);
export const sameKey = (t) => flat(t).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const SERVICE = /\bfree\b.{0,25}\bshipping\b|\b(?:handling|transit|delivery)\b.{0,30}\bbusiness days|\b\d+[- ]days?\b.{0,25}\b(?:returns?|exchanges?)\b|\breturns?\b.{0,40}\b\d+ days\b|\breturn shipping\b|\brestocking fee\b/i;
const EMPTY = /^(?:please )?(?:check|choose|select|review|see)\b.*\b(?:on this page|before (?:you )?order(?:ing)?)\b/i;
/** Why this sentence says nothing new next to the name, the choices and the facts row. '' when it does. */
export function repeats(sentence, { name = '', store = '', place = '', options = [], service = true, said = new Set() } = {}) {
  const s = flat(sentence).replace(/^[\s•–-]+/, ''), words = bag(s);
  if (!words.length) return 'empty';
  if (said.has(sameKey(s))) return 'said before';
  const title = new Set(bag(name)), known = new Set([...bag(store), ...bag(place)]);
  const rest = words.filter((w) => !title.has(w) && !known.has(w)), hit = [...title].filter((w) => words.includes(w)).length;
  if (title.size > 1 && hit >= title.size * 0.8 && rest.length <= 1 && !rest.some((w) => /\d/.test(w))) return 'the name again';
  const label = s.match(/^([A-Za-z ]{2,24}):/)?.[1].trim().toLowerCase().replace(/^colour$/, 'color').replace(/s$/, '');
  if (label && options.some((o) => o.toLowerCase().replace(/^colour$/, 'color').replace(/s$/, '') === label)) return 'the choices again';
  if (service && words.length <= 32 && SERVICE.test(s)) return 'shipping or returns again';
  if (EMPTY.test(s) && !/\d/.test(s)) return 'nothing about the product';
  return '';
}
/** The same HTML without the paragraphs, list items and sentences that repeat. Adds what is left to "said". */
export function fresh(html, o = {}) {
  const said = (o.said ??= new Set());
  const block = (all, tag, attrs, body) => {
    const list = sentences(body), keep = list.filter((x) => !repeats(x, o));
    if (!keep.length && !/<img/i.test(body)) return '';
    keep.forEach((x) => said.add(sameKey(x)));
    return keep.length === list.length || /<(?:a|img)\b/i.test(body) ? all : `<${tag}${attrs}>${keep.join(' ').replace(/&/g, '&amp;').replace(/</g, '&lt;')}</${tag}>`;
  };
  const src = /<(?:p|li)\b/i.test(html) ? html : flat(html) ? `<p>${html}</p>` : '';
  return src.replace(/<(p|li)\b([^>]*)>((?:(?!<\/?(?:p|li|ul|ol)\b)[\s\S])*)<\/\1>/gi, block).replace(/<(ul|ol)\b[^>]*>\s*<\/\1>/gi, '').trim();
}
/** Words the buyer reads. */
export const wordCount = (h) => (flat(h) ? flat(h).split(' ').length : 0);
/** A word that a search-and-replace tore out: "garments in-look and", "in a-look finish", "range includes-look". */
export const TORN = /(?<!-)\b(?:a|an|the|in|of|with|includes?|and|or|is|are|has|for|our|your|these|made)-(?:look|style|feel|like|finish|lined|type)\b|\b(?:a|an) (?:and|with|for|of)\b|\b(?:of|with) (?:and|with|for)\b/i;

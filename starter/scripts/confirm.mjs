// npm run confirm                                          prints the YES or NO message, when one is needed, and where to send it
// npm run confirm -- --from "+1 555 010 0100" --said yes --seen "What the screenshot shows"     checks and records the answer
import { identityProblem, readConfig, readJson, senderProblem, writeJson } from './lib.mjs';
const c = readConfig(), arg = (n) => { const i = process.argv.indexOf(`--${n}`); return i > 0 ? process.argv[i + 1] : null; };
const l = c.business.listing, where = [l.phone, l.email, l.page].filter(Boolean), host = new URL(arg('domain') ?? c.siteUrl).hostname.replace(/^www\./, '');
const isObject = (v) => v && typeof v === 'object' && !Array.isArray(v);
const into = (a, b) => ({ ...a, ...Object.fromEntries(Object.entries(b).map(([k, v]) => [k, isObject(a?.[k]) && isObject(v) ? into(a[k], v) : v])) });
// Only facts about the business may wait for the yes. Nothing else in the settings can be changed this way.
const held = Object.fromEntries(Object.entries(c.business.pending ?? {}).filter(([k]) => ['name', 'legalName', 'contact', 'tagline', 'social', 'description', 'logo'].includes(k)));
const save = (proof) => { let raw = readJson('store.config.json'); if (proof) raw = into(raw, held); raw.business = { ...c.business, proof, pending: proof ? null : c.business.pending }; writeJson('store.config.json', raw); };
const problem = identityProblem(c), said = arg('said')?.trim().toLowerCase();
if (!c.business.searchedOn) { console.log(`FIRST: ${problem}`); process.exit(1); }
if (!problem) { console.log('CLEAR. No message is needed. Go on with docs/going-live.md, step 4.'); process.exit(0); }
if (!said) {
  if (!where.length) { console.log(`FIRST: ${senderProblem(c, 'x')}`); process.exit(1); }
  console.log(`WAITING FOR THE YES. Give the owner this message, ready to copy:

Hi! Before I publish ${host}, please confirm: is this your shop's website?
Just reply YES or NO.

Send it to one of these, taken from the shop's public listing: ${where.join(', ')}
Then the owner sends you a screenshot of the answer. The number, email or page name must be visible. Everything else may be covered.
Do not wait idle: finish the whole design meanwhile, closed for visitors (docs/going-live.md).`);
  process.exit(2);
}
if (/^no\b/.test(said)) { save(null); console.log("NO. The shop does not know this store. Do not publish under its name, address or phone. Use the client's own business details: docs/identity.md, \"Without proof\"."); process.exit(1); }
if (!/^(yes|yeah|yep|correct|confirmed|y)\b/.test(said)) { console.log('UNCLEAR. Only a plain yes counts. Ask again with the same message.'); process.exit(1); }
const sender = senderProblem(c, arg('from'));
if (sender) { console.log(`NOT ENOUGH: ${sender}. The answer must come from a contact in the public listing.`); process.exit(1); }
if ((arg('seen') ?? '').trim().length < 30) { console.log('Describe in --seen what the screenshot shows: who answers, which question, which answer, which date.'); process.exit(1); }
save({ kind: 'shop-confirmed', from: arg('from'), seen: arg('seen'), on: new Date().toISOString().slice(0, 10) });
console.log(`RECORDED. The identity is clear. ${Object.keys(held).length ? `Now in the settings: ${Object.keys(held).join(', ')}. Search all texts for "Store Name"` : 'Put the real name, address, phone and email in the settings'}, then docs/going-live.md, step 4.`);

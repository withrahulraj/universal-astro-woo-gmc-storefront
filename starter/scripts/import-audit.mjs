// npm run audit:import -- phone.json desktop.json
// For agents without Playwright: turns the two results of scripts/audit-page.js, taken in a normal browser, into the report that "npm run score" reads.
import { readFileSync } from 'node:fs';
import { saveReport } from './lib.mjs';
const [phone, desktop] = process.argv.slice(2, 4).map((f) => JSON.parse(readFileSync(f, 'utf8')));
if (!(phone?.width < 600 && desktop?.width > 1000)) { console.error('Give the phone result (window under 600 px wide) first, then the desktop result (over 1000 px).'); process.exit(1); }
const errors = ['buttons, cart and contrast were checked by hand, not by the browser test'];
for (const [n, p] of [['phone', phone], ['desktop', desktop]]) { if (p.broken) errors.push(`${n}: ${p.broken} photos did not load`); for (const f of p.missingFonts ?? []) errors.push(`${n}: font "${f}" is not loaded`); if (p.holes?.length) errors.push(`${n}: hole between product name and price`); if (p.sideways > 1) errors.push(`${n}: scrolls sideways by ${p.sideways}px`); }
saveReport('ui', { by: 'hand', errors, pages: { phone, desktop }, heavy: [] });
console.log(`Saved. ${errors.join('; ')}`);

// Remembers the look of every store built on this machine, so that no two stores look alike. Used by "npm run score".
// npm run designs   lists the looks used so far
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { pathToFileURL } from 'node:url';
import { readConfig } from './lib.mjs';
const home = homedir();
const file = process.env.STOREFRONT_LOG ?? (existsSync(`${home}/workspace`) ? `${home}/workspace/storefront-designs.json` : `${home}/.storefront-designs.json`);
export const past = () => { try { return JSON.parse(readFileSync(file, 'utf8')); } catch { return []; } };
const hue = (hex) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255), max = Math.max(r, g, b), d = max - Math.min(r, g, b); if (d < 0.08) return null; const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4; return Math.round((h * 60 + 360) % 360); };
const store = (c) => { try { return new URL(c.wooUrl).host.replace(/^(www|shop|cms|store)\./, ''); } catch { return c.name; } };
export const look = (c = readConfig()) => ({ store: store(c), name: c.name, hero: c.design.hero, displayFont: c.design.fonts.display, bodyFont: c.design.fonts.body, accentHue: hue(c.design.colors.accent), background: c.design.colors.bg, card: c.design.card, featured: c.design.featured, categories: c.design.categories, header: c.design.header, footer: c.design.footer, product: c.design.product ? `${c.design.product.gallery} ${c.design.product.details}` : null, firstSections: c.design.sections.filter((s) => s !== 'trust').slice(0, 4).join(' > ') });
const far = (a, b) => (a === null || b === null ? a !== b : Math.min(Math.abs(a - b), 360 - Math.abs(a - b)) >= 40);
/** What two looks have in common. */
export const sameness = (me, p) => [me.hero === p.hero && `hero ${me.hero}`, me.displayFont === p.displayFont && `heading font ${me.displayFont}`, !far(me.accentHue, p.accentHue) && 'accent color', me.featured === p.featured && `featured ${me.featured}`, me.categories === p.categories && `categories ${me.categories}`, me.firstSections === p.firstSections && 'order of the first sections', p.product && me.product === p.product && 'product page layout'].filter(Boolean);
/** Which of the things a visitor notices are the same as in an earlier store. */
export const tooSimilar = () => {
  const me = look();
  return past().filter((p) => p.store !== me.store).slice(-12).flatMap((p) => {
    const same = sameness(me, p);
    return same.length >= 4 || (same.some((x) => x.startsWith('hero')) && same.some((x) => x.startsWith('heading')) && same.includes('accent color')) ? [`looks like ${p.name} (${p.store}): same ${same.join(', ')}. Change at least two of these`] : [];
  });
};
export const remember = () => { const me = { ...look(), at: new Date().toISOString().slice(0, 10) }; writeFileSync(file, JSON.stringify([...past().filter((p) => p.store !== me.store), me], null, 2) + '\n'); return file; };
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const all = past();
  console.log(all.length ? all.map((p) => `${p.name}: hero ${p.hero}, ${p.displayFont}, accent hue ${p.accentHue}, featured ${p.featured}, categories ${p.categories}, ${p.firstSections}`).join('\n') : 'No earlier stores.');
  tooSimilar().forEach((x) => console.log(`TOO SIMILAR  this store ${x}`));
}

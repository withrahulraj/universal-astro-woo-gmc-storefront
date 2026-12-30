import { createRequire } from 'node:module';
const source = (() => { try { return createRequire(import.meta.url).resolve('axe-core'); } catch { return null; } })();
/** Text pressed into a column so narrow that every line holds one word. It looks broken, and no other test sees it. */
const squeezed = () => [...document.querySelectorAll('p, dd, dt, li, td, th, a, h1, h2, h3, h4, span, label')].filter((e) => {
  const own = [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent.trim()).join(' ').trim(); if (own.length < 14 || !(e.checkVisibility?.() ?? true) || e.getBoundingClientRect().width > 160 || e.closest('svg, [hidden], .sr-only, .screen-reader-text, .pp-dash, #wpadminbar')) return false;
  const range = document.createRange(); range.selectNodeContents(e); const lines = new Set([...range.getClientRects()].filter((r) => r.width > 0).map((r) => Math.round(r.top))).size;
  return lines >= 4 && own.length / lines < 9;
}).slice(0, 3).map((e) => `text is squeezed into a narrow column: "${e.textContent.trim().slice(0, 40)}" (${Math.round(e.getBoundingClientRect().width)}px wide)`);
/** What keeps people with a keyboard or a screen reader from buying, found by axe-core. Color contrast has its own test. */
export const accessFaults = async (page) => {
  const tight = await page.evaluate(squeezed);
  if (!source) return tight;
  await page.addScriptTag({ path: source });
  return tight.concat(await page.evaluate(async () => (await window.axe.run({ exclude: [['#wpadminbar'], ['iframe']] }, { runOnly: ['wcag2a', 'wcag2aa'], rules: { 'color-contrast': { enabled: false } }, resultTypes: ['violations'] })).violations.map((v) => `${v.help} (${v.id}, ${v.nodes.length}x, first: ${v.nodes[0].target.join(' ').slice(0, 80)})`)));
};

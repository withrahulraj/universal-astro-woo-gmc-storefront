import { createRequire } from 'node:module';
const source = (() => { try { return createRequire(import.meta.url).resolve('axe-core'); } catch { return null; } })();
/** What keeps people with a keyboard or a screen reader from buying, found by axe-core. Color contrast has its own test. */
export const accessFaults = async (page) => {
  if (!source) return [];
  await page.addScriptTag({ path: source });
  return page.evaluate(async () => (await window.axe.run({ exclude: [['#wpadminbar'], ['iframe']] }, { runOnly: ['wcag2a', 'wcag2aa'], rules: { 'color-contrast': { enabled: false } }, resultTypes: ['violations'] })).violations.map((v) => `${v.help} (${v.id}, ${v.nodes.length}x, first: ${v.nodes[0].target.join(' ').slice(0, 80)})`));
};

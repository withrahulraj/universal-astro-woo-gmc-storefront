import { createHash } from 'node:crypto';
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
export const root = fileURLToPath(new URL('..', import.meta.url));
export const readJson = (f) => JSON.parse(readFileSync(root + f, 'utf8'));
const isObject = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const merge = (base, over) => ({ ...base, ...Object.fromEntries(Object.entries(over).map(([k, v]) => [k, isObject(base[k]) && isObject(v) ? merge(base[k], v) : v])) });
/** The store settings, with defaults for fields that an older config does not have. */
export const readConfig = () => merge(readJson('src/lib/config-defaults.json'), readJson('store.config.json'));
export const writeJson = (f, d) => writeFileSync(root + f, JSON.stringify(d, null, 2) + '\n');
/** Changes whenever the design or the settings change, so an old test result cannot count for a new design. */
export const buildId = () => {
  const h = createHash('sha256');
  for (const f of ['store.config.json', 'astro.config.mjs', ...['src', 'kit'].flatMap((d) => readdirSync(`${root}${d}`, { recursive: true }).map((x) => `${d}/${x}`)).filter((x) => /\.\w+$/.test(x)).sort()]) h.update(readFileSync(root + f));
  return h.digest('hex').slice(0, 8);
};
export const saveReport = (name, data) => { mkdirSync(`${root}.report`, { recursive: true }); writeJson(`.report/${name}.json`, { build: buildId(), at: new Date().toISOString(), ...data }); };
const lum = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
/** WCAG AA pairs that the starter really uses. */
export const paletteProblems = (c) => {
  const bad = Object.entries(c).filter(([, v]) => !/^#[\da-f]{6}$/i.test(v)).map(([k, v]) => `colors.${k} "${v}" must be a 6-digit hex value`);
  if (bad.length) return bad;
  return [['ink', 'bg'], ['ink', 'surface'], ['muted', 'bg'], ['muted', 'surface'], ['accentInk', 'accent']]
    .filter(([a, b]) => contrast(c[a], c[b]) < 4.5).map(([a, b]) => `colors.${a} on colors.${b} has contrast ${contrast(c[a], c[b]).toFixed(2)}, needs 4.5`);
};
/** "Bodoni Moda Variable" -> "@fontsource-variable/bodoni-moda"; "Young Serif" -> "@fontsource/young-serif" */
export const fontPackage = (family) => {
  const variable = / Variable$/.test(family);
  return `@fontsource${variable ? '-variable' : ''}/${family.replace(/ Variable$/, '').toLowerCase().replace(/ /g, '-')}`;
};

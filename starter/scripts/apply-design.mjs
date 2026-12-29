// npm run design -- <preset>   copy a preset into store.config.json, then install and import its fonts
// npm run design               keep the current design and just install and import the fonts it names
import { execFileSync } from 'node:child_process';
import { existsSync, writeFileSync } from 'node:fs';
import { fontPackage, paletteProblems, readJson, root, writeJson } from './lib.mjs';
const presets = readJson('design-presets.json');
const config = readJson('store.config.json');
const name = process.argv[2];
if (name && !Object.hasOwn(presets, name)) {
  console.error(`Unknown preset "${name}". Choose one:\n${Object.entries(presets).map(([k, v]) => `  ${k}: ${v.for}`).join('\n')}`);
  process.exit(1);
}
if (name) { config.design = { preset: name, ...presets[name].design }; writeJson('store.config.json', config); }
const { fonts, displayWeight, colors } = config.design;
const families = [...new Set([fonts.display, fonts.body])];
const packages = families.map(fontPackage);
const missing = packages.filter((p) => !existsSync(`${root}node_modules/${p}`));
if (missing.length) execFileSync('npm', ['install', ...missing], { cwd: root, stdio: 'inherit' });
const imports = families.flatMap((f, i) => {
  const p = packages[i];
  if (p.startsWith('@fontsource-variable/')) return [`import '${p}';`];
  const weights = new Set([...(f === fonts.body ? [400, 600] : []), ...(f === fonts.display ? [displayWeight] : [])]);
  return [...weights].map((w) => `import '${p}/${w}.css';`);
});
writeFileSync(`${root}src/styles/fonts.ts`, `// Written by "npm run design". All fonts are self-hosted and under open licences.\n${imports.join('\n')}\n`);
const problems = paletteProblems(colors);
problems.forEach((p) => console.error(`CONTRAST ${p}`));
console.log(`Design ${name ?? config.design.preset ?? 'custom'} ready. Fonts: ${families.join(', ')}`);
process.exit(problems.length ? 1 : 0);

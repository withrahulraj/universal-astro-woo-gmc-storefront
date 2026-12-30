// npm run design -- <preset>   copy a preset into store.config.json, then install and import its fonts
// npm run design -- suggest    which presets fit these products and differ from the stores you built before
// npm run design -- <preset> --new   start again: another header, footer and gallery than this store has now
// npm run design               keep the current design and just install and import the fonts it names
import { execFileSync } from 'node:child_process';
import { existsSync, writeFileSync } from 'node:fs';
import { fontPackage, paletteProblems, readJson, root, writeJson } from './lib.mjs';
const presets = readJson('design-presets.json');
const config = readJson('store.config.json');
const name = process.argv[2];
if (name === 'suggest') {
  // Reads product and category names, never the store's own claims about itself.
  const kinds = {
    clothing: [/dress|shirt|tee|hoodie|jacket|coat|jeans|pants|skirt|sweater|cardigan|blouse|sneaker|shoe|boot|activewear|legging/gi, ['wardrobe', 'atelier', 'loom']],
    accessories: [/ring|necklace|earring|bracelet|watch|jewel|wallet|handbag|sunglass/gi, ['atelier', 'apothecary', 'gallery']],
    textiles: [/scarf|scarves|shawl|blanket|cushion|throw|quilt|curtain|towel|bedding|knit|yarn|fabric/gi, ['loom', 'apothecary', 'gallery']],
    lighting: [/lamp|light|chandelier|pendant|sconce|led|bulb|lantern/gi, ['lantern', 'gallery', 'signal']],
    furniture: [/sofa|couch|chair|table|desk|cabinet|shelf|shelves|bookcase|dresser|stool|bed frame|nightstand|furniture/gi, ['showroom', 'gallery', 'workshop']],
    flooring: [/floor|plank|tile|vinyl|laminate|carpet|underlay|baseboard|adhesive/gi, ['workshop', 'showroom', 'field']],
    tools: [/drill|saw|tool|screw|wrench|hardware|clamp|car |auto|motor|pump/gi, ['workshop', 'signal', 'field']],
    electronics: [/charger|cable|speaker|headphone|earbud|camera|keyboard|monitor|usb|wireless|smart/gi, ['signal', 'lantern', 'general']],
    beauty: [/serum|cream|soap|skincare|lotion|candle|oil|shampoo|perfume|makeup/gi, ['apothecary', 'atelier', 'pantry']],
    outdoor: [/tent|camp|hiking|garden|plant|bike|fishing|sport|yoga|outdoor/gi, ['field', 'pantry', 'workshop']],
    children: [/toy|baby|kid|puzzle|plush|game|dog|cat |pet/gi, ['playroom', 'signal', 'general']],
    kitchen: [/kitchen|cookware|pan|mug|cup|bottle|knife|coffee|tea|bowl|plate/gi, ['pantry', 'gallery', 'playroom']],
    home: [/vase|decor|rug|mirror|wall art|frame|clock/gi, ['gallery', 'showroom', 'loom']],
  };
  const f = `${root}store-profile.json`;
  if (!existsSync(f)) { console.error('Run "npm run inspect -- STORE_LINK" first.'); process.exit(1); }
  const p = readJson('store-profile.json'), text = JSON.stringify([p.categories, p.sampleProducts?.map((x) => [x.name, x.category]), p.products?.map?.((x) => x.name)]);
  const found = Object.entries(kinds).map(([k, [re, list]]) => [k, (text.match(re) ?? []).length, list]).filter((x) => x[1]).sort((a, b) => b[1] - a[1]);
  const { look, past, sameness } = await import('./design-log.mjs');
  const order = [...new Set([...(found[0]?.[2] ?? ['general']), ...(found[1]?.[2] ?? []), ...Object.keys(presets)])];
  const rank = order.map((k, i) => { const l = look({ ...config, design: { ...config.design, ...presets[k].design } }); const close = past().filter((x) => x.store !== l.store).slice(-12).map((x) => [sameness(l, x), x.name]).sort((a, b) => b[0].length - a[0].length)[0]; return { k, cost: i + (close ? close[0].length * 1.5 : 0), close }; }).sort((a, b) => a.cost - b.cost).slice(0, 3);
  console.log(`These products look like: ${found.slice(0, 3).map(([k, n]) => `${k} (${n})`).join(', ') || 'a mix'}`);
  rank.forEach(({ k, close }, i) => console.log(`${i + 1}. ${k}: ${presets[k].for}. Hero ${presets[k].design.hero}, categories ${presets[k].design.categories}, products ${presets[k].design.featured}, cards ${presets[k].design.card}.${close?.[0].length ? ` Shares ${close[0].join(', ')} with ${close[1]}.` : ''}`));
  console.log('A starting point, not a result. The photos decide: change accent color, hero and at least two sections so that it belongs to this store only.');
  process.exit(0);
}
if (name && !Object.hasOwn(presets, name)) {
  console.error(`Unknown preset "${name}". Choose one:\n${Object.entries(presets).map(([k, v]) => `  ${k}: ${v.for}`).join('\n')}`);
  process.exit(1);
}
if (name) {
  // The preset gives colors, type and sections. The frame (header, footer, product page) belongs to this store alone.
  const { before, ownFrame } = await import('./design-log.mjs'), base = presets[name].design, again = process.argv.includes('--new');
  const d = config.design ?? {}, old = again ? (before(config) ?? (d.header && d.product ? { header: d.header, footer: d.footer, product: `${d.product.gallery} ` } : null)) : null;
  if (again && !old) console.log('No earlier design of this store is known here. Look at the store and choose another header, footer and gallery than you see there.');
  if (old) console.log(`Before: header ${old.header}, footer ${old.footer}, product page ${old.product}${old.displayFont ? `, ${old.displayFont}, hero ${old.hero}` : ''}. The new design takes none of them.`);
  const f = ownFrame(config, old);
  config.design = { preset: name, ...base, header: f.header, footer: f.footer, product: { ...base.product, ...f.product } };
  writeJson('store.config.json', config);
  console.log(`This store's own frame: header ${f.header}, footer ${f.footer}, product page ${Object.values(f.product).join(', ')}`);
}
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
// Written down now, not at the end, so that the next store differs even when this one is never finished.
(await import('./design-log.mjs')).remember();
writeFileSync(`${root}src/styles/fonts.ts`, `// Written by "npm run design". All fonts are self-hosted and under open licences.\n${imports.join('\n')}\n`);
const problems = paletteProblems(colors);
problems.forEach((p) => console.error(`CONTRAST ${p}`));
console.log(`Design ${name ?? config.design.preset ?? 'custom'} ready. Fonts: ${families.join(', ')}`);
process.exit(problems.length ? 1 : 0);

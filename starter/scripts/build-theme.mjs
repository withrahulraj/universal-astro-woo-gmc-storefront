// The same design for the store's own theme, from the same store.config.json.
//   npm run theme -- shopify [dawn | horizon | THEME_FOLDER]   writes theme/shopify: a complete theme with this design, and a zip to upload as an unpublished theme.
//                                           Without a word it takes the theme that the store uses now (shopifyTheme in store.config.json)
//   npm run theme -- wordpress               writes theme/wordpress/store-design.zip: a plugin for Flatsome (UX Builder) and other themes
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import { buildId, contrast, fontPackage, identityProblem, paletteProblems, readConfig, root } from './lib.mjs';
import { LINKS, buildPages, footerLine, policyHtml, sizeCharts, days, hourLines } from '../src/lib/pages.mjs';
import { zip } from '../kit/zip.mjs';

const target = process.argv[2], from = process.argv[3];
if (!['shopify', 'wordpress'].includes(target)) { console.error('Use: npm run theme -- shopify [dawn | horizon | THEME_FOLDER]   or   npm run theme -- wordpress'); process.exit(1); }
const c = readConfig(), d = c.design, links = LINKS[target], { words, sizeGuideHeadings } = JSON.parse(readFileSync(`${root}kit/words.json`, 'utf8'));
const read = (f) => readFileSync(`${root}kit/${f}`, 'utf8');
const problems = paletteProblems(d.colors);
if (c.target !== target) problems.push(`"target" in store.config.json is "${c.target ?? 'astro'}": set it to "${target}", so the tests check the right thing`);
if (!d.preset) problems.push('no design chosen: run npm run design -- PRESET first');
if (!c.copy.heroHeading) problems.push('copy.heroHeading is empty');
if (d.product?.gallery === 'strip') problems.push('design.product.gallery "strip" is gone: it cut the products and pushed price and button below the first screen. Take stage, mosaic, thumbs or stack');
if (!d.product) problems.push('design.product is missing: see docs/product-page.md');
if (problems.length) { problems.forEach((p) => console.error(`FIX  ${p}`)); process.exit(1); }
const esc = (t) => String(t ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const money = (n) => new Intl.NumberFormat(c.locale, { style: 'currency', currency: c.shipping.currency }).format(n);

// Facts, only from the owner's settings
const s = c.shipping, r = c.returns, k = c.contact;
const shippingText = s.freeOver === 0 || s.flatRate === 0 ? 'Free shipping on every order' : s.flatRate !== null ? `${money(s.flatRate)} shipping${s.freeOver ? `, free over ${money(s.freeOver)}` : ''}` : null;
const facts = [
  shippingText && { icon: 'truck', text: shippingText, detail: s.transitDays ? `Delivery takes ${days(s.transitDays)}${s.handlingDays ? ` after ${days(s.handlingDays)} of handling` : ''}` : '', href: links.shipping },
  r.accepted === false ? { icon: 'undo-2', text: 'All sales are final', detail: 'Except for damaged, faulty or wrong items', href: links.returns } : r.accepted && r.windowDays && { icon: 'undo-2', text: `${r.windowDays}-day returns`, detail: r.returnShippingPaidBy ? `${r.returnShippingPaidBy === 'store' ? 'We' : 'You'} pay return shipping if you change your mind` : '', href: links.returns },
  (k.email || k.phone) && { icon: 'headset', text: 'Questions before you order?', detail: [k.phone ?? k.email, k.hours && k.hours.length <= 45 ? k.hours : null].filter(Boolean).join(', '), href: links.contact },
].filter(Boolean);
const svg = (n) => read(`icons/${n}.svg`).replace(/<!--[\s\S]*?-->/g, '').replace('<svg', '<svg aria-hidden="true"').replace(/\s+/g, ' ').trim();
const factItems = facts.map((f) => `<li>${svg(f.icon)}<div><b><a href="${f.href}">${esc(f.text)}</a></b>${f.detail ? `<span>${esc(f.detail)}</span>` : ''}</div></li>`).join('');

const lucide = (n) => { const f0 = `${root}node_modules/lucide-static/icons/${{ returns: 'undo-2', pin: 'map-pin', box: 'package', arrow: 'arrow-right', bag: 'shopping-bag' }[n] ?? n}.svg`, own = `${root}kit/icons/niche/${n}.svg`, f = existsSync(own) ? own : f0; return existsSync(f) ? readFileSync(f, 'utf8').replace(/<!--[\s\S]*?-->/g, '').replace(/\sclass="[^"]*"/, '').replace('<svg', '<svg aria-hidden="true"').replace(/\s+/g, ' ').trim() : ''; };
// Icons that the owner can choose in the theme editor. Those of this store are always among them.
const iconNames = [...new Set(['truck', 'undo-2', 'headset', 'shield-check', 'package', 'clock', 'map-pin', 'ruler', 'leaf', 'wrench', 'lock', 'check', 'heart', 'star', 'credit-card', 'gift', ...c.copy.values.map((x) => x.icon)])].filter((x) => lucide(x) || existsSync(`${root}kit/icons/${x}.svg`));
const valuesHtml = c.copy.values.length ? `<ul>${c.copy.values.slice(0, 4).map((x) => `<li>${lucide(x.icon)}<h3>${esc(x.title)}</h3><p>${esc(x.body)}</p></li>`).join('')}</ul>` : '';

// Pages
const profile = existsSync(`${root}store-profile.json`) ? JSON.parse(readFileSync(`${root}store-profile.json`, 'utf8')) : {};
const allCats = (profile.categories ?? []).filter((x) => x.slug && !/^(all|frontpage|uncategorized)$/.test(x.slug)), cats = allCats.slice(0, 4);
const catLink = (x) => (target === 'shopify' ? `/collections/${x.slug}` : `/product-category/${x.slug}/`), catName = (x) => c.copy.categoryNames[x.slug] ?? x.name ?? x.slug;
const firstSentence = (x) => (x ?? '').split(/(?<=[.!?])\s/)[0];
const site = buildPages({ ...c, categories: allCats.slice(0, 8).map((x) => ({ name: catName(x), href: catLink(x), text: firstSentence(c.copy.categoryIntros[x.slug]) })), siteUrl: /example\.com/.test(c.siteUrl) ? c.wooUrl : c.siteUrl }, links);
// What Google shows under the title of these pages.
const EXTRA = { about: `Who runs ${c.name}, what we sell, where we are and how delivery and returns work.`, contact: `Phone, email, address and hours of ${c.name}, and quick answers about orders, delivery and returns.`, faq: `Answers about products, sizes, delivery times, shipping costs, returns and payment at ${c.name}.`, track: `Track an order from ${c.name}: where to find your tracking number and what to do when a package is late.`, sizes: `Size charts and how to measure, for the products of ${c.name}.` };
const slugOf = (key) => links[key].split('/').filter(Boolean).pop();
const pages = [
  ...Object.values(site.policies).map((p) => ({ key: p.key, slug: slugOf(p.key), title: p.title, description: p.description, html: policyHtml(p, c.policiesUpdated) })),
  ...site.extra.map((p) => ({ key: p.key, slug: slugOf(p.key), title: p.title, description: EXTRA[p.key] ?? '', html: p.html })),
].map((p) => ({ ...p, html: `<div class="st-page">\n${p.html}\n</div>` }));

// Styles. Fonts travel with the theme, nothing is loaded from other sites.
const fontCss = [], fontFiles = [];
for (const [role, family] of [['display', d.fonts.display], ['body', d.fonts.body]]) {
  if (fontCss.some((x) => x.includes(`"${family}"`))) continue;
  const pkg = fontPackage(family), dir = `${root}node_modules/${pkg}/files`;
  if (!existsSync(dir)) { console.error(`FIX  font "${family}" is not installed: run npm run design`); process.exit(1); }
  const files = readdirSync(dir), want = pkg.includes('variable') ? [['100 900', files.find((f) => /-latin-wght-normal\.woff2$/.test(f)) ?? files.find((f) => /-latin-.*normal\.woff2$/.test(f))]] : (role === 'body' ? [400, 600] : [d.displayWeight]).map((w) => [w, files.find((f) => f.endsWith(`-latin-${w}-normal.woff2`))]);
  for (const [weight, file] of want) if (file) { fontFiles.push([`st-${file}`, `${dir}/${file}`]); fontCss.push(`@font-face { font-family: "${family}"; font-weight: ${weight}; font-display: swap; src: url("st-${file}") format("woff2"); }`); }
}
const dark = contrast(d.colors.bg, '#000000') < 6, v = d.colors, fam = (f) => `"${f}", system-ui, sans-serif`;
const vars = `.pp, .st, .st-page {
  --pp-bg: ${v.bg}; --pp-surface: ${v.surface}; --pp-ink: ${v.ink}; --pp-muted: ${v.muted}; --pp-line: ${v.line}; --pp-accent: ${v.accent}; --pp-accent-ink: ${v.accentInk}; --pp-ok: #1f7a4d;
  --pp-body: ${fam(d.fonts.body)}; --pp-display: ${fam(d.fonts.display)}; --pp-display-weight: ${d.displayWeight}; --pp-display-tracking: ${d.displayTracking}; --pp-display-case: ${d.displayCase};
  --pp-radius: ${d.radius}; --pp-radius-control: ${d.radius}; --pp-photo-ratio: 4 / 5; --pp-photo-fit: cover;${dark ? '\n  --pp-white: #ffffff; --pp-white-blend: normal; --pp-tint-share: 0%; --pp-ok: #6fcf97;' : ''}
}
`;
// Themes style buttons, tables and headings with strong selectors. The id inside :is() makes ours win without !important.
const strong = (css) => css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[{}])([^{}@]*?)\{/g, (m, a, sel) => {
  if (!/\.(pp|st)\b/.test(sel)) return m;
  const lead = sel.match(/^\s*/)[0];
  const list = sel.trim().split(/,(?![^(]*\))/).map((x) => x.trim().replace(/^\.(pp|st)(-[\w-]+)?(?![\w-])/, '$&:is(#pp, *)'));
  return `${a}${lead}${list.join(', ')} {`;
});
// Dawn makes 1rem 10px, so sizes are written in px. Media queries keep rem: there it always means the browser's own size.
const px = (t) => t.replace(/@media[^{]*\{|(-?\d*\.?\d+)rem\b/g, (m, n) => (n === undefined ? m : `${+(n * 16).toFixed(2)}px`));
const css = (...files) => strong(px(vars + files.map(read).join('\n')));
const code = buildId();

const heroStyle = { cover: 'cover', collage: 'row', mosaic: 'mosaic', editorial: 'editorial' }[d.hero] ?? 'stage', heroCount = { row: 3, mosaic: 4 }[heroStyle] ?? 0;
// A picture made by "npm run hero", or a mood photo in public/, travels with the theme.
const heroFile = c.copy.heroImage?.startsWith('/') && existsSync(`${root}public${c.copy.heroImage}`) ? c.copy.heroImage.slice(1) : null, made = heroFile === 'hero.webp';
// The layout with text and one photo shows the upright picture, the others the wide one.
const heroAsset = heroFile ? [['st-hero.webp', `${root}public/${made && heroStyle === 'stage' ? 'hero-phone.webp' : heroFile}`], ['st-hero-phone.webp', `${root}public/${made ? 'hero-phone.webp' : heroFile}`]] : [];
const out = `${root}theme/${target}`;
rmSync(out, { recursive: true, force: true }); mkdirSync(out, { recursive: true });
const put = (f, t) => { mkdirSync(`${out}/${f}`.replace(/\/[^/]*$/, ''), { recursive: true }); writeFileSync(`${out}/${f}`, t); };
const walk = (dir) => readdirSync(dir, { recursive: true }).map(String).filter((f) => statSync(`${dir}/${f}`).isFile() && !/(^|\/)\.git(\/|$)|^\.github|node_modules/.test(f)).sort();

// Home sections, in the order chosen for this store
const inset = parseFloat(d.radius) * (d.radius.includes('rem') ? 16 : 1) >= 8;
const heroProducts = c.copy.heroProducts ?? [], order = [...new Set(d.sections.map((x) => ({ trust: 'facts', featured: 'products', info: 'story', spotlight: 'story', lookbook: 'look', reviews: null }[x] === undefined ? x : { trust: 'facts', featured: 'products', info: 'story', spotlight: 'story', lookbook: 'look' }[x])).filter(Boolean))];
const stories = [...c.copy.info.map((x) => ({ heading: x.heading, text: x.body, points: x.points ?? [], product: x.slug ?? '', label: x.link?.label ?? '', link: x.link?.href ?? '' })), ...(c.copy.spotlight ? [{ heading: c.copy.spotlight.heading, text: c.copy.spotlight.body, points: [], product: c.copy.spotlight.slug, label: '', link: '', strong: true }] : []), ...(c.copy.storyHeading ? [{ heading: c.copy.storyHeading, text: c.copy.storyBody ?? '', points: [], product: heroProducts[1] ?? '', label: '', link: '' }] : [])].slice(0, 4);
// Facts and useful text always have a place, also when the chosen design does not list them.
if (facts.length && !order.includes('facts')) order.splice(order.indexOf('hero') + 1, 0, 'facts');
if (stories.length && !order.includes('story')) order.splice(order.includes('faq') ? order.indexOf('faq') : order.length, 0, 'story');
const toLink = (h) => (!h ? '' : ({ '/shop': links.shop, '/about': links.about, '/contact': links.contact, '/faq': links.faq, '/track': links.track, '/policies/shipping': links.shipping, '/policies/returns': links.returns, '/policies/payment': links.payment }[h] ?? (target === 'wordpress' ? h.replace(/^\/collections\/([^/?]+)/, '/product-category/$1/').replace(/^\/products\/([^/?]+)/, '/product/$1/') : h)));
const footerLinks = [[words.shop, [...(target === 'wordpress' ? [['@categories', '5']] : allCats.slice(0, 5).map((x) => [catName(x), catLink(x)])), ['All products', links.shop], ...(c.copy.sizeCharts.length ? [['Size guide', links.sizes]] : [])]], [words.store, [['About us', links.about], ['Contact', links.contact], ['Track your order', links.track], ['Questions and answers', links.faq], ...c.social.map((x) => [x.label, x.url])]], [words.policies, Object.values(site.policies).map((p) => [p.title, links[p.key]])]];
// Name only when the legal name differs from the store's name above it. Phone and email once: the question row of the "help" footer already shows them.
const same = (x, y) => String(x ?? '').toLowerCase().replace(/[^a-z0-9]/g, '') === String(y ?? '').toLowerCase().replace(/[^a-z0-9]/g, '');
const tel = k.phone && `<a href="tel:${k.phone.replace(/[^+\d]/g, '')}">${esc(k.phone)}</a>`, mail = k.email && `<a href="mailto:${esc(k.email)}">${esc(k.email)}</a>`;
const address = [
  [c.legalName && !same(c.legalName, c.name) && esc(c.legalName), k.address && esc(k.address)], d.footer !== 'help' && [tel, mail], k.hours && [`<small>Hours</small>${hourLines(k.hours).map(esc).join('<br>')}`],
].filter(Boolean).map((x) => x.filter(Boolean).join('<br>')).filter(Boolean).map((x) => `<p>${x}</p>`).join('');

const ask = [tel, mail].filter(Boolean).join(' &nbsp; ');

// Reasons why this design must not be shown to visitors yet. The plugin reads them and keeps "Make the new design live" closed.
const hold = () => {
  const why = [], who = identityProblem(c); if (who) why.push(`Whose store it is: ${who}`);
  const f = `${root}.report/products.json`, seen = existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : null;
  if (!seen) why.push('The product texts were not checked: run npm run products, then build again');
  else if (seen.notes?.length) why.push(`${seen.notes.length} product texts still contain notes to the shop, such as "${seen.notes[0].text}" in ${seen.notes[0].product}`);
  if (existsSync(`${root}backup`)) spawnSync(process.execPath, ['scripts/backup.mjs', 'compare'], { cwd: root }); // a repaired loss must not hold the design back
  const g = `${root}.report/backup.json`, back = existsSync(g) ? JSON.parse(readFileSync(g, 'utf8')) : null;
  if (back?.lost?.length) why.push(`${back.lost.length} texts or photos of the store were lost, such as ${back.lost[0].name}: ${back.lost[0].why}`);
  if (seen?.template?.length) why.push(`${seen.template[0].count} products carry the same text: "${seen.template[0].text.slice(0, 60)}"`);
  return why;
};

if (target === 'shopify') {
  // Dawn and Horizon are Shopify's own free themes. The design sits in sections of its own, so the theme below it can be updated or changed.
  const wish = from ?? c.shopifyTheme ?? 'dawn', folder = /^(dawn|horizon)$/i.test(wish) ? null : wish;
  let dawn = folder;
  if (!dawn) { const n = wish.toLowerCase(); dawn = `${root}.${n}`; if (!existsSync(dawn)) execFileSync('git', ['clone', '--depth', '1', `https://github.com/Shopify/${n}.git`, dawn], { stdio: 'inherit' }); }
  const horizon = existsSync(`${dawn}/snippets/color-palette.liquid`), isDawn = existsSync(`${dawn}/assets/product-form.js`) && existsSync(`${dawn}/snippets/loading-spinner.liquid`) && !horizon;
  if (!existsSync(`${dawn}/layout/theme.liquid`) || !(isDawn || horizon)) { console.error(`FIX  ${dawn} is neither Dawn nor Horizon. Download the store's theme and unpack it, or write "dawn" or "horizon" to use a fresh one from Shopify`); process.exit(1); }
  for (const f of ['assets', 'config', 'layout', 'locales', 'sections', 'snippets', 'templates', 'blocks']) if (existsSync(`${dawn}/${f}`)) cpSync(`${dawn}/${f}`, `${out}/${f}`, { recursive: true });
  const parse = (f) => JSON.parse(readFileSync(`${out}/${f}`, 'utf8').replace(/^\s*\/\*[\s\S]*?\*\//, ''));
  for (const f of readdirSync(`${root}kit/shopify/sections`)) {
    let t = read(`shopify/sections/${f}`).replace(/.*st-hero-phone\.webp.*\n/, (x) => (heroAsset.length ? x : '')).replace('__iconOptions__', () => JSON.stringify(iconNames.map((x) => ({ value: x, label: x.replace(/-\d$/, '').replace(/-/g, ' ').replace(/^./, (y) => y.toUpperCase()) }))))
      .replace('__cartScript__', () => (isDawn ? "<script src=\"{{ 'product-form.js' | asset_url }}\" defer=\"defer\"></script>" : "<script src=\"{{ 'pp-cart.js' | asset_url }}\" defer=\"defer\"></script>"))
      .replace('__formOpen__', () => (isDawn ? '<product-form class="product-form" data-hide-errors="false" data-section-id="{{ section.id }}">' : '<div data-pp-actions>')).replace('__formClose__', () => (isDawn ? '</product-form>' : '</div>')).replace('__spinner__', () => (isDawn ? "{%- render 'loading-spinner' -%}" : ''));
    for (const [w, x] of Object.entries(words)) t = t.replaceAll(`__${w}__`, esc(x));
    for (const [w, x] of Object.entries(d.product)) t = t.replaceAll(`__layout_${w}__`, String(x));
    // One chart for many products: the words in "match" are compared with the name and type of the product.
    t = t.replace('__sizeChartsFor__\n', () => (sizeCharts(c).length ? "    assign for_chart = product.title | append: ' ' | append: product.type | downcase | prepend: ' '\n" : ''));
    t = t.replace('__sizeCharts__', () => sizeCharts(c).slice(0, 4).map((x, i) => `    if guide_body == blank\n${x.match.map((m) => `      if for_chart contains ' ${m.toLowerCase().replace(/[^a-z0-9 -]/g, '')}'\n        assign guide_title = '${words.sizeGuide}'\n        assign guide_body = section.settings.chart_${i + 1}\n      endif`).join('\n')}\n    endif`).join('\n'));
    t = t.replaceAll('__sizeGuideHeadings__', sizeGuideHeadings.join('|'));
    const left = t.match(/__\w+__/); if (left) { console.error(`FIX  ${f} still contains ${left[0]}`); process.exit(1); }
    put(`sections/${f}`, t);
  }
  // What stands in Theme settings > Store design: colors without a place in the theme, contact, and the facts beside every product.
  put('snippets/st-icon.liquid', `{% doc %}\n  A line icon by its name.\n\n  @param {string} [name] - Name of the icon\n\n  @example\n  {% render 'st-icon', name: 'truck' %}\n{% enddoc %}\n{%- case name -%}\n${iconNames.map((x) => `  {%- when '${x}' -%}${lucide(x) || svg(x)}`).join('\n')}\n{%- endcase -%}\n`);
  for (const f of ['st-facts', 'st-contact']) put(`snippets/${f}.liquid`, read(`shopify/snippets/${f}.liquid`).replace('__hours__', 'Hours'));
  put('snippets/st-vars.liquid', read(`shopify/snippets/st-vars.${isDawn ? 'dawn' : 'horizon'}.liquid`).replaceAll('__bodyFont__', fam(d.fonts.body)).replaceAll('__displayFont__', fam(d.fonts.display)).replaceAll('__displayWeight__', String(d.displayWeight)));
  const schema = JSON.parse(readFileSync(`${out}/config/settings_schema.json`, 'utf8').replace(/^\s*\/\*[\s\S]*?\*\//, '')).filter((x) => x.name !== 'Store design'), icons = iconNames.map((x) => ({ value: x, label: x.replace(/-\d$/, '').replace(/-/g, ' ').replace(/^./, (y) => y.toUpperCase()) }));
  schema.splice(1, 0, { name: 'Store design', settings: [
    { type: 'header', content: 'Business' },
    { type: 'textarea', id: 'st_about', label: 'One line about the store', info: 'Footer' }, { type: 'text', id: 'st_owner', label: 'Legal business name' }, { type: 'textarea', id: 'st_address', label: 'Address' }, { type: 'text', id: 'st_phone', label: 'Phone' }, { type: 'text', id: 'st_email', label: 'Email' }, { type: 'textarea', id: 'st_hours', label: 'Hours', info: 'One group of days per line' },
    { type: 'header', content: 'Shipping, returns, contact' }, { type: 'paragraph', content: 'Shown on the home page and beside every product. When a rule changes, change the policy page too.' },
    ...[1, 2, 3, 4].flatMap((n) => [{ type: 'select', id: `st_fact_${n}_icon`, label: `Fact ${n}: icon`, default: 'truck', options: icons }, { type: 'text', id: `st_fact_${n}_title`, label: `Fact ${n}: heading` }, { type: 'text', id: `st_fact_${n}_text`, label: `Fact ${n}: text` }, { type: 'url', id: `st_fact_${n}_link`, label: `Fact ${n}: link` }]),
    { type: 'header', content: 'Look' },
    { type: 'checkbox', id: 'st_fonts', label: 'Use the fonts of this design', info: 'Off: the fonts chosen under Typography are used everywhere', default: true }, { type: 'color', id: 'st_muted', label: 'Quiet text' }, ...(isDawn ? [{ type: 'color', id: 'st_line', label: 'Lines' }] : []),
  ] });
  put('config/settings_schema.json', JSON.stringify(schema, null, 2));
  if (!isDawn) put('assets/pp-cart.js', read('shopify/assets/pp-cart.js'));
  put('assets/pp-page.css', css('design/page.css', 'design/breakout.css', ...(isDawn ? ['shopify/shopify.css'] : [])));
  put('assets/pp-page.js', `${read('design/tone.js')}\n${read('design/page.js')}\n${read('design/care.js')}`);
  put('assets/st-store.css', `${fontCss.join('\n')}\n${read(isDawn ? 'shopify/dawn.css' : 'shopify/horizon.css').replaceAll('VAR_TRACKING', d.displayTracking).replaceAll('VAR_CASE', d.displayCase).replaceAll('VAR_LINE', v.line).replaceAll('VAR_RADIUS', d.radius)}\n${css('design/store.css', 'design/breakout.css')}`);
  put('assets/st-tone.js', read('design/tone.js'));
  for (const [f, src] of [...fontFiles, ...heroAsset]) cpSync(src, `${out}/assets/${f}`);
  let layout = readFileSync(`${out}/layout/theme.liquid`, 'utf8');
  if (!layout.includes('st-store.css')) layout = layout.replace('</head>', "    {{ 'st-store.css' | asset_url | stylesheet_tag }}\n    <script src=\"{{ 'st-tone.js' | asset_url }}\" defer=\"defer\"></script>\n    {% render 'st-vars' %}\n  </head>");
  put('layout/theme.liquid', layout);

  const data = parse('config/settings_data.json'), base = typeof data.current === 'string' ? data.presets[data.current] : data.current;
  const scheme = (background, text, button, label) => ({ settings: { background, background_gradient: '', text, button, button_label: label, secondary_button_label: text, shadow: text } });
  const n = Math.min(40, Math.round(parseFloat(d.radius) * (d.radius.includes('rem') ? 16 : 1)) || 0);
  if (isDawn) data.current = { ...base, color_schemes: { ...base.color_schemes, 'scheme-1': scheme(v.bg, v.ink, v.accent, v.accentInk), 'scheme-2': scheme(v.surface, v.ink, v.accent, v.accentInk), 'scheme-3': scheme(v.ink, v.bg, v.bg, v.ink), 'scheme-4': scheme(v.ink, v.bg, v.bg, v.ink), 'scheme-5': scheme(v.accent, v.accentInk, v.accentInk, v.accent) },
    page_width: 1400, spacing_sections: 0, spacing_grid_horizontal: 20, spacing_grid_vertical: 36, animations_reveal_on_scroll: false, animations_hover_elements: 'none', buttons_radius: n, inputs_radius: n, card_style: 'standard', card_corner_radius: n, card_color_scheme: 'scheme-1', collection_card_corner_radius: n, collection_card_color_scheme: 'scheme-1', media_radius: n, media_border_thickness: 0, popup_corner_radius: n, badge_corner_radius: n, cart_type: 'drawer' };
  else data.current = { ...base, color_palette: { ...base.color_palette, background: v.bg, foreground: v.ink, color1: v.accent, color2: v.surface, color3: v.line }, palette_primary_button_background: '{{ settings.color_palette.color1 }}', palette_primary_button_text: v.accentInk, palette_primary_button_border: '{{ settings.color_palette.color1 }}', palette_secondary_button_background: '{{ settings.color_palette.background }}', palette_secondary_button_text: '{{ settings.color_palette.foreground }}', palette_secondary_button_border: '{{ settings.color_palette.foreground }}',
    page_width: 'narrow', button_border_radius_primary: n, button_border_radius_secondary: n, inputs_border_radius: n, popover_border_radius: n, product_corner_radius: n, card_corner_radius: n, variant_button_radius: n, card_hover_effect: 'none', cart_type: 'drawer', page_transition_enabled: false };
  const fact = (x, i) => ({ [`st_fact_${i + 1}_icon`]: x.icon, [`st_fact_${i + 1}_title`]: x.text, [`st_fact_${i + 1}_text`]: x.detail, [`st_fact_${i + 1}_link`]: x.href });
  data.current = { ...data.current, st_about: footerLine(c), st_owner: c.legalName ?? c.name, st_address: k.address ?? '', st_phone: k.phone ?? '', st_email: k.email ?? '', st_hours: k.hours ? hourLines(k.hours).join('\n') : '', st_fonts: true, st_muted: v.muted, ...(isDawn ? { st_line: v.line } : {}), ...Object.assign({}, ...facts.map(fact)) };
  put('config/settings_data.json', JSON.stringify(data, null, 2));

  const sec = (type, settings, blocks = []) => ({ type, ...(blocks.length ? { blocks: Object.fromEntries(blocks.map((b, i) => [`b${i + 1}`, b])), block_order: blocks.map((_, i) => `b${i + 1}`) } : {}), settings });
  const make = {
    hero: () => [sec('st-hero', { style: heroStyle, heading: c.copy.heroHeading, text: c.copy.heroBody ?? '', label: c.copy.heroCta ?? '', link: 'shopify://collections/all', product: heroProducts[0] ?? '', asset: heroAsset.length && !heroCount ? 'st-hero.webp' : '', asset_alt: heroAsset.length ? c.copy.heroImageAlt : '' }, heroCount ? heroProducts.slice(0, heroCount).map((p) => ({ type: 'product', settings: { product: p } })) : [])],
    facts: () => (facts.length ? [sec('st-facts', {})] : []),
    categories: () => (cats.length > 1 ? [sec('st-categories', { style: d.categories, heading: words.categories, fill: true, limit: 8 }, cats.map((x) => ({ type: 'group', settings: { collection: x.slug, name: c.copy.categoryNames[x.slug] ?? '' } })))] : []),
    products: () => [sec('st-products', { heading: words.products, all: words.all, collection: 'all', style: d.featured, card: d.card, count: d.featured === 'feature' ? 5 : 8 })],
    story: () => stories.map((x, i) => sec('st-story', { heading: x.heading, text: x.text, label: x.label, link: toLink(x.link), product: x.product, side: i % 2 ? 'right' : 'left', strong: !!x.strong, inset: inset && !x.strong }, x.points.map((t) => ({ type: 'point', settings: { text: t } })))),
    look: () => (c.copy.lookbook.length > 2 ? [sec('st-look', {}, c.copy.lookbook.slice(0, 3).map((x) => ({ type: 'look', settings: { product: x.slug, caption: x.caption } })))] : []),
    colors: () => (c.copy.colors.length > 2 ? [sec('st-colors', { heading: c.copy.colorsHeading ?? '' }, c.copy.colors.map((x) => ({ type: 'color', settings: { name: x.name, color: x.hex, link: toLink(x.href) } })))] : []),
    values: () => (c.copy.values.length ? [sec('st-values', {}, c.copy.values.slice(0, 4).map((x) => ({ type: 'value', settings: { icon: iconNames.includes(x.icon) ? x.icon : 'check', heading: x.title, text: x.body } })))] : []),
    faq: () => (c.copy.faq.length ? [sec('st-faq', { heading: words.questions }, c.copy.faq.slice(0, 6).map((f) => ({ type: 'question', settings: { question: f.q, answer: f.a } })))] : []),
  };
  const home = order.flatMap((x) => make[x]?.() ?? []);
  put('templates/index.json', JSON.stringify({ sections: Object.fromEntries(home.map((x, i) => [`s${i + 1}`, x])), order: home.map((_, i) => `s${i + 1}`) }, null, 2));
  put('templates/product.json', JSON.stringify({ sections: { main: { type: 'pp-product', settings: Object.fromEntries(sizeCharts(c).slice(0, 4).map((x, i) => [`chart_${i + 1}`, x.html])) } }, order: ['main'] }, null, 2));
  const head = parse('sections/header-group.json');
  for (const x of Object.values(head.sections)) {
    if (x.type === 'announcement-bar') { x.settings = { ...x.settings, color_scheme: 'scheme-3', show_line_separator: false }; if (c.announcement) for (const b of Object.values(x.blocks ?? {})) b.settings.text = c.announcement; else x.disabled = true; }
    if (isDawn && x.type === 'header') x.settings = { ...x.settings, color_scheme: d.header === 'bar' ? 'scheme-3' : 'scheme-1', menu_color_scheme: 'scheme-1', logo_position: { center: 'middle-center', stacked: 'top-center' }[d.header] ?? 'middle-left', sticky_header_type: 'always', show_line_separator: true, padding_top: 12, padding_bottom: 12, margin_bottom: 0 };
    if (x.type === 'header-announcements') { x.settings = { ...x.settings, background_color: '{{ settings.color_palette.foreground }}', divider_width: 0, 'padding-block-start': 8, 'padding-block-end': 8 }; if (c.announcement) for (const b of Object.values(x.blocks ?? {})) b.settings = { ...b.settings, text: c.announcement, font: 'var(--font-body--family)', font_size: '0.875rem' }; else x.disabled = true; }
    if (horizon && x.type === 'header') {
      x.settings = { ...x.settings, logo_position: ['center', 'stacked'].includes(d.header) ? 'center' : 'left', menu_position: d.header === 'stacked' ? 'center' : 'left', menu_row: ['stacked', 'search'].includes(d.header) ? 'bottom' : 'top', show_country: false, show_language: false, enable_sticky_header: 'always', divider_width: 1, divider_color: '{{ settings.color_palette.color3 }}', ...(d.header === 'bar' ? { background_color_top: '{{ settings.color_palette.foreground }}', text_color_top: '{{ settings.color_palette.background }}' } : {}) };
      const m = Object.values(x.blocks ?? {}).find((b) => b.type === '_header-menu'); if (m) m.settings = { ...m.settings, menu: 'main-menu', menu_style: 'text', type_font_primary_size: '1rem' };
    }
  }
  put('sections/header-group.json', JSON.stringify(head, null, 2));
  put('sections/footer-group.json', JSON.stringify({ name: 't:sections.footer.name', type: 'footer', sections: { footer: sec('st-footer', { light: d.footer !== 'statement', style: d.footer }, footerLinks.map(([heading, l], i) => ({ type: 'links', settings: { heading, fill: i === 0, limit: 5, links: (i ? l : l.slice(Math.min(5, allCats.length))).map(([t, h]) => `<li><a href="${h}">${esc(t)}</a></li>`).join('') } }))) }, order: ['footer'] }, null, 2));
  const files = walk(out); zip(`${root}theme/store-design-shopify.zip`, files.map((f) => [f, readFileSync(`${out}/${f}`)]));
  for (const p of pages) { mkdirSync(`${root}theme/pages`, { recursive: true }); writeFileSync(`${root}theme/pages/${p.slug}.html`, p.html); }
  console.log(`BUILT ${code}  theme/store-design-shopify.zip (${files.length} files) and theme/pages (${pages.length} pages). Next: docs/shopify-dawn.md`);
} else {
  const P = 'store-design', paymentFiles = {};
  // One change under "Store design" reaches every page: the pages hold the detail as a shortcode, not as text.
  const live = (html) => [[tel, '[st_phone]'], [mail, '[st_email]'], [k.address && esc(k.address), '[st_address]'], [k.hours && hourLines(k.hours).map(esc).join('<br>'), '[st_hours]']].reduce((t, [from, to]) => (from ? t.replaceAll(from, to) : t), html);
  const width = (t) => t.replaceAll('1376px', 'var(--st-width, 1376px)');
  const map = Object.fromEntries([...readFileSync(`${root}src/lib/payments.ts`, 'utf8').matchAll(/(?:'([^']+)'|(\w+)): '(\w+)'/g)].map((m) => [m[1] ?? m[2], m[3]]));
  for (const p of c.payments) if (map[p.toLowerCase()]) paymentFiles[p] = `${map[p.toLowerCase()]}.svg`;
  for (const f of readdirSync(`${root}kit/wordpress`)) if (/\.(php|js)$/.test(f)) put(`${P}/${f}`, read(`wordpress/${f}`));
  put(`${P}/page.css`, width(css('design/page.css', 'design/breakout.css', 'wordpress/woo.css'))); put(`${P}/page.js`, `${read('design/page.js')}\n${read('design/care.js')}`); put(`${P}/tone.js`, read('design/tone.js'));
  put(`${P}/store.css`, `${fontCss.join('\n')}\n${`${read('wordpress/theme.css').replaceAll('86rem', 'var(--st-width, 1376px)')}\n${read('wordpress/checkout.css')}`.replace(/VAR_([A-Z]+)/g, (m, x) => { const now = { BODY: fam(d.fonts.body), DISPLAY: fam(d.fonts.display), WEIGHT: d.displayWeight, TRACKING: d.displayTracking, CASE: d.displayCase, LINE: v.line, INK: v.ink, BG: v.bg, SURFACE: v.surface, ACCENT: v.accent, ACCENTINK: v.accentInk, HEAD: d.header === 'bar' ? v.ink : v.bg, HEADINK: d.header === 'bar' ? v.bg : v.ink, MUTED: v.muted, RADIUS: d.radius }[x], name = { BODY: 'body', DISPLAY: 'display', LINE: 'line', INK: 'ink', BG: 'bg', SURFACE: 'surface', ACCENT: 'accent', ACCENTINK: 'accent-ink', HEAD: 'head', HEADINK: 'head-ink', MUTED: 'muted', RADIUS: 'radius' }[x]; return now === undefined ? m : name ? `var(--st-${name}, ${now})` : now; })}\n${width(css('design/store.css', 'design/breakout.css'))}`);
  for (const [f, src] of [...fontFiles, ...heroAsset]) cpSync(src, `${out}/${P}/${f}`);
  put(`${P}/design.json`, JSON.stringify({
    build: code, hold: hold(), name: c.name, announcement: c.announcement ?? '', shipsFrom: c.shipping.shipsFrom ?? '', sizeCharts: sizeCharts(c).map((x) => ({ match: x.match, html: x.html })), description: c.description ?? c.copy.heroBody ?? '', categoryIntros: c.copy.categoryIntros ?? {}, layout: d.product, facts, contact: { phone: k.phone ?? '', email: k.email ?? '', address: k.address ?? '', hours: hourLines(k.hours).join('\n'), legal: c.legalName ?? '' }, words, sizeGuideHeadings, paymentFiles, colors: v, radius: d.radius, announcement: c.announcement, bar: d.header === 'bar',
    dark, styles: { categories: d.categories, products: d.featured, card: d.card, inset }, lookbook: c.copy.lookbook.slice(0, 3), colorLinks: c.copy.colors.length > 2 ? c.copy.colors.map((x) => ({ ...x, href: toLink(x.href) })) : [], colorsHeading: c.copy.colorsHeading ?? '', valuesList: c.copy.values.slice(0, 4).map((x) => ({ title: x.title, body: x.body, svg: lucide(x.icon) })),
    home: order, hero: { style: heroStyle, heading: c.copy.heroHeading, text: c.copy.heroBody ?? '', label: c.copy.heroCta ?? '', link: links.shop, products: heroProducts, asset: heroAsset.length ? 'st-hero.webp' : '', assetAlt: c.copy.heroImageAlt ?? '' },
    categories: cats.map((x) => ({ slug: x.slug, name: c.copy.categoryNames[x.slug] ?? '' })), stories: stories.map((x) => ({ ...x, link: toLink(x.link) })), faq: c.copy.faq.slice(0, 6), featured: c.copy.featuredProducts ?? [],
    footer: { about: footerLine(c), style: d.footer, ask: d.footer === 'help' ? ask : '', light: d.footer !== 'statement', address, owner: c.legalName ?? c.name, links: footerLinks }, pages: pages.map((p) => ({ ...p, html: live(p.html) })),
  }, null, 2));
  cpSync(`${root}kit/icons`, `${out}/${P}/icons`, { recursive: true, filter: (f) => !/icons.niche/.test(f) }); cpSync(`${root}public/payments`, `${out}/${P}/payments`, { recursive: true });
  zip(`${root}theme/store-design-wordpress.zip`, walk(`${out}/${P}`).map((f) => [`${P}/${f}`, readFileSync(`${out}/${P}/${f}`)]));
  hold().forEach((x) => console.log(`NOT TO BE PUBLISHED YET  ${x}`));
  console.log(`BUILT ${code}  theme/store-design-wordpress.zip. Next: docs/wordpress-flatsome.md`);
}

// Plain browser script. verify:ui runs it by itself. Without Playwright, run it in your own browser's console on the home page
// (once in a phone-sized window, once desktop) and save the two results as described in docs/score.md.
(async () => {
  const seen = (e) => e.checkVisibility?.() ?? true, box = (e) => e.getBoundingClientRect();
  scrollTo(0, 0); await new Promise((r) => setTimeout(r, 300));
  const vw = innerWidth, vh = innerHeight;
  const cover = [...document.querySelectorAll('main img, .st img')].filter(seen).reduce((n, i) => { const b = box(i); return n + Math.max(0, Math.min(b.right, vw) - Math.max(b.left, 0)) * Math.max(0, Math.min(b.bottom, vh) - Math.max(b.top, 0)); }, 0) / (vw * vh);
  const h1 = document.querySelector('main h1, .st h1') ?? document.querySelector('h1');
  const type = h1 ? parseFloat(getComputedStyle(h1).fontSize) / parseFloat(getComputedStyle(document.body).fontSize) : 0;
  for (let y = 0; y < document.body.scrollHeight; y += 700) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); }
  await new Promise((r) => setTimeout(r, 500)); scrollTo(0, 0);
  const photos = [...document.querySelectorAll('main img')].filter((i) => seen(i) && i.naturalWidth && !/\/payments\//.test(i.src));
  const soft = photos.filter((i) => !/\.svg/.test(i.currentSrc) && i.naturalWidth < box(i).width * 0.95).map((i) => `${i.currentSrc.split('/').pop()} ${i.naturalWidth}px shown at ${Math.round(box(i).width)}px`);
  const sections = [...document.querySelectorAll('main > section, .st')].filter((e) => seen(e) && !e.closest('footer, [role=contentinfo], .st .st'));
  const shape = (s) => { const im = [...s.querySelectorAll('img')].filter((i) => seen(i) && i.naturalWidth); const big = im.length ? Math.max(...im.map((i) => box(i).width)) / vw : 0; const wide = im.length ? [...new Set(im.map((i) => Math.round((box(i).width / vw) * 8)))].length : 0; return [im.length > 6 ? 'many' : im.length, Math.round(big * 6), wide, getComputedStyle(s).backgroundColor].join('/'); };
  const where = new Map();
  sections.forEach((s, i) => new Set([...s.querySelectorAll('a[href*="/products/"], a[href*="/product/"]')].map((a) => new URL(a.href).pathname)).forEach((h) => where.set(h, [...(where.get(h) ?? []), i])));
  // Card names and prices belong together. A hole between them means a stretched row.
  const holes = [...document.querySelectorAll('main article')].filter(seen).flatMap((a) => { const h = a.querySelector('h2, h3'), p = h?.nextElementSibling; if (!p) return []; const line = parseFloat(getComputedStyle(h).lineHeight) || 24, gap = box(p).top - box(h).bottom; return gap > line * 2.5 ? [`${h.textContent.trim().slice(0, 40)}: ${Math.round(gap)}px`] : []; });
  await document.fonts.ready;
  const loaded = new Set([...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family.replace(/["']/g, '')));
  const first = (e) => getComputedStyle(e).fontFamily.split(',')[0].replace(/["']/g, '').trim();
  const missingFonts = [...new Set([h1, document.body].filter(Boolean).map(first))].filter((f) => !loaded.has(f));
  const nav = performance.getEntriesByType('navigation')[0];
  const observed = (t) => new Promise((r) => { const all = []; try { const o = new PerformanceObserver((l) => all.push(...l.getEntries())); o.observe({ type: t, buffered: true }); setTimeout(() => { o.disconnect(); r(all); }, 200); } catch { r([]); } });
  const lcp = (await observed('largest-contentful-paint')).at(-1)?.startTime ?? null, cls = (await observed('layout-shift')).filter((e) => !e.hadRecentInput).reduce((n, e) => n + e.value, 0);
  return {
    width: vw, firstScreenPhotos: +cover.toFixed(2), headingRatio: +type.toFixed(1), softPhotos: soft, sections: sections.length, shapes: new Set(sections.map(shape)).size,
    holes, missingFonts,
    repeated: [...where].filter(([, s]) => s.length > 1).map(([h]) => h), broken: [...document.images].filter((i) => i.complete && !i.naturalWidth && seen(i)).length,
    sideways: document.documentElement.scrollWidth - innerWidth, serverMs: nav ? Math.round(nav.responseStart) : null, lcpMs: lcp && Math.round(lcp), cls: +cls.toFixed(3),
  };
})();

/** Runs in the page: text that is hard to read against the plain color behind it. */
export const faintText = () => {
  const ctx = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
  const rgba = (c) => { ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = c; ctx.fillRect(0, 0, 1, 1); return [...ctx.getImageData(0, 0, 1, 1).data]; };
  const lum = (c) => c.slice(0, 3).map((v) => v / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((n, v, i) => n + v * [0.2126, 0.7152, 0.0722][i], 0);
  const out = [];
  for (const e of document.querySelectorAll('body *')) {
    if (![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) || !e.checkVisibility() || e.closest('.sr-only, .screen-reader-text, .visually-hidden, .pp-dash, .pp-hidden, :disabled, .disabled, [aria-disabled=true], [data-off], .is-off, #wpadminbar')) continue;
    let b = e; while (b && rgba(getComputedStyle(b).backgroundColor)[3] < 255) b = b.parentElement;
    const cs = getComputedStyle(e), [x, y] = [lum(rgba(cs.color)), lum(rgba(b ? getComputedStyle(b).backgroundColor : '#fff'))].sort((m, n) => n - m);
    const big = parseFloat(cs.fontSize) >= 24, ratio = (x + 0.05) / (y + 0.05);
    if (ratio < (big ? 3 : 4.5)) out.push(`"${e.textContent.trim().slice(0, 30)}" has contrast ${ratio.toFixed(1)}`);
  }
  return [...new Set(out)].slice(0, 5);
};

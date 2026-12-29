// Reads the background color of a product photo in the browser: "#rrggbb" when it is even, "white", "~#rrggbb" for a busy photo.
// Used where the server cannot do it (Shopify). Answers are remembered for the visit.
window.readTone = (img, use) => {
  const name = `pp-tone:${(img.src || '').split('?')[0].split('/').pop()}`;
  try { const known = sessionStorage.getItem(name); if (known !== null) return use(known); } catch { /* private mode */ }
  const small = new Image(); small.crossOrigin = 'anonymous';
  small.onload = () => {
    try {
      const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = 40; x.drawImage(small, 0, 0, 40, 40);
      const d = x.getImageData(0, 0, 40, 40).data, at = [], px = (a, b) => at.push([...d.slice((b * 40 + a) * 4, (b * 40 + a) * 4 + 4)]);
      for (let i = 1; i < 39; i++) { px(i, 1); if (i < 30) { px(1, i); px(38, i); } }
      const mean = [0, 1, 2, 3].map((k) => at.reduce((n, v) => n + v[k], 0) / at.length);
      const off = Math.sqrt(at.reduce((n, v) => n + (v[0] - mean[0]) ** 2 + (v[1] - mean[1]) ** 2 + (v[2] - mean[2]) ** 2, 0) / at.length / 3);
      const t = mean[3] < 250 ? '' : off <= 13 && Math.min(mean[0], mean[1], mean[2]) > 246 ? 'white' : `${off > 13 ? '~' : ''}#${mean.slice(0, 3).map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;
      try { sessionStorage.setItem(name, t); } catch { /* private mode */ }
      use(t);
    } catch { /* the photo server does not allow reading */ }
  };
  small.src = /\/cdn\/shop\/|cdn\.shopify\.com/.test(img.src) ? img.src.replace(/([?&])width=\d+/, '$1width=60') : img.currentSrc || img.src;
};
document.querySelectorAll('.st-photo:not([data-tone]) > img').forEach((img) => window.readTone(img, (t) => {
  const box = img.parentElement; box.dataset.tone = t;
  if (t === 'white') box.classList.add('is-white'); else if (t) box.style.setProperty('--pp-tone', t.replace('~', ''));
}));
{ const edge = () => document.querySelectorAll('.st').forEach((e) => e.style.setProperty('--pp-bar-width', `${innerWidth - document.documentElement.clientWidth}px`)); edge(); addEventListener('resize', edge); }

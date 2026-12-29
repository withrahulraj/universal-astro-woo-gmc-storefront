// Product page behaviour, shared by every platform. Everything works without it except the size-guide window and the phone buy bar.
document.querySelectorAll('.pp').forEach((root) => {
  if (root.dataset.ready) return;
  root.dataset.ready = '1';
  const $ = (s) => root.querySelector(s), $$ = (s) => [...root.querySelectorAll(s)];
  const wide = matchMedia('(min-width: 62rem)');
  const edge = () => root.style.setProperty('--pp-bar-width', `${innerWidth - document.documentElement.clientWidth}px`);
  edge(); addEventListener('resize', edge);

  // Photos
  const rail = $('.pp-photos'), photos = $$('.pp-photo'), count = $('[data-pp-count]'), thumbs = $$('[data-pp-thumb]');
  const mark = (i) => {
    photos.forEach((p, n) => p.classList.toggle('is-active', n === i));
    thumbs.forEach((t, n) => t.setAttribute('aria-current', String(n === i)));
    if (count) count.textContent = `${i + 1} / ${photos.length}`;
  };
  const show = (i) => {
    if (!photos[i]) return;
    mark(i);
    if (!wide.matches) rail.scrollTo({ left: photos[i].offsetLeft - photos[0].offsetLeft, behavior: 'instant' });
    else if (root.dataset.gallery !== 'thumbs' && photos[i].getBoundingClientRect().top < 0) photos[i].scrollIntoView({ block: 'nearest' });
  };
  const key = (u) => (u || '').split('?')[0].split('/').pop().replace(/-\d+x\d+(?=\.\w+$)/, '').replace(/-scaled(?=\.\w+$)/, '');
  const showImage = (src, full) => {
    if (!src) return;
    const i = photos.findIndex((p) => key(p.querySelector('img')?.src) === key(src) || p.dataset.key === key(src));
    if (i >= 0) return show(i);
    const img = photos[0]?.querySelector('img');
    if (img) { img.removeAttribute('srcset'); img.src = full || src; show(0); }
  };
  if (photos.length) mark(0);
  thumbs.forEach((t, i) => t.addEventListener('click', () => show(i)));
  rail?.addEventListener('scroll', () => {
    if (wide.matches || photos.length < 2) return;
    const step = photos[1].offsetLeft - photos[0].offsetLeft;
    mark(rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 4 ? photos.length - 1 : Math.min(photos.length - 1, Math.round(rail.scrollLeft / step)));
  }, { passive: true });

  // The background of a photo. Shopify has no color reading on the server, so it is read here once per photo and remembered.
  const tone = (box) => {
    const img = box.querySelector('img');
    if (!img || box.dataset.tone !== undefined) return;
    const use = (t) => { box.dataset.tone = t; if (t === 'white') box.classList.add('is-white'); else if (t) { box.classList.add(t[0] === '~' ? 'is-busy' : 'is-flat'); box.style.setProperty('--pp-tone', t.replace('~', '')); } if (t[0] === '#' && box === photos[0]) tint(t); };
    window.readTone?.(img, use);
  };
  const light = (hex) => [1, 3, 5].reduce((n, i, k) => n + (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2 * [0.2126, 0.7152, 0.0722][k], 0);
  const tint = (t) => { if (light(t) > 0.5) document.querySelectorAll('.pp').forEach((p) => { p.dataset.tint = ''; p.style.setProperty('--pp-tint', t); }); };
  photos.forEach(tone);

  // Look closely: the photo on the whole screen, a second tap brings it nearer
  if (photos.some((p) => p.querySelector('img'))) {
    const view = document.createElement('dialog'), say = root.dataset.zoom || 'Look closely';
    view.className = 'pp-view'; view.setAttribute('aria-label', say);
    view.innerHTML = `<figure><img alt=""></figure><nav>${photos.length > 1 ? '<button type="button" data-go="-1" aria-label="Previous photo">‹</button><button type="button" data-go="1" aria-label="Next photo">›</button>' : ''}<button type="button" data-go="0" aria-label="Close">×</button></nav>`;
    root.append(view);
    let now = 0; const big = view.querySelector('img');
    const put = (i) => { now = (i + photos.length) % photos.length; const s = photos[now].querySelector('img'); if (!s) return; view.classList.remove('is-near'); const best = (s.srcset || '').split(',').map((x) => x.trim().split(/\s+/)).filter((x) => /w$/.test(x[1] || '')).sort((a, b) => parseInt(b[1]) - parseInt(a[1]))[0]; big.src = best?.[0] || s.src; big.alt = s.alt; };
    const open = (i) => { put(i); view.showModal(); };
    const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'pp-zoom'; btn.setAttribute('aria-label', say);
    btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4M11 8v6M8 11h6"/></svg>';
    btn.addEventListener('click', () => open(Math.max(0, photos.findIndex((p) => p.classList.contains('is-active')))));
    $('.pp-gallery').append(btn);
    photos.forEach((p, i) => p.addEventListener('click', () => open(i)));
    big.addEventListener('click', (e) => { const b = big.getBoundingClientRect(), x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height; if (view.classList.toggle('is-near')) { const f = big.parentElement; f.scrollTo(big.offsetWidth * x - f.clientWidth / 2, big.offsetHeight * y - f.clientHeight / 2); } });
    view.addEventListener('click', (e) => { const b = e.target.closest('[data-go]'); if (b) { if (b.dataset.go === '0') view.close(); else put(now + Number(b.dataset.go)); } else if (e.target.tagName === 'FIGURE') view.close(); });
    view.addEventListener('keydown', (e) => { if (photos.length > 1 && /^Arrow(Left|Right)$/.test(e.key)) put(now + (e.key === 'ArrowLeft' ? -1 : 1)); });
  }

  // Quantity
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-pp-step]');
    if (!b) return;
    const input = b.parentElement.querySelector('input'), max = Number(input.max) || 9999, min = Number(input.min) || 1;
    input.value = String(Math.min(max, Math.max(min, (Number(input.value) || min) + Number(b.dataset.ppStep))));
    input.dispatchEvent(new Event('change', { bubbles: true }));
  });

  // Size guide window
  const dialog = $('[data-pp-dialog]');
  $$('[data-pp-guide]').forEach((b) => b.addEventListener('click', () => dialog?.showModal()));
  dialog?.addEventListener('click', (e) => { if (e.target === dialog || e.target.closest('[data-pp-close]')) dialog.close(); });

  // The size drawn to scale. Only from numbers the store states: "76 x 27 inches" in the name or the specifications, or a length and a width.
  const toCm = { in: 2.54, cm: 1, mm: 0.1, ft: 30.48, m: 100 };
  const unit = (u) => (/^(in|"|″|”)/i.test(u) ? 'in' : /^(ft|feet|foot)/i.test(u) ? 'ft' : u.toLowerCase());
  const measure = () => {
    const U = '(inches|inch|in|"|″|”|cm|mm|feet|ft|m)(?![a-z])', N = '(\\d+(?:\\.\\d+)?)';
    const rows = $$('.pp-text tr, .pp-text li, .pp-text dl > div').map((x) => x.textContent.replace(/\s+/g, ' ').trim());
    const name = root.dataset.name || '';
    for (const t of [name, ...rows.filter((x) => /size|dimension|measure/i.test(x))]) {
      const m = t.match(new RegExp(`${N}\\s*(?:${U})?\\s*(?:x|×|by)\\s*${N}\\s*(?:${U})?(\\s*(?:x|×|by)\\s*\\d)?`, 'i'));
      if (m && !m[5] && (m[4] || m[2])) return { a: +m[1], b: +m[3], u: unit(m[4] || m[2]) };
    }
    const one = (w) => rows.map((x) => x.match(new RegExp(`^${w}\\s*:?\\s*${N}\\s*${U}`, 'i'))).find(Boolean);
    const l = one('(?:length|height)'), w = one('width');
    return l && w && !one('(?:depth|thickness)') && unit(l[2]) === unit(w[2]) ? { a: +l[1], b: +w[1], u: unit(l[2]) } : null;
  };
  const size = $('.pp-more') && root.dataset.scale !== 'off' ? measure() : null;
  if (size && size.a > 0 && size.b > 0) {
    const k = toCm[size.u], hi = Math.max(size.a, size.b), lo = Math.min(size.a, size.b), H = hi * k, W = lo * k;
    // Something everyone knows the size of: a person for large things, a bank card for small ones, a letter sheet between.
    const metric = size.u !== 'in' && size.u !== 'ft';
    const ref = H > 75 ? { w: 46, h: 170, t: metric ? 'a person 170 cm tall' : 'a person 5 ft 7 in tall', d: '<circle cx="23" cy="11.5" r="10.5"/><path d="M12 25h22a10 10 0 0 1 10 10v52a4.5 4.5 0 0 1-9 0V44h-1v121a5 5 0 0 1-10 0V96h-2v69a5 5 0 0 1-10 0V44h-1v43a4.5 4.5 0 0 1-9 0V35a10 10 0 0 1 10-10z"/>' }
      : H > 20 ? (metric ? { w: 21, h: 29.7, t: 'an A4 sheet of paper', d: '<rect width="21" height="29.7" rx=".3"/>' } : { w: 21.59, h: 27.94, t: 'a letter-size sheet of paper', d: '<rect width="21.590" height="27.940" rx=".3"/>' })
      : { w: 8.56, h: 5.4, t: 'a bank card', d: '<rect width="8.560" height="5.4" rx=".35"/>' };
    if (H < 600 && W > 0.5) {
      const top = Math.max(H, ref.h), gap = top * 0.12, f = top / 17, all = W + gap * 2.2 + ref.w, n = (x) => `${+x.toFixed(2)}`;
      const word = { in: 'in', ft: 'ft', cm: 'cm', mm: 'mm', m: 'm' }[size.u];
      const fig = document.createElement('figure'); fig.className = 'pp-scale';
      const h0 = top - H;
      fig.innerHTML = `<svg viewBox="${n(-f * 3.6)} ${n(-f * 0.4)} ${n(all + f * 4)} ${n(top + f * 2.4)}" role="img" aria-label="${hi} by ${lo} ${word}, drawn next to ${ref.t}" font-size="${n(f)}" fill="currentColor">
<rect x="0" y="${n(h0)}" width="${n(W)}" height="${n(H)}" fill="var(--pp-tint, var(--pp-surface))" stroke="currentColor" stroke-width="${n(top / 300)}"/>
<g stroke="currentColor" stroke-width="${n(top / 300)}"><path d="M${n(-f * 0.7)} ${n(h0)}V${n(top)}M${n(-f)} ${n(h0)}h${n(f * 0.6)}M${n(-f)} ${n(top)}h${n(f * 0.6)}M0 ${n(top + f * 0.7)}H${n(W)}M0 ${n(top + f * 0.4)}v${n(f * 0.6)}M${n(W)} ${n(top + f * 0.4)}v${n(f * 0.6)}"/></g>
<text x="${n(-f)}" y="${n(h0 + H / 2)}" text-anchor="middle" transform="rotate(-90 ${n(-f)} ${n(h0 + H / 2)})" dy="${n(-f * 0.35)}">${hi} ${word}</text><text x="${n(W / 2)}" y="${n(top + f * 1.85)}" text-anchor="middle">${lo} ${word}</text>
<g transform="translate(${n(W + gap * 2.2)} ${n(top - ref.h)})" opacity=".28">${ref.d}</g></svg><figcaption>Drawn to scale next to ${ref.t}.</figcaption>`;
      const part = $$('.pp-part').find((p) => /size|dimension|measure/i.test(p.querySelector('h2').textContent)) || $$('.pp-part').find((p) => /specification|detail/i.test(p.querySelector('h2').textContent));
      if (part) part.append(fig);
    }
  }

  // The part this kind of product is asked about most comes first
  const list = $$('.pp-part'), kind = root.dataset.name || '';
  const wanted = [[/\b(kit|set|bundle)\b/i, /in the box|included|contents/i], [/floor|tile|panel|wallpaper|faucet|shelf|lamp|light/i, /install|mount/i]].find(([a, b]) => a.test(kind) && list.some((p) => b.test(p.querySelector('h2').textContent)));
  if (wanted) { const p = list.find((x) => wanted[1].test(x.querySelector('h2').textContent)); if (p !== list[0]) { list[0].open = false; p.open = true; list[0].before(p); } }

  // Details: open on wide screens when the design shows them side by side
  const parts = $$('.pp-part'), first = parts.map((p) => p.open);
  const lay = () => { if (root.dataset.details === 'index') parts.forEach((p, i) => { p.open = wide.matches || first[i]; }); };
  lay(); wide.addEventListener('change', lay);
  $$('.pp-text table').forEach((t) => { if (!t.closest('.pp-scroll')) { const w = document.createElement('div'); w.className = 'pp-scroll'; t.replaceWith(w); w.append(t); } });

  // Height of a sticky header, so the buying column never slides under it
  const head = document.querySelector('header');
  if (head) { const h = [head, ...head.querySelectorAll('*')].find((x) => ['sticky', 'fixed'].includes(getComputedStyle(x).position)); root.style.setProperty('--pp-header', h ? `${Math.round(h.getBoundingClientRect().height)}px` : '0px'); }

  // Phone buy bar
  const bar = $('[data-pp-bar]'), main = $('[data-pp-add]');
  if (bar && main) {
    const end = document.querySelector('body > footer, footer, [role=contentinfo]');
    const place = () => { bar.hidden = !(main.getBoundingClientRect().bottom < 0 && (!end || end.getBoundingClientRect().top > innerHeight)); };
    addEventListener('scroll', place, { passive: true }); addEventListener('resize', place); place();
    bar.querySelector('button').addEventListener('click', () => { if (main.disabled || main.classList.contains('disabled')) main.scrollIntoView({ block: 'center' }); else main.click(); });
  }
  const setBar = (price, ok, label) => { if (!bar) return; if (price) bar.querySelector('[data-pp-bar-price]').textContent = price; const b = bar.querySelector('button'); b.disabled = !ok; if (label) b.textContent = label; };

  if ($('.pp-buy')) window.ProductPage = { root, showImage, setBar };

  // Options, for platforms that hand over the variants as JSON (Shopify, Astro)
  const data = $('[data-pp-variants]');
  if (!data) return;
  const variants = JSON.parse(data.textContent), text = { add: root.dataset.wordAdd, out: root.dataset.wordOut, in: root.dataset.wordIn, missing: root.dataset.wordMissing }, radios = $$('[data-pp-option]');
  const picked = () => { const o = []; radios.forEach((r) => { if (r.checked) o[Number(r.dataset.ppOption)] = r.value; }); return o; };
  const find = (o) => variants.find((v) => o.every((x, i) => x === undefined || v.options[i] === x));
  const paint = (first) => {
    const o = picked(), v = find(o);
    o.forEach((x, i) => { const n = $(`[data-pp-chosen="${i}"]`); if (n) n.textContent = x; });
    radios.forEach((r) => { const t = [...o]; t[Number(r.dataset.ppOption)] = r.value; const m = find(t); r.closest('.pp-pill').classList.toggle('is-off', !m || !m.available); });
    const label = !v ? text.missing : v.available ? text.add : text.out;
    main.disabled = !v?.available; (main.querySelector(':scope > span') || main).textContent = label;
    $$('[data-pp-buynow]').forEach((b) => { b.disabled = !v?.available; });
    const stock = $('[data-pp-stock]');
    if (stock) { stock.textContent = !v ? text.missing : v.available ? text.in : text.out; stock.classList.toggle('is-out', !v?.available); }
    setBar(v?.price, !!v?.available, v?.available ? text.add : label);
    if (!v) return;
    $$('[data-pp-id]').forEach((i) => { i.value = v.id; });
    $('[data-pp-price]').textContent = v.price;
    const was = $('[data-pp-was]'), save = $('[data-pp-save]'), unit = $('[data-pp-unit]');
    if (was) { was.textContent = v.was || ''; was.hidden = !v.was; }
    if (save) { save.textContent = v.save || ''; save.hidden = !v.save; }
    if (unit) { unit.textContent = v.unit || ''; unit.hidden = !v.unit; }
    if (first) return;
    showImage(v.image);
    const u = new URL(location); u.searchParams.set('variant', v.id); history.replaceState(null, '', u);
    root.dispatchEvent(new CustomEvent('pp:variant', { detail: v, bubbles: true }));
  };
  if (radios.length) { paint(true); radios.forEach((r) => r.addEventListener('change', () => paint(false))); }
});

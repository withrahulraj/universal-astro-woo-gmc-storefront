// Dresses WooCommerce's own form: buttons instead of menus, one price, photo of the chosen option.
jQuery(($) => {
  const page = window.ProductPage, root = page?.root;
  if (!root) return;
  const note = root.querySelector('[data-pp-note]'), say = (t) => { note.textContent = t; };

  // Plus and minus around the quantity
  root.querySelectorAll('form.cart .quantity').forEach((q) => {
    const input = q.querySelector('input.qty');
    if (!input || input.type === 'hidden' || q.closest('.pp-qty') || q.querySelector('button') || q.closest('.grouped_form')) return;
    const box = document.createElement('div'); box.className = 'pp-qty';
    const b = (n, label, text) => { const x = document.createElement('button'); x.type = 'button'; x.dataset.ppStep = n; x.setAttribute('aria-label', label); x.textContent = text; return x; };
    q.replaceWith(box); box.append(b(-1, 'Decrease quantity', '−'), q, b(1, 'Increase quantity', '+'));
  });
  root.querySelector('.single_add_to_cart_button')?.setAttribute('data-pp-add', '');

  // The review form is long, so it opens on request
  const reviews = document.querySelector('.pp-reviews'), formBox = reviews?.querySelector('#review_form_wrapper');
  if (formBox && !location.hash.includes('comment') && !location.hash.includes('review')) {
    const d = document.createElement('details'), s = document.createElement('summary');
    const title = formBox.querySelector('#reply-title, .comment-reply-title');
    d.className = 'pp-write'; s.className = 'pp-btn is-line'; s.textContent = (title?.textContent.split('“')[0].split('"')[0].trim() || 'Write a review').replace(/\s+to review$/i, ' to review this');
    formBox.before(d); d.append(s, formBox); if (title) title.hidden = true;
  }

  const form = root.querySelector('form.variations_form');
  if (form) {
    const $form = $(form), price = root.querySelector('[data-pp-price]'), start = price.innerHTML, barStart = root.querySelector('[data-pp-bar-price]')?.textContent;
    const selects = [...form.querySelectorAll('table.variations select')];
    // A swatch plugin already draws its own buttons: leave them alone.
    const foreign = form.querySelector('.variable-items-wrapper, .tawcvs-swatches, .cfvsw-swatches-container, .rtwpvs-wrapper, .variation_swatches, .wvs-style-squared');
    const drawn = [];
    selects.forEach((select) => {
      const options = [...select.options].filter((o) => o.value).map((o) => [o.value, o.textContent.trim()]);
      const label = form.querySelector(`label[for="${CSS.escape(select.id)}"]`), picked = document.createElement('span');
      if (foreign || !options.length || options.length > 24) return;
      picked.className = 'pp-picked'; label?.after(picked);
      const box = document.createElement('div'); box.className = 'pp-values'; box.setAttribute('role', 'group'); box.setAttribute('aria-label', label?.textContent.trim() || '');
      const pills = options.map(([value, text]) => {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'pp-pill'; b.textContent = text; b.dataset.value = value;
        b.addEventListener('click', () => {
          say('');
          // WooCommerce removes values that do not fit the other choices. Picking one of those starts over from it.
          if (![...select.options].some((o) => o.value === value)) { selects.forEach((s) => { if (s !== select) s.value = ''; }); $form.trigger('check_variations'); $(select).trigger('focusin'); }
          $(select).val(select.value === value && options.length > 1 ? '' : value) // The only choice cannot be taken back.
           .trigger('change');
        });
        box.append(b); return b;
      });
      select.classList.add('pp-hidden'); select.tabIndex = -1; select.setAttribute('aria-hidden', 'true'); select.after(box);
      drawn.push({ select, pills, picked, options });
    });
    const paint = () => drawn.forEach(({ select, pills, picked, options }) => {
      const free = new Set([...select.options].filter((o) => !o.disabled).map((o) => o.value));
      pills.forEach((b) => { b.setAttribute('aria-pressed', String(b.dataset.value === select.value)); b.classList.toggle('is-off', !free.has(b.dataset.value)); });
      picked.textContent = options.find((o) => o[0] === select.value)?.[1] || '';
    });
    $form.on('woocommerce_update_variation_values woocommerce_variation_has_changed reset_data change', () => setTimeout(paint, 0));
    $form.on('found_variation', (e, v) => {
      if (v.price_html) { const t = document.createElement('div'); t.innerHTML = v.price_html; price.innerHTML = (t.querySelector('.price') || t).innerHTML; }
      const now = price.querySelector('ins') || price;
      page.setBar(now.textContent.trim(), true);
      if (v.image?.src) page.showImage(v.image.full_src || v.image.src, v.image.full_src);
    });
    $form.on('reset_data', () => { price.innerHTML = start; page.setBar(barStart, true); });
    // An option with one value needs no click.
    selects.forEach((s) => { const o = [...s.options].filter((x) => x.value); if (o.length === 1 && !s.value) $(s).val(o[0].value).trigger('change'); });
    paint();
    // Say what is missing, in place of a browser alert.
    form.addEventListener('click', (e) => {
      const b = e.target.closest('.single_add_to_cart_button, [data-pp-buynow]');
      if (!b) return;
      const open = selects.filter((s) => !s.value), main = form.querySelector('.single_add_to_cart_button');
      if (!open.length && !main.classList.contains('wc-variation-is-unavailable')) return;
      e.preventDefault(); e.stopImmediatePropagation();
      if (open.length) {
        say(`${root.dataset.choose} ${open.map((s) => form.querySelector(`label[for="${CSS.escape(s.id)}"]`)?.textContent.trim()).join(', ')}`);
        const target = open[0].closest('tr'); target.scrollIntoView({ block: 'center' }); target.querySelector('.pp-pill, select')?.focus({ preventScroll: true });
      }
    }, true);
  }
});

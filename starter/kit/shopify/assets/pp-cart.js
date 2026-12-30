// Adds to the cart in every theme that is not Dawn, with Shopify's own "standard actions": the theme updates its cart and opens its drawer itself.
// Without them the form is sent the ordinary way and the buyer lands on the cart page. Nothing here knows the inside of the theme.
document.querySelectorAll('.pp [data-pp-actions] form').forEach((form) => {
  const button = form.querySelector('[data-pp-add]'), note = form.querySelector('.pp-note');
  const say = (text) => { if (!note) return; note.textContent = text ?? ''; note.hidden = !text; };
  form.addEventListener('submit', async (e) => {
    const act = window.Shopify?.actions; if (!act?.updateCart || e.submitter?.closest?.('.shopify-payment-button')) return;
    e.preventDefault(); say(''); button?.setAttribute('aria-busy', 'true'); button?.classList.add('loading');
    try {
      const id = form.elements.id.value, quantity = Math.max(1, Number(form.elements.quantity?.value) || 1);
      const { userErrors, warnings } = await act.updateCart({ lines: [{ merchandiseId: `gid://shopify/ProductVariant/${id}`, quantity }] });
      if (userErrors?.length) say(userErrors[0].message); else { if (warnings?.length) say(warnings[0].message); await act.openCart?.(); }
    } catch { form.submit(); } finally { button?.removeAttribute('aria-busy'); button?.classList.remove('loading'); }
  });
});

// The information pages of a store, written from the owner's facts in store.config.json.
// One source for all three outputs: the Astro storefront, Shopify (Dawn) and WordPress (Flatsome). Format rules: docs/policy-format.md
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const slugify = (t) => t.toLowerCase().replace(/&\w+;/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
/** "Wednesday to Friday 11 AM to 7 PM, Saturday and Sunday 11 AM to 6 PM, closed Monday" as one line for each group of days. */
export const hourLines = (h) => String(h ?? '').split(/[;,]\s*(?=(?:and\s+)?(?:mon|tue|wed|thu|fri|sat|sun|closed|open|daily|weekdays|weekends)\w*)/i).map((x) => x.replace(/^and\s+/i, '').trim()).filter(Boolean).map((x) => x[0].toUpperCase() + x.slice(1));
export const days = (r) => (!r ? null : r.min === r.max ? `${r.min} business ${r.min === 1 ? 'day' : 'days'}` : `${r.min}–${r.max} business days`);

/** Page addresses per platform. */
export const LINKS = {
  astro: { shipping: '/policies/shipping', returns: '/policies/returns', payment: '/policies/payment', privacy: '/policies/privacy', terms: '/policies/terms', contact: '/contact', track: '/track', faq: '/faq', about: '/about', shop: '/shop', sizes: '/size-guide' },
  shopify: { shipping: '/policies/shipping-policy', returns: '/policies/refund-policy', payment: '/pages/payment-policy', privacy: '/policies/privacy-policy', terms: '/policies/terms-of-service', contact: '/pages/contact', track: '/pages/track-your-order', faq: '/pages/faq', about: '/pages/about', shop: '/collections/all', sizes: '/pages/size-guide' },
  wordpress: { shipping: '/shipping-policy/', returns: '/returns-and-refunds/', payment: '/payment-policy/', privacy: '/privacy-policy/', terms: '/terms-of-service/', contact: '/contact/', track: '/track-your-order/', faq: '/faq/', about: '/about/', shop: '/shop/', sizes: '/size-guide/' },
};
export const TRACKERS = {
  usps: ['USPS', 'https://tools.usps.com/go/TrackConfirmAction'], ups: ['UPS', 'https://www.ups.com/track'], fedex: ['FedEx', 'https://www.fedex.com/fedextrack/'], dhl: ['DHL', 'https://www.dhl.com/global-en/home/tracking.html'],
  royalmail: ['Royal Mail', 'https://www.royalmail.com/track-your-item'], canadapost: ['Canada Post', 'https://www.canadapost-postescanada.ca/track-reperage/en'], auspost: ['Australia Post', 'https://auspost.com.au/mypost/track/'], '17track': ['17TRACK', 'https://www.17track.net/en'],
};

const p = (...t) => t.filter(Boolean).map((x) => `<p>${x}</p>`).join('');
const ul = (items) => `<ul>${items.filter(Boolean).map((x) => `<li>${x}</li>`).join('')}</ul>`;
const ol = (items) => `<ol>${items.filter(Boolean).map((x) => `<li>${x}</li>`).join('')}</ol>`;
const table = (rows) => `<table><tbody>${rows.filter(Boolean).map(([a, b]) => `<tr><th scope="row">${a}</th><td>${b}</td></tr>`).join('')}</tbody></table>`;
const link = (href, text) => `<a href="${href}">${text}</a>`;

/** One line in the footer that says what is sold here. The description when it is short enough, otherwise the tagline. */
export const footerLine = (store) => { const d = (store.description ?? '').trim(); return d && d.split(/\s+/).length <= 28 ? d : store.tagline ?? ''; };
/** Size charts the owner or the maker gave (copy.sizeCharts), as HTML. One chart serves every product whose name or category holds one of its words. */
export const sizeCharts = (store) => (store.copy.sizeCharts ?? []).map((c) => ({
  title: c.title, match: c.match ?? [], id: slugify(c.title),
  html: `<div class="st-scroll"><table><thead><tr>${c.columns.map((x) => `<th scope="col">${esc(x)}</th>`).join('')}</tr></thead><tbody>${c.rows.map((r) => `<tr>${r.map((x, i) => (i ? `<td>${esc(x)}</td>` : `<th scope="row">${esc(x)}</th>`)).join('')}</tr>`).join('')}</tbody></table></div>${c.note ? `<p>${esc(c.note)}</p>` : ''}`,
}));
// One answer per topic: a question the store wrote itself replaces the automatic one, when it says the same numbers.
const TOPICS = [/where.*ship|ship.*(country|countries|outside|international)/i, /how long|when will|delivery time|arrive/i, /cost|free shipping|how much.*(ship|deliver)/i, /return|refund|send.*back/i, /\bpay\b|payment|card/i];
const topicOf = (q) => TOPICS.findIndex((t) => t.test(q)), digitsIn = (t) => String(t).replace(/<[^>]+>/g, '').match(/\d+/g) ?? [];

export function buildPages(store, links = LINKS.astro) {
  const { shipping: s, returns: r, contact: c, tracking: t = { carriers: [], statusUrl: null } } = store;
  const money = (n) => new Intl.NumberFormat(store.locale, { style: 'currency', currency: s.currency }).format(n);
  const the = (n) => (/^(United|Netherlands|Philippines|Bahamas|Czech Republic|Dominican Republic)/.test(n) ? `the ${n}` : n);
  const country = (code) => new Intl.DisplayNames([store.locale], { type: 'region' }).of(code) ?? code;
  const name = esc(store.name), who = esc(store.legalName ?? store.name), host = esc(new URL(store.siteUrl).host);
  const write = c.email ? link(`mailto:${esc(c.email)}`, esc(c.email)) : link(links.contact, 'our contact page');
  const list = (a) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a.at(-1)}`);
  const total = s.handlingDays && s.transitDays ? days({ min: s.handlingDays.min + s.transitDays.min, max: s.handlingDays.max + s.transitDays.max }) : null;
  const cost = s.flatRate === null ? null : s.flatRate === 0 || s.freeOver === 0 ? 'Free on every order' : s.freeOver !== null ? `${money(s.flatRate)}, free from ${money(s.freeOver)}` : `${money(s.flatRate)} per order`;
  const pays = r.returnShippingPaidBy && (r.returnShippingPaidBy === 'store' ? 'We pay' : 'You pay');
  const contact = ['Contact', table([[ 'Business', who ], c.address && ['Address', esc(c.address)], c.email && ['Email', write], c.phone && ['Phone', link(`tel:${c.phone.replace(/[^+\d]/g, '')}`, esc(c.phone))], c.hours && ['Hours', hourLines(c.hours).map(esc).join('<br>')]]) + (c.email || c.phone ? '' : p(`Write to us through ${link(links.contact, 'our contact page')}.`))];
  const make = (key, title, description, intro, short, sections) => ({
    key, title, description, intro, short: short.filter(Boolean),
    sections: sections.filter(Boolean).filter(([, html]) => html).map(([h, html]) => ({ id: slugify(h), title: h, html })),
  });

  const shipping = make('shipping', 'Shipping policy', `Where ${store.name} ships, how long handling and delivery take, what shipping costs, and what happens if a package is late or damaged.`,
    `This policy covers every order placed on ${host}.`,
    [s.countries.length && ['We ship to', esc(list(s.countries.map(country)))], cost && ['Cost', cost], total && ['Total delivery time', total], ['Tracking', 'Sent by email when the order leaves']],
    [
      s.countries.length && ['Where we ship', p(`We ship to ${esc(list(s.countries.map((x) => the(country(x)))))}.${s.shipsFrom ? ` Orders ship from ${esc(s.shipsFrom)}.` : ''}`, 'We cannot deliver to other countries at the moment.')],
      (s.handlingDays || s.transitDays) && ['Delivery time', table([s.handlingDays && ['Handling, before the order leaves', days(s.handlingDays)], s.transitDays && ['Transit, after it leaves', days(s.transitDays)], total && ['Total', total]]) + ul([s.cutoff ? `Orders placed before ${esc(s.cutoff)} start handling the same business day. Later orders start the next business day.` : 'Orders placed on weekends or public holidays start the next business day.', 'Business days are Monday to Friday, except public holidays.'])],
      cost && ['Shipping cost', table(s.flatRate === 0 || s.freeOver === 0 ? [['Every order', 'Free']] : s.freeOver !== null ? [[`Orders under ${money(s.freeOver)}`, money(s.flatRate)], [`Orders of ${money(s.freeOver)} or more`, 'Free']] : [['Every order', money(s.flatRate)]]) + p(`Checkout shows the full shipping cost before you pay.${s.taxNote ? ` ${esc(s.taxNote)}` : ''}`)],
      ['Order tracking', p(`We email the tracking number when the order leaves. Enter it on the ${link(links.track, 'tracking page')}.`)],
      ['Changing the delivery address', p('Contact us as soon as you notice a mistake. We can change the address until the order has left. After that, only the carrier may be able to help.')],
      ['Late, lost or damaged orders', ul(['<strong>Late:</strong> if the total time above has passed, send us your order number and we check with the carrier.', '<strong>Lost:</strong> if the carrier cannot find the package, we send a replacement or refund you.', '<strong>Damaged:</strong> send us a photo of the item and the packaging, and we send a replacement or refund you.'])],
      s.notes.length && ['More about shipping', p(...s.notes.map(esc))], contact,
    ]);

  const returns = make('returns', 'Returns and refunds', `How to return an item to ${store.name}: the return window, conditions, costs, exchanges, cancellations and when you get your refund.`,
    `This policy covers every order placed on ${host}.`,
    r.accepted === false ? [['Change of mind', 'All sales are final'], ['Damaged, faulty or wrong item', 'Replacement or full refund']]
      : [r.windowDays && ['Return window', `${r.windowDays} days after delivery`], pays && ['Return shipping, change of mind', pays], r.restockingFeePercent !== null && ['Restocking fee', r.restockingFeePercent ? `${r.restockingFeePercent}%` : 'None'], r.refundDays && ['Refund', `Within ${r.refundDays} business days of receiving the return`]],
    [
      r.accepted === false && ['Returns', p('All sales are final. We do not take items back because of a change of mind.', 'This does not limit your rights when an item arrives damaged, faulty or not as described, or any right the law gives you.')],
      ...(r.accepted && r.windowDays ? [
        ['Return window', p(`You can return an item for any reason, including a change of mind, within ${r.windowDays} days of the day it is delivered.`)],
        ['Condition of the item', p('The item must be:') + ul(['Unused', 'In its original packaging', 'Complete, with all its parts'])],
        r.nonReturnable && ['Items that cannot be returned', r.nonReturnable.length ? ul(r.nonReturnable.map(esc)) : p('There are no exceptions. Every item can be returned.')],
        ['How to return an item', ol([`${c.email ? `Email ${link(`mailto:${esc(c.email)}?subject=Return%20request`, esc(c.email))}` : link(links.contact, 'Contact us')} with your order number and the item you want to return.`, r.address ? `We confirm the return. Send the item to ${esc(r.address)}.` : 'We confirm the return and send you the return address.', 'Pack the item securely and include your order number.', 'Keep the receipt from the carrier until you have your refund.'])],
        (pays || r.restockingFeePercent !== null) && ['Return costs', table([pays && ['Return shipping, change of mind', pays], ['Return shipping, damaged, faulty or wrong item', 'We pay'], r.restockingFeePercent !== null && ['Restocking fee', r.restockingFeePercent ? `${r.restockingFeePercent}% of the item price` : 'None']])],
        r.refundDays && ['Refunds', p(`We refund your original payment method within ${r.refundDays} business days of receiving the return. Your bank may need a few more days to show it.`)],
        r.exchanges !== null && ['Exchanges', p(r.exchanges ? 'We exchange items for another size, color or product. Tell us what you would like when you ask for the return.' : 'We do not exchange items directly. Return the item for a refund and place a new order.')],
      ] : []),
      ['Damaged, faulty or wrong items', p('Contact us with your order number and a photo. We send a replacement or refund you in full, including shipping.')],
      r.cancelHours !== null && ['Cancelling an order', p(`${r.cancelHours ? `You can cancel for a full refund within ${r.cancelHours} hours of ordering, as long as the order has not left.` : 'You can cancel for a full refund until the order has left.'} After that, you can return it once it arrives.`)],
      r.notes.length && ['More about returns', p(...r.notes.map(esc))], contact,
    ]);

  const payment = make('payment', 'Payment policy', `Payment methods accepted by ${store.name}, when you are charged, and how prices, tax, card security and refunds work.`,
    'How paying works, from checkout to refund.',
    [store.payments.length && ['We accept', esc(list(store.payments))], ['Charged', 'Once, when you place the order'], ['Currency', esc(s.currency)]],
    [
      store.payments.length && ['Payment methods', ul(store.payments.map(esc))],
      ['When you are charged', p('You pay the full amount once, when you place the order. We do not sell subscriptions and never charge you again for the same order.')],
      ['Prices, tax and currency', p(`Prices are in ${esc(s.currency)}. Shipping and any tax that applies are added at checkout, where you see the full total before you pay.`)],
      ['Security', p('The checkout is encrypted. Our payment providers process your card. We do not see or keep your full card number.')],
      ['Declined payments', p('If a payment is declined, no order is created. You can:') + ul(['Check the card details and billing address', 'Try another payment method', 'Ask your bank'])],
      ['Refunds', p(`Refunds go to the payment method you used. See the ${link(links.returns, 'returns policy')}.`)], contact,
    ]);

  const privacy = make('privacy', 'Privacy policy', `What personal information ${store.name} collects, why, who receives it, and how to see, correct or delete it.`,
    `This policy explains what ${who} does with your information when you use ${host}.`,
    [['We collect', 'What an order and its delivery need'], ['We sell your information', 'No'], ['Your choice', 'Ask us to show, correct or delete it']],
    [
      ['What we collect', ul(['<strong>Order details</strong> you give at checkout: name, email, phone number, billing address and delivery address.', '<strong>Messages</strong> you send us.', '<strong>Technical information</strong> that a web server receives, such as IP address, browser type and the pages requested.'])],
      ['How we use it', ul(['To take payment, deliver your order and handle returns.', 'To answer your questions.', 'To prevent fraud, keep the store working and meet legal duties such as tax records.'])],
      ['Who receives it', p('We share only what is needed with the companies that:') + ul(['Process payments', 'Deliver orders', 'Host this store']) + p('We do not sell your personal information.')],
      ['Payments', p('Payments are handled by our payment providers on the checkout page. We do not store full card numbers.')],
      ['Cookies and browser storage', p(links === LINKS.astro ? 'This site keeps your cart in your browser’s storage. The checkout uses cookies that are needed to complete an order.' : 'This site uses cookies that are needed to keep your cart and complete an order.')],
      ['Your choices', p(`You can ask to see, correct or delete the personal information we hold about you. Write to ${write}.`)], contact,
    ]);

  const terms = make('terms', 'Terms of service', `The terms that apply when you order from ${store.name}: products, prices, orders, payment, delivery and your legal rights.`,
    `These terms apply to orders placed with ${who} through ${host}.`, [],
    [
      ['Products and prices', p(`Prices are shown in ${esc(s.currency)}. Taxes and shipping that apply are shown at checkout before you pay.`, 'If we find a mistake in a price or description after you order, we contact you before sending the order, and you can cancel for a full refund.')],
      ['Orders', p('We may decline or cancel an order if:') + ul(['An item is unavailable', 'A payment cannot be verified']) + p('If you have already paid, you get a full refund.')],
      store.payments.length && ['Payment', p(`We accept ${esc(list(store.payments))}. See the ${link(links.payment, 'payment policy')}.`)],
      ['Shipping and returns', ul([link(links.shipping, 'Shipping policy'), link(links.returns, 'Returns and refunds')])],
      ['Your legal rights', p('Nothing in these terms limits rights that consumer law gives you where you live.')], contact,
    ]);

  const own = store.copy.faq.map((f) => [f.q, esc(f.a)]);
  const auto = [
    s.countries.length && ['Where do you ship?', `We ship to ${esc(list(s.countries.map((x) => the(country(x)))))}. See the ${link(links.shipping, 'shipping policy')}.`],
    s.transitDays && ['How long does delivery take?', `${days(s.transitDays)}${s.handlingDays ? `, after ${days(s.handlingDays)} to prepare the order` : ''}.`],
    cost && ['What does shipping cost?', `${cost}.`],
    r.accepted !== null && ['Can I return an item?', r.accepted ? `Yes, within ${r.windowDays} days of delivery.${pays ? ` ${pays} for return shipping if you change your mind.` : ''} See ${link(links.returns, 'returns and refunds')}.` : 'All sales are final, except for damaged, faulty or wrong items.'],
    store.payments.length && ['How can I pay?', `${esc(list(store.payments))}.`],
  ].filter(Boolean).filter(([q, x]) => !own.some(([oq, oa]) => topicOf(oq) >= 0 && topicOf(oq) === topicOf(q) && digitsIn(x).every((n) => digitsIn(oa).includes(n))));
  const faqItems = [...own, ...auto], charts = sizeCharts(store);
  const faqGroups = [['Products', faqItems.filter(([q]) => topicOf(q) < 0)], ['Delivery, returns and payment', faqItems.filter(([q]) => topicOf(q) >= 0)]].filter(([, l]) => l.length);
  // What a reader wants to see about the store without reading a paragraph.
  const glance = [
    ['Business', who], c.address && ['Address', esc(c.address)], c.hours && ['Hours', hourLines(c.hours).map(esc).join('<br>')], s.shipsFrom && ['Orders ship from', esc(s.shipsFrom)],
    s.transitDays && ['Delivery', `${days(s.transitDays)}${s.handlingDays ? `, after ${days(s.handlingDays)} of handling` : ''}`], cost && ['Shipping cost', cost],
    r.accepted !== null && ['Returns', link(links.returns, r.accepted ? `Within ${r.windowDays} days of delivery` : 'All sales are final')],
  ].filter(Boolean);
  const carriers = (t.carriers ?? []).map((k) => TRACKERS[k]).filter(Boolean);
  const extra = [
    { key: 'about', title: `About ${store.name}`, html: p(...(store.copy.about.length ? store.copy.about : [store.description]).filter(Boolean).map(esc))
      + (store.categories?.length > 1 ? `<h2 id="what-we-sell">What we sell</h2>` + ul(store.categories.map((x) => link(x.href, esc(x.name)) + (x.text ? `: ${esc(x.text)}` : ''))) : '')
      + (glance.length > 2 ? `<h2 id="the-store-in-short">The store in short</h2>` + table(glance) : '')
      + `<h2 id="questions">Questions</h2>` + p(`${c.phone ? `Call ${link(`tel:${c.phone.replace(/[^+\d]/g, '')}`, esc(c.phone))} or write` : 'Write'} to ${write}. ${link(links.shop, 'See all products')}.`) },
    charts.length > 0 && { key: 'sizes', title: 'Size guide', html: p(store.copy.sizeIntro ? esc(store.copy.sizeIntro) : 'Measure yourself, then compare with the chart of your product.')
      + (store.copy.measure?.length ? `<h2 id="how-to-measure">How to measure</h2>` + ol(store.copy.measure.map(esc)) : '') + charts.map((x) => `<h2 id="${x.id}">${esc(x.title)}</h2>${x.html}`).join('')
      + `<h2 id="between-two-sizes">Between two sizes?</h2>` + p(`Write to ${write} with your measurements and the product name.${r.accepted ? ` You can also ${link(links.returns, 'return an item')} within ${r.windowDays} days.` : ''}`) },
    { key: 'contact', title: 'Contact us', html: p(c.replyTime ? `We answer within ${esc(c.replyTime)}. For a question about an order, include your order number.` : 'For a question about an order, include your order number.')
      + `<h2 id="quick-answers">Quick answers</h2>` + table([['Where is my order?', link(links.track, 'Track your order')], r.accepted !== null && ['Return or refund', link(links.returns, 'How to return an item')], ['Delivery time and cost', link(links.shipping, 'Shipping policy')], charts.length > 0 && ['Which size?', link(links.sizes, 'Size guide')], ['Sizes, materials, payment', link(links.faq, 'Questions and answers')]].filter(Boolean))
      + `<h2 id="write-or-call">Write or call</h2>` + contact[1] + (c.address ? p('Please do not send returns to this address before we have confirmed them.') : '') },
    { key: 'faq', title: 'Questions and answers', html: faqGroups.map(([h, l]) => (faqGroups.length > 1 ? `<h2 id="${slugify(h)}">${h}</h2>` : '') + l.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${a}</p></details>`).join('')).join('') + p(`Not here? Write to ${write}.`) },
    { key: 'track', title: 'Track your order', html: p('The tracking number is in your shipping email. Open the carrier’s own page and paste it there.') + (carriers.length ? ul(carriers.map(([n, u]) => `<a href="${u}" rel="noopener">Track with ${n}</a>`)) : '') + (t.statusUrl ? p(link(esc(t.statusUrl), 'Check your order status with your order number')) : '')
      + `<h2 id="what-to-expect">What to expect</h2>` + ol(['<strong>Order placed.</strong> You get a confirmation email with your order number.', `<strong>Order sent.</strong> ${s.handlingDays ? `We hand it to the carrier within ${days(s.handlingDays)} and email the tracking number.` : 'We email the tracking number when it leaves.'} A new number can take a day to show its first scan.`, s.transitDays && `<strong>On its way.</strong> Delivery takes ${days(s.transitDays)} after that.`]) + `<h2 id="something-wrong">Something wrong?</h2>` + p(`Nothing has moved for several days, or the package says delivered and is not there? Write to ${write} with your order number.`) },
  ].filter(Boolean);
  return { policies: { shipping, returns, payment, privacy, terms }, extra, faqItems, faqGroups };
}

/** One policy as HTML: date, one-line purpose, the short answer, jump links, then the sections. */
export function policyHtml(page, updated) {
  return [
    updated ? `<p><small>Last updated ${esc(updated)}</small></p>` : '', `<p>${page.intro}</p>`,
    page.short.length ? `<h2 id="in-short">In short</h2>${table(page.short)}` : '',
    page.sections.length > 4 ? `<nav aria-label="On this page"><p><strong>On this page</strong></p><ul>${page.sections.map((x) => `<li><a href="#${x.id}">${x.title}</a></li>`).join('')}</ul></nav>` : '',
    ...page.sections.map((x) => `<h2 id="${x.id}">${x.title}</h2>${x.html}`),
  ].filter(Boolean).join('\n');
}

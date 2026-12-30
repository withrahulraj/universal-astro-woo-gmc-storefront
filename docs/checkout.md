# When the checkout is slow, broken or ugly

First: `npm run verify:checkout -- https://STORE --quick` (seconds), then without `--quick` (opens it on phone and desktop). Then look at `.screens/phone-checkout.png` **and** the desktop one.

## It loads forever

| The test says or you see | Cause | Repair |
|---|---|---|
| Two spellings of the address | The store runs on `store.com`, WordPress on `www.store.com` (or the other way round). The checkout asks one and is answered by the other | One spelling in `siteUrl`, `wooUrl`, WordPress **Settings, General** and Cloudflare. The other redirects. Changing the WordPress address needs a yes and a backup |
| `/?wc-ajax=` answers with a page instead of data | The storefront answers for WooCommerce | Newest `src/middleware.ts`; Worker connected as a **route**, never as a custom domain (`deploy.md`) |
| The answer is a redirect | http to https, www, or a language plugin | Send the request to the final address |
| "Just a moment", 403 | Firewall or bot protection | Exception for `/?wc-ajax=*`, `/wp-json/wc/*`, `/checkout` |
| Old or foreign cart, "session expired" | The page is cached | Never cache cart, checkout and account ([WooCommerce](https://developer.woocommerce.com/docs/best-practices/performance/configuring-caching-plugins)) |
| 500 | A plugin or PHP | The log in **WooCommerce, Status, Logs**. Switch off plugins one by one on a copy, not on the live store |
| Card field stays empty | Script blocked or postponed | Take the checkout out of script optimisation. In Cloudflare, Rocket Loader off for `/checkout*`: another shop system warns of [double payments](https://easydigitaldownloads.com/docs/cloudflare/) with it |
| No payment method | Gateway off, in test mode, or not for this country or currency | Owner checks **WooCommerce, Settings, Payments** |

**One real case:** home and shop ran on `store.com`, "Buy now" went to `www.store.com`. The page answered 200, the form was visible, and two loading rings never went away. "Status 200" was reported as working.

## It is slow

1. The time of `/?wc-ajax=update_order_review` in the browser's network list. Over 2 seconds is the server or a plugin (shipping rates, tax service, too many plugins), not the design.
2. Scripts that belong elsewhere: sliders, chat, reviews, page builder. Load them outside the checkout.
3. PHP 8.2 or newer, OPcache, an object cache. The owner's host does this.

## It looks broken

`kit/wordpress/checkout.css` (part of the plugin from `npm run theme -- wordpress`) repairs: fields squeezed into half a column, notice icons over the text, a "View cart" message on the way, boxes in boxes, a card field that is too narrow.

What it should be: one column of fields, 200 px wide or more, labels above, optional fields marked, the order beside it on a desktop and folded above it on a phone, one large button that says what happens. Same logo, font and colors as the store, the logo leads home.

Fields nobody needs (company, second address line, order notes) can be hidden in the theme's or WooCommerce's settings, after a yes.

## Never

Do not place an order, do not enter card data, do not switch the gateway, do not touch keys. The one real test order belongs to the owner.

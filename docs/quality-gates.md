# Quality gates

`npm run test:all` runs all of these and prints the score (`score.md`). Every gate must pass before launch.

| Command | Catches |
|---|---|
| `npm run check` | Type and template errors |
| `npm run build` | Build errors |
| `npm run verify` | **Broken links, 404s and redirects** on every page it crawls; missing pages that do not answer 404; `href="#"`; buttons with no action or name; broken images and missing alt text; placeholder text; missing footer links; thin or missing policy, contact, tracking, FAQ and About pages; titles, descriptions, headings, canonical links; JSON-LD; feed format; price and stock differences between feed, page and JSON-LD |
| `npm run verify:ui` | **Buttons that cannot be clicked** because something covers them; sideways scroll; tap targets that are too small; script errors; menu, photo, option and quantity controls; Add to cart, cart and Buy now, on phone and desktop; text that is too faint; a price pushed too far down on phones; **page weight** |
| `npm run check:launch` | Missing owner facts, placeholder text, claims without proof, weak contrast, fonts that are not installed, mock data still connected |

| `npm run products` | Photos of other products, logos and icons in galleries, the same photo twice, claims without proof, missing size or material. It saves all photos as sheets |
| `npm run verify:checkout -- URL` | A checkout that loads forever, a card field that is too narrow, no payment method, forced login, sample text and dead links on the checkout and account pages, menu and logo there |
| `npm run verify:checkout -- URL --quick` | In seconds and without a browser: does WooCommerce answer behind the checkout, or does it load forever |
| `npm run gate -- STATION URL` | One part of the store: `announce`, `logo`, `header`, `hero`, `footer`, `pictures`, `size`, `speed` and the others in `work-plan.json`. `npm run work -- done` runs it |
| `npm run probe -- before\|changed\|back URL` | Can the owner change color and phone in the settings, and does a new product appear by itself? Finds every place where something was written by hand |
| `npm run confirm` | Is a YES from the shop needed? Writes the message, and checks who answered |
| `npm run golive -- URL` | `YES` or `NO` before a real domain is connected: finished final check of this build, and a clear identity |
| **`npm run final -- URL`** | **Everything above on one address, plus every page on phone and desktop.** Required before handover: `final-check.md` |
| `npm run verify:live -- URL` | The same for a Shopify or WordPress store: links, photos, options, Add to cart, menu, sideways scroll, titles, descriptions, product data, and the **format of every policy page**. It never checks out |

`verify` reads up to 400 pages and compares up to about 60 feed items. For a big catalog run `VERIFY_LIMIT=5000 npm run verify -- http://localhost:4321`.

## Weight limits

Compressed, on a first visit to the home page: HTML 60 KB, CSS 20 KB, JavaScript 25 KB, fonts 220 KB. The untouched starter uses about 5, 10, 1 and 75 KB. Photos above 1,500 KB give a warning with the heaviest files. Make those smaller in the store.

## When something fails

| Message | Usual cause |
|---|---|
| Page answered 503 | The store did not answer. Check `wooUrl` and the store's firewall |
| Internal link goes through a redirect | Old address in a product description. Correct it in WooCommerce |
| Image answered 404 | Photo deleted in WordPress, or `wooUrl` changed without updating media addresses |
| Outside link warning | Some sites block automatic checks. Open it by hand |
| Price differs | A currency or tax plugin changes prices. The checkout, page and feed must agree |

## If `verify:ui` cannot run

Do these by hand on a phone-sized window, and say in the final message that you did it by hand:

1. Open and close the menu. Open each link in it.
2. Search for a product, and for nonsense.
3. Sort a collection and change the page.
4. On a product with options: press every option and photo, change the quantity, add to cart.
5. In the cart: change the quantity, remove the item, add it again, press Check out.
6. Press Buy now.
7. On the tracking page: enter a number and check that the carrier's page opens.
8. Press every link in the footer, including email and phone.

## Checkout by hand

If `verify:checkout` cannot run, on a phone:

1. Put a product in the cart and open the checkout. The loading mark must disappear within ten seconds.
2. Change the country or ZIP code. The total must update.
3. Tap the card field. Number, date and code must be visible together.
4. Open the menu and press the logo on the checkout and on "My account".
5. Stop before "Place order".

## Only on the real store

The mock store cannot prove these. Do them once after connecting WooCommerce:

1. Place a real order with the owner's approval, or use the payment provider's test mode.
2. Compare name, option, price, shipping and tax between the product page and the checkout.
3. Check that the shipping cost at checkout equals the shipping policy.
4. Buy a product with options, and a cart with two different products.
5. Confirm that the order email arrives.

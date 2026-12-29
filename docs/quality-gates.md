# Quality gates

Every gate must pass before launch.

| Command | Catches |
|---|---|
| `npm run check` | Type and template errors |
| `npm run build` | Build errors |
| `npm run verify` | **Broken links, 404s and redirects** on every page it crawls; missing pages that do not answer 404; `href="#"`; buttons with no action or name; broken images and missing alt text; placeholder text; missing footer links; titles, headings, canonical links; JSON-LD; feed format; price and stock differences between feed, page and JSON-LD |
| `npm run verify:ui` | **Buttons that cannot be clicked** because something covers them; sideways scroll; tap targets that are too small; script errors; menu, photo, option and quantity controls; Add to cart, cart and Buy now, on phone and desktop |
| `npm run check:launch` | Missing owner facts, placeholder text, claims without proof, weak contrast, fonts that are not installed, mock data still connected |

`verify` reads up to 400 pages and compares up to about 60 feed items. For a big catalog run `VERIFY_LIMIT=5000 npm run verify -- http://localhost:4321`.

## When something fails

| Message | Usual cause |
|---|---|
| Page answered 503 | WooCommerce did not answer. Check `wooUrl` and the store's firewall |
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
7. Press every link in the footer, including email and phone.

## Only on the real store

The mock store cannot prove these. Do them once after connecting WooCommerce:

1. Place a real order with the owner's approval, or use the payment provider's test mode.
2. Compare name, option, price, shipping and tax between the product page and the checkout.
3. Check that the shipping cost at checkout equals the shipping policy.
4. Buy a product with options, and a cart with two different products.
5. Confirm that the order email arrives.

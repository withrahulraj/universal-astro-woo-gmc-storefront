# `store.config.json`

One file holds the whole store. `null` means unknown: the site leaves that line out and `check:launch` reports it.

| Field | Meaning |
|---|---|
| `siteUrl` | Public address of this new site, such as `https://store.com`. No slash at the end |
| `wooUrl` | Address where WordPress and the checkout run, such as `https://shop.store.com`. Must differ from `siteUrl` at launch |
| `name`, `legalName` | Store name and registered business name |
| `tagline`, `description` | One line, and one or two sentences (used in Google results) |
| `logo` | Path in `public/`, such as `/logo.svg`, or `null` for the name in type |
| `locale` | Number and date style, such as `en-US` or `en-GB` |
| `announcement` | Bar above the header. Only true, current information |
| `contact.*` | `email`, `phone`, `address`, `hours`. `formEndpoint` is the address of a working form service. Without it the site shows no form |
| `social` | `[{ "label": "Instagram", "url": "https://..." }]`. Only profiles that exist |
| `shipping.countries` | Two-letter codes: `["US", "CA"]` |
| `shipping.shipsFrom` | Where orders really leave from, such as `"China and the United States"` |
| `shipping.handlingDays`, `transitDays` | `{ "min": 1, "max": 2 }` in business days |
| `shipping.flatRate`, `freeOver` | Numbers. `flatRate: 0` means always free. `freeOver: null` means no threshold |
| `shipping.currency` | Same as WooCommerce |
| `shipping.notes`, `returns.notes` | Extra policy sentences, as a list |
| `returns.accepted` | `true` or `false` |
| `returns.windowDays`, `refundDays` | Days after delivery to return, and business days until the refund |
| `returns.returnShippingPaidBy` | `"customer"` or `"store"` |
| `returns.restockingFeePercent` | `0` means none |
| `payments` | What the checkout really offers: `["Visa", "PayPal"]` |
| `policiesUpdated` | Date shown on policies, such as `"December 29, 2026"` |
| `cart` | `true` shows a cart. `inspect` turns it off when WooCommerce has no `/checkout-link/` |
| `products.ownerConfirmedNoIdentifiers` | `true` only after the owner confirms no brand, GTIN or MPN exists |
| `products.feedIdPrefix` | Text before each feed id. Match an existing feed's ids, so products keep their history |
| `copy.*` | Text for the home and About pages. See `docs/design.md` |
| `copy.values` | `[{ "icon": "truck", "title": "...", "body": "..." }]`. Icon names are in `src/lib/icons.ts` |
| `copy.faq` | `[{ "q": "...", "a": "..." }]` |
| `design.sections` | Order of home sections: `hero`, `categories`, `featured`, `story`, `values`, `products`, `faq` |
| `design.hero` | `split`, `editorial` or `mosaic` |
| `design.card` | `plain`, `framed` or `overlay` |
| `design.gallery` | `thumbs` or `stack` |
| `design.header` | `left` or `center` |
| `design.colors` | Seven 6-digit hex values |

The privacy policy and terms are plain starting texts. If the store adds analytics, ads or email marketing, the privacy policy must say so. The owner should have both checked against the law where they sell.

Products, prices, stock, photos and categories always come from WooCommerce. Never type them here.

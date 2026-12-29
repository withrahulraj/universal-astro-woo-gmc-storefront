# `store.config.json`

One file holds the whole store. `null` means unknown: the site leaves that line out and `check:launch` reports it.

| Field | Meaning |
|---|---|
| `platform` | `woocommerce` or `shopify`. `inspect` sets it |
| `siteUrl` | Public address of this new site, such as `https://store.com`. No slash at the end |
| `wooUrl` | Address where the WooCommerce **or Shopify** store and its checkout run, such as `https://shop.store.com` or `https://name.myshopify.com`. Must differ from `siteUrl` at launch |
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
| `products.vendorIsBrand` | Shopify only. `true` when "Vendor" holds the real product brand, not your store or supplier |
| `products.feedIdPrefix` | Text before each feed id. Match an existing feed's ids, so products keep their history |
| `copy.*` | Text for the home and About pages. See `docs/design.md` |
| `copy.values` | `[{ "icon": "truck", "title": "...", "body": "..." }]`. Icon names are in `src/lib/icons.ts` |
| `copy.faq` | `[{ "q": "...", "a": "..." }]` |
| `copy.heroProducts` | Product addresses for the first screen, strongest photo first. Three for `collage`, four for `mosaic` |
| `copy.featuredProducts` | Up to eight product addresses for the featured row. Empty means the most popular |
| `copy.categoryNames` | Short menu labels: `{ "colorful-knitwear-cardigans": "Knitwear" }` |
| `copy.spotlight` | `{ "slug": "product-address", "heading": "...", "body": "..." }` or `null` |
| `copy.lookbook` | Three of `{ "slug": "product-address", "caption": "..." }` |
| `copy.colors` | Three or more of `{ "name": "Rust", "hex": "#b4532a", "href": "/search?q=rust" }`. Open each link and check that it shows products |
| `design.sections` | Order of home sections: `hero`, `colors`, `featured`, `lookbook`, `spotlight`, `categories`, `products`, `story`, `values`, `faq` |
| `design.hero` | `split`, `editorial`, `mosaic`, `cover` or `collage` |
| `design.photos` | `cover` or `blend` (photos on white take the page's soft colour) |
| `design.featured` | `grid`, `rail` or `feature` |
| `design.categories` | `tiles`, `index` or `banner` |
| `design.footer` | `plain` or `statement` |
| `design.card` | `plain`, `framed` or `overlay` |
| `design.gallery` | `thumbs` or `stack` |
| `design.header` | `left` or `center` |
| `design.colors` | Seven 6-digit hex values |

The privacy policy and terms are plain starting texts. If the store adds analytics, ads or email marketing, the privacy policy must say so. The owner should have both checked against the law where they sell.

Products, prices, stock, photos and categories always come from WooCommerce or Shopify. Never type them here.

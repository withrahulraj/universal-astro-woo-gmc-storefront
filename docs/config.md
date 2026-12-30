# `store.config.json`

One file holds the whole store. `null` means unknown: the site leaves that line out and `check:launch` reports it.

| Field | Meaning |
|---|---|
| `platform` | `woocommerce` or `shopify`. `inspect` sets it |
| `target` | Where the design goes: `astro`, `shopify` (Dawn theme) or `wordpress` (Flatsome plugin) |
| `siteUrl` | Public address of the site, such as `https://store.com`. No slash at the end. For `shopify` and `wordpress` this is the store's own address |
| `wooUrl` | Address where the WooCommerce **or Shopify** store and its checkout run, such as `https://shop.store.com` or `https://name.myshopify.com`. The same as `siteUrl` only with the one-domain setup in `deploy.md`. Otherwise both are the same |
| `name`, `legalName` | Store name and registered business name |
| `tagline`, `description` | One line, and one or two sentences (used in Google results) |
| `logo` | Path in `public/`, such as `/logo.svg`, or `null` for the name in type |
| `locale` | Number and date style, such as `en-US` or `en-GB` |
| `announcement` | Bar above the header. Only true, current information |
| `contact.*` | `email`, `phone`, `address`, `hours`. `formEndpoint` is the address of a working form service. Without it the form opens the buyer's own email app. `replyTime`, such as `"one business day"`, only if the owner said it |
| `social` | `[{ "label": "Instagram", "url": "https://..." }]`. Only profiles that exist |
| `shipping.countries` | Two-letter codes: `["US", "CA"]` |
| `shipping.shipsFrom` | Where orders really leave from, such as `"China and the United States"` |
| `shipping.handlingDays`, `transitDays` | `{ "min": 1, "max": 2 }` in business days |
| `shipping.flatRate`, `freeOver` | Numbers. `flatRate: 0` means always free. `freeOver: null` means no threshold |
| `shipping.currency` | Same as WooCommerce |
| `shipping.cutoff` | Order time for same-day handling, such as `"2:00 pm Central"`, or `null` |
| `shipping.taxNote` | One true sentence about tax or customs, or `null` |
| `shipping.notes`, `returns.notes` | Extra policy sentences, as a list |
| `returns.accepted` | `true` or `false` |
| `returns.windowDays`, `refundDays` | Days after delivery to return, and business days until the refund |
| `returns.returnShippingPaidBy` | `"customer"` or `"store"` |
| `returns.restockingFeePercent` | `0` means none |
| `returns.nonReturnable` | List of items that cannot come back. `[]` means everything can |
| `returns.exchanges` | `true` or `false` |
| `returns.cancelHours` | Hours in which an order can be cancelled. `0` means until it ships |
| `returns.address` | Return address, or `null` to send it with each return |
| `tracking.carriers` | `usps`, `ups`, `fedex`, `dhl`, `royalmail`, `canadapost`, `auspost`, `17track` |
| `tracking.statusUrl` | The store's own order status page, or `null` |
| `payments` | What the checkout really offers: `["Visa", "Mastercard", "Amex", "PayPal"]`. Known names show their official icon (`src/lib/payments.ts`) |
| `policiesUpdated` | Date shown on policies, such as `"December 29, 2026"` |
| `cart` | `true` shows a cart. `inspect` turns it off when WooCommerce has no `/checkout-link/` |
| `products.ownerConfirmedNoIdentifiers` | `true` only after the owner confirms no brand, GTIN or MPN exists |
| `products.vendorIsBrand` | Shopify only. `true` when "Vendor" holds the real product brand, not your store or supplier |
| `products.hidePhotos` | Parts of photo file names that do not belong to the product, such as `Cat_Ball_Logo`. They leave the pages and the feed. Astro only |
| `products.keptPhotos` | Doubtful file names that you looked at and found right |
| `products.fixes` | `{ "product-address": { "description": "<p>...</p>", "alt": ["..."] } }`. Your own text instead of a thin or draft one: `copywriting.md`. Astro only |
| `products.provenClaims` | Claims the owner proved, such as `handwoven` |
| `business.pending` | Real name and contact that wait for the yes. `npm run confirm` puts them in place |
| `locked` | Set by `npm run lock`. Visitors see "Opening soon" |
| `business.listing` | Phone, email and page from the shop's **public listing**, for `npm run confirm` |
| `business` | What the web search found about the name, `sameTrade` when the shop sells the same kind of products, and the proof if one is needed: `identity.md` |
| `products.feedIdPrefix` | Text before each feed id. Match an existing feed's ids, so products keep their history |
| `copy.*` | Text for the home and About pages. See `docs/design.md` |
| `copy.categoryIntros` | `{ "category-address": "Two or three sentences" }`. Used when the store has no category text |
| `copy.guides` | `[{ "slug", "title", "summary", "sections": [{ "heading", "body" }], "link": { "label", "href" } }]` |
| `copy.info` | Picture-and-text blocks: `[{ "heading", "body", "points": [], "slug": "product whose photo to use" or "image": "/file.webp", "alt", "link": { "label", "href" } }]` |
| `copy.values` | `[{ "icon": "truck", "title": "...", "body": "..." }]`. Icon names are in `docs/icons.md` |
| `copy.sizeCharts` | `[{ "title": "Riding jackets", "match": ["jacket"], "columns": ["Size", "Chest (in)"], "rows": [["S", "36–38"]], "note": "Body measurements", "source": "size sheet from the maker, sent 12 Dec" }]`. One chart for every product whose name or category holds a word of `match`: button "Size guide" on the product, a page of its own, a link in the footer. Without `source` it is refused. Shopify takes the first four |
| `copy.measure`, `copy.sizeIntro` | How to measure, one step each, and one line above |
| `social` | `[{ "label": "Instagram", "url": "https://..." }]`: the store's own profiles, shown in the footer |
| `copy.faq` | `[{ "q": "...", "a": "..." }]` |
| `copy.heroImage`, `heroImageAlt` | Set by `npm run hero`, or your own file in `public/`. `null` shows the first hero product |
| `copy.heroProducts` | Product addresses for the first screen, strongest photo first. Three for `collage`, four for `mosaic` |
| `copy.featuredProducts` | Up to eight product addresses for the featured row. Empty means the most popular |
| `copy.categoryNames` | Short menu labels: `{ "colorful-knitwear-cardigans": "Knitwear" }` |
| `copy.spotlight` | `{ "slug": "product-address", "heading": "...", "body": "..." }` or `null` |
| `copy.lookbook` | Three of `{ "slug": "product-address", "caption": "...", "photo": 2 }`. `photo` is optional: which photo of the product |
| `copy.colors` | Three or more of `{ "name": "Rust", "hex": "#b4532a", "href": "/search?q=rust", "slug": "product in this color" }`. The product photo is shown with the color dot. Open each link and check that it shows products |
| `design.sections` | Order of home sections: `hero`, `trust` (built from your real shipping, returns, payment and contact facts), `info`, `colors`, `featured`, `lookbook`, `spotlight`, `categories`, `products`, `story`, `values`, `reviews`, `faq` |
| `design.hero` | `split`, `editorial`, `mosaic`, `cover` or `collage` |
| `design.photos` | `cover` or `blend` (photos on white take the page's soft colour) |
| `design.featured` | `grid`, `rail` or `feature` |
| `design.categories` | `tiles`, `index` or `banner` |
| `design.footer` | `plain` (columns), `statement` (large name on dark), `help` (question and phone first), `center` (one quiet column), `split` (colored block beside the links) |
| `design.card` | `plain`, `framed` or `overlay` |
| `design.product` | Product page: `{ "gallery": "stage", "buy": "plain", "details": "index", "highlights": true, "related": true }`. Also `side` (`right`, `left`), `facts` (`list`, `row`), `story` (`tint`, `plain`, `strong`). Choices in `docs/product-page.md` |
| `design.menu` | `pages` (default): Home, Shop with the categories under it, About us, Contact us, Track order, FAQ. `categories`: the categories stand in the menu, the help pages in the top bar |
| `shopifyTheme` | `dawn` or `horizon`: the theme that the design is built on. `npm run inspect` sets it |
| `design.header` | `left`, `center` (name in the middle), `stacked` (name in the middle, menu below), `bar` (dark), `search` (large search field, for many products). `npm run design` chooses one for this store |
| `design.colors` | Seven 6-digit hex values |

The privacy policy and terms are plain starting texts. If the store adds analytics, ads or email marketing, the privacy policy must say so. The owner should have both checked against the law where they sell.

Products, prices, stock, photos and categories always come from WooCommerce or Shopify. Never type them here.

# Google Merchant Center rules

What each rule means here, and Google's page for it. Checked on December 29, 2026. Rules change, so open the source when something is rejected. Following these rules lowers the risk of disapproval. Nobody can promise approval, because Google decides.

## Products and feed

| Rule | In this repo |
|---|---|
| Required for each item: id, title, description, link, image, availability, price ([specification](https://support.google.com/merchants/answer/7052112)) | Feed at `/feed/gmc.xml`. Items without a photo, description or price are left out, and `inspect` lists them |
| Title up to 150 characters, description up to 5,000, no promotional text or all capitals | Cut to length. Fix capitals and slogans in WooCommerce |
| Availability and price match the landing page and structured data | `verify` compares feed, visible price and JSON-LD |
| Each variant is its own item and shares an `item_group_id` | Each variant links to `?variant=ID`, and the server page shows that variant's price |
| Brand: give it only when you are sure, never guess ([brand](https://support.google.com/merchants/answer/6324351)) | Read from WooCommerce Brands. Left out when empty |
| `identifier_exists = no` only when you are certain no identifiers were assigned. A wrong "no" gets a warning ([identifier exists](https://support.google.com/merchants/answer/6324478)) | Off until the owner confirms |
| Main image shows the exact product, with no text, watermark, border or placeholder. At least 500 x 500 pixels from January 31, 2027, and about 1500 x 1500 recommended ([image link](https://support.google.com/merchants/answer/6324350)) | Fix small or marked photos in WooCommerce |
| AI-made images must keep the metadata that says so ([image link](https://support.google.com/merchants/answer/6324350)) | Never strip metadata from AI images. Never use one as a product's main photo unless it shows the exact item |

**Own-label goods:** if the owner makes the product, or sells it under their own label, Google's brand page says to use the store name as brand. Set it in WooCommerce Brands. Ordinary resold goods do not qualify.

**The feed namespace** must be exactly `http://base.google.com/ns/1.0`. With any other address Google does not recognise the `g:` fields.

## The website

| Rule | In this repo |
|---|---|
| Show at least one contact method before checkout ([contact information](https://support.google.com/merchants/answer/12472091)) | Footer and contact page on every site |
| Have an About page, shipping, returns and business information, no placeholder text, and no broken links or links that jump to the home page ([working store](https://support.google.com/merchants/answer/12056511)) | All pages exist. `verify` crawls for these faults |
| Tell the truth about who you are, where you are and where orders ship from. State all costs and fees ([misrepresentation](https://support.google.com/merchants/answer/6150127)) | `check:launch` stops until these are filled in |
| Return policy says what to do, when returns are accepted, the time frame and when the refund arrives, also for a change of mind, and opens without signing in ([guidelines](https://support.google.com/merchants/answer/12756116), [return policy](https://support.google.com/merchants/answer/14011730)) | `/policies/returns`, in a fixed format |
| Price stays the same up to checkout, guests can buy, at least one usual payment method, policies easy to find during checkout ([checkout](https://support.google.com/merchants/answer/9158778)) | Test the real checkout by hand. Keep the policy links in the checkout's own footer too |
| No made-up reviews or claims | Only real store reviews are shown |
| Secure checkout, clear policies, same business name everywhere ([building trust](https://support.google.com/merchants/answer/13693865)) | HTTPS addresses only. Payment stays on WooCommerce |
| Structured data for product, price, shipping and returns ([merchant listing](https://developers.google.com/search/docs/appearance/structured-data/merchant-listing)) | Built from the same data as the page |

## Shopify stores

- Barcodes are missing from Shopify's public product list, so `inspect` reads them and keeps the valid ones in `src/data/gtins.json`. Run it again after adding products.
- "Vendor" is often the store or supplier, not a brand. It is used as brand only when `vendorIsBrand` is `true`.
- Shopify's own Google app sends links to the Shopify address. Do not run it and this feed together, or every product appears twice.

## Dropshipping

Selling items that a supplier ships is a normal business model. Hiding it causes the trouble:

- `shipsFrom` names the real origin, even if it is another country.
- `transitDays` is the supplier's real time. Do not write 3 to 7 days when it takes 15.
- The address is the real business location. A rented virtual address must not pose as a head office.
- Remove photos that came along from a supplier's site, such as its logo, menu icons or other products. `inspect` lists suspicious ones.
- If the buyer must finish the product (a sewing or craft kit), the title and description must say so.
- Words like handmade, artisan or hand-dyed need to be true for that product.
- Do not rename photos or strip details to hide a brand or supplier. Ask for the right to sell and use the photos instead.
- Do not reuse a brand's photos or names without the right to sell that brand.
- List only what can really be delivered.

## Owner's side, in Merchant Center

The agent cannot do these for you:

1. Verify and claim the website, and verify the phone and address.
2. Enter the same shipping cost, delivery time and return rules as on the site.
3. Add the feed address and watch the Products page for problems.
4. If the account is suspended, fix the cause before asking for a review.

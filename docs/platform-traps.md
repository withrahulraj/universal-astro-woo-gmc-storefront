# Known traps, by platform

Read the part for your `target` before you build, and once more before you hand over.

## Every store
- `www` and no `www` are two addresses. Choose one and use it everywhere.
- Test on the address the buyer uses. Most faults do not exist on `localhost`.
- A cache shows yesterday's design. Empty it, then judge.
- Sold out, on sale, no photo, one photo, the longest name, fourteen colors: open one product of each.
- Email links behind Cloudflare turn into `/cdn-cgi/l/email-protection` ([Email Address Obfuscation](https://developers.cloudflare.com/waf/tools/scrape-shield/email-address-obfuscation/), on by default). The link checker then reports them. The owner can switch it off.

## Astro on Cloudflare
- One domain: Worker as a **route**. As a custom domain it hides WordPress, and the checkout dies.
- `.env` from testing overrides the store address. Delete it before the real build.
- Settings are built in. After every change in `store.config.json`: build **and** deploy.
- Product photo backgrounds are read at build time. New products: build again.
- Forms need a working `contact.formEndpoint`, or the email form that is built in. Never show a form that goes nowhere.
- A page that the store cannot fill answers 503, not an empty 200.

## Shopify (Dawn)
- Work in a hidden copy of the theme. Never edit the live one.
- 1rem is 10 px in Dawn. The theme builder converts sizes; your own CSS must too.
- 25 sections in a template, 50 blocks in a section ([limits](https://shopify.dev/docs/storefronts/themes/architecture/limits)).
- Text and colors belong in section settings, so that the owner can change them.
- App blocks and dynamic checkout buttons must keep working: test "Buy it now" and an app block on the product page.
- Policies live in **Settings, Policies**. A page with the same title makes two versions.
- The checkout is Shopify's. Colors and logo there are set in the checkout editor.
- A password page hides everything from Google and from your tests.

## WordPress (Flatsome)
- **Global settings and UX Builder come first.** Colors, fonts, width and contact details live in Theme Options, page content in UX Builder elements. Nothing fixed in CSS (`wordpress-flatsome.md`).
- All of it goes in the plugin or a child theme. An update of the parent theme deletes changes there.
- Empty **four** caches: plugin, server, Cloudflare, browser. Flatsome keeps generated styles too.
- UX Builder needs the shortcode version of a page. The block checkout and the classic one take different styles; `checkout.css` covers `[woocommerce_checkout]` and the main parts of the block checkout. Look at every field yourself.
- Header and mobile menu are set in **Flatsome, Theme Options, Header**, apart from the desktop menu. Check both. Match them to `design.header`: `center` and `stacked` need the logo in the middle, `bar` a dark ground, `search` a search field.
- "My account", "Lost password" and "Order received" are pages of the store too.
- Security plugins that block the REST API also block the checkout.
- **Excerpts are printed:** Flatsome shows the excerpt of a page above it. Search descriptions belong in Rank Math.
- The product editor keeps few or no old versions of a text. Export the products before any change.
- Changing texts through the REST API: send only the field you change, for one product at a time, and read it back.
- Permalinks must not be "Plain".
- Never edit theme files on a live store. Draft, look, yes, publish.

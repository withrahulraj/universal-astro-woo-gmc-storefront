# WordPress: the design in Flatsome

`npm run theme -- wordpress` turns `store.config.json` into a plugin, `theme/store-design-wordpress.zip`. It carries the home page, footer, product page, information pages, colors and fonts. In Flatsome every part is an element in UX Builder, so the owner can edit it later. It also works in other WooCommerce themes.

## Put it in the store. Visitors see nothing yet

Ask the owner once: "I install one plugin and prepare the pages as drafts. Visitors see no change until you say yes."

1. Plugins > Add new > Upload plugin > choose the zip > Activate.
2. WooCommerce > **Store design** > **Prepare**. It creates the home page and information pages as drafts and, in Flatsome, a footer block and a product layout block. For a page the store has already, the new text waits beside it as "new text". `npm run backup` comes before this step.
3. For each "new text": read the old page and the new one. Facts that stand only in the old one go into `store.config.json`, then build again. When the design goes live the new text goes **into the old page**, so its address and its place in the menu stay. The old text is kept with the page. "Leave as it is" on that screen keeps an old page.
4. For each "double" page (a second return policy, `/about-us/` beside `/about/`): it leads to the page that stays once the design is live. If the design is live already, press **Change these pages now**.
5. Open **Home page** and **Product page** in the "Look" step. Only shop managers can see them.

After a design change: build again, upload the new zip, choose "Replace current with uploaded", press Prepare again.

**A text became much shorter?** The plugin keeps the longer one, whoever changed it, and shows it in red on this screen: "Bring the longer texts back". It works from the moment the plugin is installed, so install it before anybody edits texts.

## Start again from the beginning

The owner does not like the design and wants a new one. The products, orders and facts stay, the look goes.

1. **Work on a copy of the store** (staging, most hosts make one with a click). When the old design is live, a new plugin zip changes what visitors see the moment it is uploaded. Without a copy: finish everything outside the store first, then ask the owner before you press **Take back**, because the look from before the first design returns until the new one is ready.
2. Lost texts come back **before** the new design (`copywriting.md`). A new design does not repair an empty product.
3. A new copy of `starter/`, so that no old decision, score or `WORK.json` comes along. Take only the proven facts from the old `store.config.json`: contact, shipping, returns, payments, policies.
4. Look at the old design and write down why it failed. Then three new directions.
5. `npm run design -- PRESET --new` takes another header, footer and gallery than the store has now. Choose another hero, heading font and accent color yourself.
6. In the copy: upload, delete the old "Store design: footer" and "Store design: product page" blocks when nobody edited them by hand, and press Prepare. Menus and pages that the owner edited stay.
7. Compare old and new side by side at home, shop, product and footer. If somebody could take them for the same store, go back to step 4.

## Go live

Only after a clear yes. The plugin knows the state of the checks: while it is not clear whose store it is, or product texts still contain notes to the shop, **Make the new design live** refuses and says why. Solve the reason, build again, upload again. Do not publish the pages, the menu or the home page by hand to get around it.

Press **Make the new design live**. It publishes the drafts, sets the home page, creates a menu from the categories, and in Flatsome sets colors, header, buttons and footer. The old settings are saved first: **Take back** restores them.

If the site has a cache plugin or Cloudflare, clear the cache once.

## Test

The drafts are private, so test after going live, at a quiet hour, or on a staging copy (many hosts make one with a click):

```bash
npm run check:launch
npm run verify:live -- https://THE-STORE
npm run score
```

If something important fails and cannot be fixed within minutes, press Take back.

## Global settings and UX Builder: the owner must be able to edit it alone

This is a requirement, not a wish. The plugin is built for it; do not work around it.

| What | Where the owner changes it |
|---|---|
| Accent color, text color, lines, page ground, header ground | Theme Options > Style > Colors, Layout, Header |
| Fonts | Theme Options > Style > Typography. "Disable Google fonts" on: the fonts of the design. Off: the fonts chosen there |
| Width of the site, corners of buttons | Theme Options > Layout, Style |
| Phone, email, address, hours, shipping and returns line, footer layout, product page layout | Theme Options > **Store design** |
| Every text, photo, product and link of the home page, and the order of the sections | Open the page > Edit with UX Builder. Elements are under "Store design" |
| Line about the store in the footer | Theme Options > Store design |
| Footer links, columns, social pages | UX Blocks > Store design: footer. A footer from an older version keeps its old columns: delete that block and press Prepare to get categories and size guide |
| About, Contact, FAQ, policies | Open the page > Edit with UX Builder. Phone, email, address and hours stand there as `[st_phone]`, `[st_email]`, `[st_address]`, `[st_hours]`: leave them, so that one change reaches every page |

Rules for you:
1. **No fixed colors, fonts, widths, phone numbers or addresses** in Custom CSS, in the child theme, in a page or in the header. Set the Theme Option instead.
2. Never build a page as one block of HTML. Sections from "Store design", or Flatsome's own section, row, column, text and image.
3. A shipping or return rule changes in two places: "Store design" and the policy page. Do both.
4. Pages that somebody edited are marked "yours" by Prepare and stay as they are. Never overwrite them.
5. **Test it before you hand over:** change the accent color and the phone number, look at home, product, contact and footer, and change them back. Everything must follow.
6. Tell the owner these places in three lines.

Newer versions of Flatsome may name these screens differently, for example "Styles". Look for the same setting there.

## Look at these in Flatsome before you hand over

The kit sets them. Old settings and custom styles of the store can still win, so open each one on a desktop and a phone:
- [ ] Header, shop, product, checkout and footer start on the **same line** and stand on the **same ground color**
- [ ] The name in the header stays on one line on a phone
- [ ] Every category on the home page shows **another product**
- [ ] Only **one** button on the product page is filled. Quantity, minus and plus stand on one line
- [ ] Every page has a heading: About, Contact, shop, categories
- [ ] One top bar link to tracking, one return policy
- [ ] Checkout: the choice stands beside its button, "Place order" has the store's color

If one fails, look for the old rule in Flatsome > Advanced > Custom CSS and in the child theme, and ask before you remove it.

## Flatsome details

| Want | Do |
|---|---|
| Move or add home sections | Edit the page with UX Builder. Elements are under "Store design" |
| Own banners between product parts | Press "I place the product elements myself". Then UX Blocks > "Store design: product page" holds two elements, and rows can go before, between and after them. Choose the block in Flatsome > Theme Options > WooCommerce > Product page > Product layout: Custom |
| Different logo, menu items or header icons | Flatsome > Theme Options > Header |
| Announcement bar | Flatsome > Theme Options > Header > Top bar, with the text of `announcement` |

- **Swatch plugins** keep working. The plugin leaves their buttons and only adjusts the size and corners.
- **Search descriptions:** Yoast, Rank Math, All in One SEO, SEOPress and The SEO Framework keep control. Without one, the plugin writes them.
- **Child theme changes** by the owner stay. If old custom CSS fights with the design (Flatsome > Advanced > Custom CSS), show the owner which lines and ask before removing them.
- Do not edit Flatsome's own files.

## Limits

Header, shop, category, cart, checkout and account pages are Flatsome's own, in the store's colors and type. The kit was tested on WooCommerce with two free themes. The styles for header, shop, product buttons and the block checkout were also tried on a running Flatsome store. The complete plugin was not installed there by us, so look at the preview carefully before going live and check the header, footer block and product page on a phone.

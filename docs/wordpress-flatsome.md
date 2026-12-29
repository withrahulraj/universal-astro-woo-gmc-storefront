# WordPress: the design in Flatsome

`npm run theme -- wordpress` turns `store.config.json` into a plugin, `theme/store-design-wordpress.zip`. It carries the home page, footer, product page, information pages, colors and fonts. In Flatsome every part is an element in UX Builder, so the owner can edit it later. It also works in other WooCommerce themes.

## Put it in the store. Visitors see nothing yet

Ask the owner once: "I install one plugin and prepare the pages as drafts. Visitors see no change until you say yes."

1. Plugins > Add new > Upload plugin > choose the zip > Activate.
2. WooCommerce > **Store design** > **Prepare**. It creates the home page and information pages as drafts and, in Flatsome, a footer block and a product layout block. Pages that already exist are left alone and marked "kept".
3. For each "kept" page: open it, compare it with the new text at the bottom of that screen, and ask the owner which one stays.
4. Open **Home page** and **Product page** in the "Look" step. Only shop managers can see them.

After a design change: build again, upload the new zip, choose "Replace current with uploaded", press Prepare again.

## Go live

Only after a clear yes. Press **Make the new design live**. It publishes the drafts, sets the home page, creates a menu from the categories, and in Flatsome sets colors, header, buttons and footer. The old settings are saved first: **Take back** restores them.

If the site has a cache plugin or Cloudflare, clear the cache once.

## Test

The drafts are private, so test after going live, at a quiet hour, or on a staging copy (many hosts make one with a click):

```bash
npm run check:launch
npm run verify:live -- https://THE-STORE
npm run score
```

If something important fails and cannot be fixed within minutes, press Take back.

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

Header, shop, category, cart, checkout and account pages are Flatsome's own, in the store's colors and type. The kit was tested on WooCommerce with two free themes. Flatsome is a paid theme and could not be installed for that test, so look at the preview carefully before going live and check the header, footer block and product page on a phone.

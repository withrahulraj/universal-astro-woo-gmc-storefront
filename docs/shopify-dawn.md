# Shopify: the design in the Dawn theme

`npm run theme -- shopify` turns `store.config.json` into a complete Dawn theme: home page, product page, header and footer settings, colors, fonts, plus the information pages. Everything stays editable in Shopify's theme editor.

## Build

```bash
npm run theme -- shopify                    # on a fresh copy of Dawn from Shopify's GitHub
npm run theme -- shopify /path/to/their-dawn   # on the owner's own Dawn, when it has changes worth keeping
```

To get their own: Shopify admin > Online Store > Themes > the three dots > Download theme file. Ask before you download it. If the store does not use Dawn or a theme made from it, use the fresh copy.

Result: `theme/store-design-shopify.zip` and `theme/pages/*.html`.

## Put it in the store. Visitors see nothing yet

Each step changes the store, so ask the owner once, with this list: "I add a hidden theme and these pages. Your live theme does not change."

1. Online Store > Themes > Add theme > Upload zip file. It arrives as an unpublished theme.
2. **Settings > Policies:** paste `shipping-policy.html`, `refund-policy.html`, `privacy-policy.html` and `terms-of-service.html` with the `<>` button. The checkout links to these. If a policy is there already, show the owner both and ask which one stays.
3. **Online Store > Pages:** create Payment policy, About, Contact, FAQ and Track your order with the `<>` button. The address must be the file name: `payment-policy`, `about`, `contact`, `faq`, `track-your-order`. For Contact choose the template `contact`, which has a working form.
4. **Content > Menus:** the main menu gets "Shop all" and four to six collections. The footer already has its links; choose a menu there only if the owner wants to edit it.
5. Fill in the search description of each page and collection. The text is in `store.config.json`.
6. Preview the hidden theme and copy its number from the address: `?preview_theme_id=123456`.

## Test

```bash
npm run check:launch
npm run verify:live -- https://THE-STORE --with "preview_theme_id=123456"
npm run score
```

The loop in `docs/score.md` is the same as for Astro. After a change: build again, upload again as a new hidden theme, delete your own older hidden copy only after asking.

If the store shows a password page, the owner has to give you a preview link or lift the password.

## Check by hand

- [ ] Theme editor: the product section opens and its settings work
- [ ] Add to cart opens Dawn's own cart drawer, with the right option
- [ ] Buy now opens the checkout. Stop there
- [ ] The footer policies open, and their jump links jump. If Shopify removed the ids, leave out the "On this page" block on that page
- [ ] A review app: add its block in the product section

## Go live

Only after a clear yes to "publish this theme": Themes > Publish. The old theme stays in the list, and publishing it again brings the old store back. Tell the owner that.

## Limits

Only the product page, home page, footer and information pages are this kit's own. Header, collection, search, cart and account pages are Dawn's, in the store's colors and type. Shopify shows up to 250 options per product here.

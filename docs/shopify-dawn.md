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
3. **Online Store > Pages:** create Payment policy, About, Contact, FAQ, Track your order and, when there are size charts, Size guide with the `<>` button. The address must be the file name: `payment-policy`, `about`, `contact`, `faq`, `track-your-order`, `size-guide`. A page with that address exists already: read it, move facts that stand only there into the settings, and show the owner both texts before you replace it. Keep a copy of the old text in the folder `backup/`, because Shopify does not keep it. For Contact choose the template `contact`, which has a working form.
4. **Content > Menus:** the main menu gets "Shop all" and four to six collections. The footer already has its links; choose a menu there only if the owner wants to edit it.
5. Fill in the search description of each page and collection. The text is in `store.config.json`.
6. Preview the hidden theme and copy its number from the address: `?preview_theme_id=123456`.

## Test

```bash
npm run check:launch
npm run links -- https://THE-STORE --with "preview_theme_id=123456"
npm run verify:live -- https://THE-STORE --with "preview_theme_id=123456"
npm run score
npm run final -- https://THE-STORE --with "preview_theme_id=123456"
```

Without `--with` the tests look at the **live** theme and say nothing about your work. With it they stop when the hidden theme does not appear.

The loop in `docs/score.md` is the same as for Astro. After a change: build again, upload again as a new hidden theme, delete your own older hidden copy only after asking.

If the store shows a password page, the owner has to give you a preview link or lift the password.

## Check by hand

- [ ] Theme editor: the product section opens and its settings work
- [ ] Add to cart opens Dawn's own cart drawer, with the right option
- [ ] Buy now opens the checkout. Stop there
- [ ] The footer policies open, and their jump links jump. If Shopify removed the ids, leave out the "On this page" block on that page
- [ ] A review app: add its block in the product section

## Start again

1. `npm run backup`, and the store's own product export. Lost product texts come back first (`copywriting.md`).
2. A new copy of `starter/` with only the proven facts from the old settings.
3. Look at the old design, write down why it failed, make three new directions. Then `npm run design -- PRESET --new`: another header, footer and gallery. Choose another hero, heading font and accent color.
4. Build on a **fresh** Dawn, not on the old design. Upload it as a new hidden theme. The live theme and earlier themes stay.
5. Compare old and new side by side. If somebody could take them for the same store, go back to step 3.

## Go live

Only after a clear yes to "publish this theme": Themes > Publish. The old theme stays in the list, and publishing it again brings the old store back. Tell the owner that.

## Limits

Only the product page, home page, footer and information pages are this kit's own. Header, collection, search, cart and account pages are Dawn's, in the store's colors and type. Shopify shows up to 250 options per product here.

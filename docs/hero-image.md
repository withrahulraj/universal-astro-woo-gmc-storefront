# The first picture, made by yourself

The first screen decides whether a store looks worth its prices. You make that picture during the build, from the store's own photos. The owner does not have to deliver one.

```bash
npm run hero -- PRODUCT-SLUG                       # one product on a wall in the store's colors
npm run hero -- --style floor PRODUCT-SLUG         # standing on a floor
npm run hero -- --style arch PRODUCT-SLUG          # in front of an arch in the accent color
npm run hero -- --style row SLUG-1 SLUG-2 SLUG-3   # two or three together
npm run hero -- --style photo SLUG                 # crops a wide scene photo well
```

It takes the real photo, turns its background into the set, and keeps the product's own shadow, glass and white parts. Nothing is drawn or invented. It writes `public/hero.webp` for desktop, `public/hero-phone.webp` for phones, and fills in `copy.heroImage` and its description. All three targets use the files by themselves.

## Choose the right way

| The store has | Do |
|---|---|
| A wide photo of the product in use, 1600 px or more | `--style photo`, hero `cover` or `editorial`. The strongest choice |
| Products on a plain, light background | `wall`, `floor`, `arch` or `row`, hero `cover` or `split` |
| Only upright scene photos | No made picture. Hero `split`, `collage` or `mosaic` shows them whole |
| A dark store | A real photo in low light. A product shot on white looks wrong on black |

- **Seen from above** (flat clothes, a rug, a keyboard): `wall`. It cannot stand on a floor.
- **Seen from the front** (lamp, chair, bottle, shoe): `floor` or `arch`.
- **Together in a row:** only products of similar real size, or a mug looks as large as a chair.
- Choose the product that proves the headline.

## Look before you keep it

Open both files. Start again with another style or product when you see:

- [ ] A visible edge or box around the product
- [ ] A missing or see-through part
- [ ] The product floating or standing at an odd angle
- [ ] Softness: the tool prints a note when the product is small in its photo
- [ ] A text panel that will cover the product: it belongs on the right half

Try three versions, put them next to a reference store, keep the best. Make a different kind of picture for the next store.

## If you can generate images yourself

Some agents have an image generator. Then:

- **Never generate the product**, a person using it, or a room that suggests it is the product's photo. The buyer must see what arrives.
- A generated background without a product, such as a linen surface or a plaster wall, is fine for the first screen. Put the real product on it, or no product.
- Keep the file's own note that it was made by AI, write it in `CREDITS.md`, and tell the owner.
- Save it as `public/hero.webp`-sized WebP under 300 KB with another name, and set `copy.heroImage`.

A free photo from `free-resources.md` is another way for a mood picture. The rule is the same: it must not show a product the store does not sell.

# Design guide

The target is a store that looks commissioned, not templated. That comes from choices that fit these products, real copy and careful finishing. More effects do not add value.

## 1. Write a five-line brief

Put it in `PROGRESS.md` before you touch a colour.

1. **Products:** what they are, and what the photos look like (background, colours, close-up or in use).
2. **Buyer:** who buys, and what they need to know before paying.
3. **Price level:** the `priceRange` in the profile. Low prices need clarity and speed, high prices need larger photos and more space.
4. **Keep:** what the current brand already has (logo, main colour). Keep a real brand's colour.
5. **Signature:** one idea that only fits this store. Examples: a floor plank photo that fills the hero, a size chart as the story section, one large headline about the material.

## 2. Pick a starting preset

| Preset | Fits | Character |
|---|---|---|
| `workshop` | Flooring, building, hardware, tools, auto | Square, firm, green on white |
| `gallery` | Furniture, lighting, rugs, art | Large photos, quiet serif, no corners |
| `apothecary` | Skincare, candles, wellness | Soft serif, plum, rounded |
| `field` | Outdoor, garden, sport | Condensed capitals, burnt orange |
| `signal` | Electronics, gadgets, desk | Blue block hero, rounded cards |
| `playroom` | Toys, baby, pets, craft | Yellow block hero, friendly type |
| `atelier` | Fashion, jewellery, watches | High-contrast serif, white, wine red |
| `pantry` | Kitchen, coffee, food | Heavy serif, leaf green |
| `general` | Mixed catalogs | Clean, indigo block hero |

Choose by what is sold, not by the store's name. In a mixed catalog, follow the category with the most products.

## 3. Make it this store's own

A preset that ships unchanged is unfinished. Change at least the accent colour and one more thing.

- **Accent:** take it from the logo. With no usable logo, take a deep colour that sits next to the product photos without competing. Brown products beside a brown accent disappear, so use green, blue or plum there.
- **Accent use:** buttons, sale tags and at most one large block. If everything is accented, nothing is.
- **Neutrals:** tint `surface`, `muted` and `line` slightly toward the accent. Pure grey looks unfinished.
- **Fonts:** at most two families. The display font carries the character, the body font stays plain. Any Fontsource font works: use `"Name Variable"` when a variable version exists, otherwise `"Name"`.
- **Hero:** `split` when one photo is strong, `editorial` when a wide photo is strong, `mosaic` when there are many good square photos. With weak photos use `mosaic`, because no single photo is enlarged.
- **Cards:** `framed` for cut-out photos on white, `plain` for full photos, `overlay` only when the bottom of the photos is empty.
- **Gallery:** `stack` for products people buy with their eyes, `thumbs` for the rest.
- **Radius:** `0px` to `3px` reads precise, `8px` to `12px` friendly, `16px` and up playful.
- **Section order:** put what answers the buyer's first doubt straight after the hero.

`npm run design` and `check:launch` test text contrast. Fix every `CONTRAST` line.

## 4. Copy

- The hero heading says what the store sells or what the buyer can do with it, in 3 to 8 words. "Floors you can fit yourself" works. "Elevate your space" says nothing.
- `heroBody`: one or two sentences with facts such as range, material or sizes.
- `values`: three facts a buyer can check. Never "premium quality" or "best service".
- `storyBody`: something useful about choosing or using the product.
- `faq`: 4 to 6 questions buyers of this product really ask. Shipping and return answers must match the config.
- Buttons name the result: "See all rugs", not "Discover more".

## 5. Review the pictures

Open `.screens/`, phone first. Answer yes to each line, or fix it.

- [ ] Can a stranger say what is sold within three seconds?
- [ ] Is the first photo sharp and well cropped, with no part of the product cut off?
- [ ] Is there one clear first thing to look at on each screen?
- [ ] On a phone, are price, options and Add to cart easy to find on the product page?
- [ ] Do headings break into sensible lines, with no single word left alone?
- [ ] Do card rows line up when product names have different lengths?
- [ ] Is the space between sections even, with no empty gaps?
- [ ] Would the page still be recognisable as this store with the logo covered?
- [ ] Is there nothing left over that you cannot give a reason for?

## Avoid

Purple-to-blue gradients, glass panels, glowing shadows, emoji as icons, small capital labels above every heading, numbered sections without an order, icons in coloured circles, text over busy photos, carousels that move by themselves, and animations on every scroll.

## Going further

When the config is not enough, edit `src/components/` and `src/pages/index.astro`. Keep these hooks, because the scripts and tests use them: `data-price`, `data-id`, `data-add`, `data-now`, `data-option`, `data-thumb`, `data-step`, `data-cart-count`, `data-lines`, `data-checkout`, `data-menu*`.

## Learn from

- [Baymard Institute](https://baymard.com/blog): tested research on product pages, carts and checkouts
- [web.dev Learn Design](https://web.dev/learn/design): responsive layout and type
- [WCAG contrast rule](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html): why text needs 4.5 to 1

Study how good stores solve a problem. Never copy another store's design, photos or text.

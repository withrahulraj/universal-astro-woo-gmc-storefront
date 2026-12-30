# Design guide

The target is a store that looks commissioned, not templated. That comes from choices that fit these products, real copy and careful finishing. More effects do not add value.

## The look every store shares

Clean, open, easy and trustworthy. That is a standard, not a style:
- **Clean:** white space, few colors, one job per section, nothing that blinks or moves by itself.
- **Open:** full price, shipping cost, return cost and contact details are visible before the buyer has to look for them.
- **Easy:** a buyer reaches any product in two taps and finds the price and button without searching.
- **Trustworthy:** real photos, exact facts, real reviews only, no pressure.

## No two stores alike

**The frame decides, not the color.** Two stores with the same header, the same giant name in the footer and the same framed buying column look like one store in two colors. `npm run design -- PRESET` therefore gives each store its own frame. Do not change it back to the one you know.

Start with `npm run designs`. It lists the looks of the stores you built before. Choose something visibly different: another hero, another heading font, another color family, another order of sections. The score compares them and does not stop while a new store looks like an earlier one.

- Do not take the same preset twice in a row, even for a similar product. Any preset can be retuned: `workshop` with a serif and a photo hero is a different store.
- Let the products decide. Two scarf stores differ in photos, price and buyers, so they can differ in design.
- After five stores, make a layout of your own in `src/components/` instead of reusing the five heroes.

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
| `gallery` | Furniture, lighting, rugs, art | Full-width photo, quiet serif, dark footer |
| `loom` | Textiles, scarves, knitwear, cushions, craft | Photo collage, colour stripes, berry red |
| `apothecary` | Skincare, candles, wellness | Soft serif, plum, product row to swipe |
| `field` | Outdoor, garden, sport | Full-width photo, condensed capitals, burnt orange |
| `signal` | Electronics, gadgets, desk | Blue block, one large product |
| `playroom` | Toys, baby, pets, craft kits | Collage, yellow, round corners |
| `atelier` | Fashion, jewellery, watches | Collage, high-contrast serif, wine red |
| `pantry` | Kitchen, coffee, food | Heavy serif, leaf green |
| `wardrobe` | Clothing, shoes | Black on white, very large heading, wide categories |
| `lantern` | Lighting, audio, dark interiors | Dark ground, warm yellow, light serif |
| `showroom` | Furniture, storage | Room photo, leaf green, framed buying column |
| `general` | Mixed catalogs | Clean, indigo |

`npm run design -- suggest` names three that fit and differ from your earlier stores. Choose by what is sold, not by the store's name. In a mixed catalog, follow the category with the most products.

## 3. Make it this store's own

A preset that ships unchanged is unfinished. Change the accent colour, the hero and at least two sections.

**Photos come first.** They fill most of the page, so they decide how it looks.
- Look at every lead photo. Choose the best three yourself and name them in `copy.heroProducts`. Left empty, the store shows whatever is popular, which is rarely the best picture. **The photos must prove the headline:** if it promises color, the first screen shows the most colorful products, not three cream ones. Prefer a person or a room for the large photo, and avoid several plain cut-outs side by side.
- `photos: "blend"` lets photos shot on white take the page's soft colour. Mixed supplier photos then look like one set. Use `"cover"` when most photos show a room or a person.
- No good wide photo? Use `collage`. Never enlarge a small photo.

**Hero:** `cover` for one strong wide photo, `collage` for three good photos, `split` for one square photo, `editorial` for a wide detail, `mosaic` for four even square photos.

**Sections that give a store its character** (turn on in `design.sections`, fill in `copy`):
- `colors`: a product photo for each color that opens a matching page. Take the values from the product photos. Best for textiles, paint, flooring and fashion.
- `lookbook`: three large photos at different sizes, each with a short caption.
- `spotlight`: one product across the full width, with one true thing worth knowing about it.

**Product areas:** `featured` as `feature` (one large, four small), `rail` (swipe sideways) or `grid`. `categories` as `index` (large type list), `banner` (wide photos) or `tiles`. Never use the same grid twice in a row.

**Rhythm:** change something from section to section: large then small, photo then type, white then colour. Six rows of four equal cards is the look to avoid.

**Colour**
- Take the accent from the logo or the products. With brown products choose green, blue or berry, because brown on brown disappears.
- Cream with a serif and dark green is what most tools produce for handmade goods. Choose it only if it is already the brand's look.
- Use the accent for buttons, sale tags and one large block. Tint `surface`, `muted` and `line` slightly toward it.

**Type:** at most two families. Make the difference in size large: a heading 4 to 6 times the text size looks intended, twice the size looks timid. Any Fontsource font works: `"Name Variable"` when a variable version exists, otherwise `"Name"`.

**Menu:** give long category names a short label in `copy.categoryNames`. "Colorful Knitwear & Cardigans" becomes "Knitwear".

**Cards:** `framed` for cut-outs on white, `plain` for full photos, `overlay` only when the bottom of the photos is empty. **Corners:** `0px` to `3px` precise, `8px` to `12px` friendly, `16px` and up playful. **Header and footer:** five of each, see `config.md`.

`npm run design` and the tests check text contrast. Fix every line they print.

**Product page:** the part of the store where people decide. `design.product` and `docs/product-page.md`.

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

Then score each line from 1 to 5, honestly, as a paying client would:

| | 1 | 5 |
|---|---|---|
| First screen | Could belong to any store | Shows this store's best photo and idea at once |
| Photos | Mixed, small or badly cropped | Look like one shoot |
| Type | Everything about the same size | Clear jump from heading to text |
| Colour | Default, or used everywhere | Belongs to the brand, used on purpose |
| Rhythm | The same grid again and again | Each section has its own shape |
| Buying | Price or button hard to find on a phone | Choice, price and button within two swipes |

Write each round in `design-review.json` as described in `score.md`.

## Avoid

Counts that go out of date ("Shop all 21 pieces"), purple-to-blue gradients, glass panels, glowing shadows, emoji as icons, small capital labels above every heading, numbered sections without an order, icons in coloured circles, text over busy photos, carousels that move by themselves, and animations on every scroll.

## Going further

When the config is not enough, edit `src/components/` and `src/pages/index.astro`. Keep these hooks, because the scripts and tests use them: `data-price`, `data-id`, `data-add`, `data-now`, `data-option`, `data-thumb`, `data-pp-*`, `data-cart-count`, `data-lines`, `data-checkout`, `data-bar*`, `data-gallery`, `data-menu*`.

## Learn from others

Galleries, research and tools are in `inspiration.md`.

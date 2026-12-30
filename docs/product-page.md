# The product page

One design for the whole store that adapts to each product by itself. It is the same on Astro, Shopify (Dawn) and WordPress (Flatsome): the source is `starter/kit/design/page.css` and `page.js`.

## What it does with each product

| It looks at | And then |
|---|---|
| The background of the photo | A plain background continues to the edge of the screen, a white one takes the store's soft color, a busy photo gets its own average edge color as a frame. A light one also tints the story section |
| The name | "Scarf – 76 x 27 Inches" becomes a name and a quieter second line. Google still reads the full name |
| "76 x 27 inches" in the name or specifications | A drawing to scale next to a person, a sheet of paper or a bank card. In Baymard's tests [42% of users](https://baymard.com/research-articles/in-scale-product-images) judged size from the pictures |
| "2-Pack" in the name | Price of one piece |
| The description's headings | First paragraph beside the price, the next as the story, the first list as highlights, every other heading as its own part |
| A "Size guide" heading | A window that opens next to the size choice |
| The kind of product | Kits open with what is in the box, floors and lamps with installation |
| Reviews | Shown only when they are real |

Nothing is invented. When a fact is missing, that part is left out.

## So the description decides the quality

A thin description gives a thin page, whatever the design. For each product, starting with the ones that sell:

```html
<p>What it is and what it is good for, in one or two sentences.</p>
<p>One thing the photo does not show: how it feels, fits, sounds or works.</p>
<h2>A heading that names the benefit, not "Key features"</h2>
<ul><li><strong>Short fact</strong> What it means for the buyer.</li> (three to six)</ul>
<h2>Specifications</h2>
<table><tbody><tr><th>Material</th><td>Viscose</td></tr><tr><th>Dimensions</th><td>76 x 27 inches</td></tr></tbody></table>
<h2>Size guide</h2> <table>…</table>
<h2>Care</h2> <p>…</p>
<h2>What is in the box</h2> <ul>…</ul>
<h2>Questions</h2> <p><strong>…?</strong><br>…</p>
```

- Use only what the store, the label or the photos prove. Look at every photo first: it shows colors, edges, fastenings, thickness and use.
- Do not repeat the name as a feature. Leave the SKU out of the specifications.
- "Color: multicolor" says nothing. "Coral, black and grey on one side, coral only on the other" sells.
- Leave out headings with nothing true to say.
- The descriptions belong to the store: show the owner one finished product, and change the rest after a yes. The owner's `Product-seo-optimise-` skill writes the same structure.

## Settings: `design.product`

| Field | Choose |
|---|---|
| `gallery` | `stage` (photo to the edge of the screen), `strip` (photos across the whole screen, text and choice below), `mosaic` (large and small, with margins), `thumbs` (many similar photos), `stack` (few very good photos) |
| `buy` | `plain`, `card` with a frame, or `tint` on a soft ground |
| `side` | Buying column `right` or `left` |
| `facts` | Shipping, returns and contact as a `list` with lines, or in a `row` |
| `story` | Ground behind the reasons to buy: `tint` (color of the photo), `plain`, `strong` (dark) |
| `details` | `index` (heading left, text right), `accordion` (long texts), `open` (short texts) |
| `highlights`, `related` | `true` or `false` |

`npm run design` chooses a combination that no earlier store has. Change it on purpose, not back to the usual one. With one photo per product, take `stage`, `mosaic` or `thumbs`: the photo grows with the buying column.

Colors, fonts and corners come from the store's design. The photo backgrounds are read by themselves: at every build on Astro (`npm run tones`), and in the shop on Shopify and WordPress. After adding products to an Astro store, build again.

## Judge it on the hardest products

Open these six on a phone and on desktop. If they look good, the rest will: the longest name, the most options, one photo, no photo or a tiny one, sold out, on sale.

- [ ] The product is large, whole and sharp in the first screen
- [ ] Price, choice and button are visible after one swipe on a phone
- [ ] Shipping cost, delivery time and who pays a return are beside the button
- [ ] Every option can be pressed, and changes price and photo
- [ ] Nothing says the same thing twice
- [ ] Would a buyer believe the price? If not, the photo or the text is the cause, not the color

## Free sources

| Source | Use |
|---|---|
| [Baymard: product page research](https://baymard.com/research-articles/current-state-ecommerce-product-page-ux) | What large tests found missing: sizes as buttons, scale, return link beside the price, price per piece |
| [Baymard: product pages of real stores](https://baymard.com/ecommerce-design-examples/38-product-page) | More than 1,600 pictures, desktop and phone, with notes. Some findings are paid |
| [NN/g: luxury in online stores](https://www.nngroup.com/articles/luxury-principles-ecommerce-design/) | What makes a page feel expensive: complete detail, real answers in photos, no interruptions |
| [ecomm.design](https://ecomm.design) | Real stores by platform and category |
| `docs/inspiration.md`, `docs/free-resources.md` | More galleries, icons, fonts and photos with their licences |

Study three product pages at the same price level before you change this one. Take an idea, never a design.

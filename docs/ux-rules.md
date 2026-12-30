# Thirty rules for how it is to shop here

They stand in `starter/ux-rules.json`. Check each one on the finished pages, on a phone first, and write the answers in `ux-review.json`:

```json
{ "build": "7af7b343", "rules": {
  "home.say": { "ok": true, "where": "Phone, first screen: 'Leather gloves for cold rides' over the brown pair" },
  "product.scale": { "ok": false, "where": "Gloves have no hand in the photo and no measurements" },
  "checkout.guest": { "ok": "n/a", "where": "Shopify checkout, not part of this design" }
} }
```
`"ok"` is `true`, `false` or `"n/a"`. `"where"` names the page and what you saw. A failed rule costs 1.5 points: fix the page, not the answer.

## Where they come from

| Page | What tests with shoppers show |
|---|---|
| Product | More than half of large stores still hide sizes in a closed list, and most give no price per unit. Shipping cost and return rules are looked for beside the button ([Baymard](https://baymard.com/research-articles/current-state-ecommerce-product-page-ux)) |
| Menu | Home, Shop, About us, Contact us, Track order, FAQ, with the real categories one tap under Shop. More than about eight categories, or a store where people choose by category first: put them on the first level (`design.menu: "categories"`) and the help pages in the top bar. The current one marked, no slider that turns by itself, every mood photo linked to its product ([Baymard](https://baymard.com/research-articles/ecommerce-navigation-best_practice)) |
| Lists | One entry per product with its colors, several photos, filters whose choice stays visible and can be removed ([Baymard](https://baymard.com/research-articles/current-state-product-list-and-filtering)) |
| Checkout | Guest checkout that is easy to see, few fields, one column, errors beside the field, no cost that appears at the end ([Baymard](https://baymard.com/learn/checkout-flow-ux-optimization)) |
| Contact | Phone and email stay visible. A form is an extra way, not a replacement ([Nielsen Norman Group](https://www.nngroup.com/articles/contact-us-pages/)) |

## Faults that clients notice at once

- An empty area under a single product photo, or half a page that is white.
- The product name in capitals over four lines, starting with the store's own name.
- A whole paragraph set in heading size. Large type is for one sentence.
- Flat color fields where products could stand.
- "Key features" as a heading 50 pixels high. Say the benefit, or keep the heading small.
- A contact page with four lines of text.
- Header, text and footer that start at three different distances from the edge.
- Two photos in a gallery that show nearly the same thing.
- The same giant name in every footer you build.
- The store's name, phone or address twice below each other. Opening hours that break in the middle of a time.
- A table of contents on a product page.
- A cut head, collar or sleeve in the first photo.

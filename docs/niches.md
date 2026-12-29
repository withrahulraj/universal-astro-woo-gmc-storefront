# Every kind of product, and no two stores alike

This works for clothing, lighting, furniture, flooring, beauty, tools, toys, food or a mixed shop. The sample products in `npm run mock` and the pictures in these docs are test data. **They are not a reference for how a store should look.** The store's own products and photos are.

## How to decide

1. `npm run design -- suggest` reads the product names, says what kind of store it is, and names three directions that differ from the stores you built before.
2. Look at the photos. They overrule the table: a lamp shop with bright photos on white does not need a dark page.
3. Take a direction, then change **at least four** of these so that it fits this store only: accent color (from the products), background, heading font, hero, categories, product row, cards, order of sections, product page layout, corners.
4. `npm run designs` must show no `TOO SIMILAR`. The score does not stop while it does.

## What each kind of product asks for

| Products | First doubt of the buyer | Photos | Home page starts with | Product page |
|---|---|---|---|---|
| Clothing, shoes | Does it fit me? | A person wearing it, tall crops | Very large heading over a wide photo, or a row to swipe | `mosaic`, size guide next to the size, fit in the first sentence |
| Jewellery, watches, bags | How big is it really, what is it made of? | Close-ups with much space | One product, quiet serif | `stage`, size next to a hand or coin, metal and closure |
| Scarves, bedding, cushions | Color and feel | Flat and in use | Collage or color stripes | `stage`, both sides, care, scale drawing |
| Lighting | How bright, how high, which bulb? | Lit, in a dark room | Dark ground if the photos are dark, one lamp large | `stage`, bulb and cord length first, hanging height |
| Furniture | Does it fit the room and the door? | In a room, then alone | Full-width room photo, then categories | `mosaic` with a framed buying column, measurements first, assembly time |
| Flooring, tiles, wallpaper | How much do I need? | Laid in a room, then the surface | Room photo or surface, firm type | `stage`, coverage of one box, thickness, installation |
| Tools, parts, auto | Is it the right one? | Alone on white, from every side | Clear grid, `banner` categories | `thumbs`, compatibility and numbers first, `open` details |
| Electronics | Does it work with what I have? | One product large | One large product and four small | `stage` or `thumbs`, ports, what is in the box |
| Beauty, candles | Is it right for me? | Texture and pack | Soft color, row to swipe | `stage`, ingredients, how to use. No medical claims |
| Toys, baby, pets | Is it safe, which age or size? | In use, color | Rounded, cheerful, collage | `mosaic`, age or weight first, material |
| Kitchen, food | How do I use and clean it? | In use, on a table | Warm photo, green or red from the product | `stage`, contents, care |
| Outdoor, garden | Does it last out there? | Outside, wide | Full-width photo, narrow capitals | `thumbs` or `stage`, material, weather, size |
| Mixed shop | Can I trust this shop? | Unify the backgrounds | Categories first, then facts | `thumbs`, short texts |

## Signs that you used a template

Any of these means another round:

- The same hero as the last store, with another photo
- The accent color comes from the preset and not from a product or the logo
- Section headings that would fit any shop ("Products", "Our story"). Name what is there: "Lamps over a table"
- The picture-and-text blocks say nothing that only this product needs
- Covered logo test: you cannot tell what kind of shop it is

A store in a field you have built before still gets its own look. Two lamp shops differ in photos, price and buyers.

# Page plan: what goes where

Decide this yourself for every store, before styling. Write it as a table in `PROGRESS.md`: page, section, what the buyer wants to know there, image, words, link. Remove any section for which you have nothing true and useful to say.

## 1. Find the buyer's doubts

Each section answers one doubt. Take them from the research in `docs/content.md` and put the biggest doubt first.

| Product | Usual first doubt | So show early |
|---|---|---|
| Clothing, shoes | Does it fit me? | Person wearing it, sizes, returns |
| Furniture, rugs, flooring | How big is it, does it suit my room? | Room photo, measurements, how much to order |
| Electronics, gadgets | Does it work with what I have? | Compatibility, what is in the box |
| Beauty, wellness | Is it right for my skin? | Ingredients, how to use. No medical claims |
| Toys, baby, pets | Is it safe, which age or size? | Age, material, size next to a hand |
| Tools, parts | Is it the right one? | Measurements, model numbers, use |
| Kitchen, food | How do I use and clean it? | In use, care, contents |
| Gifts, decor | How does it look for real? | Close-up, scale, packaging |

## 2. Home page

| Order | Section | Its job |
|---|---|---|
| 1 | `hero` | What is sold and why here. The strongest photo |
| 2 | `trust` | Shipping, returns, payment, contact in one row. Built from the owner's facts |
| 3 | `colors`, `categories` or `featured` | The fastest way to a product |
| 4 | `lookbook` or `spotlight` | Desire: the product in life, or one product explained |
| 5 | `info` | Two or three picture-and-text blocks that help to choose |
| 6 | `products` | More to browse |
| 7 | `reviews` | Real store reviews. Hidden until there are three |
| 8 | `story`, `faq` | Who you are, last questions |

This is a starting order. Move the section that answers the biggest doubt to place 3.

## 3. Trust, where it matters

- **Home:** the strip under the hero.
- **Product page:** shipping, returns and payment icons beside the buttons. Built in.
- **Cart:** subtotal, shipping, payment icons, links to returns and shipping. Built in.
- **Footer:** address, phone, email, policies, payment icons on every page. Built in.

Trust comes from exact facts: "30-day returns, you pay return shipping" beats "Hassle-free returns". No badges that nobody awarded, no "100% guaranteed", no star rating without reviews.

## 4. Images

| Place | Best image | Shape | At least |
|---|---|---|---|
| `hero` cover | Room, person or landscape with calm space | Wide | 1800 px wide |
| `hero` collage, large | Person with the product, or the most striking product | Upright 4:5 | 1000 x 1250 px |
| `hero` collage, small | Two different colors or categories | Square and 4:3 | 700 px wide |
| `categories` | One typical product, a different one each | Upright or wide | 900 px wide |
| `spotlight` | Close-up or product in use | Square or wide | 1000 px wide |
| `info` | The thing the text explains: a detail, a size, a step | 4:3 | 960 px wide |
| Product, first photo | The product alone, clean background | Square | 1500 px |
| Product, more photos | In use, detail, scale, back, what is included | Square | 1000 px |

- First use the store's own photos. Look through **all** photos of a product, not only the first.
- For mood images without a product, take a free photo from `docs/free-resources.md`, shrink it, save it in `public/`, and note the source in `CREDITS.md`.
- Do not show the same photo twice on a page. Do not enlarge a small photo.
- No text inside images. Write it on the page, so Google and screen readers can read it.
- If a product has only one weak photo, keep it out of the hero and list it for the owner.

## 5. Information on a product page

In this order: name, price, options, buttons, delivery and returns, then what it is, facts and measurements, what is in the box, care, what to know before buying, related products. The page takes the text from the store, so propose better text to the owner where something is missing. See `product-page.md`.

## 6. Category and information pages

- **Category:** two or three sentences that help to choose, then products.
- **Guide:** one question, a clear answer in the first paragraph, steps or numbers, one link to matching products.
- **About, contact, tracking, policies:** complete and plain. See `docs/content.md`.

## 7. Last look

Read the home page aloud from top to bottom. Every section should tell the buyer something new. If two say the same, delete one.

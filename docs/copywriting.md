# Writing: informative, and complete without asking

You are the store's writer. Whatever text is missing, you write it. The owner supplies only what nobody else can know.

## What you write yourself, and where the facts come from

| Missing | You do | Source |
|---|---|---|
| Home, categories, guide, FAQ, About, photo descriptions, Google titles | Write them | Products, photos, competitors' questions, general knowledge you can check |
| Product text that is thin, copied, or a note to the shop | Write a clean one in `products.fixes` | Name, options, specifications, what the photos clearly show |
| Doubtful or wrong product photo | Hide it with `products.hidePhotos` | The photo sheets |
| Picture for the first screen | `npm run hero`, or a free mood photo | The store's own photos, `free-resources.md` |
| Shipping, returns, hours, address, payment | Use what the owner gave. Ask once for the rest | Owner only |
| Material, exact size, weight, origin, safety, what is in the box, when no source names it | **Leave it out**, list it for the owner | Owner or label |
| Reviews, awards, years in business, number of customers | Never | Real ones appear by themselves |

You never change a price, stock, option or size. A photo shows color, shape, fastening and use. It does not show that leather is real or that a jacket is waterproof.

```json
"products": { "fixes": {
  "retro-cafe-racer-gloves": {
    "description": "<p>Short riding gloves with perforated fingers and a snap at the wrist, in brown, black or tan.</p><h2>Made for short rides in warm weather</h2><ul><li><strong>Perforated fingers</strong> Air passes through while you ride.</li>...</ul>",
    "alt": ["Brown gloves seen from above, with a snap at the wrist"]
  }
} }
```
In the Astro store this replaces the text on the page and in the feed, where it is marked as written with AI, as [Google asks](https://support.google.com/merchants/answer/14743464). **On Shopify and WordPress the text in the store itself has to change**, after the owner's yes: Google's app and the feed plugins read it there. A clean page over a dirty text is not finished.

**A text that calls itself a draft is an alarm.** "Final specifications are confirmed against the supplier sample" means that nobody has checked this product. `npm run products` finds such lines. Rewrite the text with what is proven, and tell the owner which products need his confirmation before they are advertised.

**A word torn out leaves a hole.** "In a-look finish" was "in a leather-look finish" before somebody deleted "leather" everywhere. Never search and replace in product texts. Rewrite the sentence, and read it.

**The text does not list its own headings.** "How to style it, Choosing your size, Key details, Specifications" as a bullet list is a table of contents for a robot. The page title for Google names the product, not "5 Perfect Features".

## How to write

- **The first sentence answers: what is it, for whom?** Buyers read little and look for the answer to one question ([Nielsen Norman Group](https://www.nngroup.com/articles/product-descriptions/)).
- **Fact, then meaning:** "190 cm long, so it wraps twice."
- **The swap test:** if the sentence could stand under another product, delete it. "Riders often build a small rotation of essentials" says nothing about this glove.
- One idea in a sentence, about 15 words, everyday words. Active verbs.
- Numbers instead of adjectives: "holds 12 stems", not "generous".
- Say what it is **not**: cover only, runs small, needs a drill. It saves a return and earns trust.
- Never write about the text itself: "this listing focuses on", "this page covers".
- No: elevate, premium quality, must-have, perfect for any occasion, crafted with care, look no further, seamless, timeless.
- Read it aloud. Then check grammar: singular and plural, one spelling in the whole store: a US store writes color and gray, never colour and grey.

## Lengths

| Text | Words |
|---|---|
| Hero heading | 3 to 8 |
| Under it | 15 to 30, with a fact |
| Category introduction | 30 to 60 |
| Beside the price | 15 to 35 |
| Whole product text | 120 to 300, half of it lists and tables |
| Buying guide | 400 to 900, one question, one example with numbers |
| FAQ answer | 15 to 50, complete |
| About | 100 to 200 |
| Photo description | 6 to 15: what is visible |

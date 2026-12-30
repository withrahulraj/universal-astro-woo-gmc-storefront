# Research and content

A design is only as good as what it says. Do this **before** choosing a preset. Write the results in `research.json`, because the score does not stop without it.

## 1. Study five competitors

Search Google the way a buyer would: the main product, the product with a use ("cushion covers for a grey sofa"), and the product with "buy". Choose five stores that sell something similar at a similar price. Leave out marketplaces such as Amazon and Etsy. **At least three must be small independent stores.** They win without a famous name, so they show what builds trust and what buyers of this product need.

Open each on a phone: home, one category, one product, shipping and returns.

```json
{
  "competitors": [
    {
      "url": "https://example-store.com",
      "small": true,
      "firstScreen": "Wide photo of a grey sofa with four cushions, one line, one button",
      "productPage": "Photos left, size on a sofa, price, fabric in one line, then care and returns",
      "doesWell": "Product page shows the size on a sofa, and fabric care in one line",
      "missing": "Does not say if the insert is included. Return cost is hidden in the terms",
      "weDoBetter": "State 'cover only' next to the price and show the return cost on the product page"
    }
  ],
  "mustHave": [
    { "feature": "Size chart on the product page", "seenAt": 4, "ourPlace": "Product description, specifications" }
  ],
  "references": [
    { "url": "https://...", "idea": "One large photo with two small ones, no text on the photos", "howWeUseIt": "Collage hero with the poppy scarf as the large photo" }
  ],
  "client": {}, "directions": [], "decisions": [],
  "buyerQuestions": [
    { "question": "Do 18 inch covers fit 20 inch inserts?", "foundAt": "Google, People also ask" }
  ]
}
```

`client`, `directions` and `decisions` are explained in `analysis.md`.

**Must-haves:** count what most of the five offer, such as a size chart, delivery date, care instructions, comparison, order tracking, guest checkout or sorting. For each, write where this store has it. If the starter lacks something that buyers of this product really need, build it in `src/` and test it. Do not add features only because others have them.

Collect **ten real buyer questions** from "People also ask", competitor FAQs and public reviews of similar products.

**Learn from competitors, never copy them.** No sentences, photos, reviews, tables or policies from their sites, also not reworded line by line. Close the page before you write. Do not name competitors or claim to be better or cheaper than them on the site.

## 2. Turn it into better pages

Google asks for [helpful content made for people](https://developers.google.com/search/docs/fundamentals/creating-helpful-content), with something the other pages do not offer.

| Page | What to write | Where |
|---|---|---|
| Home | What is sold, for whom, one true reason to choose it | `copy` |
| Each category | 2 or 3 sentences: what is in it and how to choose | `copy.categoryIntros` |
| Buying guide, at least one | Answer the hardest question before buying, with an example and numbers | `copy.guides` |
| FAQ, at least six | The buyer questions above. Delivery, returns and payment answers are added by themselves | `copy.faq` |
| About, 80 words or more | Who runs the store, what it sells, how it works. No invented history or team | `copy.about` |

Never state a material, size, origin or test result that is not in the store's data.

## 3. Product text

How to write it, and what you may write without asking: `copywriting.md`.

It lives in WooCommerce or Shopify. Write a proposal, show one product to the owner, and change the store only after a yes.

1. **Title:** product, main feature, color or size. No slogans, no capitals.
2. **First two sentences:** what it is and what it is good for.
3. **Facts as a list:** size, material, what is in the box, care.
4. **What to know before buying:** "cover only", "fits true to size", "needs assembly".

## 4. Reviews and testimonials

**Never write a review or testimonial.** Not as an example, not as a placeholder, not "until real ones arrive", even if you are asked to. Made-up reviews break Google's [misrepresentation policy](https://support.google.com/merchants/answer/6150127), and in the United States the [FTC rule on fake reviews](https://www.ftc.gov/business-guidance/resources/consumer-reviews-testimonials-rule-questions-answers) allows fines for them. Reviews of the same item on a supplier's site or marketplace are not reviews of this store either.

What to do:
- Add `reviews` to `design.sections`. Real WooCommerce reviews appear on the home page once there are three, and on each product page. Until then the section stays hidden.
- Shopify has no public review list. If the store uses a review app, tell the owner that its reviews need that app's own connection.
- With no reviews yet, build trust with things that are true: exact sizes, clear return costs, real contact details, close-up photos.
- Suggest to the owner: ask every buyer for a review a week after delivery, and join [Google Customer Reviews](https://support.google.com/merchants/answer/7124319).

## 5. Pages that must be complete

`verify` fails when one is missing or too thin.

| Page | Must answer |
|---|---|
| Shipping | Where, how long (handling, transit, total), cost, tracking, wrong address, late or lost orders |
| Returns and refunds | Window, condition, exceptions, steps, who pays, fee, refund time, exchanges, damaged items, cancelling |
| Payment | Methods, when the card is charged, tax, currency, declined payments |
| Privacy, terms | What is collected and why, order rules, legal rights |
| Contact | A working way to reach a person, address, hours |
| Track your order | Opens the carrier's own page with the number |
| FAQ, About | See above |

The policies are written from the owner's facts in `store.config.json`, for every target. The format (short answer first, subheadings, tables, lists, jump links) is explained in `policy-format.md`. Do not paste policy text from another store.

# The score: work until it says STOP

```bash
npm run test:all     # checks, builds, runs every test, prints the score
npm run score        # only the score, from the last test results
```

For a Shopify or WordPress store, run `check:launch`, `verify:live` and `score` instead of `test:all` (see `shopify-dawn.md` or `wordpress-flatsome.md`). The points are the same.

The score is out of 100. **The target is 95.** You are finished only when the last line says `STOP`. If it says `KEEP GOING`, do not hand over and do not ask the owner what to improve: the list under `NEXT` tells you.

| Part | Points | Measured by |
|---|---|---|
| Links, pages, feed | 12 | `verify` |
| Buttons, cart, contrast | 8 | `verify:ui` |
| Google rules and facts | 12 | `check:launch` |
| Content | 10 | FAQ, a buying guide of 250 words or more, picture-and-text blocks, category introductions, About text, product texts |
| SEO | 8 | Titles, descriptions, headings, product data |
| Speed | 7 | Weight, time until the main photo, page jumping while loading |
| Design, measured | 13 | Photo share, heading size, sharpness, repeated products, variety of sections |
| How it is to shop here | 10 | The thirty rules in `ux-rules.md`, 1.5 points each |
| Design, judged | 20 | Your own review, below |

`STOP` also needs at least **five different design rounds**, finished **analysis** (`analysis.md`: competitors, the client, three directions, five decisions), and **a look of its own**: a store with the same header, footer and product page as an earlier one never passes, whatever its colors are (`npm run designs`).

## The loop

1. `npm run test:all`.
2. Fix everything under `NEXT`, starting at the top.
3. Open the new pictures in `.screens/`: home, product, collection and cart, on phone and desktop. Put each next to your reference stores.
4. Write a new round in `design-review.json`, with the build number that the score prints.
5. Improve the three weakest things. Go to 1.

Change something real each round. A round with an unchanged design does not count. If a change makes the pictures worse, undo it.

## Reviewing honestly

Judge as a paying client who is comparing your store with the best competitor. **Do not raise a number to reach the target. Change the design.** A 5 means you would put it next to that competitor without an excuse.

```json
{
  "rounds": [
    {
      "build": "7af7b343",
      "scores": {
        "firstScreen": { "points": 4, "why": "Poppy scarf on a model fills the right side, but the button sits far from the text on desktop" },
        "photos":      { "points": 3, "why": "Two cut-outs in the featured row are much smaller than the others" },
        "type":        { "points": 5, "why": "Heading is six times the text and breaks into two even lines on the phone" },
        "color":       { "points": 4, "why": "Berry appears on buttons and the spotlight only, stripes match real products" },
        "rhythm":      { "points": 4, "why": "Collage, stripes, large and small grid, then list. Two photo grids still touch" },
        "buying":      { "points": 4, "why": "Price and options show on the first phone screen, button needs one swipe" }
      },
      "weakest": ["Featured photos have different sizes", "Two grids follow each other", "Button far from the hero text"],
      "clientWouldAsk": [{ "ask": "Can the jacket be larger?", "answer": "Yes, the photo now fills the left half" }],
      "changed": ["Swapped the hero photo for the poppy scarf", "Moved the lookbook between the grids"],
      "pictures": [".screens/phone-home.png", ".screens/desktop-home.png", ".screens/phone-products-NAME.png", ".screens/desktop-products-NAME.png"]
    }
  ]
}
```

`clientWouldAsk` needs **five** entries: what this client would ask you to change when he sees it. Change it before he asks, or write why it stays.

What earns a 5 is in the table at the end of `design.md`.

## When it stops without 95

After 12 rounds the score says `STOP` anyway. Tell the owner the real number and what holds it back, such as small supplier photos. Below 90, do not call the store finished.

Owner facts that are still missing cost no points. They are listed separately, and the site cannot go live without them.

## Without Playwright

Try `npm i --no-save playwright && npx playwright install chromium` first. If that is impossible:

1. Open the home page in your own browser at 390 x 844, run the code from `scripts/audit-page.js` in the page, and save the result as `phone.json`. Do the same at 1440 x 900 for `desktop.json`.
2. Do the manual clicks in `docs/quality-gates.md`.
3. `npm run audit:import -- phone.json desktop.json`, then `npm run score`.

This costs 2 points, because buttons were not tested by machine. Save your own pictures in `.screens/` and name them in the review.

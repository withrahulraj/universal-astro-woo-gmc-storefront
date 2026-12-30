# The final check: before you say "done"

```bash
npm run final -- https://the-address-you-hand-over
```

It takes a few minutes. **You may hand over only when it prints `READY TO SUBMIT`,** or `DESIGN FINISHED, WAITING FOR THE YES` for a store on a test address. A score of 100 does not replace it: the score judges the design, this checks the whole website as it stands on that address.

## What it does

| Part | How |
|---|---|
| Products | Every photo of every product: other people's logos and icons, photos of another product, small or missing ones, claims without proof |
| Facts and identity | Missing facts, name and address of somebody else, words that no buyer should read |
| Links, feed, search data | All links, 404s, titles, product data, prices in feed and page |
| Buttons, menu, cart | Pressed on phone and desktop |
| **Checkout and account** | A real product goes to the real checkout: the loading mark must go away, the card field must fit, a payment method must be there. It never pays |
| **Every page** | Opened on phone and desktop: errors, sideways scroll, empty areas, cut titles, the same question twice, another phone, email or number of return days than in your settings |
| **Your own eyes** | All pages in picture sheets, and ten questions |

## Your part

1. Open **every** picture listed at the end of `FINAL-CHECK.md`. Look at each page, not only at the first.
2. Answer the ten questions in `final-review.json`, in full sentences that name what you saw. "All good" is not an answer.
3. Put the build number it prints in `"build"`.
4. Fix every open line at its cause, build, deploy, run it again. A change makes your old answers invalid, because it can break another page.

Repeat until nothing is open. If one line cannot be solved, say so to the owner in plain words. Never call it done.

- **Slow connection or a time limit?** Run the same command again. It goes on where it stopped, and repeats only what failed. While it has not reached the end, `FINAL-CHECK.md` says `NOT FINISHED`, and that counts as failed. `--fresh` starts from zero.
- Run it on the closed store or the test address before you ask for "go live", and **again on the real domain afterwards**. The checkout often breaks only there.
- More than 160 pages: `FINAL_LIMIT=1000 npm run final -- URL`.
- A Shopify preview: `npm run final -- https://STORE --with "preview_theme_id=ID"`. The page-by-page part then shows the live theme, so look at the preview yourself.
- Without Playwright, do the lists "by hand" in `quality-gates.md` and say so.

## A page that opens is not a page that works

"Status 200", "the form is there" and "the button is there" are not tests. A checkout with all three can still load forever. Only these count: `verify:checkout` says `PASSED`, and you saw `.screens/phone-checkout.png`.

**When the owner says something is broken, it is broken.** Do not answer that it works for you, and do not ask for a screenshot first. Run the test on that address, on a phone size, look at the picture, and find the difference.

## Do not pass your work to the owner

Never write "please open the menu on your phone and see if it works". Opening it is your job, and the phone picture is in `.screens/`. The owner does only three things: give facts, say yes, and place the one real order.

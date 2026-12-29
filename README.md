# Universal storefront designer for WooCommerce and Shopify

Give an AI agent your store link and get back a custom-designed, very light storefront that follows Google Merchant Center rules. No API key needed. The agent chooses the colours, typography and layout, writes the copy, and tests every link and button.

> **AI agents: read [`SKILL.md`](SKILL.md) now and follow it.** It is the master prompt. This page is for people.

## How to use it

Paste this into Muse (or another agent that can run commands) and put your link at the end:

```text
Read https://github.com/withrahulraj/universal-astro-woo-gmc-storefront completely, starting with SKILL.md, and follow it step by step.
Study 5 competitors and free design references first, then decide the colours, typography, layout and content yourself.
Take all the time you need. Keep improving until "npm run score" prints STOP (95 or more). Do not show me an unfinished version.
You may read my store admin in the browser. Ask before you change anything there.
Ask me only for business facts you cannot find.
My store: https://
```

### বাংলায়

১. উপরের লেখাটা কপি করে Muse-এ দিন, শেষে আপনার WooCommerce বা Shopify স্টোরের লিঙ্ক বসান।
২. রং, ফন্ট, লেআউট আর লেখা Muse নিজে ঠিক করবে।
৩. ঠিকানা, শিপিং খরচ, ডেলিভারির সময় আর রিটার্নের নিয়ম না পেলে সে একবারে জিজ্ঞেস করবে। সত্যি তথ্য দিন, কারণ ভুল তথ্যে Merchant Center অ্যাকাউন্ট সাসপেন্ড হতে পারে।
৪. মাঝপথে থেমে গেলে লিখুন: `Read PROGRESS.md and continue.`

## What is inside

| Path | What it is |
|---|---|
| `SKILL.md` | The master prompt |
| `starter/` | A complete store: home, shop, collections, search, product pages with options, cart, contact, about, order tracking, FAQ, buying guides, five policies, real reviews, payment icons, 404, sitemap and Google feed |
| `starter/design-presets.json` | Ten starting designs for different kinds of products |
| `starter/scripts/` | Store reader, design tool, link, button, contrast and weight tests, launch check, mock stores |
| `docs/` | Competitor research and content, the 100-point score, free design inspiration, design guide, working in the owner's browser, Merchant Center rules with sources, free icons, fonts and photos, quality gates, deployment |

## Good to know

- **WooCommerce and Shopify.** The store must be public, without a password page.
- **Before launch, the old store needs its own address**, such as `shop.store.com`. See [`docs/deploy.md`](docs/deploy.md). You can try the design on a test address without moving anything.
- **Deep work takes time.** Expect hours, not minutes. A free plan can run out of usage in the middle. The agent saves its place, so write `Read PROGRESS.md and continue.`
- **No invented reviews.** Real store reviews appear by themselves.
- **Google decides on approval.** The tests remove common causes of rejection. They cannot promise approval.
- **Needs** Node.js 22.23.4 or newer. The browser test also needs Playwright.

To keep it as a skill in Muse, community guides copy the folder to `~/workspace/custom-skills/`, with `SKILL.md` and `skill.yaml` together.

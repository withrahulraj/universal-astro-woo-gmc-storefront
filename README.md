# Store designer for Shopify, WordPress and Astro

Give an AI agent your store link and get back a custom-designed store that follows Google Merchant Center rules: in your Shopify theme (Dawn or Horizon), in WordPress (Flatsome) or as a separate, very light Astro storefront. No API key needed. The agent chooses the colours, typography and layout, writes the copy, and tests every link and button.

> **AI agents: read [`SKILL.md`](SKILL.md) now and follow it.** It is the master prompt. This page is for people.

## How to use it

**[`PROMPTS.md`](PROMPTS.md) has a ready prompt for Flatsome, for Shopify and for Astro**, with lines to fill in. Copy one and send it to Muse (or another agent that can run commands).

In a hurry, this is enough. The agent chooses the platform from the link:

```text
Read https://github.com/withrahulraj/universal-astro-woo-gmc-storefront, starting with SKILL.md, and follow it step by step.
Design this store: https://
```

### বাংলায়

১. [`PROMPTS.md`](PROMPTS.md) থেকে আপনার প্ল্যাটফর্মের প্রম্পট কপি করুন, ঘরগুলো পূরণ করে Muse-এ দিন। Shopify হলে Dawn বা Horizon থিমে, WordPress হলে Flatsome-এ কাজ করবে। Astro চাইলে শেষে লিখুন `in Astro`।
২. রিসার্চ, লেখা, পলিসি, হেডার, ফুটার, হোম পেজ, প্রোডাক্ট পেজ আর টেস্ট Muse একটার পর একটা নিজে করবে।
৩. ঠিকানা, শিপিং খরচ, ডেলিভারির সময় আর রিটার্নের নিয়ম না পেলে সে একবারে জিজ্ঞেস করবে। সত্যি তথ্য দিন, কারণ ভুল তথ্যে Merchant Center অ্যাকাউন্ট সাসপেন্ড হতে পারে।
৪. কাজ শেষ বললে লিখুন: `Send me the table from FINAL-CHECK.md`। সেখানে সব "Passed" না হলে কাজ শেষ হয়নি।
৫. ডিজাইন শেষ হলে Muse স্টোরটা আসল ডোমেইনে তালা দিয়ে রাখবে: ক্রেতা দেখবে "Opening soon", আপনি গোপন লিঙ্কে পুরোটা দেখবেন। দরকার হলে সে দোকানের জন্য একটা YES/NO মেসেজ লিখে দেবে। উত্তরের স্ক্রিনশট Muse-কে দিন, সে নিজে যাচাই করে কয়েক মিনিটে পাবলিশ করবে।
৬. মাঝপথে থেমে গেলে লিখুন: `Run npm run work and continue. Do not wait for me.`
৭. আপনি অফলাইনে থাকলেও কাজ চলবে। যেটার উত্তর লাগবে সেটা সে ড্রাফট করে পাশে রেখে পরেরটা ধরবে, শেষে সব প্রশ্ন একসাথে দেবে।

## What is inside

| Path | What it is |
|---|---|
| `PROMPTS.md` | Ready prompts to copy, for Flatsome, Shopify and Astro |
| `SKILL.md` | The master prompt |
| `starter/` | A complete store: home, shop, collections, search, product pages with options, cart, contact, about, order tracking, FAQ, buying guides, five policies, real reviews, payment icons, 404, sitemap and Google feed |
| `starter/kit/` | The same design for Shopify (sections for Dawn and Horizon) and WordPress (plugin with UX Builder elements), and the shared product page |
| `library/` | Guides on speed, SEO, accessibility and design by Addy Osmani, Vercel and Anthropic, with their licences |
| `starter/design-presets.json` | Thirteen starting designs for different kinds of products |
| `starter/scripts/` | Store reader, design tool, link, button, checkout, contrast and weight tests, the final check of every page, launch check, mock stores |
| `docs/` | Order of work by role, product page, policy format, Shopify and Flatsome guides, competitor research and content, the 100-point score, free design inspiration, design guide, working in the owner's browser, Merchant Center rules with sources, free icons, fonts and photos, quality gates, deployment |

## Good to know

- **WooCommerce and Shopify.** The store must be public, without a password page.
- **Nothing goes live by itself.** Shopify gets a hidden theme, WordPress gets drafts with a private link to the whole new store and a "Take back" button. You say yes first.
- **You can change everything later.** Colors, phone, address, texts, photos and the order of the sections in Flatsome's Theme Options and UX Builder or in Shopify's theme editor. Rows, categories and menu fill themselves: a new product in a category appears without any work.
- **Nothing gets lost.** Texts and photos are saved before the first change, and compared after it. The WordPress plugin keeps a longer text when somebody replaces it with a short one.
- **No two stores look alike.** Each store gets its own combination of header, footer and product page from its address, and the score refuses a repeat.
- **Every page is cross-checked before handover.** The agent must run `npm run final` and send you its table. If a line says "open", the store is not finished. Ask for it: `Send me the table from FINAL-CHECK.md.`
- **Use your own business name, address and phone.** The agent searches them first and stops if they belong to another shop.
- **Astro only:** WordPress keeps the checkout, on the same domain or on its own address such as `shop.store.com`. See [`docs/deploy.md`](docs/deploy.md). You can try the design on a test address without moving anything.
- **Deep work takes a day.** The agent goes through 31 stations from the announcement bar to the last policy, about thirteen hours. Each one ends at a gate, a program that looks at the real page and does not believe the agent. `WORK.json` shows what it saw and changed ([`docs/workday.md`](docs/workday.md)). A new store under eight hours is refused. A free plan can run out of usage in the middle. The agent saves its place, so write `Read PROGRESS.md and continue.`
- **No invented reviews.** Real store reviews appear by themselves.
- **Google decides on approval.** The tests remove common causes of rejection. They cannot promise approval.
- **Needs** Node.js 22.23.4 or newer. The browser test also needs Playwright.

To keep it as a skill in Muse, community guides copy the folder to `~/workspace/custom-skills/`, with `SKILL.md` and `skill.yaml` together.

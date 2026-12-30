# Store designer for Shopify, WordPress and Astro

Give an AI agent your store link and get back a custom-designed store that follows Google Merchant Center rules: in your Shopify theme (Dawn), in WordPress (Flatsome) or as a separate, very light Astro storefront. No API key needed. The agent chooses the colours, typography and layout, writes the copy, and tests every link and button.

> **AI agents: read [`SKILL.md`](SKILL.md) now and follow it.** It is the master prompt. This page is for people.

## How to use it

Paste this into Muse (or another agent that can run commands) and put your link at the end:

```text
Read https://github.com/withrahulraj/universal-astro-woo-gmc-storefront completely, starting with SKILL.md, and follow it step by step.
You may read my store admin in the browser. Ask before you change anything there.
Do every role yourself, one after another, without waiting for me. When something is missing, write it or solve it, and ask me once only for facts that nobody else can know.
Put the finished store on its real domain, closed for visitors, and send me the private link. Publish only after the YES that docs/going-live.md asks for, when I send you the screenshot.
I must be able to edit everything later without you: global settings and UX Builder in Flatsome, theme settings in Shopify.
Design this store: https://
```

### বাংলায়

১. উপরের লেখাটা কপি করে Muse-এ দিন, শেষে আপনার স্টোরের লিঙ্ক বসান। Shopify হলে Dawn থিমে, WordPress হলে Flatsome-এ কাজ করবে। Astro চাইলে শেষে লিখুন `in Astro`।
২. রিসার্চ, লেখা, পলিসি, হেডার, ফুটার, হোম পেজ, প্রোডাক্ট পেজ আর টেস্ট Muse একটার পর একটা নিজে করবে।
৩. ঠিকানা, শিপিং খরচ, ডেলিভারির সময় আর রিটার্নের নিয়ম না পেলে সে একবারে জিজ্ঞেস করবে। সত্যি তথ্য দিন, কারণ ভুল তথ্যে Merchant Center অ্যাকাউন্ট সাসপেন্ড হতে পারে।
৪. কাজ শেষ বললে লিখুন: `Send me the table from FINAL-CHECK.md`। সেখানে সব "Passed" না হলে কাজ শেষ হয়নি।
৫. ডিজাইন শেষ হলে Muse স্টোরটা আসল ডোমেইনে তালা দিয়ে রাখবে: ক্রেতা দেখবে "Opening soon", আপনি গোপন লিঙ্কে পুরোটা দেখবেন। দরকার হলে সে দোকানের জন্য একটা YES/NO মেসেজ লিখে দেবে। উত্তরের স্ক্রিনশট Muse-কে দিন, সে নিজে যাচাই করে কয়েক মিনিটে পাবলিশ করবে।
৬. মাঝপথে থেমে গেলে লিখুন: `Read PROGRESS.md and continue.`

## What is inside

| Path | What it is |
|---|---|
| `SKILL.md` | The master prompt |
| `starter/` | A complete store: home, shop, collections, search, product pages with options, cart, contact, about, order tracking, FAQ, buying guides, five policies, real reviews, payment icons, 404, sitemap and Google feed |
| `starter/kit/` | The same design for Shopify (Dawn sections) and WordPress (plugin with UX Builder elements), and the shared product page |
| `library/` | Guides on speed, SEO, accessibility and design by Addy Osmani, Vercel and Anthropic, with their licences |
| `starter/design-presets.json` | Thirteen starting designs for different kinds of products |
| `starter/scripts/` | Store reader, design tool, link, button, checkout, contrast and weight tests, the final check of every page, launch check, mock stores |
| `docs/` | Order of work by role, product page, policy format, Shopify and Flatsome guides, competitor research and content, the 100-point score, free design inspiration, design guide, working in the owner's browser, Merchant Center rules with sources, free icons, fonts and photos, quality gates, deployment |

## Good to know

- **WooCommerce and Shopify.** The store must be public, without a password page.
- **Nothing goes live by itself.** Shopify gets a hidden theme, WordPress gets drafts and a "Take back" button. You say yes first.
- **Nothing gets lost.** Texts and photos are saved before the first change, and compared after it. The WordPress plugin keeps a longer text when somebody replaces it with a short one.
- **No two stores look alike.** Each store gets its own combination of header, footer and product page from its address, and the score refuses a repeat.
- **Every page is cross-checked before handover.** The agent must run `npm run final` and send you its table. If a line says "open", the store is not finished. Ask for it: `Send me the table from FINAL-CHECK.md.`
- **Use your own business name, address and phone.** The agent searches them first and stops if they belong to another shop.
- **Astro only:** WordPress keeps the checkout, on the same domain or on its own address such as `shop.store.com`. See [`docs/deploy.md`](docs/deploy.md). You can try the design on a test address without moving anything.
- **Deep work takes a day.** The agent goes through 27 stations from the logo to the last policy, about twelve hours, and `WORK.json` shows what it saw and changed at each one ([`docs/workday.md`](docs/workday.md)). Fewer than seven hours for a new store means that something was skipped. A free plan can run out of usage in the middle. The agent saves its place, so write `Read PROGRESS.md and continue.`
- **No invented reviews.** Real store reviews appear by themselves.
- **Google decides on approval.** The tests remove common causes of rejection. They cannot promise approval.
- **Needs** Node.js 22.23.4 or newer. The browser test also needs Playwright.

To keep it as a skill in Muse, community guides copy the folder to `~/workspace/custom-skills/`, with `SKILL.md` and `skill.yaml` together.

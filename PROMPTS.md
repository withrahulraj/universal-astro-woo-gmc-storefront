# Ready prompts

Copy one, fill in the lines between the two rows of `=`, send it to Muse. Leave a line empty when you do not know it: the agent looks for it in the store and asks you once for what is left. Never write a guess, because a wrong address or delivery time can suspend a Merchant Center account.

**বাংলায়:** যেটা লাগবে সেটা কপি করুন, `=` দাগের ভেতরের ঘরগুলো পূরণ করুন, Muse-এ দিন। না জানলে ঘর খালি রাখুন, আন্দাজে লিখবেন না। শুধু `STORE LINK` আর `JOB` দেওয়া জরুরি।

| Line | What to write | Example |
|---|---|---|
| STORE LINK | The store's address. Required | `https://store.com` |
| JOB | `NEW DESIGN`, or `START AGAIN` when an earlier design should go | `NEW DESIGN` |
| BUSINESS | Name, address, phone, email, hours, as the client gave them | |
| SHIPPING | Countries, cost, days to prepare, days on the way, ships from | `US only, free, 1-2 days, 3-7 days, Texas` |
| RETURNS | Days, who pays the way back, fee, days until the refund | `30 days, buyer pays, no fee, 7 days` |
| PRODUCTS | Material, brand, size chart, if the client told you | `real cowhide, own brand, chart attached` |
| WISHES | Colors, stores he likes, what he does not want | |
| PLUGINS, APPS | `yes` lets Muse add free, light ones alone. `no`: it asks | `yes` |
| TEST PLACE | Where the design may stand before it is live | see each prompt |

## 1. Flatsome (WordPress)

```text
Read https://github.com/withrahulraj/universal-astro-woo-gmc-storefront (run git pull if you have it), starting with SKILL.md, and follow it.
Target: wordpress. Design this store in Flatsome.

================ ORDER ================
STORE LINK:
JOB (NEW DESIGN or START AGAIN): NEW DESIGN
BUSINESS (name, address, phone, email, hours):
SHIPPING (countries, cost, handling days, transit days, ships from):
RETURNS (days, who pays, fee, refund days):
PRODUCTS (material, brand, size chart):
WISHES (colors, stores the client likes, what he does not want):
PLUGINS (may Muse add free ones on its own?): yes, when the design needs it and stays light
TEST PLACE (staging link, or "private view"): private view
================ END ==================

An empty line: find it in the store or its admin, and ask me for what is left in the one message at the end. Never invent it.

You may without asking: read the store and its admin, install the "Store Design" plugin and prepare drafts, as long as visitors see no change. Ask me first for everything visitors can see, and for every change of a product.
If an earlier version of the plugin is live, work on the staging copy. Without staging, ask me before you upload.
Test place without staging: the private view of the plugin (docs/wordpress-flatsome.md). Visitors see the old store the whole time.

1. Follow docs/workday.md: first the whole store once on the test place, then npm run work, all 31 stations from the announcement bar and the logo to the last policy. Each has its own time, three rounds and a gate that opens the real page. At least 8 to 10 hours. Never change a gate, never write a false entry.
2. I am offline. Work non-stop until every station is done. Do not ask "shall I continue?", do not schedule anything for later. Where you need my answer or my yes: make it as a draft, do not publish it, npm run work -- park "the question", go on with the next. Send me all questions in one message at the end.
3. npm run backup before any text changes, npm run compare after it. Never shorten a text, never one template for many products.
4. Guide: docs/wordpress-flatsome.md. For START AGAIN use its section "Start again from the beginning".
5. I must be able to edit everything alone and nothing may break when I touch it: colors, fonts, header and buttons in Theme Options, all pages, home and footer in UX Builder, section by section. No fixed values in Custom CSS, no page as one block of HTML, PHP and CSS only where no setting can do it. Everything dynamic: a new product in a category appears by itself on home, menu and shop. Prove it with npm run probe.
6. Header: Home, Shop with the categories, About us, Contact us, Track order, FAQ. Full width, beautiful on phone and desktop, very light. Weigh the page before and after every plugin.
7. Use free resources widely (docs/free-resources.md). Make mood pictures yourself where the store has none, never a product photo.
8. Rank Math, photo descriptions, tables, size charts and links: docs/seo.md. No ERROR left in npm run links.
9. At the end open every page once more on phone and desktop, then npm run score and npm run final --with the key of the private view, and fix every open line.

Send me: the link of the private view or staging, pictures of home, shop, product, checkout and footer on phone and desktop, the table from FINAL-CHECK.md, the result of npm run work -- state, and one list of what you need from me.
Go live only after my YES and as docs/going-live.md says.
```

## 2. Shopify (Dawn or Horizon)

```text
Read https://github.com/withrahulraj/universal-astro-woo-gmc-storefront (run git pull if you have it), starting with SKILL.md, and follow it.
Target: shopify. Design this store on the theme it uses now, Dawn or Horizon. Another theme: use Dawn.

================ ORDER ================
STORE LINK:
JOB (NEW DESIGN or START AGAIN): NEW DESIGN
BUSINESS (name, address, phone, email, hours):
SHIPPING (countries, cost, handling days, transit days, ships from):
RETURNS (days, who pays, fee, refund days):
PRODUCTS (material, brand, size chart):
WISHES (colors, stores the client likes, what he does not want):
APPS (may Muse add free ones on its own?): yes, when the design needs it and stays light
TEST PLACE: hidden theme in this store
================ END ==================

An empty line: find it in the store or its admin, and ask me for what is left in the one message at the end. Never invent it.

You may without asking: read the store and its admin, add the design as a hidden theme, and create pages whose address is not used yet. Never touch the live theme. Ask me first before you replace a page, a policy or a menu that exists, and for every change of a product.

1. Follow docs/workday.md: first the whole store once on the test place, then npm run work, all 31 stations from the announcement bar and the logo to the last policy. Each has its own time, three rounds and a gate that opens the real page. At least 8 to 10 hours. Never change a gate, never write a false entry.
2. I am offline. Work non-stop until every station is done. Do not ask "shall I continue?", do not schedule anything for later. Where you need my answer or my yes: make it as a draft, do not publish it, npm run work -- park "the question", go on with the next. Send me all questions in one message at the end.
3. npm run backup before any text changes, npm run compare after it. Never shorten a text, never one template for many products.
4. Guide: docs/shopify-dawn.md. For START AGAIN use its section "Start again".
5. I must be able to edit everything alone in the theme editor and nothing may break when I touch it: colors, fonts, header, footer, home sections, product page. Policies in Settings, information pages in Pages. Liquid and CSS only where no setting can do it. Everything dynamic: a new product in a collection appears by itself. Prove it with npm run probe.
6. Header: Home, Shop with the collections, About us, Contact us, Track order, FAQ. Full width, beautiful on phone and desktop, very light. Weigh the page before and after every app.
7. Use free resources widely (docs/free-resources.md). Make mood pictures yourself where the store has none, never a product photo.
8. Search listings, photo descriptions, tables, size charts and links: docs/seo.md. No ERROR left in npm run links.
9. Test the hidden theme, not the live one: every test gets --with "preview_theme_id=NUMBER". Then open every page once more on phone and desktop, npm run score and npm run final with the same number, and fix every open line.

Send me: the preview link of the hidden theme, pictures of home, collection, product, cart and footer on phone and desktop, the table from FINAL-CHECK.md, the result of npm run work -- state, and one list of what you need from me.
Publish the theme only after my YES and as docs/going-live.md says.
```

## 3. Astro

```text
Read https://github.com/withrahulraj/universal-astro-woo-gmc-storefront (run git pull if you have it), starting with SKILL.md, and follow it.
Target: astro. Design this store as a separate Astro storefront. Products and payment stay in the store.

================ ORDER ================
STORE LINK (WooCommerce or Shopify, with the products):
JOB (NEW DESIGN or START AGAIN): NEW DESIGN
FINAL DOMAIN:
CHECKOUT (same domain, or its own address such as shop.store.com):
BUSINESS (name, address, phone, email, hours):
SHIPPING (countries, cost, handling days, transit days, ships from):
RETURNS (days, who pays, fee, refund days):
PRODUCTS (material, brand, size chart):
WISHES (colors, stores the client likes, what he does not want):
TEST PLACE: free workers.dev address
================ END ==================

An empty line: find it in the store or its admin, and ask me for what is left in the one message at the end. Never invent it. If CHECKOUT is empty, explain both ways in three lines and recommend one.

You may without asking: read the store and its admin, build, and deploy to the test address when Cloudflare is signed in. Ask me first for the real domain, DNS, routes, WordPress or Shopify settings, and for every change of a product.

1. Follow docs/workday.md: first the whole store once on the test place, then npm run work, all 31 stations from the announcement bar and the logo to the last policy. Each has its own time, three rounds and a gate that opens the real page. At least 8 to 10 hours. Never change a gate, never write a false entry.
2. I am offline. Work non-stop until every station is done. Do not ask "shall I continue?", do not schedule anything for later. Where you need my answer or my yes: make it as a draft, do not publish it, npm run work -- park "the question", go on with the next. Send me all questions in one message at the end.
3. npm run backup before any text changes, npm run compare after it. Never shorten a text, never one template for many products.
4. Guides: docs/deploy.md and docs/checkout.md. For START AGAIN make a new copy of starter/, take only proven facts from the old settings, and run npm run design -- PRESET --new.
5. I must be able to change facts, texts, colors and fonts in store.config.json. Tell me in three lines how to do it and how to publish again.
6. Titles, photo descriptions, tables, size charts, links, sitemap and product feed: docs/seo.md. No ERROR left in npm run links.
7. Test the cart and the way to the checkout with npm run verify:checkout. Stop before "Place order". Then npm run test:all, npm run score and npm run final, and fix every open line.

Send me: the test link, pictures of home, shop, product, cart and footer on phone and desktop, the table from FINAL-CHECK.md, the result of npm run work -- state, and one list of what you need from me.
Connect the real domain only after my YES and as docs/going-live.md says.
```

## Short prompts for later

**It stopped in the middle**
```text
Run npm run work and read PROGRESS.md. Continue from there without stopping. I am offline: draft what needs my answer, park it, go on.
```

**It says "finished"**
```text
Send me the table from FINAL-CHECK.md and the result of npm run work -- state. If a line is open, you are not finished: continue.
```

**Repair one thing**
```text
Repair only this: [WHAT AND ON WHICH PAGE].
Run git pull, then npm run work -- only [STATIONS] --owner "[MY WORDS]". Backup first, find the cause, show me before and after on phone and desktop. Change nothing else. Ask before visitors see it.
```

**The shop answered YES** (add the screenshot)
```text
Here is the answer of the shop. Check it and go on as docs/going-live.md says. When it is a clear yes and every line of the final check is passed: GO LIVE.
```

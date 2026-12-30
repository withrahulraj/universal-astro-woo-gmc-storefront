# Google texts, photo descriptions, links

Do this when the pages are finished. A search text describes a page that exists.

## In WordPress with Rank Math

Every change in the store needs the owner's yes. Show him the list first, as a table: page, old text, new text.

| Where | Field | Write |
|---|---|---|
| Every product, category, page | Title | What it is, first. 45 to 60 characters, store name last: `Brown Perforated Riding Gloves, MotoStore` |
| Same | Description | 120 to 155 characters: what, for whom, one fact, what the buyer gets. Another one for every page |
| Same | Focus keyword | The words a buyer would type. One page for one phrase. The points in Rank Math are a hint, not the aim: never repeat a phrase to reach 100 |
| Rank Math > Titles & Meta | Templates for products and categories | A sensible default for products you did not write by hand |
| Rank Math > Sitemap | Products, categories, pages | On. Cart, checkout, account, wishlist and old second pages out |
| Rank Math > WooCommerce, Schema | Product | On. Brand only when it is the real brand |
| Rank Math > Redirections | Old addresses | From every old page to the one that stays |

- **No number tricks:** "5 Perfect Features", "Best", "Ultimate" in a title promise something the page does not hold.
- **Do not promise in the description what the page does not say.** Google shows both.
- The plugin of this repository writes descriptions for its own information pages into Rank Math when the field is empty. It never overwrites yours.
- Shopify: the same texts under **Search engine listing** of each product, collection and page. Astro: they come from `store.config.json`.

## Photo descriptions (alt)

Google calls the alt text the most important information about a picture, and warns against filling it with keywords ([Google Images](https://developers.google.com/search/docs/appearance/google-images)). People who cannot see the photo hear it.

- **Say what is visible**, in 6 to 15 words: "Brown perforated riding glove, palm with padded knuckles". Not "gloves best leather gloves buy".
- **Another text for every photo:** front, back, lining, detail, worn. Look at the photo before you write.
- Write it in the **media library**, so that it goes with the photo everywhere. The gallery of our plugin reads it there.
- Rank Math can fill missing ones (Modules > Image SEO, then General Settings > Images). Its format starts as `%filename%` ([Rank Math](https://rankmath.com/kb/set-alt-and-title-attributes-for-images)): set it to the title, and treat it as a stopgap. It gives nine photos the same words.
- Decoration gets an empty alt.
- New photos: file name with words, `brown-riding-glove-palm.webp`. Do not rename existing files, their addresses would break.

`npm run products` lists photos whose description is missing, a file name, or the same nine times.

## Contents, tables, charts: only where they help

| Part | Where it belongs | Where not |
|---|---|---|
| Contents with jump links | Policies and guides with more than four sections. Our pages make it by themselves | Product pages. The headings there are the contents |
| Specification table | Every product with more than three hard facts: material, weight, closure, lining, pockets, origin | Sizes and colors alone: the buttons show them already |
| Size chart | Everything worn: `copy.sizeCharts`, once for all products of a kind | Invented numbers. No chart is better than a guessed one |
| Comparison table | Category or guide, when two or three kinds are confused | A table with one column |
| Questions | When buyers really ask them, at most six on a product | The same six under every product |

## Links

`npm run links -- https://STORE` opens every page and tries every link, also those inside category and product texts.

| It says | Usual cause | Do |
|---|---|---|
| The address is broken: `.../jacket/"` | A quotation mark slipped into the link of a text | Open that text, write the link again |
| Answers 404 | Product or page gone, or renamed | Link to what replaced it, and redirect the old address |
| Leads by a detour | An old address with a redirect | Write the final address |
| Leads to a test address | Built on a test domain | Change it to the real one |
| Jumps to something that is not there | Heading was changed | Give the heading its id |

Ask before you change a link in the store, one yes for the whole list. Run it again until no ERROR is left.

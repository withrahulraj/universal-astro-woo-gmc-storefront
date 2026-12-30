# Going live

The order of the steps, and how the finished store waits closed on its real domain: `going-live.md`. This file explains the addresses and Cloudflare.

Each step here changes something public. Get the owner's yes first.

## 1. Two addresses

There are two ways. Choose with the owner before you deploy.

| | Two addresses | One domain |
|---|---|---|
| Buyers see | `store.com`, then `shop.store.com` to pay | `store.com` all the way |
| WordPress | Moves to a subdomain | Stays where it is |
| Needs | Backup and an address change | The domain on Cloudflare, and a Worker **route** |
| Risk | Payment and email links after the move | The checkout, if the route is set up wrongly |

### Two addresses

- `https://store.com` shows this new site (`siteUrl`)
- `https://shop.store.com` runs WordPress and the checkout (`wooUrl`)

Moving WordPress to a subdomain affects payment settings, webhooks, email links and plugin licences. Take a full backup and let someone who manages the hosting do it. WordPress explains the address change [here](https://developer.wordpress.org/advanced-administration/upgrade/migrating/).

### One domain

Set `siteUrl` and `wooUrl` to the same address. The storefront then passes these on to WordPress by itself: `/checkout`, `/my-account`, `/wp-json`, `/wp-content`, `/wp-admin`, and every address with `?wc-ajax=`, `?wc-api=` or `?add-to-cart=` (`src/middleware.ts`).

1. The domain's DNS record keeps pointing to the WordPress server, with the orange cloud on.
2. Add a **route**, `store.com/*`, to the Worker, and one for `www` if it is used. **Not a custom domain:** there the Worker replaces the server behind it, and WordPress can no longer be reached. [Routes](https://developers.cloudflare.com/workers/configuration/routing/routes/) run in front of the server.
3. Add routes **without a Worker** for `store.com/wp-content/*`, `store.com/wp-includes/*` and `store.com/wp-admin*`. Photos and admin pages then skip the Worker and do not use up the free requests.
4. `/?wc-ajax=` cannot get its own route, because routes do not read what follows the `?`. That is why the storefront passes it on. Never remove that part.
5. In WordPress and Cloudflare, do not cache `/checkout`, `/my-account` and `/wp-json/wc/`.
6. Test at once, at a quiet hour: `npm run verify:checkout -- https://store.com`. If it fails, remove the route. The old store is back within seconds.

A payment plugin that uses its own address on the site: add it to the lists at the top of `src/middleware.ts`.

The checkout and account pages still wear the WordPress theme. For the store's colors and fonts there, install the plugin from `npm run theme -- wordpress` (set `target` to `wordpress` for that one command), after a yes from the owner. It contains `kit/wordpress/checkout.css`.

For **Shopify**, the store and checkout keep running on Shopify. Use `https://name.myshopify.com` as `wooUrl`, or connect `shop.store.com` to Shopify as its primary domain. Buyers pay on Shopify's own checkout.

To try the design first without any move, leave WordPress where it is and put this site on a test address, such as the free `workers.dev` one. The site tells Google to ignore any address other than `siteUrl`, so a test address stays out of search. Do not send a test address to Merchant Center.

After the move:
- Old `/product/...`, `/product-category/...` and the usual policy, about and contact addresses redirect to the new pages by themselves. Add any others in `astro.config.mjs`.
- Hide the old shop pages on the subdomain from Google, so each product exists once. Keep the checkout, `/wp-json/wc/store/` and product photos reachable.

## 2. Deploy to Cloudflare Workers

The starter uses Astro's Cloudflare adapter. Set a `name` for the store in `cloudflare.config.ts`, then:

```bash
rm -f .env                        # never publish with the mock store connected
npm run check:launch              # must print READY
npm run build
npx cf deploy --prebuilt --dry-run
npx cf deploy --prebuilt
```

The owner signs in to Cloudflare. Never ask for a password in chat.

To deploy from GitHub instead, connect the repository in the Cloudflare dashboard under Workers & Pages, with build command `npx cf build` and deploy command `npx cf deploy --prebuilt`. Source: [Astro on Cloudflare](https://docs.astro.build/en/guides/deploy/cloudflare/). 

### Connect the real domain

```bash
npm run golive -- https://the-tested-address      # must print YES
```

It needs the owner's words "GO LIVE", a finished `final` check of this exact build, and a clear identity.

- **Two addresses:** add the domain as a [custom domain](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/).
- **One domain:** add a **route**, never a custom domain (see above). With a custom domain the page opens and the checkout loads forever.

Within five minutes: `npm run verify:checkout -- https://store.com --quick`. It needs no browser and takes seconds. If it says `FAILED`, remove the route or domain first and look for the cause afterwards.

## 3. Test the live site

```bash
npm run verify -- https://store.com
npm run verify:ui -- https://store.com
npm run verify:checkout -- https://store.com
npm run final -- https://store.com      # runs all of them, and every page: docs/final-check.md
```
Then do the "Only on the real store" list in `quality-gates.md`.

## 4. Google

1. Add the site to Search Console and submit `https://store.com/sitemap.xml`.
2. In Merchant Center, add `https://store.com/feed/gmc.xml` as a product source that Google fetches daily.
3. If an older feed exists, set `products.feedIdPrefix` so the ids stay the same, and remove the older feed. Two feeds with different ids create duplicates.
4. Enter the same shipping and return rules as on the site.

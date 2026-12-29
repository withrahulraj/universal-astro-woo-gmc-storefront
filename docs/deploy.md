# Going live

Each step here changes something public. Get the owner's yes first.

## 1. Two addresses

The new site and WordPress cannot share one address. The usual setup:

- `https://store.com` shows this new site (`siteUrl`)
- `https://shop.store.com` runs WordPress and the checkout (`wooUrl`)

Moving WordPress to a subdomain affects payment settings, webhooks, email links and plugin licences. Take a full backup and let someone who manages the hosting do it. WordPress explains the address change [here](https://developer.wordpress.org/advanced-administration/upgrade/migrating/).

To try the design first without any move, leave WordPress where it is and put this site on a test address, such as the free `workers.dev` one. Do not send a test address to Merchant Center.

After the move:
- Old `/product/...` and `/product-category/...` links redirect to the new pages by themselves.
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

To deploy from GitHub instead, connect the repository in the Cloudflare dashboard under Workers & Pages, with build command `npx cf build` and deploy command `npx cf deploy --prebuilt`. Source: [Astro on Cloudflare](https://docs.astro.build/en/guides/deploy/cloudflare/). Then add the domain as a [custom domain](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/).

## 3. Test the live site

```bash
npm run verify -- https://store.com
npm run verify:ui -- https://store.com
```
Then do the "Only on the real store" list in `quality-gates.md`.

## 4. Google

1. Add the site to Search Console and submit `https://store.com/sitemap.xml`.
2. In Merchant Center, add `https://store.com/feed/gmc.xml` as a product source that Google fetches daily.
3. If an older feed exists, set `products.feedIdPrefix` so the ids stay the same, and remove the older feed. Two feeds with different ids create duplicates.
4. Enter the same shipping and return rules as on the site.

# Free icons, fonts, photos and tools

Everything here can be used in a commercial store at no cost under its licence. Licences were checked on December 29, 2026. Check again before relying on one.

## Icons

| Source | Licence | Use |
|---|---|---|
| [Lucide](https://lucide.dev/icons) | ISC | **Already installed.** Default for everything |
| [Phosphor](https://phosphoricons.com) | MIT | Softer look: `npm i @phosphor-icons/core` |
| [Tabler](https://tabler.io/icons) | MIT | Very large set: `npm i @tabler/icons` |
| [Heroicons](https://heroicons.com) | MIT | Small, neutral set: `npm i heroicons` |
| [Simple Icons](https://simpleicons.org) | CC0 | Brand logos. Logos stay trademarks: show a payment or social logo only if the store really uses it |

To add a Lucide icon, add one import and one name in `src/lib/icons.ts`. Use one icon family per store.

## Payment icons

The icons in `starter/public/payments/` come from [payment_icons](https://github.com/activemerchant/payment_icons), the open set started by Shopify (MIT). The marks stay trademarks of Visa, Mastercard and the others. Show only what the checkout accepts, do not recolour or stretch them, and keep them all the same size. For another version, use the brand's own page, such as the [Visa Brand Center](https://corporate.visa.com/en/about-visa/brand.html).

## Fonts

[Fontsource](https://fontsource.org) serves open fonts as npm packages, so the site loads nothing from outside. All fonts in the presets use the SIL Open Font License. Set the name in `store.config.json` and run `npm run design`.

| Mood | Display | Body |
|---|---|---|
| Firm, technical | Archivo, Sora | Archivo, Public Sans |
| Quiet, premium | Newsreader, Bodoni Moda | Instrument Sans |
| Warm | Fraunces, Young Serif | Figtree |
| Outdoor | Barlow Condensed | Public Sans |
| Friendly | Bricolage Grotesque | Nunito Sans |

## Photos

First choice: the store's own product photos. The sources below are for mood images only, such as the hero or story. **Never use a stock photo as a product photo.**

| Source | May I use it in a store? | Not allowed |
|---|---|---|
| [Unsplash](https://unsplash.com/license) | Yes, no credit needed | Building a rival photo service |
| [Pexels](https://www.pexels.com/license/) | Yes, no credit needed | Suggesting that people or brands in the photo endorse you, use as a logo |
| [Pixabay](https://pixabay.com/service/license-summary/) | Yes, no credit needed | Photos with visible brands for commercial use, misleading use, use as a logo |

- Download the photo, save it as WebP or JPEG in `public/`, about 2000 pixels wide and under 300 KB. Do not link to the photo site.
- Set `copy.heroImage` to `/hero.webp` and describe the photo in `copy.heroImageAlt`.
- Note the page address of each photo in `CREDITS.md`.
- The photo must not show a product the store does not sell.

## Free checking tools

| Tool | Checks |
|---|---|
| [Rich Results Test](https://search.google.com/test/rich-results) | Product data as Google reads it |
| [PageSpeed Insights](https://pagespeed.web.dev) | Speed on phones |
| [Schema validator](https://validator.schema.org) | JSON-LD |
| [WAVE](https://wave.webaim.org) | Accessibility |
| [Squoosh](https://squoosh.app) | Makes photos smaller |

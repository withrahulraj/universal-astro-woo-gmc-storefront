# Free icons, fonts, photos and tools

Everything here can be used in a commercial store at no cost under its licence. Licences were checked on December 29, 2026. Check again before relying on one.

## Which role needs what

| Role (`roles.md`) | Look here first |
|---|---|
| Researcher | "Buyers and words" below, `inspiration.md` |
| Art director | Fonts, color and scale tools, `inspiration.md` |
| Content writer, policy writer | "Clear writing and policies" |
| Home and product page | Photos, illustrations, icons, photo repair |
| Tester, critic | "Free checking tools" |

Use what the store needs. Three well-chosen sources beat thirty open tabs.

## Icons

| Source | Licence | Use |
|---|---|---|
| [Lucide](https://lucide.dev/icons) | ISC | **Already installed.** Default for everything |
| [Phosphor](https://phosphoricons.com) | MIT | Softer look: `npm i @phosphor-icons/core` |
| [Tabler](https://tabler.io/icons) | MIT | Very large set: `npm i @tabler/icons` |
| [Heroicons](https://heroicons.com) | MIT | Small, neutral set: `npm i heroicons` |
| [Iconoir](https://iconoir.com) | MIT | Thin, elegant lines, suits fashion and jewellery: `npm i iconoir` |
| [Feather](https://github.com/feathericons/feather) | MIT | Few, very simple icons: `npm i feather-icons` |
| [Simple Icons](https://simpleicons.org) | CC0 | Brand logos. Logos stay trademarks: show a payment or social logo only if the store really uses it |

A hundred icons sorted by kind of product, with care symbols, are already here: `icons.md`. Use one icon family per store.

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

More sources:

| Source | Licence | Note |
|---|---|---|
| [Google Fonts](https://fonts.google.com) | Shown on each font's page, mostly the SIL Open Font License | Good for searching and comparing. Install the font through Fontsource |
| [Fontshare](https://www.fontshare.com) | Free for commercial use, but [not open source](https://www.indiantypefoundry.com/news/introducing-fontshare) | Fonts seen less often. Read the licence of the font first, keep it with the files, and do not pass the font files on by themselves. The build only installs Fontsource fonts, so the file must be added by hand |

## Color, spacing and size

| Tool | Licence | Use |
|---|---|---|
| [Radix Colors](https://www.radix-ui.com/colors) | MIT | Tested steps from background to text, also for dark stores |
| [Leonardo](https://leonardocolor.io) | Apache 2.0 | Makes a color that reaches exactly the contrast you ask for. For an accent from a product photo that is too light for a button |
| [Open Props](https://github.com/argyleink/open-props) | MIT | Ready values for spacing, shadows and curves. Copy the few you need |

## Photos

First choice: the store's own product photos. `npm run hero` turns them into the first-screen picture (`hero-image.md`). The sources below are for mood images only, such as the hero or story. **Never use a stock photo as a product photo.**

| Source | May I use it in a store? | Not allowed |
|---|---|---|
| [Unsplash](https://unsplash.com/license) | Yes, no credit needed | Building a rival photo service |
| [Pexels](https://www.pexels.com/license/) | Yes, no credit needed | Suggesting that people or brands in the photo endorse you, use as a logo |
| [Pixabay](https://pixabay.com/service/license-summary/) | Yes, no credit needed | Photos with visible brands for commercial use, misleading use, use as a logo |

| [Burst by Shopify](https://shopify.com/stock-photos/) | Yes, no credit needed. Credit is welcome ([about](https://www.shopify.com/stock-photos/about-us)) | See the licence linked on its page |
| [The Met, Open Access](https://metmuseum.org/about-the-met/policies-and-documents/image-resources) | Yes, CC0, only images with the Open Access icon | Images without that icon. Textiles, furniture, ornament: good for a story section |
| [Openverse](https://openverse.org) | Only results whose licence allows commercial use. Openverse [does not check the licences](https://openverse.org/about) | "NC" (non-commercial) and "ND" (no changes) results. Open the original page and confirm before use |

- Download the photo, save it as WebP or JPEG in `public/`, about 2000 pixels wide and under 300 KB. Do not link to the photo site.
- Set `copy.heroImage` to `/hero.webp` and describe the photo in `copy.heroImageAlt`.
- Note the page address of each photo in `CREDITS.md`.
- The photo must not show a product the store does not sell.

## Repair the store's own photos

Often better than a stock photo. Work on copies, never overwrite the store's files, and show the owner before and after.

| Tool | Licence | Use |
|---|---|---|
| [Squoosh](https://squoosh.app) | Free | Smaller files in the browser |
| `sharp`, already installed | Apache 2.0 | Resize and convert many photos with a short script |
| [rembg](https://github.com/danielgatis/rembg) | MIT, the models have their own licences | Removes a messy background: `rembg i -m isnet-general-use in.jpg out.png`. **Always name a model.** Its `bria-rmbg` model needs a paid agreement for commercial use. `isnet-general-use` and `u2net` are Apache 2.0, `birefnet-general` is MIT |
| [Real-ESRGAN](https://github.com/xinntao/Real-ESRGAN) | BSD | Enlarges a small photo. It guesses detail, so never use it where texture, print or color must be exact, and never as a product's main photo without the owner's yes |
| [SVGO](https://svgo.dev) | MIT | Smaller logos and icons: `npx svgo logo.svg` |

## Illustrations and patterns

For empty pages, a 404 or a small accent. Never instead of a product photo.

| Source | Licence | Note |
|---|---|---|
| [Open Doodles](https://opendoodles.com/about) | CC0 | Hand-drawn people |
| [Hero Patterns](https://heropatterns.com) | CC BY 4.0 | Quiet backgrounds. Name the author in `CREDITS.md` and on the site |

**Not for you:** [unDraw](https://undraw.co/license) is free for people, but its licence does not allow automated downloads or AI use without written permission. If the owner wants one, the owner downloads it.

## Buyers and words

| Source | Use |
|---|---|
| Google search, "People also ask" and the suggestions while typing | Real questions in the buyers' own words |
| [Google Trends](https://trends.google.com) | Compare up to five words: "area rug" or "carpet"? [How Google suggests using it](https://developers.google.com/search/docs/monitor-debug/trends-start) |
| [Shopping trends in Merchant Center](https://support.google.com/merchants/answer/13542370) | What people look for in this category. Needs the owner's account |
| Search Console, when the owner has it | Words the store is already found for |

## Clear writing and policies

| Source | Licence | Use |
|---|---|---|
| [GOV.UK: clear language](https://guidance.publishing.service.gov.uk/writing-to-gov-uk-standards/writing-guidelines/clear-language/) | Free to read | Short common words, sentences under 25 words, paragraphs of five sentences at most |
| [Basecamp policies](https://github.com/basecamp/policies) | CC BY 4.0 | Model for plain policies. Adapted text needs their credit line |
| [Automattic Legalmattic](https://github.com/Automattic/legalmattic) | CC BY-SA 4.0 | Terms and privacy texts by the makers of WordPress.com. Adapted text needs credit and must stay under the same licence, so prefer it as a model for structure |

## Free checking tools

| Tool | Checks |
|---|---|
| [Rich Results Test](https://search.google.com/test/rich-results) | Product data as Google reads it |
| [PageSpeed Insights](https://pagespeed.web.dev) | Speed on phones |
| [Schema validator](https://validator.schema.org) | JSON-LD |
| [WAVE](https://wave.webaim.org) | Accessibility |
| [axe-core](https://github.com/dequelabs/axe-core-npm) (MPL 2.0) | **Built in.** `verify:ui` and `verify:live` run it: missing labels, wrong roles, names for screen readers |
| [linkinator](https://github.com/JustinBeckwith/linkinator) (MIT) | Every link of a site: `npx linkinator https://STORE --recurse`. Use it on a big store, `verify` reads only part of it |
| [Lighthouse](https://github.com/GoogleChrome/lighthouse) (Apache 2.0) | Speed without Google's website: `npx lighthouse https://STORE --view` |

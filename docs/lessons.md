# Mistakes that really happened

From live stores built with this repository. Read the left column before you hand over. Each one now has a test, but the test sees only what it was built for.

| What went wrong | Why | What to do | Caught by |
|---|---|---|---|
| **The checkout loaded forever**, two black balls over the order and the card field | One domain for storefront and WordPress. WooCommerce calls `/?wc-ajax=...` on the home address, and the storefront answered with the home page | One-domain setup in `deploy.md`. Test the checkout on the real domain | `verify:checkout` |
| **The store used another shop's name, address and phone** | The domain had an earlier owner. Nobody searched | `identity.md` before anything else | `inspect`, `check:launch` |
| Logos, icons and other products' photos in galleries and in the Google feed | Imported with the product. The list of problems was printed and then ignored | Look at the photo sheets, `products.hidePhotos` | `products` |
| The owner was asked to test the phone menu | The agent did not look itself | Test it, then report | `final` |
| "Handmade", "artisan", "hand-dyed" in names and categories without proof | Copied from the supplier | Ask for proof, or remove the word | `products` |
| Card number field too narrow for the date and code | Box in a box in a box on the checkout | `kit/wordpress/checkout.css` | `verify:checkout` |
| A category called "Home" in the menu | Shortened from "Home textiles" | A label says what is inside | `check:launch` |
| Page title ending in "..., w" | Cut at 65 letters | Fixed in the layout. Keep the tagline under 45 letters | `final` |
| The same question twice in the FAQ | Own answers next to automatic ones | Fixed. One answer per topic | `final` |
| "Secure WooCommerce checkout" in the text for buyers | Written from the builder's view | Say what the buyer gets | `check:launch` |
| The account page in the old look: other menu, logo without a link | Only the new pages were tested | WordPress pages belong to the store too | `verify:checkout` |
| Product with "One Size" in the name and as an option, shown twice in the cart | Option with one value | Ask the owner to make it a simple product | `products` |
| **Two stores, the same design.** Header, footer and product page were identical, only the colors differed | The starter had two headers and two footers, and the same preset was taken again | Every store gets its own frame. Look at both stores side by side | `design`, `score` |
| **Checkout loaded forever a second time** | The store ran on `store.com`, the checkout on `www.store.com` | One spelling everywhere: `checkout.md` | `verify:checkout --quick` |
| "Because this is a draft listing, final specifications are confirmed against the supplier sample", in heading size on a product page | Text for the shop copied as text for buyers | Read every product text. Rewrite it in `products.fixes`, tell the owner which facts are unconfirmed | `products`, `check:launch` |
| Contact page with four lines and half a screen of nothing | Only the required facts were filled in | `structures.md`: common questions, a way to write, then the details | You |
| Six flat color fields, 300 pixels high, in place of products | Decoration instead of help | Every color shows a product | `check:launch` |
| Billing fields 110 pixels wide in half of a column | The theme's columns were left on | Look at the checkout on a desktop too | `verify:checkout` |
| A zoom button that covered the first small photo | Tested with one layout only | Open every kind of product | `verify:ui` |
| Heads and collars cut off, price and button below the first screen, a grey scrollbar | A layout with photos across the screen, chosen because it was new | That layout is gone. New is no reason: product whole, button beside it | `verify:live` |
| "Table of Contents" twice on a product page, with ten dead lines below | An SEO template copied into the product text | Taken out by itself in Astro and WordPress. On Shopify clean the text | `products` |
| Phone and address in a column 36 pixels wide on the contact page, every test green | Nobody opened the picture after an edit | Open every picture after every change | `verify:ui`, `verify:live` |
| Owner cannot change a color or the phone number alone | Values fixed in CSS and in page text | Global settings and UX Builder: `wordpress-flatsome.md` | You, step 5 there |
| The same green jacket for four categories | Each category showed its first product, and one product stood in all four | Every category its own photo | `verify:live` |
| Store name three times in the footer, hours broken in the middle of a time | Fields printed as they came | `structures.md`, Footer | You |
| Two return policies and two tracking pages, linked from different places | Old pages stayed beside the new ones | Choose one, redirect the other | `verify:live`, Prepare |
| Header narrower than the page, other ground color in the shop | Theme width left at 1080 | One width, one ground | `verify:live` |
| **47 product texts of up to 1,000 words replaced by one template of 70 words** | "Clean 22 texts" was done with a loop over all products | Backup first, repair the sentence, compare after: `copywriting.md` | `compare`, the plugin, `check:launch` |
| Name, colors, shipping and returns three times on one product page | Short text, description and page all said the same | Say every thing once | `products`; the page leaves repeats out |
| Handling "1 to 2 days" on the home page, "1 to 3 days" in the policy, FAQ and terms | New pages beside old ones | All pages from the settings, all together | `verify:live` |
| Shipping, payment, privacy and FAQ in the old format, returns and contact in the new one | Pages with the same address were left alone | They get the new text when the design goes live | Prepare |
| A line of small text at the left edge above "Returns and refunds" | Search description saved as excerpt, and Flatsome prints excerpts | Fixed | You |
| "Garments in-look and Aviator-Style finishes" in the FAQ | The word before "-look" was deleted everywhere. It decides whether the product is real leather | Ask what was there, ask the owner for the material | `verify:live`, `products` |
| Black and tan gloves shown with the brown photo | Options without their own photo | Photo for every color, or ask | `products` |
| Links to `/product/jacket/"` in category texts | A quotation mark in the link | Write the link again | `links` |
| The video icon in the header opened one single video | Link copied from the browser | Social icons lead to the store's own profile | You |
| A hidden Shopify theme "passed", but the test had opened the live one | The preview number was missing in some tests | `--with "preview_theme_id=..."` in every test, they check the number | All tests |
| The header had only categories. Nobody found "Contact us" or the tracking page | The six entries that every visitor looks for were left to chance | Home, Shop, About us, Contact us, Track order, FAQ | gate `header` |
| A new product had to be added to the home page by hand | The row held a fixed list | Rows, categories and footer fill themselves | gate `editable` |
| The agent stopped at night with one question | It waited for the owner | Draft, `park`, go on. One message at the end | `work` |
| Finished in half an hour | The aim was to finish | `workday.md` | `work`, `final` |
| **"Checkout works, status 200"**, while the owner said it does not | Only the page was opened. The address behind it still answered with the home page | `npm run verify:checkout -- URL --quick`, then without `--quick` | `verify:checkout` |
| Went live although the final check had stopped halfway | "The network was slow" was taken as good enough | Run it again, it goes on where it stopped | `golive`, `final` |
| A public Google Maps page was accepted as proof of ownership | It showed the same name, address, phone and even the domain | `identity.md`: what is proof | `golive`, `check:launch` |
| The task said "hat store", the store sold leather jackets | A prompt was copied from another store | Compare the task with the products, name the difference in one line, and design for the real products | You |

Found a new kind of mistake? Fix it, then write it in `PROGRESS.md` under "Lessons" and tell the owner, so that it can be added here.

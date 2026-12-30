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
| **"Checkout works, status 200"**, while the owner said it does not | Only the page was opened. The address behind it still answered with the home page | `npm run verify:checkout -- URL --quick`, then without `--quick` | `verify:checkout` |
| Went live although the final check had stopped halfway | "The network was slow" was taken as good enough | Run it again, it goes on where it stopped | `golive`, `final` |
| A public Google Maps page was accepted as proof of ownership | It showed the same name, address, phone and even the domain | `identity.md`: what is proof | `golive`, `check:launch` |
| The task said "hat store", the store sold leather jackets | A prompt was copied from another store | Compare the task with the products, name the difference in one line, and design for the real products | You |

Found a new kind of mistake? Fix it, then write it in `PROGRESS.md` under "Lessons" and tell the owner, so that it can be added here.

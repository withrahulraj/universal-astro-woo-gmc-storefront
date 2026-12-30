# How each page is built

From top to bottom. The starter builds these; your work is the right content, photos and order. Leave out a part for which there is nothing true to say.

## Above everything
1. **Announcement bar:** one true sentence that helps to decide, under 80 characters, one line on a desktop
2. **Header:** logo to the home page, then **Home, Shop, About us, Contact us, Track order, FAQ**, then search, account, cart. The categories open under Shop. On a phone everything stands behind one menu button, search and cart stay outside

**Full width.** The first screen, colored grounds and large photos run from edge to edge. Words and product rows keep one common line left and right on every page, because lines that run across a wide screen are hard to read.

## Home
1. What is sold, the strongest photo, one button
2. Shipping, returns, payment, contact: one quiet row
3. The fastest way to a product: categories or featured products, **within the first two screens**
4. One product or idea told well (`spotlight`, `lookbook`)
5. Help to choose: two or three picture-and-text blocks (`info`)
6. More products, then real reviews if there are three
7. Who you are in two sentences, last questions

Each category shows another product. Each part has another shape than the one before. `colors` needs a product photo for each color (`slug`).

## Category
Path, name, two or three sentences that help to choose, number of products with filter and sorting, products, pages. The first products are visible without scrolling on a desktop, and after one swipe on a phone.

## Product
Photos and buying side by side: path, name, price, one or two sentences, options as buttons, stock, quantity, button, shipping and returns, payment icons. Then the reason to buy, facts in a table, size guide, care, questions, reviews, similar products. Details: `product-page.md`.

**Photos.** The first one shows the whole product. A cut collar, sleeve or head is a fault: `contain` for a product on a plain ground, `cover` only for rooms and moods. Price, options and button are visible without scrolling on a desktop: never put a wide row of photos above them. A visible scrollbar in a gallery looks broken.

## Cart
Photo, name, option, price, quantity, remove. Beside it: subtotal, shipping rule, one large button, payment icons, returns.

## Checkout
Contact, address, shipping method, payment, in one column, with the order beside it. No menu full of links, no coupon box above the first field, no banner. Repairs: `checkout.md`.

## Contact
1. "How can we help?" and how fast you answer (`contact.replyTime`, only if the owner said it)
2. **The three questions behind most messages, with their links**: where is my order, returns, before you buy
3. Write: subject, name, order number, message. With `contact.formEndpoint` it sends directly, without it the form opens the buyer's own email app with everything filled in
4. Phone, email, hours, address, always visible. A note that returns need a confirmation first

Four lines of address on an empty page are not a contact page. A map only when people can visit.

## Footer
Name once. If the legal name is the same, do not repeat it. Address, then the hours, **one line for each group of days**. Phone and email once: when the question row above shows them, the address block does not. Then one line that says what is sold here (`description`, up to 28 words), and three columns: **Shop** (the categories, all products, size guide), **Store** (About, contact, tracking, questions, social profiles) and **Policies**. Payment icons at the end. All of it comes from the settings. A footer that holds only an address and policies sends nobody back to the products.

## About
Who runs the store and what it sells, with two real product photos. Two or three short paragraphs. Then what is sold, with links to the categories, and a table: address, hours, ships from, delivery, cost, returns, business address. No invented year, family story, team or workshop.

## Policies
Short answer in a table, jump links, details: `policy-format.md`.

## FAQ
Grouped by before buying, delivery, returns, payment. An answer is complete in itself: number, condition, link.

## Track your order
A field for the number, the carriers, what happens on which day, what to do when it is late.

## 404 and empty search
Say what happened, a search field, the categories. Never a dead end.

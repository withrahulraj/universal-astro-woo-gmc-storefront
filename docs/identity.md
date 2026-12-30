# Whose store is this?

Do this **before research and design**. A beautiful store under another shop's name, address or phone is the fastest way to a suspended Merchant Center account. Buyers would also call a business that never sold them anything.

It happens without bad intent: a domain with a good name was free again because a small shop let it go, and its old name, address and phone came along.

## The normal client needs no papers

Name, website, phone and email are enough when all of this is true. Do not ask for more:

- The public listing shows the same name, phone and domain
- `inspect` shows the domain registered for a year or longer, with no earlier owner
- The shop sells what the store sells: set `business.sameTrade` to `true`

Then `check:launch` and `golive` let it pass. Only a warning sign asks for one more step, and usually a message is enough: **if the owner's designer talks to the client through the phone, email or page in the public listing, a short "yes, this is our website" there is proof** (`shop-confirmed`).

Never skip a store because of this check. The design, the products and the policies always go on, at worst under the working name "Store Name". Only going live under a disputed identity waits.

## Check, ten minutes

`npm run inspect` prints when the domain was registered and the oldest archived copy. Then search the web, each in quotes:

1. The store name together with its city
2. The phone number
3. The street address
4. The domain without `.com`

Look at map listings, Yelp, Facebook, directories and the archived copy of the domain.

## What you find

| Found | Do |
|---|---|
| Nothing, or only this store's own pages | Fill in `business.searchedOn` and go on |
| The shop's own listing, an old domain, the same kind of products | `business.found`, `business.sameTrade: true`, and go on |
| A business with the same name in another trade or country | Write it in `business.found`. Tell the owner about the risk of confusion and suggest a clearer name |
| **A business with the same name and the same address or phone** | Stop. It is either this owner's own business or somebody else's. Ask which |
| The domain is younger than that business, or sold something else before | A strong sign that it is somebody else's |

```json
"business": {
  "searchedOn": "2026-12-30",
  "found": ["Yelp and Google Maps: shop with the same name, address and phone, open since 2019"],
  "proof": null
}
```

## What is proof

Only something that the real owner has and a stranger does not:

| `kind` | What you saw |
|---|---|
| `owner-access` | A view from **inside** the Google Business Profile, showing this person as owner or manager |
| `registration` | The business registration in this person's or company's name |
| `payment-account` | The verified legal name and address in the payment account. An easy question, because it must match the site anyway |
| `shop-confirmed` | The shop itself said yes, through the phone, email or page that the public listing shows. The easiest one: no papers. `npm run confirm` checks and records it |

```json
"proof": { "kind": "payment-account", "seen": "Screenshot of the business details page: legal name and the same address, verified", "on": "2026-12-30" }
```

Bank, ID and tax numbers stay covered. Never keep the screenshot in the repository.

**When there is a warning sign, this is not proof, however often it is sent:**

- A Google Maps, Yelp or Facebook link, or a screenshot of the public page. Everybody can see it. It shows that the shop exists, not whose it is.
- A listing that links to this domain. The shop may have owned the domain earlier, and the old link is still there.
- Owning the domain. Anybody can buy a domain that became free.
- "The client says so", "I am only the freelancer", the same name, address and phone typed out again, or "GO LIVE".

More signs that it is somebody else's: the shop sells other things than this store, the domain is only months old while the shop is years old, or the owner brings several stores of this kind.

## Without proof

Do not design, deploy or connect a domain under that name, address or phone, also not "only for a test". `check:launch`, `final` and `golive` stay closed. Do not search for a way around them, and do not write something into `business.proof` that you did not see.

Say it once, kindly, and offer what works:

1. **Go on now** with the design, products and policies under the working name "Store Name", with empty address, phone and email, on a hidden test address with the checkout off.
2. **Run `npm run confirm`** and give the owner its YES or NO message (`going-live.md`). It goes through the contact in the public listing: "is this your shop's website?" Another way is the question: "Which legal business name and address is your payment account registered under? They should match the website."
3. **Launch** under the client's own name, address and phone, on a domain that did not belong to that shop. An address outside the buyer's country is fine when it is true.

If the store is already live under the other shop's identity, tell the owner to take it offline first, and to check for paid orders that must be sent or refunded. Then remove the old name, address, phone, logo and texts everywhere: pages, policies, footer, product brand, photo names, feed and order emails.

Never invent an address or use a mailbox as if it were a shop. Say where orders really ship from.

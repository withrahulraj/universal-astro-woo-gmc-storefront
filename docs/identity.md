# Whose store is this?

Do this **before research and design**. A beautiful store under another shop's name, address or phone is the fastest way to a suspended Merchant Center account. Buyers would also call a business that never sold them anything.

It happens without bad intent: a domain with a good name was free again because a small shop let it go, and its old name, address and phone came along.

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
| A business with the same name in another trade or country | Write it in `business.found`. Tell the owner about the risk of confusion and suggest a clearer name |
| **A business with the same name and the same address or phone** | Stop. It is either this owner's own business or somebody else's. Ask which |
| The domain is younger than that business, or sold something else before | A strong sign that it is somebody else's |

```json
"business": {
  "searchedOn": "2026-12-30",
  "found": ["Yelp: shop with the same name and phone, open since 2019"],
  "proof": null
}
```

## Proof

"Yes, it is mine" is not proof when the search says otherwise. Good proof: the business's own Google profile or Facebook page links to this domain, or the owner shows the registration in their name and manager access to that profile. Ask them to cover ID and tax numbers. Write in `business.proof` what you saw.

**Without proof:** do not design, deploy or connect a domain under that name, address or phone, also not "only for a test". Offer the way that works: the same products under the owner's own name, address and phone, on a new domain. An address outside the buyer's country is fine when it is true. Then remove the old name, address, phone, logo and texts everywhere: pages, policies, footer, product brand, image names, order emails.

Never invent an address or use a mailbox as if it were a shop. Say where orders really ship from.

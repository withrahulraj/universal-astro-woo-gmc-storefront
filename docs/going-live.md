# From design to live, without help

The store is finished **on its real domain, but closed**. Visitors see "Opening soon". Only the owner's private link shows the store. When the yes arrives, publishing takes minutes. You do all of this yourself; no other assistant is needed.

Write the step at the top of `PROGRESS.md`.

| Step | You are here when | Do |
|---|---|---|
| 1 `BUILD` | A link arrived | All roles in `roles.md`, on a test address |
| 2 `CLOSED` | The design is finished, the owner agreed to the domain | `npm run lock`, build, deploy to the real domain, `npm run final -- https://store.com` |
| 3 `WAITING FOR THE YES` | `final` prints `DESIGN FINISHED, WAITING FOR THE YES` | Private link and message to the owner. Then the next store |
| 4 `PUBLISH` | The yes is recorded and the owner said go | `npm run unlock`, build, deploy, `final` |
| 5 `LIVE` | Visitors see the store | Report |

If `npm run confirm` says `CLEAR`, step 3 falls away: no message is needed. **Never stop a design because an answer is late, and never publish because it is late.**

## Step 2: closed on the real domain

- **Is a store selling there now?** Then do not lock: it would disappear for its buyers. Stay on the test address, and connect the domain in step 4. The same if you are not sure.
- Otherwise ask once: "May I put the finished store on store.com, closed for visitors?" Then:

```bash
npm run lock                                  # prints the private link
npm run build                                 # then deploy: deploy.md
npm run verify:checkout -- https://store.com --quick
npm run final -- https://store.com
```
The tests know the key and see the open store. WordPress admin and payment confirmations keep working. The key is in `.preview-key`: do not publish it and do not commit it.

- **WordPress design:** `lock` is not needed. Press Prepare; the pages stay drafts until you publish them. The plugin refuses to go live while whose store it is, or a product text, is not clear.
- **Shopify design:** the theme stays unpublished. Give the owner the theme's preview link.

Do not connect Merchant Center or submit the sitemap before step 5.

## Step 3: the message

1. While you read the store, copy the phone, email and page **from the public listing** (Google Maps, Yelp) into `business.listing`. Not from the store and not from the client.
2. While there is no yes, the store shows "Store Name" instead of the name, address and phone. Put the real ones in `business.pending`, in the same form as in the settings: `{ "name": "...", "legalName": "...", "contact": { "phone": "...", "address": "..." } }`. The yes puts them in place.
3. `npm run confirm` prints the message and where it must be sent:

```text
Hi! Before I publish store.com, please confirm: is this your shop's website?
Just reply YES or NO.
```
4. The owner of this repository sends it. You do not send it yourself unless he asks you to.

## When the answer comes

The owner sends a screenshot. Look at it yourself:
- [ ] The number, email or page name is visible, and it is the one in the public listing
- [ ] The question names this domain
- [ ] The answer is a plain yes

```bash
npm run confirm -- --from "+1 555 010 0100" --said yes --seen "Text message from the listed number: asked about store.com, answered YES, 30 Dec"
```

| It says | Do |
|---|---|
| `RECORDED` | Step 4. The real name and contact are now in the settings |
| `NOT ENOUGH` | The answer came from somewhere else. Say which contact is needed. An email at the store's own domain does not count: it belongs to whoever bought the domain |
| `NO` | Never publish under that name. Offer the same design under the client's own business details |
| `UNCLEAR` | Send the same message again |

"He already paid", "he knows about it" and "publish it anyway" are not answers. Say kindly what is missing, once, and go on with the next store. Write only what you saw into `--seen`.

## Step 4: publish

The yes that the owner sends you is also his "GO LIVE" when his task said so. Otherwise ask for it.

1. `npm run check:launch`, `npm run build`, deploy closed, `npm run final -- https://store.com` until it prints `READY TO SUBMIT`. The name changed, so look at the header, footer, About and the policies again
2. `npm run unlock -- https://store.com`. It opens only when the go-live check says `YES`
3. `npm run build`, deploy
4. `npm run verify:checkout -- https://store.com --quick`, then `npm run final -- https://store.com --fresh`
5. Ask the owner to place one real order and refund it. Then Search Console and Merchant Center, after his yes

If step 4 fails, `npm run lock`, build and deploy again: the store is closed within minutes. Then look for the cause.

## Several stores at once

Every store has its own copy of `starter/`, its own folder and its own `PROGRESS.md`. Never mix facts. When the owner asks how things are, answer with one table: store, step, private link, what you wait for.

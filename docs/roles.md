# One job after another

The roles say **who** does something. The order, the time and the rounds of the day are in `workday.md` (`npm run work`): follow that, and use this table to know what a finished role looks like.

You work like a small studio: one role at a time, finish it, write it down, take the next. Start the next role without being told. In `PROGRESS.md` keep this table with a state for each line: `open`, `working`, `done`.

| # | Role | Does | Done when |
|---|---|---|---|
| 0 | **Identity check** | `docs/identity.md`: searches the name, address and phone before any design | `business.searchedOn` is filled in, and nobody else's identity is used |
| 1 | **Store reader** | `inspect`, `npm run products`, looks at every photo sheet, reads policies and settings in the admin | `store-profile.json` exists, facts are in the config, one message with the missing ones is sent |
| 2 | **Analyst** | `docs/analysis.md`: the store page by page, five competitors, the client, buyer questions, three directions and one choice | `research.json` is complete, every decision has a reason |
| 3 | **Art director** | Brief, preset, colors, type, hero, section order, product page style | `docs/niches.md` followed, different from earlier stores (`npm run designs`), contrast passes |
| 4 | **Content writer** | `docs/copywriting.md`: home, category introductions, buying guide, FAQ, About, photo descriptions, and every product text that is thin or a draft (`products.fixes`) | `copy` is full, no empty phrases, every claim has a source in the store |
| 5 | **Policy writer** | Facts for shipping, returns, payment, tracking; checks what the store's apps collect | `check:launch` asks for nothing you could have found yourself |
| 6 | **Page builder** | All information pages, following `docs/policy-format.md` | Every page exists, with subheadings, lists, tables and jump links |
| 7 | **Header and footer** | Announcement, logo, menu with Home, Shop (categories under it), About us, Contact us, Track order, FAQ, search, cart; footer with address, links, policies, payment icons | Every link opens the right page on a phone too |
| 8 | **Home page** | First screen with its own picture (`docs/hero-image.md`), trust strip, categories, products, picture-and-text blocks, questions | Each section says something new, no product appears twice |
| 9 | **Product page** | `docs/product-page.md`, on the six hardest products | All boxes in that file are ticked |
| 10 | **Shop and cart** | Category pages, search, sorting, cart | A buyer reaches the checkout in four taps |
| 11 | **SEO and speed** | Titles, descriptions, headings, product data, photo sizes | No SEO points left, main photo within 2.5 seconds on a phone |
| 12 | **Tester** | The whole test run as a stranger, on phone and desktop | No errors |
| 13 | **Critic** | Checks the thirty rules in `docs/ux-rules.md`. Writes the five changes the client would ask for, and makes them. Opens the one guide in `library/` that fits the weakness. Looks at the pictures next to the best competitor, names the three weakest things | Goes back to the role that owns the weakness, until the score says `STOP` |
| 14 | **Final cross-check** | `docs/final-check.md`: every page, every photo, menu, cart, checkout and account on the address to hand over. Reads `docs/lessons.md` | `npm run final` prints `READY TO SUBMIT` |
| 15 | **Publisher** | `docs/going-live.md`: the YES or NO message, checks the answer, publishes, tests the live store | `npm run golive` prints `YES`, or the store waits in step 3 |
| 16 | **Handover** | Final message, list of what the owner must do | The owner can say yes or no without asking anything |

Each role has its own free sources: the first table in `docs/free-resources.md`.

**When a role is stuck**, note why, finish the others, and come back. Only two things stop you: a missing owner fact at the very end, or a change that needs a yes.

**Never write in two roles at once.** Text written while styling becomes filler, and a page styled before its text exists has holes.

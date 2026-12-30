# How an information page is written

For shipping, returns, payment, privacy, terms, contact, FAQ, tracking and About. The reader wants one answer and leaves. A page of paragraphs hides it.

**The pages are written for you.** Put the owner's facts in `store.config.json`; `src/lib/pages.mjs` turns them into finished pages for Astro, Shopify and WordPress in the format below. Write by hand only when the store needs a page or section that the file does not have, and then follow the same rules.

## The order on a policy page

1. **Page title**, one `h1`. In WordPress and Shopify the page title is already the `h1`, so do not add another.
2. **Date and one line** that says what the page covers.
3. **In short:** a table with the three or four facts most people came for.
4. **On this page:** jump links to every section, when there are more than four sections.
5. **One section per question**, each with its own `h2`.
6. **Contact:** the last section on every policy.

## Which form for which text

| The text is | Write it as | Example |
|---|---|---|
| Facts with a name and a value: times, costs, who pays | Table | Handling, 1–2 business days |
| Steps in a fixed order | Numbered list | How to return an item |
| Several things of equal weight, no order | Bullet list | Items that cannot be returned |
| Different cases with different answers | Bullets that start with the case in bold | **Lost:** we send a replacement |
| One fact or a condition | One short paragraph, at most three sentences | Return window |
| A question buyers ask in their own words | Question that opens (`details`) | FAQ page |

- **Subheading:** two to five words that name the topic: "Return costs". Not a sentence, not "Important information". Use a real heading, never bold text that looks like one.
- **First sentence of a section answers it.** Reasons and exceptions come after.
- **Two list items or fewer** are a sentence, not a list. More than seven need two lists or a table.
- **Never write the same fact twice with different words.** The product page, FAQ and policy all take it from the config.

## Links

- **Jump links:** give the heading an id made from its words (`<h2 id="return-costs">`) and link to `#return-costs`. Every jump link needs its target.
- **Between policies:** link the first time another page is needed. Shipping links to tracking, terms link to shipping and returns, payment links to returns.
- **The link text says where it goes:** "returns policy", never "click here".
- Email and phone are always links (`mailto:`, `tel:`).

## What must be in it

Google asks that a return policy also covers a change of mind, states the time frame, the method and any fees, and opens without signing in ([return policy](https://support.google.com/merchants/answer/14011730)). It must match the policy set in Merchant Center.

| Page | Sections |
|---|---|
| Shipping | Where we ship, delivery time (handling, transit, total), cost, tracking, changing the address, late, lost or damaged |
| Returns | Return window, condition, exceptions, steps, costs, refunds, exchanges, damaged or wrong items, cancelling |
| Payment | Methods, when you are charged, tax and currency, security, declined payments, refunds |
| Privacy | What we collect, how we use it, who receives it, payments, cookies, your choices |
| Terms | Products and prices, orders, payment, shipping and returns, legal rights |

If the store runs analytics, ads, reviews apps or email marketing, the privacy page must name what they collect. Look at the installed apps or plugins and add a section. The owner should have privacy and terms checked against the law where they sell.

## A store that already has these pages

Two formats side by side look like two shops, and two numbers are worse: a home page that says 1 to 2 days and a policy that says 1 to 3 is something Google can treat as misrepresentation.

1. Read the old pages first. A fact that stands only there goes into the settings (`notes`, `nonReturnable`, `cancelHours` and so on).
2. Two different numbers: **ask the owner which one is true.** Do not choose.
3. **All pages change together**, or none. In WordPress, Prepare writes the new text beside the old page, and going live puts it in, keeps the old text, and sends second pages such as `/about-us/` to the page that stays.
4. About is not a place for the policies. Two or three short paragraphs about what is sold and for whom; address, hours, delivery and returns stand in the table below by themselves.
5. Questions open on a tap, sorted by subject. A question printed as ordinary text is a wall.

## Checked by machine

`npm run verify:live` opens every information page and reports: fewer than four subheadings, no list or table, a paragraph over 75 words, return steps that are not numbered, delivery times outside a table, jump links without a target, bold text used as a heading, placeholder text, no way to make contact, questions without a heading, a page without subheadings, a torn sentence, and **another delivery time than on the other pages**. Fix and run again until none is left.

## Free models to learn from

- [Basecamp's policies](https://github.com/basecamp/policies): plain words, licensed CC BY 4.0. If you adapt text, keep the credit line they ask for.
- [Automattic's Legalmattic](https://github.com/Automattic/legalmattic): terms and privacy, CC BY-SA 4.0. Adapted text needs credit and the same licence.
- [GOV.UK: clear language](https://guidance.publishing.service.gov.uk/writing-to-gov-uk-standards/writing-guidelines/clear-language/): how to say it in short, common words.
- [Google: return policy](https://support.google.com/merchants/answer/14011730) and [misrepresentation](https://support.google.com/merchants/answer/6150127): what must not be missing.
- Never copy a competitor's policy. It describes their business, not this one.

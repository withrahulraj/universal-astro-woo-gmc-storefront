# The working day of a store

A store that is finished in twenty minutes looks like it. This is the plan of one long day: **31 stations, about thirteen hours of work, never under eight**, from the backup to the last line of the footer and the last policy. You go through it alone, without stopping between stations and without asking the owner "shall I go on?". **The owner may be offline the whole time.**

```bash
npm run work                                   # where you are, what this station asks, what is missing
npm run work -- round --saw "..." --did "..." --pic .screens/phone-home.png
npm run work -- tick 2 "how I know that this point is right"
npm run work -- site https://TEST-ADDRESS --with "..."      # once: where the gates look
npm run work -- done                           # opens the gate, closes the station, shows the next one
npm run work -- park "what only the owner can give"           # this one waits, you go on
npm run work -- back STATION                   # the answer is there
```

## One station

1. **Look** at the part on a phone and on a desktop, in a fresh picture. Write what you saw, with the place: "the glove photo is cut at the wrist on the phone".
2. **Compare** it with the best competitor and with the rule in the document for it.
3. **Repair** the weakest thing. Build, open, take a new picture.
4. **Again.** At least three rounds. The first repairs what is broken, the second what is weak, the third what is only average.
5. **Prove the four points** of the station, each in one sentence that says what you opened and what stood there.
6. `done`. It refuses while time, rounds or points are missing, and then it opens **the gate**.

## The gates

Every station has a gate, a small program that does not believe your words. It opens the real page on a phone and a desktop and looks for what must be there: the sentence in the announcement bar, the logo that leads home, the six entries of the header, one heading and one picture in the first screen, every policy in its format, a size chart where sizes are sold, no photo twice, no text lost, the weight, and whether the owner can change it alone. Closed means: repair the cause, put it on the test place, look again, `done` again. **Never change a gate, a limit or an entry in `WORK.json` to get through.** If a gate is wrong for this store, park the station with that reason and tell the owner in the end.

You can look at one without closing the station: `npm run gate -- header https://TEST-ADDRESS`.

**The base comes first.** After the design decision, build the whole store once and put it on a place that visitors do not see, so that every later station repairs something real:

| Target | Test place | `--with` |
|---|---|---|
| `wordpress` | The **private view** of the plugin (WooCommerce > Store design), or a staging copy | `--with "st_view=KEY"` |
| `shopify` | The hidden theme | `--with "preview_theme_id=NUMBER"` |
| `astro` | The test address | nothing |

## Nobody waits

- **A fact is missing:** write the page without it, as a draft, finish everything else on it, `park` the station with the question, go on. Never guess, never leave a hole that says "coming soon".
- **A yes is missing** (something visitors would see): prepare it completely as a draft, `park` it, go on.
- **At the end** the owner gets one message with all parked points. When he answers, `back STATION`, repair, `done`.
- Do not end your turn while a station is open. Do not put the work on a schedule or "for later": the next station begins now. Only when your platform itself stops you, continue with `npm run work` at the next start.

**Time counts only while you work.** The clock adds the minutes between two entries, twelve at most for one gap. A pause, a `sleep` or an empty round adds nothing. Never invent an entry: the owner reads `WORK.json`, and a false line there is worse than a missing one. A round without a change is allowed when you say why, but then look harder.

**If your session is cut off**, start again with `npm run work`: it knows where you were. If you cannot go on by yourself, say at which station you stopped. Do not say "finished".

## Why this order

| Hours | Stations | Why here |
|---|---|---|
| 1 to 2 | Backup and facts, research, products and photos, design decision, **first build on the test place** | A design without facts is decoration. The backup comes before the first changed word |
| 3 to 6 | Announcement bar, logo, header with menu and search, first screen, home in three parts, footer | From the first pixel to the last, the way a visitor sees it |
| 6 to 9 | Shop, categories, product layout, **product texts**, size charts, every picture, cart and checkout | Here people decide. The texts get the most time of all |
| 9 to 10 | Shipping and returns, payment and the others, contact, tracking, About and questions | One format, one set of numbers |
| 10 to 13 | Every link, Google texts, phone, speed, **can the owner change it alone**, the client's view | What only shows when everything stands |

The stations and their points are in `starter/work-plan.json`. `npm run final` refuses `READY TO SUBMIT` while one is open.

## A small job in a finished store

The owner asks for one repair: do that, not twelve hours. Write down his words and only the stations it needs. Links and the client's view are added by themselves:

```bash
npm run work -- only footer,policy-shipping --owner "please make the footer and the policies better"
```

## Fast is not the aim, slow is not either

The time is a floor, so that no part is skipped. What ends a station is that you cannot find anything weaker than the best competitor. If twenty minutes are not enough for the texts of forty products, take three hours.

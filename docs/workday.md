# The working day of a store

A store that is finished in twenty minutes looks like it. This is the plan of one long day: **27 stations, about twelve hours of work**, from the backup to the last line of the footer and the last policy. You go through it alone, without stopping between stations and without asking the owner "shall I go on?".

```bash
npm run work                                   # where you are, what this station asks, what is missing
npm run work -- round --saw "..." --did "..." --pic .screens/phone-home.png
npm run work -- tick 2 "how I know that this point is right"
npm run work -- done                           # closes the station and opens the next one
```

## One station

1. **Look** at the part on a phone and on a desktop, in a fresh picture. Write what you saw, with the place: "the glove photo is cut at the wrist on the phone".
2. **Compare** it with the best competitor and with the rule in the document for it.
3. **Repair** the weakest thing. Build, open, take a new picture.
4. **Again.** At least three rounds. The first repairs what is broken, the second what is weak, the third what is only average.
5. **Prove the four points** of the station, each in one sentence that says what you opened and what stood there.
6. `done`. It refuses while time, rounds or points are missing.

**Time counts only while you work.** The clock adds the minutes between two entries, twelve at most for one gap. A pause, a `sleep` or an empty round adds nothing. Never invent an entry: the owner reads `WORK.json`, and a false line there is worse than a missing one. A round without a change is allowed when you say why, but then look harder.

**When your session ends**, start again with `npm run work`: it knows where you were. If you can schedule yourself, schedule the continuation. If you cannot go on by yourself, say at which station you stopped. Do not say "finished".

## Why this order

| Hours | Stations | Why here |
|---|---|---|
| 1 to 2 | Backup and facts, research, products and photos, design decision | A design without facts is decoration. The backup comes before the first changed word |
| 3 to 6 | Logo and top bar, header, first screen, home in three parts, footer | From the first pixel to the last, the way a visitor sees it |
| 6 to 9 | Shop, categories, product layout, **product texts**, size charts, cart and checkout | Here people decide. The texts get the most time of all |
| 9 to 10 | Shipping and returns, payment and the others, contact, tracking, About and questions | One format, one set of numbers |
| 10 to 12 | Every link, Google texts, phone, speed, the client's view | What only shows when everything stands |

The stations and their points are in `starter/work-plan.json`. `npm run final` refuses `READY TO SUBMIT` while one is open.

## A small job in a finished store

The owner asks for one repair: do that, not twelve hours. Write down his words and only the stations it needs. Links and the client's view are added by themselves:

```bash
npm run work -- only footer,policy-shipping --owner "please make the footer and the policies better"
```

## Fast is not the aim, slow is not either

The time is a floor, so that no part is skipped. What ends a station is that you cannot find anything weaker than the best competitor. If twenty minutes are not enough for the texts of forty products, take three hours.

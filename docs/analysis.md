# Analysis: think like the client before you design

You are the senior designer in the room: the one with decades of stores behind you, who asks the right questions before opening a tool. The client sees the result **once** and should be satisfied. Every revision he asks for is something you could have seen first.

Do this before you choose a preset. Write it in `research.json`; the score does not stop without it.

## 1. The store as it is (30 minutes)

Open it on a phone and a desktop: home, two categories, four products, cart, contact, every policy. Look at every product photo. Write down:
- What is sold, at what price, to whom. Which three products would you put in the window?
- What the photos can carry: large and sharp, cut-outs, people, rooms, or small supplier pictures. **The photos decide the layout**, not your taste.
- Everything wrong or missing, page by page. This list is your work list. Nothing on it may still be true at handover.
- What must stay: name, logo, a color that people know.

## 2. Five competitors, page by page

At least three small independent stores (`content.md`). For each: what the first screen shows (`firstScreen`), how the product page is built from top to bottom (`productPage`), what it does well, what is missing, what you do better. Buy as far as the checkout, without paying. Note where you hesitated: that is where buyers leave.

## 3. The client

```json
"client": {
  "wants": "More sales from Google Shopping. Will look first at the home page on his phone, then at his best-selling jacket",
  "hates": "A store that looks like his other one, empty areas, English that sounds like a machine",
  "compares": "https://... the biggest seller of the same goods, large photos, dark header"
}
```
Work it out from the task, the store and the competitors. Do not ask him.

## 4. Three directions, then one

Sketch three that **really** differ: in the header, the first screen, how products stand, and the mood. One sentence for the idea, one for why. Choose the one that suits these photos and these buyers. The first idea is usually the one every tool has.

```json
"directions": [
  { "idea": "Catalog of a workshop: dark bar, square photos, facts in tables", "why": "Buyers compare measurements first", "chosen": true },
  { "idea": "...", "why": "..." },
  { "idea": "...", "why": "..." }
],
"decisions": [
  { "decision": "Buying column on the left, photos across the right", "because": "Four of five competitors do the opposite, and the photos are upright" }
]
```
Five decisions or more. "Because it looks modern" is not a reason. "Because the photos have a white background and look cut out on cream" is.

## 5. No two stores alike

`npm run design -- PRESET` gives every store its **own frame** from its address: one of ten combinations of header, footer and product page. Keep it, or choose other values on purpose. Then change colors, fonts, hero and section order so that they fit these products. `npm run designs` shows what your earlier stores used, and the score refuses a store with the same frame as an earlier one.

**Different colors on the same frame are the same design.** That is the first thing a client with two stores sees.

## 6. Before he sees it

Put the finished pictures next to the strongest competitor. Then be the client for ten minutes and write the five changes he would ask for (`clientWouldAsk` in `design-review.json`). Make them now, or write why it stays.
```json
"clientWouldAsk": [ { "ask": "Why is there a hole under the photo?", "answer": "Fixed: the photo now grows with the buying column" } ]
```

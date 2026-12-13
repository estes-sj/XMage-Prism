---
title: "Battlefield layout"
nav_order: 14
---

# Battlefield layout

`webclient/src/layout/battlefield.ts` is a port of the original client's `CardPluginImpl.sortPermanents` and
`CardLayoutStrategyImpl`. It is a pure function from the permanents and the available size to positions, and it has unit tests.

## Rules taken from the original

- Three kinds of rows: creatures, lands, and everything else. A land that is also a creature goes with the creatures.
- Mirrored for the player at the top: lands, others, then creatures.
- **Stacking** applies to lands and tokens only: same name, power, toughness, rules and counters, and for creatures the same
  summoning sickness. At most five to a stack. Every other card, including creature cards, stands alone. A card with attachments
  does not join a stack.
- A stack fans down and to the right by 7 % of the card width and 10 % of its height; the card furthest along is on top.
- **Attachments** sit behind the host: each one a step lower, the host moved down and right to leave them showing.
- A stack is as wide as a card plus the room a tapped (rotated) card needs beside it.
- The card size starts at its maximum and shrinks until everything fits. At the minimum the rows are allowed to overflow and scroll.
- "Other" permanents are right-aligned.

## What differs

1. **Sharing rows.** The original gives lands and other permanents rows of their own, so a wide, short window ends up with small cards
   and empty space. With `shareRows` the layout first tries to put them into the free space at the end of the creature rows
   (right-aligned), and falls back to the original rows when that does not fit. Fewer rows means larger cards.
2. **Seat height.** The original splits the table evenly. The game screen gives each seat height in proportion to what it needs at the
   largest card size.
3. **Raised pile cards.** Cards that can be clicked are drawn above the rest of their pile.
4. **Tapped offset.** A card turned about its centre sticks out to the left by half the difference of its sides, so the renderer
   moves it back in. The original paints within its own bounds.

## Tests

`battlefield.test.ts` covers the stacking predicate, row order and mirroring, fitting and the scroll floor, tapped spacing,
attachments, right alignment and row sharing. Run them with `npm test` in `webclient/`.

---
title: "Playing a Commander duel"
nav_order: 6
---

# Playing a Commander duel

1. Both players open the site and sign in with different names.
2. Each pastes a 100-card list: 99 cards, a blank line, then the commander. The MTGA export format
   with a `Commander` header works too. **Load: Krenko goblins (Commander)** fills in a valid deck.
3. Click **Commander duel** to select the *Commander Two Player Duel* game and the *Variant Magic - Commander*
   deck rules, then **Check deck**. The server's own validator checks size, singleton and colour identity.
4. One player clears **Play against the computer** and clicks **Create table**.
5. The other player finds the table in the list (it can take a few seconds) and clicks **Join**.
6. The table's owner clicks **Start**.

During the game the command zone shows each commander next to its owner. Once a commander has been cast, its
card shows how often it was cast and the tax. Each player's panel lists the commander damage they have taken,
and turns red close to 21.

Against the computer, leave the box ticked: the AI plays the same deck.

## What the tests cover

`webclient/e2e/commander-duel.spec.ts` drives two browsers through steps 2 to 6, plays until both commanders
are on the battlefield, concedes, and checks that one player sees the loss and the other the win.

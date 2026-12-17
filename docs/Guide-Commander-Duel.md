---
title: "Playing a Commander duel"
nav_order: 6.5
---

# Playing a Commander duel

1. Both players open the site and sign in with different names.
2. On the **Play** page, click the **Commander Duel** tile. It picks the *Commander Two Player Duel* game and the
   *Variant Magic - Commander* deck rules.
3. Each player picks a deck: click one of the deck chips (the **Krenko goblins (Commander)** sample is a valid deck), or
   **Paste a list** with 99 cards, a blank line, then the commander. The MTGA export format with a `Commander` header
   works too. **Check deck** asks the server's own validator, which checks size, singleton and colour identity. The deck
   also shows its Commander bracket.
4. One player clicks **or open the table to other players** under the Play button, then **Open table**. The table
   waits on the Play page with a link to send to the other player.
5. The other player finds the table under **Join a table** on the Play page or on the **Tables** page (it can take a
   few seconds), or opens the link, and clicks **Join**.
6. The table's owner clicks **Start the game** once the seat is filled.

During the game the command zone shows each commander next to its owner. Once a commander has been cast, its
card shows how often it was cast and the tax. Each player's panel lists the commander damage they have taken,
and turns red close to 21.

To play the computer instead, keep the table against the computer and press **Play**. **Edit** next to the game summary
chooses which deck it plays, see [Computer opponents](Guide-Computer-Opponents). Under **Table** in the same drawer,
**Allowed brackets** limits every deck at the table, yours and the computers' too, to the brackets you tick.

## What the tests cover

`webclient/e2e/commander-duel.spec.ts` drives two browsers through steps 2 to 6, plays until both commanders are on
the battlefield, attacks with one and checks that both players see the commander damage, then concedes and checks
that one player sees the loss and the other the win.

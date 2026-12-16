---
title: "Prism cards"
nav_order: 6
---

# Prism cards

Open the deck editor and select **◆ Prism cards** beside the set picker.
Clear the other filters to see every card in this category. The purple diamond
means Prism supplies the rules implementation for an officially printed card.
Keep the real name and set code when sharing decks.

## Active implementations

| Card | Printing | Type |
| --- | --- | --- |
| [H.M.S. Bounty, Unlikely Timeship](https://scryfall.com/card/trk/63) | TRK 63 | Legendary Artifact — Spacecraft |
| [S.S. Botany Bay](https://scryfall.com/card/trc/120) | TRC 120 | Legendary Artifact — Spacecraft |
| [U.S.S. Farragut, Bold Explorer](https://scryfall.com/card/trc/127) | TRC 127 | Legendary Artifact — Spacecraft |

## Request a card

Import a deck and select **Request card** for a missing card, or choose
**Send feedback → Card** in the lobby. Check the exact name before sending.

## How Bounty gets added

A maintainer invokes `$xmage-card H.M.S. Bounty, Unlikely Timeship` from the Prism
checkout. The skill checks for duplicates, reviews the release notes, finds similar
abilities in XMage and prepares a Java implementation with regression tests.
Running it again finds the existing bundle in `patches/cards/hms-bounty-unlikely-timeship/`.

Bounty can find a Whale when it enters. At eight charge counters it becomes a
3/4 flyer. Hitting a player draws a card. With a Whale in play you also get an
extra turn if you haven't begun one this game. A skipped extra turn doesn't count.

A maintainer reviews the bundle before release. When upstream supports the same
printing and passes the gameplay and deck import tests, Prism retires the local
implementation and removes the badge. Your saved deck keeps the same card.

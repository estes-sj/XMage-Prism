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
| [Branching Timeline](https://scryfall.com/card/trk/185) | TRK 185 | Sorcery |
| [Colossal Clone Master](https://scryfall.com/card/trc/38) | TRC 38 | Creature — Giant |
| [Exploratory Mission](https://scryfall.com/card/trk/150) | TRK 150 | Enchantment |
| [Extraction Integrant](https://scryfall.com/card/trc/59) | TRC 59 | Artifact Creature — Borg |
| [First Contact](https://scryfall.com/card/trk/199) | TRK 199 | Instant |
| [Genesis Device](https://scryfall.com/card/trk/200) | TRK 200 | Legendary Artifact |
| [Holo-Engineer](https://scryfall.com/card/trk/201) | TRK 201 | Creature — Human Artificer |
| [Isolinear Processor](https://scryfall.com/card/trk/266) | TRK 266 | Artifact |
| [Merciful Mandate](https://scryfall.com/card/trc/25) | TRC 25 | Instant |
| [Planet Killer](https://scryfall.com/card/trc/117) | TRC 117 | Artifact Creature — Construct |
| [Qo'noS Quartermaster](https://scryfall.com/card/trc/74) | TRC 74 | Creature — Klingon Warrior |
| [Right of Vengeance](https://scryfall.com/card/trc/27) | TRC 27 | Instant |
| [Rules of Acquisition](https://scryfall.com/card/trk/78) | TRK 78 | Sorcery |
| [Species 8472](https://scryfall.com/card/trk/214) | TRK 214 | Creature — Insect Beast |
| [Targ Wrangler](https://scryfall.com/card/trk/175) | TRK 175 | Creature — Klingon Warrior |
| [Temporal Conqueror](https://scryfall.com/card/trk/219) | TRK 219 | Creature — Na'kuhl Warrior |
| [The Needs of the Many](https://scryfall.com/card/trk/25) | TRK 25 | Instant |
| [The Promise of Kahless](https://scryfall.com/card/trc/61) | TRC 61 | Sorcery |
| [U.S.S. Enterprise-C, Time-Tossed](https://scryfall.com/card/trc/126) | TRC 126 | Legendary Artifact — Spacecraft |
| [U.S.S. Stargazer, Here and There](https://scryfall.com/card/trc/129) | TRC 129 | Legendary Artifact — Spacecraft |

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

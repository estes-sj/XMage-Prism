---
title: "Decks and the deck editor"
nav_order: 5
---

# Decks and the deck editor

Open the deck editor from the lobby: **Edit in deck editor** under the deck you play, the **+** chip to build a new
deck, or a deck on the **Decks** page. It follows the original client's editor: a card selector on the left, the deck and
its sideboard on the right.


## A deck for every format

The small buttons under the four large games in the lobby pick a format: Brawl, Momir Basic, Standard, Modern and more.
Each has a line that says what it is, the number of players and five colors. If the deck you have loaded does not fit the
format, a ready-made one takes its place, in the colors you picked; a deck of your own stays until you press
**Get a ready-made deck**. The lists are in `Mage.Server.WebGateway/src/main/resources/ready-decks.txt`. The server checks
each against the format's rules and leaves out one that is no longer legal, with a line in its log.

## Building a deck

On a phone the editor has a pinned **Find**, **Deck** and **Sideboard** switch with counts.

Use [◆ Prism cards](Guide-Prism-Cards) to browse cards implemented by Prism.

- **Search** by name, type or rules text. The **Names / Types / Rules** switches choose where to look; with none on, all three
  are searched. **Unique** shows one card per name. Mana symbols like `{W}` are searched in the rules text.
- **Filters** for color, rarity, card type and set. Alt-click a filter to keep only it, ctrl-click to keep all the others.
- The picture and list buttons show the results as pictures or lines. Point at any card to read it large above the selector.
- **Double-click** a card to add it to the deck, **alt + double-click** to add it to the sideboard (or use the buttons).
- In the deck, point at a card for **−**, **+** and **⇄** (move between deck and sideboard). The card under the pointer
  opens its pile: it shows whole and the cards below move down. Drag a card to move it out of its pile; **Reset view** puts
  every card back. The deck shows as piles or a
  list, sorted by card type, casting cost, color, rarity or name.
- The panel above the deck shows the totals, the mana curve, the cards and mana symbols per color, and the card types.
- A Commander deck shows its **bracket** (1-2, 3 or 4-5), read from its Game Changers, tutors, fast mana, mass land
  denial and extra turns. Point at it for the reasons. The lobby shows the same bracket next to the deck you play.

## Printings

A card name without a set, like `13 Forest` typed in or added from the search, gets the printing the engine prefers: the
latest Standard set that has it. To use other art:

- A card with more than one printing shows a **N prints** badge in its corner, in the search results and in the deck.
  Click it to see every printing, newest set first; sort them by age or set name, or type part of a set's name in
  **Find a set**. **Choose random** picks one of the printings shown. In the search, a click adds that printing (alt-click: to the
  sideboard) as its own entry, beside any other printing of the card already in the deck. In the deck, a click moves
  every copy of that entry to the printing; the one in use has a gold border.
- **Randomize prints** gives each copy of every card a printing picked at random, so `13 Forest` can become five or
  more different Forests. Press it again for another mix. **Save** keeps the result. **Change the printings of** limits
  it to some card types and the tokens, **Only lands** for just the lands; a card counts when it has any ticked type
  (an Artifact Land with Lands ticked, for example). The choice is remembered in this browser.
- The picker and Randomize prints share three filters, remembered in this browser: **English only** (on at first),
  **No promos, digital or joke sets**, and **Leave out a set…** for any set you do not want.
- A printing can also be written in a list: `13 [TRK:567] Forest`. Lines with and without a printing can be mixed.

The printings are saved with the deck and used in games: other players see the same art you picked.

### Tokens

The **Tokens** panel under the sideboard lists the tokens your cards make (Goblin for Krenko, Treasure for Dockside
Extortionist). **Pick art** shows every token printing XMage has, with **Choose random**, or **Use the card's set** to let
the game pick from the set of the card that makes the token, as it always did. Point at a token, in the panel or the
picker, to see it in the card viewer, and hold **Z** to enlarge it. Randomize prints picks token art too. The
choice is saved with the deck as `TOKEN: [SET:n] Name` lines, and in a game every player sees your tokens with that art.
Tokens cannot be added to a deck as cards: a token line in an imported list is left out.

**Your own art.** For the names the server allows (`TOKEN_ART_NAMES`, see
[Running with Docker](Guide-Running-with-Docker#settings-in-env)), a token's picker also has **Upload your own art**: choose a PNG, JPEG, GIF or WebP picture (a big one
is shrunk to under 2 MB first) and it shows under **Your art**, ready to pick like any printing. The deck keeps it as
`TOKEN: [CUSTOM:id] Name`, and everyone in the game sees it. Each picture belongs to the token name it was uploaded for.
Each name can keep 20; **Token art** in the editor's toolbar lists them all with a **Delete** button. A deck that
uses a deleted picture shows that token without art.

## Lands, generating, validating

| Button | What it does |
|---|---|
| **Lands** | Adds basic lands from a set. **Suggest lands** splits the lands needed to reach the deck size by the colored symbols in the costs |
| **Generate** | Builds a random deck, see below |
| **Validate** | Checks the deck against every deck type the server knows, with the reasons it fails |

### The generator

The same choices as the original's dialog: colors (plus any number of random ones), the sets to draw from (any, three
release eras, or one set), 40, 60 or 100 cards, singleton, artifacts, non-basic lands, colorless cards, a commander, and
**Customize distribution** (the share of creatures, non-creatures and lands, and a low, default or high mana curve).

It differs from the original in one way: a card is added as a run of one to four copies, so a deck looks like a deck instead
of forty different cards. A commander deck picks a legendary creature of exactly your colors.

The generator is also offered on the **New game** panel, to give the computer a random deck, or one of your saved decks.

## Importing and exporting

| Format | Import | Export |
|---|---|---|
| Plain text (`4 Lightning Bolt`, a blank line, then the sideboard) | yes | |
| Archidekt and Moxfield text, with any of their options: `1x`, `(set)`, the collector number, `*F*`, `[Category]`, `^Tag^` | yes | |
| XMage `.dck` | yes | yes, also with card info |
| MTGO / Forge `.dec` | yes | |
| MTG Online `.dek` | yes | yes (plain text lines) |
| MTG Arena | yes | yes |
| Cockatrice `.cod`, OCTGN `.o8d`, Magic Workstation `.mwDeck`, MTGJSON `.json` | yes | |

Paste a list or choose a file, leave the format on **Detect it**, then **Read it**. Lines the server cannot find are listed,
each with **Request card** to ask for it as a [Prism card](Guide-Prism-Cards).
**Replace deck** or **Add to deck**. Export gives **Copy** and **Download** with the format's own extension.

From Archidekt and Moxfield the printing named by set and number is kept (the card from that set when the number
differs in XMage). A `[Commander]` category makes the card your commander, `[Sideboard]` puts it in the sideboard,
and cards outside the deck (`{noDeck}`, Maybeboard, Considering) are left out.

Imports are limited to 200 KB, the importer is picked from a fixed list of formats, and a file with a DOCTYPE is refused.

## Saving

**Save** keeps the deck under its name, up to 10 decks. With a registered name they are kept on the server, so they follow
you to any browser; a guest's decks stay in this browser. After you register, **Copy to the server** on the lobby's
**Saved decks** list moves the browser's decks over. **Load** lists your saved decks and the samples, and the lobby's
deck chips and **Decks** page use them too. Use **Export** to keep a copy elsewhere or to share one.

**Use this deck** puts the deck in the lobby's box, ready for a table, in the `.dck` form so each card keeps its printing.

## What the original client has that this one does not

Opening single packs in the deck editor (**Open booster**, the collection viewer), the Penny Dreadful filter, card hints, a submit timer for
tournaments, and a deck folder on disk (the browser has downloads instead).

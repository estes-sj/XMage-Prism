---
title: "Computer opponents"
nav_order: 7
---

# Computer opponents

The **Play** page plays against the computer unless you open the table to other players. **Edit** next to the game summary
opens the game settings, where **Opponents** sets how many computers, **Computer skill** goes from 1 to 10, and **The computer plays**
picks its deck. **Set each computer…** (or **More computer settings…** with one computer) gives every
computer its own kind, skill, deck, bracket and colors. On a table waiting for players, a computer can also be added to
an open seat.

The computer player is Mad, from upstream XMage. A server can also let an outside
program play as a computer, see [Bots](Architecture-Wire-Protocol#bots). This page explains how it decides and
what the skill changes.

## Decks for the computer

| Choice | What the computer plays |
|---|---|
| A precon | One of upstream XMage's Commander precons, tuned to the bracket (Commander games only) |
| A ready-made deck | In every other format: one of the lists in `ready-decks.txt` (Standard, Modern, Pioneer, Pauper, Legacy, Premodern, Brawl, Oathbreaker), a Duel Deck in Freeform, basic lands in Momir Basic. Vintage takes the Legacy decks. A format without a list, such as Tiny Leaders, gets a random deck |
| A random deck | A deck made from the card pool, also tuned to the bracket in Commander. In the Highlander formats it is singleton, with 100 cards (60 in the Australian one) |
| A random deck, I pick the colors | The deck generator: colors, 40, 60 or 100 cards, singleton and more. In a computer's own row it is called **I pick the colors and size**, see [Decks](Guide-Decks#the-generator) |
| The same deck as mine | A copy of your deck |
| One of my saved decks | Any of your saved decks |

The **bracket** is the Commander bracket from 1 (Exhibition) to 5 (cEDH), or **Match my deck**, which reads the bracket of
the deck you play. Tuning takes out what the bracket does not allow (Game Changers over its count, mass land denial,
extra turns, and for bracket 1 tutors and fast mana) and, for brackets 3 to 5, swaps Game Changers in from the deck's
colors. A list only tells brackets 1-2, 3 and 4-5 apart, so the lobby shows a deck's bracket that way. **Look at the
deck first** makes the deck before the game, to look at or export.

**Preset** saves the whole setup (game, computers, skills, decks) under a name, and has built-in ones such as *Casual pod
(bracket 2)* and *Duel practice (my bracket)*. A registered name keeps its presets on the server.

## Mad

Mad (`ComputerPlayer6` / `ComputerPlayer7` in `Mage.Server.Plugins/Mage.Player.AI.MAD`) is a game tree search.

- When it has priority, it builds a tree of the actions it could take (cast this, attack with that, pass). It plays each line
  on a copy of the game, scores the board at the end of the line with a fixed formula, and takes the best line. It uses
  alpha-beta pruning, which skips lines that cannot beat one already found.
- Hand-written code adds rules for attacks, blocks and some kinds of cards.
- It looks at every move once first (make it, resolve it, score it), then deeper at the best ones. When the time runs out it
  plays the best move found so far. Moves that come to the same, such as which of five equal tokens to hit, count as one.
- A search stops at 5,000 simulated positions, at the search depth, or when the think time runs out, whichever comes first.
- Strengths: fast, and steady in combat and on simple boards.
- Weaknesses: it plays toward the formula's opinion of a board, not toward winning the game. It cannot see a combo or a plan
  that is longer than its search depth.
- Hidden cards: we did not find code that hides the opponents' hands or library order from its game copies, so it may plan
  with cards a person could not see.

## Monte Carlo

Not offered since 0.10.0: the lobby lists only Mad, and the server seats Mad when an old setup asks for Monte Carlo. The plugin stays installed, as outside bots look ahead with its game copies.

Monte Carlo (`ComputerPlayerMCTS` in `Mage.Server.Plugins/Mage.Player.AIMCTS`) is a Monte Carlo tree search.

- For each decision it plays many quick games from each choice to the end of the game, and takes the choice that wins most
  often. It runs one search per CPU core in parallel, each on its own copy of the game.
- Before it simulates, it shuffles every library and swaps the opponents' hands for random cards from their libraries. It
  does not know hidden cards.
- It saves think time on easy decisions. It uses the full think time only for attacks, blocks and its own main phases with an
  empty stack. Other decisions get half the time, or none once its search is already big enough.
- Strengths: no fixed board formula, and it improves with more think time.
- Weaknesses: random playouts of Magic are noisy, so it plays badly with short think times. It is experimental: upstream
  leaves it out of its release config, and it only runs here because of two engine patches (`ThreadUtils.patch` and
  `ComputerPlayerMCTS.patch`, see `patches/README.md`).
- Cost: it uses every CPU core while it thinks. Several Monte Carlo games at the same time slow the whole server.

## Skill

The skill goes to the engine unchanged. The gateway keeps it between 1 and 10 and uses 4 when none is sent (the
original client: 2).

| Skill | Mad search depth | Mad longest think time | Monte Carlo longest think time |
|---|---|---|---|
| 1 | 4 | 1 s | not offered |
| 2 | 4 | 2 s | not offered |
| 3 | 4 | 3 s | not offered |
| 4 (default) | 4 | 4 s | 8 s |
| 5 | 5 | 5 s | 10 s |
| 6 | 6 | 6 s | 12 s |
| 7 | 7 | 7 s | 14 s |
| 8 | 8 | 8 s | 16 s |
| 9 | 9 | 9 s | 18 s |
| 10 | 10 | 10 s | 20 s |

- **Mad:** the search depth is the skill, but never less than 4, so skills 1 to 4 differ only in think time. The think time is
  the skill in seconds for each decision. After three decisions that took the full time in one turn, the rest of that turn's
  get a fifth of it. With more searches at once than the server has threads for (5), each thinks shorter. Choosing blocks
  takes 4 seconds at most. On a very busy server the first move may need up to 5 seconds more.
- **Monte Carlo:** the skill only sets the think time, skill × 2 seconds. More time means more playouts and steadier choices.
- The think times are upper limits. Mad usually finishes earlier on simple decisions, and Monte Carlo skips many small ones.

For a stronger Mad, try skill 5 to 7: a deeper search without long waits. Monte Carlo
is the fairer player about hidden cards. Mad and Monte Carlo have not been measured against each other;
`Mage.Server.WebGateway/tools/bot-vs-mad.mjs` plays Commander precon duels between an outside bot and Mad.

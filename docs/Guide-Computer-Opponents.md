---
title: "Computer opponents"
nav_order: 7
---

# Computer opponents

The **Play** page plays against the computer unless you open the table to other players. **Edit** next to the game summary
opens the game settings, where **Opponents** sets how many computers, **Computer skill** goes from 1 to 10, and **The
computer plays** picks its deck. **Set each computer…** (or **More computer settings…** with one computer) gives every
computer its own kind, skill, deck, bracket and colours. On a table waiting for players, a computer can also be added to
an open seat.

There are up to three kinds of computer player. Mad and Monte Carlo come from upstream XMage; Oxide is our own and is
only offered while the server has one signed in. This page explains how each one decides and what the skill changes.

## Decks for the computer

| Choice | What the computer plays |
|---|---|
| A precon | One of upstream XMage's Commander precons, tuned to the bracket (Commander games only) |
| A random deck | A deck made from the card pool, also tuned to the bracket in Commander |
| A random deck, I pick the colours | The deck generator, see [Decks](Guide-Decks#the-generator) |
| The same deck as mine | A copy of your deck |
| One of my saved decks | Any of your saved decks |

The **bracket** is the Commander bracket from 1 (Exhibition) to 5 (cEDH), or **Match my deck**, which reads the bracket of
the deck you play. Tuning takes out what the bracket does not allow (Game Changers over its count, mass land denial,
extra turns, and for bracket 1 tutors and fast mana) and, for brackets 3 to 5, swaps Game Changers in from the deck's
colours. A list only tells brackets 1-2, 3 and 4-5 apart, so the lobby shows a deck's bracket that way. **Look at the
deck first** makes the deck before the game, to look at or export.

**Preset** saves the whole setup (game, computers, skills, decks) under a name, and has built-in ones such as *Casual pod
(bracket 2)* and *Duel practice (my bracket)*. A registered name keeps its presets on the server.

## Mad

Mad (`ComputerPlayer6` / `ComputerPlayer7` in `Mage.Server.Plugins/Mage.Player.AI.MAD`) is a game tree search.

- When it has priority, it builds a tree of the actions it could take (cast this, attack with that, pass). It plays each line
  on a copy of the game, scores the board at the end of the line with a fixed formula, and takes the best line. It uses
  alpha-beta pruning, which skips lines that cannot beat one already found.
- Hand-written code adds rules for attacks, blocks and some kinds of cards.
- A search stops at 5,000 simulated positions, at the search depth, or when the think time runs out, whichever comes first.
- Strengths: fast, and steady in combat and on simple boards.
- Weaknesses: it plays toward the formula's opinion of a board, not toward winning the game. It cannot see a combo or a plan
  that is longer than its search depth.
- Hidden cards: we did not find code that hides the opponents' hands or library order from its game copies, so it may plan
  with cards a person could not see.

## Monte Carlo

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

## Oxide

Oxide (shown as **Oxide (bot)**) is a computer player written in Rust. It runs as its own program and joins games through
the web gateway like a person, so the engine sees it as a human seat, and the board shows it with the computer tag.

- It looks ahead on copies of the game that the gateway makes for it. Hidden cards in those copies are shuffled, so it
  never sees your hand or its next draw, and it searches several such worlds.
- The skill sets how long it thinks and how many worlds it searches.
- It is only offered while an Oxide is signed in and free. A server turns it on with `BOT_KEYS`, see
  [Running with Docker](Guide-Running-with-Docker#computer-players-from-outside), and the bot protocol is in
  [Wire protocol](Architecture-Wire-Protocol#bots).

## Skill

The skill goes to the engine unchanged. The gateway keeps it between 1 and 10 and uses 2 when none is sent, the default of the
original client. Monte Carlo has a lower limit of 4: the lobby offers it from 4 up, and the gateway raises a lower value to 4.

| Skill | Mad search depth | Mad longest think time | Monte Carlo longest think time |
|---|---|---|---|
| 1 | 4 | 3 s | not offered |
| 2 (default) | 4 | 6 s | not offered |
| 3 | 4 | 9 s | not offered |
| 4 | 4 | 12 s | 8 s |
| 5 | 5 | 15 s | 10 s |
| 6 | 6 | 18 s | 12 s |
| 7 | 7 | 21 s | 14 s |
| 8 | 8 | 24 s | 16 s |
| 9 | 9 | 27 s | 18 s |
| 10 | 10 | 30 s | 20 s |

- **Mad:** the search depth is the skill, but never less than 4, so skills 1 to 4 differ only in think time. The think time is
  skill × 3 seconds. The 5,000-position limit is the same at every skill, so on a busy board a higher skill mostly means more
  waiting. A higher skill helps most on small boards.
- **Monte Carlo:** the skill only sets the think time, skill × 2 seconds. More time means more playouts and steadier choices.
- The think times are upper limits. Mad usually finishes earlier on simple decisions, and Monte Carlo skips many small ones.

For the strongest upstream opponent, try Mad at skill 5 to 7: a deeper search without long waits. Monte Carlo and Oxide
are the fairer players about hidden cards. Mad and Monte Carlo have not been measured against each other;
`Mage.Server.WebGateway/tools/bot-vs-mad.mjs` and Oxide's own benchmark play Commander precon duels against Mad.

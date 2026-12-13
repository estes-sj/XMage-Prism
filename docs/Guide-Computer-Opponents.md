---
title: "Computer opponents"
nav_order: 7
---

# Computer opponents

**New game** in the lobby offers two kinds of computer player, picked with the select next to **Computer opponents**, and a
**Computer skill** from 1 to 10. **Add computer** on an open table offers the same two kinds. Both kinds come from upstream
XMage. This page explains how each one decides and what the skill changes.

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

For the strongest opponent, try Mad at skill 5 to 7: a deeper search without long waits. Monte Carlo is the fairer player
about hidden cards, but it is probably weaker unless its skill is high. Nobody has measured win rates between the two yet.

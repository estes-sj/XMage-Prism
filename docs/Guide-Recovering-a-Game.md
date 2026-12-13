---
title: "Recovering a broken game"
nav_order: 8
---

# Recovering a broken game

There are two tools for this. Which one you use depends on whether the server is still running the game.

## The game is still running: rollback

**Game ▸ Rollback** takes the game back to the start of the current turn, or up to 3 turns before it. Every
player must agree.

Rollback has limits:

- The engine keeps only the last 4 turns, in memory. A restart or redeploy loses them.
- You can only ask for a rollback while you have priority. If a bug freezes the game and nobody gets priority,
  rollback cannot help.

## The server restarted, or the game is frozen: saved boards

The server writes every game's board to `saved/snapshots/<game id>/turn-NNN.snap`, which sits in the `xmage-saved`
volume. It does this at the first main phase of each turn. The files survive a redeploy and are kept for 30 days.
They list cards by name, not engine objects, so they still load after the engine's code changes.

The files are encrypted (AES-GCM) with the `SNAPSHOT_KEY` environment variable, which docker compose reads from
`.env`. Keep the same key across redeploys: if it changes, older saves can no longer be read. Without a key the
server writes plain text and logs a warning. Saves from before encryption still load.

To carry on after a fix and redeploy:

1. Each player rejoins the server with the same deck.
2. Create a new table of the same game type, with the same players.
3. Let the player whose turn it was go first. The chat message after loading says whose turn it was.
4. Any player opens **Game ▸ Load a saved board, after a restart**, and picks the old game and a turn. Each turn
   button says whose turn it was. Older turns are listed too, in case the bug happened before the last saved turn.
5. Every other player gets a question and must agree. One "No" cancels the load. Once everyone agrees, the board
   loads the next time a player has priority in a first main phase with an empty stack. During the mulligans it
   waits: keep your hand and pass to the first main phase. When it has loaded, the dialog closes and a green notice at
   the bottom says so. If it fails part way, a red notice says what went wrong and stays until you click it.

The list shows saved games that any player of the current game played in. Every player must be on the web client,
because a Swing client cannot answer the question.

Loading shows a warning first. Read it: a load is not a perfect copy of the old game.

### What a saved board keeps

| Kept | Notes |
| --- | --- |
| Hand, library (in order), graveyard, exile | Exiled cards keep their counters (so suspend keeps counting down) and stay face down if they were |
| Permanents and tokens | Tapped or untapped, counters, who controls them |
| Transformed cards | Come back on the face they showed |
| Face-down cards | Morph, megamorph, disguise, manifest and cloak come back face down and can be turned face up for the same cost |
| Copies | A Clone comes back as a copy of what it copied. A token copy of a card comes back as a token copy of that card |
| Auras and Equipment | Back on what they were attached to, Auras on players included (Curses) |
| Life, poison, energy, experience and other player counters | |
| Emblems | Emblems that need no extra setup. The chat names any that could not be made |
| The monarch, the initiative, day or night, speed, the city's blessing | |
| Commander tax and commander damage | |
| The match timer and each player's time left | A save from a game with a timer turns the timer on in a game made without one, and the other way round. The load dialog and the question to the other players say so first |
| Turn number | Rollback can go back to the loaded board, but not to turns before the load |

Nothing enters or leaves the battlefield during a load, so no triggers fire. The chat says what loaded and lists
anything that could not be put back.

### What a saved board does not keep

These live in the engine's effects and in links between objects, not in the cards, so a file of card names cannot
rebuild them. Fix them by hand after loading, for example by having a player concede a card or by using Rollback
before the load.

- Effects that last "until end of turn", "this turn" or "for as long as". A card exiled by Banishing Light or
  Fiend Hunter stays exiled when the exiling card leaves. A permanent taken with "until end of turn" stays taken.
  Control effects tied to a permanent, like Control Magic, keep working because the Aura comes back.
- Permission to play a card from exile: adventures, foretell, plot, hideaway and "you may play that card this
  turn". The card is in exile but can't be cast that way.
- The "except" part of a copy, such as Phantasmal Image being an Illusion, and changes a token got from the effect
  that made it (haste, extra types). Tokens made with custom stats and no card of their own come back blank or not at
  all, and the chat names them.
- Dungeon progress. A player with the initiative keeps it but starts the Undercity again.
- Phased-out permanents come back phased in.
- Damage on creatures and summoning sickness: every permanent comes back able to attack and tap. The save is taken
  at the start of the first main phase, when there is normally no damage.
- What happened earlier in the turn, such as spells cast or lands played this turn. The save is taken before any
  were played in the main phase.
- Planechase planes, and cards revealed or looked at.
- Rollback to turns before the load.

The stack and mana pools are always empty when the board is saved, so there is nothing in them to lose.

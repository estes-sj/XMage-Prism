# Fork notes

This repository is a fork of [magefree/mage](https://github.com/magefree/mage) (remote `upstream`).
All new work lives in new top-level directories. This file lists every upstream file that was
touched, so that merging `upstream/master` stays predictable.

## New directories

| Directory | Purpose |
|---|---|
| `Mage.Server.WebGateway/` | In-JVM WebSocket gateway for the browser client, plus test tools in `tools/` |
| `webclient/` | The browser client (Vite, React, TypeScript) and its Playwright tests |
| `docker/` | Dockerfiles for the server image and the docs site, and `compose.dev.yml` with `dev/init.txt` for the test-mode dev stack |
| `docs-site/` | Docusaurus documentation |
| `desktop/` | Electron window around the web client (`XMAGE_URL`), see its README |

## New top-level files

`docker-compose.yml`, `.dockerignore`, `FORK_NOTES.md`, and two workflows next to upstream's own:
`.github/workflows/modern.yml` and `.github/workflows/upstream-drift.yml`. Upstream's workflows (for example `maven.yml`)
are untouched and will also run on this fork.

## Touched upstream files

| File | Change |
|---|---|
| `pom.xml` | Adds the `Mage.Server.WebGateway` module in a profile that is only active on JDK 17 or newer, so builds on upstream's Java 8 baseline are unaffected |
| `Mage.Server/src/main/java/mage/server/game/GameController.java` | After `UNDO` it clears the cached views and sends a fresh update (see `GameSessionWatcher`), through the public `sendFreshGameViews`, which the gateway also calls after loading a saved board. `saveGame` closes the gzip stream before the file under it. Upstream closed the file first and wrote truncated saved games that replay could not read. Drop this if upstream fixes it | `saveGame` drops the replay record from memory once it is written, because the match keeps finished games while saving is on (`MatchImpl.cleanUpOnMatchEnd`)
| `Mage/src/main/java/mage/game/GameImpl.java` | `restoreState` (what Undo uses) compared the bookmark with the stored state indexes (`savedStates.contains`) and cut `gameStates` at the bookmark number (in `restoreState` and `removeBookmark`), so Undo silently did nothing once a second bookmark existed (saved states `[0, 3]`). It now checks the bookmark's position and cuts `gameStates` after the state the bookmark points at. Drop this if upstream fixes it | `saveState` puts a state that is not a bookmark in the replay record (`GameStates.record`) instead of the bookmark list | `checkIfGameIsOver` ends a game that had a person in it once every such player has lost or left. Upstream let the computers play a multiplayer game out among themselves, so a concession in a game with three or more computers left a game running and growing in the server's memory until it ran out (found by the many-players tests). Drop this if upstream fixes it
| `Mage/src/main/java/mage/cards/decks/Constructed.java` | `legalSets` keeps the printings of a card name it already asked the database for (`printings`). Historical Type 2 and Super Type 2 try the deck against every old standard and asked again for every card each time, about three seconds of the deck legality check. Drop this if upstream fixes it |
| `Mage/src/main/java/mage/game/command/DungeonRoom.java`, `Mage/src/main/java/mage/constants/BeholdType.java`, `Mage/src/main/java/mage/abilities/effects/common/continuous/ModifyObjectAllMultiZoneEffect.java` (its `ObjectModifier`) | `implements Serializable`. A game in which a dungeon was entered, or a card with beholding was used, could not be saved (`NotSerializableException`), so it had no replay. Other classes may have the same gap, the soak tests find them one by one. Drop this if upstream fixes it |
| `Mage/src/main/java/mage/game/GameStates.java` | A second list, `history`, with `record`, `getHistory` and `clearHistory`: the replay record, at most 1000 states. Upstream kept replay states in the undo bookmark list, which `clearAllBookmarks` empties at every priority, so a saved game held only its last moment, or nothing |
| `Mage.Server/src/main/java/mage/server/game/GameReplay.java` | Plays `getHistory()` instead of the bookmark list, and has nothing to replay when the file cannot be read |
| `Mage.Server/src/main/java/mage/server/game/ReplaySession.java` | Keeps the game id, and ends the replay with "This game has nothing to replay" when there is no first state. Upstream threw a `NullPointerException` and the player saw nothing |
| `Mage.Server/src/main/java/mage/server/game/GameSessionWatcher.java` | `clearCachedGameView()`. Upstream rebuilds a player's cached game view only on the game thread, and Undo runs on a network thread, so the update sent after an undo repeated the view from before it |
| `Mage.Server/src/main/java/mage/server/Main.java` | `MageServerImpl` is kept in a local variable, and an opt-in `startWebGateway` hook loads the gateway by name when `-Dxmage.web.enabled=true` |

## Server internals the gateway depends on

If a merge changes one of these, re-check the gateway:

- `mage.server.Session` (callback handler type, package-private `setHost`)
- `mage.server.SessionManagerImpl#createSession` / `disconnect`
- `mage.interfaces.MageServer` (the command API)
- `mage.interfaces.callback.ClientCallback` (zipped payloads, `decompressData`)
- `GameController#sendFreshGameViews`, `Game#cheat` and `TableEvent` UPDATE, used by `GameSnapshots` to save and load boards

Why each of these is fragile, and what the gateway does about it, is in
`docs-site/docs/architecture/engine-quirks.md`.

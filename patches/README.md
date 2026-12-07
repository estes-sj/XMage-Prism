# Patches to upstream XMage

Upstream [magefree/mage](https://github.com/magefree/mage) is the `mage/` submodule, pinned to one commit.
The gateway needs a few upstream files changed. Each change is one patch in this folder, named after the file it
touches. `apply.sh` applies them to `mage/` and skips the ones already applied, the Docker build runs it too.

```bash
git submodule update --init
patches/apply.sh
```

## Updating upstream

```bash
cd mage && git checkout -- . && git fetch origin master && git checkout FETCH_HEAD && cd ..   # drop the applied patches first
patches/apply.sh          # a patch that fails needs to be redone against the new upstream file
git add mage && git commit
```

To redo a patch: change the file in `mage/` and write the patch again with `git -C mage diff -- <file> > patches/<Name>.patch`.
The `upstream drift` workflow checks every week that the patches still apply to upstream master.

## Patched files

| File | Change |
|---|---|
| `pom.xml` | Adds `../Mage.Server.WebGateway` (the gateway at the root of this repository) as a module in a profile that is only active on JDK 17 or newer, so builds on upstream's Java 8 baseline are unaffected |
| `Mage.Server/src/main/java/mage/server/game/GameController.java` | After `UNDO` it clears the cached views and sends a fresh update (see `GameSessionWatcher`), through the public `sendFreshGameViews`, which the gateway also calls after loading a saved board. `saveGame` closes the gzip stream before the file under it, and writes to `<id>.game.part` first and moves it into place once complete, so a replay asked for as the game ends never reads half a file. Upstream closed the file first and wrote truncated saved games that replay could not read. Drop this if upstream fixes it<br>`saveGame` drops the replay record from memory once it is written, because the match keeps finished games while saving is on (`MatchImpl.cleanUpOnMatchEnd`)<br>`watch` builds the watcher's first view when the watcher arrives. Upstream handed every watcher the view built when the game started, so someone who began watching later saw turn 1 and an empty board until something changed. Falls back to that view if building one fails. Drop this if upstream fixes it |
| `Mage/src/main/java/mage/game/GameImpl.java` | `restoreState` (what Undo uses) compared the bookmark with the stored state indexes (`savedStates.contains`) and cut `gameStates` at the bookmark number (in `restoreState` and `removeBookmark`), so Undo silently did nothing once a second bookmark existed (saved states `[0, 3]`). It now checks the bookmark's position and cuts `gameStates` after the state the bookmark points at. Drop this if upstream fixes it<br>`saveState` puts a state that is not a bookmark in the replay record (`GameStates.record`) instead of the bookmark list<br>`checkIfGameIsOver` ends a game that had a person in it once every such player has lost or left. Upstream let the computers play a multiplayer game out among themselves, so a concession in a game with three or more computers left a game running and growing in the server's memory until it ran out (found by the many-players tests). Drop this if upstream fixes it<br>`cleanUp` (called when a game ends) also drops the saved states, bookmarks, turn rollbacks and replay record. The room keeps its last 25 finished tables with their whole games, and those states made them weigh about 1 GB together in a six-hour soak test. Drop this if upstream fixes it |
| `Mage/src/main/java/mage/cards/RoomCard.java`, `RoomCardHalfImpl.java`, `Mage/src/main/java/mage/game/ZonesHandler.java` | The half of a Room that was cast is stored on the Room card, and a copied spell's half still points at the real card. When the computer simulated the spell resolving, it cleared the real card's value, so the real Room entered with no door unlocked. These writes are now skipped in simulations. Drop this if upstream fixes it (its own TODO in `RoomEnterUnlockEffect` names the problem) |
| `Mage.Common/src/main/java/mage/view/ManaPoolView.java` | Also keeps the restricted (conditional) parts of the pool with their rule text (`getRestricted`, `getRestriction`). The totals included them with nothing to tell them apart, so the web client could not show that Crucible of the Spirit Dragon's mana only pays for Dragons |
| `Mage/src/main/java/mage/cards/decks/Constructed.java` | `legalSets` keeps the printings of a card name it already asked the database for (`printings`). Historical Type 2 and Super Type 2 try the deck against every old standard and asked again for every card each time, about three seconds of the deck legality check. Drop this if upstream fixes it |
| `Mage/src/main/java/mage/game/command/DungeonRoom.java`, `Mage/src/main/java/mage/constants/BeholdType.java`, `Mage/src/main/java/mage/abilities/effects/common/continuous/ModifyObjectAllMultiZoneEffect.java` (its `ObjectModifier`) | `implements Serializable`. A game in which a dungeon was entered, or a card with beholding was used, could not be saved (`NotSerializableException`), so it had no replay. Other classes may have the same gap, the soak tests find them one by one. Drop this if upstream fixes it |
| `Mage/src/main/java/mage/abilities/effects/common/CreateTokenCopyTargetEffect.java` (its `PermanentModifier`), `CreateXXTokenExiledEffectManaValueEffect.java` (a `TokenMaker` in place of a plain `Function`), `continuous/GainAbilityWithAttachmentEffect.java` (an `AbilityConsumer` in place of a plain `Consumer`), `Mage/src/main/java/mage/choices/FaceVillainousChoice.java`, `VillainousChoice.java` | Serializable. Twelve cards kept a lambda or a choice object of these types in the game state, so a game with Skyclave Apparition, Severance Priest, The Dominion Bracelet, Shaun, Father of Synths, Adagia, The Eleventh Hour or a villainous choice card (The Dalek Emperor, Sycorax Commander and others) could not be saved and had no replay. Found by upstream's all-cards `SerializationTest.test_Single_AllCards` (switched off upstream, run by hand: no card fails with these patches). Drop this if upstream fixes it |
| `Mage.Server.Plugins/Mage.Player.Human/src/mage/player/human/HumanPlayer.java` | Hold priority lasts until the next spell or ability uses it. Upstream cleared it at the start of every priority round, so a hold sent just before a click could be wiped and the spell passed priority anyway, about one cast in five in testing. The web client sends the hold right before each cast while Hold priority is ticked |
| `Mage/src/main/java/mage/game/GameStates.java` | A second list, `history`, with `record`, `getHistory` and `clearHistory`: the replay record, at most 1000 states. Upstream kept replay states in the undo bookmark list, which `clearAllBookmarks` empties at every priority, so a saved game held only its last moment, or nothing |
| `Mage.Server/src/main/java/mage/server/game/GameReplay.java` | Plays `getHistory()` instead of the bookmark list, and has nothing to replay when the file cannot be read |
| `Mage.Server/src/main/java/mage/server/game/ReplaySession.java` | Keeps the game id, and ends the replay with "This game has nothing to replay" when there is no first state. Upstream threw a `NullPointerException` and the player saw nothing |
| `Mage.Server/src/main/java/mage/server/game/GameSessionWatcher.java` | `clearCachedGameView()`. Upstream rebuilds a player's cached game view only on the game thread, and Undo runs on a network thread, so the update sent after an undo repeated the view from before it |
| `Mage/src/main/java/mage/game/permanent/PermanentImpl.java` | `getLogName` calls a Room with every door locked "a Room with every door locked". Upstream logged "a creature without name" for it, because such a Room has no name. Drop this if upstream fixes it |
| `Mage/src/main/java/mage/players/PlayerImpl.java` | `revealCards` sends a player update. Without it the reveal window only opened at the next update, after the prompt about the revealed cards (Curator of Destinies) was already answered. Drop this if upstream fixes it |
| `Mage/src/main/java/mage/game/permanent/token/TokenImpl.java` | `CHOSEN_PRINTS`: player name to token name to a token printing. `generateTokenInfo` uses the controller's choice before the random pick from the source card's set. The gateway fills it from the `TOKEN:` lines of the deck a player joins with, so the token art chosen in the deck editor is the art every player sees. A choice is used for every token of that name, also a token class whose own list lacks that printing |
| `Mage.Server/src/main/java/mage/server/Main.java` | `MageServerImpl` is kept in a local variable, and an opt-in `startWebGateway` hook loads the gateway by name when `-Dxmage.web.enabled=true` |
| `Mage.Sets/src/mage/cards/e/ExtraordinaryJourney.java` | Cast for X = 0, the target adjuster leaves the enters trigger with no target, and the effect's `getTargets().get(0)` threw, ending the game with an error (found by a soak test). The effect now does nothing when there is no target. Drop this if upstream fixes it |
| `Mage.Sets/src/mage/cards/c/Carom.java` | The effect's copy constructor dropped `redirectToObject`, so any copy of the game (the computer's combat simulation) threw a null pointer in `applies` and stopped the game for good (found by a soak test). The copy keeps it, and `applies` checks for null. Drop this if upstream fixes it |
| `Mage/src/main/java/mage/util/ThreadUtils.java` | `isRunGameThread` also accepts the Monte Carlo computer's simulation threads, as it does Mad's. Upstream threw "game related code must run in GAME thread" on the first Monte Carlo decision, so that computer never played (probably why upstream's release config leaves it out). Each of those threads plays its own copy of the game. Drop this if upstream fixes it |
| `Mage.Server.Plugins/Mage.Player.AI.MAD/src/mage/player/ai/ComputerPlayer7.java` | The computer may use an ability without a cost only once per source each turn. Abilities whose only cost is `{T}` now count too: with two "{T}: Untap target creature" creatures (Seeker of Skybreak) it untapped one with the other forever, so the game never went on and grew in the server's memory until the host ran out (found by a six-hour soak test). Drop this if upstream fixes it |
| `Mage/src/main/java/mage/abilities/effects/ContinuousEffects.java` | A computer's simulation that thinks too long is cancelled by an interrupt, which the computer only checks between simulated actions. One action that never ends (a Copy Enchantment copy, a Vesuvan Shapeshifter turned face up) kept its simulation thread busy for hours after its game was over, and its game copy grew in memory (found by a six-hour soak test: two of five threads busy four hours after the soak, the heap floor up from 372 MB to 1,077 MB). `getLayeredEffects` now throws in an interrupted simulation thread, so the cancelled simulation ends at the next effects pass. Drop this if upstream fixes it |
| `Mage.Server.Plugins/Mage.Player.AIMCTS/src/mage/player/ai/ComputerPlayerMCTS.java` | The simulation pool (one thread per core, one pool per Monte Carlo player) lets idle threads end after 60 seconds. Nothing shuts the pool down, so every game against Monte Carlo left its threads running. The pool field is `transient`: a game against Monte Carlo could not be saved and had no replay (`NotSerializableException: ThreadPoolExecutor`). Drop this if upstream fixes it |

## Server internals the gateway depends on

If an upstream update changes one of these, re-check the gateway:

- `mage.server.Session` (callback handler type, package-private `setHost`)
- `mage.server.SessionManagerImpl#createSession` / `disconnect`
- `mage.interfaces.MageServer` (the command API)
- `mage.interfaces.callback.ClientCallback` (zipped payloads, `decompressData`)
- `GameController#sendFreshGameViews`, `Game#cheat` and `TableEvent` UPDATE, used by `GameSnapshots` to save and load boards

Why each of these is fragile, and what the gateway does about it, is in the wiki page
[Engine quirks](https://github.com/estes-sj/xmage-tabletop/wiki/Architecture-Engine-Quirks).

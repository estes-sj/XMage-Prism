---
title: "Engine quirks the gateway works around"
nav_order: 16
---

# Engine quirks the gateway works around

Things found while connecting a second kind of client to the engine. Each one cost time, so they are
written down here. If a merge from upstream changes one of these, re-check the matching gateway code.

## Callback payloads are zipped

`ClientCallback` data is a `ZippedObject` on the way out. The gateway calls
`ClientCallback.decompressData()` before it maps anything. Reading the data first throws
`IllegalStateException`.

## "Pass until…" actions race with the prompt

`PASS_PRIORITY_UNTIL_*` actions end in `HumanPlayer.skip()`, which does not wait for the player's response
slot to open, unlike `playerBoolean` and `playerUUID`. The engine fires a prompt and only afterwards clears
the response slot. A pass action that arrives in that gap is wiped and the game waits forever. A person
never clicks that fast, a script does.

The gateway delays these actions by 150 ms (`WebSession`, `playerAction`). Without the delay, two bots
reliably froze in the first main phase.

## The room's table list refreshes on a timer

A table created by one user shows up in `roomGetAllTables` for other users a moment later. The web client
polls the lobby every 3 seconds. A script must poll too.

## `TableView.controllerName` is every seated player

For a table with a human and an AI it reads `"alice, Computer"`, so it cannot identify the owner. Use
`tableIsOwner`, which the gateway exposes as `Table.owned`.

## Commander tax and damage live in the rules text

The views carry no tax or commander damage fields. The engine appends lines such as
`<b>Commander</b> 2 times played from the command zone.` and
`<b>Commander</b> did 7 combat damage to player Bob.` to the commander's rules.
`ViewMapper.commanderInfo` parses them into `Card.commanderInfo`. If the wording changes upstream, the
tracker silently goes blank, so a Commander test should catch it.

## Java 17 and JBoss Remoting

The remoting protocol (the Swing client's) needs reflective access into `java.base`, which Java 17 forbids
by default. The image passes four `--add-opens` flags through `JAVA_OPENS`. Without them a remoting client
fails with "Wrong client-server protocol" while the web gateway keeps working, which makes the problem easy
to miss.

## The server jar's classpath

The manifest of `mage-server-*.jar` lists only the server's own dependencies. The image starts
`mage.server.Main` with `-cp 'lib/*'` so the gateway jar and its libraries are on the classpath.

## Attacking and blocking use the select prompt

There is no separate prompt for declaring attackers or blockers. During those steps the engine sends
`GAME_SELECT` ("Select attackers", "Select blockers") and expects the creature's id.

`CardView.canAttack` and `canBlock` look like the answer, but nothing on the server ever sets them. The Swing
client fills them in itself from the prompt's options (`possibleAttackers`, `possibleBlockers`), and the
gateway does the same: `ViewMapper` marks `Card.canAttack` and `Card.canBlock` from those lists. The engine's
extra button (for attackers, "All attack") is exposed as `GameEvent.specialButton` and answered with
`playerString` `"special"`.

Clicking a selected attacker again takes it out of the attack, so a bot must click each attacker once.

A quick pass such as "pass until my next turn" also skips the attackers step. A player who wants to attack has to
pass one step at a time.

## Commander damage is rewritten on combat damage

`CommanderInfoWatcher` updates the commander's info lines when combat damage is dealt and when the commander
changes zone, so the tracker is current right after damage. The damage is keyed by the damaged player's name.

## Test mode reuses a dialog's last answer as the priority answer

After a cheat runs (`HumanPlayer.priority` calls `SystemUtil.executeCheatCommands`), the engine checks whether the
player already has an answer waiting and uses it as the answer to priority. The last answer of a cheat's dialog is
still there, so a yes passes priority and a picked card is cast. The original client does the same. It only happens in
test mode, so the cheat scenarios in `webclient/e2e/cheat-*.spec.ts` start a new game when the turn moved on.

The cheat menu labels a group of `init.txt` as `name (N commands)`.

## A card list's empty target set means "all" or "none"

A prompt that shows a list of cards (a library search, cards in hand) arrives with an empty `targets` set. When some of
the cards may be picked, the engine names them in the prompt's options as `possibleTargets`, and the cards already
picked as `chosenTargets`; the client reads both. When no card may be picked (an impossible filter) neither is sent,
so every card looks like a choice and a click on one brings the same prompt back.

## Every untapped land is offered when paying mana

During a mana payment the engine marks every land with a mana ability as playable, also those of a colour the cost
does not need. Tapping one of those puts its mana in the pool without paying. The client highlights what the engine
marks, as the original does.

## The engine's refusals arrive as a separate message

When the engine turns down an answer (Done while a creature must block, an attack with a creature that cannot attack
alone), it sends `GAME_INFORM_PERSONAL` with the reason ("Creature should block this turn: Crovax the Cursed", "Ember Beast
can't attack this way") and then asks the same question again. The prompt bar shows that reason in place of the turn line
until the next answer; without it the question only came back.

## Finished games stay in memory, and zipping holds the GC locker

The room keeps its last 25 finished tables with their whole games for the finished matches list (`GamesRoomImpl`,
`MAX_FINISHED_TABLES`). Their saved states made them weigh about 1 GB in a long soak, so a patched `GameImpl.cleanUp` drops
them when a game ends; about 0.5 MB per finished game is still kept by something not yet found. Every callback is zipped,
and zipping holds the GC locker: with many games at once Java 17 threw OutOfMemoryError after two waits for it with the heap
far from full, which `-XX:GCLockerRetryAllocationCount=100` (the image's `JAVA_GC`) prevents.

## A watcher's first view, and card effects that lose fields when copied

Upstream handed every watcher the view built when the game started (patched in `GameController.watch`). The computer's
simulations work on copies of the game, so an effect whose copy constructor forgets a field throws only against the
computer (Carom, patched); upstream unit tests without a computer player miss these.

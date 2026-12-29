# Gateway test tools

Scripts that drive a running server. Node 22 or newer, no dependencies.

| Script | What it checks |
|---|---|
| `metrics.mjs <folder> [days]` | What the server counted, without names (`saved/metrics`): players and tables online, peaks and averages, games per player, how long games and bots take, commanders, who comes back. The file says how to fetch the folder |
| `answer.mjs <container> <name> <title> <answer>` | Puts an answer to feedback into the inbox of a registered player, or of a guest by the number in the Discord post, without an account in `FEEDBACK_NAMES` |
| `smoke.mjs [url] [name]` | Login, server state, game types |
| `scryfall-bulk.mjs` | Reads Scryfall's Default Cards bulk file and writes the deck editor's tables: `webclient/src/images/foreign-prints.json` (printings with no English version) and `card-tokens.json` (the tokens each card makes). Rerun after a set update. The server reads the same file on its own once a week for picture addresses (see `ScryfallPrints.java`), but these two tables are built into the client, so they still need this script |
| `image-load.mjs [base] [list]` | Times a cold board: asks the picture proxy for every card of `krenko-prints.txt` the way the client does, six at a time. Run it on a stack with an empty image volume |
| `play-vs-ai.mjs [url] [name]` | A full game against the AI over the gateway: table, start, prompts, concede |
| `commander-duel.mjs url deck.txt` | Two humans play a Commander duel; both cast their commander, one concedes |
| `restore-board.mjs url deck.txt` | Plays a Commander duel, then loads one of its saved boards into a new game that already has permanents, checks every player is told it loaded, and compares the board |
| `table-toys.mjs [url]` | Table toys with two players and a spectator: everyone sees them, the spectator cannot change them, rolls reach the chat, the limits hold, and the second game of a match starts with none |
| `capture-fixture.mjs url group out.json` | Seeds a game on the dev stack (test mode) with a group from `docker/dev/init.txt` and saves what the engine sends, for the client's demo route |
| `capture-combat.mjs url dir` | Plays a real game on the dev stack and saves a targeted spell on the stack, an attack, and a blocked attack |
| `DumpImageTables.java` | Dumps the original client's card and token image tables to `webclient/src/images/scryfall-tables.json` |
| `RemotingCheck.java` | The classic remoting protocol (what the Swing client uses) still works next to the gateway |
| `fuzz.mjs [url]` | A hostile client: every command gets broken JSON, wrong types, huge strings and unknown ids, before and after sign-in. No answer may show Java text, the socket and the server must stay up |
| `abuse.mjs [url]` | Acting for another player, cheats on a normal server, replays, names and sign-in limits, the picture proxy, feedback limits, a flood of messages and of refused sign-ins. Run it on a throw-away stack with `FEEDBACK_WEBHOOK=` empty |
| `abuse-features.mjs [url]` | The hostile side of what players share: friends, records, replays, pointing, reactions, rematches, sealed, deck links, invite pages, error reports, private tables and taking over a session |
| `soak.mjs url games turns players` | Many games against the computer. `SOAK_PARALLEL=n` plays n at once, `SOAK_DUMP=dir` saves the deck and last prompts of a game with a problem, `SOAK_DECK` uses one deck |
| `lobby-load.mjs [url] [people]` | People in the lobby: joining, listing tables and chat, with timings |
| `many-humans.mjs [url] [computers] [turns]` | Three people and five computers in one free for all, played to the end |
| `persist.mjs before\|after [url]` | An account, a saved deck and a recovery code survive a restart: run `before`, restart the server, run `after` |
| `restore-timer.mjs url deck.txt` | A saved board brings its match timer: loading it says so and sets the clocks to the saved ones |
| `saved-board-extras.mjs url` | Saved boards keep an emblem, tokens, an exiled card and a planeswalker's loyalty. Needs the dev stack |
| `saved-decks.mjs [url]` | Saved decks: save, list, rename, the fifty deck cap, delete, and that an unregistered name is refused |
| `token-art.mjs [url] [container]` | Uploaded token art: kinds, sizes, the per-name and server caps; with a container name also a restart and a kill during uploads. Fills the store, so use a throw-away stack started with `TOKEN_ART_NAMES=*` (this and the token art specs upload as guests) |
| `bot.mjs` | Not a check: the scripted player that `commander-duel.mjs`, `restore-board.mjs` and the bot checks use; it accepts bot invites |
| `bot-vs-mad.mjs [url] [games] [skill]` | Benchmark: the scripted bot plays Commander duels (precons) against mad and prints mad's seconds per turn, the winner and, with `CONTAINER=<name>`, the server's memory. `MAX_TURNS` (14) ends a game by conceding, `AI_TYPE` picks another computer |
| `bot-invite.mjs [url]` | Outside bots (see [Bots](https://estes-sj.github.io/XMage-Prism/Architecture-Wire-Protocol#bots)): bot key sign-in, the `_bot` names, the invite to a `BOT` seat, the held seat, the start, the computer tag, conceding when the bot drops, and the table removed when no bot answers. Needs `BOT_KEYS=test-bot-key` on the server (or `BOT_KEY`) |
| `bot-sim.mjs [url]` | The bots' fair look-ahead: `simOpen`/`simExpand` at real questions against mad, the limits, roots that are the bot's question, walks several decisions deep, worlds that differ in hidden cards, and the time per node. Same `BOT_KEYS` |
| `CardViewSweep.java out.jsonl` | Maps every printing in the card database the way a card in a game is mapped and reports the ones that fail; its output feeds `webclient/scripts/check-card-images.mjs` |

`url` defaults to `ws://localhost:8080/ws`.

Set `DEBUG=1` on `commander-duel.mjs` to see every message, and `PASS_ACTION=PASS_PRIORITY_UNTIL_TURN_END_STEP`
to pass with a quick-pass action instead of a plain pass.

## RemotingCheck

Needs the Mage.Common classpath and, on Java 17, the same `--add-opens` flags the image sets:

```bash
(cd mage && mvn -q -pl Mage.Common dependency:build-classpath -Dmdep.outputFile=../cp.txt)
CP=$(cat cp.txt):mage/Mage.Common/target/classes
javac -cp $CP -d out Mage.Server.WebGateway/tools/RemotingCheck.java
java --add-opens java.base/java.io=ALL-UNNAMED --add-opens java.base/java.util=ALL-UNNAMED \
     --add-opens java.base/java.lang=ALL-UNNAMED --add-opens java.base/java.net=ALL-UNNAMED \
     -cp $CP:out RemotingCheck
```

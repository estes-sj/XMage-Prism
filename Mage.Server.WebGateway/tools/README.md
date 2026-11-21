# Gateway test tools

Scripts that drive a running server. Node 22 or newer, no dependencies.

| Script | What it checks |
|---|---|
| `smoke.mjs [url] [name]` | Login, server state, game types |
| `play-vs-ai.mjs [url] [name]` | A full game against the AI over the gateway: table, start, prompts, concede |
| `commander-duel.mjs url deck.txt` | Two humans play a Commander duel; both cast their commander, one concedes |
| `restore-board.mjs url deck.txt` | Plays a Commander duel, then loads one of its saved boards into a new game that already has permanents, checks every player is told it loaded, and compares the board |
| `table-toys.mjs [url]` | Table toys with two players and a spectator: everyone sees them, the spectator cannot change them, rolls reach the chat, the limits hold, and the second game of a match starts with none |
| `capture-fixture.mjs url group out.json` | Seeds a game on the dev stack (test mode) with a group from `docker/dev/init.txt` and saves what the engine sends, for the client's demo route |
| `capture-combat.mjs url dir` | Plays a real game on the dev stack and saves a targeted spell on the stack, an attack, and a blocked attack |
| `DumpImageTables.java` | Dumps the original client's card and token image tables to `webclient/src/images/scryfall-tables.json` |
| `RemotingCheck.java` | The classic remoting protocol (what the Swing client uses) still works next to the gateway |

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

# Gateway test tools

Scripts that drive a running server. Node 22 or newer, no dependencies.

| Script | What it checks |
|---|---|
| `smoke.mjs [url] [name]` | Login, server state, game types |
| `play-vs-ai.mjs [url] [name]` | A full game against the AI over the gateway: table, start, prompts, concede |
| `commander-duel.mjs url deck.txt` | Two humans play a Commander duel; both cast their commander, one concedes |
| `RemotingCheck.java` | The classic remoting protocol (what the Swing client uses) still works next to the gateway |

`url` defaults to `ws://localhost:8080/ws`.

Set `DEBUG=1` on `commander-duel.mjs` to see every message, and `PASS_ACTION=PASS_PRIORITY_UNTIL_TURN_END_STEP`
to pass with a quick-pass action instead of a plain pass.

## RemotingCheck

Needs the Mage.Common classpath and, on Java 17, the same `--add-opens` flags the image sets:

```bash
mvn -q -pl Mage.Common dependency:build-classpath -Dmdep.outputFile=cp.txt
CP=$(cat cp.txt):Mage.Common/target/classes
javac -cp $CP -d out Mage.Server.WebGateway/tools/RemotingCheck.java
java --add-opens java.base/java.io=ALL-UNNAMED --add-opens java.base/java.util=ALL-UNNAMED \
     --add-opens java.base/java.lang=ALL-UNNAMED --add-opens java.base/java.net=ALL-UNNAMED \
     -cp $CP:out RemotingCheck
```

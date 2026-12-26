---
title: "Developing the client"
nav_order: 10
---

# Developing the client

## Run it against a server

```bash
docker compose up --build            # the real stack on http://localhost:8080 (WEB_PORT to change)
cd webclient && GATEWAY=localhost:8080 npm run dev
```

## The demo: playable, no server needed

The full guide to playing it is [The offline demo](Guide-Offline-Demo). What follows is the developer's view.

`http://localhost:5173/#/demo/<name>` starts from a game captured from a real server and lets you play it. The sign-in page links
to the demos. A local stand-in for the server (`webclient/src/demo/engine.ts`) answers the same commands the gateway does and
returns the same shapes, so the whole screen is exercised. Refreshing, or the Restart button, starts over.

`/#/music` plays the songs of all the rooms, on any server with a `MUSIC_URL` and without signing in. No page links to it.

It is not the rules engine, and the demo says so on screen. What it does:

- one land drop a turn; casting with automatic payment (it taps any untapped sources, **colors are not checked**)
- spells that target, from their text (any target, target creature, target player); the stack and passing to resolve it
- damage, destroy, +1/+1 counter and drain effects
- declaring attackers (click again to take one back, "All attack"), the opponent blocking, combat damage, commander damage
- skip buttons and turn passing; the opponent takes empty turns; a copy of a card in hand is drawn each turn
- trigger ordering, including the automatic ordering menu; concede and lethal damage end the game

What it does not do: activated abilities, mana colors, the opponent casting or attacking, blocking by you, or anything the spell text
parser does not recognize (the log says so). The engine has its own unit tests, `npm test`.

Fixtures live in
`webclient/src/fixtures/`:

| Fixture | What it is |
|---|---|
| `board` | A normal mid-game board with stacked lands and a hand |
| `swarm` | 64 permanents, 80 triggered abilities on the stack and the prompt to order them |
| `target` | A Lightning Bolt on the stack aimed at the opponent |
| `attack` | The player's creature attacking |
| `block` | An attack blocked by the opponent |

Add `?noprompt` to hide the pending trigger prompt (the abilities are then already on the stack).

## Capturing fixtures from a real game

The engine can seed a game with whatever you want, in its test mode. The dev stack turns that on and mounts
`docker/dev/init.txt`, which defines the boards:

```bash
docker compose -p xmagedev -f docker-compose.yml -f docker/compose.dev.yml up -d
node Mage.Server.WebGateway/tools/capture-fixture.mjs ws://localhost:18081/ws swarm webclient/src/fixtures/swarm.json
node Mage.Server.WebGateway/tools/capture-combat.mjs  ws://localhost:18081/ws webclient/src/fixtures
```

Never use the dev compose file for a real deployment: in test mode any player can run those cheats.

## Card images

Images come from Scryfall by set and collector number. Tokens and a hundred special cards go through tables taken from the
original client's own classes. Regenerate `webclient/src/images/scryfall-tables.json` with
`Mage.Server.WebGateway/tools/DumpImageTables.java` after an upstream update that touches `ScryfallImageSupportTokens` or
`ScryfallImageSupportCards`.

## Tests

```bash
cd webclient
npm test                                               # layout unit tests
BASE_URL=http://localhost:8080 npm run e2e             # browser tests, see the testing guide
```

`e2e/ui.spec.ts` runs on the fixtures and needs no game. The other specs play real games.

## The desktop window

`desktop/` is an optional Electron window around the client. It opens a server's address and reloads until the server
answers. See [`desktop/README.md`](https://github.com/estes-sj/xmage-prism/blob/master/desktop/README.md).

```bash
cd desktop && npm install
XMAGE_URL=http://localhost:8080 npm start
npm run dist    # AppImage, portable exe or dmg for the OS you build on
```

## Building the gateway with Maven

The Docker build does this for you. To build by hand you need JDK 17 and Maven. Upstream XMage is the `mage/`
submodule and the gateway module is added to it by `patches/pom.patch`:

```bash
git submodule update --init
patches/apply.sh
(cd mage && mvn -B -pl :mage-server-webgateway -am install -DskipTests)
```

The build also writes `webclient/src/protocol/dto.ts` from the DTO records. The generator drops the hand-written
optional fields and comments in that file, so check its diff and keep the hand-written parts.

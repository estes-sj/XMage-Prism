# XMage Modern

A browser client for [XMage](https://github.com/magefree/mage), the open-source Magic rules engine, plus the server
side it needs and a Docker setup to run both. Play 2 to 6 player games, Commander included, against people or the
computer, on a flat board or a 3D table, with no Java on your machine.

![Two players on the flat board](webclient/src/gallery/web/01-two-players-flat-board.jpg)

| | |
|---|---|
| ![Two players at the 3D table](webclient/src/gallery/web/02-two-players-3D-table.jpg) | ![Four players on the flat board](webclient/src/gallery/web/05-four-players-flat-board.jpg) |
| Two players at the 3D table | Four players on the flat board |
| ![Three players at the 3D table](webclient/src/gallery/web/04-three-players-3D-table.jpg) | ![Six players at the 3D table](webclient/src/gallery/web/08-six-players-3D-table.jpg) |
| Three players at the 3D table | Six players at the 3D table |

For comparison, the original Swing client:

![The original client in a two player game](webclient/src/gallery/original/05-two-player-game.png)

More pictures are in [`webclient/src/gallery`](webclient/src/gallery).

## Run it

You need Docker with the compose plugin and git.

```bash
git clone --recurse-submodules <this repository>
cd <its folder>
docker compose up --build
```

Then open <http://localhost:8080>. The documentation runs at <http://localhost:8081>.

- The first build compiles the whole engine and takes several minutes.
- The first start indexes every card into the database, so it is slow too. Later starts are quick.
- If port 8080 is taken, start with `WEB_PORT=18080 docker compose up --build`.
- The Swing client can still connect on port 17171.
- Optional settings go in a `.env` file next to `docker-compose.yml`, see the comments in that file.

The login page also links to an offline demo that needs no server.

## What is in this repository

| Folder | What it is |
|---|---|
| `webclient/` | The browser client: Vite, React and TypeScript, with Vitest unit tests and Playwright browser tests |
| `Mage.Server.WebGateway/` | A WebSocket and JSON gateway that runs inside the XMage server and drives it. Test tools are in `tools/` |
| `docker/`, `docker-compose.yml` | The server image (engine, gateway and client) and the documentation image |
| `desktop/` | An optional Electron window around the client |
| `docs-site/` | The documentation, built with Docusaurus |
| `patches/` | The few small changes to upstream XMage the gateway needs, with the reason for each |
| `mage/` | Upstream [magefree/mage](https://github.com/magefree/mage) as a git submodule, pinned to one commit |

Only the first six folders are code written for this project. `mage/` is upstream's code, unchanged in git. The
build applies `patches/` to it. See [`patches/README.md`](patches/README.md) for how to update to a newer upstream.

## Develop

```bash
git submodule update --init
cd webclient && npm install
GATEWAY=localhost:8080 npm run dev     # the client with hot reload, against a server started with docker compose
npm test                               # unit tests
```

The guides in `docs-site/docs/guides` cover client development, the browser tests, the test mode stack with seeded
boards, and building the gateway with Maven.

## Credits and license

The rules engine, the card implementations and the original client are [XMage](https://github.com/magefree/mage)
by the magefree community, under the MIT license. This project is also MIT licensed, see [LICENSE](LICENSE).

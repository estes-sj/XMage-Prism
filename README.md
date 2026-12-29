# XMage Prism

A browser client for [XMage](https://github.com/magefree/mage), the open-source Magic rules engine, plus the server
side it needs and a Docker setup to run both. Play 2 to 6 player games, Commander included, against people or the
computer, on a flat board or a 3D table, with no Java on your machine.

**Play at [xmageprism.com](https://xmageprism.com)** · [Guides](https://estes-sj.github.io/XMage-Prism/) · [Discord](https://discord.gg/HXHtmZFKqx) for games, help and ideas

![Two players on the flat board](webclient/src/gallery/web/01-two-players-flat-board.jpg)

| | |
|---|---|
| ![Two players at the 3D table](webclient/src/gallery/web/02-two-players-3D-table.jpg) | ![Four players on the flat board](webclient/src/gallery/web/05-four-players-flat-board.jpg) |
| Two players at the 3D table | Four players on the flat board |
| ![Three players at the 3D table](webclient/src/gallery/web/04-three-players-3D-table.jpg) | ![Six players at the 3D table](webclient/src/gallery/web/08-six-players-3D-table.jpg) |
| Three players at the 3D table | Six players at the 3D table |

In motion:

| | |
|---|---|
| ![A flight through five of the rooms](docs/media/rooms-in-3d.webp) | ![Attackers and blockers meet in the middle of the table](docs/media/fight-in-3d.webp) |
| Twenty rooms to play in, shared by the whole table | Attackers and blockers meet in the middle |
| ![The Ur-Dragon enters the battlefield](docs/media/commander-entrance.webp) | ![Lightning Bolt and Counterspell](docs/media/spells.webp) |
| Commanders make an entrance | Spells hit what they are aimed at |
| ![Avenger of Zendikar makes forty Plant tokens](docs/media/01-token-burst.webp) | ![Village Rites sets off Blood Artist and Grave Pact](docs/media/03-aristocrats.webp) |
| Forty Plants at once, in the Grove | A sacrifice chain in the Graveyard |

How they are recorded: [`docs/media`](docs/media).

For comparison, the original Swing client:

![The original client in a two player game](webclient/src/gallery/original/05-two-player-game.png)

More pictures are in [`webclient/src/gallery`](webclient/src/gallery).

## Built on XMage

The rules engine, the cards and the computer players are XMage's. Prism adds:

- A server you run yourself with one `docker compose up`, or play at [xmageprism.com](https://xmageprism.com).
- Sign-in on other XMage servers (the public XMage beta) from the same client.
- Prism cards: printed cards the pinned XMage does not have yet, each with its own tests.
- A look based on the original client, plus a 3D table, arenas and themes.
- Computer opponents with Commander bracket decks, rollback, saved boards and replays.
- Engine fixes that keep a public server stable, kept as documented patches.

[Prism and XMage](https://estes-sj.github.io/XMage-Prism/Prism-and-XMage) lists what comes from XMage, what Prism
changes and what it adds.

## Run it

You need Docker with the compose plugin and git.

```bash
git clone --recurse-submodules https://github.com/estes-sj/xmage-prism.git
cd xmage-prism
docker compose up --build
```

Then open <http://localhost:8080>.

- The first build compiles the whole engine and takes several minutes. It also downloads the 3D rooms (142 MB);
  `ROOMS=off docker compose up --build` leaves them out, and the rooms are then flat pictures.
- The first start indexes every card into the database, so it is slow too. Later starts are quick.
- If port 8080 is taken, start with `WEB_PORT=9090 docker compose up --build`.
- The Swing client can still connect on port 17171.
- Optional settings (ports, memory, feedback webhook, admin password, deck suggestions, Turnstile, other servers, outside bots) go in `.env`: copy
  [`.env.example`](.env.example) and see [Running with Docker](https://estes-sj.github.io/XMage-Prism/Guide-Running-with-Docker).

The sign-in page also links to an offline demo that needs no server.

## What is in this repository

| Folder | What it is |
|---|---|
| `webclient/` | The browser client: Vite, React and TypeScript, with Vitest unit tests and Playwright browser tests |
| `Mage.Server.WebGateway/` | A WebSocket and JSON gateway that runs inside the XMage server and drives it. Test tools are in `tools/` |
| `docker/`, `docker-compose.yml` | The server image (engine, gateway and client), and a test-mode stack for development |
| `desktop/` | An optional Electron window around the client |
| `patches/` | Prism's changes to upstream XMage, one patch per file with the reason for each, and the Prism cards in `patches/cards` |
| `mage/` | Upstream [magefree/mage](https://github.com/magefree/mage) as a git submodule, pinned to one commit |

Only the first five folders are code written for this project. `mage/` is upstream's code, unchanged in git. The
build applies `patches/` to it: engine fixes, memory limits for long-running servers, more data for the client, and
the engine pieces some Prism cards need. See [`patches/README.md`](patches/README.md) for each change and for how to
update to a newer upstream.

## Develop

```bash
git submodule update --init
cd webclient && npm install
GATEWAY=localhost:8080 npm run dev     # the client with hot reload, against a server started with docker compose
npm test                               # unit tests
```

The [docs](https://estes-sj.github.io/XMage-Prism/) cover client development, the browser tests, the test mode stack with seeded boards, building the
gateway with Maven, and how it all fits together. See [CONTRIBUTING.md](CONTRIBUTING.md) before sending a change.

## Credits and license

The rules engine, the card implementations and the original client are [XMage](https://github.com/magefree/mage)
by the magefree community, under the MIT license. The sounds, avatars and backgrounds in `webclient/public` come from the
original client. The fonts are Cormorant SC and Inter, under the SIL Open Font License
([text](webclient/public/info/fonts-license.txt)). This project is also MIT licensed, see [LICENSE](LICENSE).

Card images, symbols and card data come from [Scryfall](https://scryfall.com), fetched by each server and cached.

XMage Prism is unofficial Fan Content permitted under the
[Fan Content Policy](https://company.wizards.com/en/legal/fancontentpolicy). Not approved/endorsed by Wizards. Portions
of the materials used are property of Wizards of the Coast. ©Wizards of the Coast LLC.

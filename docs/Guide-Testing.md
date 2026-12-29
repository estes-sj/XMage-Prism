---
title: "Testing"
nav_order: 11
---

# Testing

All of these run against a started server, for example `docker compose up`.

## Browser tests

```bash
cd webclient
npm ci
npx playwright install chromium
BASE_URL=http://localhost:8080 npm run e2e
```

There are about sixty specs in `webclient/e2e/`. These are the main ones:

| Spec | What it covers |
|---|---|
| `vs-ai.spec.ts` | Sign in, load a deck, play against the computer, concede |
| `commander-duel.spec.ts` | Two browsers play a Commander duel |
| `reconnect.spec.ts` | The connection drops mid-game, the client reconnects into the same game |
| `protocol.spec.ts` | The server announces its protocol version and refuses a mismatched client |
| `demo-play.spec.ts` | The offline demo is playable: lands, spells with targets, the stack, attacking and blocking, the trigger swarm, concede, restart |
| `ui.spec.ts` | Layout at three screen sizes, hover and zoom, zone viewers, the trigger dialog, arrows and settings, on captured games with no server play |
| `computers.spec.ts`, `bracket-rule.spec.ts` | Your deck's bracket, a precon for the computer at a bracket, two computers with their own brackets, presets, the computers' names and AI tag, and a table that allows only some brackets |
| `account.spec.ts`, `servers.spec.ts` | Registering, the recovery code and password changes; the server choice on the sign-in page |
| `deck-editor.spec.ts`, `token-art.spec.ts` | The deck editor, printings and token art. The token art specs upload, so the server needs `TOKEN_ART_NAMES=*` |
| `a11y.spec.ts`, `phones.spec.ts` | Accessibility checks of every screen and window, and the lobby, deck editor and a game at phone size |

Every spec imports `test` from `e2e/test.ts`, which fails a test when a page throws, logs a console error, gets an
HTTP error (other than the 404s of the card picture fallbacks), or receives a server callback the client has no
mapping for. A test that expects one of these names it with the `allowErrors` pattern. `RESTART_CMD` turns on the
server restart test in `robustness.spec.ts`.

Cards with special rules and every kind of engine prompt are tested on the test-mode dev stack, which seeds boards with
the cheats in `docker/dev/init.txt` (see [Developing the client](Guide-Developing-the-Client)). Never deploy that stack.

```bash
docker compose -p xmagedev -f docker-compose.yml -f docker/compose.dev.yml up -d
cd webclient
CHEATS=1 BASE_URL=http://localhost:18081 npx playwright test cheat- --trace off
```

| Spec | What it covers |
|---|---|
| `cheat-dialogs.spec.ts` | The engine's own test dialogs, a few from each of its groups (`DIALOGS_PER_GROUP`, `DIALOG_GROUP`) |
| `cheat-cards.spec.ts` | Ten cards with special rules: X, modal, split and adventure, kicker, divided damage, piles, library search, trigger order, abilities and hexproof, commander tax, morph |
| `cheat-combat.spec.ts` | Two people: a double block and the combat damage |
| `prompts-offline.spec.ts` | Picked targets, card lists, graveyard targets and rules text, on a captured board with no server |
| `robustness.spec.ts` | A drop during the mulligan question, the same name in two tabs, a slow connection |
| `multiplayer.spec.ts` | Three people in a free for all |
| `ui-pass.spec.ts` | Phone width, Escape, dialog focus, button names |
| `feedback.spec.ts` | The Feedback dialog with a name and three pictures, a big one shrunk and a fake one refused. It posts to the server's webhook, so it runs only with `FEEDBACK_E2E=1` against a server whose `FEEDBACK_WEBHOOK` points at a stand-in, never the live channel |
| `inbox.spec.ts` | An answer to feedback reaches the inbox of its player only. It runs only with `FEEDBACK_NAME` set to a name from the server's `FEEDBACK_NAMES` that nobody has registered yet |
| `chat-abuse.spec.ts` | Muting, unmuting and reporting a player from the lobby chat (the report is caught before it leaves the page), the swear word filter and its switch, and the stop on a flood of lines |
| `table3d.spec.ts` | The 3D table on the offline demo: clicks, hover, a player target, drag to play, toys, idle drawing, camera presets, the grayed-out button without a graphics card |

The game specs play through the real UI. `helpers.ts` holds the small bot that answers prompts.

Layout rules are also unit tested: `npm test` in `webclient/`.

## Gateway scripts

`Mage.Server.WebGateway/tools/` has Node scripts that talk to the gateway directly, and a Java client that
checks the classic remoting protocol still works. Its README lists them all, the bot checks included. Two of them are for test stacks only:

- `soak.mjs [url] [games] [turns]` plays many games against the computer with random decks and counts error replies,
  `GAME_ERROR`, unmapped callbacks and prompts that never end.
- `saved-board-extras.mjs [url]` needs the dev stack: it seeds an emblem, tokens, an exiled card and a planeswalker,
  saves the board and loads it into a new game.

## Continuous integration

`.github/workflows/build.yml` builds the image, and runs the scripts and browser tests against the running container.
GitHub Pages builds this site from `docs/` on its own. `upstream-drift.yml` checks every week that `patches/` still applies to the newest
`magefree/mage` master, and fails when a patch does not.

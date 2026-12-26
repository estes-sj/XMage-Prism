---
title: "Prism and XMage"
nav_order: 1.5
---

# Prism and XMage

XMage Prism is built on [XMage](https://github.com/magefree/mage). It does not replace XMage's engine. It runs that
engine and adds a server gateway, a browser client and a Docker setup around it. This page lists what comes from XMage,
what Prism changes in it, and what Prism adds.

## What comes from XMage

These parts come from XMage, by the magefree community, under the MIT license:

- The rules engine and almost every card implementation.
- The computer players Mad and Monte Carlo.
- Tables, matches and accounts.
- The deck formats and the legality checks.
- The original sounds, avatars and backgrounds. The eighteen rooms are Prism's own, with models and textures from
  [Poly Haven](https://polyhaven.com) (CC0).
  The music of the bard and the rooms is Prism's own too, played on recordings from the
  [Versilian Community Sample Library](https://github.com/sgossner/VCSL) and
  [VSCO 2 Community Edition](https://github.com/sgossner/VSCO-2-CE) (both CC0). The choir is made from
  [VocalSet](https://doi.org/10.5281/zenodo.1193957) by Wilkins, Seetharaman, Wahl and Pardo (CC BY 4.0).

The `mage/` folder is upstream XMage, a git submodule pinned to one commit. Its code is unchanged in git. The Swing
client still connects to a Prism server on port 17171 and plays in the same games.

## What Prism changes in the engine

Prism changes some upstream files. Each change is one patch in `patches/`, which the build applies to `mage/`. The
[patch table](https://github.com/estes-sj/xmage-prism/blob/master/patches/README.md) gives the reason for each patch.
Most say when to drop them, usually once upstream fixes the same problem. A weekly check tests that every patch still
applies to upstream's newest code.

| Kind of change | Examples |
|---|---|
| The gateway hook | `Main` starts the gateway when `xmage.web.enabled=true`. `pom.xml` adds the gateway module on JDK 17 or newer |
| Crash and save fixes | Fresh views after an undo, a watcher's first view, replay files written safely, the card database surviving an interrupted computer player, Room doors, classes that could not be saved (dungeons, behold, twelve cards), crashes in Carom, Extraordinary Journey and The Aesir Escape Valhalla |
| Memory and stability | A cap on the replay states a game keeps, cleanup when a game ends, games end once no person is left in them, a memory limit on Mad's look-ahead, an end to Mad's endless `{T}` loops, Monte Carlo threads that stop, simulations that can be canceled, replays kept over a restart |
| Computer players | Monte Carlo plays at all (upstream stopped it on its first decision). A tree of fair game copies lets outside bots look ahead without seeing your hand or their next draws |
| More data for the client | Restricted mana in the pool, where each power and toughness change comes from, restrictions put on a permanent by other cards, a reveal shown right away |
| Play fixes | Hold priority that lasts until it is used, a Reset blocks button, the token art each player chose, a faster legality check |
| Engine pieces for Prism cards | Face a dilemma, beam me up limits, crew as though power were tripled, the Thomil planeswalker type, boosts to cards outside the battlefield, coin flip and random choice flags, choices made as you create your deck |

Upstream cards do not use the engine pieces for Prism cards, so they play as before. The fixes apply only to games on a
Prism server.

## What Prism adds

- **A server you run yourself.** One `docker compose up` builds the engine, the gateway and the client into one image.
  Players need only a browser, no Java. See [Running with Docker](Guide-Running-with-Docker). A public server runs at
  [xmageprism.com](https://xmageprism.com).
- **Other XMage servers from the same client.** The sign-in page can also sign you in on the public XMage beta server, on
  XDHS, or on any public address the server allows. See
  [Signing in on other servers](Guide-Running-with-Docker#signing-in-on-other-servers).
- **Prism cards.** Officially printed cards that the pinned XMage does not have yet, from sets such as Star Trek and Mystery
  Booster Commander. Each card has its own regression tests. See [Prism cards](Guide-Prism-Cards).
- **A look based on the original client.** It keeps the summoning sickness hourglass, the prompt tinted by step, and the
  original sounds and avatars. It also adds a flat board and a 3D table, arenas, themes and 2 to 6 player layouts. See
  [Using the game screen](Guide-Using-the-Client#like-the-original) and the [Gallery](Gallery).
- **Computer opponents for Commander.** Decks tuned to a Commander bracket, upstream's precons, settings for each
  computer, and saved presets. See [Computer opponents](Guide-Computer-Opponents).
- **Recovery and replays.** Rollback, boards saved every turn that can be loaded after a restart, and replays of the last
  week. See [Recovering a broken game](Guide-Recovering-a-Game).
- **Decks.** A deck editor with printings, imports and exports, the deck generator, and token art. A server chooses
  who may upload token art. See [Decks](Guide-Decks).
- **No server needed to try it.** An [offline demo](Guide-Offline-Demo) runs the game screen in the browser.
- **Ready to host in public.** Accounts with a recovery code, sign-in limits that know the real address behind a proxy,
  and an optional Cloudflare Turnstile check. See
  [Behind a proxy or Cloudflare](Guide-Running-with-Docker#behind-a-proxy-or-cloudflare).
- **An open protocol.** The browser and outside bots talk to the gateway in versioned JSON. See the
  [Wire protocol](Architecture-Wire-Protocol).

## What stays the same

- The card pool and the rules are those of the pinned XMage commit, plus the Prism cards.
- A game on another XMage server follows that server's engine, without Prism's fixes, and may have no computer players.
- Tournaments and drafts are in the engine, but the browser client does not offer them. The Swing client can still
  play them on a Prism server.
- New XMage versions arrive when the submodule moves to a newer upstream commit and the patches are checked again.

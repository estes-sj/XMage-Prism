# Moving pictures

## High detail

Boards set up in the client's demo (`#/demo/board`) and recorded picture by picture in the real client, so they show
what a player with High detail sees, but not a game that was played. 1280x720, 20 pictures a second, moving WebP: a GIF
of the same length would be several times larger.

| Picture | What happens | Room |
|---|---|---|
| [rooms-in-3d](rooms-in-3d.webp) | A flight over the table in five rooms | Shrine, Winter hall, Galleon, Sunken temple, Grove |
| [fight-in-3d](fight-in-3d.webp) | Attackers and blockers meet in the middle, and the losers burn | Colosseum |
| [commander-entrance](commander-entrance.webp) | The Ur-Dragon enters the battlefield | Dragon's hoard |
| [spells](spells.webp) | Lightning Bolt hits, Counterspell stops a spell | Black spire, Ice hall |

The still pictures of rooms in `webclient/src/gallery/web` are made the same way.

## GIFs

Recorded from real games on the test-mode server, with cards from three Commander decks (Trostani tokens, a Gisa
sacrifice deck and an Eris dragons deck). 1280x720.

| GIF | What happens | Players | Table |
|---|---|---|---|
| [01-token-burst](01-token-burst.gif) | Avenger of Zendikar with Anointed Procession and Parallel Lives: forty Plant tokens | 2 | flat, Nebula arena |
| [03-aristocrats](03-aristocrats.gif) | Village Rites sacrifices a Zombie: Blood Artist drains, Grave Pact makes the computer sacrifice a dragon | 2 | flat, Carbon fiber arena and theme |
| [07-dragon-attack](07-dragon-attack.gif) | Three dragons attack one player and knock them out | 4 | 3D |
| [11-change-the-look](11-change-the-look.gif) | Board layouts, arenas, the Carbon fiber theme and the 3D table, changed mid-game | 4 | both |

To record them again: start the test-mode stack (`docker/compose.dev.yml`) and the dev server on port 5199, then

```
cd webclient
GIFS=/folder/with/the/decks CHEATS=1 BASE_URL=http://localhost:5199 npx playwright test zz-gifs --retries 4 --trace off
../docs/media/make-gifs.sh 01-token-burst 03-aristocrats 07-dragon-attack 11-change-the-look
```

The spec (`webclient/e2e/zz-gifs.local.spec.ts`) seeds each board from a `[gif-*]` group in `docker/dev/init.txt`
and records the page with Chromium's screencast. It records eight more scenes than the four kept here (counters, a
board wipe, draw triggers, burn, a planeswalker, a commander, a knockout and the deck editor); `make-gifs.sh` turns the frames into GIFs under 10 MB.

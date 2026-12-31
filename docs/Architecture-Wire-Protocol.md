---
title: "Wire protocol"
nav_order: 13
---

# Wire protocol

All messages are JSON text frames on `ws://<host>:8080/ws`. The Java records in
`Mage.Server.WebGateway/.../dto/Dto.java` define every payload, and the web client's
`webclient/src/protocol/dto.ts` is generated from them by the Maven build. A few optional fields and comments in it are
written by hand and the generator drops them, so check its diff after a build.

## Envelope

Every server message carries the same envelope:

```json
{"v": 1, "seq": 12, "type": "GAME_UPDATE", "payload": {}}
```

| Field | Meaning |
|---|---|
| `v` | Protocol version |
| `seq` | Per-connection counter. Strictly increasing in the order messages were written |
| `type` | A message type, see below |
| `id` | Only on `reply` and `error`: echoes the `id` of the command |
| `messageId`, `objectId` | Only on forwarded engine callbacks |
| `unmapped` | `true` when the gateway has no DTO for this callback yet, `payload` is then a raw dump the client ignores |
| `payload` | Type-specific body |

Fields that can be absent in the engine are `null` in JSON. The generated TypeScript types
do not mark them optional, so check for `null` before use (for example `Card.permanent`).

## Versioning

The gateway announces `protocolVersion` in `hello`, and a client declares its own in `connect`.
A mismatch is refused on both sides: the server answers `connect` with an `error`, and the web
client signs out with a message asking the user to reload.

Additive changes keep the number: a new optional field, a new message type, a new command.
Anything that changes the meaning of an existing message bumps it.

## Server to client

| `type` | Payload | When |
|---|---|---|
| `hello` | `sessionId`, `serverVersion`, `protocolVersion` | Right after the socket opens |
| `reply` | command specific | Result of a command |
| `error` | `message` | A command failed |
| `GAME_INIT`, `GAME_UPDATE` | `GameEvent` with `game` | The board changed |
| `GAME_UPDATE_AND_INFORM` | `GameEvent` with `game`, `message` | A game event, or a status line such as "Main - Waiting for Bob" |
| `GAME_INFORM_PERSONAL` | `GameEvent` | A message for this player only |
| `GAME_ASK` | `GameEvent` | Yes or no, for example a mulligan |
| `GAME_SELECT` | `GameEvent`, optional `specialButton` | The player has priority, or must declare attackers or blockers. Cards with `playable`, `canAttack` or `canBlock` can be clicked |
| `GAME_TARGET` | `GameEvent` with `targets`, optional `cards`, `flag` (required) | Choose a target, discard a card, pick who goes first |
| `GAME_PLAY_MANA` | `GameEvent` | Pay a cost by tapping sources or using the mana pool |
| `GAME_PLAY_XMANA`, `GAME_GET_AMOUNT`, `GAME_GET_MULTI_AMOUNT` | `GameEvent` with `min`, `max`, `amountLabels` | Numbers |
| `GAME_CHOOSE_CHOICE` | `GameEvent` with `choice` | Pick one option |
| `GAME_CHOOSE_ABILITY` | `GameEvent` with `abilities` | Pick which ability to use |
| `GAME_CHOOSE_PILE` | `GameEvent` | Pick one of two piles |
| `GAME_OVER`, `END_GAME_INFO` | `GameEvent`, `GameEnd` | The game finished |
| `START_GAME`, `JOINED_TABLE` | `TableEvent` | A table started, or the user joined one |
| `CHATMESSAGE`, `SERVER_MESSAGE`, `SHOW_USERMESSAGE` | `Chat` | Chat, server notices and messages for this user |
| `GAME_ERROR` | `message` | The engine refused an action or failed |
| `USER_REQUEST_DIALOG` | the request | Another player asks for a rollback, a saved board load or to see your hand |
| `SIDEBOARD`, `CONSTRUCT` | the deck and a time limit | Sideboarding between games of a match |
| `WATCHGAME` | `TableEvent` | Watching a game started |
| `REPLAY_INIT`, `REPLAY_UPDATE`, `REPLAY_GAME`, `REPLAY_DONE` | `GameEvent` | A replay of a finished match |
| `boardLoaded` | `gameId`, `ok`, `message` | A saved board was put into the game (`ok` true), or failed part way. Sent to every web client in the game, the same line also goes to the game log |
| `toys` | `Toys`: `gameId`, `toys` (a list of `Toy`) | The table toys of a game changed, and once to a session when it joins or watches a game. The whole list each time |
| `botInvite` | `tableId`, `gameType`, `deckType`, `deckText`, `skill`, `password`, `owner` | Only to a bot: a person added it to a table, see Bots below |

## Client to server

Every command is `{"id": "...", "type": "...", "payload": {...}}` and gets exactly one `reply` or
`error` with the same `id`.

| `type` | Payload | Server call |
|---|---|---|
| `connect` | `username`, `protocol`, optional `password`, `restoreSessionId`, `remote` (another XMage server, `host:port`), `turnstile` or `pass`, `botKey`, `page` (what the server counts without the name: `version`, `device` (`Computer`, `Phone` or `Tablet`), `system`, `browser` and `app` (opened from the home screen), which also go into the line of each game played, `touch`, `table3d`, `highDetail`, `songs`, and `changed`, the settings that are not at their default) | `connectUser`, then `connectSetUserData`. The reply says `connected` and `registered` (logged in with a registered name's password). With Turnstile on, a sign-in from outside needs a `turnstile` token or the signed `pass` an earlier reply gave, valid 12 hours for that address. `botKey` signs in an outside bot, see Bots below |
| `register` | `username`, `password` (8+ characters) | adds a row to `AuthorizedUserRepository`. A registered name then needs its password in `connect`, an unregistered one stays open to anyone |
| `serverState` | none | `getServerState` |
| `ping` | optional `info` | `ping` |
| `songSkipped` | `song` (its file's name without `.mp3`) | Counts it for the day in `saved/metrics`, without the name of the player |
| `deckPreview` | `text`, optional `deckType` | Imports the text, validates it for the deck type |
| `savedDecks` | none | The registered player's saved decks (`SavedDeck`: `name`, `text` in the .dck format, `cards`, `updated`), kept in `saved/decks`. Refused for an unregistered name, the web client keeps those in the browser |
| `savedDeckPut` | `name`, `text`, `cards`, optional `oldName` | Saves or replaces the deck of that name, `oldName` renames. At most 10 decks, an 11th is refused. Replies with the list |
| `savedDeckDelete` | `name` | Deletes it, replies with the list |
| `tokenArts` | none | The token pictures this name uploaded (`TokenArt`: `id`, `name` of the token, `created`). Only names in `TOKEN_ART_NAMES` may upload and use them; the `connect` reply says `tokenArt` |
| `tokenArtPut` | `name` (token name, up to 60 characters), `data` (base64, 2 MB at most, PNG, JPEG, GIF or WebP by their bytes) | Keeps the picture in `saved/tokens` under a new id that is never used again. At most 20 per name and 2,000 in all. Replies with the list |
| `tokenArtDelete` | `id` | Deletes one of this name's pictures (another name's id does nothing), replies with the list |
| `lobby` | none | `serverGetMainRoomId`, `roomGetAllTables`. `bots` names the outside bots free for a new table, each as often as it has seats free; `computers` tells how many computer players sit at all tables (`used`) and the most there may be (`limit`) |
| `createTable` | `gameType`, `deckType`, `deckText`, `seats` (each other seat: a kind such as `HUMAN`, `COMPUTER_MAD` or `BOT`, or `{type, skill, deck}` for a computer with its own settings), optional `name`, `password`, `skill`, `aiDeckText`, `winsNeeded`, `brackets`, and the original's table options (`timeLimit`, `bufferTime`, `attackOption`, `range`, `skillLevel`, `freeMulligans`, `rollbacks`, `spectators`, `rated`, `minRating`, `quitRatio`, `edhPowerLevel`). The older `vsAi` still works without `seats` | `roomCreateTable`, then `roomJoinTable` for each seat. A `BOT` seat waits for the bot's invite, see Bots |
| `botGame` | optional `concede` or `back` | The running game with computers or bots this player is still in: `gameId` and the names of the `others`, or an empty reply. With `concede` the player leaves that match first, with `back` the game is sent again as after a lost connection. `createTable` and `rematch` with a computer or a bot, and `startMatch` of a table with one, are refused while there is such a game |
| `joinTable` | `tableId`, `deckText`, optional `password` | `roomJoinTable`. A table with `brackets` refuses a deck outside them |
| `addAi` | `tableId`, `deckText`, optional `aiType`, `skill` | `roomJoinTable` with that computer player type |
| `startMatch` | `tableId` | `matchStart` |
| `renameTable` | `tableId`, `name` | A new name for a table of yours that still waits. The reply has the `name` as it was kept: one line, 60 characters at most |
| `leaveTable`, `removeTable` | `tableId` | `roomLeaveTableOrTournament`, `tableRemove` |
| `gameJoin` | `gameId` | `gameJoin` |
| `playerUUID` | `gameId`, `value` | `sendPlayerUUID` |
| `playerBoolean`, `playerInteger`, `playerString` | `gameId`, `value` | `sendPlayerBoolean`, `sendPlayerInteger`, `sendPlayerString` |
| `playerMana` | `gameId`, `playerId`, `manaType` | `sendPlayerManaType` |
| `playerAction` | `gameId`, `action` (a `PlayerAction` name such as `CONCEDE`) | `sendPlayerAction` |
| `matchQuit` | `gameId` | `matchQuit` |
| `chatFindByGame`, `chatFindByTable` | `gameId` or `tableId` | Returns `chatId` |
| `feedback` | `type`, `title`, `message`, optional `contact` (name or email), `device` (browser, screen and graphics settings, for the Discord post only), `images` (up to 3, each `{data}` in base64, 3 MB at most, PNG, JPEG, GIF or WebP by their bytes) | `serverAddFeedbackMessage`, and a post to the Discord webhook in `FEEDBACK_WEBHOOK` when it is set. One per player every 30 seconds. Messages on the socket can be up to 14 MB for this. With the type `Player Report` the `title` is the reported player's name and the gateway adds the latest chat lines between the two |
| `inbox`, `inboxRead` | optional `key` (32 hex digits, made by the page of a guest who sends feedback, who puts it in `feedback` too) | The account's answers to its feedback: `messages` (`feedback`, `about`, `text`, `at`, `read`) and `answers`, whether this name may answer feedback. `inboxRead` marks all as read first. A new answer comes as an `inbox` event with the same fields. A guest gets those for the key, for 30 days; with an account they move there |
| `feedbackList` | | For names in `FEEDBACK_NAMES`: the newest 100 feedback messages |
| `feedbackAnswer` | `id` (from that list), `text` | For the same names: puts the answer in that player's inbox. Refused for a guest |
| `analytics` | `days` (1 to 365), optional `until` (the last of them, `2026-12-24`; today without it), optional `version` (only the games of that one), optional `find` (a part of a player's name), optional `player` (a whole name) | For the same names: the days the server counted (`days`, the lines of `saved/metrics/days.jsonl`), the `first` day there is anything of and the first one that was `counted`, the games of that time by format, room, bot and commander, how many each version had (`versions`), what the people in them played on (`devices`, `browsers`, `together` for games of several people, `deviceDays` by day, and `devicesUnknown`), the same for the board they saw (`views`, `viewDays`, `viewsUnknown`), `servers` (the names of the other XMage servers on offer; how many people signed in on each is in a day's `elsewhere`), and `limit`, the most computer players. Each format tells its `completed` games apart from those `cutShort` (conceded, left, stopped), and `formatDays` has both numbers for each day and format, with `unknown` for games from before the server counted them (out of the match results). `player` has that player's newest 200 matches (`matches`, of `matchCount`, with the `commander` since version 0.10.2) and the games won by format, by `against` (people or computers) and by day, and the people `met`. `players` ranks people by finished games in that time (`recent`) and ever (`ever`), and by time in matches (`recentLongest`, `everLongest`), 100 at most, each with `registered`; `found` is the answer to `find`, 20 at most, accounts with their `visits`; `onSite` ranks accounts by minutes signed in; and counts all accounts (`registered`) and the guest names that ever finished a game (`guests`), with those whose first match was in that time by day (`newGuests`), and accounts from before new ones were counted by their first match (`oldAccounts`) |
| `chatJoin`, `chatSend` | `chatId`, `message` (500 characters at most, 8 lines in 10 seconds) | `chatJoin`, `chatSendMessage` |
| `background` | `gameId`, `arena` (a room or a flat background), `view` (`2D` or `3D`, the board on the screen; sent again when either changes) | What this player has behind the table and which board, for the counts in `saved/metrics`, without the name of the player |
| `roomAsk` | `gameId`, `arena` | Asks the other players for another room. They get a `roomAsk` event with `arena` and `name`; alone with computers it changes at once. Replies with `changed` |
| `roomAnswer` | `gameId`, `arena`, `yes` | Answers that. When all agree everyone gets an `arena` event, one no sends the players `roomRefused` with `arena`, `from` and `name` |
| `toyAdd` | `gameId`, `kind` (`die`, `counter` or `note`), `on`, `x`, `z`, optional `sides`, `value`, `text` | Adds a table toy, see below. A die is rolled as it lands. Replies with its `id` |
| `toyMove` | `gameId`, `id`, `on`, `x`, `z` | Moves a toy to another card or seat |
| `toyUpdate` | `gameId`, `id`, optional `value`, `text` | A counter's number or label, a note's text. A die only changes by rolling |
| `toyRemove` | `gameId`, `id` | Takes a toy off the table |
| `diceRoll` | `gameId`, `id` | Rolls a die (a coin is a die with 2 sides), replies with `value` |

A deck picks an uploaded picture with the line `TOKEN: [CUSTOM:id] Name`: the engine stamps the set code `CUSTOM` and
the id as the image number on the token, like any other token printing, and every client loads the picture from
`GET /token-art/{id}` (an HTTP route beside `/img`, cached for a year since ids never repeat, served with
`X-Content-Type-Options: nosniff`, 404 for an unknown or deleted id).

### More commands

These follow the same pattern. Their payloads are the records in `Dto.java`, and `WebSession.java` holds the dispatch.

| Area | Commands |
|---|---|
| Accounts | `resetPassword` (name, recovery code, new password), `changePassword`, `newRecoveryCode`, `signOut`, `signOutElsewhere` (ends every other sign-in of the name). `connect`, `register` (by a signed-in guest, for their own name) and `changePassword` take `stay: true` and answer with a `signInToken`; `connect` takes it in place of the password and answers with the next one. `accountData` answers with all that is kept under the name, `accountDelete` (`password`) deletes it with the account; refused at a table |
| Settings | `setSettings` (the skip and stop settings, sent again after a reconnect), `accountSettingsPut` (`changes` to a registered player's page settings, in the parts `ui`, `engine`, `touch` and `mouse`; the reply to `connect` has them all as `accountSettings`) |
| Lobby | `chatFindByRoom`, `chatLeave`, `roomUsers`, `serverMessages`, `finishedMatches`, `swapSeats`, `watchTable`, `gameWatchStart`, `gameWatchStop` |
| Decks | `deckLegality` (every deck type), `deckBracket` (the Commander bracket of a list), `deckExport`, `deckGenerate`, `deckSave` and `deckSubmit` (sideboarding), `cardSearch`, `cardSets`, `cardPrints`, `tokenPrints`, `cardSuggest` (a replacement for a card XMage lacks, needs `OPENAI_API_KEY`) |
| Computers | `botDeck` (a precon or random deck at a bracket, to look at before the game), `presets`, `presetPut`, `presetDelete` (saved lobby setups of a registered name) |
| Replays | `replayInit`, `replayStart`, `replayNext`, `replayPrevious`, `replaySkip`, `replayStop` |
| Games | `myDeck` (`gameId`: the deck this player plays the game with, `main` and `sideboard` as cards sorted by name) |
| Saved boards | `boardSnapshots`, `boardRestore`, see [Recovering a broken game](Guide-Recovering-a-Game) |
| Test mode | `cheat` runs the cheats in `config/init.txt`; the engine ignores it unless the server runs in test mode |

## Bots

An outside computer player, a program in any language, is a WebSocket client like the
browser. It signs in with `connect` and a `botKey` from the server's `BOT_KEYS`, and the engine sees it as a person. The
lobby offers it as a computer choice while one is signed in and free. When a person picks it, the gateway sends it
`botInvite` and the bot joins the table; it sends `botReady` when it is free again. One connection plays one game, so a
program that wants several seats signs in several times (nine at most under one name). A table takes three bots at
most, and starts when all of them sit; if one does not come within ten seconds, the table is removed and its owner gets
`botMissing`. Bots that play count toward `MAX_AI_PLAYERS`.

To look ahead without cheating, a bot asks the gateway for a search tree over copies of the current game: `simOpen`
(while it has a question to answer) gives a `treeId`, `simExpand` plays moves on the copies and replies with what it
found plus `wallMs` and `nodeMs`, and `simClose` drops the tree. Hidden cards in the copies are shuffled, so the bot
never sees a hand or the order of a library. `Mage.Server.WebGateway/tools/bot-invite.mjs` and `bot-sim.mjs` check
both halves against a server with `BOT_KEYS` set.

## Table toys

Dice, counters and notes on the 3D table (`TableToys` in the gateway). They are not part of the game: the engine never
sees them, so nothing here depends on the Java engine and a Rust engine can serve the same messages.

- A `Toy` is `id`, `kind`, `on`, `x`, `z`, `sides`, `value`, `text`, `owner` (the name of the player who added it) and `rolls` (how often a die was rolled, so a client can show a roll that came up with the same number).
  `on` is a card id, and the toy sits on that card and moves with it, or a player id, and the toy sits in that
  player's seat at `x`, `z` in the seat's own frame (x to the owner's right, z towards the owner). Every viewer sits at
  the bottom of their own table, so a position in table coordinates would differ between viewers.
- Every player and spectator of the game receives `toys`. Only a session that joined the game as a player may change
  them. A spectator's command gets an error.
- The gateway rolls dice with `SecureRandom`, and posts each roll in the game chat ("rolled a d20: 14", "flipped a
  coin: heads"), so the log and the Swing client see it too.
- Limits: 60 toys per game, notes up to 200 characters, counter labels up to 24, counter values from -999 to 999, dice
  with 2, 4, 6, 8, 10, 12 or 20 sides.
- Toys live in memory per game id. They are gone after a server restart, they are dropped when nobody is in the game
  any more, and the next game of a match (a new game id) starts with none.

`tools/table-toys.mjs` checks all of this against a running gateway with two players and a spectator.

## Reconnecting

When a socket closes, the gateway disconnects the session with the reason *lost connection*.
The engine keeps the player's seat. Logging in again with the same name puts the player back into
their game: the server sends `START_GAME`, `GAME_INIT` and the question that was pending.
The web client does this on its own, retrying with a growing delay.

## Smoke test

```bash
node Mage.Server.WebGateway/tools/smoke.mjs ws://localhost:8080/ws
```

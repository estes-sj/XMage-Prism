/**
 * What's Changed, shown at the top of the lobby. Newest day first, days in EST, no limit. Keep it up to date with every
 * change a player can notice, each marked as a bug fix or a new feature (an improvement counts as a feature).
 */
export type ChangeKind = 'fix' | 'feature'

export interface Change {
  kind: ChangeKind
  text: string
}

export interface ChangeDay {
  day: string // YYYY-MM-DD
  items: Change[]
}

const fix = (text: string): Change => ({ kind: 'fix', text })
const feature = (text: string): Change => ({ kind: 'feature', text })

export const CHANGES: ChangeDay[] = [
  {
    day: '2026-11-26',
    items: [
      fix('A card Scryfall has no picture for is no longer asked for again from your browser, it shows its text face straight away'),
      fix('With five or more cards in hand, the sort and filter tools made every card smaller. They now stand in a column beside the cards, so the hand is as big as before'),
      fix('Screen readers now read the number of printings on a card\'s printings badge in the deck editor'),
      fix('Asking to replay a game that has no replay now says so, instead of doing nothing'),
      fix('Card hints like "Must attack" showed a code in front (ICON_REQUIREMust attack). They now start with a mark: ❗ Must attack'),
      feature('Upload your own token art: open a token in the deck editor\'s Tokens panel and choose Upload your own art. Pick it like any printing, and every player in the game sees your tokens with it. Up to 20 pictures per player, big ones are shrunk first'),
      feature('Token art in the deck editor lists the token pictures you uploaded, with a Delete button for each'),
      feature('The gallery shows uploaded token art in the token picker and on the board of a real game'),
      feature('Randomize prints can be limited to some card types and the tokens, with Only lands for just the lands. The choice is remembered'),
      fix('Tokens in the deck editor show in the card viewer when you point at them, and Z enlarges them, also in the token art picker'),
      fix('A triggered ability with a long rule showed only part of its text when choosing which goes on the stack first. The text now shrinks to fit, and pointing at it shows all of it'),
    ],
  },
  {
    day: '2026-11-25',
    items: [
      feature('New setting: Show the dice and coins cards roll as table toys. A card that rolls a d20 or flips a coin also shows it as a die or coin for a few seconds, on the 3D table and the flat board. The engine still decides the result'),
      feature('Card pictures of a new deck load much faster the first time'),
      feature('The gallery shows importing a deck with cards XMage does not have yet, and the stand-ins the deck editor offers for them'),
      fix('Archidekt and Moxfield text exports import with every option: a set code with or without the collector number, 1x, foil, categories and tags. The printing is kept, a Commander category makes the commander, Sideboard goes to the sideboard and maybeboard cards are left out'),
      feature('The deck editor has a Tokens panel with the tokens your cards make. Pick the art for each one (or Choose random), and in games every player sees your tokens with that art. Randomize prints picks token art too'),
      feature('Drag single cards out of the deck editor\'s piles and leave them anywhere on the panel; Reset view puts every card back. Before, a drag moved all the piles together'),
      feature('Choose random in the print picker picks one of the printings it shows, after the sort, search and filters'),
      feature('The print picker sorts printings by newest, oldest or set name, finds a set by name, and shows how many printings are left after the filters'),
      feature('Randomize prints opens a dialog first: English only (on at first), no promos, digital or joke sets, and any sets you leave out. The print picker uses the same filters, and they are remembered'),
      feature('In the deck editor the card under the pointer opens its pile like the hand does: it shows whole and the cards below move down instead of being covered'),
      feature('Drag the deck editor\'s piles around like the 3D table; Reset view puts them back'),
      feature('The gallery\'s deck editor shot shows a deck after Randomize prints, with a pile opened under the pointer'),
      feature('Cards with more than one printing show a "N prints" badge in the deck editor, in the search results and in the deck. Click it to see every printing, newest set first, and add one or switch the copies in the deck to it'),
      feature('Randomize prints in the deck editor gives every copy of each card a printing picked at random, so 13 Forest can become a mix of arts. Save to keep it'),
      fix('The printings chosen in the deck editor are used in games: Use this deck used to send only the card names, so every card came back in its default printing'),
      fix('A pasted list where some lines name a printing, like 4 [M10:146] Lightning Bolt, no longer drops the lines that do not, like 13 Forest'),
      feature('The gallery has a game with different printings of Forest, Mountain, Lightning Bolt and Llanowar Elves on the battlefield and in the hand'),
    ],
  },
  {
    day: '2026-11-24',
    items: [
      feature('A big hand spreads around the card under the pointer so it shows whole. A bar above the hand sorts it (as drawn, mana value, type, name), greys out what a filter leaves out (playable now, card type, a search) and has Show all, a window with the whole hand at a readable size'),
      fix('Generic mana above 20, like {70} after choosing X = 70, shows as a mana symbol instead of a broken picture'),
      feature('Choosing X with no limit says 0 or more instead of a number up to 2147483647, and offers 1, 2, 3, 5, 10 and Your mana, your untapped lands plus your mana pool'),
      fix('The count and the Resolve and All buttons on the stack are readable: they had dark text on a dark background'),
      fix('Tokens now get the green mark for abilities an effect gave them too, like flying on a Human token'),
      feature('The gallery has the lobby and the deck editor of this client, and three more shots of the original: declaring attackers, the end of a game with the mulligan question, and ordering triggered abilities'),
      feature('On a wide screen the lobby puts Your deck beside New game instead of under it, and the tables, chat and players get the rest of the width'),
      feature('The card viewer marks abilities an effect gave a permanent (lifelink, say) with a green bar, and shows printed abilities it lost struck through in red'),
      feature('Holding Z to enlarge a card shows its text beside the picture: rules, power and toughness, counters and who controls it'),
      feature('The stack has Resolve and All buttons once it holds two or more items. Resolve passes priority until that many items have left the stack and still stops for any choice they ask for; the other players get priority as usual'),
      feature('Cards XMage does not have yet get a See suggestions in deck editor button. The editor shows each one as Scryfall knows it, with up to three cards XMage has that do the same job, ready to swap in'),
      feature('A misspelt card name in a decklist is offered under its right name in the deck editor'),
      feature('Creating or joining a table asks Play with this deck? first. It shows the deck, its commander and whether it fits the table, and another saved or sample deck can be picked there. Tick Don’t ask again to skip it'),
    ],
  },
  {
    day: '2026-11-23',
    items: [
      feature('The gallery has three more shots of this client on the 3D table: a main phase, declaring blockers and the winning attack'),
      feature('Mana that can only pay for some things, like the mana from Crucible of the Spirit Dragon, has a dashed frame in your mana pool, and a line under the pool says what it can pay for'),
      feature('The result window at the end of a game has a Look at the table button. The table stays as it ended, and the bar at the bottom brings the result back or returns to the lobby'),
      feature('Splitting mana among colours (Crucible of the Spirit Dragon and others) shows each colour as its mana symbol instead of a line like "R - from 0 to 4 - default 0"'),
    ],
  },
  {
    day: '2026-11-22',
    items: [
      feature('Card and engine updates from upstream XMage: 2 new cards, 5 changes [click here](https://jaydi85.github.io/xmage-web-news/news.html) ([github](https://github.com/magefree/mage/commits/master/))'),
      fix('A Room card cast as one of its doors enters with that door unlocked, with its name and its "when you unlock" ability. Before, against the computer it entered with no door unlocked'),
      fix('The Log tab shows what happens in the game (casts, draws, turns). Before, those lines went to the Chat tab and the Log stayed empty'),
      feature('Graveyard, exile and other card windows open again where you last dragged them, and an open window keeps its place while its cards change'),
      feature('The game can be played with the keyboard: Tab reaches the cards you can play and the player you can pick, Enter or Space uses them, and the one with the focus has a bright frame'),
      fix('Enter and Space on a button or card you reached with Tab now use it. Before, they always passed priority instead'),
      fix('The deck editor fits a phone screen: the cards and the deck sit one under the other instead of running off the side'),
      fix('Deck lists from Archidekt and Moxfield import: "4x Name", foil marks, [Category] tags and set codes in lower case are read'),
      fix('A name that differs from a registered name only in capital letters can no longer be registered or used as a guest, so nobody can pose as a registered player'),
      fix('The saved boards of a game are listed only to the players of that game'),
      fix('A bad request to the server gets a plain answer. Before, some answers showed Java class names, and every refused request wrote a long error into the server log'),
      fix('The picture proxy only fetches from Scryfall on its normal port'),
      fix('The server has 4 GB of memory for games instead of 2 GB, and starts again by itself if it runs out, so many games at once cannot leave it half broken'),
    ],
  },
  {
    day: '2026-11-21',
    items: [
      fix('A modal double-faced card played as its back face, like a Pathway or Shatterskull, the Hammer Pass, shows the picture of that face. Before, it showed the front'),
      feature('Dice on the 3D table look real: a d6 with pips, a numbered d20 and a gold coin. Clicking one tosses it, and it tumbles, bounces and lands on the rolled number for everyone at the table'),
      fix('A Room card held up with the zoom key is centred on the screen. Before, its bottom was cut off on short screens'),
      fix('Convoke, delve and improvise can be used: a Special button appears while you pay, as in the original client. Before, the only way to pay was with lands and mana'),
      fix('Hold priority in the Game menu stays on until you switch it off. Before, it held priority for one spell only while the menu still showed it ticked'),
      fix('A game that ends in a draw says A draw. Before, the end window said You lost'),
      fix('A board that gets hundreds of tokens at once no longer stops the page with an error'),
      fix('A graveyard window you pick cards from stays on top of the exile windows that open meanwhile, so delve can pick card after card'),
      fix('Games with Skyclave Apparition, Severance Priest, The Dominion Bracelet, Shaun, Father of Synths, Adagia, The Eleventh Hour or a villainous choice card can be replayed. Before, saving them failed'),
      feature('Card and engine updates from upstream XMage: 3 new cards, 11 changes [click here](https://jaydi85.github.io/xmage-web-news/news.html) ([github](https://github.com/magefree/mage/commits/master/))'),
      feature('The gallery shows this client in real games with 2, 3, 4 and 6 players, in 2D and 3D, beside the original client’s screenshots'),
      fix('A choice such as which alternative cost to pay shows its question in the prompt bar. Before, the bar showed GAME_CHOOSE_CHOICE'),
    ],
  },
  {
    day: '2026-11-20',
    items: [
      fix('A game with Conspiracy, or another card that keeps a small rule in the card, can be replayed from the finished matches list. Before, saving it failed'),
      fix('The lobby no longer offers Computer (monte carlo), which this server does not have. Choosing it failed with a message about a refused deck'),
      fix('Games that people leave by closing the tab no longer hold up new games for minutes. The server runs up to 40 games at once instead of 10'),
      fix('A game in which a dungeon was entered can be replayed from the finished matches list. Before, saving it failed and it had no replay'),
      fix('The deck editor’s legality list for all deck types appears in about a fifth of a second. Before, it took about four seconds'),
      fix('A game against computers now ends when the last person in it has lost or left. Before, the computers kept playing a multiplayer game among themselves, and enough of those games ran the server out of memory'),
      feature('Five wrong passwords for a registered name lock out more guesses for 15 minutes, so a password cannot be tried again and again'),
      fix('Partner commanders pass the deck check. Before, the deck editor refused every pair of partners as an invalid pair'),
      feature('The top bar of a game shows Day or Night once a card has made it either'),
      fix('Card hints no longer start with a code like ICON_BAD, they show a mark instead (for example ✖ You are the monarch)'),
      feature('Registering a name now gives you a recovery code. If you forget your password, “Forgot password?” on the sign-in screen sets a new one with that code. A new Account button in the lobby changes your password or makes a new code. Registering is still optional'),
      feature('On the 3D table, hold the middle mouse button and drag to orbit around the table. The camera stays where you leave it; H goes back to your seat'),
      feature('What’s changed marks each change as New or Fixed'),
      feature('Feedback from the lobby now reaches the developers on Discord. It asks for a name or email (both optional) and takes up to three pictures; big ones are shrunk before sending'),
      feature('On the 3D table, the Opponent button (F) now looks at each opponent from behind their own seat, the way they see their side, with their labels the right way up'),
      feature('A camera button at the top right of a game saves a picture of the screen, the 3D table included'),
      fix('Loading a saved board into a game that already has cards on the battlefield no longer stops part way. Before, only some players got their board back'),
      feature('When a saved board has loaded, the load dialog closes and a green notice at the bottom says so. A load that fails shows a red notice that stays until you click it'),
      fix('Summoning sick creatures wear the hourglass on the 3D table too'),
      fix('The message after a server restart, which says how to carry on from a saved board, now stays until you click it'),
      feature('The 3D table seats up to four players at a long table, two to a side: with four, the next player sits beside you and the other two across'),
    ],
  },
  {
    day: '2026-11-19',
    items: [
      feature('A new 3D table view: press 3D at the top of a game, or pick it in Settings, Display. Seats go around the table in turn order with you at the bottom. The flat board stays the default'),
      feature('Table toys on the 3D table: a d6, a d20, a coin, counters and notes that everyone in the game sees. Rolls go in the chat, and toys show in the player panels of the flat board too'),
      feature('The 3D table is not offered on a phone. In a browser without 3D, or one that draws without the graphics card, the 3D button is greyed out with the reason, and a table that draws too slowly offers the flat board'),
      feature('On the 3D table you can drag your own permanents anywhere on your side. Only you see it, it lasts for the game, and Reset layout puts them back'),
      feature('The 3D table has a camera: drag to pan and scroll to zoom, buttons and keys for your seat (H), from above (V), your battlefield (B) and the next opponent (F), and free orbit around the table (O)'),
      feature('On the 3D table your hand stands at your seat as well as in the bar below. Point at a playable card to lift it, and click it or drag it onto the table from either place to play it'),
      feature('On the 3D table attackers step out towards the middle, blockers step forward, and arrows arc over the table from attackers, blockers and spells on the stack to what they aim at'),
      feature('On the 3D table you click cards, a player\'s life plate and the graveyard and exile piles the same way as on the flat board, and the card under the pointer shows in the inspector'),
      fix('After a server restart in the middle of a game, the page goes back to the lobby and says the game is gone and how to carry on from a saved board, instead of waiting forever'),
      fix('In a game of three or more players, losing now tells you so, and you can keep watching the others or go back to the lobby'),
      fix('On a phone the top bar of the game no longer pushes the Game menu and buttons off the screen'),
      fix('A dialog takes the keyboard when it opens, so Tab and Enter work in it right away, and the keyboard goes back where it was when it closes'),
      fix('Cards you have already picked in a "choose up to N" prompt now show as picked (blue), and clicking one again takes it back'),
      fix('A library search lights up only the cards you may take, such as basic lands, not the whole library'),
      fix('A prompt that asks for a card in a graveyard or in exile opens that zone by itself and its counter glows red, and cards in an opponent\'s graveyard can be picked from there too'),
      fix('Card and stack text shows dashes and bullets (— and •) instead of codes like &mdash; and &bull;'),
      fix('An error message at the bottom of the screen now goes away by itself after a few seconds, so it no longer covers the buttons of a dialog'),
      fix('Replays of finished games now play the whole game from the start, not only the last moment, and a game with nothing to replay says so instead of doing nothing'),
      fix('The deck editor no longer mixes up two printings of the same card: minus, plus and move change only the printing you clicked'),
      fix('Staying on a game with three or more players after you concede no longer overloads the page while the computers play fast'),
      feature('Save up to 10 decks. The lobby lists them with Use, Edit and Delete. A registered name keeps them on the server, so they follow you to any browser; other names keep them in this browser'),
      feature('Saved decks keep the printing you picked for each card, and renaming a saved deck in the editor asks whether to rename it or save a copy'),
      feature('A loaded board now also brings back face-down cards (morph, disguise, manifest, cloak), copies like Clone and token copies, emblems, the monarch, the initiative, day or night, speed, the city\'s blessing, and counters on exiled cards, and Rollback can go back to the loaded board'),
      fix('Emblems now show in the command zone'),
      feature('Load a saved board shows a warning that lists what does not come back, and the docs list everything that is and is not saved'),
      feature('Saved boards are now encrypted on the server'),
      feature('Any player can ask to load a saved board, and it loads only once every player agrees'),
      feature('A loaded board now also brings back the turn number, who controls each permanent, transformed cards, and Auras and Equipment on what they were attached to'),
      feature('A line at the top of the lobby says the IP whitelist is enabled'),
      feature('The server saves every game\'s board each turn. After a restart, start a new game with the same players and decks and use Game, Load a saved board to carry on. Each saved turn says whose turn it was'),
      fix('A pasted 100-card list with its commander inside it now counts as a valid commander deck when joining or creating a table, same as in the deck check'),
      feature('The prompt box glows gold on your turn, and a new Auto-pass their turn checkbox passes priority for you on an opponent\'s turn (it stops for blockers and spells to respond to)'),
      fix('Joining a table with a deck its rules refuse now says why, and the Add AI menu is no longer cut off'),
      feature('A gallery of the original client, linked from the top of the lobby, opened in the same window'),
    ],
  },
  {
    day: '2026-11-18',
    items: [
      feature('Card and engine updates from upstream XMage: 70 new cards, 193 changes [click here](https://jaydi85.github.io/xmage-web-news/news.html) ([github](https://github.com/magefree/mage/commits/master/))'),
      feature('What’s changed list at the top of the lobby, closed until opened'),
      feature('Deck check reads Deck, Sideboard and Commander lines, and says when a card is a token or too new for this version'),
      feature('A 100-card list with its commander inside it is split into deck and commander on import'),
      fix('Lobby dialogs open centred on the screen'),
      fix('Lobby boxes no longer scroll the page when they reach their end'),
      fix('Turning off "Play against the computer" opens the table for other people, with the seats the game needs'),
      feature('Hold Z on a Room to see it turned upright'),
      fix('Face-down cards show the Magic card back and their power and toughness'),
      feature('A token that copies a card shows that card\'s art (Settings can turn this off)'),
      fix('Piles and revealed cards (Curator of Destinies) now open before you are asked to choose'),
      fix('Undo restores the right state'),
      feature('Replay of finished games'),
    ],
  },
  {
    day: '2026-11-17',
    items: [
      feature('Deck editor: card search, piles, stats, import and export, random deck generator, legality and saved decks'),
      feature('Summoning-sick hourglass, prompt colour by step, and Undo'),
      feature('Looked-at and revealed cards open in windows'),
      feature('Original step pictures on the phase rail'),
      feature('Arena backgrounds and avatars from the original client'),
    ],
  },
  {
    day: '2026-11-16',
    items: [
      feature('Choose a stack of identical triggers N at a time or all at once'),
      feature('Zone views are movable windows; raised cards stay under the zoom and dialogs'),
      feature('Links to the documentation from the login page and the game'),
    ],
  },
  {
    day: '2026-11-15',
    items: [feature('Offline demo is playable with a small local engine, with a guide'), feature('Documentation site served with the stack')],
  },
  {
    day: '2026-11-14',
    items: [fix('Card pictures come through the server with a cache, so a crowded board no longer falls back to text')],
  },
  {
    day: '2026-11-13',
    items: [feature('Game screen rebuilt after the original: inspector, zoom, zone viewers, trackers, skip bar, stops, trigger ordering and arrows')],
  },
]

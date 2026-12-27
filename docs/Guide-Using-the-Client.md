---
title: "Using the game screen"
nav_order: 4
---

# Using the game screen

To try it without a server, open a demo from the sign-in page: a captured game that you can play, with a small stand-in for the
rules. See [the offline demo](Guide-Offline-Demo) for a walkthrough and what it does and does not simulate.

The screen follows the original client: your battlefield at the bottom, your opponent's at the top, each next to a panel
with their life and zones, the hand along the bottom, and the card, stack and log on the right.

## Card pictures

Pictures are fetched through the server and cached, see [running with Docker](Guide-Running-with-Docker#card-images). While a
picture is on its way, or when none exists, the card is drawn as text with its mana cost, type and rules.

## Tips while a game loads

A game that starts shows a tip that fits your device and whether you have an account. It stays for five seconds, also when
the table is ready sooner; press **Go to the table** to go on at once. *Settings → Comfort → Tips while a game loads* turns
the tips off.

## Reading cards

| Do | Result |
|---|---|
| Point at any card | It appears large in the **inspector** at the top right, with its text, counters, attachments and commander tax |
| Hold **Z** | The card under the pointer fills the middle of the screen, like picking it up off a table. Move to another card to swap it |
| Point at a stack item | The inspector shows the card the ability comes from, like the original |
| Look at a creature's details | Its power and toughness say where they come from: the printed value struck through, then one row per card that changes it, such as *+1/+0 from Hraesvelgr of the First Brood* |

The inspector keeps the last card, so you can move away and still read it.

## The table

- Identical lands and tokens **stack** (five at most) with a count badge. The newest card of a pile is on top.
- Cards **shrink on their own** until everything fits without scrolling, and grow back when there is room. Below a minimum size
  the battlefield scrolls. *Settings → Board → Battlefield card size* sets the largest size.
- Lands and other permanents **share rows** with the creatures when the window is wide, which fits larger cards. Turn it off in
  *Settings → Board* for the original client's rows.
- In the Arena, Focus and Compact layouts, drag the line between the opponents' side and yours to give one more room: its
  cards grow and the other side's shrink. Double-click it to share the room by itself again. This browser remembers it.
- *Settings → Board → Board layout* arranges the opponents' boards. In **Focus**, the board of the opponent whose turn it
  is, or whom you attack, comes to the front.
- Auras and equipment sit behind the permanent they are attached to.
- Tapped cards are turned, attackers carry a sword and a red outline, blockers a shield and a blue one.
- Seats get height in proportion to what is on them, so a crowded board is not squeezed into half the screen.
- Click a playable card in your hand, or drag it onto your battlefield, to play it.
- *Settings → Hand view* sets how the hand shows: whole cards smaller (the default), whole cards larger, a peek from the
  bottom edge, or a peek that rises when you point at it.

Cards that you can act on glow green (cast, activate, attack, block), cards you can target glow red, and sources you can pay with glow
amber. In a pile, the cards you can use are raised above the rest.

## Graphics and rooms

*Settings → Basics → Graphics* has two choices. **Regular** runs on any computer. **High detail** needs a good graphics card and
adds the rooms, richer spells and commander entrances. The first-time setup tests your computer and recommends one.

- With High detail a game is played in one of eighteen **rooms**, on the flat board and on the 3D table. Whoever makes the table
  picks it from the pictures in the game's settings, or leaves it at **Random**.
- Everyone in a game sees the same room. To change it, pick another one in *Settings → Look → Behind the table*: the other
  players are asked, and the room changes for everyone once they all agree. Against the computer it changes at once.
- **A flat background** instead of a room is for you alone: the others stay in the room.
- Each room has its own songs and sounds. *Settings → Sound & motion* turns them down or off.

## Play again

When a game ends, **Play again** starts the next one with the same settings, and **Rematch** asks the other player. Open the line
under the result to change your deck, the room or the other settings first. The same window has a box for feedback.

## The 3D table

Press **3D** at the top of a game, or pick *Settings → Board → Table (3D)*, to see the game as a table instead of the flat
board. Press **2D** to go back. The choice is remembered in this browser. On a phone screen, in a browser without WebGL 2, or when the
browser draws without the graphics card, the 3D button is grayed out and says why.

- Seats go around the table in turn order, with you at the bottom and the next player to your left. Up to four
  players sit at a long table, two to a side: with four, the next player sits beside you and the other two across.
- Click cards, a player's life plate, and the graveyard and exile piles the same way as on the flat board. The prompts,
  the panels on the left, the inspector and every key work the same.
- A game opens at your seat and glides up to the view from above once the opening hands are kept.
- The damage on its way to a player shows beside their portrait. Drag an attacker onto an opponent to attack them.
- *Settings → Board → Battlefield card size* sets the size of the cards here too.
- Your hand stands at your seat, and with Regular graphics also in the bar below. Click a playable card, or drag it onto the table from
  either place, to play it.
- Drag your own permanents to arrange them. Only you see it, it lasts for this game, and **Reset layout** puts them back.
  Sharing the arrangement with opponents may come later.
- **Camera:** drag to pan, scroll to zoom. **H** your seat, **V** from above, **B** your battlefield, **F** the next
  opponent, **O** free orbit (drag to turn around the table, right drag to pan), middle drag to turn the camera anywhere.
  The same are buttons at the top right, beside one that lets the light of the room color the cards. **Follow the active player** (on by default) leans the camera toward the seat
  being attacked or whose turn it is, until you move it.
- **Board** opens a list of every permanent by player, for the keyboard and screen readers, with what you can do with each.
- **Toys** (top left, players only): a d6, a d20, a coin, a counter and a note, seen by everyone in the game, spectators
  included. Click a die to roll it (the roll goes in the chat), click a counter for +1 and right click for −1, click a
  note to edit it, shift-click any toy to remove it, and drag a toy onto a card or another seat. Toys are not part of
  the game, the engine's counters stay the real ones. They reset with each game and after a server restart. In the
  flat board they show in the player panels and work the same.
- **Card dice and coins:** a card that rolls a die or flips a coin is rolled by the engine, and the result is in the log.
  Turn on **Show the dice and coins cards roll as table toys** in Settings to also see each result as a toy for a few
  seconds: a real die or coin on the 3D table, large at the top of the flat board. The toy only shows the engine's
  result, nobody can roll it again.
- If the table draws too slowly, it offers to switch to the flat board.

## Screenshots

The camera button at the top right of a game, next to the keyboard help, saves a picture of the screen as a PNG named
after the turn and the time (`xmage-turn-7-2026-11-20-1530.png`). It includes open dialogs and the 3D table.

## Player panels

Each panel shows life, the match clock, hand, library, graveyard, exile and command zone counts, the player's counters (poison,
energy, experience, rad, tickets and others), the mana pool, monarch and initiative. Beyond the original it also shows:

- **Untapped lands and the mana they can make**, read from their abilities. It is a guide: it counts a source once per color it
  offers and knows nothing about costs.
- **Commander damage** taken from each commander, in red close to 21.
- The commander and its **tax** in the command zone.
- The **match clock** warns you when it runs low: amber under a minute, red and ticking under ten seconds.

Click the graveyard, exile or command count to open a viewer with the cards large enough to read. The mana pool buttons pay with
that color while a payment is pending.

## Prompts

- The bar above the hand says what the game wants, and uses the engine's own button labels (for example *Mulligan* and *Keep*).
  It is blue when the game waits for you and green when it waits for someone else.
- Choices, numbers, piles and lists of cards open as a window over the table, with the card that asks beside the answers. Drag it by
  its title, or press *Look at the table* to fold it to one line. The number on an answer is its key. On a phone it is a sheet over
  your hand: slide it down and up again by the line at its top.
- Yes or no, and an amount you share out, are asked in the bar itself. You share it out with − and + on the creatures and players.
- **Triggered abilities to order**: press them in the order they should happen, then *Put on the stack*. *One by one*, or more
  than one of the same kind, shows each ability with the card it comes from. Identical ones are grouped with a count, any of
  them is a valid choice. Each has an **Order** button (or right-click it) for the original's automatic ordering: always first or last, for this ability or for every
  ability with the same text, and reset.

## Skipping and stops

The skip buttons are the original's, with its keys. The phase column shows the current step; the dot under a step shows whether the
game stops there on your turn, and clicking toggles it (shift-click for opponents' turns). *Settings → Steps* has the whole table
and three presets. Settings are sent to the server and kept in your browser (and in your account), so they come back after a reconnect.

## Keyboard

| Keys | |
|---|---|
| Enter, Space | Done, or pass priority |
| Esc | Cancel, or close a window |
| U | Undo your last action |
| Z (hold) | Enlarge the hovered card |
| F4 or N | Skip to the next turn |
| F5 or E | Skip to the end step |
| F7 or M | Skip to the next main phase |
| F9 or T | Skip to your turn |
| F10 or S | Skip until the stack is resolved |
| F11 or P | Skip to the end step before your turn |
| F3 or X | Cancel skipping |
| W | Tap lands to pay the cost asked for |
| 1 to 9 | Pick which opponent Shift+G, Shift+K and C open |
| G, Shift+G | Your graveyard, the opponent's |
| K, Shift+K | Your exile, the opponent's |
| C | Your command zone |
| L | Switch between log and chat |
| ? | Show this list |

Browsers keep some F keys (F11 is fullscreen), so every F key also has a letter. Keys are ignored while typing in the chat.

To move a letter, open *Settings → Keyboard* or the list with **?**, press the letter and then the key you want. If another
letter sat there, the two swap. The numbers, the F keys and the 3D table's letters stay where they are.

## Like the original

- A creature with **summoning sickness** wears the original's hourglass.
- The prompt box is tinted by step, as in the original: **blue** in the main phases, **red** in combat, **green** in the other steps.
- **Undo** appears in the prompt box while the engine holds a state to go back to and the stack is empty (for example after
  tapping a land for mana). It sends the engine's own undo. The engine's code calls undo from the network thread a "critical
  bug", and in testing it did not always take the tap back, so treat it as best effort.
- Cards the engine shows you (a revealed hand, **Glasses of Urza**, a named exile zone) open in their own movable windows. Close
  one and it stays closed until its cards change. Graveyard, exile and command zone windows open from the counts on a player's panel.

## The lobby and the game menu

The bar at the top of the lobby has four pages:

- **Play:** the kind of game (Duel, Commander Duel, Free For All, Commander Free For All), the deck you play and the
  **Play** button. When the deck fails the game's rules, the reason shows beside Play with a fix, such as *Play a Duel
  instead*. A new player with no deck gets a shortcut to a Duel with a Mono red burn deck. **Edit** next to the game summary opens every option of the original's New table dialog, the
  computer opponents (see [Computer opponents](Guide-Computer-Opponents)) and presets. Below, **Join a table** lists the
  tables waiting for players. While your own table fills, it takes the place of the form, with a link to send and
  **Start** once every seat is taken.
- **Tables:** every table, as cards or a list, with the original's filters. A table you could join while no deck is
  loaded offers **Choose deck**. A running game that allows spectators can be watched with **Watch**.
- **Decks:** your saved decks and the samples, to play, edit or remove.
- **Replays:** finished matches of the last week (up to 100), kept over server restarts. In a replay on a computer, **Save
  clip** records the ten seconds around the place you are at as a video. The browser asks for this tab first.

Under the Play form are longer things to do:

- **The gauntlet:** five computers in a row, each stronger, with your life carried over.
- **Sealed:** open six packs, build forty cards and play three computers that did the same. *Prints* on a card, or the
  picture of a basic land, changes its art.
- **Booster draft:** eight seats and three packs of one set. Up to five people sit down, computers take the other seats.
  With two or more people each pick has a 75 second clock, then a card is taken for you. After the draft you build a
  deck and play three of the computers with the decks they drafted. A server restart ends a draft under way.
- **Puzzles:** a set board where you can win this turn. It is a real game on the real rules, against a computer that can only
  block.

The star button shows **What's new**, the gear opens **Settings**, and your avatar opens a menu with **Account** (registered
names), **Keyboard shortcuts**, **Send feedback**, **About XMage Prism** and **Sign out**. The chat shared by everyone
signed in and the list of players sit on the right.

Click another player's name in the chat or the player list, or the bubble on their portrait in a game, to:

- **Mute** them: their chat, whispers, reactions, pointing and game invites stay hidden in this browser until you unmute them.
  The names you muted are listed under the lobby chat, press one to unmute it. `\ignore name` and `\unignore name` in the
  chat do the same.
- **Report** them to the people who run the server. The server adds the latest chat lines between the two of you, so
  there is no need to copy them. On another XMage server you can only mute.

English swear words in the chat show as asterisks. **Settings, Comfort, Hide swear words in the chat** turns that off
for you. A report always holds the words as they were written.

In a game, the **Game** menu in the top bar holds the hold-priority toggle (it keeps priority until your next spell or
ability uses it), the mana options, resetting automatic answers, rollback, loading a saved board after a restart (see [Recovering a broken game](Guide-Recovering-a-Game)), asking to see a hand, viewing sideboards, **View my deck list** (the deck you play this game with, after sideboarding, sorted by name and never in library order), and conceding the game or the whole match. A rollback, a request to load a saved board or a request to see a hand opens a dialog on the other players' screens. A spectator can switch between the hands players shared.

## Settings

The gear in the lobby, or in a game, opens the settings. They are kept in your browser, and the skip settings are sent to
the server too. The first visit offers a short setup with the most used ones.

With a registered name they are also kept in your account, and every browser you sign in with uses them. Card sizes, the
board layout and the sound are kept apart for touch screens and for computers with a mouse; notifications are set in each
browser. The first sign-in moves this browser's settings into the account. If the account already has other ones, you are
asked once which to use. A change shows in another open browser after it signs in again or reloads.

| Section | What it holds |
|---|---|
| Game | Automatic mana payment, passing after a cast, trigger ordering, who may ask to see your hand, and when skipping stops |
| Steps | The step stops on your turn and on opponents' turns, with three presets |
| Board | Flat board or 3D table, the largest card size, the board layout, piles and shared rows, token art, dice toys, arrows, the last actions and player colors |
| Look | The theme, the room or flat background behind the table, your avatar, playmat and sleeves |
| Sound & motion | Animations and their speed, **Screen shake** (a board wipe, a big hit to you, a player knocked out), the sounds (Modern, made in the browser, or Classic, the original's recordings), their volume, and the your-move sound |
| Account | Your name, password and recovery code, and where your decks are kept |
| Keyboard | Every key, see below |

Your system's reduced motion setting turns the animations off too. They never hold up a question.

## Accounts and the recovery code

You do not need an account. Anyone can sign in with a name and play. To keep the name for yourself and your saved decks on the server, choose **Create an account** under the button on the sign-in screen and type a password. Next time, open **I have an account** and enter it. A server can ask for a Cloudflare check on the sign-in page before it lets a guest in or registers a name. A guest who is already in the lobby chooses **Create an account** in the avatar menu instead, and keeps the name and the decks of that browser.

Tick **Stay signed in on this device** and the page signs you in by itself for 30 days after your last visit. The browser keeps a random token, never your password, and the server keeps only a hash of it. Signing out ends it, and so does a new password. **Account ▸ Sign out everywhere else** ends it in every other browser, for a lost phone or a shared computer. While one tab is signed in, a second tab waits for you to press **Enter the lobby**, because a name has one seat: the game moves to the tab that signed in last.

The **Server** choice on the sign-in page can also sign you in on another XMage server through this one, when the server offers that. Games there follow that server's engine, without this server's fixes, and may have no computer opponents.

Registering shows a **recovery code**, once. It looks like `ABCD-EFGH-JKMN-PQRS-TUVW`. The server keeps only a salted hash of it, so nobody can read it back, and the page asks you to confirm that you saved it. If you forget your password, choose **Forgot password?** on the sign-in screen. Enter the name, the code and a new password. You are signed in and get a new code, because each code works once.

Registered players also have **Account** in the avatar menu and in Settings. It changes the password, or makes a new recovery code (a name registered before recovery codes existed needs this). Both ask for the current password, and both make the old code stop working. After five wrong passwords, or five wrong recovery codes, for a name, the server refuses that kind of guess for that name for 15 minutes, even when the next one is right. Playing without a registered name is not affected.

**Settings, Account** also has **Download my data**, a file with all the server keeps under your name, and **Delete my account**. Deleting asks for the password, works at once and cannot be undone. Leave your table first. Anyone can take the name afterwards. The **Terms** and the **Privacy** page are linked on the sign-in screen and in About.

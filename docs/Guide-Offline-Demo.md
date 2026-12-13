---
title: "The offline demo"
nav_order: 9
---

# The offline demo

The demo is a game you can play in the browser with **no server**. It starts from a game captured from the real server and answers your
clicks with a small local stand-in. Use it to look at and try the game screen: layout, zoom, dialogs, arrows, keys and settings.
Do not use it to judge how the real rules engine behaves, it is not one.

Refreshing the page, or the **Restart** button in the top bar, starts over from the captured beginning. Nothing is saved.

## Opening it

- From the sign-in page, under *No server? Play a captured game offline*: *A normal board*, *Zombie swarm*, *An attack*, *An attack, blocked*, *A spell on the stack*.
- Or by address: `/#/demo/board`, `/#/demo/swarm`, `/#/demo/attack`, `/#/demo/block`, `/#/demo/target`.
- `?noprompt` hides the pending trigger prompt of the swarm (its 80 abilities are then already on the stack).

## What each demo is for

| Demo | Start | Try |
|---|---|---|
| `board` | A mid-game board: stacked lands, creatures, a hand with Lightning Bolt | Play a land, bolt the opponent or one of their creatures, skip to your next turn, attack |
| `swarm` | 64 permanents and 80 triggered abilities waiting to be ordered | Order the triggers (right-click for the automatic ordering menu), then resolve the stack: forty drains win the game |
| `attack` | One creature attacking | See the attack arrow; pass priority to deal damage |
| `block` | An attack that has been blocked | See the attack and block arrows; pass priority for combat damage |
| `target` | A spell on the stack aimed at the opponent | See the target arrow; pass priority to resolve it |

## A first game, step by step

1. Open `board`. Your hand is along the bottom, and what you can play glows green.
2. Click a land in your hand. It goes to the battlefield. A second land is refused until your next turn.
3. Click **Lightning Bolt**. The opponent's panel and their creatures glow red. Click the opponent. The bolt is on the stack, with an arrow
   to its target and the mana already paid.
4. Press **Done** (or Enter). The stack resolves: the opponent is at 17 life. The log on the right says what happened.
5. Press **To your turn** (F9 or T). The opponent takes an empty turn and you draw.
6. Press **Done** until the bar says *Select attackers*. Click a creature, or **All attack**. Click it again to take it back.
7. Press **Done**: the opponent blocks, and you see the arrow. **Done** again for combat damage. A creature that takes lethal damage dies.
8. Concede from the skip bar for the game-over dialog. **Play the demo again** restarts.

Hold **Z** over any card to enlarge it, and hover to read it in the inspector. [Using the game screen](Guide-Using-the-Client) lists
everything the screen does.

## What the stand-in simulates

- One land drop a turn; casting with automatic payment.
- Spells that target, read from their text: *any target*, *target creature* (and creature or planeswalker, nonartifact creature), *target player or opponent*.
- Four effects: damage, destroy, a +1/+1 counter on the ability's source, and "each opponent loses N life and you gain N life".
- The stack and passing priority to resolve the top item.
- Declaring attackers, the opponent blocking with its strongest untapped creatures, combat damage, creatures dying, commander damage.
- Turns: the opponent takes an empty turn, your permanents untap, summoning sickness ends, and you draw a copy of a card in your hand
  (there is no library behind the demo).
- The skip buttons and keys, trigger ordering with its automatic ordering, conceding, and winning by life.

## What it does not simulate

| Not simulated | What you will see |
|---|---|
| Mana colours | Any untapped land or mana source pays for any cost; a cost is paid in total mana value only |
| Activated abilities, including tapping for mana by hand | A log line saying they are not simulated |
| The opponent casting spells or attacking | It only takes empty turns, so you cannot test blocking yourself |
| Choices, modes, X, piles, scry and the like | These prompts never appear |
| Any spell effect beyond the four above | The spell resolves and the log says it has no effect |
| Hidden information, mulligans, the library | There is no library and no opening hand choice |

The screen at the top of the demo says it is a stand-in, and the same limits are listed there on hover.

## How it works

`webclient/src/demo/engine.ts` is a class that takes a captured game and answers the same commands the real gateway does
(`playerUUID`, `playerBoolean`, `playerString`, `playerAction`), returning the same shapes: a game state and the next prompt. In demo mode the
store sends commands to it instead of the WebSocket, so nothing in the screen knows the difference. It never changes the captured game it was
given. It has unit tests (`engine.test.ts`) and the browser tests in `e2e/demo-play.spec.ts` play it through the real screen.

The captured games are real: they were recorded from a real server in its test mode, see [developing the client](Guide-Developing-the-Client).

## Adding something to the demo

- **A new starting point:** capture it (see developing the client), save it in `webclient/src/fixtures/`, and it appears in the list
  automatically. Add a friendly title in `webclient/src/screens/Login.tsx` if you want one.
- **A new spell effect:** add a case to `applyEffect` or `applyTrigger` in the engine, with a unit test.
- **A new kind of prompt:** the engine builds prompts in `update()`; the screen already renders every prompt the real server sends.

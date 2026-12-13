---
title: "The 3D table"
nav_order: 15
---

# The 3D table

The game screen can draw the game as a flat board (2D, the default) or as a 3D table. Players switch with the 3D or 2D
button in the top bar, or in Settings, Display. The choice is kept in the browser.

## What is shared with the 2D board

The 3D table replaces only the battlefields in the middle of the screen. Everything else is the same page:

- the store (`state/store.ts`) and the engine's prompts
- what a click means, from `cardInteraction`, `combatSets` and `playerIsTargetable` in `components/game/interaction.ts`
- the prompt bar, skip bar, dialogs, zone viewer, inspector, zoom, stack, log, phase rail, game menu and the hand bar
- the player panels, shown in a column to the left of the table

Switching views in the middle of a game costs nothing, because neither view keeps any game state of its own.

three.js, `@react-three/fiber` and `camera-controls` are loaded with `React.lazy` the first time the 3D table is shown, so players who keep
the 2D board never download them.

## Where things sit

`components/game/table3d/seats.ts` is pure and unit tested:

- Seats follow the engine's turn order. You sit at the bottom, and the next player in turn order sits to your left,
  so the seats go clockwise seen from above. A spectator sits in the first player's seat.
- Up to four players share a long table, two to a side facing each other. Two players sit face to face. With three,
  you sit alone at the bottom and the other two side by side across. With four, you sit at the bottom right, the next
  player beside you at the bottom left, and the other two across. More than four sit around a circle.
- Each seat's battlefield is laid out by the same `layoutBattlefield` as the 2D board, on a fixed area of 2200 by 720
  layout pixels, then scaled into the seat's frame.
- Between each battlefield and its owner's edge is a strip with the life plate, the hand and the command, library,
  graveyard and exile piles.
- The camera fits the box around every seat and refits when the window changes size.

## Camera

The camera uses `camera-controls` directly (the library that drei's `CameraControls` wraps), which is smaller than all of
drei. There are two modes:

- **Seated**, the default: always looking from behind your seat. Drag to pan, the wheel zooms towards the pointer.
- **Free orbit** (O, or the Orbit button): drag to turn around the table, right drag to pan. Leaving it goes back to
  your seat.

Presets ease the camera to a view, from the buttons at the top right of the table or by key: H your seat (the whole
table), V from above, B your battlefield, F the next opponent's battlefield, seen from behind their seat as
they see it (labels turn to match). Choosing the same preset again goes back to
it after panning. Reading a card still uses the inspector and the zoom key, not the camera.

A press that moves more than a few pixels pans the camera and does not count as a click on a card. The camera stays
still while a card is dragged from your hand.

The canvas only draws when something changes (`frameloop="demand"`), so an idle table uses no CPU.

## Pieces of the 2D board that do not work on a canvas

| 2D piece | Why it does not work on a canvas | On the 3D table |
|---|---|---|
| Hover, through `closest('[data-card-id]')` | A canvas has no card elements | Each card sets the hovered card itself. `useHoverTracking` skips the canvas |
| Arrows, through `querySelector` and `getBoundingClientRect` | Same | Arcs in the scene, between objects found by name (card id or player id). A stack item's arrow starts at the right edge of the table, the side the stack panel is on. The 2D overlay is not mounted |
| The text face when an image does not load | It is HTML | The same parts are drawn on a canvas texture |
| Layout size from `useElementSize` | No element to measure | A fixed area per seat |
| Player targets through `data-player-id` | Same | A clickable life plate at each seat. The panels on the left still work too |

## Your hand

Your hand is in two places, like Tabletop Simulator: standing at your seat, and in the hand bar below the table. A
playable card in the scene lifts when you point at it. Clicking a playable card plays it, and so does dragging it onto
the battlefield from either place. Both send the same answer as a click. A card the engine does not play goes back on
the next update, because every card's place comes from the store. Opponents' hands show as card backs at their seats.

## Arranging your own permanents

Drag any of your own permanents to another place on your battlefield. Only you see the arrangement: opponents, spectators
and the 2D board keep the automatic layout. It is kept in this browser (`table3d/arrange.ts`, one localStorage entry)
for the current game only, and a new game starts with the automatic layout again. Cards you never moved stay where the
layout puts them. **Reset layout** at the top of the table puts every moved card back.

Sharing the arrangement with opponents is a possible future step. It would need a message through the gateway, like
the table toys.

## Textures

`components/game/table3d/textures.ts` keeps one texture per picture, shared by every card that uses it. A texture starts as
the card drawn as text and becomes the picture when one of the addresses from `imageCandidates()` loads, trying them in
order like `CardImage` does. It is freed a few seconds after the last card using it leaves the table.

## Table toys

Dice, counters and notes, shared by everyone in the game through the gateway. See
[the wire protocol](Architecture-Wire-Protocol#table-toys) for the messages and the limits. On the table they float above the
cards (`table3d/Toys.tsx`). A toy dropped on a permanent sits on it and moves with it, anywhere else it belongs to the
nearest seat (`toSeatFrame` in `seats.ts`). Toys on a card sit along its top edge, so the middle of the card can still be clicked. When the card leaves
the battlefield, its toys go back to the player who put them there (`toysOf` in `lib/toys.ts`) and wait in a corner of
that player's battlefield, so a toy never becomes invisible while it still counts towards the limit. In the flat board, the same toys show as chips in the player panels
(`ToysUi.tsx`). The offline demo runs them locally with `lib/toys.ts`.

## When the table is not offered

`lib/webgl.ts` hides the 3D table on a phone width, without WebGL 2, or when the renderer is a software one (SwiftShader,
llvmpipe, Microsoft Basic Render): the 3D button is greyed out with the reason. If a player's computer is still too slow,
40 slow frames in a row during camera moves bring up an offer to switch to the flat board.

There are no lights, real shadows or effects: cards use unlit materials and a dark plane as a shadow, so there is no
quality setting to tune. Measured on the 85-permanent `swarm` fixture: no frames are drawn while nothing changes, and
the table holds about 120 textures (one per picture and per label).

## Tests

`window.__table3d.screenOf(name)` gives a card's position on screen, so an end-to-end test can click a card on the
canvas. Player life plates use the player id, toys `toy:` and their id. `window.__table3d.stats()` counts frames,
textures and geometries. Headless Chromium draws in software, so a test sets `localStorage['xmage.force3d'] = '1'` to
get the table anyway. `e2e/table3d.spec.ts` plays on the offline demo in 3D.

# High-detail effects (work in progress)

A proposal for an optional graphics setting. It is not part of any release, and nothing here is loaded by the web client.
One page compares today's effects with high-detail versions: 13 rebuilt in full (`scenes.js`), and 123 upgraded by one
shared light layer (`glow.js`) that reads whatever the effects canvas draws. `engine.js` is the WebGL 2 renderer.

## Rebuild the page

Run everything from this folder. Recordings and card pictures are not in the repository.

1. Start a server and `npx vite --port 18096 --strictPort` in `webclient`.
2. `node clips/cards.mjs`, then `node clips/clips.cjs` records each effect beside its light alone. `STILL=1` with the ids of the full effects photographs their boards.
3. `node prep.cjs 0/1` finds the brightest moments, `node prep.cjs 0/1 pack` packs the clips.
4. `node posters.cjs 0/1` and `node poster.cjs <effect> <second>` draw the covers.
5. `node build2.cjs` writes `high-detail.html`. `node page2test.cjs desk death,combat` tests it.

## Open before a release

- Smoothness is unmeasured on real graphics cards and phones.
- Cards that die or are hit turn too white: the layer needs the canvas's transparency to tell a card picture from light.
- It plays over recordings. The game needs its own layer, over the flat board and the 3D table.
- The setting, the fall back on slow devices, "reduce motion" and Calm are not built.
- Sounds are today's; the longer full effects may need longer ones.
- Missing: opening hand, mulligan, energy and poison counters, haste and double strike attacks, intro and ending.

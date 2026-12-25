# 3D table: proposals

A page with 26 proposals for the 3D table and a live sample duel in which most of them can be switched on and off. The
owner marks each one Keep, Change or Skip; only the kept ones are built, on this branch.

- `src/scene.js` the sample table (19 of the 26 proposals are live), `src/list.js` the proposals, `src/main.js` the page.
- `get.mjs` fetches the sample cards through a running gateway, `shot.cjs` takes pictures of today's 3D table.
- `rolldown src/main.js --file dist/main.js --format esm --minify`, then `build.py` puts everything into one file.

Card pictures, screenshots and the finished page stay out of the repository.

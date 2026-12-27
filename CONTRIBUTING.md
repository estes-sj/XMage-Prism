# Contributing

Issues and pull requests are welcome. For a bigger change, open an issue first so we can agree on the approach.

## Set up

```bash
git clone --recurse-submodules https://github.com/estes-sj/xmage-prism.git
cd xmage-prism
docker compose up --build          # the whole server on http://localhost:8080
cd webclient && npm install
GATEWAY=localhost:8080 npm run dev # the client with hot reload against that server
```

## Before you send a change

```bash
cd webclient
npm test        # unit tests
npm run lint
npx tsc --noEmit
BASE_URL=http://localhost:8080 npm run e2e   # browser tests against a running server
```

The gateway's unit tests run inside the image build (`docker compose build`). The docs pages
[Developing the client](https://estes-sj.github.io/XMage-Prism/Guide-Developing-the-Client) and
[Testing](https://estes-sj.github.io/XMage-Prism/Guide-Testing) cover the test-mode stack and the gateway tools.

## Upstream XMage

`mage/` is upstream XMage, unchanged in git. Engine changes go in `patches/` as one patch per file, with the reason in
[`patches/README.md`](patches/README.md). Keep each one small and give it a "drop this if upstream fixes it" note; a fix that upstream would take belongs upstream too.

## Style

- Match the surrounding code: its naming, comment density and idioms.
- A change players can notice gets a line in `webclient/src/changelog.ts`, as `fix()` or `feature()`. It goes into the top version
  while that version has no git tag; after a release, start a new version (patch for fixes only, minor for features)
  and set the same version in `webclient/package.json`. Each version also has three `highlights` with a picture
  (640×360, in `webclient/public/news`) and a short `summary` by subject; keep both in step.

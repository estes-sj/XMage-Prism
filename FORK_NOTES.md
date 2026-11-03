# Fork notes

This repository is a fork of [magefree/mage](https://github.com/magefree/mage) (remote `upstream`).
All new work lives in new top-level directories. This file lists every upstream file that was
touched, so that merging `upstream/master` stays predictable.

## New directories

| Directory | Purpose |
|---|---|
| `Mage.Server.WebGateway/` | In-JVM WebSocket gateway for the browser client |
| `docker/` | Dockerfile for the server image |
| `docs-site/` | Docusaurus documentation |

## New top-level files

`docker-compose.yml`, `.dockerignore`, `FORK_NOTES.md`

## Touched upstream files

| File | Change |
|---|---|
| `pom.xml` | Adds the `Mage.Server.WebGateway` module |
| `Mage.Server/src/main/java/mage/server/Main.java` | `MageServerImpl` is kept in a local variable, and an opt-in `startWebGateway` hook loads the gateway by name when `-Dxmage.web.enabled=true` |

## Server internals the gateway depends on

If a merge changes one of these, re-check the gateway:

- `mage.server.Session` (callback handler type, package-private `setHost`)
- `mage.server.SessionManagerImpl#createSession` / `disconnect`
- `mage.interfaces.MageServer` (the command API)
- `mage.interfaces.callback.ClientCallback` (zipped payloads, `decompressData`)

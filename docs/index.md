---
title: "XMage Prism"
nav_order: 1
---

# XMage Prism

This project builds a containerized server and a browser client on top of
[XMage](https://github.com/magefree/mage), reusing its rules engine and its card
implementations. The [Gallery](Gallery) shows it in motion.

[Play in your browser](https://xmageprism.com){: .btn .btn-primary .mr-2 }
[Run your own server](Guide-Running-with-Docker){: .btn }

<div class="hero"><img src="assets/lobby.jpg" alt="The lobby: your deck, the game modes and the Play button"></div>

## Why

XMage has a rules engine that has taken years to build and tens of thousands of
implemented cards. Two parts show their age:

- The **client** is a Swing desktop application.
- The **transport** is JBoss Remoting 2 with Java serialization, so only a Java
  client can talk to the server.

## What this project adds

| Piece | Location | Purpose |
|---|---|---|
| Web gateway | `Mage.Server.WebGateway/` | An in-JVM WebSocket endpoint that speaks JSON and drives the existing server |
| Browser client | `webclient/` | A React and TypeScript single-page app |
| Containers | `docker/` | The Dockerfile and compose files for the server, gateway and client |
| Engine patches | `patches/` | Prism's changes to upstream files and the Prism cards, applied to `mage/` at build time |
| Upstream XMage | `mage/` | The `magefree/mage` git submodule, pinned to one commit |

Prism also patches the engine: fixes, memory limits for long-running servers, more data for the
client, and the engine pieces some Prism cards need. Each patch is listed with its reason in
`patches/README.md`, and [Prism and XMage](Prism-and-XMage) sums them up. The Swing client keeps
working next to the browser client.

## Where to start

| I want to | Read |
|---|---|
| Know how Prism differs from XMage | [Prism and XMage](Prism-and-XMage) |
| Play, or try the screen with no server | [The offline demo](Guide-Offline-Demo), [Using the game screen](Guide-Using-the-Client) |
| Run the server | [Running with Docker](Guide-Running-with-Docker) |
| Play the computer | [Computer opponents](Guide-Computer-Opponents) |
| Work on the client | [Developing the client](Guide-Developing-the-Client), [Battlefield layout](Architecture-Client-Layout) |
| Understand the protocol | [Wire protocol](Architecture-Wire-Protocol), [Engine quirks](Architecture-Engine-Quirks) |
| Run the tests | [Testing](Guide-Testing) |

## Staying close to upstream

This repository holds only the new code. Upstream XMage is the `mage/` git
submodule, pinned to one commit. The upstream files Prism changes
are kept as patches in `patches/`, applied at build time by `patches/apply.sh` and
listed with their reasons in `patches/README.md`. Updating upstream means moving
the submodule and checking that the patches still apply.

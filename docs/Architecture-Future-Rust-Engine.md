---
title: "Future: Rust engine"
nav_order: 17
---

# Future: Rust engine

> Speculative: a Rust engine is not planned work yet. This page records why the protocol stays engine-agnostic.

A Rust rewrite of the server and engine may come later. It is **not** part of the current work, but the current work
is shaped so that it stays possible.

The first piece of Rust already exists: **Oxide**, a computer player written in Rust in its own repository. It plays
through the gateway's JSON protocol like a browser does, and looks ahead on fair copies of the Java engine's game. See
[Bots](Architecture-Wire-Protocol#bots) and [Computer opponents](Guide-Computer-Opponents#oxide).

## How the current design prepares for it

- The browser depends only on the versioned JSON protocol.
- The protocol is engine-agnostic. It describes games, zones, and prompts, and it
  does not mention Java classes.
- TypeScript types are generated from one schema, so a Rust backend can implement
  the same contract and be swapped in without client changes.
- Table toys, saved decks, presets and token art live in the gateway, not the engine, so they would carry over.

## Costs to plan for

- XMage has tens of thousands of card implementations in Java. A rewrite has to
  port them or find a way to describe them as data.
- Whatever gets ported stops receiving upstream merges.
- AI slowness comes mostly from algorithmic choices, such as copying the whole game
  state for simulation. It is not mainly a JVM problem, so a rewrite does not fix
  it by itself.

## A staged approach

1. Freeze the protocol and write a conformance test suite that drives any backend.
2. Port one subsystem at a time behind the protocol, for example the lobby and
   table management first, and the rules engine last.
3. Run both backends against the same conformance suite until the Rust backend
   matches the Java one.

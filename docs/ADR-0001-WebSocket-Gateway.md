---
title: "ADR-001: WebSocket gateway inside the server JVM"
nav_order: 18
---

# ADR-001: WebSocket gateway inside the server JVM

## Status

Accepted.

## Context

The browser cannot speak JBoss Remoting 2 or Java serialization. We need a way for a
web client to use the existing engine without rewriting it, and without breaking the
Swing client.

## Options considered

1. **A gateway module inside the server JVM.** It implements the callback handler
   interface that `Session` already accepts, and it calls the existing server
   methods directly.
2. **A separate bridge service.** It logs in as an ordinary remoting client and
   translates to JSON. The server stays untouched, but every browser user needs a
   separate remoting session, which is fragile.
3. **Replace the remoting layer with WebSocket only.** The cleanest end state, but
   it needs a hard fork and drops the Swing client.

## Decision

Option 1. New code lives in `Mage.Server.WebGateway/`. The gateway itself needs only two
changes to upstream files: adding the module to the root `pom.xml` and an opt-in startup
hook in `Mage.Server`, enabled by `xmage.web.enabled=true`. Later patches fix engine bugs
and add data for the client; `patches/README.md` lists them all.

## Consequences

- Browser and Swing clients run side by side against one engine.
- The gateway depends on a few server internals (`Session`, `SessionManagerImpl`,
  `MageServerImpl`), so upstream merges need a quick check of those classes.
- The JSON protocol becomes the stable contract.

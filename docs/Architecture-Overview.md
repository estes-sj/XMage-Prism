---
title: "Architecture overview"
nav_order: 12
---

# Architecture overview

```mermaid
flowchart LR
  subgraph Browser
    SPA[React SPA]
  end
  subgraph JVM[Server JVM]
    GW[Mage.Server.WebGateway]
    MSI[MageServerImpl]
    SMG[SessionManager]
    ENG[Engine, cards, AI]
  end
  SWING[Swing client]
  BOT[Outside bot]

  SPA <-->|WebSocket, JSON| GW
  BOT <-->|WebSocket, JSON, bot key| GW
  SWING <-->|JBoss Remoting :17171| MSI
  GW -->|commands| MSI
  GW -->|createSession| SMG
  SMG -->|callbacks| GW
  MSI --> ENG
  SMG --> ENG
```

## The seam

The server sends events to a client through a `Session`. A `Session` holds a JBoss
Remoting `AsynchInvokerCallbackHandler` and calls `handleCallbackOneway` on it.
`SessionManagerImpl.createSession(sessionId, handler)` registers one.

The gateway registers its own handler for each WebSocket connection. The engine
then pushes callbacks to a browser the same way it does to a Swing client. This
seam needs no engine change; the patches in `patches/` are fixes and extra data.

## Callbacks

A `ClientCallback` carries a method (one of the `ClientCallbackMethod` values), an
object id, and a data payload. The payload is usually zipped (`ZippedObject`), so
the gateway calls `CompressUtil.decompress` before it maps the data to a DTO.

## Commands

Browser commands are plain JSON messages. The gateway dispatches each one to the
matching `MageServerImpl` method with the connection's session id, for example
`connectUser`, `roomCreateTable`, `roomJoinTable`, `matchStart`, and the
`sendPlayer*` family for in-game input.

## Wire protocol

The JSON protocol is the only contract the browser depends on. It uses explicit,
versioned DTOs instead of serializing the engine's view classes directly, so an
upstream change to a view class does not silently change the wire format. See
[ADR-001](ADR-0001-WebSocket-Gateway).

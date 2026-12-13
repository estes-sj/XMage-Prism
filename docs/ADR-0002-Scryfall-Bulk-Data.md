---
title: "ADR-002: Picture addresses from Scryfall's bulk data"
nav_order: 19
---

# ADR-002: Picture addresses from Scryfall's bulk data

## Status

Accepted, 2026-11-25.

## Context

The browser asks the gateway for each card picture (`/img?u=<Scryfall address>`). The gateway's picture proxy
(`ImageProxy.java`) keeps each picture on disk forever, so the cost is only paid the first time a card is seen.

That first time was slow. The client asks for `https://api.scryfall.com/cards/{set}/{number}/en?format=image&version=…`.
That address belongs to Scryfall's API, which allows about ten requests a second, and it only redirects to the picture
file on `cards.scryfall.io`. To stay under the limit the proxy fetched one picture at a time, 120 ms apart. A cold
65-card board took about 8 seconds, and cards stayed as text faces until their turn came. Every miss cost one more
slot: a printing with no English version first spent a slot on a `/en` address that was sure to 404.

Scryfall publishes its whole card list as a bulk file every day
([bulk data](https://scryfall.com/docs/api/bulk-data)) and asks heavy users to read that instead of making many API
calls. The picture host `cards.scryfall.io` has no rate limit.

The deck editor's suggestions for missing cards (`CardSuggest.java`) also call the API, with their own limiter. Together
with the proxy's limiter they could go over the gap, and they had no handling for a 429.

## Options considered

1. **Keep it as it is.** Simple, but every new deck is slow on its first view.
2. **Keep a full copy of the bulk file** and answer card names, rules text and pictures from it. This covers more than
   pictures, but the file is 81 MB even packed, and the suggestions traffic it would save is small: at most 300 a day,
   cached on disk.
3. **Keep only each printing's picture addresses** from the bulk file, and fetch pictures from `cards.scryfall.io`
   directly. The API stays as the fallback.

## Decision

Option 3.

- `ScryfallPrints.java` reads the Default Cards bulk file once a week. It keeps the set, the collector number, whether
  the printing is English, and the picture addresses of its front and back face, exactly as Scryfall gives them.
  Records with no real scan (`image_status` `missing` or `placeholder`) are left out.
- The index is saved as `scryfall/prints.tsv.gz` in the image volume and read back when the server starts. It is read
  again from Scryfall when it is seven days old (its age is checked daily, so a failed read is retried the next day),
  and the download is skipped if Scryfall's `updated_at` has not changed.
  `-Dxmage.web.scryfallSync=false` turns the weekly read off.
- When the index knows a printing, the proxy fetches the picture from `cards.scryfall.io`, six at a time, at the size
  the client asked for. It stores the picture under the address the browser asked for, so existing caches stay valid
  and the client did not change. A `/en` address for a printing with no English version is answered 404 at once.
- Anything the index does not know goes to the API as before: a set newer than the last read, special addresses, mana
  symbols.
- Every API request from the server, from pictures, suggestions and the bulk check, now takes turns through one limiter
  (`ImageProxy.apiSend`), with the 120 ms gap and the Retry-After handling.

## Consequences

- A cold 65-card board loads in 1.2 to 2.0 seconds instead of 7.8 to 8.6, and asks the API nothing instead of 65 times.
- The weekly read downloads about 81 MB and takes about 7 seconds. The index is 3.9 MB on disk and holds about 38 MB of
  memory for 119,539 printings.
- A stale index only costs speed: printings it lacks go through the API, so a new set works on its first day.
- The deck editor's bundled tables (`foreign-prints.json`, `card-tokens.json`) are still made by hand with
  `tools/scryfall-bulk.mjs`. They are built into the client, so a server-side read cannot update them.

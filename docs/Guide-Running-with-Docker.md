---
title: "Running with Docker"
nav_order: 3
---

# Running with Docker

```bash
git clone --recurse-submodules <this repository>
cd <its folder>
docker compose up --build
```

The build needs upstream XMage in `mage/`. In a clone made without `--recurse-submodules`, run
`git submodule update --init` first. The build applies `patches/` to it by itself.

The first build compiles the whole engine and takes a while. Later builds reuse the
Maven cache.

The build also downloads the files of the 3D rooms, 142 MB, from this project's release `rooms-1` on GitHub and checks them.
It stops when the download fails. `ROOMS=off docker compose up --build`, or `ROOMS=off` in `.env`, builds without them:
everything works, but most rooms on the 3D table are then a picture around the table instead of a real space. The
released images have the files in them.

| Port | Use |
|---|---|
| 17171, 17172 | The stock server, for the Swing client. Published on `127.0.0.1` only by default, because the original client speaks Java serialization. An original client on the same machine connects to `localhost`. Set `SWING_BIND=0.0.0.0`, `SWING_HOST` and `ADMIN_PASSWORD` to let original clients on other machines connect |
| 8080 | The web client, the gateway's WebSocket at `/ws`, and a health check at `/healthz` |

If port 8080 is already used on your machine, pick another one: `WEB_PORT=9090 docker compose up --build`
and open `http://localhost:9090`.

The game shows a *Documentation* link on its sign-in page and in a game. It opens this documentation site, or `DOCS_URL` when set.

State lives in three volumes: `xmage-db` (card database and user data), `xmage-saved`, and `xmage-images` (card pictures,
see below). The first start is slow because the server indexes every card into the
database, and the `xmage-db` volume keeps that work for later starts.

## Memory

The server gets a 4 GB Java heap (`XMAGE_HEAP`), which held 50 games against the computer at once in a load test (two-player
duels, median 40 s for 12 turns). Set `XMAGE_HEAP=6g` or more for more games, and leave room for the rest of the process:
the server uses about 1 GB more than its heap.
The container itself is capped at 6 GB (`XMAGE_MEM_LIMIT`), so a busy server cannot starve the rest of the machine:
keep the cap about 2 GB above the heap when you raise either.

The image also passes `JAVA_GC`, which lets an allocation wait longer for the GC locker. The engine zips every message it
sends, zipping holds that lock, and with many games at once Java 17 gave up after two waits and stopped the server with an
out of memory error while the heap was far from full. Keep it when you change the Java options. A server that really runs
out of memory exits, Docker starts it again, and the saved boards bring the games back.

## Why the build runs in a container

XMage compiles with `release 8`, and the host JDK may be much newer. The Dockerfile
builds with Maven on JDK 17 and runs the server on a JRE 17.

## Classpath

The server jar's manifest lists only the server's own dependencies. The image starts
`mage.server.Main` with a `lib/*` classpath so that the gateway jar and its libraries
are picked up too.

## Java 17 flags

The Swing client's protocol (JBoss Remoting 2) needs reflective access into `java.base`. The image passes
`--add-opens` flags for it in `JAVA_OPENS`. They are kept apart from `JAVA_OPTS` so that setting the heap size
does not drop them. See [engine quirks](Architecture-Engine-Quirks).

## The web client

The image builds `webclient/` in its own stage and serves it from `/opt/xmage/web`, so
`http://localhost:8080` is the whole game. For client development, run the Vite dev server against a running
gateway:

```bash
cd webclient
GATEWAY=localhost:8080 npm run dev
```

## Settings in .env

docker compose reads these from `.env` next to `docker-compose.yml`. Copy `.env.example` to `.env` to start. Git
ignores `.env`, so secrets stay out of the repository. Every setting is optional.

| Variable | What it does |
|---|---|
| `XMAGE_IMAGE` | A released version to run instead of building one, for example `ghcr.io/estes-sj/xmage-prism:v0.9.0`. Start it with `docker compose up -d --no-build`. A local build when unset |
| `WEB_PORT` | The host port of the web client and gateway, 8080 when unset |
| `XMAGE_HEAP` | The Java heap, `4g` when unset, see Memory above |
| `XMAGE_MEM_LIMIT` | The container's memory cap, `6g` when unset, see Memory above |
| `SWING_BIND` | Where the original client's ports listen, `127.0.0.1` when unset. Set `0.0.0.0` to let original clients on other machines connect; this needs `ADMIN_PASSWORD` |
| `SWING_HOST` | The address original clients reach the server at, `localhost` when unset. The original client opens a second connection to the name the server gives it, which is the container's host name, so set this to the server's address or DNS name with `SWING_BIND=0.0.0.0` |
| `ADMIN_PASSWORD` | The password of the original client's admin console. With `SWING_BIND` open and no password the server refuses to start, because an empty password lets anyone in |
| `SNAPSHOT_KEY` | Encrypts the saved boards, see [Recovering a broken game](Guide-Recovering-a-Game). Keep it the same across redeploys. Without it they are written as plain text |
| `FEEDBACK_WEBHOOK` | A Discord webhook address. The Feedback dialog in the lobby posts each message there, with its pictures, the player's name and the contact they typed. Without it, feedback only goes to the server's own list |
| `FEEDBACK_NAMES` | Registered names, comma separated, that may read all feedback under **Answer feedback** in the menu under their name. An answer goes to the inbox of that player only. A guest's belongs to their browser and is answered with `tools/answer.mjs` and the number in the Discord post. Register the name before you list it: whoever owns it reads everything players wrote. These names also see **Analytics** in that menu: people, who played the most games and the longest (accounts and guests, by name, with a search and each player's match history and win rates), how long each account was signed in and its last day, games completed and cut short, the devices and browsers people play on, the settings people changed, rooms, skipped songs, feedback, bots and how full the server is, over time and by version |
| `ANALYTICS_WEBHOOK` | A Discord webhook that gets a summary of each day at midnight UTC: players, games, bots, peak memory and processor, refused tables. Only counts, no names of players. A server that was down at midnight sends it when it runs again. Empty sends none |
| `OPENAI_API_KEY` | Turns on suggested replacements in the deck editor for cards XMage does not have. The card's name, colors and deck type are sent to OpenAI. Without it, only Scryfall's card is shown |
| `OPENAI_MODEL` | The model for those suggestions, `gpt-4.1-mini` when unset |
| `SUGGEST_DAILY_LIMIT` | Paid suggestion requests per day for the whole server, 300 when unset. Answers are cached |
| `TOKEN_ART_LIMIT` | Uploaded token pictures for the whole server, 2000 when unset. Each can be up to 2 MB |
| `TOKEN_ART_NAMES` | Registered names that may upload and use their own token art, comma separated. Restart the server after a change. `*` lets every name in, guests too, which is meant for test servers. Empty: nobody. |
| `TRUSTED_PROXIES` | Your own proxies (nginx, cloudflared) as the server sees them, comma separated. Only they may name the player's address with `CF-Connecting-IP` or `X-Forwarded-For`, and only they skip the person check when they send neither. Empty: any private address, which is fine unless other machines on your LAN can reach the port |
| `DOCS_URL` | Where the Documentation links go, this documentation site when unset |
| `LOBBY_NOTICE` | A line shown above the lobby for everyone, for example `IP whitelist is enabled`. Nothing when unset |
| `TRAILER_URL` | The video behind “Watch the trailer” on the sign-in page, an MP4. No button when unset. |
| `DISCORD_INVITE_LINK` | Your Discord server, an invite link that does not end. Shown in the menu under the player's name, the feedback window, About, the Terms and Privacy pages and on the sign-in page. No link when unset |
| `MUSIC_URL` | Where players' browsers load the songs of the rooms from, a folder of MP3 files. For example `https://music.example.org`. No songs when unset. That site must allow this one to read the files (CORS) |
| `SERVER_CONTACT` | Who runs this server and how to reach them, for example `Jane Doe, privacy@example.org`. Shown to everyone on the Terms and Privacy pages. Without it, those pages point to **Send feedback** |
| `HOSTED_URL` | Another XMage Prism the sign-in page offers as a choice, for example `https://prism.example.org`. Choosing it opens that site |
| `REMOTE_SERVERS` | Other XMage servers players may sign in on through this one, as `Name=host:port,Name=host:port`. Unset: the public beta server. `none` offers no other server |
| `REMOTE_CUSTOM` | `true` lets players type the address of any other public XMage server. Addresses on this machine or a private network are always refused |
| `TURNSTILE_SITEKEY`, `TURNSTILE_SECRET` | Cloudflare Turnstile on the sign-in and on registering a name, see below. On only when both are set |
| `TURNSTILE_HOSTNAMES` | The page hosts a Turnstile token may come from, comma separated. Empty allows any |
| `BOT_KEYS` | Keys that outside computer players sign in with, comma separated. Empty: no outside bots |
| `MAX_AI_PLAYERS` | Computer players across all tables, outside bots included. 7 for each GB of `XMAGE_HEAP` when unset, so 28 at `4g` |
| `MAX_AI_PLAYERS_HELPED` | The same limit while a machine in `MAD_WORKERS` answers. It falls back to `MAX_AI_PLAYERS` within 30 seconds when none does: running games go on, new computer players are refused. Unset: no more than `MAX_AI_PLAYERS` |
| `MAD_WORKERS`, `MAD_WORKER_KEY` | Machines that think for the computer player Mad, as `host:port`, and the key they share with this server. See `docker/mad-worker.yml`. Each must run the same image as this server |
| `ALERT_WEBHOOK` | A Discord webhook that is told when the game or computer limit refuses someone, once per limit every 15 minutes, and when a server in `REMOTE_SERVERS` moves to another XMage version. It also gets each alert you put up for players, see [Message of the day](#message-of-the-day). Off when unset |

## Changing the computer player limit while the server runs

`.env` is read at the start. `MAX_AI_PLAYERS` and `MAX_AI_PLAYERS_HELPED` can also stand in `saved/server.properties`, which
the server reads again each time, so a change needs no restart. No other setting is read from there. Write the file, and
write it again to change a number:

```bash
docker compose exec -T server tee saved/server.properties <<'EOF'
# read while the server runs, goes before .env
MAX_AI_PLAYERS=40
MAX_AI_PLAYERS_HELPED=48
EOF
```

It counts from the next computer player on. With a lower limit, running games go on and only new computer players are
refused. The file stays over restarts and updates. A name that is missing, or whose value is not a whole number, keeps its
value from `.env`, and `docker compose exec server rm saved/server.properties` goes back to `.env` for both. Numbers past 14
for each GB of `XMAGE_HEAP` are cut to that, or to the higher number in `.env`. The server's log shows the limit after each
change.

## Terms, privacy and your players' data

The sign-in page links `#/terms` and `#/privacy`. They describe what this software keeps and are written for whoever
runs it, so read them before you open a server to others: the law where you live may ask for more, and the text is no
legal advice. Set `SERVER_CONTACT`. If you change what is stored or sent, or your proxy keeps logs for long, change
`webclient/src/screens/Legal.tsx` too.

A player deletes their account, or downloads its data, under **Settings, Account**. This does not reach backups, logs, or
feedback already posted to Discord: delete those by hand when a player asks.

## Signing in on other servers

The sign-in page has a **Server** choice. Besides this server it lists `REMOTE_SERVERS`, and with `REMOTE_CUSTOM=true` a
field for any address. A player on another XMage server still uses this page: the gateway connects to that server for
them over the original client's protocol. That server must run the same XMage version, its games follow its own engine
without this server's fixes, and it may have no computer players. Saved boards, table toys, token art and the registered
name stay on this server.

Every 15 minutes the gateway asks each listed server for its version, without signing in. While it is another one than
yours, the sign-in page says so, and `ALERT_WEBHOOK` is told once: the public beta server moves to each new XMage release
within hours. Update to the Prism release with that version to sign in there again.

## Behind a proxy or Cloudflare

The gateway records each web player's address for the sign-in limits and Turnstile. Behind nginx, Cloudflare or another
proxy it reads `CF-Connecting-IP` or `X-Forwarded-For`, but only when the connection itself comes from `TRUSTED_PROXIES`
(any private address when that is empty), so a player who reaches the port directly cannot fake one. Do not publish port 8080 to the internet next to the proxy.

**Turnstile:** with `TURNSTILE_SITEKEY` and `TURNSTILE_SECRET` set, the sign-in page shows Cloudflare's check for guests
and for registering a name. A passed check earns a signed pass for that address that lasts 12 hours, which reconnects and
later sign-ins use. Connections from this machine or the local network without proxy headers (health checks, the smoke
test), bots with a key and a recovery code reset need no check. Cloudflare's test keys do not pass the server's check of
the token, so try it with real keys.

### A page for when the server is down

`cloudflare/` holds a small Cloudflare Worker that shows a page in the client's look when the server does not answer. The
page lives at Cloudflare, so it works with the whole machine off. It checks every 20 seconds and goes back to the game when
the server answers. Only page loads (`/` and `/join/`) pass through the Worker, not the games' traffic.

For your own site, put your domain in `cloudflare/wrangler.toml`. The domain's DNS record must be proxied. Then:

```bash
cd cloudflare
npx wrangler login
npx wrangler deploy
```

In Cloudflare's dashboard set the Worker's routes to **fail open**, so the site still loads if the free plan's 100,000
requests a day run out.

## Computer players from outside

A program outside the server can play as a computer. Put a key in `BOT_KEYS` and give the same key to the program. The
lobby offers it as a computer choice while it is signed in and free. The protocol is in
[Bots](Architecture-Wire-Protocol#bots).

## Message of the day

The lobby shows the server's `server.msg.txt`, which the image copies from upstream XMage. To show your own, mount a file
over it: add `- ./motd.txt:/opt/xmage/server.msg.txt:ro` to the server's `volumes`. The lines are shown as HTML.

A line that starts with `!` is an alert: a banner above every page of the lobby, for example before a restart. The server
reads the file again each minute and so does an open page, so it shows within about two minutes, with no restart. It also
pops up for everyone who is signed in, in a game too, and for others when they sign in, until they close it: once in each
browser. `ALERT_WEBHOOK` gets it once too. The same text does not go out twice, so put the date or time in it. Put one up, and take it down again:

```bash
docker compose exec server sed -i '1i !Server update: about 22:00 UTC, please finish your games' server.msg.txt
docker compose exec server sed -i '/^!/d' server.msg.txt
```

A new container starts without it. With your own file mounted, edit that file in place instead: `sed -i` cannot replace a
mounted file.

A new version needs no alert: for eight hours after it first starts, the lobby shows a banner that leads to What's changed.
The server keeps the version and its first start in `saved/release.txt`.

## Card images

Card pictures and mana symbols come from Scryfall, but the browser never asks Scryfall itself. It asks the gateway
(`/img?u=<address>`), which fetches each image once, keeps it in the `xmage-images` volume and serves it from disk after that.

Scryfall's API allows about ten requests a second. A board of sixty cards would go over that on its first view and the
pictures would silently fall back to plain text faces, which is what happened before the proxy existed. The gateway spaces its
requests, identifies itself with a User-Agent as Scryfall asks, and waits as long as Scryfall says when it is told to slow down.

Only Scryfall's own hosts are accepted, anything else gets a 400. The first game with a new deck fills in pictures over a few
seconds, later games show them at once. The server needs to reach `api.scryfall.com`, `cards.scryfall.io` and
`svgs.scryfall.io`; when it cannot, cards are drawn as text.

Once a week the gateway also reads Scryfall's card list (its Default Cards bulk file, about 81 MB) and keeps where each
printing's picture lives in `scryfall/prints.tsv.gz` in the same volume. A picture of a printing in that list is fetched
from `cards.scryfall.io` directly, which has no rate limit, so a new deck's board fills in about a second and a half
instead of eight. A printing it does not know yet still goes through the API. The first read happens a minute after the
first start and needs `data.scryfall.io` too. Add `-Dxmage.web.scryfallSync=false` to `JAVA_OPTS` to turn it off. See
[ADR-002](ADR-0002-Scryfall-Bulk-Data).

## How many games run at once

The image sets `maxGameThreads` to 44 in the server's `config.xml` (upstream's default is 10). Up to 40 games may be
started: a tenth of the threads stays free for the next games of matches and tournaments. Each running game holds one of
those threads, also a game whose player closed the tab: it waits for them until the server drops the user, which takes 5
minutes, or 60 when only computers are left as opponents. When the server is full, whoever has been away longest, and
for more than 5 minutes, gives way to a new game. With ten, ten abandoned games kept every new game from starting. A
game that still has a player who is waiting for an answer costs almost no processor time, the computers' thinking does.

When the last person in a game has lost or left, the game ends, also when computers are still in it.

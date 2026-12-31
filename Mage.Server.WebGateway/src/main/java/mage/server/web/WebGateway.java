package mage.server.web;

import io.javalin.Javalin;
import io.javalin.http.staticfiles.Location;
import mage.cards.repository.DatabaseUtils;
import mage.interfaces.MageServer;
import mage.server.managers.ManagerFactory;
import mage.server.web.dto.Dto;
import org.apache.log4j.Logger;

import java.io.File;
import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Starts the WebSocket and static-file endpoint next to the remoting server.
 * <p>
 * Enabled from {@code mage.server.Main} with {@code -Dxmage.web.enabled=true}. Settings:
 * <ul>
 * <li>{@code xmage.web.port} - listen port, default 8080</li>
 * <li>{@code xmage.web.static} - optional directory with the built web client, served at /</li>
 * <li>{@code xmage.web.docsUrl} - where the page's Help links go; empty uses the project's docs site</li>
 * <li>{@code xmage.web.imageCache} - where fetched card images are kept, default {@code imagecache}</li>
 * <li>{@code xmage.web.scryfallSync} - false stops the weekly read of Scryfall's bulk file, see ScryfallPrints</li>
 * </ul>
 */
public final class WebGateway {

    /** every open browser connection, by web socket session id */
    static final Map<String, WebSession> sessions = new ConcurrentHashMap<>();

    private static final Logger logger = Logger.getLogger(WebGateway.class);

    // inline styles: React style props and the boot screen; data:/blob: images: drag ghost, feedback screenshots;
    // base-uri 'self', not 'none': the camera button's screenshot sets a base in its copy of the page;
    // cloudflareinsights: the Web Analytics beacon Cloudflare injects into the page at its edge;
    // MUSIC_URL: the songs of the rooms, fetched in a game and played by the music page
    static final String MUSIC_URL = java.util.Objects.requireNonNullElse(System.getenv("MUSIC_URL"), "").strip().replaceAll("/+$", "");
    // TRAILER_URL: the video the sign-in page offers, an MP4; empty for no button
    static final String TRAILER_URL = java.util.Objects.requireNonNullElse(System.getenv("TRAILER_URL"), "").strip();
    static final String CSP = csp(MUSIC_URL, TRAILER_URL);

    /** " https://site" of an address. Only the site: with a path the browser would allow that one file alone. On this server itself: 'self' is enough */
    private static String site(String url) {
        java.util.regex.Matcher site = java.util.regex.Pattern.compile("^https?://[\\w.:-]+(?=/|$)").matcher(url);
        return site.find() ? " " + site.group() : "";
    }

    static String csp(String musicUrl, String trailerUrl) {
        String music = site(musicUrl);
        String trailer = site(trailerUrl);
        return "default-src 'self'; script-src 'self' https://challenges.cloudflare.com https://static.cloudflareinsights.com; "
            + "frame-src https://challenges.cloudflare.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; "
            + "connect-src 'self' https://cloudflareinsights.com" + music + "; media-src 'self'" + music + (trailer.equals(music) ? "" : trailer) + "; font-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'";
    }

    private static Javalin app;

    private WebGateway() {
    }

    /**
     * Callbacks from remote servers are Java-deserialized in this JVM (RemoteLink), so the classes of known gadget chains
     * are refused process-wide: commons-beanutils and commons-collections ship with the engine. java.rmi.RemoteException
     * stays allowed, the remoting answers carry it. A filter set with -Djdk.serialFilter wins.
     */
    static final String SERIAL_FILTER = "!org.apache.commons.collections.**;!org.apache.commons.collections4.**;!org.apache.commons.beanutils.**;"
            + "!com.sun.org.apache.xalan.**;!java.rmi.server.*;!sun.rmi.**;!javax.management.**;!com.sun.jndi.**;"
            + "!org.codehaus.groovy.**;!org.springframework.**;!com.mchange.**;!org.hibernate.**;!com.sun.rowset.**";

    /** Called reflectively by the server's startup code. */
    public static synchronized void start(ManagerFactory managers, MageServer server) {
        if (app != null) {
            return;
        }
        if (java.io.ObjectInputFilter.Config.getSerialFilter() == null) {
            java.io.ObjectInputFilter.Config.setSerialFilter(java.io.ObjectInputFilter.Config.createFilter(SERIAL_FILTER));
        }
        int port = Integer.getInteger("xmage.web.port", 8080);
        String staticDir = System.getProperty("xmage.web.static", "");
        if (!staticDir.isEmpty() && !new File(staticDir, "index.html").isFile()) {
            logger.warn("xmage.web.static is set but " + staticDir + "/index.html does not exist, not serving a client");
            staticDir = "";
        }
        final String clientDir = staticDir;
        if (!clientDir.isEmpty()) Release.started(java.nio.file.Path.of(clientDir, "info", "version.txt"), java.nio.file.Path.of("saved", "release.txt"), java.time.Instant.now());

        app = Javalin.create(config -> {
            config.showJavalinBanner = false;
            config.jetty.modifyWebSocketServletFactory(factory -> {
                factory.setIdleTimeout(Duration.ofMinutes(10));
                // feedback carries up to three pictures of 3 MB each, as base64
                factory.setMaxTextMessageSize(14_000_000);
            });
            if (!clientDir.isEmpty()) {
                config.staticFiles.add(clientDir, Location.EXTERNAL);
                config.spaRoot.addFile("/", clientDir + "/index.html", Location.EXTERNAL);
            }
        });

        // no framing (clickjacking), and a CSP so an XSS slip cannot load outside script; Turnstile is the only third party.
        // Handlers that set their own CSP (/img) replace this one. HSTS is left to the TLS front (Cloudflare).
        app.before(ctx -> {
            ctx.header("Content-Security-Policy", CSP);
            ctx.header("X-Frame-Options", "DENY");
            ctx.header("X-Content-Type-Options", "nosniff");
            ctx.header("Referrer-Policy", "strict-origin-when-cross-origin");
        });
        if (!clientDir.isEmpty()) {
            // a script of an older build: without this the start page answers for it, and a proxy may keep that
            app.before("/assets/*", ctx -> {
                if (!new File(clientDir, ctx.path()).isFile()) {
                    ctx.header("Cache-Control", "no-store");
                    throw new io.javalin.http.NotFoundResponse();
                }
            });
        }
        app.get("/healthz", ctx -> ctx.result("ok"));
        // what the page needs to know about its surroundings: where the documentation is served, 0 for nowhere
        // and where else a player may sign in: another XMage Prism (HOSTED_URL, a link) and other XMage servers (RemoteServers)
        app.get("/config.json", ctx -> {
            // Map.of takes ten pairs at most
            java.util.Map<String, Object> config = new java.util.HashMap<>(java.util.Map.of("docsUrl", System.getProperty("xmage.web.docsUrl", ""),
                "notice", java.util.Objects.requireNonNullElse(System.getenv("LOBBY_NOTICE"), ""),
                "hostedUrl", java.util.Objects.requireNonNullElse(System.getenv("HOSTED_URL"), ""),
                "remoteServers", RemoteServers.offers(),
                "xmageVersion", RemoteLink.ours(),
                "remoteCustom", RemoteServers.customAllowed(),
                "contact", java.util.Objects.requireNonNullElse(System.getenv("SERVER_CONTACT"), ""),
                "musicUrl", MUSIC_URL,
                "trailerUrl", TRAILER_URL,
                "turnstileSiteKey", Turnstile.siteKey()));
            config.put("discordUrl", java.util.Objects.requireNonNullElse(System.getenv("DISCORD_INVITE_LINK"), "").strip());
            ctx.json(config);
        });
        // an invite link: its preview in a chat names the table, a browser goes on to the lobby
        app.get("/join/{id}", ctx -> ctx.html(InvitePage.html(managers, ctx.pathParam("id"), "https://" + ctx.host())));
        // errors the page hit in a browser, see ClientErrors
        app.post("/client-error", ctx -> {
            java.net.InetAddress peer = java.net.InetAddress.getByName(ctx.req().getRemoteAddr());
            try {
                ClientErrors.add(ctx.body(), WebSession.network(WebSession.clientIp(peer, ctx.header("CF-Connecting-IP"), ctx.header("X-Forwarded-For"))));
                ctx.status(204);
            } catch (IllegalArgumentException | com.fasterxml.jackson.core.JsonProcessingException e) {
                ctx.status(400);
            }
        });
        // card images and mana symbols, fetched from Scryfall once and cached, see ImageProxy
        ScryfallPrints prints = ScryfallPrints.fromSettings();
        ImageProxy images = ImageProxy.fromSettings(prints);
        app.get("/img", images::handle);
        // commander paintings, enlarged by a service beside this one, see Paintings
        app.get("/painting", Paintings::handle);
        // token pictures players uploaded, see TokenArtStore
        app.get("/token-art/{id}", ctx -> {
            TokenArtStore.Art art;
            try {
                art = TokenArtStore.art(Integer.parseInt(ctx.pathParam("id")));
            } catch (NumberFormatException e) {
                art = null;
            }
            if (art == null || !java.nio.file.Files.isRegularFile(TokenArtStore.file(art))) {
                ctx.status(404);
                return;
            }
            ctx.header("Cache-Control", "public, max-age=31536000, immutable");
            // uploaded bytes on our own origin: never let a browser read them as anything but the checked picture type
            ctx.header("X-Content-Type-Options", "nosniff");
            ctx.contentType("image/" + art.type());
            ctx.result(java.nio.file.Files.newInputStream(TokenArtStore.file(art)));
        });
        app.ws("/ws", ws -> {
            ws.onConnect(ctx -> {
                WebSession session = new WebSession(managers, server, ctx);
                sessions.put(ctx.sessionId(), session);
                session.open();
            });
            ws.onMessage(ctx -> {
                WebSession session = sessions.get(ctx.sessionId());
                if (session != null) {
                    session.onMessage(ctx.message());
                }
            });
            ws.onClose(ctx -> {
                WebSession session = sessions.remove(ctx.sessionId());
                if (session != null) {
                    session.close();
                }
            });
            // a phone that loses its signal ends here too: one line, not a stack trace each
            ws.onError(ctx -> logger.info("web socket error: " + ctx.error()));
        });

        // read once in the background, so the first person to search does not wait for it
        Thread names = new Thread(() -> {
            CardSearch.warm();
            // on a busy machine reading them took longer than the page of whoever asked first would wait
            BotDecks.precons();
            BotDecks.starters();
        }, "web-gateway-card-names");
        names.setDaemon(true);
        names.start();

        // save each running game's board every turn, so a game survives a restart, see GameSnapshots
        java.util.concurrent.Executors.newSingleThreadScheduledExecutor(r -> {
            Thread t = new Thread(r, "web-gateway-snapshots");
            t.setDaemon(true);
            return t;
        }).scheduleWithFixedDelay(() -> {
            try {
                GameSnapshots.watchAll(managers);
            } catch (Exception e) {
                logger.warn("could not watch games for snapshots", e);
            }
        }, 1, 1, java.util.concurrent.TimeUnit.SECONDS);

        Metrics.watchMad();
        com.sun.management.OperatingSystemMXBean system = (com.sun.management.OperatingSystemMXBean)
                java.lang.management.ManagementFactory.getOperatingSystemMXBean();
        system.getProcessCpuLoad(); // each call tells of the time since the one before, so the start does not count
        // keep the finished matches on disk even when nobody opens the Replays page before a restart, see FinishedStore
        java.util.concurrent.Executors.newSingleThreadScheduledExecutor(r -> {
            Thread t = new Thread(r, "web-gateway-finished");
            t.setDaemon(true);
            return t;
        }).scheduleWithFixedDelay(() -> {
            try {
                List<Dto.FinishedMatch> live = new ArrayList<>();
                managers.gamesRoomManager().getRoom(managers.gamesRoomManager().getMainRoomId())
                        .ifPresent(room -> room.getFinished().forEach(m -> live.add(ViewMapper.finishedMatch(m))));
                FinishedStore.merge(live);
                Metrics.load(ServerLimits.computersNow(managers), managers.gameManager().getNumberActiveGames(),
                        (int) (BotSim.oldAfterGcMb() * 100 / (Runtime.getRuntime().maxMemory() >> 20)),
                        (int) Math.round(system.getProcessCpuLoad() * 100));
                Metrics.tick(sessions.values().stream().map(WebSession::visitor).filter(java.util.Objects::nonNull).toList(),
                        (int) managers.tableManager().getTables().stream().filter(t -> t.getState() != mage.constants.TableState.FINISHED).count());
            } catch (Exception e) {
                logger.warn("could not keep the finished matches", e);
            }
            try {
                ServerAlerts.watch();
            } catch (Exception e) {
                logger.warn("could not pass on the server's alerts", e);
            }
        }, 30, 30, java.util.concurrent.TimeUnit.SECONDS);

        // the public server moves to each new XMage version within hours, and then refuses everyone who comes through here
        java.util.concurrent.Executors.newSingleThreadScheduledExecutor(r -> {
            Thread t = new Thread(r, "web-gateway-remote-versions");
            t.setDaemon(true);
            return t;
        }).scheduleWithFixedDelay(() -> {
            try {
                RemoteLink.watchVersions();
            } catch (Exception e) {
                logger.warn("could not ask the other servers for their version", e);
            }
        }, 1, 15, java.util.concurrent.TimeUnit.MINUTES);

        // where each printing's picture lives, read again from Scryfall's bulk file once a week, see ScryfallPrints.
        // Checked daily, so a failed read is tried again the next day instead of a week later
        if (!"false".equals(System.getProperty("xmage.web.scryfallSync"))) {
            java.util.concurrent.Executors.newSingleThreadScheduledExecutor(r -> {
                Thread t = new Thread(r, "web-gateway-scryfall");
                t.setDaemon(true);
                return t;
            }).scheduleWithFixedDelay(() -> {
                try {
                    if (prints.size() == 0 || prints.age().compareTo(ScryfallPrints.MAX_AGE) >= 0) {
                        prints.refresh();
                    }
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                } catch (Exception e) {
                    logger.warn("could not read Scryfall's bulk file, keeping the old print index", e);
                }
            }, 1, 24 * 60, java.util.concurrent.TimeUnit.MINUTES);
        }

        // opened here, they stay open for as long as the server runs
        mage.server.AuthorizedUserRepository.getInstance();
        DiskWriter.ensure(DatabaseUtils.prepareH2Connection(DatabaseUtils.DB_NAME_USERS, false), DatabaseUtils.DB_NAME_USERS);
        mage.db.EntityManager.instance.getAllFeedbacks();
        DiskWriter.ensure(DatabaseUtils.prepareH2Connection(DatabaseUtils.DB_NAME_FEEDBACK, false), DatabaseUtils.DB_NAME_FEEDBACK);

        app.start(port);
        logger.info("Started web gateway on port " + port
                + (clientDir.isEmpty() ? "" : ", serving client from " + clientDir));
    }

    public static synchronized void stop() {
        if (app != null) {
            app.stop();
            app = null;
        }
    }
}

package mage.server.web;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import io.javalin.websocket.WsContext;
import mage.MageException;
import mage.interfaces.MageServer;
import mage.interfaces.callback.ClientCallback;
import mage.server.AuthorizedUser;
import mage.server.AuthorizedUserRepository;
import mage.server.Main;
import mage.server.managers.ManagerFactory;
import mage.server.web.dto.Dto;
import mage.cards.decks.DeckCardLists;
import mage.constants.ManaType;
import mage.constants.MatchBufferTime;
import mage.constants.MatchTimeLimit;
import mage.constants.MultiplayerAttackOption;
import mage.constants.PlayerAction;
import mage.constants.RangeOfInfluence;
import mage.constants.SkillLevel;
import mage.game.match.MatchOptions;
import mage.players.PlayerType;
import mage.utils.CompressUtil;
import mage.view.TableView;
import mage.server.WebGatewayAccess;
import org.apache.log4j.Logger;

import java.util.ArrayList;
import java.util.Collection;
import java.util.Collections;
import java.util.HashSet;
import java.util.Set;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;

/**
 * One browser connection. Owns the server-side session id and turns incoming JSON
 * commands into calls on the existing {@link MageServer}.
 */
final class WebSession {

    private static final Logger logger = Logger.getLogger(WebSession.class);

    private static final long PASS_ACTION_DELAY_MS = 150;
    private static final ScheduledExecutorService DELAYED = Executors.newSingleThreadScheduledExecutor(r -> {
        Thread t = new Thread(r, "web-gateway-delayed-actions");
        t.setDaemon(true);
        return t;
    });

    /** two at a time for the whole server, at most 20 waiting */
    private static final java.util.concurrent.ExecutorService SUGGESTIONS = new java.util.concurrent.ThreadPoolExecutor(2, 2, 0, java.util.concurrent.TimeUnit.SECONDS,
            new java.util.concurrent.ArrayBlockingQueue<>(20), r -> {
                Thread t = new Thread(r, "web-gateway-card-suggestions");
                t.setDaemon(true);
                return t;
            });
    /** two suggestions at a time per connection (the page asks one by one, a new list may start before the last answer), so one player cannot fill the queue */
    private final java.util.concurrent.atomic.AtomicInteger suggesting = new java.util.concurrent.atomic.AtomicInteger();

    private final ManagerFactory managers;
    /** this server, or the other XMage server the player signed in on (see RemoteLink) */
    private MageServer server;
    private final WsContext ws;
    private String sessionId = UUID.randomUUID().toString();
    /** set while the player plays on another XMage server */
    private volatile RemoteLink remote;
    private long seq;
    private String userName = "";
    /** logged in with a registered name's password, so the name is really this player's */
    private volatile boolean registered;
    /** the player's address, see clientIp */
    private String address = "";
    /** the same for counting: one person's IPv6 network is one address, see network */
    private String ip = "";
    /** see direct: the server's own tools (deploy checks, smoke tests) need no Turnstile check */
    private boolean direct;
    private final String userIdStr = UUID.randomUUID().toString();
    private UUID mainRoomId;
    /** what people wrote to this player lately, for a report */
    private final ChatLines chatLines = new ChatLines();
    /** the game this session plays or watches, for the table toys and the load notice, and whether it plays in it */
    private volatile UUID inGame;
    private volatile boolean toyPlayer;
    /** signed in with a bot key (see BotRegistry): an outside computer player the engine sees as a person */
    private volatile boolean bot;
    /** what the page said of itself at the sign-in, see Metrics */
    private volatile JsonNode page;
    /** which program it is, such as Oxide */
    private String botKind;
    /** the game whose question this bot has not answered yet: simulations are only allowed then, the game stands still */
    private volatile UUID awaiting;
    /** the bot's open simulation tree (BotSim), at most one */
    private volatile String simTree;
    /** how long a table waits for the bot it invited */
    private static final long BOT_JOIN_MS = 10_000;
    /** a table of four can be you and three of them; more would leave none for the other tables */
    private static final int MAX_BOTS_AT_TABLE = 3;
    private static final String NO_BOT = "No bot is free right now, or not as many as you asked for. Take the computer, or try again in a few minutes.";
    /** replays the engine opened for this session and has not ended: it throws on its own thread for any other */
    private final java.util.Set<UUID> replays = java.util.concurrent.ConcurrentHashMap.newKeySet();

    WebSession(ManagerFactory managers, MageServer server, WsContext ws) {
        this.managers = managers;
        this.server = server;
        this.ws = ws;
    }

    String sessionId() {
        return sessionId;
    }

    /**
     * The player's address for the engine (admin console, bans). A socket from a private address is our own proxy
     * (nginx, cloudflared), so its forwarded header names the player; anyone else could fake that header, so their
     * socket address counts.
     */
    static String clientIp(java.net.InetAddress socket, String cfConnectingIp, String forwardedFor) {
        if (socket == null) {
            return "";
        }
        if (trustedPeer(socket, System.getenv("TRUSTED_PROXIES"))) {
            if (cfConnectingIp != null && !cfConnectingIp.isBlank()) {
                return cfConnectingIp.trim();
            }
            if (forwardedFor != null && !forwardedFor.isBlank()) {
                // nginx appends the address it saw, so the last entry is the one no client could write
                String[] hops = forwardedFor.split(",");
                return hops[hops.length - 1].trim();
            }
        }
        return socket.getHostAddress();
    }

    /** The address limits count: an IPv6 customer gets a whole /64, so its first half names them; IPv4 stays as it is. */
    static String network(String ip) {
        if (!ip.contains(":") || !ip.matches("[0-9a-fA-F:.]+")) {
            return ip;
        }
        try {
            byte[] b = java.net.InetAddress.getByName(ip).getAddress();
            if (b.length != 16) {
                return ip; // an IPv4 address written as IPv6
            }
            return String.format("%02x%02x:%02x%02x:%02x%02x:%02x%02x::/64", b[0], b[1], b[2], b[3], b[4], b[5], b[6], b[7]);
        } catch (java.net.UnknownHostException e) {
            return ip;
        }
    }

    /**
     * Whether the socket is our own proxy: an address in TRUSTED_PROXIES (comma separated), or any private address when
     * that is empty. Set it when the port can be reached from a LAN, where any machine could send the headers.
     */
    static boolean trustedPeer(java.net.InetAddress socket, String trusted) {
        if (trusted == null || trusted.isBlank()) {
            return privateAddress(socket);
        }
        return socket != null && java.util.Arrays.stream(trusted.split(",")).map(String::trim).anyMatch(socket.getHostAddress()::equals);
    }

    static boolean privateAddress(java.net.InetAddress socket) {
        return socket != null && (socket.isLoopbackAddress() || socket.isSiteLocalAddress() || socket.isLinkLocalAddress()
                || (socket.getAddress().length == 16 && (socket.getAddress()[0] & 0xfe) == 0xfc));
    }

    /** From this machine or the LAN straight to the port: no proxy in between (nginx and Cloudflare always add a header). */
    static boolean direct(java.net.InetAddress socket, String cfConnectingIp, String forwardedFor) {
        return trustedPeer(socket, System.getenv("TRUSTED_PROXIES")) && (cfConnectingIp == null || cfConnectingIp.isBlank()) && (forwardedFor == null || forwardedFor.isBlank());
    }

    String userName() {
        return userName;
    }

    /** This connection for the count of the day, null for a bot, for somebody on another server and before the sign-in. */
    Metrics.Visitor visitor() {
        return userName.isEmpty() || bot || remote != null ? null : new Metrics.Visitor(userName, registered, page);
    }

    /** Registers this connection with the session manager, the same call the remoting listener makes. */
    void open() {
        managers.sessionManager().createSession(sessionId, new WebCallbackHandler(this::sendCallback));
        java.net.SocketAddress socket = ws.session.getRemoteAddress();
        java.net.InetAddress peer = socket instanceof java.net.InetSocketAddress ? ((java.net.InetSocketAddress) socket).getAddress() : null;
        address = clientIp(peer, ws.header("CF-Connecting-IP"), ws.header("X-Forwarded-For"));
        ip = network(address);
        direct = direct(peer, ws.header("CF-Connecting-IP"), ws.header("X-Forwarded-For"));
        managers.sessionManager().getSession(sessionId).ifPresent(s -> WebGatewayAccess.setHost(s, address));
        send("hello", payload -> {
            payload.put("sessionId", sessionId);
            payload.put("serverVersion", Main.getVersion().toString());
            payload.put("protocolVersion", Json.PROTOCOL_VERSION);
        });
    }

    void close() {
        UUID playing = toyPlayer ? inGame : null;
        if (playing != null && !bot && remote == null) Metrics.lost(playing);
        leaveToys();
        // also after a sign-in that failed: its name was already taken
        if (botKind != null) BotRegistry.BOTS.remove(this);
        if (bot) {
            closeSim();
            // shortcut: a bot that drops concedes at once, add a grace period if bots learn to reconnect
            UUID game = playing;
            if (game != null) {
                try {
                    // not through the server's queue: the session is closed below, and a queued action without one is lost
                    managers.sessionManager().getSession(sessionId)
                            .ifPresent(s -> managers.gameManager().sendPlayerAction(PlayerAction.CONCEDE, game, s.getUserId(), null));
                } catch (Exception e) {
                    logger.warn("could not concede for bot " + userName, e);
                }
            }
        }
        RemoteLink link = remote;
        if (link != null) {
            link.stop(true);
            return;
        }
        // not when they went on in another tab, or came back before the old connection was seen to end
        if (!userName.isEmpty() && WebGateway.sessions.values().stream().noneMatch(s -> s != this && s.remote == null && userName.equals(s.userName))) Drafts.closed(userName);
        managers.sessionManager().disconnect(sessionId, mage.server.DisconnectReason.LostConnection, true);
    }

    /** what only works on this server: accounts, uploaded token art, table toys and saved boards live here */
    private static final java.util.Set<String> LOCAL_ONLY = java.util.Set.of("register", "resetPassword", "changePassword", "newRecoveryCode", "accountData", "accountDelete",
            "tokenArtPut", "tokenArtDelete", "toyAdd", "toyMove", "toyUpdate", "toyRemove", "diceRoll", "boardSnapshots", "boardRestore",
            "look", "roomAsk", "roomAnswer", "react", "point", "record", "recordAdd", "replayKeep", "rematch", "songSkipped", "promptAnswered", "whyNot", "friends", "friendAsk", "friendAnswer", "friendEnd", "friendInvite", "inbox", "inboxRead", "feedbackList", "feedbackAnswer", "analytics", "sealedSets", "sealedOpen",
            "puzzles", "botGame", "drafts", "draftOpen", "draftJoin", "draftStart", "draftPick", "draftLeave");

    /**
     * Signs in on another XMage server instead of this one: from then on every call goes there. This server's own session
     * for the socket is closed, and the name is never a registered one here.
     */
    private void connectRemote(String id, JsonNode payload, String user, String password, String pass) throws Exception {
        if (remote != null || !userName.isEmpty()) {
            throw new IllegalArgumentException("Already signed in, reload the page to change servers.");
        }
        String host = payload.path("remote").path("host").asText("");
        int port = payload.path("remote").path("port").asInt(17171);
        Dto.Settings settings = payload.has("settings") ? Json.MAPPER.treeToValue(payload.get("settings"), Dto.Settings.class) : null;
        mage.players.net.UserData data = SettingsSupport.toUserData(settings == null ? SettingsSupport.defaults() : settings, userIdStr);
        RemoteLink link = RemoteLink.open(host, port, user, password, payload.path("restoreSessionId").asText(""), data, this::sendCallback,
                why -> send("remoteLost", p -> p.put("message", why)));
        managers.sessionManager().disconnect(sessionId, mage.server.DisconnectReason.DisconnectedByUser, true);
        remote = link;
        server = link.server();
        sessionId = link.sessionId();
        userName = user;
        registered = false;
        Metrics.elsewhere(RemoteServers.nameOf(host, port), user);
        reply(id, p -> {
            p.put("connected", true);
            p.put("registered", false);
            p.put("remote", link.host());
            p.put("restoreId", link.sessionId());
            p.put("pass", pass);
            p.put("serverVersion", server.getServerState().getVersion().toString());
        });
    }

    static final int MAX_FRAME_SIGNED_OUT = 256_000;

    /** What a visitor may ask before signing in: everything else would go past the person check on sign-in. */
    static final java.util.Set<String> SIGNED_OUT = java.util.Set.of("connect", "register", "resetPassword", "ping", "signOut");

    void onMessage(String text) {
        // big frames (feedback pictures, decks) are for signed-in players: before that a frame is small
        if (userName.isEmpty() && text.length() > MAX_FRAME_SIGNED_OUT) {
            sendError(null, "That message is too large");
            return;
        }
        JsonNode msg;
        try {
            msg = Json.parse(text);
        } catch (Exception e) {
            sendError(null, "That is not valid JSON");
            return;
        }
        String id = msg.path("id").asText(null);
        String type = msg.path("type").asText("");
        try {
            if (userName != null && !"connect".equals(type)) {
                // the server drops a user it has not heard from in about three minutes
                server.ping(sessionId, "web");
            }
            if (remote != null && LOCAL_ONLY.contains(type)) {
                throw new IllegalArgumentException("That is not available while you play on " + remote.host() + ".");
            }
            handle(id, type, msg.path("payload"));
        } catch (IllegalArgumentException | JsonProcessingException e) {
            // a refused request is the sender's mistake: one short line, not a stack trace, so a client cannot fill the log
            logger.debug("command " + type + " refused for session " + sessionId + ": " + e.getMessage());
            sendError(id, refusal(e));
        } catch (Exception e) {
            logger.warn("command " + type + " failed for session " + sessionId, e);
            sendError(id, diskFailure(e) ? "The server could not read or save that right now. Try again later."
                    : safeMessage(e.getMessage(), "The server could not do that"));
        }
    }

    /** A full, damaged or read-only disk: Java's own message is a file path, or the system's words. */
    static boolean diskFailure(Exception e) {
        return e instanceof java.nio.file.FileSystemException || e instanceof java.io.FileNotFoundException
                || e instanceof java.io.IOException && String.valueOf(e.getMessage()).contains("No space left");
    }

    private UUID openReplay(JsonNode payload) {
        UUID game = uuid(payload, "gameId");
        if (!replays.contains(game)) {
            throw new IllegalArgumentException("No replay of this game is open.");
        }
        return game;
    }

    /** Turnstile's check for this sign-in, see Turnstile.check: the pass to hand back, null when the check is off. */
    private String human(JsonNode payload) {
        return direct ? null : Turnstile.check(payload.path("pass").asText(""), payload.path("turnstile").asText(""), address);
    }

    /** The account of the name in any case: the unique placeholder address is in lower case, older tables tell Zed from zed. */
    private static AuthorizedUser accountOf(String user) {
        AuthorizedUser account = AuthorizedUserRepository.getInstance().getByName(user);
        return account != null ? account : AuthorizedUserRepository.getInstance().getByEmail(placeholderEmail(user));
    }

    private static String placeholderEmail(String user) {
        return user.toLowerCase(java.util.Locale.ROOT) + "@web.invalid";
    }

    private static final java.util.regex.Pattern JAVA_TEXT = java.util.regex.Pattern.compile(
            "\\b(java|javax|org|mage|com)\\.[a-z]+[.\\w]*|Exception|\\bat [\\w.$]+\\(|No enum constant|\\.java:\\d+");

    /** The text of a refusal, unless it shows Java class names, which say nothing to a player and help an attacker. */
    private static String refusal(Exception e) {
        if (e instanceof JsonProcessingException) {
            return "That request has a wrong type or a missing value";
        }
        return safeMessage(e.getMessage(), "That request has a value the server does not know");
    }

    static String safeMessage(String message, String fallback) {
        String text = message == null ? "" : message;
        // the address of a server a player picked, like mage.example.org, is no class
        for (RemoteServers.Server listed : RemoteServers.listed()) text = text.replace(listed.host(), "");
        return text.isEmpty() || JAVA_TEXT.matcher(text).find() ? fallback : message;
    }

    private volatile long lastMove = System.nanoTime();

    private static final java.util.Set<String> MOVES = java.util.Set.of("createTable", "joinTable", "startMatch", "draftStart", "draftPick", "rematch", "gameJoin",
            "deckSave", "deckSubmit", "boardRestore", "chatSend", "react", "point", "diceRoll", "toyAdd", "toyMove", "toyUpdate", "toyRemove", "roomAsk", "roomAnswer");

    /** What a person does at a table, not what an open page asks for by itself. */
    static boolean isMove(String type) {
        return type.startsWith("player") || MOVES.contains(type);
    }

    /** Seconds since this player last did something, for the check before an update. */
    private static long idleSecs(String name) {
        long now = System.nanoTime();
        return WebGateway.sessions.values().stream().filter(s -> s.remote == null && name.equals(s.userName))
                .mapToLong(s -> (now - s.lastMove) / 1_000_000_000L).min().orElse(0);
    }

    private void handle(String id, String type, JsonNode payload) throws Exception {
        if (userName.isEmpty() && !SIGNED_OUT.contains(type)) {
            throw new IllegalArgumentException("Log in first.");
        }
        if (isMove(type)) {
            lastMove = System.nanoTime();
        }
        if (bot && type.startsWith("player")) {
            // an answer: the game moves on, so the copies made for this question are stale
            awaiting = null;
            closeSim();
        }
        switch (type) {
            case "connect": {
                // a client built for another protocol version must not talk to this gateway, it would misread messages
                int clientProtocol = payload.path("protocol").asInt(Json.PROTOCOL_VERSION);
                if (clientProtocol != Json.PROTOCOL_VERSION) {
                    throw new IllegalArgumentException("Unsupported protocol version " + clientProtocol
                            + ", this server speaks version " + Json.PROTOCOL_VERSION + ". Reload the page to get a matching client.");
                }
                if (!userName.isEmpty()) {
                    // a second name on one connection would leave the first behind as a ghost
                    throw new IllegalArgumentException("Already signed in, reload the page to use another name.");
                }
                String user = payload.path("username").asText("");
                String password = payload.path("password").asText("");
                boolean asBot = payload.hasNonNull("botKey");
                if (asBot) {
                    if (remote != null || !userName.isEmpty() || payload.path("remote").isObject()) {
                        throw new IllegalArgumentException("A bot signs in on this server only, once per connection.");
                    }
                    // per address only: one sender's wrong keys must not lock every bot out
                    // in one step, or the seats of one program that sign in together would count as guesses
                    synchronized (BotRegistry.BOTS) {
                        Attempts.PASSWORDS.attempt("bot key " + ip, ip);
                        if (!BotRegistry.keyValid(payload.path("botKey").asText(""), System.getenv("BOT_KEYS"))) {
                            throw new IllegalArgumentException("Wrong bot key.");
                        }
                        Attempts.PASSWORDS.success("bot key " + ip, ip);
                    }
                    // a name left by a bot that dropped (its user lingers a few minutes) is taken over
                    botKind = BotRegistry.kindOf(user);
                    user = BotRegistry.BOTS.name(this, user);
                    password = "";
                    // a registered name is refused below, so its player is never signed out by a bot
                    if (AuthorizedUserRepository.getInstance().getByName(user) == null) {
                        managers.userManager().getUserByName(user).ifPresent(u -> managers.sessionManager()
                                .disconnect(u.getSessionId(), mage.server.DisconnectReason.AnotherUserInstanceSilent, true));
                    }
                } else if (BotRegistry.isBotName(user) && AuthorizedUserRepository.getInstance().getByName(user) == null) {
                    // a name registered before bots existed keeps working
                    throw new IllegalArgumentException("Names ending in " + BotRegistry.SUFFIX + " are for bots. Choose another.");
                }
                // bots signed in with their key above; everyone else shows they are a person (or a pass from earlier)
                // a saved sign-in was a person when it was made
                String token = asBot || !password.isEmpty() || payload.path("remote").isObject() ? "" : payload.path("signInToken").asText("");
                String pass = asBot || !token.isEmpty() ? null : human(payload);
                if (payload.path("remote").isObject()) {
                    connectRemote(id, payload, user, password, pass);
                    break;
                }
                // the server runs without authentication so anyone may join by name. A registered name is the
                // exception: it needs its password, and then it wins over a session already using it (other tab, other IP)
                AuthorizedUser account;
                String restore = payload.path("restoreSessionId").asText("");
                // setPassword removes and re-adds the row under this lock: read in between, the name would look unregistered
                synchronized (AuthorizedUserRepository.getInstance()) {
                    account = accountOf(user);
                }
                String nextToken = null;
                if (!token.isEmpty()) {
                    // one message for every reason, so names cannot be probed
                    nextToken = account == null ? null : SignIns.renew(account.getName(), token);
                    if (nextToken == null) {
                        throw new IllegalArgumentException(SignIns.ENDED);
                    }
                }
                if (account == null) {
                    RecoveryStore.refuseLost(user);
                } else {
                    // Sam signs in as sam too, and is Sam: decks, friends and the rest are kept under the name as registered, and
                    // wrong passwords are counted for it, not for each spelling
                    user = account.getName();
                    if (nextToken == null) {
                        if (password.isEmpty()) {
                            throw new IllegalArgumentException("This name is registered. Enter its password.");
                        }
                        Attempts.PASSWORDS.attempt(user, ip);
                        if (!account.doCredentialsMatch(user, password)) {
                            throw new IllegalArgumentException("Wrong password for this name.");
                        }
                        Attempts.PASSWORDS.success(user, ip);
                        if (payload.path("stay").asBoolean()) {
                            nextToken = SignIns.issue(user);
                        }
                    }
                    NameFiles.bringHome(user, RecoveryStore.dir, DeckStore.DIR, PresetStore.DIR, FriendStore.dir, InboxStore.dir, RecordStore.dir, AccountSettings.dir);
                    mage.server.User before = managers.userManager().getUserByName(user).orElse(null);
                    if (before != null) {
                        // the engine knows guests by their address and would refuse this name from another one; the password proves it
                        restore = before.getRestoreSessionId();
                        managers.sessionManager().disconnect(before.getSessionId(), mage.server.DisconnectReason.AnotherUserInstanceSilent, true);
                    }
                }
                boolean ok = server.connectUser(user, password, sessionId,
                        restore, Main.getVersion(), UUID.randomUUID().toString());
                if (ok) {
                    userName = user;
                    registered = account != null;
                    page = payload.get("page");
                    if (asBot) {
                        bot = true;
                        BotRegistry.BOTS.add(this, botKind);
                    }
                    // the Swing client always follows connectUser with this call, it finishes the login. The
                    // client's own settings come with it, so a reconnect restores them
                    applySettings(payload.has("settings") ? Json.MAPPER.treeToValue(payload.get("settings"), Dto.Settings.class) : null);
                }
                String name = user;
                String restoreId = ok ? sessionId : null;
                String signInToken = nextToken;
                ObjectNode saved = ok && registered ? savedSettings() : null;
                reply(id, p -> {
                    p.put("connected", ok);
                    // with the reply, so the page has its look before it shows the lobby
                    p.set("accountSettings", saved);
                    // sent back on the next sign-in, it lets the engine hand this player's seat to a new tab on another address
                    p.put("restoreId", restoreId);
                    p.put("registered", registered);
                    p.put("userName", name);
                    p.put("bot", bot);
                    p.put("tokenArt", tokenArt());
                    p.put("pass", pass);
                    p.put("signInToken", signInToken);
                });
                // the engine has one seat per name: the page that had it would wait for ever, and its clicks would be lost
                if (ok && !bot) endOthers(user, 4002, "Went on in another tab or browser");
                break;
            }
            case "register": {
                // optional account: reserves a name behind a password. The email column is unique in the engine's
                // table and the web client has none, so it gets a placeholder
                String user = payload.path("username").asText("");
                String password = payload.path("password").asText("");
                if (!user.matches("[A-Za-z0-9_]{3,14}")) {
                    throw new IllegalArgumentException("Names are 3 to 14 letters, digits or _.");
                }
                checkNewPassword(password);
                // a guest makes the name they are signed in with their own: they were checked when they came in
                boolean own = remote == null && !bot && user.equals(userName);
                String pass = own ? null : human(payload);
                // a direct connection (tests, a private server) is not checked for a person either
                if (!direct) Attempts.REGISTRATIONS.attempt("register " + ip, ip);
                synchronized (AuthorizedUserRepository.getInstance()) {
                    // the email column is unique, so the lower case name in it makes Zed and zed one name
                    if (AuthorizedUserRepository.getInstance().getByName(user) != null
                            || AuthorizedUserRepository.getInstance().getByEmail(placeholderEmail(user)) != null) {
                        throw new IllegalArgumentException("That name is taken.");
                    }
                    if (managers.userManager().getUserByName(user).filter(u -> !own || !sessionId.equals(u.getSessionId())).isPresent()) {
                        throw new IllegalArgumentException("Somebody is playing under that name right now. If that is you, finish your game and sign out there, or try again in a few minutes.");
                    }
                    RecoveryStore.refuseLost(user);
                    AuthorizedUserRepository.getInstance().add(user, password, placeholderEmail(user));
                }
                SignIns.forgetAll(user); // of an account of this name that was removed
                Metrics.registered(user);
                // shown once, it is the only way back in when the password is forgotten
                String code = RecoveryStore.issue(user);
                if (own) registered = true;
                String signInToken = own && payload.path("stay").asBoolean() ? SignIns.issue(user) : null;
                reply(id, p -> {
                    p.put("registered", true);
                    p.put("signInToken", signInToken);
                    p.put("tokenArt", tokenArt());
                    p.put("recoveryCode", code);
                    p.put("pass", pass);
                });
                break;
            }
            case "resetPassword": {
                String typed = payload.path("username").asText("");
                AuthorizedUser known;
                synchronized (AuthorizedUserRepository.getInstance()) {
                    known = accountOf(typed);
                }
                String user = known == null ? RecoveryStore.owner(typed) : known.getName();
                String newPassword = payload.path("newPassword").asText("");
                checkNewPassword(newPassword);
                // one message for a wrong code, an unknown name and a name without a code, so names cannot be probed
                if (!RecoveryStore.check(user, payload.path("code").asText(""), ip)) {
                    throw new IllegalArgumentException("That name and recovery code do not match.");
                }
                // the code proves the name, so a lockout by wrong passwords ends too
                Attempts.PASSWORDS.success(user, ip);
                setPassword(user, newPassword);
                SignIns.forgetAll(user);
                signOutOthers(user);
                String code = RecoveryStore.issue(user);
                reply(id, p -> {
                    p.put("recoveryCode", code);
                    p.put("pass", Turnstile.grant(address));
                });
                break;
            }
            case "changePassword": {
                String newPassword = payload.path("newPassword").asText("");
                checkNewPassword(newPassword);
                requireOwnPassword(payload.path("password").asText(""));
                setPassword(userName, newPassword);
                String token = signOutElsewhere(payload);
                String code = RecoveryStore.issue(userName);
                reply(id, p -> {
                    p.put("recoveryCode", code);
                    p.put("signInToken", token);
                });
                break;
            }
            case "signOutElsewhere": {
                account();
                String token = signOutElsewhere(payload);
                reply(id, p -> p.put("signInToken", token));
                break;
            }
            case "accountData": {
                ObjectNode data = AccountData.all(account());
                reply(id, p -> p.set("data", data));
                break;
            }
            case "accountDelete": {
                requireOwnPassword(payload.path("password").asText(""));
                String user = userName;
                if (managers.userManager().getUserByName(user).filter(mage.server.User::isAtTable).isPresent()) {
                    throw new IllegalArgumentException("Leave your table or finish your game first, then delete the account.");
                }
                // nothing may be saved under the name while its files go
                WebGateway.sessions.values().stream().filter(s -> s != this && s.isLocalPlayer(user)).forEach(s -> s.registered = false);
                signOutOthers(user);
                List<String> friends = AccountData.delete(user);
                registered = false;
                logger.info("an account was deleted by its player");
                reply(id, p -> p.put("deleted", true));
                for (String friend : friends) tellFriends(friend);
                break;
            }
            case "newRecoveryCode": {
                // for names registered before recovery codes, and for a lost code. The old code stops working
                requireOwnPassword(payload.path("password").asText(""));
                String code = RecoveryStore.issue(userName);
                reply(id, p -> p.put("recoveryCode", code));
                break;
            }
            case "setSettings": {
                Dto.Settings applied = applySettings(Json.MAPPER.treeToValue(payload.get("settings"), Dto.Settings.class));
                reply(id, p -> p.set("settings", Json.MAPPER.valueToTree(applied)));
                break;
            }
            case "serverState":
                reply(id, p -> {
                    JsonNode state = Json.raw(server.getServerState());
                    if (state.path("playerTypes") instanceof ArrayNode types) {
                        // not offered while nobody tests it; its plugin stays, as Oxide's look-ahead runs on it (BotSim)
                        for (int i = types.size() - 1; i >= 0; i--) if ("COMPUTER_MONTE_CARLO".equals(types.get(i).asText())) types.remove(i);
                    }
                    if (state instanceof ObjectNode && remote == null) ((ObjectNode) state).set("bots", Json.MAPPER.valueToTree(BotRegistry.BOTS.idle()));
                    p.set("state", state);
                });
                break;
            case "serverMessages": {
                // the message of the day, what the Swing client shows under the table list
                Object messages = CompressUtil.decompress(server.serverGetPromotionMessages(sessionId));
                List<String> out = new ArrayList<>();
                if (messages instanceof List) {
                    for (Object m : (List<?>) messages) {
                        out.add(String.valueOf(m));
                    }
                }
                reply(id, p -> {
                    p.set("messages", Json.MAPPER.valueToTree(out));
                    p.put("version", Main.getVersion().toString());
                    p.put("released", Release.news(java.time.Instant.now()));
                });
                break;
            }
            case "signOut": {
                // a real sign-out: on another XMage server the seats are given up at once, not kept for a reconnect
                RemoteLink link = remote;
                if (registered) SignIns.forget(userName, payload.path("signInToken").asText(""));
                if (link != null) {
                    link.stop(false);
                } else if (!userName.isEmpty()) {
                    // the name is free at once, so a guest can sign out and register it; a seat at a table is kept as after a lost connection
                    managers.userManager().getUserByName(userName).filter(u -> sessionId.equals(u.getSessionId()) && !u.isAtTable())
                            .ifPresent(u -> managers.sessionManager().disconnect(sessionId, mage.server.DisconnectReason.DisconnectedByUser, true));
                }
                reply(id, p -> p.put("signedOut", true));
                break;
            }
            case "ping":
                reply(id, p -> p.put("pong", server.ping(sessionId, payload.path("info").asText("web"))));
                break;

            // ---- decks ----
            case "deckPreview": {
                Dto.DeckPreview preview = DeckSupport.preview(payload.path("text").asText(""), payload.path("deckType").asText(null), payload.path("format").asText(null));
                reply(id, p -> p.set("deck", Json.MAPPER.valueToTree(preview)));
                break;
            }
            case "deckFromLink": {
                // the deck site can take seconds: answered off the socket thread, in the suggestions' small pool
                String link = payload.path("url").asText("");
                cardQuery();
                if (link.length() > 300 || !DeckLinks.isLink(link)) {
                    throw new IllegalArgumentException("That is not a link to a deck.");
                }
                if (suggesting.incrementAndGet() > 2) {
                    suggesting.decrementAndGet();
                    throw new IllegalArgumentException("Wait for the last deck first.");
                }
                try {
                    SUGGESTIONS.execute(() -> {
                    try {
                        DeckLinks.Found found = DeckLinks.fetch(link);
                        reply(id, p -> p.put("name", found.name).put("text", found.text));
                    } catch (IllegalArgumentException e) {
                        sendError(id, e.getMessage());
                    } catch (Exception e) {
                        logger.warn("deck from " + link + " failed: " + e);
                        sendError(id, "The deck site could not be read right now, try again in a moment.");
                    } finally {
                        suggesting.decrementAndGet();
                    }
                    });
                } catch (java.util.concurrent.RejectedExecutionException e) {
                    suggesting.decrementAndGet();
                    throw new IllegalArgumentException("Many players import decks right now, try again in a moment.");
                }
                break;
            }
            case "cardSuggest": {
                // Scryfall and the model can take seconds: answered off the socket thread, two at a time for the whole server
                String name = payload.path("name").asText(""), colors = payload.path("colors").asText(""), deckType = payload.path("deckType").asText("");
                player();
                // the daily share is per address: a new name would start a new share
                String who = ip.isEmpty() ? userName : ip;
                if (deckType.length() > 40) {
                    throw new IllegalArgumentException("Unknown deck type.");
                }
                if (suggesting.incrementAndGet() > 2) {
                    suggesting.decrementAndGet();
                    throw new IllegalArgumentException("Wait for the last suggestions first.");
                }
                try {
                    SUGGESTIONS.execute(() -> {
                    try {
                        Dto.CardSuggestion found = CardSuggest.suggest(name, colors, deckType, who);
                        reply(id, p -> p.set("suggestion", Json.MAPPER.valueToTree(found)));
                    } catch (IllegalArgumentException e) {
                        sendError(id, e.getMessage());
                    } catch (Exception e) {
                        if (!(e instanceof ImageProxy.Busy)) logger.warn("card suggestion for " + name + " failed", e);
                        sendError(id, "Suggestions are not available right now");
                    } finally {
                        suggesting.decrementAndGet();
                    }
                    });
                } catch (java.util.concurrent.RejectedExecutionException e) {
                    suggesting.decrementAndGet();
                    throw new IllegalArgumentException("Many players ask for suggestions right now, try again in a moment.");
                }
                break;
            }
            case "savedDecks":
                reply(id, p -> p.set("decks", Json.MAPPER.valueToTree(DeckStore.list(account()))));
                break;
            case "savedDeckPut": {
                List<Dto.SavedDeck> decks = DeckStore.put(account(), payload.path("name").asText(""), payload.path("oldName").asText(""),
                        payload.path("text").asText(""), payload.path("cards").asInt());
                reply(id, p -> p.set("decks", Json.MAPPER.valueToTree(decks)));
                break;
            }
            case "savedDeckDelete": {
                List<Dto.SavedDeck> decks = DeckStore.delete(account(), payload.path("name").asText(""));
                reply(id, p -> p.set("decks", Json.MAPPER.valueToTree(decks)));
                break;
            }
            case "presets":
                reply(id, p -> p.set("presets", Json.MAPPER.valueToTree(PresetStore.list(account()))));
                break;
            case "presetPut": {
                List<Dto.Preset> presets = PresetStore.put(account(), payload.path("name").asText(""), payload.path("data").asText(""));
                reply(id, p -> p.set("presets", Json.MAPPER.valueToTree(presets)));
                break;
            }
            case "presetDelete": {
                List<Dto.Preset> presets = PresetStore.delete(account(), payload.path("name").asText(""));
                reply(id, p -> p.set("presets", Json.MAPPER.valueToTree(presets)));
                break;
            }
            case "accountSettingsPut":
                AccountSettings.put(account(), payload.path("changes"));
                reply(id, p -> p.put("saved", true));
                break;
            case "tokenArts":
                reply(id, p -> p.set("arts", Json.MAPPER.valueToTree(TokenArtStore.list(player()))));
                break;
            case "tokenArtPut": {
                if (!tokenArt()) {
                    throw new IllegalArgumentException("Uploading your own token art is not open to every name on this server.");
                }
                List<Dto.TokenArt> arts = TokenArtStore.put(player(), payload.path("name").asText(""), payload.path("data").asText(""));
                reply(id, p -> p.set("arts", Json.MAPPER.valueToTree(arts)));
                break;
            }
            case "tokenArtDelete": {
                List<Dto.TokenArt> arts = TokenArtStore.delete(player(), payload.path("id").asInt());
                reply(id, p -> p.set("arts", Json.MAPPER.valueToTree(arts)));
                break;
            }
            case "deckLegality": {
                DeckCardLists lists = DeckSupport.fromEntries(entries(payload, "main"), entries(payload, "sideboard"));
                List<Dto.Legality> legality = DeckSupport.legality(lists);
                reply(id, p -> p.set("legality", Json.MAPPER.valueToTree(legality)));
                break;
            }
            case "deckBracket": {
                DeckCardLists lists = DeckSupport.fromEntries(entries(payload, "main"), entries(payload, "sideboard"));
                Dto.Bracket bracket = bracketOf(Brackets.classify(mage.cards.decks.Deck.load(lists, false, false)));
                reply(id, p -> p.set("bracket", Json.MAPPER.valueToTree(bracket)));
                break;
            }
            case "botDeck": {
                cardQuery();
                String deckType = payload.path("deckType").asText("Variant Magic - Commander");
                int bracket = payload.path("bracket").asInt(0);
                // "match my deck": the page sends its deck to be read
                if (bracket < 0) bracket = Brackets.classify(mage.cards.decks.Deck.load(deckOrFail(payload.path("deckText").asText("")), false, false)).bracket();
                BotDecks.Made made = BotDecks.make(deckType, payload.path("source").asText("precon"), bracket, payload.path("colors").asText(""));
                String text = DeckSupport.export(made.lists(), "dck");
                Dto.DeckPreview shown = DeckSupport.preview(text, deckType);
                Dto.BotDeck deck = new Dto.BotDeck(made.name(), text, bracketOf(made.result()), shown.main(), shown.sideboard());
                reply(id, p -> p.set("deck", Json.MAPPER.valueToTree(deck)));
                break;
            }
            case "deckExport": {
                DeckCardLists lists = DeckSupport.fromEntries(entries(payload, "main"), entries(payload, "sideboard"));
                String text = DeckSupport.export(lists, payload.path("format").asText(""));
                reply(id, p -> p.put("text", text));
                break;
            }
            case "deckGenerate": {
                cardQuery();
                Dto.GenOptions options = Json.read(payload.path("options"), Dto.GenOptions.class);
                Dto.GeneratedDeck generated = RandomDeck.generate(options);
                reply(id, p -> p.set("deck", Json.MAPPER.valueToTree(generated)));
                break;
            }
            case "cardSearch": {
                cardQuery();
                Dto.CardSearchResult found = CardSearch.search(Json.read(payload.path("query"), Dto.CardQuery.class));
                reply(id, p -> p.set("result", Json.MAPPER.valueToTree(found)));
                break;
            }
            case "cardPrints": {
                cardQuery();
                List<Dto.CardResult> prints = CardSearch.prints(payload.path("name").asText("")).stream()
                        .map(CardSearch::toResult).collect(java.util.stream.Collectors.toList());
                reply(id, p -> p.set("cards", Json.MAPPER.valueToTree(prints)));
                break;
            }
            case "tokenPrints": {
                List<Dto.TokenPrint> prints = DeckSupport.tokenPrints(payload.path("name").asText(""));
                reply(id, p -> p.set("prints", Json.MAPPER.valueToTree(prints)));
                break;
            }
            case "cardSets": {
                List<Dto.SetInfo> sets = CardSearch.sets();
                reply(id, p -> p.set("sets", Json.MAPPER.valueToTree(sets)));
                break;
            }

            // ---- lobby and tables ----
            case "precons": {
                List<Dto.Precon> decks = new ArrayList<>();
                for (BotDecks.Precon p : BotDecks.precons()) {
                    decks.add(new Dto.Precon(p.name(), p.commander(), p.identity(), p.result().bracket()));
                }
                for (BotDecks.Starter s : BotDecks.starters()) {
                    decks.add(new Dto.Precon(s.name(), s.face(), s.colors(), 0));
                }
                reply(id, p -> p.set("decks", Json.MAPPER.valueToTree(decks)));
                break;
            }
            case "preconDeck": {
                String name = payload.path("name").asText("");
                mage.cards.decks.DeckCardLists precon = java.util.stream.Stream.concat(
                                BotDecks.precons().stream().filter(p -> p.name().equals(name)).map(BotDecks.Precon::lists),
                                BotDecks.starters().stream().filter(s -> s.name().equals(name)).map(BotDecks.Starter::lists)).findFirst()
                        .orElseThrow(() -> new IllegalArgumentException("That deck is not on the shelf any more."));
                String text = DeckSupport.export(precon, "dck");
                reply(id, p -> p.put("text", text));
                break;
            }
            // ---- a player's own record, see RecordStore ----
            case "record":
                reply(id, p -> p.set("games", Json.MAPPER.valueToTree(RecordStore.list(account()))));
                break;
            case "recordAdd": {
                Dto.PlayedGame game = Json.read(payload.path("game"), Dto.PlayedGame.class);
                List<Dto.PlayedGame> games = RecordStore.add(account(), game);
                reply(id, p -> p.set("games", Json.MAPPER.valueToTree(games)));
                break;
            }
            case "replayKeep": {
                String match = payload.path("matchId").asText("");
                Dto.FinishedMatch kept = FinishedStore.merge(List.of()).stream().filter(m -> m.id().equals(match)).findFirst()
                        .orElseThrow(() -> new IllegalArgumentException("That match is not on the list any more."));
                KeptReplays.keep(account(), match, kept.games(), payload.path("keep").asBoolean(true));
                reply(id, p -> p.set("kept", Json.MAPPER.valueToTree(KeptReplays.of(userName))));
                break;
            }
            case "rematch":
                rematch(id, payload);
                break;
            // ---- answers to feedback, see InboxStore ----
            case "inboxRead":
            case "inbox": {
                boolean read = type.equals("inboxRead");
                String key = payload.path("key").asText("");
                player();
                if (registered) {
                    InboxStore.moveGuest(key, userName);
                    if (read) InboxStore.read(userName);
                }
                List<Dto.InboxMessage> messages = registered ? InboxStore.of(userName) : InboxStore.ofGuest(key, read);
                boolean answers = answersFeedback();
                reply(id, p -> p.put("answers", answers).set("messages", Json.MAPPER.valueToTree(messages)));
                break;
            }
            case "feedbackList": {
                requireAnswers();
                List<Dto.FeedbackEntry> list = new java.util.ArrayList<>();
                for (mage.db.model.Feedback f : InboxStore.newest(mage.db.EntityManager.instance.getAllFeedbacks())) {
                    AuthorizedUser to = AuthorizedUserRepository.getInstance().getByName(f.getUsername());
                    String key = InboxStore.idOf(f);
                    boolean answered = to != null && InboxStore.of(to.getName()).stream().anyMatch(m -> key.equals(m.feedback()));
                    list.add(new Dto.FeedbackEntry(key, f.getUsername(), f.getType(), f.getTitle(), f.getMessage(), f.getEmail(), f.getCreatedDate().getTime(), to != null, answered));
                }
                reply(id, p -> p.set("list", Json.MAPPER.valueToTree(list)));
                break;
            }
            case "analytics": {
                requireAnswers();
                ObjectNode sums = Analytics.page(payload.path("days").asInt(7), payload.path("until").asText(""), payload.path("version").asText(""), payload.path("find").asText(""), payload.path("player").asText(""));
                reply(id, p -> p.setAll(sums));
                break;
            }
            case "feedbackAnswer": {
                requireAnswers();
                String key = payload.path("id").asText("");
                String text = FeedbackSender.clip(payload.path("text").asText(""), InboxStore.MAX_TEXT, "answer");
                if (text.isEmpty()) throw new IllegalArgumentException("Write an answer.");
                mage.db.model.Feedback about = InboxStore.newest(mage.db.EntityManager.instance.getAllFeedbacks()).stream().filter(f -> key.equals(InboxStore.idOf(f)))
                        .findFirst().orElseThrow(() -> new IllegalArgumentException("That feedback is gone."));
                AuthorizedUser to = AuthorizedUserRepository.getInstance().getByName(about.getUsername());
                if (to == null) throw new IllegalArgumentException(about.getUsername() + " has no account, so there is no inbox to write to.");
                InboxStore.add(to.getName(), key, about.getTitle(), text);
                List<Dto.InboxMessage> theirs = InboxStore.of(to.getName());
                named(to.getName()).forEach(s -> s.send("inbox", p -> p.put("answers", s.answersFeedback()).set("messages", Json.MAPPER.valueToTree(theirs))));
                reply(id, p -> p.put("sent", true));
                break;
            }
            // ---- friends, see FriendStore ----
            case "friends":
                replyFriends(id);
                break;
            case "friendAsk": {
                String to = payload.path("name").asText("").trim();
                String me = account();
                Attempts.CARD_QUERIES.attempt("friend request", ip.isEmpty() ? me : ip);
                if (AuthorizedUserRepository.getInstance().getByName(to) == null) {
                    throw new IllegalArgumentException("Only a registered name can be a friend, and “" + to + "” is not one.");
                }
                FriendStore.ask(me, to);
                tellFriends(to);
                replyFriends(id);
                break;
            }
            case "friendAnswer": {
                String from = payload.path("name").asText("");
                boolean yes = payload.path("yes").asBoolean(false);
                FriendStore.answer(account(), from, yes);
                if (yes) tellFriends(from);
                replyFriends(id);
                break;
            }
            case "friendEnd": {
                String other = payload.path("name").asText("");
                if (FriendStore.end(account(), other)) tellFriends(other);
                replyFriends(id);
                break;
            }
            case "friendInvite": {
                String other = payload.path("name").asText("");
                UUID table = uuid(payload, "tableId");
                if (!FriendStore.of(account()).friends().contains(other)) throw new IllegalArgumentException("You and " + other + " are not friends.");
                TableView at = server.roomGetTableById(mainRoom(), table);
                if (at == null || at.getSeats().stream().noneMatch(s -> userName.equals(s.getPlayerName()))) throw new IllegalArgumentException("Sit at the table first.");
                long now = System.currentTimeMillis();
                if (now - lastInvite < 3000) throw new IllegalArgumentException("One moment between invitations.");
                lastInvite = now;
                List<WebSession> theirs = named(other);
                if (theirs.isEmpty()) throw new IllegalArgumentException(other + " is not here right now.");
                theirs.forEach(s -> s.send("friendInvite", p -> {
                    p.put("name", userName);
                    p.put("tableId", table.toString());
                    p.put("table", at.getTableName());
                }));
                reply(id, p -> p.put("sent", true));
                break;
            }
            // ---- sealed against computers, see Sealed ----
            case "sealedSets":
                reply(id, p -> p.set("sets", Json.MAPPER.valueToTree(Sealed.sets())));
                break;
            case "sealedOpen": {
                cardQuery();
                List<mage.cards.Card> pool = Sealed.open(payload.path("set").asText(""));
                reply(id, p -> Sealed.pool(p, pool));
                break;
            }
            case "puzzles":
                reply(id, p -> p.set("puzzles", Json.MAPPER.valueToTree(Puzzles.ALL.stream()
                        .map(z -> java.util.Map.of("id", z.id(), "title", z.title(), "goal", z.goal(), "hint", z.hint(), "learned", z.learned())).toList())));
                break;
            // ---- booster drafts with computers in the empty seats, see Drafts; the page gets "draft" with every change ----
            case "drafts":
                reply(id, p -> Drafts.list(p, player()));
                break;
            case "draftOpen":
                cardQuery();
                Drafts.open(player(), payload.path("set").asText(""));
                reply(id, p -> p.put("done", true));
                break;
            case "draftJoin":
                Drafts.join(player(), uuid(payload, "id"));
                reply(id, p -> p.put("done", true));
                break;
            case "draftStart":
                cardQuery();
                Drafts.start(player());
                reply(id, p -> p.put("done", true));
                break;
            case "draftPick":
                Drafts.pick(player(), uuid(payload, "card"));
                reply(id, p -> p.put("done", true));
                break;
            case "draftLeave":
                Drafts.leave(player());
                reply(id, p -> p.put("done", true));
                break;
            // ---- how a seat looks, and a quick reaction from it, for everyone on the web client at the table ----
            case "look":
                sleeve = lookId(payload, "sleeve");
                mat = lookId(payload, "mat");
                frame = lookId(payload, "frame");
                if (inGame != null) broadcastLooks(inGame);
                reply(id, p -> p.put("kept", true));
                break;
            case "react": {
                UUID game = toyGameOf(payload);
                int code = payload.path("code").asInt(-1);
                if (code < 0 || code >= REACTIONS) throw new IllegalArgumentException("Unknown reaction.");
                long now = System.currentTimeMillis();
                if (now - lastReaction < 1500) throw new IllegalArgumentException("One moment between reactions.");
                lastReaction = now;
                WebGateway.sessions.values().stream().filter(s -> game.equals(s.inGame)).forEach(s -> s.send("reaction", p -> {
                    p.put("gameId", game.toString());
                    p.put("name", userName);
                    p.put("code", code);
                }));
                reply(id, p -> p.put("sent", true));
                break;
            }
            // ---- a player points at a card, a spell or a player: everyone at the table sees which one ----
            case "point": {
                UUID game = toyGameOf(payload);
                UUID at = uuid(payload, "id");
                long now = System.currentTimeMillis();
                if (now - lastPoint < 700) throw new IllegalArgumentException("One moment between two cards.");
                lastPoint = now;
                WebGateway.sessions.values().stream().filter(s -> game.equals(s.inGame)).forEach(s -> s.send("point", p -> {
                    p.put("gameId", game.toString());
                    p.put("name", userName);
                    p.put("id", at.toString());
                }));
                reply(id, p -> p.put("sent", true));
                break;
            }
            case "songSkipped":
                Attempts.SKIPS.attempt(userName, ip);
                if (!bot) Metrics.songSkipped(payload.path("song").asText(""));
                reply(id, p -> p.put("counted", true));
                break;
            case "promptAnswered":
                Attempts.PROMPTS.attempt(userName, ip);
                if (!bot) Metrics.promptAnswered(payload.path("prompt").asText(""), payload.path("answer").asText(""));
                reply(id, p -> p.put("counted", true));
                break;
            case "whyNot": {
                UUID gameId = toyGameOf(payload);
                mage.game.Game game = runningGame(gameId);
                UUID me = game.getPlayers().values().stream().filter(p -> p.getName().equals(userName)).map(mage.players.Player::getId).findFirst().orElse(null);
                // a copy of the game is made for the answer: as costly as a card search, and limited like one
                cardQuery();
                String why = Reasons.unplayable(game, me, uuid(payload, "cardId"));
                reply(id, p -> p.put("reason", why));
                break;
            }
            case "lobby": {
                UUID room = mainRoom();
                List<Dto.Table> tables = new ArrayList<>();
                for (TableView t : server.roomGetAllTables(room)) {
                    mage.game.Table now = remote == null ? managers.tableManager().getTable(t.getTableId()) : null;
                    // the engine's list is up to two seconds old, a new name shows at once
                    tables.add(ViewMapper.table(t, now == null ? t.getTableName() : now.getName(), server.tableIsOwner(sessionId, room, t.getTableId()), turnOf(t.getTableId())));
                }
                reply(id, p -> {
                    p.put("roomId", room.toString());
                    p.set("tables", Json.MAPPER.valueToTree(tables));
                    if (remote == null) {
                        p.set("bots", Json.MAPPER.valueToTree(BotRegistry.BOTS.idle()));
                        p.putObject("computers").put("used", ServerLimits.computersNow(managers)).put("limit", ServerLimits.maxAiNow());
                    }
                });
                break;
            }
            case "createTable":
                createTable(id, payload);
                break;
            // the running game with bots that keeps this player from a new one; `concede` ends it for them first, `back` sends it again
            case "botGame": {
                mage.game.Table table = botGame();
                if (table != null && payload.path("concede").asBoolean(false)) table = concede(table);
                // the start, the board and the open question again, as after a lost connection
                if (table != null && payload.path("back").asBoolean(false)) managers.userManager().getUserByName(userName).ifPresent(mage.server.User::onReconnect);
                mage.game.Game game = table == null ? null : table.getMatch().getGame();
                reply(id, p -> {
                    if (game != null) p.put("gameId", game.getId().toString()).set("others", Json.MAPPER.valueToTree(game.getPlayers().values().stream()
                            .map(mage.players.Player::getName).filter(n -> !n.equals(userName)).toList()));
                });
                break;
            }
            case "roomUsers": {
                List<Dto.RoomUser> users = new ArrayList<>();
                for (mage.view.RoomUsersView view : server.roomGetUsers(mainRoom())) {
                    for (mage.view.UsersView u : view.getUsersView()) {
                        users.add(ViewMapper.roomUser(u, idleSecs(u.getUserName()), Drafts.picking(u.getUserName())));
                    }
                }
                reply(id, p -> p.set("users", Json.MAPPER.valueToTree(users)));
                break;
            }
            case "finishedMatches": {
                List<Dto.FinishedMatch> live = new ArrayList<>();
                for (mage.view.MatchView m : server.roomGetFinishedMatches(mainRoom())) {
                    live.add(ViewMapper.finishedMatch(m));
                }
                // another XMage server's matches are shown, never kept in this server's list
                List<Dto.FinishedMatch> matches = remote == null ? FinishedStore.merge(live) : live;
                reply(id, p -> {
                    p.set("matches", Json.MAPPER.valueToTree(matches));
                    p.set("kept", Json.MAPPER.valueToTree(registered ? KeptReplays.of(userName) : List.of()));
                });
                break;
            }
            case "chatFindByRoom": {
                UUID chat = server.chatFindByRoom(mainRoom());
                reply(id, p -> p.put("chatId", chat == null ? null : chat.toString()));
                break;
            }
            case "chatLeave":
                server.chatLeave(uuid(payload, "chatId"), sessionId);
                reply(id, p -> p.put("left", true));
                break;
            case "watchTable": {
                // the engine answers with a WATCHGAME callback that carries the game id
                if (remote == null) requireMayWatch(managers.tableManager().getTable(uuid(payload, "tableId")), payload.path("password").asText(""));
                boolean ok = server.roomWatchTable(sessionId, mainRoom(), uuid(payload, "tableId"));
                reply(id, p -> p.put("watching", ok));
                break;
            }
            case "gameWatchStart": {
                if (remote == null) requireMayWatch(uuid(payload, "gameId"));
                boolean ok = server.gameWatchStart(uuid(payload, "gameId"), sessionId);
                reply(id, p -> p.put("watching", ok));
                if (ok) {
                    enterToys(uuid(payload, "gameId"), false);
                }
                break;
            }
            case "gameWatchStop":
                leaveToys();
                server.gameWatchStop(uuid(payload, "gameId"), sessionId);
                reply(id, p -> p.put("stopped", true));
                break;
            // ---- replay of a saved game, the engine answers with REPLAY_GAME, then REPLAY_INIT and REPLAY_UPDATE ----
            case "replayInit": {
                UUID game = uuid(payload, "gameId");
                // the engine reads saved/<game>.game on a server thread and throws there when it is missing
                if (!KeptReplays.ready(game.toString())) {
                    throw new IllegalArgumentException("This game has no replay.");
                }
                // the replay counts as open once the engine answers with REPLAY_GAME (see sendCallback): it refuses a game
                // this player may not see without a word
                server.replayInit(game, sessionId);
                reply(id, p -> p.put("sent", true));
                break;
            }
            case "replayStart":
                server.replayStart(openReplay(payload), sessionId);
                reply(id, p -> p.put("sent", true));
                break;
            case "replayTimeline": {
                UUID game = openReplay(payload);
                reply(id, p -> p.set("timeline", Json.MAPPER.valueToTree(ReplayTimeline.of(game))));
                break;
            }
            case "replayNext":
                server.replayNext(openReplay(payload), sessionId);
                reply(id, p -> p.put("sent", true));
                break;
            case "replayPrevious":
                server.replayPrevious(openReplay(payload), sessionId);
                reply(id, p -> p.put("sent", true));
                break;
            case "replaySkip":
                server.replaySkipForward(openReplay(payload), sessionId, payload.path("moves").asInt(10));
                reply(id, p -> p.put("sent", true));
                break;
            case "replayStop": {
                UUID game = openReplay(payload);
                replays.remove(game);
                server.replayStop(game, sessionId);
                reply(id, p -> p.put("sent", true));
                break;
            }
            case "swapSeats":
                server.tableSwapSeats(sessionId, mainRoom(), uuid(payload, "tableId"), payload.path("seat1").asInt(), payload.path("seat2").asInt());
                reply(id, p -> p.put("swapped", true));
                break;
            case "deckSubmit": {
                DeckCardLists lists = DeckSupport.fromEntries(entries(payload, "main"), entries(payload, "sideboard"));
                if (remote == null) TableBrackets.check(TableBrackets.of(uuid(payload, "tableId")), lists, "Your deck");
                keepDeckName(uuid(payload, "tableId"), lists);
                boolean ok = server.deckSubmit(sessionId, uuid(payload, "tableId"), lists);
                if (ok) ImageProxy.warm(lists);
                reply(id, p -> p.put("submitted", ok));
                break;
            }
            case "deckSave": {
                // keeps the timer running: the player may still change the deck before it runs out
                DeckCardLists lists = DeckSupport.fromEntries(entries(payload, "main"), entries(payload, "sideboard"));
                keepDeckName(uuid(payload, "tableId"), lists);
                server.deckSave(sessionId, uuid(payload, "tableId"), lists);
                reply(id, p -> p.put("saved", true));
                break;
            }
            case "feedback": {
                String kind = FeedbackSender.clip(payload.path("type").asText("Feedback"), 100, "kind");
                String title = FeedbackSender.clip(payload.path("title").asText(""), FeedbackSender.MAX_TITLE, "title");
                String message = FeedbackSender.clip(payload.path("message").asText(""), FeedbackSender.MAX_MESSAGE, "message");
                String contact = FeedbackSender.clip(payload.path("contact").asText(""), FeedbackSender.MAX_CONTACT, "name or email");
                String device = FeedbackSender.clip(payload.path("device").asText(""), 600, "device");
                if (title.isEmpty() || message.isEmpty()) {
                    throw new IllegalArgumentException("Write a title and a message");
                }
                boolean report = FeedbackSender.REPORT.equals(kind);
                if (report) {
                    if (remote != null) throw new IllegalArgumentException("Players on " + remote.host() + " can only be reported there.");
                    FeedbackSender.clip(message, FeedbackSender.MAX_REPORT, "message");
                }
                List<FeedbackSender.Image> images = FeedbackSender.images(payload.get("images"));
                player();
                // per address, not per name: new names must not take every one of the server's slots
                FeedbackSender.throttle(ip.isEmpty() ? userName : ip);
                if (report) {
                    // from what this session was sent, never from the page: a reporter cannot make lines up
                    message += "\n\n" + chatLines.between(title, userName, FeedbackSender.MAX_MESSAGE - message.length() - 2);
                }
                if ("Card Request".equals(kind)) {
                    Dto.ScryfallCard card = CardSuggest.scryfall(title);
                    if (card == null || !card.name().equalsIgnoreCase(title)) {
                        throw new IllegalArgumentException("Use the exact card name from Scryfall");
                    }
                    var cards = mage.cards.repository.CardRepository.instance;
                    if (cards.findCard(card.name()) != null || cards.findCard(card.name().split(" // ")[0]) != null) {
                        throw new IllegalArgumentException("This card is already available in XMage");
                    }
                    title = card.name();
                    message = FeedbackSender.clip(card.uri() + "\nOracle ID " + card.oracleId() + "\nPrinting "
                            + card.printing() + "\n" + message, FeedbackSender.MAX_MESSAGE, "message");
                }
                // the server's own list too, as the Swing client's Feedback dialog does
                server.serverAddFeedbackMessage(sessionId, userName, title, kind, message, contact);
                Metrics.feedback(kind);
                String inbox = "";
                if (!registered) {
                    try {
                        inbox = InboxStore.openGuest(payload.path("key").asText(""));
                    } catch (java.io.IOException | RuntimeException e) {
                        logger.warn("no inbox for a guest's feedback", e); // the feedback matters more
                    }
                }
                if (FeedbackSender.configured()) {
                    FeedbackSender.send(userName, kind, title, message, contact, device, inbox, images);
                }
                reply(id, p -> p.put("sent", true));
                break;
            }
            case "joinTable": {
                UUID table = uuid(payload, "tableId");
                if (remote == null && !BotRegistry.BOTS.mayJoin(table, this)) {
                    throw new IllegalArgumentException("That seat is held for a bot.");
                }
                DeckCardLists deck = deckOrFail(payload.path("deckText").asText(""));
                if (remote == null) TableBrackets.check(TableBrackets.of(table), deck, "Your deck");
                if (remote == null) DeckSupport.useTokenPrints(userName, payload.path("deckText").asText(""), tokenArt());
                boolean ok = server.roomJoinTable(sessionId, mainRoom(), table, userName, PlayerType.HUMAN, 1, forTable(table, deck), payload.path("password").asText(""));
                if (ok && remote == null && !bot) Rematches.joined(table, userName);
                if (ok && bot) {
                    WebSession owner = BotRegistry.BOTS.joined(table, this);
                    if (owner != null) owner.startForBot(table);
                }
                reply(id, p -> p.put("joined", ok));
                break;
            }
            case "botReady": {
                // the bot is free for a new table (after a match, or a failed invite)
                if (!bot) throw new IllegalArgumentException("Only a bot can say that.");
                BotRegistry.BOTS.release(this);
                reply(id, p -> p.put("ready", true));
                break;
            }
            case "addAi": {
                UUID table = uuid(payload, "tableId");
                DeckCardLists deck = deckOrFail(payload.path("deckText").asText(""));
                PlayerType kind = PlayerType.COMPUTER_MAD;
                if (remote == null) TableBrackets.check(TableBrackets.of(table), deck, "The computer's deck");
                if (remote == null) ServerLimits.checkComputers(managers, 1);
                boolean ok = remote == null ? fillSeat(table, kind, aiSkill(payload), deck)
                        : server.roomJoinTable(sessionId, mainRoom(), table, aiName(mainRoom(), table), kind, aiSkill(payload), deck, "");
                reply(id, p -> p.put("joined", ok));
                break;
            }
            case "startMatch": {
                UUID table = uuid(payload, "tableId");
                // the engine marks the table as starting before it looks who asks, and then its owner can never start it
                if (!server.tableIsOwner(sessionId, mainRoom(), table)) {
                    throw new IllegalArgumentException("Only the table's owner can start the game.");
                }
                if (remote == null) {
                    mage.game.Table starting = managers.tableManager().getTable(table);
                    if (starting != null && java.util.Arrays.stream(starting.getSeats()).anyMatch(s -> s.getPlayerType().isAI())) requireNoBotGame(table);
                    ServerLimits.checkGames(managers, starting);
                }
                boolean ok = server.matchStart(sessionId, mainRoom(), table);
                reply(id, p -> p.put("started", ok));
                break;
            }
            case "leaveTable": {
                boolean ok = server.roomLeaveTableOrTournament(sessionId, mainRoom(), uuid(payload, "tableId"));
                if (ok && remote == null) Rematches.left(uuid(payload, "tableId"), userName);
                reply(id, p -> p.put("left", ok));
                break;
            }
            case "renameTable": {
                UUID tableId = uuid(payload, "tableId");
                mage.game.Table table = remote == null ? managers.tableManager().getTable(tableId) : null;
                if (table == null) throw new IllegalArgumentException("That table is gone, or on another server.");
                if (!server.tableIsOwner(sessionId, mainRoom(), tableId)) throw new IllegalArgumentException("Only the table's owner can rename it.");
                rename(table, tableName(payload.path("name").asText(), userName));
                reply(id, p -> p.put("name", table.getName()));
                break;
            }
            case "removeTable":
                server.tableRemove(sessionId, mainRoom(), uuid(payload, "tableId"));
                reply(id, p -> p.put("removed", true));
                break;

            // ---- game ----
            case "gameJoin":
                server.gameJoin(uuid(payload, "gameId"), sessionId);
                reply(id, p -> p.put("joined", true));
                enterToys(uuid(payload, "gameId"), playsIn(uuid(payload, "gameId")));
                break;
            // ---- table toys: dice, counters and notes on the 3D table, see TableToys ----
            case "toyAdd": {
                UUID game = toyGameOf(payload);
                Dto.Toy toy = TableToys.add(game, userName, payload.path("kind").asText(""), payload.path("on").asText(""),
                        payload.path("x").asDouble(0), payload.path("z").asDouble(0), payload.path("sides").asInt(6),
                        payload.path("value").asInt(0), payload.path("text").asText(""));
                reply(id, p -> p.put("id", toy.id()));
                if ("die".equals(toy.kind())) {
                    sayInChat(game, TableToys.rollMessage(toy));
                }
                broadcastToys(game);
                break;
            }
            case "toyMove": {
                UUID game = toyGameOf(payload);
                TableToys.move(game, payload.path("id").asText(null), payload.path("on").asText(""), payload.path("x").asDouble(0), payload.path("z").asDouble(0));
                reply(id, p -> p.put("moved", true));
                broadcastToys(game);
                break;
            }
            case "toyUpdate": {
                UUID game = toyGameOf(payload);
                TableToys.update(game, payload.path("id").asText(null), payload.has("value") ? payload.path("value").asInt() : null,
                        payload.has("text") ? payload.path("text").asText("") : null);
                reply(id, p -> p.put("updated", true));
                broadcastToys(game);
                break;
            }
            case "toyRemove": {
                UUID game = toyGameOf(payload);
                TableToys.remove(game, payload.path("id").asText(null));
                reply(id, p -> p.put("removed", true));
                broadcastToys(game);
                break;
            }
            case "background": {
                UUID game = toyGameOf(payload);
                // a game that is gone has been counted
                if (tableOf(game) != null) Metrics.background(game, userName, payload.path("arena").asText(""), payload.path("view").asText(""));
                reply(id, p -> p.put("counted", true));
                break;
            }
            case "roomAsk": {
                UUID game = toyGameOf(payload);
                String arena = TableArenas.read(payload);
                TableArenas.ask(game, userName, arena, System.currentTimeMillis());
                java.util.Set<String> others = othersIn(game, userName);
                // alone with computers there is nobody to ask
                if (others.isEmpty()) moveTo(game, arena);
                else playersOf(game).filter(s -> !s.userName.equals(userName)).forEach(s -> s.send("roomAsk", p -> p.put("gameId", game.toString()).put("arena", arena).put("name", userName)));
                reply(id, p -> p.put("changed", others.isEmpty()));
                break;
            }
            case "roomAnswer": {
                UUID game = toyGameOf(payload);
                boolean yes = payload.path("yes").asBoolean(false);
                TableArenas.Ask ask = TableArenas.answer(game, userName, TableArenas.read(payload), yes, othersIn(game, null), System.currentTimeMillis());
                if (ask != null && yes) moveTo(game, ask.arena);
                else if (ask != null) playersOf(game).forEach(s -> s.send("roomRefused", p -> p.put("gameId", game.toString()).put("arena", ask.arena).put("from", ask.from).put("name", userName)));
                reply(id, p -> p.put("answered", true));
                break;
            }
            case "diceRoll": {
                UUID game = toyGameOf(payload);
                Dto.Toy die = TableToys.roll(game, payload.path("id").asText(null));
                reply(id, p -> p.put("value", die.value()));
                sayInChat(game, TableToys.rollMessage(die));
                broadcastToys(game);
                break;
            }
            case "simOpen": {
                UUID game = uuid(payload, "gameId");
                requireQuestion(game);
                closeSim();
                int worlds = Math.min(BotSim.MAX_WORLDS, Math.max(1, payload.path("worlds").asInt(4)));
                int maxNodes = Math.min(BotSim.MAX_NODES, Math.max(worlds, payload.path("maxNodes").asInt(400)));
                mage.game.Game running = runningGame(game);
                UUID me = running.getPlayers().values().stream().filter(p -> p.getName().equals(userName)).map(mage.players.Player::getId)
                        .findFirst().orElseThrow(() -> new IllegalArgumentException("You do not play in that game."));
                String tree = BotSim.open(running, me, worlds, maxNodes);
                simTree = tree;
                List<java.util.Map<String, Object>> roots = BotSim.roots(tree);
                reply(id, p -> {
                    p.put("treeId", tree);
                    p.put("playerId", me.toString());
                    p.set("roots", Json.MAPPER.valueToTree(roots));
                });
                break;
            }
            case "simExpand": {
                String tree = payload.path("treeId").asText("");
                if (!tree.equals(simTree)) throw new IllegalArgumentException("That tree is not open.");
                requireQuestion(awaiting);
                JsonNode nodes = payload.path("nodeIds");
                if (!nodes.isArray() || nodes.size() == 0 || nodes.size() > BotSim.MAX_EXPAND) {
                    throw new IllegalArgumentException("Give 1 to " + BotSim.MAX_EXPAND + " node ids.");
                }
                // distinct ids, expanded side by side on the simulation threads
                java.util.LinkedHashSet<String> ids = new java.util.LinkedHashSet<>();
                for (JsonNode n : nodes) ids.add(n.asText());
                long[] ms = new long[2];
                ObjectNode children = Json.MAPPER.valueToTree(BotSim.expandAll(tree, new ArrayList<>(ids), ms));
                reply(id, p -> {
                    p.set("children", children);
                    p.put("wallMs", ms[0]);
                    p.put("nodeMs", ms[1]);
                });
                break;
            }
            case "simClose":
                closeSim();
                reply(id, p -> p.put("closed", true));
                break;
            case "playerUUID":
                // a null value is valid: the trigger order dialog uses it to refresh the shown abilities
                server.sendPlayerUUID(uuid(payload, "gameId"), sessionId, payload.path("value").isNull() || !payload.has("value") ? null : uuid(payload, "value"));
                reply(id, p -> p.put("sent", true));
                break;
            case "playerBoolean":
                server.sendPlayerBoolean(uuid(payload, "gameId"), sessionId, payload.path("value").asBoolean());
                reply(id, p -> p.put("sent", true));
                break;
            case "playerInteger":
                server.sendPlayerInteger(uuid(payload, "gameId"), sessionId, payload.path("value").asInt());
                reply(id, p -> p.put("sent", true));
                break;
            case "playerString":
                server.sendPlayerString(uuid(payload, "gameId"), sessionId, payload.path("value").asText(""));
                reply(id, p -> p.put("sent", true));
                break;
            case "playerMana":
                server.sendPlayerManaType(uuid(payload, "gameId"), uuid(payload, "playerId"), sessionId,
                        ManaType.valueOf(payload.path("manaType").asText()));
                reply(id, p -> p.put("sent", true));
                break;
            case "playerAction": {
                if (payload.path("action").asText().startsWith("BOARD_LOAD_")) {
                    // the answer to a load request, see requestLoad
                    reply(id, p -> p.put("sent", answerLoad(uuid(payload, "gameId"), payload.path("data").asText(""),
                            payload.path("action").asText().equals("BOARD_LOAD_YES"))));
                    break;
                }
                PlayerAction action = PlayerAction.valueOf(payload.path("action").asText());
                UUID gameId = uuid(payload, "gameId");
                if (action.name().startsWith("CLIENT_")) {
                    // these are the Swing client's own, it answers a confirm dialog with a different server call
                    throw new IllegalArgumentException(action + " is not a server action, use matchQuit, gameWatchStop or CONCEDE");
                }
                Object data = actionData(action, payload.path("data"));
                if (action.name().startsWith("PASS_PRIORITY")) {
                    // The engine applies these straight away, without waiting for the player's response slot to
                    // open (HumanPlayer.skip). Sent right after a prompt arrives, one can land before the engine
                    // starts waiting and gets wiped, which leaves the game stuck. A person never clicks that fast,
                    // a script does, so give the engine a moment.
                    DELAYED.schedule(() -> {
                        try {
                            server.sendPlayerAction(action, gameId, sessionId, data);
                        } catch (Exception e) {
                            logger.warn("delayed " + action + " failed for session " + sessionId, e);
                        }
                    }, PASS_ACTION_DELAY_MS, TimeUnit.MILLISECONDS);
                } else {
                    server.sendPlayerAction(action, gameId, sessionId, data);
                }
                reply(id, p -> p.put("sent", true));
                break;
            }
            case "cheat":
                // runs the server's config/init.txt cheats for this player; the engine ignores it unless the server
                // was started in test mode (-Dxmage.testMode=true), which only the dev stack does
                server.cheatShow(uuid(payload, "gameId"), sessionId, uuid(payload, "playerId"));
                reply(id, p -> p.put("sent", true));
                break;
            case "boardSnapshots": {
                // saved boards of games a player of this game played in, see GameSnapshots
                java.util.Set<String> players = humans(runningGame(uuid(payload, "gameId")));
                if (!players.contains(userName)) {
                    throw new IllegalArgumentException("Only a player of this game can list its saved boards");
                }
                List<GameSnapshots.Saved> saved = GameSnapshots.list(players);
                reply(id, p -> p.set("games", Json.MAPPER.valueToTree(saved.stream().map(g -> java.util.Map.of(
                        "gameId", g.gameId, "players", g.players, "turns", g.turns, "active", g.active, "saved", g.saved, "timer", g.timer)).collect(java.util.stream.Collectors.toList()))));
                break;
            }
            case "myDeck": {
                // the deck I play this game with, after sideboarding; a deck list, never the library's order
                mage.game.Game game = runningGame(uuid(payload, "gameId"));
                UUID me = game.getPlayers().values().stream().filter(p -> p.getName().equals(userName)).map(mage.players.Player::getId)
                        .findFirst().orElseThrow(() -> new IllegalArgumentException("Only a player of this game can see their deck"));
                mage.game.match.MatchPlayer mine = runningMatch(game.getId()).getPlayer(me);
                if (mine == null || mine.getDeck() == null) throw new IllegalArgumentException("Your deck is not known for this game");
                List<Dto.Card> main = ViewMapper.deckCards(mine.getDeck().getMaindeckCards());
                List<Dto.Card> side = ViewMapper.deckCards(mine.getDeck().getSideboard());
                reply(id, p -> {
                    p.set("main", Json.MAPPER.valueToTree(main));
                    p.set("sideboard", Json.MAPPER.valueToTree(side));
                });
                break;
            }
            case "boardRestore": {
                reply(id, p -> p.put("restored", requestLoad(uuid(payload, "gameId"), uuid(payload, "fromGameId"), payload.path("turn").asInt())));
                break;
            }
            case "matchQuit":
                server.matchQuit(uuid(payload, "gameId"), sessionId);
                reply(id, p -> p.put("quit", true));
                break;

            // ---- chat ----
            case "chatFindByGame": {
                if (remote == null) requireMayWatch(uuid(payload, "gameId"));
                UUID chat = server.chatFindByGame(uuid(payload, "gameId"));
                reply(id, p -> p.put("chatId", chat == null ? null : chat.toString()));
                break;
            }
            case "chatFindByTable": {
                if (remote == null) requireMayWatch(managers.tableManager().getTable(uuid(payload, "tableId")), "");
                UUID chat = server.chatFindByTable(uuid(payload, "tableId"));
                reply(id, p -> p.put("chatId", chat == null ? null : chat.toString()));
                break;
            }
            case "chatJoin":
                server.chatJoin(uuid(payload, "chatId"), sessionId, userName);
                reply(id, p -> p.put("joined", true));
                break;
            case "chatSend":
                // the engine drops a longer line without a word
                String line = FeedbackSender.clip(payload.path("message").asText(""), mage.constants.Constants.MAX_CHAT_MESSAGE_SIZE, "message");
                Attempts.CHAT.attempt(player(), ip);
                server.chatSendMessage(uuid(payload, "chatId"), userName, line);
                reply(id, p -> p.put("sent", true));
                break;
            default:
                sendError(id, "unknown command: " + type);
        }
    }

    /** Sends the player's settings to the engine, null means the defaults. */
    private Dto.Settings applySettings(Dto.Settings requested) throws Exception {
        Dto.Settings settings = requested == null ? SettingsSupport.defaults() : requested;
        server.connectSetUserData(sessionId, SettingsSupport.toUserData(settings, userIdStr), "web", userIdStr);
        return settings;
    }

    /** A bot's seat at a new table: which bot ("" for any), how well it plays and its deck. */
    private record BotSeat(String kind, int skill, DeckCardLists deck) {
    }

    /** Hands the table's bot seats to free bots; with one of them not there in time the table is removed and the creator told. */
    private void inviteBots(UUID room, UUID tableId, List<BotSeat> wanted, String deckType, String gameType, String password, boolean autoStart) throws Exception {
        List<WebSession> invited = BotRegistry.BOTS.claimAll(wanted.stream().map(BotSeat::kind).toList());
        if (invited.isEmpty()) {
            server.tableRemove(sessionId, room, tableId);
            throw new IllegalArgumentException(NO_BOT);
        }
        // every seat is held before the first bot can sit down, or the table would start without the others
        invited.forEach(b -> BotRegistry.BOTS.hold(tableId, b, this, autoStart));
        for (int i = 0; i < invited.size(); i++) {
            BotSeat seat = wanted.get(i);
            String deckText = DeckSupport.export(seat.deck(), "dck");
            Metrics.botSkill(invited.get(i).userName, seat.skill());
            invited.get(i).send("botInvite", p -> {
                p.put("tableId", tableId.toString());
                p.put("gameType", gameType);
                p.put("deckType", deckType);
                p.put("deckText", deckText);
                p.put("skill", seat.skill());
                p.put("password", password);
                p.put("owner", userName);
            });
        }
        DELAYED.schedule(() -> {
            List<WebSession> late = BotRegistry.BOTS.drop(tableId);
            if (late.isEmpty()) return; // all joined
            late.forEach(BotRegistry.BOTS::release);
            try {
                server.tableRemove(sessionId, room, tableId);
            } catch (Exception e) {
                logger.warn("could not remove table " + tableId + " after its bot did not join", e);
            }
            send("botMissing", p -> {
                p.put("tableId", tableId.toString());
                p.put("message", "The bot did not join in time, so the table was removed.");
            });
        }, BOT_JOIN_MS, TimeUnit.MILLISECONDS);
    }

    /** Simulations need a bot with an unanswered question in this game. */
    private void requireQuestion(UUID game) {
        if (!bot) throw new IllegalArgumentException("Only bots can simulate.");
        if (game == null || !game.equals(awaiting)) {
            throw new IllegalArgumentException("Simulate only while the game waits for your answer.");
        }
    }

    private void closeSim() {
        String tree = simTree;
        simTree = null;
        BotSim.close(tree);
    }

    /** Called on the table's creator when the last of its invited bots sat down. */
    private void startForBot(UUID tableId) {
        try {
            server.matchStart(sessionId, mainRoom(), tableId);
        } catch (Exception e) {
            logger.warn("could not start table " + tableId + " after its bot joined", e);
        }
    }

    private static final List<String> AI_NAMES = List.of("Vorrik", "Ilsabet", "Grundle", "Maelis", "Tobbin", "Quenra", "Ostrik",
            "Zaradine", "Hollin", "Brakka", "Seraphel", "Dunmore", "Ysolde", "Korvath", "Nimbra", "Thadeus", "Wrenna", "Galdor");

    /** A made-up name for a computer, not taken by anyone seated at the table yet, picked at random. */
    private String aiName(UUID room, UUID tableId) throws MageException {
        TableView table = server.roomGetTableById(room, tableId);
        Set<String> taken = new HashSet<>();
        taken.add(userName);
        if (table != null) {
            table.getSeats().forEach(seat -> taken.add(seat.getPlayerName()));
        }
        List<String> free = new ArrayList<>(AI_NAMES);
        free.removeAll(taken);
        Collections.shuffle(free);
        return free.isEmpty() ? "Computer " + (taken.size() + 1) : free.get(0);
    }

    /** The original client's 1 to 10 skill, 4 by default: the mad computer thinks up to skill x 3 seconds a decision. */
    private static int aiSkill(JsonNode payload) {
        return Math.min(10, Math.max(1, payload.path("skill").asInt(4)));
    }

    private static <E extends Enum<E>> E option(JsonNode payload, String field, Class<E> type, E fallback) {
        String value = payload.path(field).asText("");
        return value.isEmpty() ? fallback : Enum.valueOf(type, value);
    }

    /**
     * Creates the table with the options of the Swing client's New Table dialog. `seats` lists the other seats
     * ("HUMAN", "COMPUTER_MAD"); computer seats are filled at once with `aiDeckText`, or
     * with the creator's deck. `vsAi` stays as the short form of one computer seat.
     */
    /** Plays the last table again with the people who sat there: the first to ask makes it, the others join it. */
    private void rematch(String id, JsonNode payload) throws Exception {
        UUID old = uuid(payload, "tableId");
        String deckText = payload.path("deckText").asText("");
        Rematches.Made made = Rematches.of(old, player());
        synchronized (made) {
            mage.game.Table next = made.next == null ? null : managers.tableManager().getTable(made.next);
            boolean open = next != null && next.getState() == mage.constants.TableState.WAITING;
            ObjectNode call = made.options.deepCopy();
            call.put("deckText", deckText);
            if (open) {
                call.put("tableId", made.next.toString());
                handle(id, "joinTable", call);
                // everyone said yes already: the last one in starts it, in the name of whoever asked first
                if (next.getState() == mage.constants.TableState.READY_TO_START) {
                    WebGateway.sessions.values().stream().filter(s -> s.remote == null && next.getControllerName().equals(s.userName)).findFirst().ifPresent(s -> s.startForBot(made.next));
                }
                return;
            }
            // whoever makes it may choose another room
            if (payload.hasNonNull("arena")) call.set("arena", payload.get("arena"));
            // and, when too few bots are free, the seats the page asked about
            if (payload.has("seats")) call.set("seats", payload.get("seats"));
            try {
                made.next = createTable(id, call);
            } catch (IllegalArgumentException e) {
                if (!NO_BOT.equals(e.getMessage()) || payload.has("seats")) throw e;
                reply(id, p -> p.set("seats", made.options.get("seats")));
                return;
            }
            // the bots first asked for: they may be free for the rematch after this one
            if (payload.has("seats")) Rematches.of(made.next, player()).options.set("seats", made.options.get("seats"));
        }
        UUID table = made.next;
        WebGateway.sessions.values().stream().filter(s -> s != this && s.remote == null && made.people.contains(s.userName)).forEach(s -> s.send("rematch", p -> {
            p.put("tableId", old.toString());
            p.put("name", userName);
            p.put("next", table.toString());
        }));
    }

    /** the look this player chose for their seat: ids from the page's lists, drawn by the page */
    private volatile String sleeve = "";
    private volatile String mat = "";
    private volatile String frame = "";
    private volatile long lastReaction;
    private volatile long lastPoint;
    private volatile long lastInvite;
    /** the life a gauntlet game starts with, set once at its first question; 0 for the game's own */
    private volatile int startLife;
    /** the puzzle whose board goes down in the game that starts next, null once it can */
    private volatile Puzzles.Puzzle setting;

    private static List<WebSession> named(String name) {
        return WebGateway.sessions.values().stream().filter(s -> s.remote == null && s.registered && name.equals(s.userName)).collect(java.util.stream.Collectors.toList());
    }

    private void replyFriends(String id) throws Exception {
        Dto.Friends list = FriendStore.of(account());
        reply(id, p -> p.set("friends", Json.MAPPER.valueToTree(list)));
    }

    /** The other side's list changed: their open pages get it. */
    private static void tellFriends(String name) throws Exception {
        List<WebSession> open = named(name);
        if (open.isEmpty()) return;
        Dto.Friends list = FriendStore.of(name);
        open.forEach(s -> s.send("friends", p -> p.set("friends", Json.MAPPER.valueToTree(list))));
    }

    /** The turn a table's game is on, 0 when none runs or the table is on another server. */
    private int turnOf(UUID tableId) {
        if (remote != null) return 0;
        try {
            return managers.tableManager().getTable(tableId).getMatch().getGame().getTurnNum();
        } catch (RuntimeException e) {
            return 0; // no such table here, or no game yet
        }
    }

    /**
     * Gives this player the life they kept from the last game of a gauntlet. The mulligan question comes after the
     * engine hands out the starting life, and the game waits for its answer, so nothing else changes life meanwhile.
     */
    private void keepLife(UUID gameId) {
        int life = startLife;
        try {
            Collection<mage.players.Player> players = runningGame(gameId).getPlayers().values();
            if (players.stream().filter(mage.players.Player::isHuman).count() > 1) {
                return; // a game against people, opened while the gauntlet's own game waits: its life is not theirs to bring
            }
            startLife = 0;
            players.stream().filter(p -> p.getName().equals(userName)).forEach(p -> p.initLife(life));
        } catch (RuntimeException e) {
            logger.warn("could not set the starting life of game " + gameId, e);
        }
    }

    /**
     * Answers the questions before a puzzle's board can go down, keep the hand, play first, pass until this player's own
     * main phase, so the page never sees them. False when the question is for the player.
     */
    private boolean setsBoard(ClientCallback call) {
        Puzzles.Puzzle puzzle = setting;
        UUID gameId = call.getObjectId();
        if (puzzle == null || gameId == null || call.getMethod().getType() != mage.interfaces.callback.ClientCallbackType.DIALOG) return false;
        mage.game.Game game = runningGame(gameId);
        if (humans(game).size() != 1 || !humans(game).contains(userName)) return false;
        GameSnapshots.loads.putIfAbsent(gameId, new GameSnapshots.Load(puzzle.lines(userName), List.of()));
        UUID me = game.getPlayers().values().stream().filter(p -> p.getName().equals(userName)).map(mage.players.Player::getId).findFirst().orElseThrow();
        boolean ask = call.getMethod() == mage.interfaces.callback.ClientCallbackMethod.GAME_ASK;
        boolean target = call.getMethod() == mage.interfaces.callback.ClientCallbackMethod.GAME_TARGET;
        if (call.getMethod() == mage.interfaces.callback.ClientCallbackMethod.GAME_SELECT && me.equals(game.getActivePlayerId())
                && game.getTurnStepType() == mage.constants.PhaseStep.PRECOMBAT_MAIN) {
            setting = null;
            return false;
        }
        // the engine opens the answer slot a moment after it asks, see PASS_PRIORITY
        DELAYED.schedule(() -> {
            try {
                if (target) server.sendPlayerUUID(gameId, sessionId, me);
                else server.sendPlayerBoolean(gameId, sessionId, !ask);
            } catch (Exception e) {
                logger.warn("could not set up a puzzle in game " + gameId, e);
            }
        }, 150, java.util.concurrent.TimeUnit.MILLISECONDS);
        return true;
    }

    /** how many reactions the page knows, REACTIONS in lib/reactions.ts */
    private static final int REACTIONS = 6;

    private static String lookId(JsonNode payload, String field) {
        String v = payload.path(field).asText("");
        if (!v.matches("[a-z]{0,20}")) throw new IllegalArgumentException("Unknown look.");
        return v;
    }

    private static void broadcastLooks(UUID gameId) {
        List<WebSession> here = WebGateway.sessions.values().stream().filter(s -> gameId.equals(s.inGame)).collect(java.util.stream.Collectors.toList());
        ObjectNode looks = Json.MAPPER.createObjectNode();
        here.stream().filter(s -> s.toyPlayer).forEach(s -> looks.putObject(s.userName).put("sleeve", s.sleeve).put("mat", s.mat).put("frame", s.frame));
        here.forEach(s -> s.send("looks", p -> {
            p.put("gameId", gameId.toString());
            p.set("looks", looks.deepCopy());
        }));
    }

    /** The table of a running match with computers or bots this player is still in, or null. */
    private mage.game.Table botGame() {
        return remote != null ? null : managers.tableManager().getTables().stream().filter(t -> !t.isTournament() && inBotGame(t.getMatch(), userName)).findFirst().orElse(null);
    }

    static boolean inBotGame(mage.game.match.Match match, String name) {
        mage.game.Game game = match == null ? null : match.getGame();
        if (game == null || match.hasEnded()) return false;
        // between two games of a match nobody is "in" one, but the match goes on
        return match.getPlayers().stream().anyMatch(p -> p.getName().equals(name) && !p.hasQuit() && (game.hasEnded() || p.getPlayer().isInGame()))
                && match.getPlayers().stream().anyMatch(p -> !p.getPlayer().isHuman() || BotRegistry.isBotName(p.getName()));
    }

    /** One table waiting for people per person: a second press on Open table must not make another. */
    private void requireNoOpenTable() {
        if (managers.tableManager().getTables().stream().anyMatch(t -> waitsFor(t, userName))) {
            throw new IllegalArgumentException("You already have an open table. Start or remove it first.");
        }
    }

    static boolean waitsFor(mage.game.Table table, String owner) {
        return !table.isTournament() && owner.equals(table.getControllerName())
                && (table.getState() == mage.constants.TableState.WAITING || table.getState() == mage.constants.TableState.READY_TO_START);
    }

    /** One game with bots per person: each costs the server as much as several games between people. */
    private void requireNoBotGame(UUID starting) {
        mage.game.Table running = botGame();
        // the engine starts a full table by itself, maybe just before its owner's press on Start comes in
        if (running != null && !running.getId().equals(starting)) throw new IllegalArgumentException("You already have a game with computer players. Go back to it, or concede it first.");
    }

    /**
     * Gives up the match and waits until the game has taken it in. The table that still holds the player, or null. The only game of a match
     * is conceded: leaving would count as quitting, which the player list and the quit limit of tables hold against the player.
     */
    private mage.game.Table concede(mage.game.Table table) throws InterruptedException {
        mage.game.match.Match match = table.getMatch();
        UUID user = managers.userManager().getUserByName(userName).map(mage.server.User::getId).orElse(null);
        mage.game.Table still = table;
        if (match.getOptions().getWinsNeeded() == 1 && !match.getGame().hasEnded()) {
            managers.gameManager().sendPlayerAction(PlayerAction.CONCEDE, match.getGame().getId(), user, null);
            still = waitForNoBotGame();
        }
        if (still == null) return null;
        // a match of several games, or a game that has not begun
        managers.tableManager().leaveTable(user, table.getId());
        return waitForNoBotGame();
    }

    private mage.game.Table waitForNoBotGame() throws InterruptedException {
        mage.game.Table still = botGame();
        for (int i = 0; i < 25 && still != null; i++) {
            Thread.sleep(200);
            still = botGame();
        }
        return still;
    }

    /** A table's name as its creator wrote it, for everyone's list: one line of plain text, 60 characters at most. */
    static String tableName(String asked, String userName) {
        String name = asked.replaceAll("\\s+", " ").replaceAll("[\\p{C}<>]", "").strip();
        if (name.isEmpty()) return userName + "'s table";
        return name.codePointCount(0, name.length()) <= 60 ? name : name.substring(0, name.offsetByCodePoints(0, 60)).strip();
    }

    /** Before its game only: after it, the records tell the match by its name. */
    static void rename(mage.game.Table table, String name) {
        if (table.getState() != mage.constants.TableState.WAITING && table.getState() != mage.constants.TableState.READY_TO_START) {
            throw new IllegalArgumentException("The game has started, the table keeps its name.");
        }
        // shortcut: the engine has no setters for these two, use them if upstream adds any
        GameSnapshots.setField(table, "name", name);
        if (table.getMatch() != null) GameSnapshots.setField(table.getMatch().getOptions(), "name", name);
        Rematches.renamed(table.getId(), name);
    }

    private UUID createTable(String id, JsonNode payload) throws Exception {
        String gameType = payload.path("gameType").asText("Two Player Duel");
        String deckType = payload.path("deckType").asText("Constructed - Freeform");
        if (gameType.contains("Tiny Leaders") && !deckType.contains("Tiny Leaders")) {
            // without the leader these rules ask for, the engine stops the game at its start
            throw new IllegalArgumentException("Tiny Leaders is played with the Tiny Leaders deck rules.");
        }
        DeckCardLists deck = deckOrFail(payload.path("deckText").asText(""));
        requireValid(deck, deckType, "Your deck");
        // the brackets this table allows, for every deck at it, this one first
        List<Integer> allowed = remote == null && isCommanderType(deckType) ? TableBrackets.read(payload) : null;
        TableBrackets.check(allowed, deck, "Your deck");
        if (remote == null) DeckSupport.useTokenPrints(userName, payload.path("deckText").asText(""), tokenArt());

        List<PlayerType> others = new ArrayList<>();
        // a seat is a kind ("HUMAN", "COMPUTER_MAD") or, for a computer with its own settings, {type, skill, deck}
        List<JsonNode> seatOptions = new ArrayList<>();
        // the seats for outside bots, and the kind each asks for
        List<JsonNode> botSeats = new ArrayList<>();
        List<String> botKinds = new ArrayList<>();
        if (payload.has("seats")) {
            // checked before any seat is made: each computer seat builds a player and a deck
            // (this server's own list: asking for the server state waits a second by design)
            int maxPlayers = (remote == null ? mage.server.game.GameFactory.instance.getGameTypes() : server.getServerState().getGameTypes()).stream().filter(g -> g.getName().equals(gameType))
                    .mapToInt(mage.view.GameTypeView::getMaxPlayers).findFirst().orElse(2);
            if (payload.get("seats").size() + 1 > maxPlayers) {
                throw new IllegalArgumentException("This game type takes at most " + maxPlayers + " players.");
            }
            for (JsonNode seat : payload.get("seats")) {
                String kind = seat.isObject() ? seat.path("type").asText("COMPUTER_MAD") : seat.asText();
                if ("BOT".equals(kind) || kind.startsWith("BOT:")) {
                    // an outside bot, any or the one named ("BOT:Oxide"): a person's seat for the engine, filled when the bot accepts the invite
                    if (remote != null) throw new IllegalArgumentException("Bots only play on this server.");
                    botKinds.add(kind.substring(Math.min(4, kind.length())));
                    botSeats.add(seat.isObject() ? seat : Json.MAPPER.createObjectNode());
                    others.add(PlayerType.HUMAN);
                    seatOptions.add(null);
                    continue;
                }
                others.add("HUMAN".equals(kind) ? PlayerType.HUMAN : PlayerType.COMPUTER_MAD); // also for a saved setup with Monte Carlo, see serverState
                seatOptions.add(seat.isObject() ? seat : null);
            }
        } else {
            others.add(payload.path("vsAi").asBoolean(false) ? PlayerType.COMPUTER_MAD : PlayerType.HUMAN);
        }

        if (botSeats.size() > MAX_BOTS_AT_TABLE) throw new IllegalArgumentException("A table can have at most " + MAX_BOTS_AT_TABLE + " bots such as Oxide. Take the computer for the other seats.");
        if (!BotRegistry.BOTS.free(botKinds)) throw new IllegalArgumentException(NO_BOT);

        if (remote == null) {
            // the bots' seats are people's seats for the engine
            if (others.stream().filter(t -> t == PlayerType.HUMAN).count() > botSeats.size()) requireNoOpenTable();
            // shortcut: a table still waiting for its bots does not count, so two made in the same moment both start
            if (!botSeats.isEmpty() || ServerLimits.computers(others.stream()) > 0) requireNoBotGame(null);
            // shortcut: two tables made in the same instant can both pass, a few over is fine
            ServerLimits.checkComputers(managers, ServerLimits.computers(others.stream()) + botSeats.size());
            ServerLimits.checkGames(managers, null);
        }

        MatchOptions options = new MatchOptions(tableName(payload.path("name").asText(), userName), gameType, false);
        options.getPlayerTypes().add(PlayerType.HUMAN);
        options.getPlayerTypes().addAll(others);
        options.setDeckType(deckType);
        // every table has a clock, 120 minutes at most: a game without one could stall a seat for good
        MatchTimeLimit timeLimit = option(payload, "timeLimit", MatchTimeLimit.class, MatchTimeLimit.MIN_120);
        options.setMatchTimeLimit(timeLimit == MatchTimeLimit.NONE ? MatchTimeLimit.MIN_120 : timeLimit);
        options.setMatchBufferTime(option(payload, "bufferTime", MatchBufferTime.class, MatchBufferTime.NONE));
        options.setAttackOption(option(payload, "attackOption", MultiplayerAttackOption.class, MultiplayerAttackOption.LEFT));
        options.setRange(option(payload, "range", RangeOfInfluence.class, RangeOfInfluence.ALL));
        options.setSkillLevel(option(payload, "skillLevel", SkillLevel.class, SkillLevel.CASUAL));
        options.setMullgianType(option(payload, "mulligan", mage.game.mulligan.MulliganType.class, mage.game.mulligan.MulliganType.GAME_DEFAULT));
        options.setFreeMulligans(payload.path("freeMulligans").asInt(0));
        options.setWinsNeeded(payload.path("winsNeeded").asInt(1));
        options.setRollbackTurnsAllowed(payload.path("rollbacks").asBoolean(true));
        options.setSpectatorsAllowed(payload.path("spectators").asBoolean(true));
        options.setRated(payload.path("rated").asBoolean(false));
        options.setPassword(payload.path("password").asText(""));
        options.setQuitRatio(payload.path("quitRatio").asInt(100));
        options.setMinimumRating(payload.path("minRating").asInt(0));
        options.setEdhPowerLevel(payload.path("edhPowerLevel").asInt(100));
        options.setLimited(deckType.startsWith("Limited") || deckType.startsWith("Variant Magic - Freeform Unlimited Commander"));

        UUID room = mainRoom();
        TableView table;
        try {
            table = server.roomCreateTable(sessionId, room, options);
        } catch (Exception e) {
            throw new IllegalStateException(e.getMessage() == null ? "The server refused to create the table" : e.getMessage()
                    + ". You may already have two tables that have not started, remove one and try again.");
        }
        if (table == null) {
            throw new IllegalStateException("The server refused to create the table. Your session may have expired, reload the page and sign in again.");
        }
        TableBrackets.set(table.getTableId(), allowed);
        TableArenas.set(table.getTableId(), TableArenas.read(payload));
        if (remote == null) Rematches.made(table.getTableId(), ((ObjectNode) payload).deepCopy(), userName);
        boolean joined = server.roomJoinTable(sessionId, room, table.getTableId(), userName, PlayerType.HUMAN, 1, DeckSupport.forType(deck, deckType), options.getPassword());
        // which seat the server refused, for the message
        String refused = joined ? "a computer's" : "your";
        if (remote == null && isCommanderType(deckType) && !deck.getSideboard().isEmpty()) Rematches.playing(table.getTableId(), deck.getSideboard().get(0).getCardName());
        String aiText = payload.path("aiDeckText").asText("");
        for (int i = 0; i < others.size(); i++) {
            PlayerType type = others.get(i);
            if (!joined || type == PlayerType.HUMAN) {
                continue;
            }
            JsonNode own = i < seatOptions.size() ? seatOptions.get(i) : null;
            DeckCardLists aiDeck;
            try {
                if (own != null && own.has("deck")) {
                    aiDeck = seatDeck(own.get("deck"), deckType, deck, allowed);
                } else {
                    aiDeck = payload.path("aiRandom").asBoolean(false) ? randomDeck(deckType, allowed) : aiText.isEmpty() ? deck : deckOrFail(aiText);
                    if (!aiText.isEmpty()) {
                        requireValid(aiDeck, deckType, "The computer's deck");
                    }
                }
                TableBrackets.check(allowed, aiDeck, "The computer's deck");
            } catch (Exception e) {
                server.tableRemove(sessionId, room, table.getTableId());
                throw e;
            }
            int skill = own != null && own.has("skill") ? aiSkill(own) : aiSkill(payload);
            joined = server.roomJoinTable(sessionId, room, table.getTableId(), aiName(room, table.getTableId()), type, skill, DeckSupport.forType(aiDeck, deckType), "");
        }
        if (!joined) {
            server.tableRemove(sessionId, room, table.getTableId());
            throw new IllegalStateException("The table could not be filled: the server refused " + refused + " seat"
                    + (remote != null ? " (" + remote.host() + " may not allow computer players, or knows a card of the deck under another printing)" : ", its deck for " + deckType) + ".");
        }
        if (!botSeats.isEmpty()) {
            List<BotSeat> wanted = new ArrayList<>();
            try {
                for (int i = 0; i < botSeats.size(); i++) {
                    JsonNode seat = botSeats.get(i);
                    DeckCardLists botDeck = seat.has("deck") ? seatDeck(seat.get("deck"), deckType, deck, allowed)
                            : payload.path("aiRandom").asBoolean(false) ? randomDeck(deckType, allowed) : aiText.isEmpty() ? deck : deckOrFail(aiText);
                    TableBrackets.check(allowed, botDeck, "The bot's deck");
                    wanted.add(new BotSeat(botKinds.get(i), Math.min(10, Math.max(1, seat.path("skill").asInt(payload.path("skill").asInt(4)))), botDeck));
                }
            } catch (Exception e) {
                server.tableRemove(sessionId, room, table.getTableId());
                throw e;
            }
            // with no seat open for a person the table starts as soon as the bots sit
            boolean noPeople = others.stream().filter(t -> t == PlayerType.HUMAN).count() == botSeats.size();
            inviteBots(room, table.getTableId(), wanted, deckType, gameType, options.getPassword(), noPeople);
        } else if (others.stream().noneMatch(t -> t == PlayerType.HUMAN)) {
            // a table of only computers is full, so there is nobody to wait for
            startLife = remote == null ? Math.max(0, Math.min(200, payload.path("life").asInt(0))) : 0;
            setting = remote == null && payload.has("puzzle") ? Puzzles.of(payload.path("puzzle").asText()) : null;
            server.matchStart(sessionId, room, table.getTableId());
        }
        boolean ok = joined;
        TableView fresh = server.roomGetTableById(room, table.getTableId());
        reply(id, p -> {
            p.put("joined", ok);
            p.set("table", Json.MAPPER.valueToTree(ViewMapper.table(fresh == null ? table : fresh, options.getName(), true, 0)));
        });
        return table.getTableId();
    }

    /** Extra data some actions carry: an ability id, or an ability's rule text for the trigger auto-order actions. */
    private static Object actionData(PlayerAction action, JsonNode data) {
        if (data == null || data.isMissingNode() || data.isNull()) {
            return null;
        }
        switch (action) {
            case TRIGGER_AUTO_ORDER_ABILITY_FIRST:
            case TRIGGER_AUTO_ORDER_ABILITY_LAST:
                return UUID.fromString(data.asText());
            case TRIGGER_AUTO_ORDER_NAME_FIRST:
            case TRIGGER_AUTO_ORDER_NAME_LAST:
                return data.asText();
            case ROLLBACK_TURNS:
                return data.asInt();
            case REQUEST_PERMISSION_TO_SEE_HAND_CARDS:
            case ADD_PERMISSION_TO_SEE_HAND_CARDS:
            case VIEW_LIMITED_DECK:
            case VIEW_SIDEBOARD:
                return UUID.fromString(data.asText());
            default:
                return data.isNumber() ? (Object) data.asInt() : data.asText();
        }
    }

    /** Whether this user has a seat in the running game. */
    private boolean playsIn(UUID gameId) {
        try {
            return runningGame(gameId).getPlayers().values().stream().anyMatch(p -> p.getName().equals(userName));
        } catch (IllegalArgumentException e) {
            return false;
        }
    }

    private void enterToys(UUID gameId, boolean player) {
        if (inGame != null && !inGame.equals(gameId)) {
            leaveToys();
        }
        inGame = gameId;
        toyPlayer = player;
        // a game that is gone has been counted
        if (player && !bot && remote == null && tableOf(gameId) != null) Metrics.device(gameId, userName, page);
        sendToys(TableToys.of(gameId));
        broadcastLooks(gameId);
        String arena = TableArenas.of(tableOf(gameId));
        send("arena", p -> p.put("gameId", gameId.toString()).put("arena", arena));
    }

    /** The table of a game on this server, else null. */
    private UUID tableOf(UUID gameId) {
        mage.server.game.GameController game = remote != null ? null : managers.gameManager().getGameController().get(gameId);
        return game == null ? null : game.getTableId();
    }

    /** The people who play a game on this page right now. */
    private static java.util.stream.Stream<WebSession> playersOf(UUID gameId) {
        return WebGateway.sessions.values().stream().filter(s -> gameId.equals(s.inGame) && s.toyPlayer && !s.bot);
    }

    /** Who has to agree to another room: all of them but the one who asks. */
    private static java.util.Set<String> othersIn(UUID gameId, String from) {
        String asker = from != null ? from : TableArenas.asker(gameId);
        return playersOf(gameId).map(s -> s.userName).filter(n -> !n.equals(asker)).collect(java.util.stream.Collectors.toSet());
    }

    /** The whole table goes to another room, and stays there for the next games of its match. */
    private void moveTo(UUID gameId, String arena) {
        UUID table = tableOf(gameId);
        if (table != null) {
            TableArenas.set(table, arena);
            Metrics.moved(gameId, arena);
        }
        TableArenas.over(gameId);
        WebGateway.sessions.values().stream().filter(s -> gameId.equals(s.inGame)).forEach(s -> s.send("arena", p -> p.put("gameId", gameId.toString()).put("arena", arena)));
    }

    private void leaveToys() {
        UUID game = inGame;
        inGame = null;
        if (game != null) {
            boolean used = WebGateway.sessions.values().stream().anyMatch(s -> game.equals(s.inGame));
            TableToys.forgetUnless(game, used);
            if (!used) TableArenas.over(game);
        }
    }

    /** The game a toy command is for. It must be the game this session plays in: spectators only see the toys. */
    private UUID toyGameOf(JsonNode payload) {
        UUID game = uuid(payload, "gameId");
        if (!game.equals(inGame) || !toyPlayer) {
            throw new IllegalArgumentException("Only the players of this game can change its table toys");
        }
        return game;
    }

    private static void broadcastToys(UUID gameId) {
        Dto.Toys toys = TableToys.of(gameId);
        WebGateway.sessions.values().stream().filter(s -> gameId.equals(s.inGame)).forEach(s -> s.sendToys(toys));
    }

    private record BoardLoaded(boolean ok, String message) implements java.io.Serializable {
    }

    /**
     * Tells everyone on the web client who plays or watches the game that a saved board was put down, or failed to. It goes
     * through the engine's queue: sent straight away it could overtake the views of that board, which wait there.
     */
    static void tellBoardLoaded(UUID gameId, boolean ok, String message) {
        WebGateway.sessions.values().stream().filter(s -> gameId.equals(s.inGame)).forEach(s -> s.managers.sessionManager().getSession(s.sessionId)
                .ifPresent(session -> session.fireCallback(new ClientCallback(mage.interfaces.callback.ClientCallbackMethod.SHOW_USERMESSAGE, gameId, new BoardLoaded(ok, message), false))));
    }

    private void sendToys(Dto.Toys toys) {
        send("toys", p -> p.setAll((ObjectNode) Json.MAPPER.valueToTree(toys)));
    }

    private void sayInChat(UUID gameId, String message) {
        try {
            UUID chat = server.chatFindByGame(gameId);
            if (chat != null) {
                server.chatSendMessage(chat, userName, message);
            }
        } catch (Exception e) {
            logger.warn("could not post a dice roll to the game chat", e);
        }
    }

    private UUID mainRoom() throws Exception {
        if (mainRoomId == null) {
            mainRoomId = server.serverGetMainRoomId();
        }
        return mainRoomId;
    }

    /** "day" or "night" once a card has made it either, else null (also for a callback that is not about a running game) */
    private String dayNight(UUID gameId) {
        mage.server.game.GameController controller = gameId == null ? null : managers.gameManager().getGameController().get(gameId);
        mage.game.Table table = controller == null ? null : managers.tableManager().getTable(controller.getTableId());
        mage.game.Game game = table == null || table.getMatch() == null ? null : table.getMatch().getGame();
        return game == null || !game.hasDayNight() ? null : game.checkDayNight(true) ? "day" : "night";
    }

    /** tables whose password this connection gave to watch, so the game it then opens needs no second one */
    private final Set<UUID> watchPasswords = java.util.concurrent.ConcurrentHashMap.newKeySet();

    /**
     * The engine lets anyone watch. Its owner and players always may; others only when spectators are allowed, and with
     * the password when the table has one.
     */
    private void requireMayWatch(mage.game.Table table, String password) throws mage.MageException {
        mage.game.match.Match match = table == null ? null : table.getMatch();
        if (match == null || server.tableIsOwner(sessionId, table.getRoomId(), table.getId())
                || match.getPlayers().stream().anyMatch(p -> p.getName().equals(userName))) {
            return;
        }
        if (!match.getOptions().isSpectatorsAllowed()) {
            throw new IllegalArgumentException("This table does not take watchers.");
        }
        String needed = match.getOptions().getPassword();
        if (needed == null || needed.isEmpty() || watchPasswords.contains(table.getId())) {
            return;
        }
        if (!needed.equals(password)) {
            throw new IllegalArgumentException(password.isEmpty() ? "This table needs a password." : "Wrong password for this table.");
        }
        watchPasswords.add(table.getId());
    }

    private void requireMayWatch(UUID gameId) throws mage.MageException {
        mage.server.game.GameController watched = managers.gameManager().getGameController().get(gameId);
        requireMayWatch(watched == null ? null : managers.tableManager().getTable(watched.getTableId()), "");
    }

    private mage.game.Game runningGame(UUID gameId) {
        return runningMatch(gameId).getGame();
    }

    private mage.game.match.Match runningMatch(UUID gameId) {
        // a remote sign-in's name was never proven here, so it must not match a player of this server's games
        if (remote != null) {
            throw new IllegalArgumentException("That game is not running");
        }
        mage.server.game.GameController controller = managers.gameManager().getGameController().get(gameId);
        mage.game.Table table = controller == null ? null : managers.tableManager().getTable(controller.getTableId());
        mage.game.match.Match match = table == null ? null : table.getMatch();
        mage.game.Game game = match == null ? null : match.getGame();
        if (game == null || game.hasEnded()) {
            throw new IllegalArgumentException("That game is not running");
        }
        return match;
    }

    /** the people still playing the game, they are the ones who must agree to a load */
    private static java.util.Set<String> humans(mage.game.Game game) {
        return game.getPlayers().values().stream().filter(p -> p.isHuman() && p.isInGame())
                .map(mage.players.Player::getName).collect(java.util.stream.Collectors.toSet());
    }

    /**
     * Asks the other players to agree to put a saved board into the running game. Any player of the game may ask, the
     * asker counts as agreeing, and GameSnapshots puts the board down once everyone has.
     */
    private String requestLoad(UUID gameId, UUID fromGameId, int turn) throws Exception {
        mage.game.Game game = runningGame(gameId);
        java.util.Set<String> humans = humans(game);
        if (!humans.contains(userName)) {
            throw new IllegalArgumentException("Only a player of this game can load a saved board");
        }
        if (GameSnapshots.list(humans).stream().noneMatch(g -> g.gameId.equals(fromGameId.toString()))) {
            throw new IllegalArgumentException("No player of this game played in that saved game");
        }
        List<String> lines = GameSnapshots.open(GameSnapshots.file(fromGameId, turn));
        java.util.Set<String> waiting = new java.util.TreeSet<>(humans);
        waiting.remove(userName);
        List<WebSession> askees = WebGateway.sessions.values().stream().filter(s -> s.remote == null && waiting.contains(s.userName)).collect(java.util.stream.Collectors.toList());
        for (String name : waiting) {
            if (askees.stream().noneMatch(s -> s.userName.equals(name))) {
                throw new IllegalArgumentException(name + " is not on the web client, so cannot be asked to agree");
            }
        }
        GameSnapshots.Load load = new GameSnapshots.Load(lines, waiting);
        // a newer request replaces one nobody finished answering
        GameSnapshots.loads.put(gameId, load);
        String what = "the saved board of " + GameSnapshots.describe(lines);
        game.informPlayers(userName + " asks to load " + what
                + (waiting.isEmpty() ? "" : ". Waiting for " + String.join(", ", waiting) + " to agree"));
        Dto.UserRequest question = new Dto.UserRequest("Load a saved board",
                userName + " wants to replace this game's board with " + what + ". It loads only if every player agrees."
                        + GameSnapshots.timerNote(game, lines),
                load.nonce, userName, gameId.toString(), "", "",
                List.of(new Dto.RequestButton("Load it", "BOARD_LOAD_YES"), new Dto.RequestButton("No", "BOARD_LOAD_NO")));
        for (WebSession s : askees) {
            s.send("USER_REQUEST_DIALOG", p -> p.setAll((ObjectNode) Json.MAPPER.valueToTree(question)));
        }
        return waiting.isEmpty()
                ? "Loading " + what + " after the mulligans, the next time a player has priority in a first main phase with an empty stack"
                : "Asked " + String.join(", ", waiting) + " to agree to load " + what;
    }

    private boolean answerLoad(UUID gameId, String nonce, boolean yes) {
        GameSnapshots.Load load = GameSnapshots.loads.get(gameId);
        if (load == null || !load.nonce.equals(nonce) || !load.waiting.remove(userName)) {
            throw new IllegalArgumentException("That load request is over");
        }
        mage.game.Game game = runningGame(gameId);
        if (!yes) {
            GameSnapshots.loads.remove(gameId, load);
            game.informPlayers(userName + " said no, the saved board is not loaded");
        } else {
            game.informPlayers(userName + " agreed to load the saved board" + (load.waiting.isEmpty()
                    ? ". It loads after the mulligans, the next time a player has priority in a first main phase with an empty stack"
                    : ". Waiting for " + String.join(", ", load.waiting)));
        }
        return true;
    }

    private static UUID uuid(JsonNode payload, String field) {
        String value = payload.path(field).asText("");
        try {
            return UUID.fromString(value);
        } catch (IllegalArgumentException e) {
            throw new IllegalArgumentException("'" + field + "' must be a UUID");
        }
    }

    private static List<Dto.DeckEntry> entries(JsonNode payload, String field) throws Exception {
        List<Dto.DeckEntry> out = new ArrayList<>();
        if (payload.path(field).size() > 500) {
            throw new IllegalArgumentException("A deck part has at most 500 different cards.");
        }
        for (JsonNode e : payload.path(field)) {
            Dto.DeckEntry entry = Json.read(e, Dto.DeckEntry.class);
            if (entry.name() == null || entry.name().isBlank()) {
                throw new IllegalArgumentException("A card in the deck has no name.");
            }
            out.add(entry);
        }
        return out;
    }

    private static void requireValid(DeckCardLists lists, String deckType, String who) {
        List<String> errors = new ArrayList<>();
        if (!DeckSupport.validate(lists, deckType, errors)) {
            String first = errors.stream().limit(3).collect(java.util.stream.Collectors.joining("; "));
            throw new IllegalArgumentException(who + " is not valid for " + deckType + (first.isEmpty() ? "" : ": " + first));
        }
    }

    /** A random legal deck for a computer seat, a singleton deck with a commander for the commander formats. */
    static Dto.Bracket bracketOf(Brackets.Result r) {
        return new Dto.Bracket(r.bracket(), r.why(), r.gameChangers(), r.landDenial(), r.extraTurns());
    }

    private static boolean isCommanderType(String deckType) {
        return deckType.contains("Commander") || deckType.contains("Brawl") || deckType.contains("Oathbreaker");
    }

    /**
     * A computer seat's deck from its `deck` object: source "same" (the creator's deck), "text" (a list the page sent),
     * "random" or "precon", with a bracket (0 any, 1 to 5, -1 the creator's deck's bracket) and colours for the last two.
     */
    private static DeckCardLists seatDeck(JsonNode seat, String deckType, DeckCardLists mine, List<Integer> allowed) throws Exception {
        String source = seat.path("source").asText("random");
        if ("same".equals(source)) return mine;
        if ("text".equals(source)) {
            DeckCardLists lists = deckOrFail(seat.path("text").asText(""));
            requireValid(lists, deckType, "A computer's deck");
            return lists;
        }
        if ("sealed".equals(source)) return Sealed.build(Sealed.open(seat.path("set").asText("")));
        // the brackets are for Commander decks: the other formats have their own ready-made ones
        if (!isCommanderType(deckType) || deckType.contains("Brawl") || deckType.contains("Oathbreaker")) {
            return BotDecks.make(deckType, source, 0, seat.path("colors").asText("")).lists();
        }
        int bracket = seat.path("bracket").asInt(0);
        if (bracket < 0) bracket = Brackets.classify(mage.cards.decks.Deck.load(mine, false, false)).bracket();
        bracket = TableBrackets.forComputer(allowed, bracket);
        return BotDecks.make(deckType, "precon".equals(source) ? "precon" : "random", bracket, seat.path("colors").asText("")).lists();
    }

    /** A random deck for a computer at a table with a bracket rule: made at a bracket the rule allows. */
    private static DeckCardLists randomDeck(String deckType, List<Integer> allowed) throws java.io.IOException {
        if (allowed == null) return randomDeck(deckType);
        return BotDecks.make(deckType, "random", TableBrackets.forComputer(allowed, 0), "").lists();
    }

    /** Commander and the Highlander formats are singleton and 100 cards, except the Australian one and Brawl with 60 and Tiny Leaders with 50. */
    static Dto.GenOptions randomOptions(String deckType, String colors) {
        boolean tiny = deckType.contains("Tiny Leaders");
        boolean commander = isCommanderType(deckType) || tiny;
        boolean singleton = commander || deckType.contains("Highlander");
        int size = tiny ? 50 : singleton && !deckType.contains("Australian") && !deckType.contains("Brawl") ? 100 : 60;
        return new Dto.GenOptions(colors.isEmpty() ? "XX" : colors, "type:" + deckType, size, singleton, false, false, false, commander, false, 38, 21, 41, "default");
    }

    static DeckCardLists randomDeck(String deckType) throws java.io.IOException {
        return randomDeck(deckType, "");
    }

    /** The basic lands of a Momir Basic deck, as many of each colour; without a choice of all five. */
    static String momirLands(String colors) {
        String of = colors.isEmpty() ? "WUBRG" : colors;
        return of.chars().mapToObj(c -> 60 / of.length() + " " + List.of("Plains", "Island", "Swamp", "Mountain", "Forest").get("WUBRG".indexOf(c)))
                .collect(java.util.stream.Collectors.joining("\n"));
    }

    /** @param colors letters of WUBRG, each once; empty for two at random */
    static DeckCardLists randomDeck(String deckType, String colors) throws java.io.IOException {
        // Momir Basic is played with these and nothing else
        if (deckType.contains("Momir")) return DeckSupport.parse(momirLands(colors), "", new ArrayList<>());
        // no generator for a planeswalker with its signature spell: a ready-made one, with one of the colours
        if (deckType.contains("Oathbreaker")) {
            List<BotDecks.Starter> made = BotDecks.ready(deckType).stream().filter(s -> colors.isEmpty() || s.colors().chars().anyMatch(c -> colors.indexOf(c) >= 0)).toList();
            if (!made.isEmpty()) return made.get(java.util.concurrent.ThreadLocalRandom.current().nextInt(made.size())).lists();
        }
        Dto.GenOptions options = randomOptions(deckType, colors);
        Set<String> refused = new HashSet<>();
        for (int attempt = 0; attempt < 5; attempt++) {
            Dto.GeneratedDeck made = RandomDeck.generate(options, refused);
            DeckCardLists lists = DeckSupport.fromEntries(made.main(), made.sideboard());
            List<String> problems = new ArrayList<>();
            if (DeckSupport.validate(lists, deckType, problems)) {
                ImageProxy.warm(lists);
                return lists;
            }
            // banned and restricted cards: not again
            java.util.stream.Stream.concat(made.main().stream(), made.sideboard().stream()).map(Dto.DeckEntry::name)
                    .filter(name -> problems.stream().anyMatch(p -> p.startsWith(name + ": "))).forEach(refused::add);
        }
        throw new IllegalStateException("Could not make a random deck that is legal for " + deckType + ", pick a deck for the computer.");
    }

    /** Seats a computer at the player's own table; a seat opened for a person is handed over when none waits for a computer. */
    private boolean fillSeat(UUID tableId, PlayerType kind, int skill, DeckCardLists deck) throws Exception {
        mage.game.Table table = managers.tableManager().getTable(tableId);
        if (table == null || !server.tableIsOwner(sessionId, mainRoom(), tableId)) {
            throw new IllegalArgumentException("Only the table's owner can add a computer.");
        }
        if (!BotRegistry.BOTS.mayJoin(tableId, this)) {
            throw new IllegalArgumentException("That seat is held for a bot.");
        }
        // the engine removes the table when its owner brings an illegal deck, so it is refused here first
        requireValid(deck, table.getDeckType(), "The computer's deck");
        String name = aiName(mainRoom(), tableId);
        // joins lock the controller too: nobody takes the seat between the look and the change
        synchronized (managers.tableManager().getController(tableId).orElseThrow(() -> new IllegalArgumentException("That table is gone."))) {
            mage.game.Seat given = table.getNextAvailableSeat(kind) == null ? java.util.Arrays.stream(table.getSeats())
                    .filter(s -> s.getPlayer() == null).findFirst().orElse(null) : null;
            PlayerType before = given == null ? null : given.getPlayerType();
            if (given != null) given.setPlayerType(kind);
            boolean ok = false;
            try {
                ok = server.roomJoinTable(sessionId, mainRoom(), tableId, name, kind, skill, DeckSupport.forType(deck, table.getDeckType()), "");
            } finally {
                if (!ok && given != null) given.setPlayerType(before);
            }
            return ok;
        }
    }

    /** See DeckSupport.forType; a table of another server keeps the deck as it is. */
    private DeckCardLists forTable(UUID tableId, DeckCardLists deck) {
        mage.game.Table table = remote == null ? managers.tableManager().getTable(tableId) : null;
        return table == null ? deck : DeckSupport.forType(deck, table.getDeckType());
    }

    /** Between the games of a match the page sends cards only: the name, a Tiny Leaders deck's leader, stays the one it had. */
    private void keepDeckName(UUID tableId, DeckCardLists lists) {
        mage.game.Table table = remote == null ? managers.tableManager().getTable(tableId) : null;
        if (table == null || table.getMatch() == null) return;
        table.getMatch().getPlayers().stream().filter(p -> p.getName().equals(userName) && p.getDeck() != null).findFirst()
                .ifPresent(p -> lists.setName(p.getDeck().getName()));
    }

    private static DeckCardLists deckOrFail(String text) throws Exception {
        if (text.trim().isEmpty()) {
            throw new IllegalArgumentException("A decklist is required");
        }
        List<String> errors = new ArrayList<>();
        DeckCardLists lists = DeckSupport.parse(text, errors);
        if (lists.getCards().isEmpty()) {
            throw new IllegalArgumentException("The decklist has no cards" + (errors.isEmpty() ? "" : ": " + errors.get(0)));
        }
        // a deck read from text is on its way to a table: start fetching its pictures
        ImageProxy.warm(lists);
        return lists;
    }

    private void sendCallback(ClientCallback call) {
        if (bot && call.getMethod().getType() == mage.interfaces.callback.ClientCallbackType.DIALOG && call.getObjectId() != null) {
            closeSim();
            awaiting = call.getObjectId();
        }
        if (startLife > 0 && call.getMethod() == mage.interfaces.callback.ClientCallbackMethod.GAME_ASK && call.getObjectId() != null) {
            keepLife(call.getObjectId());
        }
        if (setsBoard(call)) return;
        if (call.getData() instanceof BoardLoaded loaded) {
            send("boardLoaded", p -> {
                p.put("gameId", call.getObjectId().toString());
                p.put("ok", loaded.ok());
                p.put("message", loaded.message());
            });
            return;
        }
        // REPLAY_GAME opens a replay, before the page hears of it and asks replayStart; REPLAY_DONE ends it
        if (call.getMethod() == mage.interfaces.callback.ClientCallbackMethod.REPLAY_GAME && call.getObjectId() != null) {
            replays.add(call.getObjectId());
        }
        if (call.getMethod() == mage.interfaces.callback.ClientCallbackMethod.REPLAY_DONE && call.getObjectId() != null) {
            replays.remove(call.getObjectId());
        }
        ObjectNode node = Json.envelope(call.getMethod().name());
        node.put("messageId", call.getMessageId());
        if (call.getObjectId() != null) {
            node.put("objectId", call.getObjectId().toString());
        }
        Object mapped = ViewMapper.payload(call);
        if (mapped instanceof Dto.Chat) {
            chatLines.add((Dto.Chat) mapped);
        }
        if (mapped == null) {
            // no DTO for this callback yet: forward a raw dump and mark it so the client can ignore it
            node.put("unmapped", true);
            node.set("payload", Json.raw(call.getData()));
        } else {
            JsonNode tree = Json.MAPPER.valueToTree(mapped);
            String dayNight = dayNight(call.getObjectId());
            // the game view the engine sends has no day or night, it is read from the game itself
            if (dayNight != null && tree.path("game").isObject()) {
                ((ObjectNode) tree.get("game")).put("dayNight", dayNight);
            }
            addLeftOutModes(call, tree);
            node.set("payload", tree);
        }
        write(node);
    }

    /** "Choose mode": the modes the engine left out, with the reason, as text in the prompt's options (see Reasons). */
    private void addLeftOutModes(ClientCallback call, JsonNode tree) {
        if (bot || remote != null || call.getMethod() != mage.interfaces.callback.ClientCallbackMethod.GAME_CHOOSE_ABILITY
                || call.getObjectId() == null || !tree.path("message").asText("").startsWith("Choose mode")) {
            return;
        }
        try {
            java.util.Set<String> offered = new java.util.HashSet<>();
            tree.path("abilities").forEach(a -> offered.add(a.path("id").asText()));
            com.fasterxml.jackson.databind.node.ArrayNode out = Reasons.modes(runningGame(call.getObjectId()), offered);
            if (out != null) {
                ObjectNode options = tree.path("options").isObject() ? (ObjectNode) tree.get("options") : ((ObjectNode) tree).putObject("options");
                options.put("leftOutModes", out.toString());
            }
        } catch (RuntimeException e) {
            // only an explanation is missing, the question itself goes out
            logger.debug("no reasons for the modes left out", e);
        }
    }

    private static void checkNewPassword(String password) {
        if (password.length() < 8) {
            throw new IllegalArgumentException("A password needs at least 8 characters.");
        }
    }

    /** the signed in registered player proves it is them before an account change */
    private void requireOwnPassword(String password) {
        AuthorizedUser account = AuthorizedUserRepository.getInstance().getByName(account());
        Attempts.PASSWORDS.attempt(userName, ip);
        if (account == null || !account.doCredentialsMatch(userName, password)) {
            throw new IllegalArgumentException("Wrong password.");
        }
        Attempts.PASSWORDS.success(userName, ip);
    }

    /** the engine's table has no password update, the placeholder email is the one register gave */
    private static void setPassword(String user, String password) {
        synchronized (AuthorizedUserRepository.getInstance()) {
            AuthorizedUserRepository.getInstance().remove(user);
            AuthorizedUserRepository.getInstance().add(user, password, user + "@web.invalid");
        }
    }

    /** Ends every other sign-in of the name; this browser gets a new token when it stays signed in. */
    private String signOutElsewhere(JsonNode payload) throws java.io.IOException {
        SignIns.forgetAll(userName);
        signOutOthers(userName);
        return payload.path("stay").asBoolean() ? SignIns.issue(userName) : null;
    }

    /** A new password must also shut out whoever signed in with the old one: their other connections of the name end. */
    private void signOutOthers(String user) {
        endOthers(user, 4001, "Signed out from another browser");
    }

    /** The page tells the player why by the code, see store.ts. */
    private void endOthers(String user, int code, String why) {
        for (WebSession s : WebGateway.sessions.values()) {
            if (s != this && s.remote == null && user.equals(s.userName)) {
                s.ws.closeSession(code, why);
            }
        }
    }

    /** Token pictures belong to the name, registered or not. */
    private String player() {
        if (userName == null || userName.isEmpty()) {
            throw new IllegalArgumentException("Log in first.");
        }
        return userName;
    }

    /** Signed in and under the per-address limit for card-database queries, which a loop could otherwise repeat forever. */
    private void cardQuery() {
        String name = player();
        Attempts.CARD_QUERIES.attempt("card query", ip.isEmpty() ? name : ip);
    }

    /** A registered name listed in TOKEN_ART_NAMES (the env is read each time, so a restart is all an edit needs). */
    private boolean tokenArt() {
        String names = System.getenv("TOKEN_ART_NAMES");
        if (names == null || names.isBlank()) {
            names = System.getenv("DONORS"); // the old name, until servers have moved
        }
        // "*" lets every name in, guests too: for test servers
        return "*".equals(names == null ? null : names.trim()) ? !userName.isEmpty() : registered && TokenArtStore.listed(userName, names);
    }

    /** A registered name listed in FEEDBACK_NAMES reads all feedback, may answer it, and sees the analytics. No "*" here: feedback is private. */
    private boolean answersFeedback() {
        String names = System.getenv("FEEDBACK_NAMES");
        return registered && names != null && TokenArtStore.listed(userName, names);
    }

    private void requireAnswers() {
        if (!answersFeedback()) throw new IllegalArgumentException("Only the people who run this server can do that.");
    }

    /** Null when there are none; a file that cannot be read must not keep its player out. */
    private ObjectNode savedSettings() {
        try {
            return AccountSettings.read(userName);
        } catch (Exception e) {
            logger.warn("settings of " + userName + " not read: " + e.getMessage());
            return null;
        }
    }

    private String account() {
        if (!registered) {
            throw new IllegalArgumentException("Register your name first.");
        }
        return userName;
    }

    private void reply(String id, ThrowingPayload fill) throws Exception {
        ObjectNode node = Json.envelope("reply");
        if (id != null) {
            node.put("id", id);
        }
        ObjectNode payload = node.putObject("payload");
        fill.accept(payload);
        write(node);
    }

    /** signed in here, not on another server, under this name */
    boolean isLocalPlayer(String name) {
        return remote == null && name.equals(userName);
    }

    void push(String type, java.util.function.Consumer<ObjectNode> fill) {
        send(type, fill);
    }

    private void send(String type, java.util.function.Consumer<ObjectNode> fill) {
        ObjectNode node = Json.envelope(type);
        fill.accept(node.putObject("payload"));
        write(node);
    }

    private void sendError(String id, String message) {
        ObjectNode node = Json.envelope("error");
        if (id != null) {
            node.put("id", id);
        }
        node.putObject("payload").put("message", message);
        write(node);
    }

    /** Numbering and sending happen under one lock, so clients see strictly increasing seq values. */
    private synchronized void write(ObjectNode node) {
        node.put("seq", ++seq);
        try {
            ws.send(node.toString());
        } catch (Exception e) {
            // the browser is gone, onClose follows: whoever else is told the same (the seats of a draft) must still hear it
            logger.info("nothing sent to session " + sessionId + ", its connection is closed: " + e);
        }
    }

    @FunctionalInterface
    private interface ThrowingPayload {
        void accept(ObjectNode payload) throws Exception;
    }
}

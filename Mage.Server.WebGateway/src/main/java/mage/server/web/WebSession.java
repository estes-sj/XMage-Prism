package mage.server.web;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import io.javalin.websocket.WsContext;
import mage.interfaces.MageServer;
import mage.interfaces.callback.ClientCallback;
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
import mage.view.TableView;
import mage.server.WebGatewayAccess;
import org.apache.log4j.Logger;

import java.util.ArrayList;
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

    private final ManagerFactory managers;
    private final MageServer server;
    private final WsContext ws;
    private final String sessionId = UUID.randomUUID().toString();
    private long seq;
    private String userName = "";
    private final String userIdStr = UUID.randomUUID().toString();
    private UUID mainRoomId;

    WebSession(ManagerFactory managers, MageServer server, WsContext ws) {
        this.managers = managers;
        this.server = server;
        this.ws = ws;
    }

    String sessionId() {
        return sessionId;
    }

    /** Registers this connection with the session manager, the same call the remoting listener makes. */
    void open() {
        managers.sessionManager().createSession(sessionId, new WebCallbackHandler(this::sendCallback));
        managers.sessionManager().getSession(sessionId).ifPresent(s -> WebGatewayAccess.setHost(s, ws.host()));
        send("hello", payload -> {
            payload.put("sessionId", sessionId);
            payload.put("serverVersion", Main.getVersion().toString());
            payload.put("protocolVersion", Json.PROTOCOL_VERSION);
        });
    }

    void close() {
        managers.sessionManager().disconnect(sessionId, mage.server.DisconnectReason.LostConnection, true);
    }

    void onMessage(String text) {
        JsonNode msg;
        try {
            msg = Json.parse(text);
        } catch (Exception e) {
            sendError(null, "bad json: " + e.getMessage());
            return;
        }
        String id = msg.path("id").asText(null);
        String type = msg.path("type").asText("");
        try {
            handle(id, type, msg.path("payload"));
        } catch (Exception e) {
            logger.warn("command " + type + " failed for session " + sessionId, e);
            sendError(id, e.getMessage() == null ? e.getClass().getSimpleName() : e.getMessage());
        }
    }

    private void handle(String id, String type, JsonNode payload) throws Exception {
        switch (type) {
            case "connect": {
                // a client built for another protocol version must not talk to this gateway, it would misread messages
                int clientProtocol = payload.path("protocol").asInt(Json.PROTOCOL_VERSION);
                if (clientProtocol != Json.PROTOCOL_VERSION) {
                    throw new IllegalArgumentException("Unsupported protocol version " + clientProtocol
                            + ", this server speaks version " + Json.PROTOCOL_VERSION + ". Reload the page to get a matching client.");
                }
                String user = payload.path("username").asText("");
                boolean ok = server.connectUser(user, payload.path("password").asText(""), sessionId,
                        payload.path("restoreSessionId").asText(""), Main.getVersion(), UUID.randomUUID().toString());
                if (ok) {
                    userName = user;
                    // the Swing client always follows connectUser with this call, it finishes the login. The
                    // client's own settings come with it, so a reconnect restores them
                    applySettings(payload.has("settings") ? Json.MAPPER.treeToValue(payload.get("settings"), Dto.Settings.class) : null);
                }
                reply(id, p -> p.put("connected", ok));
                break;
            }
            case "setSettings": {
                Dto.Settings applied = applySettings(Json.MAPPER.treeToValue(payload.get("settings"), Dto.Settings.class));
                reply(id, p -> p.set("settings", Json.MAPPER.valueToTree(applied)));
                break;
            }
            case "serverState":
                reply(id, p -> p.set("state", Json.raw(server.getServerState())));
                break;
            case "ping":
                reply(id, p -> p.put("pong", server.ping(sessionId, payload.path("info").asText("web"))));
                break;

            // ---- decks ----
            case "deckPreview": {
                Dto.DeckPreview preview = DeckSupport.preview(payload.path("text").asText(""), payload.path("deckType").asText(null), payload.path("format").asText(null));
                reply(id, p -> p.set("deck", Json.MAPPER.valueToTree(preview)));
                break;
            }
            case "deckLegality": {
                DeckCardLists lists = DeckSupport.fromEntries(entries(payload, "main"), entries(payload, "sideboard"));
                List<Dto.Legality> legality = DeckSupport.legality(lists);
                reply(id, p -> p.set("legality", Json.MAPPER.valueToTree(legality)));
                break;
            }
            case "deckExport": {
                DeckCardLists lists = DeckSupport.fromEntries(entries(payload, "main"), entries(payload, "sideboard"));
                String text = DeckSupport.export(lists, payload.path("format").asText(""));
                reply(id, p -> p.put("text", text));
                break;
            }
            case "deckGenerate": {
                Dto.GenOptions options = Json.MAPPER.treeToValue(payload.path("options"), Dto.GenOptions.class);
                Dto.GeneratedDeck generated = RandomDeck.generate(options);
                reply(id, p -> p.set("deck", Json.MAPPER.valueToTree(generated)));
                break;
            }
            case "cardSearch": {
                Dto.CardSearchResult found = CardSearch.search(Json.MAPPER.treeToValue(payload.path("query"), Dto.CardQuery.class));
                reply(id, p -> p.set("result", Json.MAPPER.valueToTree(found)));
                break;
            }
            case "cardSets": {
                List<Dto.SetInfo> sets = CardSearch.sets();
                reply(id, p -> p.set("sets", Json.MAPPER.valueToTree(sets)));
                break;
            }

            // ---- lobby and tables ----
            case "lobby": {
                UUID room = mainRoom();
                List<Dto.Table> tables = new ArrayList<>();
                for (TableView t : server.roomGetAllTables(room)) {
                    tables.add(ViewMapper.table(t, server.tableIsOwner(sessionId, room, t.getTableId())));
                }
                reply(id, p -> {
                    p.put("roomId", room.toString());
                    p.set("tables", Json.MAPPER.valueToTree(tables));
                });
                break;
            }
            case "createTable":
                createTable(id, payload);
                break;
            case "joinTable": {
                UUID table = uuid(payload, "tableId");
                DeckCardLists deck = deckOrFail(payload.path("deckText").asText(""));
                boolean ok = server.roomJoinTable(sessionId, mainRoom(), table, userName, PlayerType.HUMAN, 1, deck, payload.path("password").asText(""));
                reply(id, p -> p.put("joined", ok));
                break;
            }
            case "addAi": {
                UUID table = uuid(payload, "tableId");
                DeckCardLists deck = deckOrFail(payload.path("deckText").asText(""));
                boolean ok = server.roomJoinTable(sessionId, mainRoom(), table, "Computer", PlayerType.COMPUTER_MAD,
                        payload.path("skill").asInt(1), deck, "");
                reply(id, p -> p.put("joined", ok));
                break;
            }
            case "startMatch": {
                boolean ok = server.matchStart(sessionId, mainRoom(), uuid(payload, "tableId"));
                reply(id, p -> p.put("started", ok));
                break;
            }
            case "leaveTable": {
                boolean ok = server.roomLeaveTableOrTournament(sessionId, mainRoom(), uuid(payload, "tableId"));
                reply(id, p -> p.put("left", ok));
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
                PlayerAction action = PlayerAction.valueOf(payload.path("action").asText());
                UUID gameId = uuid(payload, "gameId");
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
            case "matchQuit":
                server.matchQuit(uuid(payload, "gameId"), sessionId);
                reply(id, p -> p.put("quit", true));
                break;

            // ---- chat ----
            case "chatFindByGame": {
                UUID chat = server.chatFindByGame(uuid(payload, "gameId"));
                reply(id, p -> p.put("chatId", chat == null ? null : chat.toString()));
                break;
            }
            case "chatFindByTable": {
                UUID chat = server.chatFindByTable(uuid(payload, "tableId"));
                reply(id, p -> p.put("chatId", chat == null ? null : chat.toString()));
                break;
            }
            case "chatJoin":
                server.chatJoin(uuid(payload, "chatId"), sessionId, userName);
                reply(id, p -> p.put("joined", true));
                break;
            case "chatSend":
                server.chatSendMessage(uuid(payload, "chatId"), userName, payload.path("message").asText(""));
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

    private void createTable(String id, JsonNode payload) throws Exception {
        String gameType = payload.path("gameType").asText("Two Player Duel");
        String deckType = payload.path("deckType").asText("Constructed - Freeform");
        boolean vsAi = payload.path("vsAi").asBoolean(false);
        DeckCardLists deck = deckOrFail(payload.path("deckText").asText(""));

        MatchOptions options = new MatchOptions(payload.path("name").asText(userName + "'s table"), gameType, false);
        options.getPlayerTypes().add(PlayerType.HUMAN);
        options.getPlayerTypes().add(vsAi ? PlayerType.COMPUTER_MAD : PlayerType.HUMAN);
        options.setDeckType(deckType);
        options.setMatchTimeLimit(MatchTimeLimit.NONE);
        options.setMatchBufferTime(MatchBufferTime.NONE);
        options.setAttackOption(MultiplayerAttackOption.LEFT);
        options.setRange(RangeOfInfluence.ALL);
        options.setSkillLevel(SkillLevel.CASUAL);
        options.setWinsNeeded(payload.path("winsNeeded").asInt(1));
        options.setRollbackTurnsAllowed(false);
        options.setSpectatorsAllowed(true);
        options.setRated(false);
        options.setPassword(payload.path("password").asText(""));
        options.setQuitRatio(100);
        options.setMinimumRating(0);
        options.setEdhPowerLevel(100);
        options.setLimited(deckType.startsWith("Limited"));

        UUID room = mainRoom();
        TableView table = server.roomCreateTable(sessionId, room, options);
        if (table == null) {
            throw new IllegalStateException("The server refused to create the table");
        }
        boolean joined = server.roomJoinTable(sessionId, room, table.getTableId(), userName, PlayerType.HUMAN, 1, deck, options.getPassword());
        if (joined && vsAi) {
            String aiText = payload.path("aiDeckText").asText("");
            DeckCardLists aiDeck = aiText.isEmpty() ? deck : deckOrFail(aiText);
            joined = server.roomJoinTable(sessionId, room, table.getTableId(), "Computer", PlayerType.COMPUTER_MAD,
                    payload.path("skill").asInt(1), aiDeck, "");
        }
        boolean ok = joined;
        TableView fresh = server.roomGetTableById(room, table.getTableId());
        reply(id, p -> {
            p.put("joined", ok);
            p.set("table", Json.MAPPER.valueToTree(ViewMapper.table(fresh == null ? table : fresh, true)));
        });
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
            default:
                return data.isNumber() ? (Object) data.asInt() : data.asText();
        }
    }

    private UUID mainRoom() throws Exception {
        if (mainRoomId == null) {
            mainRoomId = server.serverGetMainRoomId();
        }
        return mainRoomId;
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
        for (JsonNode e : payload.path(field)) {
            out.add(Json.MAPPER.treeToValue(e, Dto.DeckEntry.class));
        }
        return out;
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
        return lists;
    }

    private void sendCallback(ClientCallback call) {
        ObjectNode node = Json.envelope(call.getMethod().name());
        node.put("messageId", call.getMessageId());
        if (call.getObjectId() != null) {
            node.put("objectId", call.getObjectId().toString());
        }
        Object mapped = ViewMapper.payload(call);
        if (mapped == null) {
            // no DTO for this callback yet: forward a raw dump and mark it so the client can ignore it
            node.put("unmapped", true);
            node.set("payload", Json.raw(call.getData()));
        } else {
            node.set("payload", Json.MAPPER.valueToTree(mapped));
        }
        write(node);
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
        ws.send(node.toString());
    }

    @FunctionalInterface
    private interface ThrowingPayload {
        void accept(ObjectNode payload) throws Exception;
    }
}

package mage.server.web;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import io.javalin.websocket.WsContext;
import mage.interfaces.MageServer;
import mage.interfaces.callback.ClientCallback;
import mage.server.Main;
import mage.server.managers.ManagerFactory;
import mage.players.net.UserData;
import mage.server.WebGatewayAccess;
import org.apache.log4j.Logger;

import java.util.UUID;

/**
 * One browser connection. Owns the server-side session id and turns incoming JSON
 * commands into calls on the existing {@link MageServer}.
 */
final class WebSession {

    private static final Logger logger = Logger.getLogger(WebSession.class);

    private final ManagerFactory managers;
    private final MageServer server;
    private final WsContext ws;
    private final String sessionId = UUID.randomUUID().toString();
    private long seq;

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
                String user = payload.path("username").asText("");
                boolean ok = server.connectUser(user, payload.path("password").asText(""), sessionId,
                        payload.path("restoreSessionId").asText(""), Main.getVersion(), UUID.randomUUID().toString());
                if (ok) {
                    // the Swing client always follows connectUser with this call, it finishes the login
                    server.connectSetUserData(sessionId, UserData.getDefaultUserDataView(), "web", UUID.randomUUID().toString());
                }
                reply(id, p -> p.put("connected", ok));
                break;
            }
            case "serverState":
                reply(id, p -> p.set("state", Json.raw(server.getServerState())));
                break;
            case "ping":
                reply(id, p -> p.put("pong", server.ping(sessionId, payload.path("info").asText("web"))));
                break;
            default:
                sendError(id, "unknown command: " + type);
        }
    }

    private void sendCallback(ClientCallback call) {
        ObjectNode node = Json.envelope(call.getMethod().name());
        node.put("messageId", call.getMessageId());
        if (call.getObjectId() != null) {
            node.put("objectId", call.getObjectId().toString());
        }
        node.set("payload", Json.raw(call.getData()));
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

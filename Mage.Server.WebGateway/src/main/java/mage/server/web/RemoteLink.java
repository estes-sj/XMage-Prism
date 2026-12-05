package mage.server.web;

import mage.interfaces.MageClient;
import mage.interfaces.MageServer;
import mage.interfaces.callback.ClientCallback;
import mage.players.net.UserData;
import mage.remote.Connection;
import mage.remote.SessionImpl;
import mage.utils.MageVersion;
import org.apache.log4j.Logger;

import java.util.concurrent.CompletableFuture;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.TimeoutException;
import java.util.function.Consumer;

/**
 * A browser player on another XMage server: the gateway signs in there the way the Swing client does (its
 * {@link SessionImpl}), and the page then talks to that server through the same {@link MageServer} calls it uses for
 * this one. That server's events come back as the same callbacks. It works only when both run the same XMage version.
 */
final class RemoteLink {

    private static final Logger logger = Logger.getLogger(RemoteLink.class);
    private static final int CONNECT_SECONDS = 20;

    private final SessionImpl session;
    private final MageServer server;
    private final String host;
    private volatile boolean stopping;

    private RemoteLink(SessionImpl session, MageServer server, String host) {
        this.session = session;
        this.server = server;
        this.host = host;
    }

    MageServer server() {
        return server;
    }

    String sessionId() {
        return session.getSessionId();
    }

    String host() {
        return host;
    }

    /**
     * Signs in on host:port as the user. `events` gets that server's callbacks, `lost` is told when the link drops
     * without {@link #stop()}. Throws with a message for the player when the server refuses or does not answer.
     */
    static RemoteLink open(String host, int port, String user, String password, UserData userData, Consumer<ClientCallback> events, Consumer<String> lost) throws Exception {
        RemoteServers.check(host, port);
        StringBuilder problem = new StringBuilder();
        RemoteLink[] self = new RemoteLink[1];
        MageClient client = new MageClient() {
            @Override
            public MageVersion getVersion() {
                return mage.server.Main.getVersion();
            }

            @Override
            public void connected(String message) {
            }

            @Override
            public void disconnected(boolean askToReconnect, boolean keepMySessionActive) {
                RemoteLink link = self[0];
                if (link != null && !link.stopping) lost.accept("The connection to " + host + " was lost.");
            }

            @Override
            public void showMessage(String message) {
                problem.append(message).append(' ');
            }

            @Override
            public void showError(String message) {
                problem.append(message).append(' ');
            }

            @Override
            public void onNewConnection() {
            }

            @Override
            public void onCallback(ClientCallback callback) {
                // the server zips most payloads for the remoting transport
                callback.decompressData();
                events.accept(callback);
            }
        };
        SessionImpl session = new SessionImpl(client);
        Connection connection = new Connection();
        connection.setHost(host);
        connection.setPort(port);
        connection.setUsername(user);
        connection.setPassword(password);
        connection.setProxyType(Connection.ProxyType.NONE);
        connection.setUserData(userData);
        // connectStart waits on remoting threads: give up after a while rather than hold the socket's thread
        // a refusal (wrong version, name taken) comes back through showMessage
        CompletableFuture<Boolean> started = CompletableFuture.supplyAsync(() -> session.connectStart(connection));
        boolean ok;
        try {
            ok = started.get(CONNECT_SECONDS, TimeUnit.SECONDS);
        } catch (TimeoutException e) {
            started.cancel(true);
            session.connectStop(false, false);
            throw new IllegalArgumentException(host + " did not answer.");
        } catch (java.util.concurrent.ExecutionException e) {
            session.connectStop(false, false);
            Throwable cause = e.getCause();
            throw new IllegalArgumentException(cause instanceof IllegalArgumentException ? cause.getMessage() : host + " refused the sign-in.");
        }
        if (!ok) {
            session.connectStop(false, false);
            String why = problem.toString().trim();
            throw new IllegalArgumentException(why.isEmpty() ? host + " refused the sign-in." : why);
        }
        RemoteLink link = new RemoteLink(session, serverOf(session), host);
        self[0] = link;
        logger.info("web player " + user + " signed in on " + host + ":" + port);
        return link;
    }

    /** Signs out there, so no one is left sitting at that server's tables after the page closes. */
    void stop() {
        stopping = true;
        try {
            session.connectStop(false, false);
        } catch (Exception e) {
            logger.debug("signing out of " + host + " failed", e);
        }
    }

    /** the remote server handle SessionImpl keeps to itself: the page's calls go straight to it */
    private static MageServer serverOf(SessionImpl session) throws ReflectiveOperationException {
        java.lang.reflect.Field field = SessionImpl.class.getDeclaredField("server");
        field.setAccessible(true);
        return (MageServer) field.get(session);
    }
}

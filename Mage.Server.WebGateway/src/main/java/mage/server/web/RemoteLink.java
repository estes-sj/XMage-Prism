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
    /** sign-ins wait on the network: their own threads, not the common pool the deck checks use */
    private static final java.util.concurrent.ExecutorService CONNECTING = java.util.concurrent.Executors.newFixedThreadPool(4, r -> {
        Thread t = new Thread(r, "web-gateway-remote-connect");
        t.setDaemon(true);
        return t;
    });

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
    static RemoteLink open(String host, int port, String user, String password, String restoreSessionId, UserData userData, Consumer<ClientCallback> events, Consumer<String> lost) throws Exception {
        String address = RemoteServers.check(host, port);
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
        // the session of a page that lost its connection: the server puts the player back into their tables and games
        session.setRestoreSessionId(restoreSessionId == null ? "" : restoreSessionId);
        Connection connection = new Connection();
        connection.setHost(address);
        connection.setPort(port);
        connection.setUsername(user);
        connection.setPassword(password);
        connection.setProxyType(Connection.ProxyType.NONE);
        connection.setUserData(userData);
        // connectStart waits on remoting threads: give up after a while rather than hold the socket's thread
        // a refusal (wrong version, name taken) comes back through showMessage
        CompletableFuture<Boolean> started = CompletableFuture.supplyAsync(() -> session.connectStart(connection), CONNECTING);
        boolean ok;
        try {
            ok = started.get(CONNECT_SECONDS, TimeUnit.SECONDS);
        } catch (TimeoutException e) {
            started.cancel(true);
            // connectStop waits for the stuck connectStart (both synchronized): never on the socket's thread
            CompletableFuture.runAsync(() -> session.connectStop(false, false));
            throw new IllegalArgumentException(host + " did not answer.");
        } catch (java.util.concurrent.ExecutionException e) {
            session.connectStop(false, false);
            Throwable cause = e.getCause();
            throw new IllegalArgumentException(cause instanceof IllegalArgumentException ? cause.getMessage() : host + " refused the sign-in.");
        }
        if (!ok) {
            session.connectStop(false, false);
            String why = problem.toString().trim();
            throw new IllegalArgumentException(why.isEmpty() ? host + " refused the sign-in." : wrongVersion(host, why, ours()));
        }
        RemoteLink link = new RemoteLink(session, serverOf(session), host);
        self[0] = link;
        logger.info("web player " + user + " signed in on " + host + ":" + port);
        return link;
    }

    /** The engine's refusal of another version starts with its class name, which would hide the whole text from the player. */
    static String wrongVersion(String host, String why, String ours) {
        if (!why.contains("MageVersionException")) return why;
        // older engines word it as "expecting version"
        java.util.regex.Matcher m = java.util.regex.Pattern.compile("(?:Server version: |expecting version )(\\d[\\w.-]*\\w)").matcher(why);
        String theirs = m.find() ? m.group(1) : null;
        RemoteServers.seen(host, theirs, ours);
        return host + " runs another version of XMage (" + (theirs == null ? "" : theirs + ", ") + "here it is " + ours
                + "). Signing in there works again once both run the same version. Until then you can play on this server.";
    }

    static String ours() {
        return mage.server.Main.getVersion().toString(false);
    }

    /** The XMage version a server runs, asked without signing in; null when it does not answer. */
    static String versionOf(String host, int port) {
        SessionImpl session = new SessionImpl(new Quiet());
        try {
            Connection connection = new Connection();
            connection.setHost(RemoteServers.check(host, port));
            connection.setPort(port);
            connection.setProxyType(Connection.ProxyType.NONE);
            // the part of connectStart before the sign-in, which SessionImpl keeps to itself
            java.lang.reflect.Method open = SessionImpl.class.getDeclaredMethod("doRemoteConnection", Connection.class);
            open.setAccessible(true);
            return CompletableFuture.supplyAsync(() -> {
                try {
                    return (Boolean) open.invoke(session, connection) ? serverOf(session).getServerState().getVersion().toString(false) : null;
                } catch (Exception e) {
                    logger.debug("no version from " + host, e);
                    return null;
                }
            }, CONNECTING).get(CONNECT_SECONDS, TimeUnit.SECONDS);
        } catch (Exception e) {
            logger.debug("no version from " + host, e);
            return null;
        } finally {
            CompletableFuture.runAsync(() -> session.connectStop(false, false));
        }
    }

    /** Asks every listed server for its version. ALERT_WEBHOOK hears of a new one, as no player can sign in there until this server follows. */
    static void watchVersions() {
        for (RemoteServers.Server s : RemoteServers.listed()) {
            String theirs = versionOf(s.host(), s.port());
            if (RemoteServers.seen(s.host(), theirs, ours())) {
                logger.warn(s.host() + " runs XMage " + theirs + ", this server " + ours() + ": nobody can sign in there from here");
                ServerLimits.alert("version " + s.host(), s.name() + " moved to XMage " + theirs, "This server runs " + ours()
                        + ", so nobody can sign in there from here until it is updated.");
            }
        }
    }

    /** The client of a session that only asks: nobody hears its messages. */
    private static final class Quiet implements MageClient {
        @Override
        public MageVersion getVersion() {
            return mage.server.Main.getVersion();
        }

        @Override
        public void connected(String message) {
        }

        @Override
        public void disconnected(boolean askToReconnect, boolean keepMySessionActive) {
        }

        @Override
        public void showMessage(String message) {
        }

        @Override
        public void showError(String message) {
        }

        @Override
        public void onNewConnection() {
        }

        @Override
        public void onCallback(ClientCallback callback) {
        }
    }

    /**
     * Leaves that server. `keep` is for a page that only lost its connection: the server keeps the player's seats for a few
     * minutes, as for a Swing client that crashed, so the page can sign in again and play on. Signing out does not keep.
     */
    void stop(boolean keep) {
        stopping = true;
        try {
            session.connectStop(false, keep);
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

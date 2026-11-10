import mage.interfaces.MageClient;
import mage.interfaces.callback.ClientCallback;
import mage.remote.Connection;
import mage.remote.SessionImpl;
import mage.utils.MageVersion;

import java.util.concurrent.atomic.AtomicInteger;

/** Logs in over the classic JBoss remoting protocol, the way the Swing client does, and waits for callbacks. */
public class RemotingCheck {
    public static void main(String[] args) throws Exception {
        AtomicInteger callbacks = new AtomicInteger();
        MageClient client = new MageClient() {
            public MageVersion getVersion() { return new MageVersion(RemotingCheck.class); }
            public void connected(String message) { System.out.println("connected: " + message); }
            public void disconnected(boolean askToReconnect, boolean keepMySessionActive) { System.out.println("disconnected"); }
            public void showMessage(String message) { System.out.println("message: " + message); }
            public void showError(String message) { System.out.println("error: " + message); }
            public void onNewConnection() { }
            public void onCallback(ClientCallback callback) {
                callback.decompressData();
                System.out.println("callback: " + callback.getMethod());
                callbacks.incrementAndGet();
            }
        };
        SessionImpl session = new SessionImpl(client);
        Connection c = new Connection();
        c.setHost("localhost");
        c.setPort(17171);
        c.setUsername("swingcheck");
        c.setProxyType(Connection.ProxyType.NONE);
        boolean ok = session.connectStart(c);
        Thread.sleep(3000);
        System.out.println("RESULT connected=" + ok + " isConnected=" + session.isConnected() + " callbacks=" + callbacks.get());
        System.exit(ok && session.isConnected() ? 0 : 1);
    }
}

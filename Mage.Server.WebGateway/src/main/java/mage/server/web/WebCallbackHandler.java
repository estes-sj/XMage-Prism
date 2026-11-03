package mage.server.web;

import mage.interfaces.callback.ClientCallback;
import org.jboss.remoting.callback.AsynchInvokerCallbackHandler;
import org.jboss.remoting.callback.Callback;
import org.jboss.remoting.callback.HandleCallbackException;

import java.util.function.Consumer;

/**
 * Plugs a WebSocket connection into the server's callback path. {@code Session} calls
 * {@link #handleCallbackOneway(Callback, boolean)} for every event, exactly as it does
 * for a remoting (Swing) client.
 */
final class WebCallbackHandler implements AsynchInvokerCallbackHandler {

    private final Consumer<ClientCallback> sink;

    WebCallbackHandler(Consumer<ClientCallback> sink) {
        this.sink = sink;
    }

    @Override
    public void handleCallback(Callback callback) throws HandleCallbackException {
        deliver(callback);
    }

    @Override
    public void handleCallbackOneway(Callback callback) throws HandleCallbackException {
        deliver(callback);
    }

    @Override
    public void handleCallbackOneway(Callback callback, boolean asynch) throws HandleCallbackException {
        deliver(callback);
    }

    @Override
    public void handleCallback(Callback callback, boolean oneway, boolean asynch) throws HandleCallbackException {
        deliver(callback);
    }

    private void deliver(Callback callback) throws HandleCallbackException {
        Object payload = callback.getCallbackObject();
        if (!(payload instanceof ClientCallback)) {
            return;
        }
        ClientCallback call = (ClientCallback) payload;
        // the server zips most payloads for the remoting transport, the gateway needs the plain object
        call.decompressData();
        try {
            sink.accept(call);
        } catch (RuntimeException e) {
            // a failure here makes Session mark the connection as lost and disconnect the user
            throw new HandleCallbackException("web client unreachable: " + e.getMessage(), e);
        }
    }
}

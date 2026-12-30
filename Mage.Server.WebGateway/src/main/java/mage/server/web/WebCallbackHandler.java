package mage.server.web;

import mage.interfaces.callback.ClientCallback;
import mage.interfaces.callback.ClientCallbackMethod;
import mage.interfaces.callback.ClientCallbackType;
import mage.view.AbilityPickerView;
import mage.view.GameClientMessage;
import mage.view.GameView;
import org.jboss.remoting.callback.AsynchInvokerCallbackHandler;
import org.jboss.remoting.callback.Callback;
import org.jboss.remoting.callback.HandleCallbackException;

import java.util.HashMap;
import java.util.Map;
import java.util.UUID;
import java.util.function.Consumer;

/**
 * Plugs a WebSocket connection into the server's callback path. {@code Session} calls
 * {@link #handleCallbackOneway(Callback, boolean)} for every event, exactly as it does
 * for a remoting (Swing) client.
 */
final class WebCallbackHandler implements AsynchInvokerCallbackHandler, ClientCallback.LocalReader {

    private final Consumer<ClientCallback> sink;

    /** The number of the newest question of each game. The session sends one message at a time, so a plain map will do. */
    private final Map<UUID, Integer> newestQuestion = new HashMap<>();

    WebCallbackHandler(Consumer<ClientCallback> sink) {
        this.sink = sink;
    }

    /** What {@link #read} made of a callback's data. A DTO holds no object of the game, so it can wait in the session's queue. */
    record Mapped(Object dto) {
    }

    /**
     * Game views become their DTO on the game's own thread, which costs less than zipping them alone did. Only updates, where
     * a newer one replaces the one that waits, and questions, where the game waits for the answer: a page that does not read
     * can not pile them up. Hands and cards looked at need the card database, no work for the game's thread.
     */
    @Override
    public Object read(ClientCallbackMethod method, UUID objectId, Object data) {
        if (method.getType() != ClientCallbackType.UPDATE && method.getType() != ClientCallbackType.DIALOG) {
            return null;
        }
        GameView view = data instanceof GameView ? (GameView) data
                : data instanceof GameClientMessage ? ((GameClientMessage) data).getGameView()
                : data instanceof AbilityPickerView ? ((AbilityPickerView) data).getGameView() : null;
        if (view == null || !view.getWatchedHands().isEmpty() || !view.getOpponentHands().isEmpty() || !view.getLookedAt().isEmpty()) {
            return null;
        }
        Object dto = ViewMapper.payload(method, objectId, data);
        return dto == null ? null : new Mapped(dto);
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
        // the session sends questions before the updates that wait. Such an older update would put an old board under the
        // question, so it is left out, as upstream's client does
        if (call.getMethod().getType() == ClientCallbackType.DIALOG && call.getMethod() != ClientCallbackMethod.USER_REQUEST_DIALOG) { // it has no board
            newestQuestion.put(call.getObjectId(), call.getMessageId());
        } else if (call.getMethod().getType() == ClientCallbackType.UPDATE
                && call.getMessageId() < newestQuestion.getOrDefault(call.getObjectId(), 0)) {
            return;
        }
        // what read() left alone is zipped, as for the remoting transport
        call.decompressData();
        try {
            sink.accept(call);
        } catch (RuntimeException e) {
            // a failure here makes Session mark the connection as lost and disconnect the user
            throw new HandleCallbackException("web client unreachable: " + e.getMessage(), e);
        }
    }
}

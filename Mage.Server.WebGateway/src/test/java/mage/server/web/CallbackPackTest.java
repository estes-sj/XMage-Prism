package mage.server.web;

import mage.ObjectColor;
import mage.filter.FilterMana;
import mage.interfaces.callback.ClientCallback;
import mage.interfaces.callback.ClientCallbackMethod;
import mage.util.ManaUtil;
import mage.view.GameClientMessage;
import org.jboss.remoting.callback.Callback;
import org.junit.jupiter.api.Test;

import java.io.ObjectStreamClass;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

/** What the server makes of a callback's data before it waits in the session's queue, and the colors in each card of a game view. */
class CallbackPackTest {

    private static ClientCallback callback(Object data) {
        return new ClientCallback(ClientCallbackMethod.GAME_UPDATE, UUID.randomUUID(), data);
    }

    @Test
    void aRemoteClientGetsZippedDataThatTheGameCanNotChange() {
        List<String> live = new ArrayList<>(List.of("a"));
        ClientCallback call = callback(live);
        call.pack(null);
        live.add("b");
        assertThatThrownBy(call::getData).isInstanceOf(IllegalStateException.class);
        call.decompressData();
        assertThat(call.getData()).isEqualTo(List.of("a"));
    }

    @Test
    void aLocalReaderIsAskedOnceAndLeavesTheRestZipped() {
        ClientCallback read = callback("view");
        read.pack((method, id, data) -> method + " " + data);
        read.pack((method, id, data) -> "again");
        assertThat(read.getData()).isEqualTo("GAME_UPDATE view");

        for (ClientCallback.LocalReader reader : List.<ClientCallback.LocalReader>of((m, i, d) -> null, (m, i, d) -> {
            throw new IllegalStateException("a fault must not reach the game");
        })) {
            ClientCallback left = callback("view");
            left.pack(reader);
            left.decompressData();
            assertThat(left.getData()).isEqualTo("view");
        }
    }

    @Test
    void messagesThatCanPileUpAndDataWithoutAViewStayZipped() {
        WebCallbackHandler handler = new WebCallbackHandler(call -> { });
        GameClientMessage noView = new GameClientMessage(null, null, "text");
        assertThat(handler.read(ClientCallbackMethod.GAME_INFORM_PERSONAL, null, noView)).isNull();
        assertThat(handler.read(ClientCallbackMethod.GAME_ASK, null, noView)).isNull();
    }

    @Test
    void anUpdateOlderThanTheQuestionOfItsGameIsLeftOut() throws Exception {
        List<Integer> sent = new ArrayList<>();
        WebCallbackHandler handler = new WebCallbackHandler(call -> sent.add(call.getMessageId()));
        UUID game = UUID.randomUUID();
        Object[][] calls = {{ClientCallbackMethod.USER_REQUEST_DIALOG, game, 28}, {ClientCallbackMethod.GAME_SELECT, game, 26}, {ClientCallbackMethod.GAME_UPDATE_AND_INFORM, game, 25},
                {ClientCallbackMethod.GAME_UPDATE, UUID.randomUUID(), 24}, {ClientCallbackMethod.CHATMESSAGE, game, 23},
                {ClientCallbackMethod.GAME_UPDATE, game, 27}};
        for (Object[] c : calls) {
            ClientCallback call = new ClientCallback((ClientCallbackMethod) c[0], (UUID) c[1], "x");
            call.pack(null);
            call.setMessageId((int) c[2]);
            handler.handleCallbackOneway(new Callback(call), false);
        }
        // another game's update and a line of chat may come late
        assertThat(sent).isEqualTo(List.of(28, 26, 24, 23, 27));
    }

    /** Other XMage servers and the original client have the class without a number of its own. */
    @Test
    void theCallbackKeepsUpstreamsSerialNumber() {
        assertThat(ObjectStreamClass.lookup(ClientCallback.class).getSerialVersionUID()).isEqualTo(7535595468072591350L);
    }

    @Test
    void rememberedRuleColorsAreTheSameAsFreshOnes() {
        for (int i = 0; i < 2; i++) {
            FilterMana colors = ManaUtil.getColorIdentity(new ObjectColor("W"), "{2}{U/R}", List.of("{T}: Add {G}.", "Flash <i>({B} is only a reminder)</i>"), null);
            assertThat(List.of(colors.isWhite(), colors.isBlue(), colors.isBlack(), colors.isRed(), colors.isGreen())).isEqualTo(List.of(true, true, false, true, true));
        }
        FilterMana none = ManaUtil.getColorIdentity(null, "", List.of("Trample", "No {T} color"), null);
        assertThat(none.isWhite() || none.isBlue() || none.isBlack() || none.isRed() || none.isGreen()).isFalse();
    }
}

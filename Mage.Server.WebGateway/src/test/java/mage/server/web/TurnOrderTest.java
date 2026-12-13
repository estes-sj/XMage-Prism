package mage.server.web;

import mage.players.PlayerList;
import org.junit.jupiter.api.Test;

import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;

/** ViewMapper.game reverses the players because the engine's turn list runs backwards through the order they were added. */
class TurnOrderTest {

    @Test
    void turnsRunBackwardsThroughTheAddedOrder() {
        UUID a = UUID.randomUUID(), b = UUID.randomUUID(), c = UUID.randomUUID();
        PlayerList turns = new PlayerList();
        // GameState.addPlayer adds to the players map and to this list in the same order
        turns.add(a);
        turns.add(b);
        turns.add(c);
        turns.setCurrent(a);
        assertEquals(c, turns.getNext());
        assertEquals(b, turns.getNext());
        assertEquals(a, turns.getNext());
    }
}

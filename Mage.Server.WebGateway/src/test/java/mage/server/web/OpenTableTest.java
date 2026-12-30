package mage.server.web;

import mage.constants.TableState;
import mage.game.Table;
import mage.game.match.MatchImpl;
import mage.game.match.MatchOptions;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

class OpenTableTest {

    @Test
    void onlyAnUnstartedTableOfMyOwnKeepsMeFromAnother() {
        Table table = new Table(UUID.randomUUID(), "Two Player Duel", "me's game", "me", null, List.of(), null, new MatchImpl(new MatchOptions("me's game", "Two Player Duel", false)) {
            @Override
            public void startGame() {
            }
        }, false);
        assertThat(table.getState()).isEqualTo(TableState.WAITING);
        assertThat(WebSession.waitsFor(table, "me")).isTrue();
        assertThat(WebSession.waitsFor(table, "you")).isFalse();
        table.setState(TableState.DUELING);
        assertThat(WebSession.waitsFor(table, "me")).isFalse();
    }
}

package mage.server.web;

import mage.constants.TableState;
import mage.game.Table;
import mage.game.match.MatchImpl;
import mage.game.match.MatchOptions;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class TableNameTest {

    @Test
    void aNameIsOneShortLineOfPlainText() {
        assertEquals("Bracket 3, no combos", WebSession.tableName("  Bracket 3,\n no   combos ", "ann"));
        assertEquals("htmlhi", WebSession.tableName("<html>h\u202Ei\u0000", "ann"));
        assertEquals("x".repeat(60), WebSession.tableName("x".repeat(500), "ann"));
        assertEquals("\uD83D\uDC09".repeat(60), WebSession.tableName("\uD83D\uDC09".repeat(80), "ann"));
        assertEquals("ann's table", WebSession.tableName(" \u200B ", "ann"));
    }

    @Test
    void aWaitingTableTakesANewNameAndOneInAGameKeepsIts() {
        MatchOptions options = new MatchOptions("old", "Two Player Duel", false);
        Table table = new Table(UUID.randomUUID(), "Two Player Duel", "old", "ann", null, List.of(), null, new MatchImpl(options) {
            @Override
            public void startGame() {
            }
        }, false);
        WebSession.rename(table, "new");
        assertEquals("new", table.getName());
        assertEquals("new", table.getMatch().getName());
        table.setState(TableState.DUELING);
        assertThrows(IllegalArgumentException.class, () -> WebSession.rename(table, "late"));
        assertEquals("new", table.getName());
    }
}

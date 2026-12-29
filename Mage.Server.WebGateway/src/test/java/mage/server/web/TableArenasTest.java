package mage.server.web;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;

import java.util.Set;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class TableArenasTest {

    private static String read(String json) throws Exception {
        return TableArenas.read(new ObjectMapper().readTree(json));
    }

    @Test
    void readsTheChosenRoomAndTakesAnythingElseAsRandom() throws Exception {
        assertThat(read("{\"arena\":\"tavern\"}")).isEqualTo("tavern");
        assertThat(read("{\"arena\":\"own\"}")).isEqualTo("random");
        assertThat(read("{}")).isEqualTo("random");
        assertThat(read("{\"arena\":\"../x\"}")).isEqualTo("random");
        assertThat(read("{\"arena\":null}")).isIn("random", "null");
    }

    @Test
    void aTableKeepsItsRoomAndOneWithoutAChoiceIsRandom() {
        UUID table = UUID.randomUUID();
        assertThat(TableArenas.of(table)).isEqualTo("random");
        TableArenas.set(table, "hoard");
        assertThat(TableArenas.of(table)).isEqualTo("hoard");
        assertThat(TableArenas.of(null)).isEqualTo("random");
    }

    @Test
    void namesTheRoomThePagesPickForARandomOne() {
        // the same two games as in the page's tableArena.test.ts
        assertThat(TableArenas.startsIn(null, UUID.fromString("8c1f2a10-0000-4000-8000-000000000001"))).isEqualTo("random - galleon");
        assertThat(TableArenas.startsIn(null, UUID.fromString("f5dcbbf0-7544-4f58-bc08-ba0da986b200"))).isEqualTo("random - skyline");
        UUID table = UUID.randomUUID();
        TableArenas.set(table, "hoard");
        assertThat(TableArenas.startsIn(table, UUID.randomUUID())).isEqualTo("hoard");
    }

    @Test
    void theRoomChangesOnceAllTheOthersAgree() {
        UUID game = UUID.randomUUID();
        TableArenas.ask(game, "ann", "tavern", 0);
        assertThat(TableArenas.asker(game)).isEqualTo("ann");
        Set<String> others = Set.of("bob", "cy");
        assertThat(TableArenas.answer(game, "ann", "tavern", true, others, 0)).isNull();
        // a late yes to another room
        assertThat(TableArenas.answer(game, "bob", "grove", true, Set.of("bob"), 0)).isNull();
        assertThat(TableArenas.answer(game, "bob", "tavern", true, others, 0)).isNull();
        assertThat(TableArenas.answer(game, "cy", "tavern", true, others, 0).arena).isEqualTo("tavern");
        assertThat(TableArenas.answer(game, "cy", "tavern", true, others, 0)).isNull();
    }

    @Test
    void oneNoSettlesItAndTheAskerWaitsAMinute() {
        UUID game = UUID.randomUUID();
        TableArenas.ask(game, "ann", "tavern", 0);
        assertThat(TableArenas.answer(game, "bob", "tavern", false, Set.of("bob", "cy"), 1000).from).isEqualTo("ann");
        assertThatThrownBy(() -> TableArenas.ask(game, "ann", "hoard", 2000)).hasMessageContaining("minute");
        TableArenas.ask(game, "bob", "hoard", 2000);
        TableArenas.ask(game, "ann", "hoard", 1000 + TableArenas.AGAIN_MS);
    }
}

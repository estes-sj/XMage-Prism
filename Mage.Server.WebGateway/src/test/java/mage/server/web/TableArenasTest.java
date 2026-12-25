package mage.server.web;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;

import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

class TableArenasTest {

    private static String read(String json) throws Exception {
        return TableArenas.read(new ObjectMapper().readTree(json));
    }

    @Test
    void readsTheChosenRoomAndTakesAnythingElseAsRandom() throws Exception {
        assertThat(read("{\"arena\":\"tavern\"}")).isEqualTo("tavern");
        assertThat(read("{\"arena\":\"own\"}")).isEqualTo("own");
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
}

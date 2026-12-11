package mage.server.web;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class TableBracketsTest {

    private static List<Integer> read(String json) throws Exception {
        return TableBrackets.read(new ObjectMapper().readTree(json));
    }

    @Test
    void readsTheAllowedBracketsAndTreatsNoneOrAllAsNoRule() throws Exception {
        assertThat(read("{\"brackets\":[4,2,9]}")).containsExactly(2, 4);
        assertThat(read("{}")).isNull();
        assertThat(read("{\"brackets\":[2,3,4]}")).isNull();
    }

    @Test
    void aComputerSetToAnyGetsAnAllowedBracketAndOneSetOutsideIsRefused() {
        assertThat(TableBrackets.forComputer(List.of(3), 0)).isEqualTo(3);
        assertThat(TableBrackets.forComputer(List.of(4), 5)).isEqualTo(5);
        assertThat(TableBrackets.forComputer(null, 1)).isEqualTo(1);
        assertThatThrownBy(() -> TableBrackets.forComputer(List.of(2), 4)).hasMessageContaining("allows only bracket 1–2");
    }
}

package mage.server.web;

import org.junit.jupiter.api.Test;

import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class RematchesTest {

    @Test
    void whoLeftBeforeTheGameHasNoRematch() {
        UUID table = UUID.randomUUID();
        Rematches.made(table, Json.MAPPER.createObjectNode(), "ann");
        Rematches.joined(table, "bob");
        Rematches.left(table, "bob");
        assertThat(Rematches.of(table, "ann")).isNotNull();
        assertThatThrownBy(() -> Rematches.of(table, "bob")).isInstanceOf(IllegalArgumentException.class);
    }
}

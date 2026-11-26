package mage.server.web;

import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class AttemptsTest {

    @Test
    void locksAfterFiveWrongGuesses() {
        Attempts.CODES.clear("ann");
        for (int i = 0; i < Attempts.MAX_WRONG; i++) {
            Attempts.CODES.guard("ann");
            Attempts.CODES.miss("ann");
        }
        assertThatThrownBy(() -> Attempts.CODES.guard("ann")).hasMessageContaining("Too many");
        Attempts.CODES.clear("ann");
        Attempts.CODES.guard("ann");
    }

    @Test
    void checkingANameKeepsNothing() {
        int before = Attempts.PASSWORDS.size();
        for (int i = 0; i < 1000; i++) {
            Attempts.PASSWORDS.guard("flood" + i);
        }
        assertThat(Attempts.PASSWORDS.size()).isEqualTo(before);
    }

    @Test
    void aFloodOfNamesStaysBounded() {
        long t0 = System.nanoTime();
        for (int i = 0; i < Attempts.MAX_NAMES + 20_000; i++) {
            Attempts.CODES.miss("many" + i);
        }
        assertThat(Attempts.CODES.size()).isLessThanOrEqualTo(Attempts.MAX_NAMES);
        // one sweep a minute, not one per miss: 120,000 misses take well under a few seconds
        assertThat(System.nanoTime() - t0).isLessThan(5_000_000_000L);
        for (int i = 0; i < Attempts.MAX_NAMES + 20_000; i++) {
            Attempts.CODES.clear("many" + i);
        }
    }
}

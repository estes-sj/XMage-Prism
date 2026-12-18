package mage.server.web;

import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class AttemptsTest {

    @Test
    void oneAddressLocksAfterFiveGuessesAndOtherAddressesStillTry() {
        Attempts.CODES.success("ann", "1.1.1.1");
        for (int i = 0; i < Attempts.MAX_WRONG; i++) {
            Attempts.CODES.attempt("ann", "1.1.1.1");
        }
        assertThatThrownBy(() -> Attempts.CODES.attempt("ann", "1.1.1.1")).hasMessageContaining("Too many");
        Attempts.CODES.attempt("ann", "2.2.2.2");
        Attempts.CODES.success("ann", "1.1.1.1");
        Attempts.CODES.attempt("ann", "1.1.1.1");
        Attempts.CODES.success("ann", "1.1.1.1");
    }

    @Test
    void allAddressesTogetherLockTheNameAndARightGuessEndsIt() {
        Attempts.CODES.success("bea", "x");
        for (int i = 0; i < Attempts.MAX_PER_NAME; i++) {
            Attempts.CODES.attempt("bea", "10.0.0." + i);
        }
        assertThatThrownBy(() -> Attempts.CODES.attempt("bea", "fresh")).hasMessageContaining("Too many");
        Attempts.CODES.success("bea", "owner");
        Attempts.CODES.attempt("bea", "owner");
        Attempts.CODES.success("bea", "owner");
    }

    @Test
    void aRateLimitCountsEachAddressAloneAndForgetsAfterItsWindow() throws InterruptedException {
        Attempts rate = new Attempts("Too many", 3, 0, 200L);
        for (int i = 0; i < 3; i++) {
            rate.attempt("q", "1.1.1.1");
        }
        assertThatThrownBy(() -> rate.attempt("q", "1.1.1.1")).hasMessageContaining("Too many");
        // no limit for all addresses together: many addresses never lock one another
        for (int i = 0; i < 50; i++) {
            rate.attempt("q", "10.0.0." + i);
        }
        Thread.sleep(250);
        rate.attempt("q", "1.1.1.1");
    }

    @Test
    void aFloodOfNamesStaysBounded() {
        long t0 = System.nanoTime();
        for (int i = 0; i < Attempts.MAX_NAMES + 20_000; i++) {
            Attempts.CODES.attempt("many" + i, "ip");
        }
        assertThat(Attempts.CODES.size()).isLessThanOrEqualTo(Attempts.MAX_NAMES);
        // one sweep a minute, not one per miss: 120,000 misses take well under a few seconds
        assertThat(System.nanoTime() - t0).isLessThan(5_000_000_000L);
        for (int i = 0; i < Attempts.MAX_NAMES + 20_000; i++) {
            Attempts.CODES.success("many" + i, "ip");
        }
    }
}

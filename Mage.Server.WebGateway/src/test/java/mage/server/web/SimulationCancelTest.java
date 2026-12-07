package mage.server.web;

import mage.abilities.effects.ContinuousEffects;
import mage.util.ThreadUtils;
import org.junit.jupiter.api.Test;

import java.util.concurrent.atomic.AtomicReference;

import static org.assertj.core.api.Assertions.assertThat;

/** The ContinuousEffects patch: a cancelled (interrupted) AI simulation stops at the next effects pass. */
class SimulationCancelTest {

    private static Throwable run(String threadName) throws InterruptedException {
        AtomicReference<Throwable> thrown = new AtomicReference<>();
        Thread t = new Thread(() -> {
            Thread.currentThread().interrupt();
            try {
                new ContinuousEffects().getLayeredEffects(null);
            } catch (Throwable e) {
                thrown.set(e);
            }
        }, threadName);
        t.start();
        t.join();
        return thrown.get();
    }

    @Test
    void anInterruptedSimulationStops() throws Exception {
        assertThat(run(ThreadUtils.THREAD_PREFIX_AI_SIMULATION_MAD + " - 1")).isInstanceOf(IllegalStateException.class).hasMessage("AI simulation cancelled");
    }

    @Test
    void otherThreadsAreLeftAlone() throws Exception {
        // a null game fails further on, but not at the check
        Throwable e = run("GAME 1");
        assertThat(e == null ? null : e.getMessage()).isNotEqualTo("AI simulation cancelled");
    }
}

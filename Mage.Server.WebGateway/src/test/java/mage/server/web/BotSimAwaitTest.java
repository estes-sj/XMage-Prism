package mage.server.web;

import org.junit.jupiter.api.Test;

import java.util.concurrent.CompletableFuture;
import java.util.concurrent.atomic.AtomicLong;

import static org.assertj.core.api.Assertions.assertThat;

class BotSimAwaitTest {

    @Test
    void timeInTheQueueDoesNotCountOnceTheWorkStarts() throws Exception {
        AtomicLong started = new AtomicLong();
        CompletableFuture<String> f = new CompletableFuture<>();
        // queued for almost the whole limit, then started: it still gets its full time
        long submitted = System.currentTimeMillis() - 7_900;
        new Thread(() -> {
            try {
                Thread.sleep(50);
                started.set(System.currentTimeMillis());
                Thread.sleep(500);
                f.complete("done");
            } catch (InterruptedException ignored) {
                // test ends
            }
        }).start();
        assertThat(BotSim.await(f, started, submitted)).isEqualTo("done");
    }
}

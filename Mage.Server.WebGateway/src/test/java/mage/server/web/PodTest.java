package mage.server.web;

import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.stream.IntStream;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class PodTest {

    /** four seats, packs of the numbers 0-3, 10-13, 20-23, 30-33; computers take the highest */
    private static Pod<Integer> pod(int people, int packs) {
        AtomicInteger n = new AtomicInteger();
        return new Pod<>(4, packs, people, () -> {
            int at = n.getAndIncrement() * 10;
            return IntStream.range(at, at + 4).boxed().toList();
        }, (hand, picks) -> hand.stream().max(Integer::compare).orElseThrow());
    }

    @Test
    void packsGoLeftThenRightAndEveryoneEndsWithTheSameNumber() {
        Pod<Integer> pod = pod(1, 2);
        assertThat(pod.hand(0)).containsExactly(0, 1, 2, 3);
        pod.take(0, 1);
        // the pack of the last seat comes round, without the card its computer took
        assertThat(pod.hand(0)).containsExactly(30, 31, 32);
        assertThat(pod.pick).isEqualTo(2);
        assertThatThrownBy(() -> pod.take(0, 1)).hasMessageContaining("not in your pack");
        for (int i = 0; i < 3; i++) pod.take(0, pod.hand(0).get(0));
        assertThat(pod.pack).isEqualTo(2);
        pod.take(0, 40);
        assertThat(pod.hand(0)).containsExactly(50, 51, 52);
        for (int i = 0; i < 3; i++) pod.take(0, pod.hand(0).get(0));
        assertThat(pod.over).isTrue();
        assertThat(pod.picks).allMatch(p -> p.size() == 8);
        assertThat(pod.picks.stream().flatMap(List::stream).distinct().count()).isEqualTo(32);
    }

    @Test
    void theRoundWaitsForEveryPersonAndAComputerTakesOverFromOneWhoLeaves() {
        Pod<Integer> pod = pod(2, 1);
        pod.take(0, 3);
        assertThat(pod.waitsFor(0)).isFalse();
        assertThat(pod.waitsFor(1)).isTrue();
        assertThat(pod.hand(0)).isEmpty();
        pod.leave(1);
        assertThat(pod.pick).isEqualTo(2);
        assertThat(pod.picks.get(1)).containsExactly(13);
        pod.takeBest(0);
        assertThat(pod.picks.get(0)).containsExactly(3, 32);
    }
}

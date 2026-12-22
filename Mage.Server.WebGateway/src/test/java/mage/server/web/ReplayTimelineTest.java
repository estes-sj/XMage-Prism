package mage.server.web;

import mage.server.web.dto.Dto;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

public class ReplayTimelineTest {

    private static ReplayTimeline.Frame f(int turn, String step, int bob, int creatures, Set<String> out, Set<String> commanders) {
        return new ReplayTimeline.Frame(turn, step, "Ann", Map.of("Ann", 20, "Bob", bob), out, creatures, commanders);
    }

    @Test
    public void picksTheBigMomentsAndEachStepOnce() {
        Dto.ReplayTimeline line = ReplayTimeline.of(List.of(
                f(1, "UPKEEP", 20, 0, Set.of(), Set.of()),
                f(1, "UPKEEP", 18, 5, Set.of(), Set.of("Ann casts Krenko")),
                f(1, "DRAW", 18, 5, Set.of(), Set.of("Ann casts Krenko")),
                f(2, "DRAW", 9, 0, Set.of(), Set.of()),
                f(2, "DRAW", 9, 0, Set.of("Bob"), Set.of())));
        Assertions.assertEquals(5, line.size());
        Assertions.assertEquals(List.of(0, 2, 3), line.steps().stream().map(Dto.ReplayStep::index).collect(Collectors.toList()));
        Assertions.assertEquals(List.of("commander 1", "hit 3", "wipe 3", "out 4"), line.moments().stream().map(m -> m.kind() + " " + m.index()).collect(Collectors.toList()));
    }
}

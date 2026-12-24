package mage.server.web;

import java.util.ArrayList;
import java.util.List;
import java.util.function.BiFunction;
import java.util.function.Supplier;

/**
 * The packs of a booster draft going round a table: everyone takes one card, then the packs move on, to the left in the
 * first and third pack and to the right in the second. Seats without a person take what `best` says. Not thread safe.
 */
final class Pod<T> {

    final int seats;
    final int packs;
    final List<List<T>> picks = new ArrayList<>();
    private final Supplier<List<T>> booster;
    /** the pack in hand and the cards taken so far, to the card a computer takes */
    private final BiFunction<List<T>, List<T>, T> best;
    private final List<List<T>> hands = new ArrayList<>();
    private final boolean[] person;
    private final boolean[] done;
    /** both from 1 */
    int pack = 0;
    int pick = 1;
    boolean over;

    Pod(int seats, int packs, int people, Supplier<List<T>> booster, BiFunction<List<T>, List<T>, T> best) {
        this.seats = seats;
        this.packs = packs;
        this.booster = booster;
        this.best = best;
        person = new boolean[seats];
        done = new boolean[seats];
        for (int i = 0; i < seats; i++) {
            picks.add(new ArrayList<>());
            person[i] = i < people;
        }
        open();
    }

    private void open() {
        pack++;
        pick = 1;
        hands.clear();
        for (int i = 0; i < seats; i++) hands.add(new ArrayList<>(booster.get()));
        deal();
    }

    /** the start of a round: a seat whose pack is empty (packs may differ in size) has nothing to take */
    private void deal() {
        for (int i = 0; i < seats; i++) done[i] = hands.get(i).isEmpty();
        settle();
    }

    List<T> hand(int seat) {
        return done[seat] ? List.of() : hands.get(seat);
    }

    boolean waitsFor(int seat) {
        return !over && person[seat] && !done[seat];
    }

    void take(int seat, T card) {
        if (over || done[seat] || !hands.get(seat).remove(card)) throw new IllegalArgumentException("That card is not in your pack now.");
        picks.get(seat).add(card);
        done[seat] = true;
        settle();
    }

    /** the computer's choice for a seat whose time is up */
    void takeBest(int seat) {
        take(seat, best.apply(hands.get(seat), picks.get(seat)));
    }

    /** a person who left: a computer goes on from their cards */
    void leave(int seat) {
        person[seat] = false;
        if (!over) settle();
    }

    /** once every person has picked, the computers do and the packs move on */
    private void settle() {
        for (int i = 0; i < seats; i++) if (waitsFor(i)) return;
        for (int i = 0; i < seats; i++) {
            if (done[i]) continue;
            T card = best.apply(hands.get(i), picks.get(i));
            hands.get(i).remove(card);
            picks.get(i).add(card);
            done[i] = true;
        }
        if (hands.stream().allMatch(List::isEmpty)) {
            if (pack >= packs) over = true;
            else open();
            return;
        }
        java.util.Collections.rotate(hands, pack % 2 == 1 ? 1 : -1);
        pick++;
        deal();
    }
}

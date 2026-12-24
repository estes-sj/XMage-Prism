package mage.server.web;

import java.util.ArrayList;
import java.util.List;

/**
 * Win this turn: a set board in a real game against a computer that only blocks. The board goes down like a saved one,
 * see GameSnapshots. The other side has no cards in hand and no lands, so nothing but its blocks can surprise.
 */
// shortcut: the puzzles are in the code, move them to a file once people send in their own
final class Puzzles {

    /**
     * @param board lines of "you|foe|hand Card Name", an x and a number at the end for several
     * @param learned said once it is solved
     */
    record Puzzle(String id, String title, String goal, String hint, String learned, int foeLife, String board) {

        /** the board as a saved one: this player, then the computer, who takes the seat no person fills */
        List<String> lines(String me) {
            List<String> out = new ArrayList<>();
            int index = 0;
            for (String side : List.of("you", "foe")) {
                out.add("player\t" + (side.equals("you") ? me : "the computer of a puzzle"));
                out.add("life\t" + (side.equals("you") ? 20 : foeLife));
                for (String line : board.strip().split("\n")) {
                    String[] f = line.strip().split(" ", 2);
                    String name = f[1].replaceAll(" x\\d+$", "");
                    int n = name.equals(f[1]) ? 1 : Integer.parseInt(f[1].substring(name.length() + 2));
                    for (int i = 0; i < n; i++) {
                        if (f[0].equals("hand") && side.equals("you")) out.add("hand\t\t\t" + name);
                        else if (f[0].equals(side)) out.add("battlefield\t\t\t" + name + "\tuntapped\t\t\tfront\t" + index++ + "\t\t");
                    }
                }
                // cards to draw that help nobody
                for (int i = 0; i < 10; i++) out.add("library\t\t\tWastes");
            }
            return out;
        }
    }

    static final List<Puzzle> ALL = List.of(
            new Puzzle("wait", "Wait for the block", "Your opponent is at 8 life. Win this turn.",
                    "Whatever you make large before blocks will be blocked.",
                    "A trick is worth most after blocks: your opponent chose without knowing.", 8, """
                    you Grizzly Bears x2
                    you Mountain
                    you Forest
                    hand Giant Growth
                    hand Lightning Bolt
                    foe Runeclaw Bear
                    """),
            new Puzzle("collar", "One is enough", "Your opponent is at 5 life behind a wall with toughness 8. Win this turn.",
                    "How much damage is lethal to a wall when the attacker has deathtouch?",
                    "With deathtouch one point is lethal damage, so trample carries all the rest over.", 5, """
                    you Colossal Dreadmaw
                    you Basilisk Collar
                    you Forest x2
                    foe Wall of Stone
                    """),
            new Puzzle("twice", "Use it twice", "Your opponent is at 10 life. Win this turn.",
                    "Giant Growth lasts until the end of the turn, and combat is not the end of the turn.",
                    "A creature that has dealt its damage can still be thrown.", 10, """
                    you Grizzly Bears x2
                    you Mountain x2
                    you Forest
                    hand Giant Growth
                    hand Fling
                    foe Wall of Stone
                    """),
            new Puzzle("order", "The right order", "Your opponent is at 8 life. You have one creature. Win this turn.",
                    "Read the second half of Temur Battle Rage, and when it looks at your creatures.",
                    "The spell you cast last resolves first. Battle Rage gives trample only if a creature has power 4 when it resolves.", 8, """
                    you Grizzly Bears
                    you Mountain x2
                    you Forest
                    hand Giant Growth
                    hand Temur Battle Rage
                    foe Runeclaw Bear
                    """),
            new Puzzle("last", "Who goes last", "Your opponent is at 4 life, and nobody without flying can attack. Win this turn.",
                    "Viscera Seer can sacrifice itself. Then who sacrifices Blood Artist?",
                    "Count the sacrifices from the last one back: Blood Artist sees its own death too.", 4, """
                    you Blood Artist
                    you Viscera Seer
                    you Grizzly Bears x2
                    you Swamp
                    hand Village Rites
                    foe Moat
                    """));

    private Puzzles() {
    }

    static Puzzle of(String id) {
        return ALL.stream().filter(p -> p.id().equals(id)).findFirst().orElseThrow(() -> new IllegalArgumentException("That puzzle is gone."));
    }
}

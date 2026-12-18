package mage.server.web;

import mage.constants.TableState;
import mage.game.Seat;
import mage.players.PlayerType;
import mage.server.managers.ManagerFactory;
import org.apache.log4j.Logger;

import java.util.Arrays;
import java.util.stream.Stream;

/**
 * Server-wide limits the engine leaves open. Its maxAiOpponents only counts one tournament, and a game past
 * maxGameThreads waits in a queue with no word to its players, so both are refused here with a reason.
 */
final class ServerLimits {

    private static final Logger logger = Logger.getLogger(ServerLimits.class);

    /** Computer players across all tables: MAX_AI_PLAYERS, or 7 per GB of Java heap. */
    static final int MAX_AI = maxAi(System.getenv("MAX_AI_PLAYERS"), Runtime.getRuntime().maxMemory());

    private ServerLimits() {
    }

    // a game with 3 computers took about 0.2 GB past a 1.7 GB base in the load test of 2026-12-18
    static int maxAi(String env, long heapBytes) {
        if (env != null && !env.isBlank()) return Integer.parseInt(env.trim());
        return (int) Math.round(heapBytes / (double) (1L << 30)) * 7;
    }

    static int computers(Stream<PlayerType> seats) {
        return (int) seats.filter(t -> t != null && t.isAI() && t.isWorkablePlayer()).count();
    }

    /** Refuses `adding` more computer players when the tables that have not finished already hold the most. */
    static void checkComputers(ManagerFactory managers, int adding) {
        if (adding == 0) return;
        int now = computers(managers.tableManager().getTables().stream()
                .filter(t -> t.getState() != TableState.FINISHED)
                .flatMap(t -> Arrays.stream(t.getSeats()).map(Seat::getPlayerType)));
        if (now + adding > MAX_AI) {
            logger.info("computer player limit hit: " + now + " in use, " + adding + " asked, limit " + MAX_AI);
            throw new IllegalArgumentException("The server is running as many computer players as it can right now ("
                    + MAX_AI + "). Try again in a few minutes, or play against people.");
        }
    }

    /** Refuses a new game when every game thread is busy: the engine would queue it and its players would wait on a frozen table. */
    static void checkGames(ManagerFactory managers) {
        int max = managers.configSettings().getMaxGameThreads();
        int now = managers.gameManager().getNumberActiveGames();
        if (now >= max) {
            logger.info("game limit hit: " + now + " games, limit " + max);
            throw new IllegalArgumentException("The server is running its most games at once right now ("
                    + max + "). Try again in a few minutes.");
        }
    }
}

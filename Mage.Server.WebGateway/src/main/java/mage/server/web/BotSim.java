package mage.server.web;

import mage.constants.RangeOfInfluence;
import mage.game.Game;
import mage.players.PlayerType;
import mage.server.game.PlayerFactory;

import java.lang.reflect.InvocationTargetException;
import java.lang.reflect.Method;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.Callable;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.TimeoutException;
import java.util.concurrent.atomic.AtomicInteger;

/**
 * The bots' look-ahead: fair game copies and their decision trees, from the monte carlo plugin's SimTree (a patch). The
 * plugin lives in its own class loader, so SimTree is reached by reflection through it. Simulations run on two threads
 * with a time cap; a call that runs over is interrupted and its tree closed.
 */
final class BotSim {

    static final int MAX_WORLDS = 8;
    static final int MAX_NODES = 1200;
    static final int MAX_EXPAND = 16;
    private static final long CALL_MS = 8_000;
    /**
     * Every unexpanded node holds a game copy (measured at skill 5 from turn 10: live heap against open nodes over three
     * full collections, about 2.5 MB each; 3 MB budgeted). All open trees together may hold half the heap in copies, so
     * bots never run the server out of memory (production exits on an OutOfMemoryError). On a 4 GB heap: 682 copies.
     */
    static final long COPY_BYTES = 3L << 20;
    static final int COPY_BUDGET = (int) Math.max(64, Runtime.getRuntime().maxMemory() / 2 / COPY_BYTES);
    /** game copies held per open tree */
    private static final Map<String, Integer> COPIES = new java.util.concurrent.ConcurrentHashMap<>();
    /**
     * The old generation as the last collection left it, mad's look-ahead included. After a young collection that still
     * counts garbage only a mixed or full collection frees (1.9-2.3 GB read while 0.4-0.5 GB was live), so it is only a
     * backstop: past 80% of the heap no simulation grows. (The out-of-memory exits seen in benches were mad's own
     * look-ahead: about 1700 game copies live with no bot tree open.)
     */
    private static final java.lang.management.MemoryPoolMXBean OLD = java.lang.management.ManagementFactory.getMemoryPoolMXBeans()
            .stream().filter(p -> p.getType() == java.lang.management.MemoryType.HEAP && p.getName().contains("Old"))
            .findFirst().orElse(null);

    private static final AtomicInteger THREADS = new AtomicInteger();
    // the engine only lets known threads run a game (ThreadUtils.isRunGameThread) and stops an interrupted simulation
    // only on threads with the mad prefix (patches/ContinuousEffects.patch), so these threads carry that prefix
    private static final ExecutorService POOL = Executors.newFixedThreadPool(2, r -> {
        Thread t = new Thread(r, mage.util.ThreadUtils.THREAD_PREFIX_AI_SIMULATION_MAD + " bot-" + THREADS.incrementAndGet());
        t.setDaemon(true);
        return t;
    });

    private static volatile Method open, roots, expand, close;

    private BotSim() {
    }

    private static synchronized void load() {
        if (open != null) return;
        try {
            Class<?> any = PlayerFactory.instance.createPlayer(PlayerType.COMPUTER_MONTE_CARLO, "sim", RangeOfInfluence.ALL, 4)
                    .orElseThrow(() -> new IllegalStateException("no monte carlo player")).getClass();
            Class<?> tree = any.getClassLoader().loadClass("mage.player.ai.SimTree");
            roots = tree.getMethod("roots", String.class);
            expand = tree.getMethod("expand", String.class, String.class);
            close = tree.getMethod("close", String.class);
            open = tree.getMethod("open", Game.class, UUID.class, int.class, int.class);
        } catch (Exception e) {
            throw new IllegalStateException("Simulations need the monte carlo plugin: " + e.getMessage(), e);
        }
    }

    static String open(Game game, UUID playerId, int worlds, int maxNodes) {
        load();
        requireRoom();
        String tree = (String) call(() -> open.invoke(null, game, playerId, worlds, maxNodes), null);
        COPIES.put(tree, worlds);
        return tree;
    }

    /** game copies held by all open trees */
    static int copies() {
        return COPIES.values().stream().mapToInt(Integer::intValue).sum();
    }

    /** MB the old generation held after its last collection, or -1 when unknown */
    static long oldAfterGcMb() {
        java.lang.management.MemoryUsage after = OLD == null ? null : OLD.getCollectionUsage();
        return after == null ? -1 : after.getUsed() >> 20;
    }

    private static void requireRoom() {
        long maxMb = Runtime.getRuntime().maxMemory() >> 20;
        int copies = copies();
        long old = oldAfterGcMb();
        if (copies >= COPY_BUDGET || old > maxMb * 8 / 10) {
            String why = copies >= COPY_BUDGET ? copies + " of " + COPY_BUDGET + " game copies"
                    : "heap " + old + " of " + maxMb + " MB in use after collection";
            throw new IllegalArgumentException("The server has no memory to spare for simulations right now (" + why + ").");
        }
    }

    /** an expanded node drops its copy, each child holds one; a tree closed meanwhile stays closed */
    private static void expanded(String treeId, int nodes, int children) {
        COPIES.computeIfPresent(treeId, (k, v) -> Math.max(0, v - nodes + children));
    }

    @SuppressWarnings("unchecked")
    static List<Map<String, Object>> roots(String treeId) {
        load();
        return (List<Map<String, Object>>) call(() -> roots.invoke(null, treeId), treeId);
    }

    @SuppressWarnings("unchecked")
    static List<Map<String, Object>> expand(String treeId, String nodeId) {
        load();
        requireRoom();
        List<Map<String, Object>> out = (List<Map<String, Object>>) call(() -> expand.invoke(null, treeId, nodeId), treeId);
        expanded(treeId, 1, out.size());
        return out;
    }

    /**
     * Expands several nodes at once on the simulation threads (each node has its own game copy). One deadline for the
     * whole call; when it passes, every expansion still running is stopped and the tree closed. ms gets the call's wall
     * time and the sum of the expansions' own times, in milliseconds.
     */
    @SuppressWarnings("unchecked")
    static Map<String, List<Map<String, Object>>> expandAll(String treeId, List<String> nodeIds, long[] ms) {
        load();
        requireRoom();
        long start = System.nanoTime();
        java.util.concurrent.atomic.AtomicLong nodeNanos = new java.util.concurrent.atomic.AtomicLong();
        Map<String, Future<Object>> running = new java.util.LinkedHashMap<>();
        java.util.concurrent.atomic.AtomicLong started = new java.util.concurrent.atomic.AtomicLong();
        long submitted = System.currentTimeMillis();
        for (String nodeId : nodeIds) running.put(nodeId, POOL.submit(() -> {
            started.compareAndSet(0, System.currentTimeMillis());
            long t = System.nanoTime();
            try {
                return expand.invoke(null, treeId, nodeId);
            } finally {
                nodeNanos.addAndGet(System.nanoTime() - t);
            }
        }));
        Map<String, List<Map<String, Object>>> out = new java.util.LinkedHashMap<>();
        try {
            for (Map.Entry<String, Future<Object>> e : running.entrySet()) {
                out.put(e.getKey(), (List<Map<String, Object>>) await(e.getValue(), started, submitted));
            }
            expanded(treeId, out.size(), out.values().stream().mapToInt(List::size).sum());
            ms[0] = (System.nanoTime() - start) / 1_000_000;
            ms[1] = nodeNanos.get() / 1_000_000;
            return out;
        } catch (TimeoutException e) {
            running.values().forEach(f -> f.cancel(true));
            close(treeId);
            throw new IllegalArgumentException("The simulation took too long and was stopped.");
        } catch (InterruptedException e) {
            running.values().forEach(f -> f.cancel(true));
            Thread.currentThread().interrupt();
            throw new IllegalStateException("interrupted");
        } catch (ExecutionException e) {
            running.values().forEach(f -> f.cancel(true));
            Throwable cause = e.getCause() instanceof InvocationTargetException ? e.getCause().getCause() : e.getCause();
            if (cause instanceof IllegalArgumentException) throw (IllegalArgumentException) cause;
            throw new IllegalStateException("simulation failed: " + cause, cause);
        }
    }

    static void close(String treeId) {
        if (treeId == null) return;
        COPIES.remove(treeId);
        if (close == null) return;
        try {
            close.invoke(null, treeId);
        } catch (Exception ignored) {
            // closing an unknown tree is fine
        }
    }

    /**
     * Waits for f: CALL_MS from when the call's work started, and at most CALL_MS in the queue before that, so time
     * spent behind another bot's work does not count against this one.
     */
    static <T> T await(Future<T> f, java.util.concurrent.atomic.AtomicLong started, long submitted)
            throws TimeoutException, InterruptedException, ExecutionException {
        while (true) {
            long from = started.get();
            long left = (from == 0 ? submitted : from) + CALL_MS - System.currentTimeMillis();
            if (left <= 0) {
                throw new TimeoutException();
            }
            try {
                return f.get(Math.min(left, 100), TimeUnit.MILLISECONDS);
            } catch (TimeoutException e) {
                // look again: the work may have started meanwhile
            }
        }
    }

    private static Object call(Callable<Object> body, String treeId) {
        java.util.concurrent.atomic.AtomicLong started = new java.util.concurrent.atomic.AtomicLong();
        long submitted = System.currentTimeMillis();
        Future<Object> f = POOL.submit(() -> {
            started.compareAndSet(0, System.currentTimeMillis());
            return body.call();
        });
        try {
            return await(f, started, submitted);
        } catch (TimeoutException e) {
            f.cancel(true);
            close(treeId);
            throw new IllegalArgumentException("The simulation took too long and was stopped.");
        } catch (InterruptedException e) {
            f.cancel(true);
            Thread.currentThread().interrupt();
            throw new IllegalStateException("interrupted");
        } catch (ExecutionException e) {
            Throwable cause = e.getCause() instanceof InvocationTargetException ? e.getCause().getCause() : e.getCause();
            if (cause instanceof IllegalArgumentException) throw (IllegalArgumentException) cause;
            throw new IllegalStateException("simulation failed: " + cause, cause);
        }
    }
}

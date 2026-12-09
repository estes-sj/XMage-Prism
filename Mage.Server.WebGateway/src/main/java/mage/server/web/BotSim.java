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
        return (String) call(() -> open.invoke(null, game, playerId, worlds, maxNodes), null);
    }

    @SuppressWarnings("unchecked")
    static List<Map<String, Object>> roots(String treeId) {
        load();
        return (List<Map<String, Object>>) call(() -> roots.invoke(null, treeId), treeId);
    }

    @SuppressWarnings("unchecked")
    static List<Map<String, Object>> expand(String treeId, String nodeId) {
        load();
        return (List<Map<String, Object>>) call(() -> expand.invoke(null, treeId, nodeId), treeId);
    }

    /**
     * Expands several nodes at once on the simulation threads (each node has its own game copy). One deadline for the
     * whole call; when it passes, every expansion still running is stopped and the tree closed.
     */
    @SuppressWarnings("unchecked")
    static Map<String, List<Map<String, Object>>> expandAll(String treeId, List<String> nodeIds) {
        load();
        Map<String, Future<Object>> running = new java.util.LinkedHashMap<>();
        for (String nodeId : nodeIds) running.put(nodeId, POOL.submit(() -> expand.invoke(null, treeId, nodeId)));
        long deadline = System.currentTimeMillis() + CALL_MS;
        Map<String, List<Map<String, Object>>> out = new java.util.LinkedHashMap<>();
        try {
            for (Map.Entry<String, Future<Object>> e : running.entrySet()) {
                long left = Math.max(1, deadline - System.currentTimeMillis());
                out.put(e.getKey(), (List<Map<String, Object>>) e.getValue().get(left, TimeUnit.MILLISECONDS));
            }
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
        if (treeId == null || close == null) return;
        try {
            close.invoke(null, treeId);
        } catch (Exception ignored) {
            // closing an unknown tree is fine
        }
    }

    private static Object call(Callable<Object> body, String treeId) {
        Future<Object> f = POOL.submit(body);
        try {
            return f.get(CALL_MS, TimeUnit.MILLISECONDS);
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

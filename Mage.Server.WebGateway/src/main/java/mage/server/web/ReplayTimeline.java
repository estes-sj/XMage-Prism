package mage.server.web;

import mage.cards.Card;
import mage.game.Game;
import mage.game.GameState;
import mage.game.permanent.Permanent;
import mage.game.stack.Spell;
import mage.game.stack.StackObject;
import mage.players.Player;
import mage.server.game.GameReplay;
import mage.server.web.dto.Dto;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

/** Reads a whole saved game once and picks out where it turned, for the line under a replay. */
final class ReplayTimeline {

    /** life lost at once that is worth a mark */
    static final int BIG_HIT = 8;
    static final int WIPE = 4;

    /** what one state shows of the table, apart from the engine so it can be tested */
    record Frame(int turn, String step, String active, Map<String, Integer> life, Set<String> out, int creatures, Set<String> commanders) {
    }

    private static final Map<UUID, Dto.ReplayTimeline> CACHE = java.util.Collections.synchronizedMap(new LinkedHashMap<>(16, 0.75f, true) {
        @Override
        protected boolean removeEldestEntry(Map.Entry<UUID, Dto.ReplayTimeline> eldest) {
            return size() > 20;
        }
    });

    private ReplayTimeline() {
    }

    /** one at a time: a long game is a big file */
    static synchronized Dto.ReplayTimeline of(UUID gameId) {
        Dto.ReplayTimeline known = CACHE.get(gameId);
        if (known != null) {
            return known;
        }
        GameReplay replay = new GameReplay(gameId);
        List<Frame> frames = new ArrayList<>();
        replay.start();
        for (GameState state = replay.next(); state != null; state = replay.next()) {
            frames.add(frame(state, replay.getGame()));
        }
        Dto.ReplayTimeline line = of(frames);
        CACHE.put(gameId, line);
        return line;
    }

    private static Frame frame(GameState state, Game game) {
        Map<String, Integer> life = new LinkedHashMap<>();
        Set<String> out = new HashSet<>();
        String active = "";
        for (Player p : state.getPlayers().values()) {
            life.put(p.getName(), p.getLife());
            if (p.hasLost() || p.hasLeft()) out.add(p.getName());
            if (p.getId().equals(state.getActivePlayerId())) active = p.getName();
        }
        int creatures = 0;
        for (Permanent p : state.getBattlefield().getAllActivePermanents()) {
            if (p.getCardType().contains(mage.constants.CardType.CREATURE)) creatures++;
        }
        Set<String> commanders = new HashSet<>();
        for (StackObject o : state.getStack()) {
            if (!(o instanceof Spell)) continue;
            Player by = state.getPlayers().get(o.getControllerId());
            Card card = ((Spell) o).getCard();
            if (by != null && card != null && by.getCommandersIds() != null && by.getCommandersIds().contains(card.getMainCard().getId())) {
                commanders.add(by.getName() + " casts " + card.getName());
            }
        }
        String step = state.getTurnStepType() == null ? "" : state.getTurnStepType().name();
        return new Frame(state.getTurnNum(), step, active, life, out, creatures, commanders);
    }

    static Dto.ReplayTimeline of(List<Frame> frames) {
        List<Dto.ReplayStep> steps = new ArrayList<>();
        List<Dto.ReplayMoment> moments = new ArrayList<>();
        Set<String> cast = new HashSet<>();
        Map<String, Integer> hitIn = new HashMap<>();
        Frame before = null;
        for (int i = 0; i < frames.size(); i++) {
            Frame f = frames.get(i);
            boolean stepBegins = before == null || before.turn() != f.turn() || !before.step().equals(f.step());
            if (stepBegins) {
                steps.add(new Dto.ReplayStep(i, f.turn(), f.step(), f.active()));
            }
            if (before != null) {
                for (Map.Entry<String, Integer> now : f.life().entrySet()) {
                    int lost = before.life().getOrDefault(now.getKey(), now.getValue()) - now.getValue();
                    if (lost >= BIG_HIT) {
                        moments.add(new Dto.ReplayMoment(i, f.turn(), "hit", now.getKey() + " loses " + lost + " life"));
                    }
                }
                for (String name : f.out()) {
                    if (!before.out().contains(name)) {
                        moments.add(new Dto.ReplayMoment(i, f.turn(), "out", name + " is out"));
                    }
                }
                // a leaver takes their creatures along: that is no wipe
                if (f.out().size() == before.out().size() && before.creatures() - f.creatures() >= WIPE) {
                    moments.add(new Dto.ReplayMoment(i, f.turn(), "wipe", (before.creatures() - f.creatures()) + " creatures leave the table"));
                }
            }
            for (String line : f.commanders()) {
                if (cast.add(line)) {
                    moments.add(new Dto.ReplayMoment(i, f.turn(), "commander", line));
                }
            }
            before = f;
        }
        return new Dto.ReplayTimeline(frames.size(), steps, moments);
    }
}

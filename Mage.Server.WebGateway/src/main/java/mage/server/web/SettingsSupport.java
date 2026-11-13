package mage.server.web;

import mage.players.net.SkipPrioritySteps;
import mage.players.net.UserData;
import mage.players.net.UserGroup;
import mage.players.net.UserSkipPrioritySteps;
import mage.server.web.dto.Dto;

/**
 * Converts the wire settings to the engine's {@link UserData}. The defaults are the Swing client's
 * (PreferencesDialog.getUserData) with the engine's own step stops: your main phases, attackers, blockers when
 * you have creatures, end phases and new objects on the stack.
 */
final class SettingsSupport {

    private SettingsSupport() {
    }

    static Dto.Settings defaults() {
        Dto.StepStops none = new Dto.StepStops(false, false, true, false, false, true, false);
        Dto.StepStops other = new Dto.StepStops(false, false, true, false, false, true, false);
        Dto.Stops stops = new Dto.Stops(none, other, true, true, false, true, true, true);
        return new Dto.Settings(true, true, true, true, true, 1, true, false, true, stops);
    }

    static UserData toUserData(Dto.Settings s, String userIdStr) {
        UserSkipPrioritySteps steps = new UserSkipPrioritySteps();
        Dto.Stops st = s.stops() == null ? defaults().stops() : s.stops();
        apply(steps.getYourTurn(), st.yourTurn());
        apply(steps.getOpponentTurn(), st.opponentTurn());
        steps.setStopOnDeclareAttackersDuringSkipActions(st.declareAttackers());
        steps.setStopOnDeclareBlockersWithAnyPermanents(st.blockersWithAnyPermanents());
        steps.setStopOnDeclareBlockersWithZeroPermanents(st.blockersWithZeroPermanents());
        steps.setStopOnAllMainPhases(st.allMainPhases());
        steps.setStopOnAllEndPhases(st.allEndPhases());
        steps.setStopOnStackNewObjects(st.newStackObjects());
        return new UserData(
                UserGroup.PLAYER,
                0,
                s.allowRequestShowHand(),
                s.confirmEmptyManaPool(),
                steps,
                UserData.getDefaultFlagName(),
                false,
                s.autoPayMana(),
                s.autoPayOnlyWhenOneChoice(),
                s.passAfterCast(),
                s.passAfterActivation(),
                s.autoOrderTriggers(),
                s.autoTargetLevel(),
                true,
                s.useFirstManaAbility(),
                userIdStr);
    }

    private static void apply(SkipPrioritySteps to, Dto.StepStops from) {
        if (from == null) {
            return;
        }
        to.setUpkeep(from.upkeep());
        to.setDraw(from.draw());
        to.setMain1(from.main1());
        to.setBeforeCombat(from.beforeCombat());
        to.setEndOfCombat(from.endOfCombat());
        to.setMain2(from.main2());
        to.setEndOfTurn(from.endOfTurn());
    }
}

import { useSettings } from '../../lib/useSettings'
import { useStore } from '../../state/store'
import type { Settings, StepStops } from '../../protocol/messages'

interface Step {
  /** the engine's step names that light this entry */
  steps: string[]
  label: string
  short: string
  /** which setting stops here, if any is configurable */
  stop?: (s: Settings, mine: boolean) => boolean
  toggle?: (s: Settings, mine: boolean) => Settings
}

function turnStop(key: keyof StepStops): Pick<Step, 'stop' | 'toggle'> {
  const part = (s: Settings, mine: boolean) => (mine ? s.stops.yourTurn : s.stops.opponentTurn)
  return {
    stop: (s, mine) => part(s, mine)[key],
    toggle: (s, mine) => ({
      ...s,
      stops: { ...s.stops, [mine ? 'yourTurn' : 'opponentTurn']: { ...part(s, mine), [key]: !part(s, mine)[key] } },
    }),
  }
}

const STEPS: Step[] = [
  { steps: ['UNTAP'], label: 'Untap', short: 'UNT' },
  { steps: ['UPKEEP'], label: 'Upkeep', short: 'UPK', ...turnStop('upkeep') },
  { steps: ['DRAW'], label: 'Draw', short: 'DRW', ...turnStop('draw') },
  { steps: ['PRECOMBAT_MAIN'], label: 'Main 1', short: 'M1', ...turnStop('main1') },
  { steps: ['BEGIN_COMBAT'], label: 'Beginning of combat', short: 'CMB', ...turnStop('beforeCombat') },
  {
    steps: ['DECLARE_ATTACKERS'],
    label: 'Declare attackers',
    short: 'ATK',
    stop: (s) => s.stops.declareAttackers,
    toggle: (s) => ({ ...s, stops: { ...s.stops, declareAttackers: !s.stops.declareAttackers } }),
  },
  {
    steps: ['DECLARE_BLOCKERS'],
    label: 'Declare blockers',
    short: 'BLK',
    stop: (s) => s.stops.blockersWithAnyPermanents,
    toggle: (s) => ({ ...s, stops: { ...s.stops, blockersWithAnyPermanents: !s.stops.blockersWithAnyPermanents } }),
  },
  { steps: ['FIRST_COMBAT_DAMAGE', 'COMBAT_DAMAGE'], label: 'Combat damage', short: 'DMG' },
  { steps: ['END_COMBAT'], label: 'End of combat', short: 'ECB', ...turnStop('endOfCombat') },
  { steps: ['POSTCOMBAT_MAIN'], label: 'Main 2', short: 'M2', ...turnStop('main2') },
  { steps: ['END_TURN', 'CLEANUP'], label: 'End step', short: 'END', ...turnStop('endOfTurn') },
]

/**
 * The turn's steps down the edge of the table, like the original's phase buttons. The current step is lit. A dot
 * shows where you are stopped: click to stop or skip that step on your turn, shift-click for the opponents' turns.
 */
export function PhaseRail() {
  const step = useStore((s) => s.game?.state?.step ?? null)
  const myTurn = useStore((s) => {
    const g = s.game?.state
    return !!g && g.activePlayerId === g.myPlayerId
  })
  const engine = useSettings((s) => s.engine)
  const apply = useStore((s) => s.applyEngineSettings)

  return (
    <ol className="phases" aria-label="turn phases" data-testid="phases">
      {STEPS.map((entry) => {
        const on = !!step && entry.steps.includes(step)
        const stopped = entry.stop ? entry.stop(engine, myTurn) : null
        return (
          <li key={entry.label} className={on ? 'on' : ''}>
            <button
              className="phase"
              disabled={!entry.toggle}
              title={`${entry.label}${entry.toggle ? `\n${stopped ? 'Stops here' : 'Skipped'} on ${myTurn ? 'your' : 'opponents’'} turn. Click to change, shift-click for the other turn.` : ''}`}
              onClick={(e) => entry.toggle && void apply(entry.toggle(engine, e.shiftKey ? !myTurn : myTurn))}
            >
              <span className="phase-name">{entry.short}</span>
              {stopped !== null && <span className={`stop-dot ${stopped ? 'on' : ''}`} />}
            </button>
          </li>
        )
      })}
    </ol>
  )
}

import type { CSSProperties } from 'react'
import { useSettings } from '../../lib/useSettings'
import { useStore } from '../../state/store'
import { RailClock } from './Thinking'
import { STEP_ENGRAVING } from './forge'
import type { Settings, StepStops } from '../../protocol/messages'
import { openSettingsAt } from './SettingsDialog'

interface Step {
  /** the engine's step names that light this entry */
  steps: string[]
  label: string
  short: string
  /** the step's picture name, which picks its engraving */
  icon: string
  /** the phase it belongs to, which colours its coin: beginning, main, combat, end */
  ph: 'B' | 'M' | 'C' | 'E'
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
  { steps: ['UNTAP'], label: 'Untap', short: 'UNT', icon: 'untap', ph: 'B' },
  { steps: ['UPKEEP'], label: 'Upkeep', short: 'UPK', icon: 'upkeep', ph: 'B', ...turnStop('upkeep') },
  { steps: ['DRAW'], label: 'Draw', short: 'DRW', icon: 'draw', ph: 'B', ...turnStop('draw') },
  { steps: ['PRECOMBAT_MAIN'], label: 'Main 1', short: 'M1', icon: 'main1', ph: 'M', ...turnStop('main1') },
  { steps: ['BEGIN_COMBAT'], label: 'Beginning of combat', short: 'CMB', icon: 'combat_start', ph: 'C', ...turnStop('beforeCombat') },
  {
    steps: ['DECLARE_ATTACKERS'],
    label: 'Declare attackers',
    short: 'ATK', icon: 'combat_attack', ph: 'C',
    stop: (s) => s.stops.declareAttackers,
    toggle: (s) => ({ ...s, stops: { ...s.stops, declareAttackers: !s.stops.declareAttackers } }),
  },
  {
    steps: ['DECLARE_BLOCKERS'],
    label: 'Declare blockers',
    short: 'BLK', icon: 'combat_block', ph: 'C',
    stop: (s) => s.stops.blockersWithAnyPermanents,
    toggle: (s) => ({ ...s, stops: { ...s.stops, blockersWithAnyPermanents: !s.stops.blockersWithAnyPermanents } }),
  },
  { steps: ['FIRST_COMBAT_DAMAGE', 'COMBAT_DAMAGE'], label: 'Combat damage', short: 'DMG', icon: 'combat_damage', ph: 'C' },
  { steps: ['END_COMBAT'], label: 'End of combat', short: 'ECB', icon: 'combat_end', ph: 'C', ...turnStop('endOfCombat') },
  { steps: ['POSTCOMBAT_MAIN'], label: 'Main 2', short: 'M2', icon: 'main2', ph: 'M', ...turnStop('main2') },
  { steps: ['END_TURN', 'CLEANUP'], label: 'End step', short: 'END', icon: 'cleanup', ph: 'E', ...turnStop('endOfTurn') },
]

const PHASE_NAME = { B: 'Beginning', M: 'Main phase', C: 'Combat', E: 'Ending' }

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
  const turn = useStore((s) => s.game?.state?.turn ?? 0)
  const at = STEPS.findIndex((e) => !!step && e.steps.includes(step))
  // a click changes the stops of whoever's turn it is now
  const owner = myTurn ? 'your turn' : 'opponents’ turns'

  return (
    <div className="rail">
    {turn > 0 && (
      <span className="turn-coin" title={`Turn ${turn}`}>
        {turn}
      </span>
    )}
    <ol className="phases" aria-label="turn phases" data-testid="phases" style={{ '--rail-at': at, '--steps': STEPS.length } as CSSProperties}>
      {STEPS.map((entry, i) => {
        const on = i === at
        const stopped = entry.stop ? entry.stop(engine, myTurn) : null
        return (
          <li key={entry.label} className={on ? 'on' : at >= 0 && i < at ? 'past' : ''}>
            <button
              className="phase"
              disabled={!entry.toggle}
              aria-current={on ? 'step' : undefined}
              aria-pressed={entry.toggle ? !!stopped : undefined}
              aria-label={entry.toggle ? `${entry.label}: stop on ${owner}` : entry.label}
              aria-describedby={entry.toggle ? 'phase-help' : undefined}
              title={`${entry.label}${entry.toggle ? `\n${stopped ? 'Stops here' : 'Skipped'} on ${owner}. Click to change, shift-click for the other turn.` : ''}`}
              onClick={(e) => entry.toggle && void apply(entry.toggle(engine, e.shiftKey ? !myTurn : myTurn))}
            >
              <span className={`coin ph-${entry.ph}`}>
                <svg viewBox="0 0 24 24" aria-hidden>
                  <path d={STEP_ENGRAVING[entry.icon]} className="cut" />
                  <path d={STEP_ENGRAVING[entry.icon]} />
                </svg>
              </span>
              <span className="phase-name">{entry.short}</span>
              {stopped !== null && <span className={`stop-dot ${stopped ? 'on' : ''}`} />}
              {entry.toggle && (
                <span className="phase-tip" aria-hidden>
                  {stopped ? 'Stops' : 'Skipped'} on {owner}
                </span>
              )}
            </button>
            {on && (
              <span className="step-plate" aria-hidden>
                <b>{entry.label}</b>
                <small>
                  {PHASE_NAME[entry.ph]} · {i + 1} of {STEPS.length}
                </small>
              </span>
            )}
          </li>
        )
      })}
    </ol>
    <span id="phase-help" hidden>
      Changes {owner}. Shift-click changes {myTurn ? 'opponents’ turns' : 'your turn'}.
    </span>
    <button className="rail-steps" onClick={() => openSettingsAt('steps')} data-testid="rail-steps" title="Steps: where the game stops, for each player's turn">
      Steps
    </button>
    <RailClock />
    </div>
  )
}

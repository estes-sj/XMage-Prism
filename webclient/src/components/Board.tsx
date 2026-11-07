import { useStore } from '../state/store'
import { CardView } from './Card'
import { ChatPanel } from './ChatPanel'
import { cardInteraction } from './interaction'
import { Battlefield, CommandZone, PlayerStrip } from './PlayerArea'
import { PromptPanel } from './PromptPanel'

const STEPS: [string, string][] = [
  ['UNTAP', 'Untap'],
  ['UPKEEP', 'Upkeep'],
  ['DRAW', 'Draw'],
  ['PRECOMBAT_MAIN', 'Main 1'],
  ['BEGIN_COMBAT', 'Combat'],
  ['DECLARE_ATTACKERS', 'Attackers'],
  ['DECLARE_BLOCKERS', 'Blockers'],
  ['COMBAT_DAMAGE', 'Damage'],
  ['END_COMBAT', 'End combat'],
  ['POSTCOMBAT_MAIN', 'Main 2'],
  ['END_TURN', 'End'],
  ['CLEANUP', 'Cleanup'],
]

function PhaseBar({ step }: { step: string | null }) {
  // first strike damage shares the damage slot on the bar
  const current = step === 'FIRST_COMBAT_DAMAGE' ? 'COMBAT_DAMAGE' : step
  return (
    <ol className="phases" aria-label="turn phases">
      {STEPS.map(([id, label]) => (
        <li key={id} className={id === current ? 'on' : ''}>
          {label}
        </li>
      ))}
    </ol>
  )
}

export function Board() {
  const game = useStore((s) => s.game)
  const answerUuid = useStore((s) => s.answerUuid)
  const playerAction = useStore((s) => s.playerAction)
  const leaveGame = useStore((s) => s.leaveGame)
  const state = game?.state
  if (!game || !state) {
    return <div className="center muted">Starting the game…</div>
  }

  const me = state.players.find((p) => p.you) ?? state.players[0]
  const opponents = state.players.filter((p) => p !== me)
  const prompt = game.prompt
  const active = state.players.find((p) => p.id === state.activePlayerId)

  return (
    <div className="board">
      <header className="topbar">
        <div className="turn">
          Turn {state.turn}
          {active && <span className="muted"> · {active.name}</span>}
        </div>
        <PhaseBar step={state.step} />
        <button
          className="danger small"
          disabled={game.over}
          onClick={() => {
            if (confirm('Concede this game?')) void playerAction('CONCEDE')
          }}
        >
          Concede
        </button>
      </header>

      <main className="table">
        {opponents.map((o) => (
          <section key={o.id} className="seat theirs">
            <div className="seat-head">
              <PlayerStrip player={o} />
              <CommandZone player={o} />
            </div>
            <Battlefield player={o} />
          </section>
        ))}

        <section className="stack" aria-label="stack">
          <div className="zone-label">Stack</div>
          <div className="stack-cards">
            {state.stack.length === 0 && <span className="muted">empty</span>}
            {state.stack.map((c) => (
              <CardView key={c.id} card={c} small />
            ))}
          </div>
        </section>

        <section className="seat mine">
          <Battlefield player={me} />
          <div className="seat-head">
            <PlayerStrip player={me} />
            <CommandZone player={me} />
          </div>
        </section>

        <section className="hand" aria-label="hand">
          {state.hand.map((c) => {
            const i = cardInteraction(prompt, c, true, state.step)
            return <CardView key={c.id} card={c} highlight={i?.highlight} onClick={i ? () => void answerUuid(i.uuid) : undefined} />
          })}
          {state.hand.length === 0 && <span className="muted">Your hand is empty.</span>}
        </section>
      </main>

      <aside className="side">
        <PromptPanel />
        <ChatPanel />
      </aside>

      {game.over && (
        <div className="overlay">
          <div className="dialog">
            <h2>{game.end ? (game.end.won ? 'You won' : 'You lost') : 'Game over'}</h2>
            {game.end && (
              <>
                <p>{game.end.gameInfo}</p>
                <p className="muted">{game.end.matchInfo}</p>
              </>
            )}
            <button className="primary" onClick={leaveGame}>
              Back to the lobby
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

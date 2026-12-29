import { useFx } from '../../lib/fx/useFx'
import { useEffect, useRef, useState } from 'react'
import { judge, noteSolved, setNow, usePuzzle, type Puzzle } from '../../lib/puzzle'
import { leavePuzzle, playPuzzle } from '../../lib/playPuzzle'
import { useStore } from '../../state/store'

/** The puzzle being played, in the lessons' box: its goal, a hint, and another try once the turn is over. */
export function PuzzleCoach() {
  const now = usePuzzle((s) => s.now)
  const all = usePuzzle((s) => s.all)
  const solved = usePuzzle((s) => s.solved)
  const over = useStore((s) => !!s.game?.end)
  const won = useStore((s) => !!s.game?.end?.won)
  const myTurn = useStore((s) => !s.game?.state || s.game.state.activePlayerId === s.game.state.myPlayerId)
  const [hint, setHint] = useState(false)
  const at = now?.at
  /** your turn has shown since the board went down: that news can come after the board on a busy server */
  const begun = useRef(false)
  useEffect(() => {
    const { now } = usePuzzle.getState()
    if (now?.at !== 'playing') {
      begun.current = false
      return
    }
    if (myTurn) begun.current = true
    const next = judge({ over, won, myTurn, begun: begun.current })
    if (next === 'playing') return
    if (next === 'solved') {
      noteSolved(now.puzzle.id)
      useFx.getState().push([{ kind: 'sign', what: 'solved', ids: [] }])
    }
    setNow({ ...now, at: next })
  }, [at, over, won, myTurn])
  // the table is left some other way, such as by the game menu
  useEffect(() => () => {
    if (usePuzzle.getState().now?.at !== 'setting') setNow(null)
  }, [])
  if (!now) return null
  const { puzzle } = now
  const next = all.find((p) => p.id !== puzzle.id && !solved.includes(p.id))
  const play = (p: Puzzle) => {
    setHint(false)
    void playPuzzle(p).catch((e: unknown) => useStore.setState({ error: e instanceof Error ? e.message : String(e) }))
  }
  return (
    <>
      {(at === 'setting' || at === 'playing') && (
        <div className={`puzzle-veil ${at}`} role="status" aria-hidden={at === 'playing'}>
          Setting the board…
        </div>
      )}
      <aside className={`coach puzzle ${at === 'solved' ? 'done' : ''}`} aria-label="Puzzle" data-testid="puzzle" data-at={at}>
        <header>
          <b>{puzzle.title}</b>
        </header>
        <p role="status" key={at}>
          {at === 'solved' ? puzzle.learned : at === 'failed' ? `Not this time. ${puzzle.goal}` : puzzle.goal}
        </p>
        {hint && at !== 'solved' && <p className="muted">{puzzle.hint}</p>}
        <footer>
          {at === 'solved' && next && (
            <button className="primary" onClick={() => play(next)} data-testid="puzzle-next">
              Next puzzle
            </button>
          )}
          {at !== 'solved' && (
            <button className={at === 'failed' ? 'primary' : 'small'} disabled={at === 'setting'} onClick={() => play(puzzle)} data-testid="puzzle-again">
              {at === 'failed' ? 'Try again' : 'Start again'}
            </button>
          )}
          {at !== 'solved' && !hint && (
            <button className="small" onClick={() => setHint(true)}>
              Hint
            </button>
          )}
          <button className="small" onClick={() => void leavePuzzle()}>
            Leave
          </button>
        </footer>
      </aside>
    </>
  )
}

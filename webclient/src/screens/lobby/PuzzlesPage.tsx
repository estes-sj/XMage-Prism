import { useEffect, useState } from 'react'
import { usePuzzle, type Puzzle } from '../../lib/puzzle'
import { playPuzzle } from '../../lib/playPuzzle'
import { useStore } from '../../state/store'

const errorText = (e: unknown) => (e instanceof Error ? e.message : String(e))

/** Win this turn: the puzzles, and which of them this browser has solved. */
export function PuzzlesPage({ onBack }: { onBack: () => void }) {
  const rpc = useStore((s) => s.rpc)
  const all = usePuzzle((s) => s.all)
  const solved = usePuzzle((s) => s.solved)
  const [busy, setBusy] = useState('')
  const [problem, setProblem] = useState('')
  useEffect(() => {
    rpc<{ puzzles: Puzzle[] }>('puzzles').then((r) => usePuzzle.setState({ all: r.puzzles }), (e: unknown) => setProblem(errorText(e)))
  }, [rpc])
  const play = async (p: Puzzle) => {
    setBusy(p.id)
    setProblem('')
    await playPuzzle(p).catch((e: unknown) => setProblem(errorText(e)))
    setBusy('')
  }
  return (
    <div className="sealed-page" data-testid="puzzles-page">
      <button className="link" onClick={onBack}>
        ‹ Back to Play
      </button>
      <section className="card-panel sealed-start">
        <h2>Puzzles</h2>
        <p>A set board, your turn, and a way to win before it ends. Your opponent may only block. Try as often as you like.</p>
        <ol className="puzzle-list">
          {all.map((p) => (
            <li key={p.id}>
              <span>
                <b>{p.title}</b> {solved.includes(p.id) && <span className="ok">Solved</span>}
                <small className="muted">{p.goal}</small>
              </span>
              <button className={solved.includes(p.id) ? 'small' : 'primary small'} disabled={!!busy} onClick={() => void play(p)} data-testid={`puzzle-${p.id}`}>
                {busy === p.id ? 'Opening…' : solved.includes(p.id) ? 'Again' : 'Play'}
              </button>
            </li>
          ))}
        </ol>
        {problem && (
          <p className="bad" role="alert">
            {problem}
          </p>
        )}
      </section>
    </div>
  )
}

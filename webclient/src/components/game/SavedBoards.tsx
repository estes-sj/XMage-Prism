import { useEffect, useState } from 'react'
import { useStore } from '../../state/store'
import { Modal } from './Modal'

interface SavedGame {
  gameId: string
  players: string[]
  turns: number[]
  saved: number
}

/** Boards the server saved each turn of earlier games. Loading one replaces this game's board, to carry on a game a restart lost. */
export function SavedBoards({ gameId, onClose }: { gameId: string; onClose: () => void }) {
  const rpc = useStore((s) => s.rpc)
  const [games, setGames] = useState<SavedGame[] | null>(null)
  const [message, setMessage] = useState('')

  useEffect(() => {
    rpc<{ games: SavedGame[] }>('boardSnapshots').then(
      (r) => setGames(r.games),
      (e: Error) => setMessage(e.message),
    )
  }, [rpc])

  const load = (from: SavedGame, turn: number) => {
    if (!confirm(`Replace this game's board with turn ${turn} of the game with ${from.players.join(', ')}?`)) return
    rpc<{ restored: string }>('boardRestore', { gameId, fromGameId: from.gameId, turn }).then(
      (r) => setMessage(r.restored),
      (e: Error) => setMessage(e.message),
    )
  }

  return (
    <Modal title="Load a saved board" onClose={onClose} testId="saved-boards">
      <p className="muted small-text">
        The server saves every game's board at the first main phase of each turn. Start a new game with the same players and decks, let the player whose turn it was go first, then load the board while you have priority.
      </p>
      {message && <p data-testid="saved-boards-message">{message}</p>}
      {games?.length === 0 && <p className="muted">No saved games you played in.</p>}
      {games?.map((g) => (
        <div key={g.gameId} className="saved-board">
          <div>
            {g.players.join(', ')} <span className="muted small-text">{new Date(g.saved).toLocaleString()}</span>
          </div>
          <div className="row wrap">
            {[...g.turns].reverse().map((t) => (
              <button key={t} className="small" onClick={() => load(g, t)}>
                Turn {t}
              </button>
            ))}
          </div>
        </div>
      ))}
    </Modal>
  )
}

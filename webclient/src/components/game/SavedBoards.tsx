import { useEffect, useState } from 'react'
import { useStore } from '../../state/store'
import { Modal } from './Modal'

interface SavedGame {
  gameId: string
  players: string[]
  turns: number[]
  /** whose turn each saved turn was */
  active: string[]
  saved: number
}

/** Boards the server saved each turn of earlier games. Loading one replaces this game's board once every player agrees, to carry on a game a restart lost. */
export function SavedBoards({ gameId, onClose }: { gameId: string; onClose: () => void }) {
  const rpc = useStore((s) => s.rpc)
  const activeNow = useStore((s) => s.game?.state?.players.find((p) => p.active)?.name)
  const [games, setGames] = useState<SavedGame[] | null>(null)
  const [message, setMessage] = useState('')

  useEffect(() => {
    rpc<{ games: SavedGame[] }>('boardSnapshots', { gameId }).then(
      (r) => setGames(r.games),
      (e: Error) => setMessage(e.message),
    )
  }, [rpc, gameId])

  const load = (from: SavedGame, turn: number, active: string) => {
    const wrongTurn = active && activeNow && active !== activeNow ? `\n\nIt was ${active}'s turn then, and it is ${activeNow}'s turn now. Loading it now gives a turn too many or too few.` : ''
    if (!confirm(`Ask the other players to replace this game's board with turn ${turn} of the game with ${from.players.join(', ')}? It loads once everyone agrees.${wrongTurn}`)) return
    rpc<{ restored: string }>('boardRestore', { gameId, fromGameId: from.gameId, turn }).then(
      (r) => setMessage(r.restored),
      (e: Error) => setMessage(e.message),
    )
  }

  return (
    <Modal title="Load a saved board" onClose={onClose} testId="saved-boards">
      <p className="muted small-text">
        The server saves every game's board at the first main phase of each turn. Start a new game with the same players and decks and let the player whose turn it was go first. Any player can ask to load a board. It loads once every player agrees, the next time someone has priority in a first main phase with an empty stack.
      </p>
      {message && <p data-testid="saved-boards-message">{message}</p>}
      {games?.length === 0 && <p className="muted">No saved games that a player of this game played in.</p>}
      {games?.map((g) => (
        <div key={g.gameId} className="saved-board">
          <div>
            {g.players.join(', ')} <span className="muted small-text">{new Date(g.saved).toLocaleString()}</span>
          </div>
          <div className="row wrap">
            {g.turns.map((t, i) => ({ t, active: g.active[i] ?? '' })).reverse().map(({ t, active }) => (
              <button key={t} className="small" onClick={() => load(g, t, active)}>
                Turn {t}{active && `, ${active}`}
              </button>
            ))}
          </div>
        </div>
      ))}
    </Modal>
  )
}

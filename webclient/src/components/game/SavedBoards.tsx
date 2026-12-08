import { useEffect, useState } from 'react'
import { useStore } from '../../state/store'
import { Modal } from './Modal'
import { confirmBox } from '../../lib/ask'
import { Skel } from '../Skeleton'

interface SavedGame {
  gameId: string
  players: string[]
  turns: number[]
  /** whose turn each saved turn was */
  active: string[]
  saved: number
  /** the match timer in seconds, 0 for none, -1 when the save is too old to say */
  timer?: number
}

/** What a load changes about this game's rules, or '' when nothing. */
export function timerChange(saved: number | undefined, hasTimerNow: boolean): string {
  if (saved === undefined || saved < 0) return ''
  if (saved > 0 && !hasTimerNow) return `That game had a ${Math.round(saved / 60)} minute match timer. Loading it turns this game's timer on, with each player's saved time left.`
  if (saved === 0 && hasTimerNow) return "That game had no match timer. Loading it turns this game's timer off."
  return ''
}

/** Boards the server saved each turn of earlier games. Loading one replaces this game's board once every player agrees, to carry on a game a restart lost. */
export function SavedBoards({ gameId, onClose }: { gameId: string; onClose: () => void }) {
  const rpc = useStore((s) => s.rpc)
  const activeNow = useStore((s) => s.game?.state?.players.find((p) => p.active)?.name)
  const hasTimerNow = useStore((s) => s.game?.state?.players.some((p) => p.timeLeftSeconds > 0) ?? false)
  const [games, setGames] = useState<SavedGame[] | null>(null)
  const [message, setMessage] = useState('')

  useEffect(() => {
    rpc<{ games: SavedGame[] }>('boardSnapshots', { gameId }).then(
      (r) => setGames(r.games),
      (e: Error) => setMessage(e.message),
    )
  }, [rpc, gameId])

  const load = async (from: SavedGame, turn: number, active: string) => {
    const wrongTurn = active && activeNow && active !== activeNow ? `\n\nIt was ${active}'s turn then, and it is ${activeNow}'s turn now. Loading it now gives a turn too many or too few.` : ''
    const rules = timerChange(from.timer, hasTimerNow)
    const text = `Ask the other players to replace this game's board with turn ${turn} of the game with ${from.players.join(', ')}? It loads once everyone agrees.\n\nThis cannot be undone except by Rollback, and some things do not come back (see the warning in this dialog).${wrongTurn}${rules && `\n\n${rules}`}`
    if (!(await confirmBox('Load this board?', text, 'Ask to load'))) return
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
      <div className="saved-board-warning" data-testid="saved-boards-warning">
        <strong>Warning: a load replaces the whole board and is not a perfect copy.</strong> It brings back cards in every zone, tapped state, counters, controllers, attachments, face-down and transformed cards, copies, life, player counters, emblems, the monarch, the initiative, day or night, commander tax and damage, the match timer with each player's time left, and the turn number. It does not bring back effects that last "until end of turn" or "for as long as" (a card exiled by Banishing Light stays exiled), permission to play exiled cards (adventure, foretell, plot, "you may play it this turn"), the "except" parts of copies, dungeon progress, or phased-out status. Check the board after loading and fix the rest by hand. The full list is in the docs, under Recovering a broken game.
      </div>
      {message && <p data-testid="saved-boards-message">{message}</p>}
      {!games && !message && (
        <div className="saved-board" aria-hidden="true">
          <Skel w="60%" />
          <Skel w="35%" />
        </div>
      )}
      {games?.length === 0 && <p className="muted">No saved games that a player of this game played in.</p>}
      {games?.map((g) => (
        <div key={g.gameId} className="saved-board">
          <div>
            {g.players.join(', ')} <span className="muted small-text">{new Date(g.saved).toLocaleString()}</span>
          </div>
          {timerChange(g.timer, hasTimerNow) && <div className="small-text saved-board-rules" data-testid="saved-board-rules">{timerChange(g.timer, hasTimerNow)}</div>}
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

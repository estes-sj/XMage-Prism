import { useEffect, useState } from 'react'
import { confirmBox } from '../../lib/ask'
import { useStore } from '../../state/store'

/** The wait before the first look at the table: a little shuffle, Leave always there, and Try again after 15 s. */
export function GameLoad() {
  const game = useStore((s) => s.game)
  const rejoin = useStore((s) => s.rejoinGame)
  const concedeMatch = useStore((s) => s.concedeMatch)
  const leaveGame = useStore((s) => s.leaveGame)
  const stopWatching = useStore((s) => s.stopWatching)
  const [late, setLate] = useState(false)
  const [tries, setTries] = useState(0)
  useEffect(() => {
    const timer = setTimeout(() => setLate(true), 15_000)
    return () => clearTimeout(timer)
  }, [tries])
  const what = game?.replay ? 'Opening the replay' : game?.watching ? 'Opening the game' : 'Dealing the cards'
  const leave = async () => {
    if (game?.watching || game?.replay) return void stopWatching()
    if (!(await confirmBox('Leave this game?', 'You concede the match and go back to the lobby.', 'Leave', { danger: true }))) return
    await concedeMatch()
    leaveGame()
  }
  return (
    <div className="loading-block game-load" role="status" aria-live="polite" data-testid="loading">
      <div className="deal-shuffle" aria-hidden="true">
        {[0, 1, 2, 3, 4].map((i) => (
          <span key={i} className="card-back" style={{ animationDelay: `${-i * 0.32}s`, animationName: i % 2 ? 'riffle-right' : 'riffle-left' }} />
        ))}
      </div>
      <span className="loading-label">{late ? 'Still waiting for the table' : what}</span>
      <span className="loading-detail">{late ? 'The server has not sent the game after 15 seconds. It may still be starting the computer players.' : 'Waiting for the server to send the table'}</span>
      <div className="row">
        {late && (
          <button className="primary" onClick={() => (setLate(false), setTries((n) => n + 1), void rejoin())}>
            Try again
          </button>
        )}
        <button onClick={() => void leave()} data-testid="leave-loading">
          Leave
        </button>
      </div>
    </div>
  )
}

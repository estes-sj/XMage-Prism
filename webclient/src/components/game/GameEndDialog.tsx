import { useState } from 'react'
import { useStore } from '../../state/store'
import { plain, Rich } from '../../lib/richText'
import { useUi } from '../../lib/useUi'
import { Modal } from './Modal'

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** "Bob has lost the game" and "Bob lost the game due to having 0 or less life", as the engine logs them. */
export const lostPattern = (name: string) => new RegExp(`^${escape(name)} (has )?lost the game\\b`)

/** The result and, on a second tab, how each player ended. */
export function GameEndDialog() {
  const game = useStore((s) => s.game)
  const leave = useStore((s) => s.leaveGame)
  const demo = useStore((s) => s.demo)
  const restart = useStore((s) => s.restartDemo)
  const [tab, setTab] = useState<'result' | 'stats'>('result')
  const [watchOn, setWatchOn] = useState(false)
  const hiddenFor = useUi((s) => s.resultHiddenFor)
  const hide = useUi((s) => s.setResultHiddenFor)
  const me = game?.state?.players.find((p) => p.you)
  // the engine marks a player who lost as left only once it gets to it, often after the rest of the turn: its log line comes first
  // only while two others play on: in a duel the same line comes just before the end of the game
  const playingOn = (game?.state?.players ?? []).filter((p) => !p.you && !p.left).length >= 2
  const lostLine = !!me && !!game && playingOn && game.log.some((line) => lostPattern(me.name).test(plain(line)))
  // with three or more players the game goes on after you lose; the end of the game comes only when the others finish
  if (game && !game.over && !game.watching && !game.replay && (me?.left || lostLine) && !watchOn) {
    return (
      <Modal
        title="You lost"
        testId="game-over"
        footer={
          <>
            <button onClick={() => setWatchOn(true)} data-testid="keep-watching">
              Keep watching
            </button>
            <button className="primary" onClick={leave} data-testid="back-to-lobby">
              Back to the lobby
            </button>
          </>
        }
      >
        <p>You are out of this game. The other players play on.</p>
      </Modal>
    )
  }
  if (!game?.over || hiddenFor === game.gameId) return null
  const end = game.end
  const lookAtTable = (
    <button onClick={() => hide(game.gameId)} data-testid="look-at-table">
      Look at the table
    </button>
  )

  return (
    <Modal
      title={end ? (end.won ? 'You won' : /\bdraw\b/i.test(end.gameInfo ?? '') ? 'A draw' : 'You lost') : 'Game over'}
      testId="game-over"
      footer={
        demo ? (
          <>
            {lookAtTable}
            <button className="primary" onClick={restart} data-testid="restart-demo">
              Play the demo again
            </button>
          </>
        ) : (
          <>
            {lookAtTable}
            <button className="primary" onClick={leave} data-testid="back-to-lobby">
              Back to the lobby
            </button>
          </>
        )
      }
    >
      {end ? (
        <>
          <div className="tabs inline">
            <button className={tab === 'result' ? 'on' : ''} onClick={() => setTab('result')}>
              Result
            </button>
            <button className={tab === 'stats' ? 'on' : ''} onClick={() => setTab('stats')}>
              Statistics
            </button>
          </div>
          {tab === 'result' ? (
            <div className="result">
              <div className={`end-banner ${end.won ? 'won' : 'lost'}`} style={{ backgroundImage: `url(${import.meta.env.BASE_URL}ui/game_${end.won ? 'won' : 'lost'}.jpg)` }}>
                {end.won ? 'Victory' : 'Defeat'}
              </div>
              <p className="result-line">
                <Rich html={end.gameInfo} />
              </p>
              <p className="muted">
                <Rich html={end.matchInfo} />
              </p>
              {end.additionalInfo && (
                <p className="muted">
                  <Rich html={end.additionalInfo} />
                </p>
              )}
              <p className="muted">
                Match score {end.wins} – {end.loses}, {end.winsNeeded} {end.winsNeeded === 1 ? 'win' : 'wins'} needed
              </p>
            </div>
          ) : (
            <table className="stats">
              <thead>
                <tr>
                  <th>Player</th>
                  <th>Life</th>
                  <th>Library</th>
                  <th>Hand</th>
                  <th>Graveyard</th>
                  <th>Exile</th>
                  <th>Permanents</th>
                </tr>
              </thead>
              <tbody>
                {end.players.map((p) => (
                  <tr key={p.id}>
                    <td>{p.name}</td>
                    <td>{p.life}</td>
                    <td>{p.libraryCount}</td>
                    <td>{p.handCount}</td>
                    <td>{p.graveyard.length}</td>
                    <td>{p.exile.length}</td>
                    <td>{p.battlefield.length}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </>
      ) : (
        <p className="muted">{game.info ? <Rich html={game.info} /> : 'The game has ended.'}</p>
      )}
    </Modal>
  )
}

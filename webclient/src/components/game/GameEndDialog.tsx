import { usePuzzle } from '../../lib/puzzle'
import { useEffect, useRef, useState } from 'react'
import { useSeatAvatar } from '../../lib/seats'
import { createPortal } from 'react-dom'
import { useStore, type NextGameChange } from '../../state/store'
import { plain, Rich } from '../../lib/richText'
import { useUi } from '../../lib/useUi'
import { useSettings } from '../../lib/useSettings'
import { motionOn } from '../../lib/fx/useFx'
import { storyLines } from '../../lib/matchStory'
import { earned, resultOf } from '../../lib/record'
import { saveResult, screenshotName } from '../../lib/screenshot'
import { sfxBus } from '../../lib/sounds'
import { LOBBY_PAGE_KEY } from '../../lib/lobbyNav'
import { keepValue } from '../../lib/useKept'
import type { GameEnd } from '../../protocol/dto'
import { GAMES, isOver, nextGame, TITLE, useRunResult } from '../../lib/runs'
import { RunMarks, verdict } from '../../screens/lobby/Challenges'
import { AddFriend } from '../../screens/lobby/Friends'
import { Modal } from './Modal'
import { EndFeedback } from './EndFeedback'
import { NextGame } from './NextGame'
import { fxIdle } from './FxOverlay'
import { endCast, runOutro, type Outcome } from './intro/end'

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** "Bob has lost the game" and "Bob lost the game due to having 0 or less life", as the engine logs them. */
export const lostPattern = (name: string) => new RegExp(`^${escape(name)} (has )?lost the game\\b`)

const gaveUp = (name: string, line: string) => line.startsWith(`${name} wants to concede`) || line.startsWith(`${name} has conceded`)

export const outcome = (end: GameEnd): Outcome => resultOf(end)

/** Who won, by name: you, or the only one left standing. */
const winners = (end: GameEnd, how: Outcome) => {
  const others = end.players.filter((p) => !p.you && !p.left)
  return how === 'won' ? end.players.filter((p) => p.you).map((p) => p.name) : how === 'lost' && others.length === 1 ? [others[0].name] : []
}

/** The games of the match you have lost, by the wins of the others: the engine has a count of its own but never fills it in. */
export const lostGames = (end: GameEnd) => Math.max(end.loses, ...end.players.filter((p) => !p.you).map((p) => p.wins))

/**
 * Two or more computers were still in when the last person went out. The game stops there, and the engine then logs all
 * but the first of them as beaten and gives that one the win: nobody has won it.
 */
// shortcut: bots from outside count as computers here though they do play on, ask the server for the reason of the end if they matter
export const outEarly = (end: GameEnd, log: string[]) => {
  const lines = log.map(plain)
  // where the log takes each player out, -1 for never; somebody who gives up gets no line about losing
  const at = end.players.map((p) => lines.findLastIndex((line) => lostPattern(p.name).test(line) || gaveUp(p.name, line)))
  if (outcome(end) !== 'lost' || end.players.some((p, i) => p.human && !p.left && at[i] < 0)) return false
  const last = Math.max(...at.filter((_, i) => end.players[i].human))
  return end.players.filter((p, i) => !p.human && (at[i] > last || (at[i] < 0 && !p.left))).length >= 2
}

/** You gave the game up. */
export const conceded = (end: GameEnd, log: string[]) => log.some((line) => end.players.some((p) => p.you && gaveUp(p.name, plain(line))))

/** The match is over, not only one game of it: somebody has the wins, or you gave it up. */
export const matchOver = (end: GameEnd, log: string[]) => outEarly(end, log) || /\byou have quit\b/i.test(end.additionalInfo ?? '') || Math.max(end.wins, lostGames(end)) >= end.winsNeeded

/** The players of a finished game by index, in the order the log says they lost. */
export function lostOrder(names: string[], log: string[]): number[] {
  const order: number[] = []
  for (const line of log) {
    const text = plain(line)
    const i = names.findIndex((n) => lostPattern(n).test(text))
    if (i >= 0) order.splice(0, order.length, ...order.filter((k) => k !== i), i)
  }
  return order
}

const SETTLE_MS = 4000

// games whose ending has played: shown again after Look at the table, it goes straight to its resting picture
const ended = new Set<string>()

/** The end of the game over the table; it calls card() when the results card should come in. */
function GameOutro({ gameId, end, log, card, skipped }: { gameId: string; end: GameEnd; log: string[]; card: () => void; skipped: boolean }) {
  const host = useRef<HTMLDivElement>(null)
  const ctl = useRef<ReturnType<typeof runOutro> | null>(null)
  const avatarOf = useSeatAvatar()
  const speed = useSettings((s) => s.ui.animSpeed)
  useEffect(() => {
    if (!host.current) return
    const how = outcome(end)
    const early = outEarly(end, log)
    const me = Math.max(0, end.players.findIndex((p) => p.you))
    const cast = early ? { heroes: [me], from: -1, to: -1, crumble: [], out: [], winner: -1 } : endCast(how, end.players, lostOrder(end.players.map((p) => p.name), log))
    const winner = end.players[cast.winner]
    const still = ended.has(gameId)
    ctl.current = runOutro(host.current, {
      players: end.players.map((p) => ({ id: p.id, name: p.name, avatar: avatarOf(p) })),
      outcome: how,
      cast,
      who: how === 'draw' ? 'No one wins this game' : early ? (conceded(end, log) ? 'You left the game' : 'You are out of the game') : winner ? `${winner.name} wins` : '',
      speed: speed || 1,
      sound: still ? null : sfxBus(),
      card: () => {
        ended.add(gameId)
        card()
      },
      still,
    })
    // Show result during the last effects: the ending starts at the card, as Skip leaves it
    if (skipped) ctl.current.skip()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !host.current?.classList.contains('rest')) {
        e.stopPropagation()
        ctl.current?.skip()
      }
    }
    window.addEventListener('keydown', onKey, { capture: true })
    return () => {
      window.removeEventListener('keydown', onKey, { capture: true })
      ctl.current?.stop()
      ctl.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameId])
  return createPortal(<div ref={host} className="game-outro" aria-hidden="true" data-testid="game-outro" onClick={() => ctl.current?.skip()} />, document.body)
}

const pips = (on: number, of: number) =>
  Array.from({ length: Math.min(Math.max(of, on, 1), 7) }, (_, k) => <i key={k} className={k < on ? 'on' : ''} />)

/** The result, the match and how each player ended, after the end of game animation. */
export function GameEndDialog() {
  const game = useStore((s) => s.game)
  const leave = useStore((s) => s.leaveGame)
  const demo = useStore((s) => s.demo)
  const in3d = useSettings((s) => s.ui.view === '3d')
  const restart = useStore((s) => s.restartDemo)
  const lastTable = useStore((s) => s.lastTable)
  const playAgain = useStore((s) => s.playAgain)
  const [starting, setStarting] = useState(false)
  const [change, setChange] = useState<NextGameChange>({})
  const rematch = useStore((s) => s.rematch)
  const offer = useStore((s) => s.rematchOffer)
  const remote = useStore((s) => s.remote)
  const record = useStore((s) => s.record)
  const lastRun = useRunResult()
  const [watchOn, setWatchOn] = useState(false)
  const puzzle = usePuzzle((s) => !!s.now)
  const hiddenFor = useUi((s) => s.resultHiddenFor)
  const hide = useUi((s) => s.setResultHiddenFor)
  const avatarOf = useSeatAvatar()
  const [cardFor, setCardFor] = useState<string | null>(null)
  // the engine says the game is over a moment before it sends the result: a player waits for it, so the plain dialog does
  // not flash up before the ending
  const [waitedFor, setWaitedFor] = useState<string | null>(null)
  const awaitResult = !!game?.over && !game.end && !game.watching && !game.replay && motionOn()
  const gameId = game?.gameId
  useEffect(() => {
    if (!awaitResult || !gameId) return
    const t = setTimeout(() => setWaitedFor(gameId), 1000)
    return () => clearTimeout(t)
  }, [awaitResult, gameId])
  // the last attack or spell plays out before the ending starts, at most SETTLE_MS
  const [settledFor, setSettledFor] = useState<string | null>(null)
  const settle = !!game?.over && !game.watching && !game.replay && motionOn() && settledFor !== gameId
  useEffect(() => {
    if (!settle || !gameId) return
    const start = performance.now()
    let idle = 0
    const t = setInterval(() => {
      idle = fxIdle() ? idle + 1 : 0
      // idle twice in a row: a strike's damage can queue a death right after the lunge
      if (idle >= 2 || performance.now() - start > SETTLE_MS) setSettledFor(gameId)
    }, 100)
    return () => clearInterval(t)
  }, [settle, gameId])
  // Show the result, or Escape, while the last effects play: the ending starts at the card
  const nowFor = useUi((s) => s.resultNowFor)
  const skipped = !!gameId && nowFor === gameId
  const waitSettle = settle && !skipped
  useEffect(() => {
    if (!settle || !gameId) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      e.stopPropagation()
      useUi.setState({ resultNowFor: gameId })
    }
    window.addEventListener('keydown', onKey, { capture: true })
    return () => window.removeEventListener('keydown', onKey, { capture: true })
  }, [settle, gameId])
  const me = game?.state?.players.find((p) => p.you)
  // the engine marks a player who lost as left only once it gets to it, often after the rest of the turn: its log line comes first
  // only while two others play on: in a duel the same line comes just before the end of the game
  const playingOn = (game?.state?.players ?? []).filter((p) => !p.you && !p.left).length >= 2
  const lostLine = !!me && !!game && playingOn && game.log.some((line) => lostPattern(me.name).test(plain(line)))
  // out while the others play on: the record takes the loss now, whether you stay to watch or leave
  const out = !!game && !game.over && !game.watching && !game.replay && (!!me?.left || lostLine)
  useEffect(() => {
    if (out) void useStore.getState().recordGame('lost')
  }, [out])
  // with three or more players the game goes on after you lose; the end of the game comes only when the others finish
  if (out && !watchOn) {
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
  // the puzzle's own box says how it ended
  if (puzzle || !game?.over || hiddenFor === game.gameId || (awaitResult && waitedFor !== game.gameId) || waitSettle) return null
  const end = game.end
  const animated = !!end && !game.watching && !game.replay && motionOn()
  const outro = animated && end && <GameOutro gameId={game.gameId} end={end} log={game.log} card={() => setCardFor(game.gameId)} skipped={skipped} />
  // the same tree with or without the card, so the animation is not started over when the card comes in
  const showCard = !animated || cardFor === game.gameId
  const how = end ? outcome(end) : null
  const early = !!end && outEarly(end, game.log)
  const left = early && conceded(end, game.log)
  const names = end && !early ? winners(end, how!) : []
  const lines = end ? storyLines(game.story, end, names.length === 1 ? names[0] : null) : []
  const ran = lastRun.gameId === game.gameId ? lastRun.run : null
  // a gauntlet or sealed goes on from the lobby instead
  const again = !ran && !!lastTable && !!end && !game.watching && !game.replay && matchOver(end, game.log)
  // with a person at the table a rematch asks them too; the game's own Play again is for computers
  const people = !!end && !remote && !demo && !game.watching && !game.replay && !!game.tableId && end.players.some((p) => !p.you && p.human) && matchOver(end, game.log)
  const asked = people && offer?.tableId === game.tableId ? offer : null
  const newest = record?.[record.length - 1]
  const marks = newest && newest.gameId === game.gameId ? earned(record) : []
  const savePicture = !!end && (
    <button onClick={() => { const card = document.querySelector<HTMLElement>('.end-card .modal'); if (card && me) void saveResult(card, avatarOf(me), screenshotName(game.story?.turn).replace('xmage-', 'xmage-result-')) }} data-testid="save-result">
      Save picture
    </button>
  )
  /** back to the Play page with the settings of this table open */
  const allSettings = () => {
    if (change.deckText) useStore.getState().setDeckText(change.deckText)
    keepValue(LOBBY_PAGE_KEY, 'play')
    try {
      localStorage.setItem('xmage.allOptions', '1')
    } catch {
      // storage can be blocked: the settings are one click away there
    }
    toReplays(demo)
    leave()
  }
  const lookAtTable = (
    <button onClick={() => hide(game.gameId)} data-testid="look-at-table">
      Look at the table
    </button>
  )

  return (
    <>
      {outro}
      {showCard && (
        <Modal
          title={left ? (game.story?.turn ? `You left on turn ${game.story.turn}` : 'You left the game') : how ? { won: 'You won', draw: 'A draw', lost: 'You lost' }[how] : 'Game over'}
          testId="game-over"
          className={`end-card ${how ?? ''} ${animated ? 'aside' : ''}`}
          footer={
            demo ? (
              <>
                {savePicture}
                {lookAtTable}
                <button className="primary" onClick={restart} data-testid="restart-demo">
                  Play the demo again
                </button>
              </>
            ) : (
              <>
                {savePicture}
                {lookAtTable}
                <button className={again || people ? undefined : 'primary'} onClick={() => (toReplays(demo), leave())} data-testid="back-to-lobby">
                  Back to the lobby
                </button>
                {people && (
                  <button className="primary" disabled={starting} title={asked ? undefined : 'Asks everyone at this table. Whoever accepts takes a seat'} onClick={() => (setStarting(true), void rematch(game.tableId!, asked ? { deckText: change.deckText } : change).finally(() => setStarting(false)))} data-testid="rematch">
                    {asked ? `Join ${asked.name}’s rematch` : 'Rematch'}
                  </button>
                )}
                {again && !people && (
                  <button className="primary" disabled={starting} title={change.deckText || change.arena ? 'The same opponents and settings, with your changes' : 'The same deck, opponents and settings'} onClick={() => (setStarting(true), void playAgain(change).finally(() => setStarting(false)))} data-testid="play-again">
                    Play again
                  </button>
                )}
              </>
            )
          }
        >
          {end ? (
            <>
              <p className="result-line">{left ? 'The table as it stood when you left.' : early ? 'The others were still playing when you went out.' : <Rich html={end.gameInfo} />}</p>
              {!early && <div className="end-match">
                <b>Match</b>
                <span className="mp">You {pips(end.wins, end.winsNeeded)}</span>
                <span className="mp">{end.players.length === 2 ? end.players.find((p) => !p.you)?.name : 'Others'} {pips(lostGames(end), end.winsNeeded)}</span>
                <span className="mscore">
                  Match score {end.wins} – {lostGames(end)}, {end.winsNeeded} {end.winsNeeded === 1 ? 'win' : 'wins'} needed
                </span>
              </div>}
              {!early && (end.matchInfo || end.additionalInfo) && (
                <p className="muted match-info">
                  <Rich html={end.matchInfo} /> {end.additionalInfo && <Rich html={end.additionalInfo} />}
                </p>
              )}
              {ran && (
                <p className="end-run" data-testid="end-run">
                  <b>{TITLE[ran.kind]}</b> <RunMarks run={ran} />
                  <span>{isOver(ran) ? verdict(ran) : `Game ${nextGame(ran)} of ${GAMES[ran.kind]} waits in the lobby.${ran.kind === 'gauntlet' && how === 'won' ? ` You keep ${ran.life} life.` : ''}`}</span>
                </p>
              )}
              {(again || people) && !demo && <NextGame arena={asked || remote ? null : (change.arena ?? lastTable?.arena ?? (people ? '' : 'random'))} change={change} onChange={setChange} onAll={people ? undefined : allSettings} />}
              {marks.length > 0 && (
                <p className="end-marks" data-testid="end-marks">
                  {marks.map((m) => (
                    <span key={m.id}>
                      <i aria-hidden="true">✦</i> {m.name}
                    </span>
                  ))}
                </p>
              )}
              {lines.length > 0 && (
                <dl className="end-story" data-testid="end-story">
                  {lines.map((l) => (
                    <div key={l.label}>
                      <dt>{l.label}</dt>
                      <dd>{l.text}</dd>
                    </div>
                  ))}
                </dl>
              )}
              <div style={{ overflowX: 'auto' }}>
                <table className="stats">
                  <thead>
                    <tr>
                      <th>Player</th>
                      <th>Life</th>
                      {/* the engine empties the hands and libraries when it stops with several still in, and those of a player who is out */}
                      {!early && <th>Hand</th>}
                      {!early && <th>Library</th>}
                      <th>Board</th>
                    </tr>
                  </thead>
                  <tbody>
                    {end.players.map((p) => {
                      const win = names.includes(p.name)
                      const out = early ? p.you : !win && how !== 'draw'
                      return (
                        <tr key={p.id} className={win ? 'win' : out ? 'out' : ''}>
                          <td>
                            <img src={avatarOf(p)} alt="" />
                            {p.name}
                            {p.human && !p.you && <AddFriend name={p.name} />}
                            {win ? <em>Winner</em> : out ? <em>{left ? 'Left' : 'Out'}</em> : null}
                          </td>
                          <td>{p.life}</td>
                          {!early && <td>{p.left ? '–' : p.handCount}</td>}
                          {!early && <td>{p.left ? '–' : p.libraryCount}</td>}
                          <td>{p.battlefield.length}</td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
              {!demo && !game.watching && !game.replay && (
                <EndFeedback
                  gameId={game.gameId}
                  about={[left ? 'Left the game' : { won: 'Won', draw: 'Drew', lost: 'Lost' }[how!], game.story?.turn && `turn ${game.story.turn}`, `${end.players.length} players`, in3d ? '3D table' : 'flat board'].filter(Boolean).join(', ')}
                />
              )}
            </>
          ) : (
            <p className="muted">{game.info ? <Rich html={game.info} /> : 'The game has ended.'}</p>
          )}
        </Modal>
      )}
    </>
  )
}

/**
 * Leaving a finished game that was recorded: the lobby's Replays gets a count, and the result card folds into it. The
 * lobby is drawn without a view transition after a game, so the card can wait for Replays in the page.
 */
function toReplays(demo: boolean) {
  const { game, remote } = useStore.getState()
  if (demo || !game || game.watching || game.replay || remote) return
  useUi.setState((u) => ({ newReplays: u.newReplays + 1 }))
  // the card's class is on its backdrop: the copy keeps the class (for its look) without the backdrop
  const backdrop = document.querySelector<HTMLElement>('.end-card')
  const card = backdrop?.querySelector<HTMLElement>('.modal')
  if (!backdrop || !card || !motionOn()) return
  const r = card.getBoundingClientRect()
  const ghost = document.createElement('div')
  ghost.className = `${backdrop.className.replace('modal-backdrop', '')} end-ghost`
  Object.assign(ghost.style, { position: 'fixed', left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px`, zIndex: '9999', pointerEvents: 'none' })
  const copy = card.cloneNode(true) as HTMLElement
  Object.assign(copy.style, { position: 'static', inset: 'auto', margin: '0', width: '100%', height: '100%', transform: 'none', animation: 'none', translate: 'none' })
  ghost.append(copy)
  document.body.append(ghost)
  const until = performance.now() + 2000
  const fly = () => {
    const nav = document.querySelector<HTMLElement>('[data-testid=nav-replays]')
    const t = nav?.getBoundingClientRect()
    if (!nav || !t?.width) {
      if (performance.now() < until) requestAnimationFrame(fly)
      else ghost.remove()
      return
    }
    const dx = t.left + t.width / 2 - (r.left + r.width / 2)
    const dy = t.top + t.height / 2 - (r.top + r.height / 2)
    ghost.animate(
      [
        { transform: 'none', opacity: 1 },
        { transform: `translate(${dx * 0.6}px, ${dy * 0.6 + 40}px) scale(.35)`, opacity: 1, offset: 0.55 },
        { transform: `translate(${dx}px, ${dy}px) scale(.04)`, opacity: 0.2, borderRadius: '50%' },
      ],
      { duration: 800, delay: 250, easing: 'cubic-bezier(.5,0,.2,1)', fill: 'both' },
    ).onfinish = () => {
      ghost.remove()
      nav.animate([{ color: 'var(--acc-hi)', textShadow: '0 0 14px var(--acc-hi)' }, { textShadow: 'none' }], { duration: 900 })
      nav.querySelector('.nb')?.animate([{ transform: 'scale(0)' }, { transform: 'scale(1.3)' }, { transform: 'scale(1)' }], { duration: 380, easing: 'cubic-bezier(.3,1.6,.5,1)' })
    }
  }
  requestAnimationFrame(fly)
}

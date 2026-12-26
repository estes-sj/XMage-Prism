import { usePuzzle } from '../../lib/puzzle'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useSeatAvatar } from '../../lib/seats'
import { createPortal } from 'react-dom'
import { useStore } from '../../state/store'
import { useSettings } from '../../lib/useSettings'
import { calmOn, motionOn, useFx } from '../../lib/fx/useFx'
import { sfxBus } from '../../lib/sounds'
import { imageCandidates } from '../../images/resolver'
import type { Player } from '../../protocol/dto'
import { useLive } from './arena/LiveArena'
import { useOpening } from './opening'
import { isRoom } from '../../lib/looks'
import { useTableArena } from '../../lib/tableArena'
import { runIntro, type IntroPlayer } from './intro/start'

// games whose circle has played: it plays once, not again when the board is drawn anew
const played = new Set<string>()
const WAIT_MS = 1500
/** and this long for a 3D room to stand */
const ROOM_MS = 5000
/** cards of an opening hand the circle dealt as it ended: the overlay drops the same hand's own deal, so it is dealt once */
export const introDealt = new Set<string>()
/** the circle's own deal events, which the overlay plays */
export const introDeals = new WeakSet<object>()

/** Ends the circle of this game once, by its natural end or a skip, then deals the opening hand if it is here already. */
function complete(gameId: string, host: HTMLElement | null) {
  if (played.has(gameId)) return false
  played.add(gameId)
  // from now the overlay deals an opening hand that arrives later itself
  if (host) host.dataset.done = '1'
  const game = useStore.getState().game
  if (game?.gameId !== gameId) return true
  const you = game.state?.players.find((p) => p.you)
  const ids = game.state?.hand.map((c) => c.id) ?? []
  if (you && ids.length) {
    ids.forEach((id) => introDealt.add(id))
    const deal = { kind: 'draw' as const, playerId: you.id, ids, count: ids.length, opening: 'deal' as const }
    introDeals.add(deal)
    useFx.getState().push([deal])
  }
  return true
}

function introPlayer(p: Player, avatarOf: (p: Player) => string): IntroPlayer {
  // shortcut: partners show the first commander's card, with both names and every colour; fan the cards if asked for
  const cmds = p.command.filter((c) => c.commanderInfo)
  return {
    id: p.id,
    name: p.name,
    you: p.you,
    ai: !p.human,
    avatar: avatarOf(p),
    commander: cmds.length ? { name: cmds.map((c) => c.name).join(' & '), colors: [...new Set(cmds.flatMap((c) => c.colors))], images: imageCandidates(cmds[0], 'normal') } : null,
  }
}

/** The summoning circle at the start of a game this person plays, over the first look at the table. Click or Esc skips it. */
export function GameIntro() {
  const game = useStore((s) => s.game)
  const avatarOf = useSeatAvatar()
  const speed = useSettings((s) => s.ui.animSpeed)
  const host = useRef<HTMLDivElement>(null)
  const ctl = useRef<ReturnType<typeof runIntro> | null>(null)
  const [, setDone] = useState(0)
  const [waited, setWaited] = useState<string | null>(null)
  const table = useStore((s) => s.tables.find((t) => t.id === s.game?.tableId))
  const state = game?.state
  // only from the very start: a game opened again after a reload is already under way
  // a puzzle starts with its board, not with a look around the table
  const puzzle = usePuzzle((s) => !!s.now)
  const on = !!game?.intro && !puzzle && !game.watching && !game.replay && !!state && state.turn <= 1 && !played.has(game.gameId) && motionOn()
  const gameId = on ? game!.gameId : null
  // the commanders reach the command zone an update or two after the first look at the table: the circle waits for
  // them, behind a dimmed table, at most WAIT_MS
  const commander = table ? /commander|brawl|oathbreaker/i.test(`${table.gameType} ${table.deckType}`) : null
  const arena = useTableArena()
  const inRoom = useLive() && isRoom(arena)
  const stands = useOpening((s) => s.room === arena)
  const [tired, setTired] = useState<string | null>(null)
  const ready = !!gameId && (!inRoom || stands || tired === gameId) && (commander === false || waited === gameId || !!state?.players.some((p) => p.command.some((c) => c.commanderInfo)))
  const veiled = useRef(false)
  useEffect(() => {
    if (!gameId || ready) return
    veiled.current = true
    const t = setTimeout(() => setWaited(gameId), WAIT_MS)
    const u = setTimeout(() => setTired(gameId), ROOM_MS)
    return () => (clearTimeout(t), clearTimeout(u))
  }, [gameId, ready])

  /** an explicit skip, by click, tap or Esc, while waiting or playing: gone at once, no jump to the end, no answer to the game */
  const skip = (e: Event | React.SyntheticEvent) => {
    e.stopPropagation()
    e.preventDefault()
    if (!gameId) return
    // a cut: the picture and its own sound stop now, with the short fade
    ctl.current?.stop()
    ctl.current = null
    if (complete(gameId, host.current)) setDone((k) => k + 1)
  }
  const skipRef = useRef(skip)
  skipRef.current = skip
  // Esc skips from the first moment the circle is up, the wait included; caught before anything else hears it
  useEffect(() => {
    if (!gameId) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      e.stopImmediatePropagation()
      skipRef.current(e)
    }
    window.addEventListener('keydown', onKey, { capture: true })
    return () => window.removeEventListener('keydown', onKey, { capture: true })
  }, [gameId])

  // before the paint, so the dimmed table the circle waited behind never flickers
  useLayoutEffect(() => {
    if (!gameId || !ready || !host.current || !state) return
    const players = state.players.map((p) => introPlayer(p, avatarOf))
    players.sort((a, b) => +b.you - +a.you)
    const cmd = players.some((p) => p.commander)
    const life = state.players[0]?.life
    const n = players.length
    ctl.current = runIntro(host.current, {
      players,
      title: n === 2 ? 'VS' : cmd ? 'Commander' : 'Free for all',
      sub: [n > 2 ? `${n} players` : cmd ? 'Commander' : '', life ? `${life} life each` : ''].filter(Boolean).join(', '),
      speed: speed || 1,
      veiled: veiled.current,
      // the whole roll call once a visit, then only the strike with everybody in place
      short: played.size > 0 || calmOn(),
      sound: sfxBus(),
      // the natural end: then your opening hand is dealt
      done: () => {
        if (complete(gameId, host.current)) setDone((k) => k + 1)
      },
    })
    const mine = ctl.current
    useOpening.setState({ circle: true })
    return () => {
      useOpening.setState({ circle: false })
      // the natural end leaves the score's ring and hall to tail off; a skip already cut it
      mine.stop()
      if (ctl.current === mine) ctl.current = null
    }
    // the players are read once, as the game opens; later updates do not restart it
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameId, ready])

  if (!gameId) return null
  return createPortal(<div ref={host} className={`game-intro ${ready ? '' : 'waiting'}`} aria-hidden="true" data-testid="game-intro" onClick={skip} />, document.body)
}

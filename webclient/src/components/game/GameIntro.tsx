import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useStore } from '../../state/store'
import { useSettings } from '../../lib/useSettings'
import { motionOn, useFx } from '../../lib/fx/useFx'
import { sfxBus } from '../../lib/sounds'
import { avatarFor, avatarUrl } from '../../lib/looks'
import { imageCandidates } from '../../images/resolver'
import type { Player } from '../../protocol/dto'
import { runIntro, type IntroPlayer } from './intro/start'

// games whose circle has played: it plays once, not again when the board is drawn anew
const played = new Set<string>()
const WAIT_MS = 1500

function introPlayer(p: Player, myAvatar: string | null): IntroPlayer {
  // shortcut: partners show the first commander's card, with both names and every colour; fan the cards if asked for
  const cmds = p.command.filter((c) => c.commanderInfo)
  return {
    id: p.id,
    name: p.name,
    you: p.you,
    ai: !p.human,
    avatar: avatarUrl(avatarFor(p.name, p.you ? myAvatar : null)),
    commander: cmds.length ? { name: cmds.map((c) => c.name).join(' & '), colors: [...new Set(cmds.flatMap((c) => c.colors))], images: imageCandidates(cmds[0], 'normal') } : null,
  }
}

/** The summoning circle at the start of a game this person plays, over the first look at the table. Click or Esc skips it. */
export function GameIntro() {
  const game = useStore((s) => s.game)
  const myAvatar = useSettings((s) => s.ui.avatar)
  const speed = useSettings((s) => s.ui.animSpeed)
  const host = useRef<HTMLDivElement>(null)
  const ctl = useRef<ReturnType<typeof runIntro> | null>(null)
  const [, setDone] = useState(0)
  const [waited, setWaited] = useState<string | null>(null)
  const table = useStore((s) => s.tables.find((t) => t.id === s.game?.tableId))
  const state = game?.state
  // only from the very start: a game opened again after a reload is already under way
  const on = !!game?.intro && !game.watching && !game.replay && !!state && state.turn <= 1 && !played.has(game.gameId) && motionOn()
  const gameId = on ? game!.gameId : null
  // the commanders reach the command zone an update or two after the first look at the table: the circle waits for
  // them, behind a dimmed table, at most WAIT_MS
  const commander = table ? /commander|brawl|oathbreaker/i.test(`${table.gameType} ${table.deckType}`) : null
  const ready = !!gameId && (commander === false || waited === gameId || !!state?.players.some((p) => p.command.some((c) => c.commanderInfo)))
  const veiled = useRef(false)
  useEffect(() => {
    if (!gameId || ready) return
    veiled.current = true
    const t = setTimeout(() => setWaited(gameId), WAIT_MS)
    return () => clearTimeout(t)
  }, [gameId, ready])

  // before the paint, so the dimmed table the circle waited behind never flickers
  useLayoutEffect(() => {
    if (!gameId || !ready || !host.current || !state) return
    const players = state.players.map((p) => introPlayer(p, myAvatar))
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
      sound: sfxBus(),
      done: () => {
        played.add(gameId)
        setDone((k) => k + 1)
        // then your opening hand is dealt
        const now = useStore.getState().game?.state
        const you = now?.players.find((p) => p.you)
        if (now && you && now.hand.length) useFx.getState().push([{ kind: 'draw', playerId: you.id, ids: now.hand.map((c) => c.id), count: now.hand.length, opening: 'deal' }])
      },
    })
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      e.stopPropagation()
      e.preventDefault()
      ctl.current?.skip()
    }
    window.addEventListener('keydown', onKey, { capture: true })
    return () => {
      window.removeEventListener('keydown', onKey, { capture: true })
      ctl.current?.stop()
      ctl.current = null
    }
    // the players are read once, as the game opens; later updates do not restart it
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameId, ready])

  if (!gameId) return null
  return createPortal(<div ref={host} className={`game-intro ${ready ? '' : 'waiting'}`} aria-hidden="true" data-testid="game-intro" onClick={() => ctl.current?.skip()} />, document.body)
}

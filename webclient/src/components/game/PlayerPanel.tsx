import { useFlash } from '../../lib/useFlash'
import { useFx } from '../../lib/fx/useFx'
import { memo, useEffect, useMemo, useState } from 'react'
import type { Card, Counter, Player } from '../../protocol/messages'
import { useStore } from '../../state/store'
import { useUi } from '../../lib/useUi'
import { useSettings } from '../../lib/useSettings'
import { avatarFor, avatarUrl } from '../../lib/looks'
import { ManaSymbol } from '../../lib/richText'
import { CardTile, pressWithKey } from '../CardTile'
import { CommandIcon, LandIcon, MonarchIcon, StarIcon, TicketIcon, ClockIcon } from '../icons'
import { cardInteraction, playerIsTargetable } from './interaction'
import { ToyChips } from './ToysUi'

/** The original's picture for a zone or counter. */
const Info = ({ n, size = 16 }: { n: string; size?: number }) => <img className="info-icon" src={`${import.meta.env.BASE_URL}info/${n}.png`} alt="" width={size} height={size} draggable={false} />

const POOL: [Exclude<keyof Player['mana'], 'restricted'>, string, string][] = [
  ['white', 'W', 'WHITE'],
  ['blue', 'U', 'BLUE'],
  ['black', 'B', 'BLACK'],
  ['red', 'R', 'RED'],
  ['green', 'G', 'GREEN'],
  ['colorless', 'C', 'COLORLESS'],
]

function clock(seconds: number): string {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = seconds % 60
  const two = (n: number) => String(n).padStart(2, '0')
  return `${two(h)}:${two(m)}:${two(s)}`
}

/** The match clock: the server only sends its time with a game update, so a running clock counts down here between them. */
function MatchClock({ seconds, running }: { seconds: number; running: boolean }) {
  const [left, setLeft] = useState(seconds)
  useEffect(() => {
    setLeft(seconds)
    if (!running) return
    const from = Date.now()
    const timer = setInterval(() => setLeft(Math.max(0, seconds - Math.floor((Date.now() - from) / 1000))), 1000)
    return () => clearInterval(timer)
  }, [seconds, running])
  return (
    <span className={`pp-timer ${running ? 'running' : ''}`} title="Match time left">
      <ClockIcon size={13} /> {clock(left)}
    </span>
  )
}

/** Icon and label for the player counters the original shows, any other counter is shown by name. */
function counterIcon(name: string) {
  const n = name.toLowerCase()
  if (n.includes('poison')) return <Info n="poison" size={14} />
  if (n.includes('energy')) return <Info n="energy" size={14} />
  if (n.includes('experience')) return <StarIcon size={13} />
  if (n.includes('rad')) return <Info n="rad" size={14} />
  if (n.includes('ticket')) return <TicketIcon size={13} />
  return null
}

function typeCounts(cards: Card[]): string {
  const counts = new Map<string, number>()
  for (const c of cards) for (const t of c.types) counts.set(t, (counts.get(t) ?? 0) + 1)
  return [...counts.entries()].map(([t, n]) => `${t} ${n}`).join(', ') || 'none'
}

/**
 * What the player's untapped permanents could produce right now, read from their mana abilities. It is a guide, not a
 * promise: it counts each permanent once per colour it offers and does not know about costs.
 */
export function availableMana(battlefield: Card[]): { lands: number; untappedLands: number; colors: Record<string, number>; any: number } {
  const colors: Record<string, number> = { W: 0, U: 0, B: 0, R: 0, G: 0, C: 0 }
  let any = 0
  let lands = 0
  let untappedLands = 0
  for (const c of battlefield) {
    const land = c.types.includes('Land')
    if (land) {
      lands++
      if (!c.permanent?.tapped) untappedLands++
    }
    if (c.permanent?.tapped || !c.permanent?.phasedIn) continue
    if (c.types.includes('Creature') && c.permanent?.summoningSick) continue // cannot use {T} abilities yet
    for (const rule of c.rules) {
      const text = rule.replace(/<[^>]*>/g, '')
      if (!/\{T\}[^:]*:\s*Add/i.test(text) && !/^\s*Add /i.test(text)) continue
      const add = /Add\s+([^.]*)/i.exec(text)?.[1] ?? ''
      if (/any color|any type/i.test(add)) {
        any++
        continue
      }
      const offered = new Set<string>()
      for (const m of add.matchAll(/\{([WUBRGC])\}/g)) offered.add(m[1])
      offered.forEach((sym) => {
        colors[sym] += 1
      })
    }
  }
  return { lands, untappedLands, colors, any }
}

interface Props {
  player: Player
  /** the other players' commander cards and permanents carry the damage dealt to this one */
  everyone: Player[]
  /** in the Focus layout: whether this board is in front, and what the focus button does */
  focus?: { on: boolean; toggle: () => void }
}

/** The original's player panel, with the same counters, and a few more that help while playing. */
export const PlayerPanel = memo(function PlayerPanel({ player, everyone, focus }: Props) {
  const prompt = useStore((s) => s.game?.prompt ?? null)
  const step = useStore((s) => s.game?.state?.step ?? null)
  const over = useStore((s) => s.game?.over ?? false)
  const answerUuid = useStore((s) => s.answerUuid)
  const payMana = useStore((s) => s.payMana)
  const openZone = useUi((s) => s.openZone)
  const myAvatar = useSettings((s) => s.ui.avatar)

  const targetable = playerIsTargetable(prompt, player)
  const paying = prompt?.type === 'GAME_PLAY_MANA' && player.you
  const pool = POOL.filter(([k]) => player.mana[k] > 0)

  const mana = useMemo(() => availableMana(player.battlefield), [player.battlefield])
  const creatures = player.battlefield.filter((c) => c.types.includes('Creature') && !c.token).length
  const tokens = player.battlefield.filter((c) => c.token).length

  // during a combat strike the old total shows until the attacker lands
  const held = useFx((s) => s.held[player.id])
  const life = held ?? player.life
  const lifeFlash = useFlash(life)

  const damage = useMemo(() => {
    const out: { commander: string; damage: number }[] = []
    for (const p of everyone) {
      for (const c of [...p.command, ...p.battlefield, ...p.graveyard, ...p.exile]) {
        const dealt = c.commanderInfo?.damage[player.name]
        if (dealt) out.push({ commander: c.name, damage: dealt })
      }
    }
    return out
  }, [everyone, player.name])

  const zone = (z: 'graveyard' | 'exile' | 'command') => () => openZone({ playerId: player.id, zone: z })
  /** a card in a zone that can be cast or activated from there now, such as Gravecrawler with a Zombie in play */
  const usable = (cards: Card[]) => cards.filter((c) => cardInteraction(prompt, c, player.you, step)?.highlight === 'playable').length
  const hint = (n: number) => (n > 0 ? `hint` : '')
  /** cards in a zone that the pending prompt asks to pick, such as a creature card to return from a graveyard */
  const picks = (cards: Card[]) => cards.filter((c) => prompt?.type === 'GAME_TARGET' && prompt.event.targets?.includes(c.id)).length

  return (
    <div
      className={`player-panel ${player.you ? 'mine' : 'theirs'} ${player.active ? 'active' : ''} ${player.hasPriority ? 'priority' : ''} ${targetable ? 'hl-target clickable' : ''}`}
      data-player-id={player.id}
      data-testid="player-panel"
      onClick={targetable ? () => void answerUuid(player.id) : undefined}
      tabIndex={targetable ? 0 : undefined}
      role={targetable ? 'button' : undefined}
      onKeyDown={targetable ? pressWithKey : undefined}
    >
      {targetable && <span className="sr-only">Choose {player.you ? 'yourself' : player.name}</span>}
      <div className="pp-head">
        <img className="pp-avatar" src={avatarUrl(avatarFor(player.name, player.you ? myAvatar : null))} alt="" width={44} height={44} draggable={false} />
        <span className="pp-name" title={player.name}>
          {player.name}
        </span>
        {/* computers have made-up names, the tag tells them apart from people */}
        {!player.human && (
          <span className="tag" title="A computer player">
            AI
          </span>
        )}
        {player.hasPriority && <span className="tag priority">priority</span>}
        {player.monarch && (
          <span className="tag" title="The monarch">
            <MonarchIcon size={12} /> monarch
          </span>
        )}
        {player.initiative && <span className="tag">initiative</span>}
        {player.designations.map((d) => (
          <span className="tag" key={d}>
            {d}
          </span>
        ))}
        {player.left && <span className="tag muted">left</span>}
        {focus && (
          <button
            className={`focus-btn ${focus.on ? 'on' : ''}`}
            title={focus.on ? 'Show every board' : `Bring ${player.name}’s board to the front`}
            aria-label={focus.on ? 'Show every board' : `Focus ${player.name}’s board`}
            aria-pressed={focus.on}
            onClick={(e) => {
              e.stopPropagation()
              focus.toggle()
            }}
            data-testid="focus-board"
          >
            <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden>
              <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
            </svg>
          </button>
        )}
      </div>

      <div className="pp-life-row">
        <span className="pp-life" aria-label="life" title="Life">
          <Info n="life" size={30} />
          <b className={`life ${lifeFlash ? `flash-${lifeFlash}` : ''}`} data-testid="life">
            {life}
          </b>
        </span>
        {player.timeLeftSeconds > 0 && <MatchClock seconds={player.timeLeftSeconds} running={player.timerActive && !over} />}
      </div>

      <div className="pp-zones">
        <span className="chip" title="Hand">
          <Info n="hand" size={14} /> {player.handCount}
        </span>
        <span className="chip" title="Library">
          <Info n="library" size={14} /> {player.libraryCount}
        </span>
        <button className={`chip action ${hint(usable(player.graveyard))} ${picks(player.graveyard) ? 'pick' : ''}`} title={picks(player.graveyard) ? `Graveyard, ${picks(player.graveyard)} to pick from here` : usable(player.graveyard) ? `Graveyard, ${usable(player.graveyard)} can be played from here` : `Graveyard, card types: ${typeCounts(player.graveyard)}`} onClick={(e) => { e.stopPropagation(); zone('graveyard')() }} data-testid="graveyard-chip">
          <Info n="grave" size={14} /> {player.graveyard.length}
        </button>
        <button className={`chip action ${hint(usable(player.exile))} ${picks(player.exile) ? 'pick' : ''}`} title={picks(player.exile) ? `Exile, ${picks(player.exile)} to pick from here` : usable(player.exile) ? `Exile, ${usable(player.exile)} can be played from here` : 'Exile'} onClick={(e) => { e.stopPropagation(); zone('exile')() }} data-testid="exile-chip">
          <Info n="exile" size={14} /> {player.exile.length}
        </button>
        {player.command.length > 0 && (
          <button className={`chip action ${hint(usable(player.command))}`} title="Command zone" onClick={(e) => { e.stopPropagation(); zone('command')() }}>
            <Info n="command_zone" size={14} /> {player.command.length}
          </button>
        )}
      </div>

      {player.counters.length > 0 && (
        <div className="pp-counters">
          {player.counters.map((c: Counter) => (
            <span className="chip" key={c.name} title={`${c.name}: ${c.count}`}>
              {counterIcon(c.name) ?? <span className="counter-name">{c.name}</span>} {c.count}
            </span>
          ))}
        </div>
      )}

      <div className={`pp-pool ${paying ? 'paying' : ''}`} title="Mana pool, click a colour to pay with it">
        {POOL.map(([key, symbol, type]) => {
          const restricted = (player.mana.restricted ?? []).filter((r) => r[key] > 0)
          const only = restricted.reduce((n, r) => n + r[key], 0)
          return (
            <button
              key={key}
              className={`pool-btn ${player.mana[key] > 0 ? 'has' : ''} ${only > 0 ? 'restricted' : ''}`}
              disabled={!paying || player.mana[key] === 0}
              title={only > 0 ? `${only} of this can only be spent as it says: ${restricted.map((r) => r.text).join('; ')}` : undefined}
              onClick={(e) => {
                e.stopPropagation()
                void payMana(type)
              }}
            >
              <ManaSymbol symbol={symbol} size={15} />
              <b>{player.mana[key]}</b>
            </button>
          )
        })}
      </div>
      {(player.mana.restricted ?? []).map((r, i) => (
        // restricted mana looks like any other in the totals, so say what it can pay for
        <p key={i} className="pool-note" data-testid="restricted-mana">
          {POOL.filter(([key]) => r[key] > 0).map(([key, symbol]) => (
            <span key={key} className="tracker-sym">
              <ManaSymbol symbol={symbol} size={13} />
              {r[key]}
            </span>
          ))}{' '}
          only: {r.text}
        </p>
      ))}

      <div className="pp-tracker" title="Untapped permanents that can make mana, by colour">
        <span className="tracker-label">
          <LandIcon size={13} /> {mana.untappedLands}/{mana.lands}
        </span>
        <span className="tracker-mana">
          {(['W', 'U', 'B', 'R', 'G', 'C'] as const)
            .filter((s) => mana.colors[s] > 0)
            .map((s) => (
              <span key={s} className="tracker-sym">
                <ManaSymbol symbol={s} size={13} />
                {mana.colors[s]}
              </span>
            ))}
          {mana.any > 0 && <span className="tracker-sym any">any {mana.any}</span>}
        </span>
      </div>

      <div className="pp-stats">
        <span>{creatures} creatures</span>
        {tokens > 0 && <span>{tokens} tokens</span>}
        {pool.length === 0 && step === null && null}
      </div>

      {damage.map((d) => (
        <div key={d.commander} className={`cmdr-damage ${d.damage >= 18 ? 'danger' : ''}`} title="Commander damage taken, 21 is lethal">
          <CommandIcon size={12} /> {d.commander}: {d.damage}/21
        </div>
      ))}

      {player.command.length > 0 && (
        <div className="command-zone" aria-label={`${player.name} command zone`} data-testid="command-zone">
          {player.command.map((c) => {
            const i = cardInteraction(prompt, c, player.you, step)
            return (
              <div key={c.id} className="cmdr-card">
                <CardTile card={c} width={58} highlight={i?.highlight} onClick={i ? () => void answerUuid(i.uuid) : undefined} />
                {c.commanderInfo && (
                  <span className="cmdr-tax" title="Commander tax: {2} more for each earlier cast from the command zone">
                    {c.commanderInfo.castCount}× · tax {c.commanderInfo.tax}
                  </span>
                )}
              </div>
            )
          })}
        </div>
      )}
      <ToyChips player={player} />
    </div>
  )
})

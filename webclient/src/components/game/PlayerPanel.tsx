import { useFlash } from '../../lib/useFlash'
import { useGrow } from '../../lib/useGrow'
import { LifeRoll } from './LifeRoll'
import { useFx } from '../../lib/fx/useFx'
import { useEffect, memo, useMemo, useRef, type CSSProperties } from 'react'
import type { Card, Counter, Player } from '../../protocol/messages'
import { useStore } from '../../state/store'
import { useUi } from '../../lib/useUi'
import { knownHand } from '../../lib/knownHand'
import { ManaSymbol } from '../../lib/richText'
import { CardTile } from '../CardTile'
import { CommandIcon, LandIcon, MonarchIcon, StarIcon, TicketIcon } from '../icons'
import { incoming } from '../../lib/fx/combat'
import { signal } from '../../lib/sounds'
import { isForty, shieldLevel } from '../../lib/shield'
import { LifeShield, Spark, Venom, ZoneCommand, ZoneExile, ZoneGrave, ZoneHand, ZoneLibrary } from './forge'
import { cardInteraction, playerIsTargetable } from './interaction'
import { ToyChips } from './ToysUi'
import { MatchClock } from './MatchClock'
import { PortraitButton } from './SeatTalk'
import { useSeatAvatar, useSeatColor } from '../../lib/seats'
import { useSeatLook } from '../../lib/seatLook'
import { SeatFrame } from '../SeatFrame'
import { ATTACK_DRAG, sendAttackers } from './declare'
import { imageCandidates } from '../../images/resolver'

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

/** Icon and label for the player counters the original shows, any other counter is shown by name. */
function counterIcon(name: string) {
  const n = name.toLowerCase()
  if (n.includes('poison')) return <Venom size={14} />
  if (n.includes('energy')) return <Spark size={14} />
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
  const avatarOf = useSeatAvatar()
  const { frame } = useSeatLook()(player).look

  const targetable = playerIsTargetable(prompt, player)
  const color = useSeatColor()
  const paying = prompt?.type === 'GAME_PLAY_MANA' && player.you
  const pool = POOL.filter(([k]) => player.mana[k] > 0)

  const mana = useMemo(() => availableMana(player.battlefield), [player.battlefield])
  const creatures = player.battlefield.filter((c) => c.types.includes('Creature') && !c.token).length
  const tokens = player.battlefield.filter((c) => c.token).length

  // during a combat strike the old total shows until the attacker lands
  const held = useFx((s) => s.held[player.id])
  const life = held ?? player.life
  const lifeFlash = useFlash(life)
  const forty = useStore((s) => !!s.game?.state && isForty(s.game.state))
  const coming = useStore((s) => (s.game?.state && !s.game.over ? incoming(s.game.state, player.id) : 0))
  const deadly = player.you && coming > 0 && coming >= life
  useEffect(() => {
    if (deadly) signal('danger')
  }, [deadly])

  const damage = useMemo(() => {
    const out: { commander: string; damage: number; card: Card }[] = []
    for (const p of everyone) {
      for (const c of [...p.command, ...p.battlefield, ...p.graveyard, ...p.exile]) {
        const dealt = c.commanderInfo?.damage[player.name]
        if (dealt) out.push({ commander: c.name, damage: dealt, card: c })
      }
    }
    return out
  }, [everyone, player.name])

  const zone = (z: 'library' | 'graveyard' | 'exile' | 'command') => () => openZone({ playerId: player.id, zone: z })
  // a hand shared with you or played revealed (Zur's Weirding) opens from its count
  const hand = useStore((s) => (s.game?.state && !player.you ? knownHand({ revealed: s.game.shown?.revealed ?? s.game.state.revealed, otherHands: s.game.state.otherHands }, player) : null))
  /** a card in a zone that can be cast or activated from there now, such as Gravecrawler with a Zombie in play */
  const usable = (cards: Card[]) => cards.filter((c) => cardInteraction(prompt, c, player.you, step)?.highlight === 'playable').length
  const hint = (n: number) => (n > 0 ? `hint` : '')
  /** cards in a zone that the pending prompt asks to pick, such as a creature card to return from a graveyard */
  const picks = (cards: Card[]) => cards.filter((c) => prompt?.type === 'GAME_TARGET' && prompt.event.targets?.includes(c.id)).length

  // mana, counters and the lines under them change the size of the box
  const panel = useRef<HTMLDivElement>(null)
  const pills = useRef<HTMLDivElement>(null)
  const colours = pool.map(([, symbol]) => symbol).join('')
  useGrow(panel, [colours, player.counters.map((c) => c.name).join(), player.mana.restricted?.length ?? 0, damage.length, player.command.length, creatures > 0, tokens > 0, mana.lands + mana.any > 0].join('|'))
  useGrow(pills, colours)

  return (
    // the frame paints the forged plate and does not scroll, the panel inside it does
    <div className="pp-frame" style={{ '--seat': color(player.id) } as CSSProperties}>
    <div
      ref={panel}
      className={`player-panel ${player.you ? 'mine' : 'theirs'} ${player.active ? 'active' : ''} ${player.hasPriority ? 'priority' : ''} ${targetable ? 'hl-target clickable' : ''}`}
      data-player-id={player.id}
      data-testid="player-panel"
      // a pointer anywhere on the panel but its zone buttons chooses the player; the keyboard uses the target button
      onClick={targetable ? () => void answerUuid(player.id) : undefined}
      onDragOver={player.you ? undefined : (e) => e.dataTransfer.types.includes(ATTACK_DRAG) && e.preventDefault()}
      onDrop={
        player.you
          ? undefined
          : (e) => {
              const ids = e.dataTransfer.getData(ATTACK_DRAG)
              if (!ids) return
              e.preventDefault()
              sendAttackers(ids.split(','), player.id)
            }
      }
    >
      {/* the player as a target for the keyboard and screen readers: a named button across the panel, beside (not around) the zone buttons */}
      {targetable && (
        <button
          className="pp-target"
          onClick={(e) => {
            e.stopPropagation()
            void answerUuid(player.id)
          }}
          data-testid="player-target"
        >
          <span className="sr-only">Choose {player.you ? 'yourself' : player.name}</span>
          <svg className="pp-target-mark" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
            <circle cx="8" cy="8" r="5" />
            <path d="M8 1v4M8 11v4M1 8h4M11 8h4" />
          </svg>
        </button>
      )}
      <div className="pp-head">
        <span className="pp-medal">
          <img className="pp-avatar" src={avatarOf(player)} alt="" width={44} height={44} draggable={false} />
          <SeatFrame id={frame} />
          {damage.length > 0 && (
            <span className="cmdr-badges" aria-hidden="true">
              {damage.map((d) => (
                <CommanderBadge key={d.commander} card={d.card} damage={d.damage} />
              ))}
            </span>
          )}
          <PortraitButton player={player} off={targetable || over} />
        </span>
        <span className="pp-id">
        <span className="pp-name" title={player.name}>
          {player.name}
        </span>
        {/* the ring round the picture shows it, this says it to a screen reader. Not among the tags: their empty row is
            gone, and coming back at each priority it pushed the life aside */}
        {player.hasPriority && <span className="sr-only">has priority</span>}
        <span className="pp-tags">
        {/* computers have made-up names, the tag tells them apart from people */}
        {!player.human && (
          <span className="tag" title="A computer player">
            AI
          </span>
        )}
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
        {player.timeLeftSeconds > 0 && <MatchClock seconds={player.timeLeftSeconds} running={player.timerActive && !over} />}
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
        </span>
        </span>
        <span className="pp-life" aria-label="life" title={`Life: ${life.toLocaleString()}`}>
          <LifeShield out={player.left || life <= 0} cracks={shieldLevel(life, forty)} />
          <b className={`life ${lifeFlash ? `flash-${lifeFlash}` : ''}`} data-testid="life">
            <LifeRoll value={life} />
          </b>
          {coming > 0 && (
            <span className={`pp-incoming ${coming >= life ? 'lethal' : ''}`} title={`${coming} damage on the way from attackers nobody blocks${coming >= life ? ': lethal' : ''}`} data-testid="incoming">
              −{coming}
            </span>
          )}
        </span>
      </div>

      <div className="pp-zones">
        {hand ? (
          <button className="chip action" title={`Hand, revealed: ${hand.map((c) => c.name).join(', ') || 'empty'}`} onClick={(e) => { e.stopPropagation(); openZone({ playerId: player.id, zone: 'hand' }) }} data-testid="hand-chip" data-zone="hand">
            <ZoneHand /> {player.handCount}
          </button>
        ) : (
          <span className="chip" title="Hand" data-zone="hand">
            <ZoneHand /> {player.handCount}
          </span>
        )}
        {player.topCard ? (
          <button className={`chip action ${hint(usable([player.topCard]))}`} title={`Library, top card revealed: ${player.topCard.name}${usable([player.topCard]) ? ', can be played from here' : ''}`} onClick={(e) => { e.stopPropagation(); zone('library')() }} data-testid="library-chip" data-zone="library">
            <ZoneLibrary /> {player.libraryCount}
          </button>
        ) : (
          <span className="chip" title="Library" data-zone="library">
            <ZoneLibrary /> {player.libraryCount}
          </span>
        )}
        <button className={`chip action ${hint(usable(player.graveyard))} ${picks(player.graveyard) ? 'pick' : ''}`} title={picks(player.graveyard) ? `Graveyard, ${picks(player.graveyard)} to pick from here` : usable(player.graveyard) ? `Graveyard, ${usable(player.graveyard)} can be played from here` : `Graveyard, card types: ${typeCounts(player.graveyard)}`} onClick={(e) => { e.stopPropagation(); zone('graveyard')() }} data-testid="graveyard-chip" data-zone="graveyard">
          <ZoneGrave /> {player.graveyard.length}
        </button>
        <button className={`chip action ${hint(usable(player.exile))} ${picks(player.exile) ? 'pick' : ''}`} title={picks(player.exile) ? `Exile, ${picks(player.exile)} to pick from here` : usable(player.exile) ? `Exile, ${usable(player.exile)} can be played from here` : 'Exile'} onClick={(e) => { e.stopPropagation(); zone('exile')() }} data-testid="exile-chip" data-zone="exile">
          <ZoneExile /> {player.exile.length}
        </button>
        {player.command.length > 0 && (
          <button className={`chip action ${hint(usable(player.command))}`} title="Command zone" onClick={(e) => { e.stopPropagation(); zone('command')() }} data-zone="command">
            <ZoneCommand /> {player.command.length}
          </button>
        )}
        {/* your own are in the mana line below */}
        {!player.you && mana.lands > 0 && (
          <span className="chip land-chip" title={`Lands: ${mana.untappedLands} of ${mana.lands} untapped`} data-testid="land-chip">
            <LandIcon size={13} /> {mana.untappedLands}/{mana.lands}
          </span>
        )}
      </div>

      {player.counters.length > 0 && (
        <div className="pp-counters">
          {player.counters.map((c: Counter) => (
            <PlayerCounter key={c.name} c={c} />
          ))}
        </div>
      )}

      {pool.length > 0 && (
      <div ref={pills} className={`pp-pool ${paying ? 'paying' : ''}`} title="Mana pool, click a color to pay with it">
        {pool.map(([key, symbol, type]) => {
          const restricted = (player.mana.restricted ?? []).filter((r) => r[key] > 0)
          const only = restricted.reduce((n, r) => n + r[key], 0)
          return (
            <button
              key={key}
              data-sym={symbol}
              className={`pool-btn ${player.mana[key] > 0 ? 'has' : ''} ${only > 0 ? 'restricted' : ''}`}
              disabled={!paying || player.mana[key] === 0}
              title={only > 0 ? `${only} of this can only be spent as it says: ${restricted.map((r) => r.text).join('; ')}` : undefined}
              onClick={(e) => {
                e.stopPropagation()
                void payMana(type)
              }}
            >
              <ManaSymbol symbol={symbol} size={20} />
              <Bump n={player.mana[key]} />
            </button>
          )
        })}
      </div>
      )}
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

      {player.you && mana.lands + mana.any > 0 && (
      <div className="pp-tracker" title="Untapped permanents that can make mana, by color">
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
      )}

      {creatures + tokens > 0 && (
      <div className="pp-stats">
        {creatures > 0 && <span>{creatures === 1 ? '1 creature' : `${creatures} creatures`}</span>}
        {tokens > 0 && <span>{tokens === 1 ? '1 token' : `${tokens} tokens`}</span>}
      </div>
      )}

      {damage.map((d) => (
        <div key={d.commander} className={`cmdr-damage ${d.damage >= 18 ? 'danger' : ''}`} title="Commander damage taken, 21 is lethal" style={{ '--d': Math.min(d.damage, 21) } as CSSProperties}>
          <CommandIcon size={12} /> {d.commander}: {d.damage}/21
          <span className="cmdr-track" />
        </div>
      ))}

      {player.command.length > 0 && (
        <div className="command-zone" aria-label={`${player.name} command zone`} data-testid="command-zone">
          {player.command.map((c) => {
            const i = cardInteraction(prompt, c, player.you, step)
            return (
              <div key={c.id} className="cmdr-card">
                <CardTile card={c} width={58} highlight={i?.highlight} onClick={i ? () => void answerUuid(i.uuid) : undefined} />
                {!!c.commanderInfo?.tax && (
                  <span className="cmdr-tax" title={`Commander tax: costs {${c.commanderInfo.tax}} more, {2} for each earlier cast from the command zone (${c.commanderInfo.castCount} so far)`}>
                    tax {c.commanderInfo.tax}
                  </span>
                )}
              </div>
            )
          })}
        </div>
      )}
      <ToyChips player={player} />
    </div>
    </div>
  )
})

/** the commander's picture in a ring that fills toward 21, on the player it has hit; red from 18 */
function CommanderBadge({ card, damage }: { card: Card; damage: number }) {
  const art = imageCandidates(card, 'art_crop')[0]
  return (
    <span className={`cmdr-badge ${damage >= 18 ? 'danger' : ''}`} data-commander={card.name} title={`${card.name}: ${damage} of 21 commander damage`}>
      {art ? <img src={art} alt="" referrerPolicy="no-referrer" draggable={false} /> : <CommandIcon size={12} />}
      <svg viewBox="0 0 30 30">
        <circle cx="15" cy="15" r="13" className="bg" />
        <circle cx="15" cy="15" r="13" className="run" pathLength="21" strokeDasharray={`${Math.min(damage, 21)} 21`} />
      </svg>
      <b>{damage}</b>
    </span>
  )
}

/** a number that bumps green or red for a moment when it changes */
function Bump({ n }: { n: number }) {
  const flash = useFlash(n, 600)
  return <b className={flash ? `bump ${flash}` : undefined}>{n}</b>
}

function PlayerCounter({ c }: { c: Counter }) {
  const flash = useFlash(c.count, 700)
  return (
    <span className={`chip ${flash ? `bump ${flash}` : ''}`} title={`${c.name}: ${c.count}`}>
      {counterIcon(c.name) ?? <span className="counter-name">{c.name}</span>} {c.count}
    </span>
  )
}

import { useFoil } from '../lib/foil'
import { useFate } from '../lib/combatForecast'
import { PrismBadge } from './PrismBadge'
import { CARD_CRACKS, woundLevel } from '../lib/shield'
import { hasKeyword } from '../lib/fx/diff'
import { useFx } from '../lib/fx/useFx'
import { memo, useEffect, useMemo, useState, type CSSProperties, type DragEvent, type KeyboardEvent, type MouseEvent } from 'react'
import type { Card } from '../protocol/messages'
import { CardImage } from './CardImage'
import { useFlash } from '../lib/useFlash'
import { CrownIcon, HourglassIcon, PencilIcon, ShieldIcon, SwordIcon } from './icons'
import { artByName } from '../images/resolver'
import { effectRow } from './CardDetails'
import { useSettings } from '../lib/useSettings'

/** weak: the engine allows the click, but the card looks unable to do it (a blocker that cannot block any attacker) */
export type Highlight = 'playable' | 'target' | 'pay' | 'select' | 'weak' | null

export interface TileProps {
  card: Card
  /** width in pixels, the height follows the card aspect */
  width: number
  highlight?: Highlight
  attacking?: boolean
  blocking?: boolean
  /** how many cards this tile stands for when it is the top of a stack */
  stacked?: number
  style?: CSSProperties
  className?: string
  onClick?: (e: MouseEvent) => void
  onContextMenu?: (e: MouseEvent) => void
  /** makes the tile draggable, carrying this answer, for dropping on a battlefield; start also runs when the drag starts */
  drag?: { type: string; value: string; start?: (e: DragEvent<HTMLElement>) => void } | null
  /** a landscape tile of the card's art with its name on it, for the battlefield's compact card style */
  compact?: boolean
  /** cards exiled with this one: a chip that opens them */
  exiled?: { count: number; open: () => void }
}

/**
 * One card anywhere on the screen. It is memoized: the store keeps the same card object for a card that did not
 * change, so a board update re-renders only what changed.
 */
/** Enter or Space on a focused element does what a click on it does. */
export function pressWithKey(e: KeyboardEvent<HTMLElement>) {
  if (e.target !== e.currentTarget || (e.key !== 'Enter' && e.key !== ' ')) return
  e.preventDefault()
  e.currentTarget.click()
}

/** what a lit card offers, for a screen reader and the focus label */
export const VERB: Partial<Record<NonNullable<Highlight>, string>> = { playable: 'Can use', pay: 'Can pay with', target: 'Can target', select: 'Chosen' }

/** height over width of a compact tile */
export const COMPACT_ASPECT = 0.75

export const CardTile = memo(function CardTile({ card, width, highlight = null, attacking, blocking, stacked, style, className, onClick, onContextMenu, drag, compact, exiled }: TileProps) {
  const perm = card.permanent
  const marks = useSettings((s) => s.ui.choiceMarks)
  const creature = card.types.includes('Creature')
  const showPt = creature && card.power !== '' && card.power !== null
  // the numbers on a card bump when they change: power and toughness together, damage, loyalty
  const ptFlash = useFlash((Number.parseInt(card.power) || 0) + (Number.parseInt(card.toughness) || 0), 600)
  const loyaltyFlash = useFlash(Number.parseInt(card.loyalty) || 0, 600)
  const frozen = useFx((s) => !!perm?.tapped && !!s.frozen[card.id])
  const fate = useFate((s) => s.fate[card.id])
  const foil = useFoil(card)
  const rest = useRest(card)
  const classes = [
    'card-tile',
    perm?.tapped ? 'tapped' : '',
    perm?.summoningSick && creature ? 'sick' : '',
    perm && !perm.phasedIn ? 'phased' : '',
    highlight ? `hl-${highlight}` : '',
    attacking ? 'attacking' : '',
    blocking ? 'blocking' : '',
    onClick ? 'clickable' : '',
    compact ? 'compact' : '',
    rest.includes('flying') ? 'rest-flying' : '',
    card.supertypes.includes('Legendary') ? 'legendary' : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div
      className={classes}
      data-card-id={card.id}
      data-name={card.faceDown ? undefined : card.name}
      data-types={card.types.join(' ')}
      style={{ width, height: Math.round(width * (compact ? COMPACT_ASPECT : 1.4)), ...style }}
      onClick={onClick}
      // a card that can be clicked can be reached with Tab and used with Enter or Space
      tabIndex={onClick ? 0 : undefined}
      role={onClick ? 'button' : undefined}
      onKeyDown={onClick ? pressWithKey : undefined}
      onContextMenu={onContextMenu}
      draggable={drag ? true : undefined}
      onDragStart={drag ? (e) => (e.dataTransfer.setData(drag.type, drag.value), drag.start?.(e)) : undefined}
    >
      {/* the name for a screen reader: it reads the tile's text, and the picture has none */}
      {onClick && (
        <span className="sr-only">
          {highlight && VERB[highlight] ? `${VERB[highlight]}: ` : ''}
          {card.faceDown ? 'Face-down card' : card.name}
        </span>
      )}
      {/* the choice by shape as well as colour; a weak option is not marked as one */}
      {marks && highlight && VERB[highlight] && <span className={`hl-mark ${highlight}`} data-verb={VERB[highlight]} aria-hidden="true" />}
      <div className="card-art">
        {card.prismImplemented && !card.faceDown && <PrismBadge short={compact || width < 110} />}
        <CardImage card={card} large={width > 200} size={compact ? 'art_crop' : undefined} />
        {foil && <span className="foil-sheen" />}
      </div>
      {compact && !card.faceDown && <span className="tile-name">{card.name}</span>}
      {perm?.summoningSick && creature && (
        <span className="sick-glass" title="Summoning sick: can't attack or use {T} abilities yet">
          <HourglassIcon size={Math.max(18, Math.round(width * 0.42))} />
        </span>
      )}
      {perm && creature && <Wounds level={woundLevel(perm.damage, card.toughness)} />}
      {fate && (
        <span className={`fate ${fate}`} title={fate === 'dies' ? 'Dies in this combat' : 'Survives this combat'} data-testid="fate">
          {fate === 'dies' ? '✕' : '✓'}
          <span className="sr-only">{fate}</span>
        </span>
      )}
      {rest.map((k) => k !== 'flying' && <span key={k} className={`rest-mark ${k}`} />)}
      {frozen && <span className="asleep-rim" title="Did not untap" />}
      {showPt && (
        <span className={`pt-box ${perm && perm.damage > 0 ? 'damaged' : ''} ${ptShift(card)} ${ptFlash ? `bump ${ptFlash}` : ''}`} title="Power / toughness">
          {card.power}/{card.toughness}
          {perm && perm.damage > 0 ? <span className="dmg" key={perm.damage}>−{perm.damage}</span> : null}
        </span>
      )}
      {card.loyalty && !card.faceDown && <span className={`pt-box loyalty ${loyaltyFlash ? `bump ${loyaltyFlash}` : ''}`}>{card.loyalty}</span>}
      {card.counters.length > 0 && (
        <span className="counter-stack">
          {card.counters.slice(0, 4).map((c) => (
            <CounterChip key={c.name} name={c.name} count={c.count} />
          ))}
        </span>
      )}
      <span className="corner-badges">
        {card.commander && (
          <span className="badge-icon cmdr" title="Commander">
            <CrownIcon size={13} />
          </span>
        )}
        {attacking && (
          <span className="badge-icon atk" title="Attacking">
            <SwordIcon size={13} />
          </span>
        )}
        {blocking && (
          <span className="badge-icon blk" title="Blocking">
            <ShieldIcon size={13} />
          </span>
        )}
        {!!perm?.restrictions?.length && (
          <span
            className="badge-icon restricted"
            role="img"
            title={perm.restrictions.join('\n')}
            aria-label={perm.restrictions.join(', ')}
            // the art of the card the effect comes from, as in the details' Right now rows
            style={{ backgroundImage: `url("${artByName(effectRow(perm.restrictions[0]).source)}")` }}
          />
        )}
        {!!perm?.textChanges?.length && (
          <span className="badge-icon textchg" title={perm.textChanges.join('\n')} aria-label={perm.textChanges.join(', ')} role="img">
            <PencilIcon size={12} />
          </span>
        )}
        {perm?.copy && (
          <span className="badge-icon copy" title="A copy">
            ⧉
          </span>
        )}
      </span>
      {exiled && (
        <button
          className="exiled-chip"
          title={`${exiled.count} card${exiled.count === 1 ? '' : 's'} exiled with ${card.name}, click to look`}
          aria-label={`${exiled.count} exiled with ${card.name}`}
          onClick={(e) => {
            e.stopPropagation()
            exiled.open()
          }}
        >
          {exiled.count} exiled
        </button>
      )}
      {stacked !== undefined && stacked > 1 && <span className="stack-count">×{stacked}</span>}
    </div>
  )
})

/** Damage on a creature as cracks, deeper as it nears death; they close when it heals. */
function Wounds({ level }: { level: number }) {
  // kept in the page while they close
  const [shown, setShown] = useState(level)
  useEffect(() => {
    if (level >= shown) return setShown(level)
    const t = setTimeout(() => setShown(level), 700)
    return () => clearTimeout(t)
  }, [level, shown])
  if (!shown && !level) return null
  return (
    <svg className={`wounds ${level ? '' : 'healing'}`} viewBox="0 0 100 140" preserveAspectRatio="none" aria-hidden="true">
      {CARD_CRACKS.slice(0, Math.max(shown, level)).map((d) => (
        <g key={d}>
          <path d={d} pathLength={1} className="deep" />
          <path d={d} pathLength={1} />
        </g>
      ))}
    </svg>
  )
}

/** Counters in the least room: "+6" for six +1/+1, "−2" for two -1/-1, only the number for any other kind. */
export function shortCounter(name: string, count: number): string {
  return name === '+1/+1' ? `+${count}` : name === '-1/-1' ? `−${count}` : `${count}`
}

/** a counter on a card, which pulses for a moment when its number changes */
function CounterChip({ name, count }: { name: string; count: number }) {
  const flash = useFlash(count, 700)
  return (
    <span className={`counter-chip ${flash ? `pulse ${flash}` : ''}`} title={`${count} ${name} counter${count === 1 ? '' : 's'}`}>
      <span className="counter-n">{count}</span>
      <small>{name.length > 7 ? name.slice(0, 6) + '…' : name}</small>
      {/* on a phone's small tile, beside the power and toughness: "+6" for six +1/+1 counters */}
      <span className="counter-short" aria-hidden="true">
        {shortCounter(name, count)}
      </span>
    </span>
  )
}

/** The keywords a creature on the table shows all the time, faintly. */
export function useRest(card: Card): string[] {
  const rests = useSettings((s) => s.ui.restKeywords && s.ui.animations && !s.ui.calm)
  return useMemo(
    () => (rests && card.permanent && card.types.includes('Creature') && !card.faceDown ? ['flying', 'hexproof', 'indestructible'].filter((k) => hasKeyword(card, k)) : []),
    [rests, card],
  )
}

/** "up" when an effect or counter raised the printed power or toughness, "down" when one lowered it. */
export function ptShift(card: Card): string {
  const p = card.permanent
  if (!p || !/^\d+$/.test(p.printedPower ?? '') || !/^\d+$/.test(p.printedToughness ?? '')) return ''
  const d = Number(card.power) - Number(p.printedPower) + Number(card.toughness) - Number(p.printedToughness)
  return d > 0 ? 'up' : d < 0 ? 'down' : ''
}

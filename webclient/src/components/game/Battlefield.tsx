import { memo, useMemo, useRef } from 'react'
import type { Card, Player } from '../../protocol/messages'
import { layoutBattlefield, type Layout } from '../../layout/battlefield'
import { useElementSize } from '../../lib/useElementSize'
import { useSettings } from '../../lib/useSettings'
import { useStore } from '../../state/store'
import { CardTile, COMPACT_ASPECT, type Highlight } from '../CardTile'

export const BASE_MAX_WIDTH = 150
/** with lands grouped behind, the cards may grow this much larger than the largest size of the classic layout */
export const ROWS_GROWTH = 1.4

interface CellProps {
  card: Card
  width: number
  x: number
  y: number
  z: number
  highlight: Highlight
  /** the answer sent on click, null when the card is not clickable now */
  uuid: string | null
  attacking: boolean
  blocking: boolean
  stacked: number
  compact: boolean
}

/** One placed card. Memoized on primitives and the card object, so an update touches only cards that changed. */
const Cell = memo(function Cell({ card, width, x, y, z, highlight, uuid, attacking, blocking, stacked, compact }: CellProps) {
  const tapped = !!card.permanent?.tapped
  // a card turned 90 degrees about its centre sticks out to the left by half the difference of its sides, move it back in;
  // a compact tile is only tilted, and dimmed by its class
  const shift = tapped && !compact ? Math.round((Math.round(width * 1.4) - width) / 2) : 0
  const turn = tapped ? (compact ? ' rotate(8deg)' : ' rotate(90deg)') : ''
  return (
    <CardTile
      card={card}
      width={width}
      highlight={highlight}
      attacking={attacking}
      blocking={blocking}
      stacked={stacked}
      compact={compact}
      // a card that can be clicked is raised above the rest of its stack, so the part of a pile you see is the part you can use
      style={{ transform: `translate(${x + shift}px, ${y}px)${turn}`, zIndex: z + (uuid ? 10000 : 0) }}
      onClick={uuid ? () => void useStore.getState().answerUuid(uuid) : undefined}
    />
  )
})

interface Props {
  player: Player
  top: boolean
  attackers: Set<string>
  blockers: Set<string>
  interaction: (card: Card) => { highlight: Highlight; uuid: string } | null
  /** a narrow seat beside other opponents: its cards may shrink further before the rows scroll, so lands are not cut off */
  compact?: boolean
}

const AUTO_TILE_WIDTH = 72

export const Battlefield = memo(function Battlefield({ player, top, attackers, blockers, interaction, compact }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const size = useElementSize(ref)
  const scale = useSettings((s) => s.ui.battlefieldScale)
  const shareRows = useSettings((s) => s.ui.shareRows)
  const rows = useSettings((s) => s.ui.boardRows)
  const chosenTiles = useSettings((s) => s.ui.cardStyle === 'compact')
  const autoTiles = useSettings((s) => s.ui.autoTiles) && !!compact && !chosenTiles
  const classicMax = Math.round(BASE_MAX_WIDTH * scale)
  const maxWidth = Math.round(classicMax * (rows ? ROWS_GROWTH : 1))
  const minWidth = compact ? Math.max(32, Math.round(classicMax * 0.25)) : Math.max(40, Math.round(classicMax * 0.4))

  const { layout, tiles } = useMemo((): { layout: Layout | null; tiles: boolean } => {
    if (size.w <= 0 || size.h <= 0) return { layout: null, tiles: chosenTiles }
    const lay = (asTiles: boolean) => layoutBattlefield(player.battlefield, { width: size.w, height: size.h, top, minCardWidth: minWidth, maxCardWidth: maxWidth, shareRows, rows, aspect: asTiles ? COMPACT_ASPECT : undefined })
    const full = lay(chosenTiles)
    // whole cards narrower than this cannot be read, art tiles of the same board can
    if (autoTiles && full.cardWidth < AUTO_TILE_WIDTH) return { layout: lay(true), tiles: true }
    return { layout: full, tiles: chosenTiles }
  }, [player.battlefield, size.w, size.h, top, minWidth, maxWidth, shareRows, rows, chosenTiles, autoTiles])

  const stackSize = useMemo(() => {
    const map = new Map<string, number>()
    layout?.stacks.forEach((s) => {
      if (s.ids.length > 1) map.set(s.ids[s.ids.length - 1], s.ids.length)
    })
    return map
  }, [layout])

  const scrolls = !!layout && layout.contentHeight > size.h + 1

  return (
    <div
      ref={ref}
      className={`battlefield ${player.you ? 'mine' : 'theirs'} ${scrolls ? 'scrolls' : ''}`}
      data-testid="battlefield"
      data-card-width={layout?.cardWidth}
      // a battlefield taller than its place scrolls, and the keyboard can only scroll what it can focus
      tabIndex={scrolls ? 0 : undefined}
      aria-label={scrolls ? `${player.name}'s battlefield` : undefined}
    >
      {layout && (
        <div className="bf-canvas" style={{ height: Math.max(layout.contentHeight, size.h), width: size.w }}>
          {player.battlefield.map((card) => {
            const placed = layout.placed.get(card.id)
            if (!placed) return null
            const i = interaction(card)
            return (
              <Cell
                key={card.id}
                card={card}
                width={layout.cardWidth}
                x={placed.x}
                y={placed.y}
                z={placed.z}
                highlight={i?.highlight ?? null}
                uuid={i?.uuid ?? null}
                attacking={attackers.has(card.id)}
                blocking={blockers.has(card.id)}
                stacked={stackSize.get(card.id) ?? 1}
                compact={tiles}
              />
            )
          })}
        </div>
      )}
    </div>
  )
})

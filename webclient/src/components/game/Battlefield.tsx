import { memo, useMemo, useRef, type MouseEvent } from 'react'
import type { Card, Player } from '../../protocol/messages'
import { layoutBattlefield, type Layout } from '../../layout/battlefield'
import { useElementSize } from '../../lib/useElementSize'
import { useShortScreen } from '../../lib/useShortScreen'
import { useSettings } from '../../lib/useSettings'
import { useStore } from '../../state/store'
import { useUi } from '../../lib/useUi'
import { ATTACK_DRAG } from './declare'
import { dragLeave, dragOver, drop, useDropHint } from './handDrop'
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
  /** the ids of the cards in this card's pile, top last */
  pile: string[] | undefined
  /** declaring with an attacker on top of a pile: the next card of the pile that does not attack yet, which a click picks */
  next?: string
  compact: boolean
  /** your creature while you declare attackers */
  declares: boolean
  /** the active player's untap: cards stand up one after another across the board */
  ripple: boolean
  /** cards exiled with this permanent, opened in a window from its chip (primitives, for the memo) */
  exiledCount: number
  exiledZone: string
  playerId: string
}

/** One placed card. Memoized on primitives and the card object, so an update touches only cards that changed. */
const Cell = memo(function Cell({ card, width, x, y, z, highlight, uuid, attacking, blocking, stacked, pile, next, compact, declares, ripple, exiledCount, exiledZone, playerId }: CellProps) {
  const tapped = !!card.permanent?.tapped
  // a card turned 90 degrees about its centre sticks out to the left by half the difference of its sides, move it back in;
  // a compact tile is only tilted, and dimmed by its class
  const shift = tapped && !compact ? Math.round((Math.round(width * 1.4) - width) / 2) : 0
  const turn = tapped ? (compact ? '8deg' : '90deg') : undefined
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
      // the turn is its own property, so tapping can overshoot while moving to a new place does not; the origin moves with
      // the place, so the card still turns and scales about its own centre
      style={{ transform: `translate(${x + shift}px, ${y}px)`, rotate: turn, transformOrigin: `calc(50% + ${x + shift}px) calc(50% + ${y}px)`, zIndex: z + (uuid ? 10000 : 0), transitionDelay: ripple && !tapped ? `${Math.round(x / 4)}ms` : undefined }}
      onClick={
        uuid
          ? (e: MouseEvent) => {
              // shift-click a pile while declaring: every creature in it attacks, the clicked one first
              const rest = declares && e.shiftKey && pile && !attacking ? pile.filter((id) => id !== uuid) : []
              useUi.setState({ attackQueue: rest.length ? { ids: rest, defender: null } : null })
              // a tap on a pile whose top card already attacks sends the next one, rather than taking the top one back
              const pick = next ?? uuid
              if (declares) useUi.setState({ attackPick: { attacker: pick, defender: null } })
              void useStore.getState().answerUuid(pick)
            }
          : undefined
      }
      // an attacker can be dragged onto the player it should attack
      drag={declares && uuid && !attacking ? { type: ATTACK_DRAG, value: uuid } : null}
      exiled={exiledCount ? { count: exiledCount, open: () => useUi.getState().openZone({ playerId, zone: 'exileZone', name: exiledZone }) } : undefined}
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

/** whole cards narrower than this are hard to read, art tiles of the same board are not */
const AUTO_TILE_WIDTH = 72

export const Battlefield = memo(function Battlefield({ player, top, attackers, blockers, interaction, compact: narrow }: Props) {
  // a phone held sideways has the height of a narrow seat: its cards shrink the same way before the rows scroll
  const compact = useShortScreen() || narrow
  const ref = useRef<HTMLDivElement>(null)
  const size = useElementSize(ref)
  const scale = useSettings((s) => s.ui.battlefieldScale)
  const shareRows = useSettings((s) => s.ui.shareRows)
  const rows = useSettings((s) => s.ui.boardRows)
  const artifactsWithLands = useSettings((s) => s.ui.artifactsWithLands)
  const chosenTiles = useSettings((s) => s.ui.cardLook === 'compact')
  const autoTiles = useSettings((s) => s.ui.cardLook === 'auto') && !!compact
  const classicMax = Math.round(BASE_MAX_WIDTH * scale)
  const maxWidth = Math.round(classicMax * (rows ? ROWS_GROWTH : 1))
  const minWidth = compact ? Math.max(32, Math.round(classicMax * 0.25)) : Math.max(40, Math.round(classicMax * 0.4))

  const { layout, tiles } = useMemo((): { layout: Layout | null; tiles: boolean } => {
    if (size.w <= 0 || size.h <= 0) return { layout: null, tiles: chosenTiles }
    const lay = (asTiles: boolean) => layoutBattlefield(player.battlefield, { width: size.w, height: size.h, top, minCardWidth: minWidth, maxCardWidth: maxWidth, shareRows, rows, artifactsWithLands, aspect: asTiles ? COMPACT_ASPECT : undefined })
    const full = lay(chosenTiles)
    if (autoTiles && full.cardWidth < AUTO_TILE_WIDTH) return { layout: lay(true), tiles: true }
    return { layout: full, tiles: chosenTiles }
  }, [player.battlefield, size.w, size.h, top, minWidth, maxWidth, shareRows, rows, artifactsWithLands, chosenTiles, autoTiles])

  const stackSize = useMemo(() => {
    const map = new Map<string, number>()
    layout?.stacks.forEach((s) => {
      if (s.ids.length > 1) map.set(s.ids[s.ids.length - 1], s.ids.length)
    })
    return map
  }, [layout])

  const pileOf = useMemo(() => {
    const map = new Map<string, string[]>()
    layout?.stacks.forEach((s) => s.ids.length > 1 && s.ids.forEach((id) => map.set(id, s.ids)))
    return map
  }, [layout])

  const declaring = useStore((s) => player.you && s.game?.state?.step === 'DECLARE_ATTACKERS' && s.game.state.activePlayerId === player.id && s.game.prompt?.type === 'GAME_SELECT')

  const untapping = useStore((s) => player.active && (s.game?.state?.step === 'UNTAP' || s.game?.state?.step === 'UPKEEP'))

  const scrolls = !!layout && layout.contentHeight > size.h + 1
  const dropHere = useDropHint((s) => s.on) && player.you
  // cards exiled with a permanent ("exiled with Ghost Vacuum"): the engine names the zone after the card and its id
  // shortcut: matched by "Name [abc]", the engine's only link to the card; a zone named any other way gets no chip
  const exileZones = useStore((s) => s.game?.state?.exileZones)
  // the engine names a card's exile zone "Name [abc]", or "Name [abc] - Exile" (CardUtil.getExileZoneName)
  const zoneOf = (card: Card) => {
    const name = `${card.name} [${card.id.slice(0, 3)}]`
    return exileZones?.find((g) => g.name === name || g.name.startsWith(`${name} - `))
  }

  return (
    <div
      ref={ref}
      className={`battlefield ${player.you ? 'mine' : 'theirs'} ${scrolls ? 'scrolls' : ''} ${dropHere ? 'drop-here' : ''}`}
      data-testid="battlefield"
      onDragOver={player.you ? dragOver : undefined}
      onDragLeave={player.you ? dragLeave : undefined}
      onDrop={player.you ? drop : undefined}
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
                pile={pileOf.get(card.id)}
                next={declaring && attackers.has(card.id) ? pileOf.get(card.id)?.findLast((id) => !attackers.has(id)) : undefined}
                compact={tiles}
                ripple={untapping}
                declares={declaring && card.types.includes('Creature') && i?.highlight === 'playable'}
                exiledZone={zoneOf(card)?.name ?? ''}
                exiledCount={zoneOf(card)?.cards.length ?? 0}
                playerId={player.id}
              />
            )
          })}
        </div>
      )}
    </div>
  )
})

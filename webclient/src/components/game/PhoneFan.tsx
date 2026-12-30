import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { createPortal } from 'react-dom'
import type { Card } from '../../protocol/messages'
import { useHover } from '../../lib/hover'
import { useStore } from '../../state/store'
import { CardTile, type Highlight } from '../CardTile'

/** how far up a card is pushed before letting go plays it */
const PLAY_PX = 90
/** a finger resting this long reads the card under it */
const READ_MS = 220
/** a touch shorter than this that does not move raises the whole hand: many people tap slowly */
const TAP_MS = 500
const SLOP = 10

interface Held {
  index: number
  /** how far the finger went up from where it began */
  up: number
  x: number
  moved: boolean
}

/**
 * The hand on a phone, a fan along the bottom. Pressing a card shows it large, sliding along reads the next ones, and
 * pushing one up onto the table plays it. A tap raises the whole hand, for the keyboard and for choosing at leisure.
 */
export function PhoneFan({ hand, count, interaction, raise }: { hand: Card[]; count: number; interaction: (card: Card) => { highlight: Highlight; uuid: string } | null; raise: () => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const start = useRef<{ x: number; y: number; at: number } | null>(null)
  const [held, setHeld] = useState<Held | null>(null)
  const [reading, setReading] = useState(false)
  const timer = useRef(0)
  // a finger that ended a press must not also count as the click that raises the hand
  const pressed = useRef(false)

  // the layout can change with the mouse still on the hand
  useEffect(() => () => useHover.setState({ fan: null }), [])

  /** the card under this place: the one whose left edge is nearest on the left, the last covers the rest */
  const cardAt = (x: number) => {
    const cards = [...(ref.current?.querySelectorAll('.ph-fan-card') ?? [])].map((e) => e.getBoundingClientRect().left)
    return Math.max(0, cards.findLastIndex((left) => left <= x))
  }
  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (!hand.length || !e.isPrimary) return
    e.currentTarget.setPointerCapture(e.pointerId)
    start.current = { x: e.clientX, y: e.clientY, at: e.timeStamp }
    useHover.getState().setHover(null) // the pressed card is shown large by the fan
    pressed.current = false
    setHeld({ index: cardAt(e.clientX), up: 0, x: e.clientX, moved: false })
    timer.current = window.setTimeout(() => setReading(true), READ_MS)
  }
  const move = (e: PointerEvent) => {
    const from = start.current
    // the cards take no pointer themselves, so in a small window the fan says which one a mouse is on
    if (!from && e.pointerType === 'mouse') {
      const id = hand[cardAt(e.clientX)]?.id ?? null
      if (id !== useHover.getState().cardId) {
        useHover.setState({ fan: ref.current!.getBoundingClientRect() })
        useHover.getState().setHover(id)
      }
    }
    if (!from || !held) return
    const up = from.y - e.clientY
    const moved = held.moved || Math.hypot(e.clientX - from.x, up) > SLOP
    if (moved && !reading) setReading(true)
    // once it is on its way up the card stays the one in hand
    setHeld({ index: up > 34 ? held.index : cardAt(e.clientX), up: Math.max(0, up), x: e.clientX, moved })
  }
  const end = (e: PointerEvent, play: boolean) => {
    clearTimeout(timer.current)
    const from = start.current
    start.current = null
    if (from && held) {
      pressed.current = held.moved || e.timeStamp - from.at > TAP_MS // the touch's own times: a busy phone hears of both late
      const card = hand[held.index]
      if (play && card && held.up > PLAY_PX) {
        const i = interaction(card)
        if (i) void useStore.getState().answerUuid(i.uuid)
        else void useStore.getState().whyNot(card.id)
      }
    }
    setHeld(null)
    setReading(false)
  }
  const card = held && reading ? hand[held.index] : null
  const can = card ? interaction(card) : null
  const ready = !!held && held.up > PLAY_PX

  return (
    <>
      <div
        ref={ref}
        className="ph-fan"
        style={{ '--n': Math.max(1, hand.length - 1) } as CSSProperties}
        onClick={() => (pressed.current ? (pressed.current = false) : raise())}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), raise())}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={(e) => end(e, true)}
        onPointerCancel={(e) => end(e, false)}
        onPointerLeave={() => useHover.setState({ fan: null })}
        onContextMenu={(e) => e.preventDefault()}
        data-testid="ph-fan"
      >
        {/* beside the cards, not around them: a button's name must hold the words inside it, and a card without its picture shows its name */}
        <span className="ph-fan-button" role="button" tabIndex={0} aria-label={`Show your hand, ${count === 1 ? '1 card' : `${count} cards`}`} />
        {hand.map((c, i) => (
          <span key={c.id} aria-hidden="true" className={`ph-fan-card ${card && held?.index === i ? 'held' : ''}`} style={{ '--i': i - (hand.length - 1) / 2 } as CSSProperties}>
            <CardTile card={c} width={64} highlight={interaction(c)?.highlight ?? null} />
          </span>
        ))}
        {/* a replay and a game you watch know how many there are, not which */}
        {hand.length === 0 && <span className="muted ph-empty" aria-hidden="true">{count > 0 ? `${count} hidden in hand` : 'No cards in hand'}</span>}
      </div>
      {card && held && createPortal(
        <div className={`ph-read ${ready ? 'ready' : ''}`} style={{ '--x': `${held.x}px`, '--up': `${held.up}px` } as CSSProperties} data-testid="ph-read">
          <CardTile card={card} width={ready ? 150 : 210} highlight={can?.highlight ?? null} />
          <span className="ph-read-hint">{ready ? (can ? 'Let go to play' : 'Not now: let go to see why') : can ? 'Push up to play' : card.name}</span>
        </div>,
        // over the top line as well, which the bottom bar's own layer is under
        ref.current?.closest('.game') ?? document.body,
      )}
    </>
  )
}

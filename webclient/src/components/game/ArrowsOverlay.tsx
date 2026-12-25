import { useEffect, useRef, useState, type CSSProperties, type RefObject } from 'react'
import { useStore } from '../../state/store'
import { useSettings } from '../../lib/useSettings'
import { useUi } from '../../lib/useUi'
import { motionOn, useFx } from '../../lib/fx/useFx'
import { inDamage } from '../../lib/fx/combat'
import { edgeOf, type Box } from '../../lib/arrowEdge'
import { useHover } from '../../lib/hover'
import { useSeatColor } from '../../lib/seats'
import { stackOwner } from '../../lib/stackOwner'
import { isDefenderPrompt } from './declare'

/** Cards are moving for `ms` without a new game state: the arrows follow them meanwhile. */
export const cardsMove = (ms: number) => void window.dispatchEvent(new CustomEvent('cards-move', { detail: ms }))

interface Arrow {
  id: string
  kind: 'attack' | 'block' | 'target' | 'proposed'
  color: string
  /** the stack entry a target arrow belongs to */
  stack?: string
  /** the cards or players at its two ends */
  ends: [string, string]
  /** the bend of the curve */
  mx: number
  my: number
  x1: number
  y1: number
  x2: number
  y2: number
}

/**
 * Where an arrow starts or ends on an element, relative to the host. A card a scrolling or clipping ancestor (a crowded
 * battlefield, the stack list, a player panel) has scrolled out of view is pinned to that ancestor's nearest edge, so an
 * attacker below the fold still draws its arrow.
 */
function anchor(el: Element, host: Element, root: DOMRect): Box {
  const r = el.getBoundingClientRect()
  let x = r.left + r.width / 2
  let y = r.top + r.height / 2
  for (let p = el.parentElement; p && p !== host; p = p.parentElement) {
    if (getComputedStyle(p).overflowY === 'visible') continue
    const b = p.getBoundingClientRect()
    x = Math.min(Math.max(x, b.left + 6), b.right - 6)
    y = Math.min(Math.max(y, b.top + 6), b.bottom - 6)
  }
  // out of sight: the arrow ends at the point it was pinned to
  if (Math.abs(x - r.left - r.width / 2) > 1 || Math.abs(y - r.top - r.height / 2) > 1) return { x: x - root.left, y: y - root.top, w: 0, h: 0 }
  return { x: r.left - root.left, y: r.top - root.top, w: r.width, h: r.height, round: el.classList.contains('pp-avatar') }
}

/** The curve between two boxes, from edge to edge, so that it never runs over the names on the cards at its ends. */
function curve(p: Box, q: Box) {
  const a = { x: p.x + p.w / 2, y: p.y + p.h / 2 }
  const b = { x: q.x + q.w / 2, y: q.y + q.h / 2 }
  const bend = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 - Math.min(80, Math.hypot(b.x - a.x, b.y - a.y) / 5) }
  const from = edgeOf(p, bend)
  const to = edgeOf(q, bend, 5)
  // two cards that touch leave no room between their edges: the middles then
  const [s, e] = Math.hypot(to.x - from.x, to.y - from.y) < 14 ? [a, b] : [from, to]
  return { x1: s.x, y1: s.y, x2: e.x, y2: e.y, mx: bend.x, my: bend.y }
}

/**
 * Arrows over the table: attackers to what they attack, blockers to what they block, and from a spell or ability on the
 * stack to its targets. Positions are read from the elements, so they follow the layout wherever it puts cards.
 */
export function ArrowsOverlay({ root }: { root: RefObject<HTMLElement | null> }) {
  const game = useStore((s) => s.game?.state)
  const enabled = useSettings((s) => s.ui.arrows)
  const [arrows, setArrows] = useState<Arrow[]>([])
  const color = useSeatColor()
  const hover = useUi((s) => s.hoverStack)
  // the card under the pointer lights the arrows that start or end at it, the rest stay thin
  const card = useHover((s) => s.cardId)
  const prompt = useStore((s) => s.game?.prompt)
  const pick = useUi((s) => s.attackPick)
  const seen = useFx((s) => s.owners)
  const frame = useRef(0)

  // a passive effect: the parent's ref is not attached yet when a child's layout effect first runs
  useEffect(() => {
    const host = root.current
    // keep the same array when nothing moved: computers send updates every few ms, and a new array each time
    // re-renders after every one, which React stops as an update loop
    const show = (next: Arrow[]) => setArrows((prev) => (JSON.stringify(prev) === JSON.stringify(next) ? prev : next))
    if (!host || !game || !enabled) {
      show([])
      return
    }
    const compute = () => {
      const box = host.getBoundingClientRect()
      // an arrow at a player ends on their picture
      const find = (id: string) =>
        host.querySelector(`.player-panel[data-player-id="${CSS.escape(id)}"] .pp-avatar`) ?? host.querySelector(`[data-card-id="${CSS.escape(id)}"], [data-player-id="${CSS.escape(id)}"]`)
      /** the seat that has this permanent */
      const holder = (id: string) => game.players.find((p) => p.battlefield.some((c) => c.id === id))?.id
      const out: Arrow[] = []
      const add = (id: string, kind: Arrow['kind'], from: string, to: string) => {
        const tint = color(holder(from))
        const a = find(from)
        const b = find(to)
        if (!a || !b || a === b) return
        out.push({ id, kind, color: tint, ends: [from, to], ...curve(anchor(a, host, box), anchor(b, host, box)) })
      }
      // the engine asks what the clicked attacker should attack: a dashed arrow to each choice
      if (pick && isDefenderPrompt(game, prompt)) for (const target of prompt?.event.targets ?? []) add(`p-${target}`, 'proposed', pick.attacker, target)
      for (const group of game.combat) {
        for (const attacker of group.attackers) add(`a-${attacker}`, 'attack', attacker, group.defenderId)
        for (const blocker of group.blockers) for (const attacker of group.attackers) add(`b-${blocker}-${attacker}`, 'block', blocker, attacker)
      }
      for (const item of game.stack) {
        const row = host.querySelector(`[data-stack-id="${CSS.escape(item.id)}"]`)
        // from a waiting entry's number at its left, so that the line does not cross its picture and name
        const source = row?.querySelector('.stack-pos') ?? row
        if (!source) continue
        // a modal spell can name the same target once per mode
        const tint = color(stackOwner(game, item, seen)?.id)
        for (const target of new Set(item.targets)) {
          const dest = find(target)
          // a question about both shows them one on the other
          if (!dest || (dest.closest('.ask-panel, .stack-panel') && source.closest('.ask-panel'))) continue
          out.push({ id: `t-${item.id}-${target}`, kind: 'target', color: tint, stack: item.id, ends: [item.id, target], ...curve(anchor(source, host, box), anchor(dest, host, box)) })
        }
      }
      show(out)
    }
    const schedule = () => {
      cancelAnimationFrame(frame.current)
      frame.current = requestAnimationFrame(compute)
    }
    compute()
    // cards glide into place for a moment after an update: measure every frame meanwhile so the arrows stay pinned to them
    let glide = 0
    let until = performance.now() + 450
    const follow = () => {
      compute()
      glide = performance.now() < until ? requestAnimationFrame(follow) : 0
    }
    const moving = (e: Event) => {
      until = Math.max(until, performance.now() + (e as CustomEvent<number>).detail)
      if (!glide) glide = requestAnimationFrame(follow)
    }
    window.addEventListener('cards-move', moving)
    if (motionOn()) glide = requestAnimationFrame(follow)
    const settle = window.setTimeout(schedule, 480)
    const observer = new ResizeObserver(schedule)
    observer.observe(host)
    window.addEventListener('resize', schedule)
    // scrolling does not bubble, the capture phase sees the stack list and the player panels scroll
    host.addEventListener('scroll', schedule, true)
    return () => {
      host.removeEventListener('scroll', schedule, true)
      window.removeEventListener('cards-move', moving)
      window.clearTimeout(settle)
      cancelAnimationFrame(glide)
      cancelAnimationFrame(frame.current)
      observer.disconnect()
      window.removeEventListener('resize', schedule)
    }
  }, [game, enabled, root, color, prompt, pick, seen])

  // the blows are landing: what attacks what has been said, and the arrows would cover the hits
  const struck = motionOn() && inDamage(game?.step)
  if (arrows.length === 0) return null

  return (
    <svg className="arrows" aria-hidden="true" data-testid="arrows">
      {arrows.map((a, i) => {
        const faded = (hover && a.stack !== hover) || (struck && (a.kind === 'attack' || a.kind === 'block'))
        return (
          <g key={a.id} className={`arrow-group ${a.kind} ${faded ? 'faded' : ''} ${hover && a.stack === hover ? 'lit-src' : ''} ${card && a.ends.includes(card) ? 'pointed' : ''}`} style={{ '--c': a.color } as CSSProperties}>
            {/* a block ends in a flat bar, so it never reads as an attack */}
            <marker id={`head-${i}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth={a.kind === 'block' ? 4 : 6} markerHeight={a.kind === 'block' ? 4 : 6} orient="auto-start-reverse">
              {a.kind === 'block' ? <rect x="5" y="0" width="3" height="10" rx="1" className="head" /> : <path d="M0 0L10 5L0 10L3 5z" className="head" />}
            </marker>
            <path className={`arrow ${a.kind}`} d={`M${a.x1} ${a.y1} Q${a.mx} ${a.my} ${a.x2} ${a.y2}`} markerEnd={`url(#head-${i})`} pathLength={a.kind === 'attack' || a.kind === 'block' ? 100 : undefined} />
            <circle className="tail" cx={a.x1} cy={a.y1} r={3.5} />
            {/* the stack entry under the pointer rings its targets */}
            {hover && a.stack === hover && <circle className="lit" cx={a.x2} cy={a.y2} r={15} />}
          </g>
        )
      })}
    </svg>
  )
}

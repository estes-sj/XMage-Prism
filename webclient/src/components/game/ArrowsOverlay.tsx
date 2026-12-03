import { useEffect, useRef, useState, type RefObject } from 'react'
import { useStore } from '../../state/store'
import { useSettings } from '../../lib/useSettings'

interface Arrow {
  id: string
  kind: 'attack' | 'block' | 'target'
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
function anchor(el: Element, host: Element, root: DOMRect) {
  const r = el.getBoundingClientRect()
  let x = r.left + r.width / 2
  let y = r.top + r.height / 2
  for (let p = el.parentElement; p && p !== host; p = p.parentElement) {
    if (getComputedStyle(p).overflowY === 'visible') continue
    const b = p.getBoundingClientRect()
    x = Math.min(Math.max(x, b.left + 6), b.right - 6)
    y = Math.min(Math.max(y, b.top + 6), b.bottom - 6)
  }
  return { x: x - root.left, y: y - root.top }
}

/**
 * Arrows over the table: attackers to what they attack, blockers to what they block, and from a spell or ability on the
 * stack to its targets. Positions are read from the elements, so they follow the layout wherever it puts cards.
 */
export function ArrowsOverlay({ root }: { root: RefObject<HTMLElement | null> }) {
  const game = useStore((s) => s.game?.state)
  const enabled = useSettings((s) => s.ui.arrows)
  const [arrows, setArrows] = useState<Arrow[]>([])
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
      const find = (id: string) => host.querySelector(`[data-card-id="${CSS.escape(id)}"], [data-player-id="${CSS.escape(id)}"]`)
      const out: Arrow[] = []
      const add = (id: string, kind: Arrow['kind'], from: string, to: string) => {
        const a = find(from)
        const b = find(to)
        if (!a || !b || a === b) return
        const p = anchor(a, host, box)
        const q = anchor(b, host, box)
        out.push({ id, kind, x1: p.x, y1: p.y, x2: q.x, y2: q.y })
      }
      for (const group of game.combat) {
        for (const attacker of group.attackers) add(`a-${attacker}`, 'attack', attacker, group.defenderId)
        for (const blocker of group.blockers) for (const attacker of group.attackers) add(`b-${blocker}-${attacker}`, 'block', blocker, attacker)
      }
      for (const item of game.stack) {
        const source = host.querySelector(`[data-stack-id="${CSS.escape(item.id)}"]`)
        if (!source) continue
        // a modal spell can name the same target once per mode
        for (const target of new Set(item.targets)) {
          const dest = find(target)
          if (!dest) continue
          const p = anchor(source, host, box)
          const q = anchor(dest, host, box)
          out.push({ id: `t-${item.id}-${target}`, kind: 'target', x1: p.x, y1: p.y, x2: q.x, y2: q.y })
        }
      }
      show(out)
    }
    const schedule = () => {
      cancelAnimationFrame(frame.current)
      frame.current = requestAnimationFrame(compute)
    }
    compute()
    // cards glide into place for a moment after an update, measure again once they have settled
    const settle = window.setTimeout(schedule, 320)
    const observer = new ResizeObserver(schedule)
    observer.observe(host)
    window.addEventListener('resize', schedule)
    // scrolling does not bubble, the capture phase sees the stack list and the player panels scroll
    host.addEventListener('scroll', schedule, true)
    return () => {
      host.removeEventListener('scroll', schedule, true)
      window.clearTimeout(settle)
      cancelAnimationFrame(frame.current)
      observer.disconnect()
      window.removeEventListener('resize', schedule)
    }
  }, [game, enabled, root])

  if (arrows.length === 0) return null

  return (
    <svg className="arrows" aria-hidden="true" data-testid="arrows">
      <defs>
        {(['attack', 'block', 'target'] as const).map((k) => (
          <marker key={k} id={`head-${k}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 0L10 5L0 10z" className={`head ${k}`} />
          </marker>
        ))}
      </defs>
      {arrows.map((a) => {
        const mx = (a.x1 + a.x2) / 2
        const my = (a.y1 + a.y2) / 2 - Math.min(80, Math.hypot(a.x2 - a.x1, a.y2 - a.y1) / 5)
        return <path key={a.id} className={`arrow ${a.kind}`} d={`M${a.x1} ${a.y1} Q${mx} ${my} ${a.x2} ${a.y2}`} markerEnd={`url(#head-${a.kind})`} pathLength={a.kind === 'target' ? undefined : 100} />
      })}
    </svg>
  )
}

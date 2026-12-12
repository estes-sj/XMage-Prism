import { useLayoutEffect, useRef, type RefObject } from 'react'

/**
 * Rows that move when a list changes slide from where they were to where they are; new ones fade in. Each row is a child
 * of `box` with a `data-flip` key. Only with motion on; the list is redrawn as it is otherwise. Places are measured
 * against the box, so scrolling does not count as a move, and a hidden list is not measured at all.
 */
export function useFlip(box: RefObject<HTMLElement | null>, deps: unknown[]) {
  const last = useRef(new Map<string, { x: number; y: number }>())
  useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    // a hidden page measures every row at 0: forget the old places so the next show draws plainly
    if (el.offsetParent === null) {
      last.current = new Map()
      return
    }
    const home = el.getBoundingClientRect()
    const now = new Map<string, { x: number; y: number }>()
    const rows = [...el.querySelectorAll<HTMLElement>(':scope > [data-flip]')]
    for (const row of rows) { const r = row.getBoundingClientRect(); now.set(row.dataset.flip!, { x: r.left - home.left, y: r.top - home.top }) }
    const before = last.current
    last.current = now
    if (document.documentElement.dataset.motion !== 'on' || !before.size) return
    for (const row of rows) {
      const was = before.get(row.dataset.flip!)
      const at = now.get(row.dataset.flip!)!
      if (was === undefined) row.animate([{ opacity: 0, translate: '0 -6px' }, { opacity: 1, translate: '0 0' }], { duration: 260, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' })
      else if (Math.abs(was.x - at.x) > 1 || Math.abs(was.y - at.y) > 1) row.animate([{ translate: `${was.x - at.x}px ${was.y - at.y}px` }, { translate: '0 0' }], { duration: 320, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' })
    }
    // the deps say when the list changed
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}

import { useLayoutEffect, useRef, type RefObject } from 'react'

/**
 * Rows that move when a list changes slide from where they were to where they are; new ones fade in. Each row is a child
 * of `box` with a `data-flip` key. Only with motion on; the list is redrawn as it is otherwise.
 */
export function useFlip(box: RefObject<HTMLElement | null>, deps: unknown[]) {
  const last = useRef(new Map<string, number>())
  useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    const now = new Map<string, number>()
    const rows = [...el.querySelectorAll<HTMLElement>(':scope > [data-flip]')]
    for (const row of rows) now.set(row.dataset.flip!, row.getBoundingClientRect().top)
    const before = last.current
    last.current = now
    if (document.documentElement.dataset.motion !== 'on' || !before.size) return
    for (const row of rows) {
      const was = before.get(row.dataset.flip!)
      const top = now.get(row.dataset.flip!)!
      if (was === undefined) row.animate([{ opacity: 0, translate: '0 -6px' }, { opacity: 1, translate: '0 0' }], { duration: 260, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' })
      else if (Math.abs(was - top) > 1) row.animate([{ translate: `0 ${was - top}px` }, { translate: '0 0' }], { duration: 320, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' })
    }
    // the deps say when the list changed
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}

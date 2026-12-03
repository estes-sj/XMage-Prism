import { useLayoutEffect, useState, type RefObject } from 'react'

/**
 * The content size of an element, kept current while the window or layout changes. It follows whatever element the
 * ref holds after each render, so an element that appears later (a screen that first shows "Starting…") is measured too.
 */
export function useElementSize(ref: RefObject<HTMLElement | null>): { w: number; h: number } {
  const [size, setSize] = useState({ w: 0, h: 0 })
  const [el, setEl] = useState<HTMLElement | null>(null)
  // no dependencies on purpose: the ref can point at a new element after any render
  useLayoutEffect(() => {
    if (ref.current !== el) setEl(ref.current)
  })
  useLayoutEffect(() => {
    if (!el) return
    const read = () => {
      const w = Math.floor(el.clientWidth)
      const h = Math.floor(el.clientHeight)
      setSize((old) => (old.w === w && old.h === h ? old : { w, h }))
    }
    read()
    const observer = new ResizeObserver(read)
    observer.observe(el)
    return () => observer.disconnect()
  }, [el])
  return size
}

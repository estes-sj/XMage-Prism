import { useLayoutEffect, useRef, type RefObject } from 'react'

const GROW_MS = 260
const ID = 'grow'
const growing = (el: Element) => el.getAnimations?.().filter((a) => a.id === ID) ?? []
/** until then some box is on its way, and sizes read are not the final ones */
let busy = 0

/**
 * A box that changes size with what is in it grows or shrinks to its new size, and what is beside it moves along, instead
 * of jumping. `what` says what it holds: only a change of that is animated, not a turned screen. Only with motion on.
 */
export function useGrow(box: RefObject<HTMLElement | null>, what: string) {
  const last = useRef<{ what: string; w: number; h: number; screen: string } | null>(null)
  useLayoutEffect(() => {
    const el = box.current
    const was = last.current
    if (!el) {
      last.current = null
      return
    }
    const screen = `${innerWidth}x${innerHeight}`
    if (was?.what === what) {
      if (performance.now() > busy) last.current = { what, w: el.offsetWidth, h: el.offsetHeight, screen }
      return
    }
    const running = growing(el)
    // changed again on its way: on from the size it has now
    const from = running.length ? { w: el.offsetWidth, h: el.offsetHeight } : was
    for (const a of running) a.cancel()
    // a cancelled one never finishes, and its mark would keep the stack from scrolling
    delete el.dataset.growing
    const now = settled(() => ({ what, w: el.offsetWidth, h: el.offsetHeight, screen }))
    last.current = now
    if (!was || !from || was.screen !== screen || !from.w || !now.w || document.documentElement.dataset.motion !== 'on') return
    // the box around it grows already and takes it along
    for (let up = el.parentElement; up; up = up.parentElement) if (growing(up).length) return
    const [dw, dh] = [Math.abs(from.w - now.w) > 1, Math.abs(from.h - now.h) > 1]
    if (!dw && !dh) return
    const size = (w: number, h: number): Keyframe => ({ boxSizing: 'border-box', alignContent: 'start', ...(dw && { width: `${w}px`, minWidth: 0 }), ...(dh && { height: `${h}px`, minHeight: 0 }) })
    busy = performance.now() + GROW_MS + 50
    el.dataset.growing = ''
    const grow = el.animate([size(from.w, from.h), size(now.w, now.h)], { id: ID, duration: GROW_MS, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' })
    grow.onfinish = () => delete el.dataset.growing
  })
}

/** Reads a place as it will be once the boxes that are growing have grown. */
export function settled<T>(read: () => T): T {
  if (performance.now() > busy) return read()
  const all = document.getAnimations().filter((a) => a.id === ID)
  const at = all.map((a) => a.currentTime)
  // just short of the end: at the end it would count as finished
  for (const a of all) a.currentTime = GROW_MS - 0.01
  const place = read()
  all.forEach((a, i) => (a.currentTime = at[i]))
  return place
}

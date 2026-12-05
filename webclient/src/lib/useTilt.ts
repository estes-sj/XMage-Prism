import { useEffect, useRef } from 'react'

const clamp = (n: number) => Math.max(-0.5, Math.min(0.5, n))

/**
 * Turns a card towards the pointer, with a glare, through the `--rx`, `--ry`, `--gx` and `--gy` variables its CSS reads.
 * The pointer's distance from the card's middle, as a share of the screen, sets the angle.
 */
export function useTilt<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  useEffect(() => {
    const move = (e: PointerEvent) => {
      const el = ref.current
      if (!el) return
      const r = el.getBoundingClientRect()
      const dx = clamp((e.clientX - r.left - r.width / 2) / window.innerWidth)
      const dy = clamp((e.clientY - r.top - r.height / 2) / window.innerHeight)
      el.style.setProperty('--ry', `${(dx * 18).toFixed(1)}deg`)
      el.style.setProperty('--rx', `${(-dy * 14).toFixed(1)}deg`)
      el.style.setProperty('--gx', `${Math.round((dx + 0.5) * 100)}%`)
      el.style.setProperty('--gy', `${Math.round((dy + 0.5) * 100)}%`)
    }
    document.addEventListener('pointermove', move, { passive: true })
    return () => document.removeEventListener('pointermove', move)
  }, [])
  return ref
}

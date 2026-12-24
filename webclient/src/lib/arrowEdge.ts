export interface Box {
  x: number
  y: number
  w: number
  h: number
  /** a portrait: the arrow stops at its rim, not at the square round it */
  round?: boolean
}

/** Where the line from the middle of the box towards a point leaves the box, `gap` pixels past its edge. */
export function edgeOf(b: Box, to: { x: number; y: number }, gap = 3): { x: number; y: number } {
  const cx = b.x + b.w / 2
  const cy = b.y + b.h / 2
  const dx = to.x - cx
  const dy = to.y - cy
  const d = Math.hypot(dx, dy)
  if (!d || !b.w || !b.h) return { x: cx, y: cy }
  const reach = b.round ? b.w / 2 : Math.min(dx ? (b.w / 2) * (d / Math.abs(dx)) : Infinity, dy ? (b.h / 2) * (d / Math.abs(dy)) : Infinity)
  const out = Math.min(reach + gap, d)
  return { x: cx + (dx / d) * out, y: cy + (dy / d) * out }
}

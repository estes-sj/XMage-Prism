/** A pile of cards spread out so each can be counted and picked: the top card stays under the pointer, the others slide out beside it. */
export interface Fan {
  /** where each card goes, by id */
  x: Map<string, number>
  y: number
  left: number
  right: number
}

/** `ids` from the bottom of the pile to its top, which stays at `x`; the side with more room takes the rest. Null when there is no room. */
export function fanPile(ids: string[], x: number, y: number, card: number, width: number): Fan | null {
  const n = ids.length - 1
  const room = { left: x, right: width - x - card }
  const dir = room.right > room.left ? 1 : -1
  const step = Math.min(card * 0.62, Math.max(room.left, room.right) / n)
  if (n < 1 || step < 10) return null
  const at = new Map(ids.map((id, i) => [id, Math.round(x + dir * (n - i) * step)]))
  const xs = [...at.values()]
  return { x: at, y, left: Math.min(...xs), right: Math.max(...xs) + card }
}

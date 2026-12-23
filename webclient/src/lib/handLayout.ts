/**
 * Where each card of the hand starts, from the left of the row. Cards keep their natural gap while they fit, else they
 * overlap evenly. With a card in focus (under the pointer) the row spreads around it like a dock: the focused card and
 * its neighbours show whole, the next ones half, and the rest share what room is left.
 */
export function handLayout(n: number, width: number, row: number, focus: number | null, gap = 8): number[] {
  if (n === 0) return []
  const natural = n * width + (n - 1) * gap
  const even = n > 1 && natural > row ? (row - width) / (n - 1) : width + gap
  const evenLefts = Array.from({ length: n }, (_, i) => i * even)
  // nothing to spread when the cards do not cover each other
  if (focus === null || even >= width || n < 2) return evenLefts

  // the step from card i to card i+1, by its distance to the focused card
  const wanted = (i: number) => {
    const d = Math.min(Math.abs(i - focus), Math.abs(i + 1 - focus))
    // never closer than the even layout: the spread only ever uncovers cards
    return d === 0 ? width : d === 1 ? Math.max(width / 2, even) : null
  }
  const steps: (number | null)[] = Array.from({ length: n - 1 }, (_, i) => wanted(i))
  const sum = (from: number, to = steps.length) => steps.slice(from, to).reduce<number>((t, s) => t + (s ?? 0), 0)
  const count = (from: number, to = steps.length) => steps.slice(from, to).filter((s) => s === null).length
  const MIN = 3
  const [fixedL, fixedR, looseL, looseR] = [sum(0, focus), sum(focus), count(0, focus), count(focus)]
  const free = row - width
  const [needL, needR] = [fixedL + looseL * MIN, fixedR + looseR * MIN]
  if (needL + needR > free) return evenLefts
  // the focused card stays where the even layout has it, as far as the room allows, and always under the pointer, which is
  // somewhere in the card's even step: else a click there would take its neighbour
  const at = Math.min(Math.max(Math.min(Math.max(evenLefts[focus], needL), free - needR), (focus + 1) * even - width), evenLefts[focus])
  // near an end there may be less room than the neighbours want: they give way evenly
  const step = (s: number | null, room: number, need: number, fixed: number, loose: number) => (room < need ? ((s ?? MIN) * room) / need : (s ?? (room - fixed) / loose))
  const lefts = [0]
  steps.forEach((s, i) => lefts.push(lefts[i] + (i < focus ? step(s, at, needL, fixedL, looseL) : step(s, free - at, needR, fixedR, looseR))))
  return lefts
}

/** The card under a point of the row, read from the even layout so the spread does not move it under the pointer. */
export function handFocus(n: number, width: number, row: number, x: number, gap = 8): number | null {
  if (n === 0 || x < 0 || x > row) return null
  const [, second] = handLayout(Math.max(n, 2), width, row, null, gap)
  const step = n > 1 ? second : width + gap
  return Math.max(0, Math.min(n - 1, Math.floor(x / step)))
}

export type ManaRange = [from: number, to: number] | null

/** the last button stands for this much or more */
export const MOST = 7

/** A press on a mana value: only that one, a second one makes it a range, the same again takes it away. */
export function pressMana(range: ManaRange, n: number): ManaRange {
  if (!range || range[0] !== range[1]) return [n, n]
  return range[0] === n ? null : [Math.min(range[0], n), Math.max(range[0], n)]
}

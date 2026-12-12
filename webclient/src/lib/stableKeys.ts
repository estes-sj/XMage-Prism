/**
 * React keys for a list that is trimmed from the front: a line keeps its key when older ones fall off, so a list at its cap
 * still mounts only the new lines (an index key would reuse every row and nothing could play as it arrives). Equal
 * lines get a count after the key, in order.
 */
export function stableKeys<T>(items: readonly T[], keyOf: (item: T, index: number) => string): string[] {
  const seen = new Map<string, number>()
  return items.map((item, i) => {
    const k = keyOf(item, i)
    const n = (seen.get(k) ?? 0) + 1
    seen.set(k, n)
    return n > 1 ? `${k}#${n}` : k
  })
}

/** A list this browser kept. Entries an older version or a damaged save left in another shape are passed over, not trusted. */
export function keptList<T>(key: string, ok: (entry: T) => boolean): T[] {
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? '[]') as unknown
    return Array.isArray(saved) ? (saved as T[]).filter((e) => !!e && typeof e === 'object' && ok(e)) : []
  } catch {
    return []
  }
}

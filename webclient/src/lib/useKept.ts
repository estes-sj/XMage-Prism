import { useCallback, useState, type SetStateAction } from 'react'

const kept = new Map<string, unknown>()

/** useState whose value outlives the component for the rest of the visit: the lobby's choices are still there after the editor or a game. */
export function useKept<T>(key: string, initial: T | (() => T)) {
  const [value, setValue] = useState<T>(() => (kept.has(key) ? (kept.get(key) as T) : typeof initial === 'function' ? (initial as () => T)() : initial))
  const set = useCallback(
    (v: SetStateAction<T>) =>
      setValue((old) => {
        const next = typeof v === 'function' ? (v as (o: T) => T)(old) : v
        kept.set(key, next)
        return next
      }),
    [key],
  )
  return [value, set] as const
}

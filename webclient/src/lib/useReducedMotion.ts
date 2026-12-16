import { useSyncExternalStore } from 'react'

const QUERY = '(prefers-reduced-motion: reduce)'

/** True while the system asks for reduced motion; follows a change made while the page is open. */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(
    (changed) => {
      const q = matchMedia(QUERY)
      q.addEventListener('change', changed)
      return () => q.removeEventListener('change', changed)
    },
    () => matchMedia(QUERY).matches,
    () => false,
  )
}

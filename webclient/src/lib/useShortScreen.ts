import { useSyncExternalStore } from 'react'

/** the query phone.css lays the game out for: a phone held sideways */
export const SHORT_QUERY = '(orientation: landscape) and (max-height: 500px)'

/** True while the screen is a phone held sideways; follows a turn of the phone. */
export function useShortScreen(): boolean {
  return useSyncExternalStore(
    (changed) => {
      const q = matchMedia(SHORT_QUERY)
      q.addEventListener('change', changed)
      return () => q.removeEventListener('change', changed)
    },
    () => matchMedia(SHORT_QUERY).matches,
    () => false,
  )
}

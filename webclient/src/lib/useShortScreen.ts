import { useSyncExternalStore } from 'react'

/** the query phone.css lays the game out for: a phone held sideways */
export const SHORT_QUERY = '(orientation: landscape) and (max-height: 500px)'

/** a phone held upright: the same table as sideways, stacked (phone.css) */
export const UPRIGHT_QUERY = '(orientation: portrait) and (max-width: 600px)'

function useQuery(query: string): boolean {
  return useSyncExternalStore(
    (changed) => {
      const q = matchMedia(query)
      q.addEventListener('change', changed)
      return () => q.removeEventListener('change', changed)
    },
    () => matchMedia(query).matches,
    () => false,
  )
}

/** True while the screen is a phone held sideways; follows a turn of the phone. */
export function useShortScreen(): boolean {
  return useQuery(SHORT_QUERY)
}

/** True while the screen is a phone held upright; follows a turn of the phone. */
export function useUprightPhone(): boolean {
  return useQuery(UPRIGHT_QUERY)
}

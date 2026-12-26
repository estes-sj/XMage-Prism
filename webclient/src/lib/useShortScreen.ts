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

/** True while the window has no room for the side column (game.css): the stack and the log float over the table instead. */
export function useNarrowScreen(): boolean {
  return useQuery('(max-width: 1000px)')
}

/** True on a large screen with a mouse: the hand may run off the bottom edge and rise under the pointer. */
export function usePeek(): boolean {
  return useQuery('(min-width: 1001px) and (min-height: 600px) and (hover: hover)')
}

/** True while the lobby is one column (shell.css): the chat is under the page, not beside it. */
export function useStackedLobby(): boolean {
  return useQuery('(max-width: 1100px)')
}

/** True while the side column is narrower than four tabs and three buttons (in a room it is 18% of the window). */
export function useTightColumn(): boolean {
  return useQuery('(min-width: 1001px) and (max-width: 1800px)')
}

/** True while the screen is a phone held sideways; follows a turn of the phone. */
export function useShortScreen(): boolean {
  return useQuery(SHORT_QUERY)
}

/** True while the screen is a phone held upright; follows a turn of the phone. */
export function useUprightPhone(): boolean {
  return useQuery(UPRIGHT_QUERY)
}

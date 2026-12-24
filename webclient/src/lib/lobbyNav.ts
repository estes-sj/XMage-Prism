/** The lobby's pages and its top nav, shared with the deck editor, which shows the same nav. */
export type LobbyPage = 'play' | 'tables' | 'decks' | 'replays' | 'record' | 'new' | 'settings' | 'sealed' | 'draft' | 'puzzles'

export const NAV: { id: LobbyPage; name: string }[] = [
  { id: 'play', name: 'Play' },
  { id: 'tables', name: 'Tables' },
  { id: 'decks', name: 'Decks' },
  { id: 'replays', name: 'Replays' },
]

export const PAGES: LobbyPage[] = ['play', 'tables', 'decks', 'replays', 'record', 'new', 'settings', 'sealed', 'draft', 'puzzles']

/** the useKept key of the lobby's current page */
export const LOBBY_PAGE_KEY = 'lobby.page'

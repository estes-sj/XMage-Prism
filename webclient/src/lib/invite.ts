import { create } from 'zustand'

/**
 * An invite link, `#/join/<tableId>`: the table to point out in the lobby once signed in; `#/replay/<gameId>` opens a
 * shared replay the same way. The hash is taken off the address at once so the other routes keep working and a reload
 * does not invite again.
 */
export const useInvite = create<{ tableId: string | null; replay: string | null }>(() => ({ tableId: null, replay: null }))

/** The gateway answers this address with the table's name for link previews and sends a browser on to `#/join/<tableId>`. */
export const inviteLink = (tableId: string) => new URL(`join/${tableId}`, location.origin + location.pathname).href

export const replayLink = (gameId: string) => `${location.origin}${location.pathname}#/replay/${gameId}`

function take() {
  const [, kind, id] = /^#\/(join|replay)\/([\w-]+)/.exec(location.hash) ?? []
  if (!id) return
  useInvite.setState(kind === 'join' ? { tableId: id } : { replay: id })
  history.replaceState(null, '', location.pathname + location.search)
}

if (typeof window !== 'undefined') {
  take()
  window.addEventListener('hashchange', take)
}

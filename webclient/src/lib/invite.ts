import { create } from 'zustand'

/**
 * An invite link, `#/join/<tableId>`: the table to point out in the lobby once signed in. The hash is taken off the
 * address at once so the other routes keep working and a reload does not invite again.
 */
export const useInvite = create<{ tableId: string | null }>(() => ({ tableId: null }))

export const inviteLink = (tableId: string) => `${location.origin}${location.pathname}#/join/${tableId}`

function take() {
  const id = /^#\/join\/([\w-]+)/.exec(location.hash)?.[1]
  if (!id) return
  useInvite.setState({ tableId: id })
  history.replaceState(null, '', location.pathname + location.search)
}

if (typeof window !== 'undefined') {
  take()
  window.addEventListener('hashchange', take)
}

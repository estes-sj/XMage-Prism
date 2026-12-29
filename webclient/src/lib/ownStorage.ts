/**
 * What a player did, kept in this browser but not shared by everyone who signs in here: each account has its own, and
 * guests, whose names are free for anyone, share one.
 */
const KEYS = ['xmage.runs.v1', 'xmage.puzzles'] as const
type Key = (typeof KEYS)[number]
/** set once this browser keeps accounts apart; before, all of them had one place */
const APART = 'xmage.apart'

/** the account signed in, '' for a guest or nobody */
let owner = ''
const reload = new Set<() => void>()
const place = (key: Key) => (owner ? `${key}.${owner}` : key)

export function readOwn(key: Key): string | null {
  try {
    return localStorage.getItem(place(key))
  } catch {
    return null
  }
}

export function writeOwn(key: Key, value: string) {
  try {
    localStorage.setItem(place(key), value)
  } catch {
    // no room: it lasts as long as the page
  }
}

/** `read` runs again when somebody else signs in. */
export const onOwner = (read: () => void) => void reload.add(read)

/** Who plays here now. `bring`: a guest made this account, so what the guest did goes with it. */
export function setOwner(account: string, bring = false) {
  owner = account.toLowerCase()
  try {
    // what was kept before accounts were apart goes to the first one that signs in
    if (owner && (bring || !localStorage.getItem(APART)))
      for (const key of KEYS) {
        const guest = localStorage.getItem(key)
        if (guest === null) continue
        localStorage.setItem(place(key), guest)
        localStorage.removeItem(key)
      }
    localStorage.setItem(APART, '1')
  } catch {
    // storage blocked: nothing was kept
  }
  for (const read of reload) read()
}

/** The account is deleted, and what it did here with it. */
export function dropOwn() {
  if (!owner) return
  try {
    for (const key of KEYS) localStorage.removeItem(place(key))
  } catch {
    // storage blocked: nothing was kept
  }
}

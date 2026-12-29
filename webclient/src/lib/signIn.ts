/** "Stay signed in": the server's token for this browser, which stands in for the password. Each sign-in brings the next one. */
const KEY = 'xmage.signIn'

export interface SavedSignIn {
  name: string
  token: string
}

export function savedSignIn(): SavedSignIn | null {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? 'null') as SavedSignIn | null
    return s && typeof s.name === 'string' && typeof s.token === 'string' && s.token ? s : null
  } catch {
    return null
  }
}

/** the token for this name, in any case it is typed in; '' without one */
export function tokenFor(name: string): string {
  const s = savedSignIn()
  return s && s.name.toLowerCase() === name.toLowerCase() ? s.token : ''
}

/** keeps the token, or forgets the one there is */
export function keepSignIn(name: string, token: string | null | undefined) {
  try {
    if (token) localStorage.setItem(KEY, JSON.stringify({ name, token }))
    else localStorage.removeItem(KEY)
  } catch {
    // not remembered: the next visit asks for the password
  }
}

// the engine has one seat per name, so signing in from a second tab takes the game away from the first. The tab that is
// signed in holds this lock, and another one waits for the player to press Enter the lobby instead.
const LOCK = 'xmage.signedInTab'
let letGo: (() => void) | null = null

export function holdTab() {
  if (letGo || typeof navigator === 'undefined') return
  // steal: the name moved here, so the tab it left must not keep this one waiting after a reload. That tab ends in the catch
  void navigator.locks?.request(LOCK, { steal: true }, () => new Promise<void>((done) => (letGo = done))).catch(() => (letGo = null))
}

export function releaseTab() {
  letGo?.()
  letGo = null
}

/** Whether no other tab of this browser is signed in. On a reload the page before this one may need a moment to let go. */
export async function tabFree(): Promise<boolean> {
  if (!navigator.locks) return true
  try {
    return await navigator.locks.request(LOCK, { signal: AbortSignal.timeout(1000) }, () => true)
  } catch {
    return false
  }
}

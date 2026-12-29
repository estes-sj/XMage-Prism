const KEY = 'xmage.guestInbox'

/** The key to this browser's inbox, '' while there is none. A guest's answers belong to the browser: anyone may take the name. */
export function guestInbox(): string {
  try {
    return localStorage.getItem(KEY) ?? ''
  } catch {
    return ''
  }
}

/** The same for sending feedback, which opens one. '' in a browser that keeps nothing. */
export function openGuestInbox(): string {
  const had = guestInbox()
  if (had) return had
  try {
    const key = [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, '0')).join('')
    localStorage.setItem(KEY, key)
    return key
  } catch {
    return ''
  }
}

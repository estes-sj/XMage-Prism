const KEY = 'xmage-alerts-read'

/** The server's alerts this browser has closed, by their text. */
export function alertsRead(): string[] {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? '[]') as unknown
    return Array.isArray(saved) ? saved.filter((a) => typeof a === 'string') : []
  } catch {
    return []
  }
}

/** Notes a closed alert and returns the list with it. */
export function readAlert(text: string): string[] {
  const now = [...alertsRead(), text].slice(-20)
  try {
    localStorage.setItem(KEY, JSON.stringify(now))
  } catch {
    /* no storage: closed until the page loads again */
  }
  return now
}

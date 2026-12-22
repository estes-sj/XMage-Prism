/** Telling a player who looks elsewhere that the game waits for them: a system notification, a short vibration. */

// Chrome on Android has the constructor but refuses it outside a service worker
export const canNotify = typeof window !== 'undefined' && 'Notification' in window && !/Android/.test(navigator.userAgent)
export const canVibrate = typeof navigator !== 'undefined' && 'vibrate' in navigator && typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches

let shown: Notification | null = null

export function notifyMove(text: string) {
  if (!canNotify || Notification.permission !== 'granted') return
  shown?.close()
  const n = new Notification('Your move in XMage Prism', { body: text, icon: `${import.meta.env.BASE_URL}icon.svg`, tag: 'xmage-move' })
  n.onclick = () => (window.focus(), n.close())
  shown = n
}

export const clearMove = () => (shown?.close(), (shown = null))

/** Vibrates, once the page was tapped: before that the browser refuses and logs an error. */
export function buzz(pattern: number | number[]) {
  if (navigator.userActivation?.hasBeenActive !== false) navigator.vibrate(pattern)
}

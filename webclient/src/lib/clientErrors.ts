import { CHANGES } from '../changelog'

const MOST = 5
const sent = new Set<string>()

/**
 * Tells our own server that the page broke: the message, the stack, which screen and which browser. No name, no deck,
 * no address of the page, and nobody else hears of it. Each message once, a few at most per visit.
 */
export function reportError(error: unknown) {
  const e = error instanceof Error ? error : new Error(String(error))
  // only a built page reports: a dev server's errors are on the developer's own screen
  if (!import.meta.env.PROD || sent.size >= MOST || sent.has(e.message)) return
  sent.add(e.message)
  const body = JSON.stringify({
    message: e.message.slice(0, 500),
    stack: (e.stack ?? '').replaceAll(location.origin, '').slice(0, 2000),
    screen: document.querySelector('.game') ? 'game' : document.querySelector('.lobby') ? 'lobby' : document.querySelector('.deck-editor') ? 'editor' : 'other',
    build: CHANGES[0]?.version ?? '',
    browser: navigator.userAgent.slice(0, 200),
  })
  void fetch('/client-error', { method: 'POST', body, headers: { 'Content-Type': 'application/json' }, keepalive: true }).catch(() => undefined)
}

export function watchErrors() {
  // "Script error." and the resize notice say nothing and are nobody's bug
  addEventListener('error', (e) => e.error && reportError(e.error))
  addEventListener('unhandledrejection', (e) => reportError(e.reason))
}

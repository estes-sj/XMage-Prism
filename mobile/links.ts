// Which page loads stay in the app: the game's own site, and anything inside a frame (the Turnstile check).
// Every other link the top page follows goes to the phone's browser.
export function staysInApp(url: string, base: string, topFrame: boolean): boolean {
  if (!topFrame || url.startsWith('about:') || url.startsWith('data:') || url.startsWith('blob:')) return true
  try {
    return new URL(url).origin === new URL(base).origin
  } catch {
    return false
  }
}

// Runs in the page: says whether the game screen is up, each time that changes.
export const WATCH_GAME = `(() => {
  let last = null
  const check = () => {
    const now = !!document.querySelector('.game.board')
    if (now !== last) { last = now; window.ReactNativeWebView.postMessage(now ? 'game' : 'out') }
  }
  new MutationObserver(check).observe(document.documentElement, { childList: true, subtree: true })
  check()
})(); true;`

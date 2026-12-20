import { useEffect, useState } from 'react'

const OFF_KEY = 'xmage.installTip'

/** Which tip a browser gets: the iPhone's Share menu, Android's install, or none (a computer, or already an app). */
export function installKind(ua: string, touchPoints: number, standalone: boolean, phoneSized: boolean): 'ios' | 'android' | null {
  if (standalone || !phoneSized) return null
  if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && touchPoints > 1)) return 'ios'
  if (/Android/.test(ua)) return 'android'
  return null
}

interface InstallPrompt extends Event {
  prompt(): Promise<void>
}
// Chrome offers the install once, at load, before React is up: kept here for the Install button
let deferred: InstallPrompt | null = null
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault()
    deferred = e as InstallPrompt
  })
}

function ShareIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" className="install-share">
      <path d="M12 3v12M8 7l4-4 4 4M6 11H5v10h14V11h-1" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/** On a phone's browser: how to add the site to the home screen, where it opens full screen without the browser's bars. */
export function InstallTip() {
  const [off, setOff] = useState(() => {
    try {
      return localStorage.getItem(OFF_KEY) === 'off'
    } catch {
      return false
    }
  })
  const [, setReady] = useState(0)
  // the install offer can come after the first paint
  useEffect(() => {
    const again = () => setReady((n) => n + 1)
    window.addEventListener('beforeinstallprompt', again)
    return () => window.removeEventListener('beforeinstallprompt', again)
  }, [])
  const standalone = matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches || (navigator as { standalone?: boolean }).standalone === true
  // the phone app's window around the site is full screen already
  const inApp = 'ReactNativeWebView' in window
  const kind = inApp ? null : installKind(navigator.userAgent, navigator.maxTouchPoints, standalone, matchMedia('(pointer: coarse) and (max-width: 1024px), (pointer: coarse) and (max-height: 500px)').matches)
  if (off || !kind) return null
  const close = () => {
    setOff(true)
    try {
      localStorage.setItem(OFF_KEY, 'off')
    } catch {
      // shown again next visit
    }
  }
  return (
    <aside className="install-tip" role="note" aria-label="Play full screen" data-testid="install-tip">
      <div className="install-text">
        <b>Play full screen</b>
        {kind === 'ios' ? (
          <span>
            Tap <ShareIcon /> Share, then <i>Add to Home Screen</i>: it opens like an app, without the browser’s bars.
          </span>
        ) : deferred ? (
          <span>Install XMage on your home screen: it opens like an app, without the browser’s bars.</span>
        ) : (
          <span>
            Browser menu <b aria-label="menu">⋮</b>, then <i>Add to Home screen</i>: it opens like an app, without the browser’s bars.
          </span>
        )}
      </div>
      <div className="install-buttons">
        {kind === 'android' && deferred && (
          <button
            className="primary"
            onClick={() => {
              void deferred?.prompt()
              deferred = null
              close()
            }}
          >
            Install
          </button>
        )}
        <button onClick={close} data-testid="install-tip-close">
          Got it
        </button>
      </div>
    </aside>
  )
}

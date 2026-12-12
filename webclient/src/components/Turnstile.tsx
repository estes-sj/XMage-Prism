import { useEffect, useRef } from 'react'

interface TurnstileApi {
  render: (el: HTMLElement, options: Record<string, unknown>) => string
  remove: (id: string) => void
}

declare global {
  interface Window {
    turnstile?: TurnstileApi
  }
}

let script: Promise<TurnstileApi> | null = null

function loadTurnstile(): Promise<TurnstileApi> {
  if (!script) {
    script = new Promise((resolve, reject) => {
      const el = document.createElement('script')
      el.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
      el.async = true
      el.onload = () => (window.turnstile ? resolve(window.turnstile) : reject(new Error('no turnstile')))
      el.onerror = () => {
        script = null
        reject(new Error('turnstile did not load'))
      }
      document.head.appendChild(el)
    })
  }
  return script
}

/** Cloudflare's "are you a person" check. A token works once: give the component a new React key to get a fresh one. */
export function Turnstile({ siteKey, action, onToken }: { siteKey: string; action: string; onToken: (token: string) => void }) {
  const box = useRef<HTMLDivElement>(null)
  const report = useRef(onToken)
  report.current = onToken
  useEffect(() => {
    let id: string | null = null
    let live = true
    void loadTurnstile()
      .then((api) => {
        if (!live || !box.current) return
        id = api.render(box.current, {
          sitekey: siteKey,
          action,
          theme: 'dark',
          size: 'flexible',
          callback: (token: string) => report.current(token),
          'expired-callback': () => report.current(''),
          'error-callback': () => report.current(''),
        })
      })
      .catch(() => report.current(''))
    return () => {
      live = false
      if (id) window.turnstile?.remove(id)
    }
  }, [siteKey, action])
  return <div ref={box} className="turnstile" data-testid="turnstile" />
}

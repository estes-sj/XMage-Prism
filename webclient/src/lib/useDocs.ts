import { useEffect, useState } from 'react'

let loaded: Promise<string | null> | null = null

/**
 * Where the documentation is: the same host as this page, on the port the server says. Null when the server does not
 * publish any, or when it cannot be asked (the page is then probably served by something else, like the dev server).
 */
function loadDocsUrl(): Promise<string | null> {
  if (!loaded) {
    loaded = fetch('/config.json')
      .then((r) => (r.ok ? (r.json() as Promise<{ docsPort?: number; docsUrl?: string }>) : { docsPort: 0 }))
      .then(({ docsPort, docsUrl }) => docsUrl || (docsPort ? `${location.protocol}//${location.hostname}:${docsPort}` : null))
      .catch(() => null)
  }
  return loaded
}

export function useDocsUrl(): string | null {
  const [url, setUrl] = useState<string | null>(null)
  useEffect(() => {
    let live = true
    void loadDocsUrl().then((u) => live && setUrl(u))
    return () => {
      live = false
    }
  }, [])
  return url
}

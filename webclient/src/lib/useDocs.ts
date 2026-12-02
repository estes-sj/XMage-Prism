import { useEffect, useState } from 'react'

let loaded: Promise<string> | null = null

const WIKI = 'https://github.com/estes-sj/xmage-tabletop/wiki'

/** Where the documentation is: the server's DOCS_URL, else the project wiki (also when the server cannot be asked). */
function loadDocsUrl(): Promise<string> {
  if (!loaded) {
    loaded = fetch('/config.json')
      .then((r) => ((r.ok ? r.json() : {}) as Promise<{ docsUrl?: string }> | { docsUrl?: string }))
      .then(({ docsUrl }) => docsUrl || WIKI)
      .catch(() => WIKI)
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

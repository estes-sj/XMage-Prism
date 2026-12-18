import { useEffect, useState } from 'react'

interface ServerConfig {
  docsUrl?: string
  notice?: string
  hostedUrl?: string
  remoteServers?: { name: string; host: string; port: number }[]
  remoteCustom?: boolean
  turnstileSiteKey?: string
}

/** Where else a player may sign in: another XMage Prism (a link) and the XMage servers this one connects to. */
export interface SignInPlaces {
  hostedUrl: string
  remoteServers: { name: string; host: string; port: number }[]
  remoteCustom: boolean
}

export function useSignInPlaces(): SignInPlaces {
  const [places, setPlaces] = useState<SignInPlaces>({ hostedUrl: '', remoteServers: [], remoteCustom: false })
  useEffect(() => {
    let live = true
    void loadConfig().then((c) => live && setPlaces({ hostedUrl: c.hostedUrl ?? '', remoteServers: c.remoteServers ?? [], remoteCustom: !!c.remoteCustom }))
    return () => {
      live = false
    }
  }, [])
  return places
}

let loaded: Promise<ServerConfig> | null = null

const DOCS = 'https://estes-sj.github.io/xmage-prism/'

/** The server's /config.json, empty when it cannot be asked (the page is then probably served by the dev server). */
function loadConfig(): Promise<ServerConfig> {
  if (!loaded) {
    loaded = fetch('/config.json')
      .then((r) => (r.ok ? (r.json() as Promise<ServerConfig>) : {}))
      .catch(() => ({}))
  }
  return loaded
}

/** The project's tip jar, linked on the login page and in About. */
export const COFFEE_URL = 'https://buymeacoffee.com/samuelestem'

/** Where the documentation is: the server's DOCS_URL, else the project's docs site. */
const loadDocsUrl = () => loadConfig().then(({ docsUrl }) => docsUrl || DOCS)

/** The server's LOBBY_NOTICE, a line shown above the lobby; empty for none. */
export function useLobbyNotice(): string {
  const [notice, setNotice] = useState('')
  useEffect(() => {
    let live = true
    void loadConfig().then((c) => live && setNotice(c.notice ?? ''))
    return () => {
      live = false
    }
  }, [])
  return notice
}

/** The Cloudflare Turnstile site key registering needs, empty when the server does not check, null until the config is read. */
export function useTurnstileKey(): string | null {
  const [key, setKey] = useState<string | null>(null)
  useEffect(() => {
    let live = true
    void loadConfig().then((c) => live && setKey(c.turnstileSiteKey ?? ''))
    return () => {
      live = false
    }
  }, [])
  return key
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

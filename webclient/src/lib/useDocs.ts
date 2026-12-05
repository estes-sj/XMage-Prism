import { useEffect, useState } from 'react'

interface ServerConfig {
  docsUrl?: string
  notice?: string
  hostedUrl?: string
  remoteServers?: { name: string; host: string; port: number }[]
  remoteCustom?: boolean
}

/** Where else a player may sign in: another XMage Tabletop (a link) and the XMage servers this one connects to. */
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

const WIKI = 'https://github.com/estes-sj/xmage-tabletop/wiki'

/** The server's /config.json, empty when it cannot be asked (the page is then probably served by the dev server). */
function loadConfig(): Promise<ServerConfig> {
  if (!loaded) {
    loaded = fetch('/config.json')
      .then((r) => (r.ok ? (r.json() as Promise<ServerConfig>) : {}))
      .catch(() => ({}))
  }
  return loaded
}

/** Where the documentation is: the server's DOCS_URL, else the project wiki. */
const loadDocsUrl = () => loadConfig().then(({ docsUrl }) => docsUrl || WIKI)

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

import { useEffect, useState } from 'react'

export interface RemoteServer {
  name: string
  host: string
  port: number
  /** its XMage version when that is not ours: nobody can sign in there then */
  otherVersion?: string | null
}

interface ServerConfig {
  docsUrl?: string
  notice?: string
  contact?: string
  hostedUrl?: string
  remoteServers?: RemoteServer[]
  xmageVersion?: string
  remoteCustom?: boolean
  turnstileSiteKey?: string
  musicUrl?: string
  trailerUrl?: string
  discordUrl?: string
}

/** Where else a player may sign in: another XMage Prism (a link) and the XMage servers this one connects to. */
export interface SignInPlaces {
  hostedUrl: string
  remoteServers: RemoteServer[]
  /** the XMage version of this server */
  xmageVersion: string
  remoteCustom: boolean
}

export function useSignInPlaces(): SignInPlaces {
  const [places, setPlaces] = useState<SignInPlaces>({ hostedUrl: '', remoteServers: [], xmageVersion: '', remoteCustom: false })
  useEffect(() => {
    let live = true
    void loadConfig().then((c) => live && setPlaces({ hostedUrl: c.hostedUrl ?? '', remoteServers: c.remoteServers ?? [], xmageVersion: c.xmageVersion ?? '', remoteCustom: !!c.remoteCustom }))
    return () => {
      live = false
    }
  }, [])
  return places
}

let loaded: Promise<ServerConfig> | null = null

const DOCS = 'https://estes-sj.github.io/XMage-Prism/'

/** The server's /config.json, empty when it cannot be asked (the page is then probably served by the dev server). */
function loadConfig(): Promise<ServerConfig> {
  if (!loaded) {
    loaded = fetch('/config.json')
      .then((r) => (r.ok ? (r.json() as Promise<ServerConfig>) : {}))
      .catch(() => ({}))
  }
  return loaded
}

/** Where people can support the project, linked on the login page and in About; Patreon also in the user menu. */
export const PATREON_URL = 'https://www.patreon.com/xmageprism'
export const COFFEE_URL = 'https://buymeacoffee.com/samuelestem'

/** The words Wizards' Fan Content Policy asks for. */
export const FAN_NOTICE =
  'XMage Prism is unofficial Fan Content permitted under the Fan Content Policy. Not approved/endorsed by Wizards. Portions of the materials used are property of Wizards of the Coast. ©Wizards of the Coast LLC.'

/** Where the documentation is: the server's DOCS_URL, else the project's docs site. */
const loadDocsUrl = () => loadConfig().then(({ docsUrl }) => docsUrl || DOCS)

/** The server's MUSIC_URL: where the songs of the rooms are, empty for a server without songs. */
export const loadMusicUrl = () => loadConfig().then((c) => c.musicUrl ?? '')

/** The server's TRAILER_URL: the video the sign-in page offers, empty for none. */
export function useTrailerUrl(): string {
  const [url, setUrl] = useState('')
  useEffect(() => void loadConfig().then((c) => setUrl(c.trailerUrl ?? '')), [])
  return url
}

/** The server's DISCORD_INVITE_LINK: its Discord server, empty for none. */
export function useDiscordUrl(): string {
  const [url, setUrl] = useState('')
  useEffect(() => void loadConfig().then((c) => setUrl(c.discordUrl ?? '')), [])
  return url
}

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

/** The server's SERVER_CONTACT: who runs it and how to reach them, empty when it does not say. */
export function useContact(): string {
  const [contact, setContact] = useState('')
  useEffect(() => {
    let live = true
    void loadConfig().then((c) => live && setContact(c.contact ?? ''))
    return () => {
      live = false
    }
  }, [])
  return contact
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

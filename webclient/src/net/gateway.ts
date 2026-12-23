import type { Envelope } from '../protocol/messages'

export type ConnectionStatus = 'idle' | 'connecting' | 'open' | 'closed'

interface Pending {
  resolve: (payload: never) => void
  reject: (error: Error) => void
  timer: ReturnType<typeof setTimeout>
}

/** How long a request waits for its answer before giving up; a few take the server longer. */
const TIMEOUT_MS = 20_000
const SLOW_MS: Record<string, number> = {
  deckLegality: 60_000,
  deckGenerate: 60_000,
  deckBracket: 60_000,
  botDeck: 60_000,
  tokenArtPut: 60_000,
  boardRestore: 60_000,
  replayInit: 60_000,
  createTable: 45_000,
  joinTable: 45_000,
  addAi: 45_000,
  startMatch: 45_000,
  gameJoin: 45_000,
  gameWatchStart: 45_000,
  deckSubmit: 45_000,
}

/** Thin wrapper over the gateway's WebSocket: commands return promises, everything else is pushed to a listener. */
export class GatewayClient {
  private socket: WebSocket | null = null
  private pending = new Map<string, Pending>()
  private nextId = 1

  private readonly onEnvelope: (envelope: Envelope) => void
  private readonly onStatus: (status: ConnectionStatus, code?: number) => void

  constructor(onEnvelope: (envelope: Envelope) => void, onStatus: (status: ConnectionStatus, code?: number) => void) {
    this.onEnvelope = onEnvelope
    this.onStatus = onStatus
  }

  connect(url: string): Promise<void> {
    this.close()
    this.onStatus('connecting')
    return new Promise((resolve, reject) => {
      const socket = new WebSocket(url)
      this.socket = socket
      // a connection that hangs, or closes before it opens, would otherwise leave this promise waiting for ever
      const unreachable = () => (clearTimeout(timer), reject(new Error('Could not reach the server')))
      const timer = setTimeout(() => (socket.close(), unreachable()), 10_000)
      socket.onopen = () => {
        clearTimeout(timer)
        this.onStatus('open')
        resolve()
      }
      socket.onerror = () => {
        if (this.socket === socket) this.onStatus('closed')
        unreachable()
      }
      socket.onclose = (event) => {
        unreachable()
        if (this.socket !== socket) return
        this.socket = null
        this.onStatus('closed', event?.code)
        for (const p of this.pending.values()) (clearTimeout(p.timer), p.reject(new Error('Connection closed')))
        this.pending.clear()
      }
      socket.onmessage = (event) => {
        const envelope = JSON.parse(event.data as string) as Envelope
        if (envelope.type === 'reply' || envelope.type === 'error') {
          const id = envelope.id
          const pending = id ? this.pending.get(id) : undefined
          if (!id || !pending) return
          this.pending.delete(id)
          clearTimeout(pending.timer)
          if (envelope.type === 'error') {
            pending.reject(new Error((envelope.payload as { message: string }).message))
          } else {
            pending.resolve(envelope.payload as never)
          }
          return
        }
        this.onEnvelope(envelope)
      }
    })
  }

  call<T = Record<string, unknown>>(type: string, payload: Record<string, unknown> = {}, timeoutMs = SLOW_MS[type] ?? TIMEOUT_MS): Promise<T> {
    const socket = this.socket
    if (!socket || socket.readyState !== WebSocket.OPEN) {
      return Promise.reject(new Error('Not connected'))
    }
    const id = `c${this.nextId++}`
    return new Promise<T>((resolve, reject) => {
      // no answer in time: give up, the busy label ends; the server may still have done it, so the message does not say it failed
      const timer = setTimeout(() => {
        this.pending.delete(id)
        reject(new Error(`The server did not answer in ${Math.round(timeoutMs / 1000)} s. Check whether it went through before trying again.`))
      }, timeoutMs)
      this.pending.set(id, { resolve: resolve as (payload: never) => void, reject, timer })
      socket.send(JSON.stringify({ id, type, payload }))
    })
  }

  close() {
    const socket = this.socket
    this.socket = null
    socket?.close()
  }
}

export function defaultGatewayUrl(): string {
  const scheme = location.protocol === 'https:' ? 'wss' : 'ws'
  return `${scheme}://${location.host}/ws`
}

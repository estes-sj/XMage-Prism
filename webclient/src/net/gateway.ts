import type { Envelope } from '../protocol/messages'

export type ConnectionStatus = 'idle' | 'connecting' | 'open' | 'closed'

interface Pending {
  resolve: (payload: never) => void
  reject: (error: Error) => void
}

/** Thin wrapper over the gateway's WebSocket: commands return promises, everything else is pushed to a listener. */
export class GatewayClient {
  private socket: WebSocket | null = null
  private pending = new Map<string, Pending>()
  private nextId = 1

  private readonly onEnvelope: (envelope: Envelope) => void
  private readonly onStatus: (status: ConnectionStatus) => void

  constructor(onEnvelope: (envelope: Envelope) => void, onStatus: (status: ConnectionStatus) => void) {
    this.onEnvelope = onEnvelope
    this.onStatus = onStatus
  }

  connect(url: string): Promise<void> {
    this.close()
    this.onStatus('connecting')
    return new Promise((resolve, reject) => {
      const socket = new WebSocket(url)
      this.socket = socket
      socket.onopen = () => {
        this.onStatus('open')
        resolve()
      }
      socket.onerror = () => {
        if (this.socket === socket) this.onStatus('closed')
        reject(new Error('Could not reach the server'))
      }
      socket.onclose = () => {
        if (this.socket !== socket) return
        this.socket = null
        this.onStatus('closed')
        for (const p of this.pending.values()) p.reject(new Error('Connection closed'))
        this.pending.clear()
      }
      socket.onmessage = (event) => {
        const envelope = JSON.parse(event.data as string) as Envelope
        if (envelope.type === 'reply' || envelope.type === 'error') {
          const id = envelope.id
          const pending = id ? this.pending.get(id) : undefined
          if (!id || !pending) return
          this.pending.delete(id)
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

  call<T = Record<string, unknown>>(type: string, payload: Record<string, unknown> = {}): Promise<T> {
    const socket = this.socket
    if (!socket || socket.readyState !== WebSocket.OPEN) {
      return Promise.reject(new Error('Not connected'))
    }
    const id = `c${this.nextId++}`
    return new Promise<T>((resolve, reject) => {
      this.pending.set(id, { resolve: resolve as (payload: never) => void, reject })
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

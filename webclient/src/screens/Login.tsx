import { useState } from 'react'
import { defaultGatewayUrl } from '../net/gateway'
import { useStore } from '../state/store'

const NAME_KEY = 'xmage.username'

function savedName(): string {
  try {
    return localStorage.getItem(NAME_KEY) ?? ''
  } catch {
    return ''
  }
}

export function Login() {
  const connect = useStore((s) => s.connect)
  const status = useStore((s) => s.status)
  const [name, setName] = useState(savedName)
  const valid = /^[A-Za-z0-9_]{3,14}$/.test(name)

  return (
    <div className="center">
      <form
        className="card-panel login"
        onSubmit={(e) => {
          e.preventDefault()
          try {
            localStorage.setItem(NAME_KEY, name)
          } catch {
            // not remembering the name is fine
          }
          void connect(defaultGatewayUrl(), name)
        }}
      >
        <h1>XMage</h1>
        <p className="muted">Pick a name to join the server.</p>
        <label>
          Username
          <input autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="3–14 letters, digits or _" maxLength={14} />
        </label>
        <button className="primary" disabled={!valid || status === 'connecting'}>
          {status === 'connecting' ? 'Connecting…' : 'Connect'}
        </button>
      </form>
    </div>
  )
}

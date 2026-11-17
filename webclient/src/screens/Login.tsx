import { useState } from 'react'
import { fixtureNames } from '../demo/Demo'
import { useDocsUrl } from '../lib/useDocs'
import { defaultGatewayUrl } from '../net/gateway'
import { useStore } from '../state/store'

const NAME_KEY = 'xmage.username'

const DEMO_TITLES: Record<string, string> = {
  board: 'A normal board',
  swarm: 'Zombie swarm (80 triggers)',
  attack: 'An attack',
  block: 'An attack, blocked',
  target: 'A spell on the stack',
}

function savedName(): string {
  try {
    return localStorage.getItem(NAME_KEY) ?? ''
  } catch {
    return ''
  }
}

export function Login() {
  const docs = useDocsUrl()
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
        <div className="demo-links" data-testid="demo-links">
          <span className="muted small-text">No server? Play a captured game offline:</span>
          <span className="row wrap">
            {fixtureNames().filter((n) => !n.includes('-')).map((n) => (
              <a key={n} href={`#/demo/${n}`}>
                {DEMO_TITLES[n] ?? n}
              </a>
            ))}
          </span>
          {docs && (
            <a href={docs} target="_blank" rel="noopener noreferrer" data-testid="docs-link">
              Documentation
            </a>
          )}
        </div>
      </form>
    </div>
  )
}

import { ManaSymbol } from '../lib/richText'
import { useState } from 'react'
import { fixtureNames } from '../demo/Demo'
import { useDocsUrl } from '../lib/useDocs'
import { avatarUrl } from '../lib/looks'
import { defaultGatewayUrl } from '../net/gateway'
import { ForgotPassword } from './Account'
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

export function Pips() {
  return (
    <span className="pips" aria-hidden="true">
      {['W', 'U', 'B', 'R', 'G'].map((c) => (
        <ManaSymbol key={c} symbol={c} size={20} />
      ))}
    </span>
  )
}

const FAN = ['10', '14', '18', '22', '26', '30', '12']

/** A fan of portraits along the bottom of the page, like a hand of cards held at the table. */
export function Portraits() {
  return (
    <div className="portraits" aria-hidden="true">
      {FAN.map((id, i) => (
        <img key={id} src={avatarUrl(id)} alt="" draggable={false} style={{ ['--i' as string]: i - (FAN.length - 1) / 2 }} />
      ))}
    </div>
  )
}

export function Login() {
  const docs = useDocsUrl()
  const connect = useStore((s) => s.connect)
  const register = useStore((s) => s.register)
  const status = useStore((s) => s.status)
  const [name, setName] = useState(savedName)
  const [password, setPassword] = useState('')
  const [creating, setCreating] = useState(false)
  const [forgot, setForgot] = useState(false)
  const valid = /^[A-Za-z0-9_]{3,14}$/.test(name) && (!creating || password.length >= 8)

  return (
    <div className="center">
      <Portraits />
      <form
        className="card-panel login"
        onSubmit={(e) => {
          e.preventDefault()
          try {
            localStorage.setItem(NAME_KEY, name)
          } catch {
            // not remembering the name is fine
          }
          void (creating ? register : connect)(defaultGatewayUrl(), name, password)
        }}
      >
        <h1 className="wordmark">XMage</h1>
        <Pips />
        <p className="muted">Name yourself, planeswalker, to join the server.</p>
        <label>
          Username
          <input autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="3–14 letters, digits or _" maxLength={14} />
        </label>
        <label>
          Password
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={creating ? 'new-password' : 'current-password'} placeholder={creating ? 'at least 8 characters' : 'only if the name is registered'} />
        </label>
        <label className="row">
          <input type="checkbox" checked={creating} onChange={(e) => setCreating(e.target.checked)} /> Register this name with that password
        </label>
        <button className="primary" disabled={!valid || status === 'connecting'}>
          {status === 'connecting' ? 'Connecting…' : 'Connect'}
        </button>
        <button type="button" className="link" onClick={() => setForgot(true)} data-testid="forgot-link">
          Forgot password?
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
      {forgot && <ForgotPassword onClose={() => setForgot(false)} />}
    </div>
  )
}

import { Spinner } from '../components/Loading'
import { ManaSymbol } from '../lib/richText'
import { useState } from 'react'
import { fixtureNames } from '../demo/Demo'
import { useDocsUrl, useSignInPlaces } from '../lib/useDocs'
import { avatarUrl } from '../lib/looks'
import { defaultGatewayUrl } from '../net/gateway'
import { ForgotPassword } from './Account'
import { useStore } from '../state/store'

const NAME_KEY = 'xmage.username'
const SERVER_KEY = 'xmage.server'

/** the server chosen last: 'here', 'hosted', 'r:host:port' for a listed XMage server, 'custom' */
function savedServer(): string {
  try {
    return localStorage.getItem(SERVER_KEY) ?? 'here'
  } catch {
    return 'here'
  }
}

/** the hosted XMage Prism's address when it is somewhere else than this page */
const elsewhere = (url: string) => {
  try {
    return url && new URL(url).origin !== location.origin ? new URL(url).origin : ''
  } catch {
    return ''
  }
}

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
  // busy until the lobby has its lists, not only until the socket opens
  const busy = useStore((s) => s.signIn !== null) || status === 'connecting'
  const [name, setName] = useState(savedName)
  const [password, setPassword] = useState('')
  const [creating, setCreating] = useState(false)
  const [forgot, setForgot] = useState(false)
  const places = useSignInPlaces()
  const hosted = elsewhere(places.hostedUrl)
  const [picked, setPicked] = useState(savedServer)
  const [customHost, setCustomHost] = useState('')
  const [customPort, setCustomPort] = useState('17171')
  // a choice this server no longer offers falls back to this server
  const listed = places.remoteServers.find((r) => `r:${r.host}:${r.port}` === picked)
  const server = picked === 'hosted' && hosted ? 'hosted' : listed ? picked : picked === 'custom' && places.remoteCustom ? 'custom' : 'here'
  const remote = listed && server === picked ? { host: listed.host, port: listed.port } : server === 'custom' ? { host: customHost.trim(), port: Number(customPort) || 17171 } : null
  const valid = server === 'hosted' || (/^[A-Za-z0-9_]{3,14}$/.test(name) && (!creating || password.length >= 8) && (server !== 'custom' || /^[A-Za-z0-9.-]+$/.test(customHost.trim())))
  const choose = (value: string) => {
    setPicked(value)
    if (value !== 'here') setCreating(false)
    try {
      localStorage.setItem(SERVER_KEY, value)
    } catch {
      // not remembering the choice is fine
    }
  }

  return (
    <div className="center">
      <Portraits />
      <form
        className="card-panel login"
        onSubmit={(e) => {
          e.preventDefault()
          // the hosted XMage Prism is its own site, with its own sign-in
          if (server === 'hosted') return void location.assign(hosted)
          try {
            localStorage.setItem(NAME_KEY, name)
          } catch {
            // not remembering the name is fine
          }
          void (creating ? register(defaultGatewayUrl(), name, password) : connect(defaultGatewayUrl(), name, password, remote))
        }}
      >
        <h1 className="wordmark">XMage</h1>
        <Pips />
        <p className="muted">Name yourself, planeswalker, to join the server.</p>
        {(hosted || places.remoteServers.length > 0 || places.remoteCustom) && (
          <label className="arrive">
            Server
            <select value={server} onChange={(e) => choose(e.target.value)} data-testid="server-choice">
              <option value="here">This server ({location.host})</option>
              {hosted && <option value="hosted">XMage Prism at {new URL(hosted).host}</option>}
              {places.remoteServers.map((r) => (
                <option key={`${r.host}:${r.port}`} value={`r:${r.host}:${r.port}`}>
                  {r.name} ({r.host})
                </option>
              ))}
              {places.remoteCustom && <option value="custom">Another XMage server…</option>}
            </select>
          </label>
        )}
        {server === 'custom' && (
          <span className="row login-custom">
            <input aria-label="Server address" value={customHost} onChange={(e) => setCustomHost(e.target.value)} placeholder="xmage.example.org" />
            <input aria-label="Server port" value={customPort} onChange={(e) => setCustomPort(e.target.value.replace(/\D/g, ''))} inputMode="numeric" maxLength={5} />
          </span>
        )}
        {remote && (
          <p className="muted small-text" data-testid="remote-note">
            You play on that server through this one. It must run the same XMage version; your saved boards, table toys, uploaded token art and registered name stay here.
          </p>
        )}
        {server === 'hosted' ? (
          <p className="muted small-text">That XMage Prism opens in this window, sign in there.</p>
        ) : (
          <>
        <label>
          Username
          <input autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="3–14 letters, digits or _" maxLength={14} />
        </label>
        <label>
          Password
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={creating ? 'new-password' : 'current-password'} placeholder={creating ? 'at least 8 characters' : remote ? 'only if that server asks for one' : 'only if the name is registered'} />
        </label>
        {!remote && (
          <label className="row">
            <input type="checkbox" checked={creating} onChange={(e) => setCreating(e.target.checked)} /> Register this name with that password
          </label>
        )}
          </>
        )}
        <button className="primary" disabled={!valid || busy}>
          {busy ? (
            <>
              <Spinner />
              Connecting…
            </>
          ) : server === 'hosted' ? (
            'Go there'
          ) : (
            'Connect'
          )}
        </button>
        {!remote && server !== 'hosted' && (
          <button type="button" className="link" onClick={() => setForgot(true)} data-testid="forgot-link">
            Forgot password?
          </button>
        )}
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

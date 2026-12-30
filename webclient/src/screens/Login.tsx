import { Spinner } from '../components/Loading'
import { useEffect, useRef, useState } from 'react'
import { COFFEE_URL, PATREON_URL, useDiscordUrl, useDocsUrl, useSignInPlaces, useTrailerUrl, useTurnstileKey } from '../lib/useDocs'
import { Modal } from '../components/game/Modal'
import { Turnstile } from '../components/Turnstile'
import { imageCandidates } from '../images/resolver'
import type { Card } from '../protocol/messages'
import { defaultGatewayUrl } from '../net/gateway'
import { ForgotPassword } from './Account'
import { savedSignIn, tabFree, tokenFor } from '../lib/signIn'
import { humanPass, useStore } from '../state/store'
import { useDecks } from '../lib/savedDecks'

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

function savedName(): string {
  try {
    return localStorage.getItem(NAME_KEY) ?? ''
  } catch {
    return ''
  }
}

/** the one card of the wall that is lit, shown sharp; the others are small pictures (220 KB for all, not 1.7 MB), dimmed and tilted */
const hot = (col: number, i: number) => col === 1 && i === 1

/** Cards for the wall beside the sign-in: set and collector number, each a well known printing. */
const WALL = [
  ['C16', '28', 'LEA', '161', 'DOM', '1', 'NEO', '226'],
  ['M13', '139', '2XM', '2', 'C17', '36', 'WOE', '1'],
  ['MH2', '267', 'C15', '49', 'MKM', '1', 'LTR', '246'],
  ['RTR', '206', 'ONE', '1', 'ELD', '151', 'ZNR', '1'],
].map((col, j) => Array.from({ length: col.length / 2 }, (_, i) => imageCandidates({ setCode: col[2 * i], number: col[2 * i + 1] } as Card, hot(j, i) ? 'normal' : 'small')[0] ?? ''))

/** A tilted wall of cards drifting slowly up and down beside the sign-in. Still when motion is off, gone on a phone. */
function CardWall() {
  const wall = useRef<HTMLDivElement>(null)
  // the wall leans a few degrees toward a mouse pointer; touch screens and reduced motion keep it still
  useEffect(() => {
    if (document.documentElement.dataset.motion !== 'on' || !matchMedia('(pointer: fine)').matches) return
    const move = (e: PointerEvent) => {
      wall.current?.style.setProperty('--px', (e.clientX / innerWidth - 0.5).toFixed(3))
      wall.current?.style.setProperty('--py', (e.clientY / innerHeight - 0.5).toFixed(3))
    }
    addEventListener('pointermove', move)
    return () => removeEventListener('pointermove', move)
  }, [])
  return (
    <div ref={wall} className="lwall" aria-hidden="true">
      <div className="tilt">
        {WALL.map((col, j) => (
          <div key={j} className="col">
            {[...col, ...col].map((src, i) => (
              <img key={i} src={src} alt="" draggable={false} loading="lazy" onLoad={(e) => e.currentTarget.classList.add('in')} className={hot(j, i) ? 'hot' : undefined} />
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

/** The trailer behind its button: the video is only fetched once that is pressed. */
function Trailer() {
  const url = useTrailerUrl()
  const [open, setOpen] = useState(false)
  const [failed, setFailed] = useState(false)
  if (!url) return null
  return (
    <>
      <button type="button" className="trailer-btn" onClick={() => (setFailed(false), setOpen(true))} data-testid="trailer-open">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M7 4.5v15l12-7.5z" />
        </svg>
        Watch the trailer
      </button>
      {open && (
        <Modal title="XMage Prism trailer" wide onClose={() => setOpen(false)} testId="trailer" className="trailer">
          {failed ? <p role="alert">The video could not be loaded. Close this and try again in a moment.</p> : <video src={url} controls autoPlay playsInline onError={() => setFailed(true)} aria-label="Scenes from games in XMage Prism, with music and no speech" />}
        </Modal>
      )}
    </>
  )
}

const PW_KEY = 'xmage.pwOpen'
/** a saved sign-in is used by itself once per visit, not again after signing out */
let arrived = false

export function Login() {
  const docs = useDocsUrl()
  const discord = useDiscordUrl()
  const connect = useStore((s) => s.connect)
  const register = useStore((s) => s.register)
  const status = useStore((s) => s.status)
  // busy until the lobby has its lists, not only until the socket opens
  const busy = useStore((s) => s.signIn !== null) || status === 'connecting'
  // a try that ends with this screen still showing was refused: the form shakes once
  const [shake, setShake] = useState(false)
  const wasBusy = useRef(false)
  useEffect(() => {
    if (wasBusy.current && !busy) setShake(true)
    wasBusy.current = busy
  }, [busy])
  const [name, setName] = useState(savedName)
  // a browser that stays signed in goes on doing so: signing in without the tick would end it
  const [stay, setStay] = useState(() => savedSignIn() !== null)
  const [otherTab, setOtherTab] = useState('')
  const [password, setPassword] = useState('')
  const [creating, setCreating] = useState(false)
  const turnstileKey = useTurnstileKey()
  const [turnstile, setTurnstile] = useState('')
  // a token works once, so every try gets a fresh widget
  const [tries, setTries] = useState(0)
  // a pass from an earlier check stands in for the widget; a refused sign-in drops it, and the widget comes back
  const checking = !!turnstileKey && !humanPass() && !(!password && tokenFor(name))
  // a press before the check is done waits for it and then signs in by itself, instead of failing or doing nothing
  const [waiting, setWaiting] = useState(false)
  const formRef = useRef<HTMLFormElement>(null)
  const checkReady = turnstileKey !== null && (!checking || !!turnstile)
  useEffect(() => {
    // the submit below clears waiting
    if (waiting && checkReady) formRef.current?.requestSubmit()
  }, [waiting, checkReady])
  // the password folds away: most players never register a name
  const [pwOpen, setPwOpen] = useState(() => {
    try {
      return localStorage.getItem(PW_KEY) === '1'
    } catch {
      return false
    }
  })
  const togglePw = (open: boolean) => {
    setPwOpen(open)
    try {
      localStorage.setItem(PW_KEY, open ? '1' : '0')
    } catch {
      // not remembered, fine
    }
  }
  const [forgot, setForgot] = useState(false)
  useEffect(() => {
    if (arrived) return
    arrived = true
    const saved = savedSignIn()
    if (saved)
      void tabFree().then((free) => {
        if (!free) setOtherTab(saved.name)
        else if (useStore.getState().status === 'idle') void connect(defaultGatewayUrl(), saved.name)
      })
  }, [connect])
  const places = useSignInPlaces()
  const hosted = elsewhere(places.hostedUrl)
  const [picked, setPicked] = useState(savedServer)
  const [customHost, setCustomHost] = useState('')
  const [customPort, setCustomPort] = useState('17171')
  // a choice this server no longer offers falls back to this server
  const listed = places.remoteServers.find((r) => `r:${r.host}:${r.port}` === picked)
  const server = picked === 'hosted' && hosted ? 'hosted' : listed ? picked : picked === 'custom' && places.remoteCustom ? 'custom' : 'here'
  const remote = listed && server === picked ? { host: listed.host, port: listed.port } : server === 'custom' ? { host: customHost.trim(), port: Number(customPort) || 17171 } : null
  // each rule says what is wrong, under its field, once the field is left or a sign-in is tried
  const bad = name.match(/[^A-Za-z0-9_]/)?.[0]
  const nameError = bad ? `“${bad}” is not allowed: use letters, digits or _` : name.length < 3 ? `Too short: use 3 to 14 characters` : ''
  const pwError = creating && password.length < 8 ? `Use at least 8 characters (${password.length} so far)` : ''
  const hostError = server === 'custom' && !/^[A-Za-z0-9.-]+$/.test(customHost.trim()) ? 'Type the server address, like xmage.example.org' : ''
  const [touched, setTouched] = useState<Record<string, boolean>>({})
  const touch = (k: string) => setTouched((t) => ({ ...t, [k]: true }))
  const [checkAsked, setCheckAsked] = useState(false)
  const nameRef = useRef<HTMLInputElement>(null)
  const pwRef = useRef<HTMLInputElement>(null)
  const hostRef = useRef<HTMLInputElement>(null)
  const choose = (value: string) => {
    setPicked(value)
    if (value !== 'here') setCreating(false)
    try {
      localStorage.setItem(SERVER_KEY, value)
    } catch {
      // not remembering the choice is fine
    }
  }

  const servers = [
    { value: 'here', name: 'This server', detail: location.host },
    ...(hosted ? [{ value: 'hosted', name: 'XMage Prism', detail: new URL(hosted).host }] : []),
    ...places.remoteServers.map((r) => ({ value: `r:${r.host}:${r.port}`, name: r.name, detail: r.otherVersion ? `${r.host}, not available right now` : r.host })),
    ...(places.remoteCustom ? [{ value: 'custom', name: 'Another server', detail: 'type its address' }] : []),
  ]

  const passwordField = (
    <label>
      <span className="lbl">Password</span>
      <input ref={pwRef} type="password" value={password} onChange={(e) => setPassword(e.target.value)} onBlur={() => touch('pw')} aria-invalid={!!(touched.pw && pwError)} aria-describedby={creating ? 'pw-help' : undefined} autoComplete={creating ? 'new-password' : 'current-password'} placeholder={creating ? 'at least 8 characters' : remote ? 'only if that server asks for one' : tokenFor(name) ? 'not needed, saved on this device' : 'only if the name is registered'} />
      {creating && (
        <small id="pw-help" className={`lrule ${touched.pw && pwError ? 'bad' : ''}`} data-testid="pw-help" aria-live="polite">
          {touched.pw && pwError ? pwError : 'At least 8 characters'}
        </small>
      )}
    </label>
  )
  const stayBox = (
    <label className="row check" title="Not on a computer you share. Signing out ends it.">
      <input type="checkbox" checked={stay} onChange={(e) => setStay(e.target.checked)} /> Stay signed in on this device
    </label>
  )
  const create = (on: boolean) => {
    setCreating(on)
    setTouched({})
    if (!on) togglePw(true)
    nameRef.current?.focus()
  }

  return (
    <div className="login-page">
      <CardWall />
      <div className="lcol">
        <div className="lbrand">
          <img src={`${import.meta.env.BASE_URL}icon.svg`} alt="" width={44} height={44} />
          <span className="wordmark">
            XMage <span>Prism</span>
          </span>
        </div>
        <h1 className="ltitle">Play Magic in your browser.</h1>
        <p className="lsub">Web-based client for the XMage engine. Play against people or the computer with no account needed.</p>
        <Trailer />
        <form
          ref={formRef}
          className={`lform ${shake ? 'shake' : ''} ${busy ? 'busy' : ''}`}
          aria-label="Sign in"
          onAnimationEnd={(e) => e.animationName === 'shake' && setShake(false)}
          onSubmit={(e) => {
            e.preventDefault()
            setWaiting(false)
            // the hosted XMage Prism is its own site, with its own sign-in
            if (server === 'hosted') return void location.assign(hosted)
            const first = ([[hostError, hostRef], [nameError, nameRef], [pwError, pwRef]] as const).find(([e]) => e)?.[1]
            if (first) {
              setTouched({ name: true, pw: true, host: true })
              return void first.current?.focus()
            }
            if (!checkReady && server !== 'hosted') {
              setCheckAsked(true)
              return void setWaiting(true)
            }
            try {
              localStorage.setItem(NAME_KEY, name)
            } catch {
              // not remembering the name is fine
            }
            const token = turnstile || undefined
            void (creating ? register(defaultGatewayUrl(), name, password, token, stay) : connect(defaultGatewayUrl(), name, password, remote, token, stay)).then((ok) => {
              // the decks made as a guest come along to the new account
              if (ok && creating) {
                togglePw(true) // the next visit needs the password
                const decks = useDecks.getState()
                void decks.refresh().then(decks.upload).catch(() => undefined) // the Decks page offers what is left
              }
              if (ok && !creating && password && !remote && !useStore.getState().registered) {
                useStore.setState({ error: `Nobody has registered “${name}”, so you are here as a guest and your decks stay in this browser. To keep them in an account, open the menu under your name and choose Create an account.` })
              }
              setTurnstile('')
              setTries((t) => t + 1)
            })
          }}
        >
          {server === 'hosted' ? (
            <p className="muted small-text">That XMage Prism opens in this window, sign in there.</p>
          ) : (
            <>
              <label className="lname">
                <span className="lbl">Your name</span>
                <input ref={nameRef} autoFocus value={name} onChange={(e) => setName(e.target.value)} onBlur={() => name && touch('name')} aria-invalid={!!(touched.name && nameError)} aria-describedby="name-help" placeholder="Pick any name" maxLength={14} autoComplete="username" />
                <small id="name-help" className={touched.name && nameError ? 'lrule bad' : 'lrule quiet'} data-testid="name-help" aria-live="polite">
                  {touched.name && nameError ? nameError : '3–14 letters, digits or _'}
                </small>
              </label>
              {creating ? (
                <div className="lpw col" data-testid="creating">
                  {passwordField}
                  {stayBox}
                </div>
              ) : (
                <details className="lpw" open={pwOpen} onToggle={(e) => togglePw((e.currentTarget as HTMLDetailsElement).open)}>
                  <summary>{remote ? 'That server wants a password' : 'I have an account'} <span className="muted">(password)</span></summary>
                  {passwordField}
                  {!remote && stayBox}
                  {!remote && (
                    <button type="button" className="link" onClick={() => setForgot(true)} data-testid="forgot-link">
                      Forgot password?
                    </button>
                  )}
                </details>
              )}
            </>
          )}
          {checking && server !== 'hosted' && turnstileKey && <Turnstile key={tries} siteKey={turnstileKey} action="signin" onToken={setTurnstile} />}
          {checking && server !== 'hosted' && checkAsked && !turnstile && (
            <small className="lrule" role="status" data-testid="check-help">
              If Cloudflare asks, tick the box above: you go in as soon as it passes
            </small>
          )}
          {otherTab && !creating && !remote && server === 'here' && name === otherTab && (
            <small className="lrule" role="status" data-testid="other-tab">
              {otherTab} is signed in in another tab. Enter the lobby moves you here, no password needed
            </small>
          )}
          <button className="play lgo" disabled={busy || waiting}>
            <span className="go-icon" aria-hidden="true">
              {busy || waiting ? (
                <Spinner />
              ) : (
                <svg viewBox="0 0 24 24">
                  <path d="M7 4.5v15l12-7.5z" />
                </svg>
              )}
            </span>
            <strong>{busy ? 'Connecting…' : waiting ? 'Checking…' : server === 'hosted' ? 'Go there' : creating ? 'Create account' : 'Enter the lobby'}</strong>
          </button>
          {server !== 'hosted' && (
            <div className="muted small-text lhint" data-testid="agree">
              By going on you agree to the <a href="#/terms">Terms</a>. What we keep: <a href="#/privacy">Privacy</a>.
            </div>
          )}
          {server === 'here' && (
            <div className="muted small-text lhint">
              {creating ? 'Have one already?' : 'Keep your name and decks?'}{' '}
              <button type="button" className="link" onClick={() => create(!creating)} data-testid="create-toggle">
                {creating ? 'Sign in' : 'Create an account'}
              </button>
            </div>
          )}
          {servers.length > 1 && (
            <details className="lsrv" open={server !== 'here' || undefined} data-testid="server-fold">
              <summary>
                Server: <b>{servers.find((o) => o.value === server)?.name}</b>, change
              </summary>
            {/* kept in the page while folded, so the choice still counts */}
            <fieldset className="srv arrive" data-testid="server-choice">
              <legend className="sr-only">Server</legend>
              {servers.map((o) => (
                <label key={o.value} className={server === o.value ? 'on' : ''}>
                  <input type="radio" name="server" value={o.value} checked={server === o.value} onChange={() => choose(o.value)} />
                  <b>{o.name}</b>
                  <small>{o.detail}</small>
                </label>
              ))}
            </fieldset>
          {server === 'custom' && (
            <span className="row login-custom">
              <input ref={hostRef} aria-label="Server address" aria-invalid={!!(touched.host && hostError)} aria-describedby="host-help" value={customHost} onChange={(e) => setCustomHost(e.target.value)} onBlur={() => touch('host')} placeholder="xmage.example.org" />
              <input aria-label="Server port" value={customPort} onChange={(e) => setCustomPort(e.target.value.replace(/\D/g, ''))} inputMode="numeric" maxLength={5} />
            </span>
          )}
          {server === 'custom' && touched.host && hostError && (
            <small id="host-help" className="lrule bad" role="alert">
              {hostError}
            </small>
          )}
          {listed?.otherVersion && server === picked && (
            <p className="lrule bad" role="status" data-testid="remote-version">
              Signing in on {listed.name} does not work right now. It runs XMage {listed.otherVersion}, this server {places.xmageVersion}, and XMage servers only take players with the same version. It works again once this server is updated. Until then, play on “This server”.
            </p>
          )}
          {remote && (
            <p className="muted small-text" data-testid="remote-note">
              You play on that server through this one. It must run the same XMage version. Games there follow that server's rules engine, without this server's fixes, and it may have no computer opponents. Your saved boards, table toys, token art and registered name stay here.
            </p>
          )}
            </details>
          )}
        </form>
        <div className="loff" data-testid="demo-links">
          <a href="#/demo/board">Try a sample board, no sign-in needed</a>
          <span className="between"> · </span>
          <a href="#/learn">Learn to play in five lessons</a>
        </div>
        <div className="lfoot small-text">
          {docs && (
            <a href={docs} target="_blank" rel="noopener noreferrer" data-testid="docs-link">
              Documentation
            </a>
          )}
          {docs && ' · '}
          {discord && (
            <a href={discord} target="_blank" rel="noopener noreferrer">
              Discord
            </a>
          )}
          {discord && ' · '}
          <a href={PATREON_URL} target="_blank" rel="noopener noreferrer">
            Patreon
          </a>
          {' · '}
          <a href={COFFEE_URL} target="_blank" rel="noopener noreferrer">
            Buy me a coffee
          </a>
        </div>
      </div>
      {forgot && <ForgotPassword onClose={() => setForgot(false)} />}
    </div>
  )
}

import { Loading } from './components/Loading'
import { lazy, Suspense, useEffect, useState } from 'react'
import { flushSync } from 'react-dom'
import { quiet } from './lib/viewSwap'
import { setupDone } from './lib/accountSettings'
import { DetailOffer } from './screens/lobby/DetailOffer'
import { ErrorBoundary, CrashCard } from './components/ErrorBoundary'
import { Login } from './screens/Login'
import { Lobby } from './screens/Lobby'
import { RecoveryCodeDialog } from './screens/Account'
import { useUi } from './lib/useUi'
import { useInvite } from './lib/invite'
import { useAmbience } from './lib/sound/ambience'
import { GAME_GONE, MOVED, NO_RECONNECT, useStore } from './state/store'
import { ReconnectBanner } from './components/ReconnectBanner'
import { useServerMessages } from './screens/lobby/Motd'
import { alertsRead, readAlert } from './lib/alertsRead'
import { InstallTip } from './components/InstallTip'
import { Toasts } from './components/Toasts'
import { RequestDialogs } from './components/game/RequestDialogs'
import { SettingsDialog } from './components/game/SettingsDialog'
import { ShortcutsHelp } from './components/game/ShortcutsHelp'

// the table, the deck editor and the offline pages load when first opened; the table is fetched ahead once the lobby stands
const game = () => import('./components/game/GameScreen')
const GameScreen = lazy(() => game().then((m) => ({ default: m.GameScreen })))
const DeckEditor = lazy(() => import('./screens/DeckEditor').then((m) => ({ default: m.DeckEditor })))
const Demo = lazy(() => import('./demo/Demo').then((m) => ({ default: m.Demo })))
const Learn = lazy(() => import('./demo/Learn'))
const TableSetup = lazy(() => import('./components/setup/TableSetup'))
const Legal = lazy(() => import('./screens/Legal'))
const Gallery = lazy(() => import('./screens/Gallery').then((m) => ({ default: m.Gallery })))
const Songs = lazy(() => import('./screens/Songs'))
const Analytics = lazy(() => import('./screens/Analytics'))

/** how Chrome, Firefox and Safari word a file that did not come */
const NOT_LOADED = /dynamically imported module|module script|preload CSS/i

/** A part of the page still on its way, or one that never came (an update replaced its file while this page was open), or one that broke. */
function Part({ children }: { children: React.ReactNode }) {
  return (
    <ErrorBoundary
      fallback={(error) => (
        <div className="crash-page">
          <CrashCard
            {...(NOT_LOADED.test(error.message)
              ? { title: 'This part of the page did not load', text: 'The server may have been updated since you opened the page. A game you are in keeps running: reload to go back to it.' }
              : { title: 'Something went wrong', text: 'The page hit an error it could not get past. A game you were in keeps running on the server: reload to go back to it.' })}
            error={error}
          >
            <button className="primary" onClick={() => location.reload()}>
              Reload the page
            </button>
          </CrashCard>
        </div>
      )}
    >
      <Suspense fallback={<Loading overlay delay label="Loading" />}>{children}</Suspense>
    </ErrorBoundary>
  )
}

function useHash(): string {
  const [hash, setHash] = useState(location.hash)
  useEffect(() => {
    const on = () => setHash(location.hash)
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  return hash
}

/**
 * The browser's Back button, or a swipe on a phone, would leave the site in the middle of a game: it stays, and says how to
 * leave. One entry of our own lies on top of the history for that; an address after the # still opens as always.
 */
function useStayInGame(on: boolean) {
  useEffect(() => {
    if (!on) return
    const hold = () => (history.state as { game?: true } | null)?.game || history.pushState({ game: true }, '')
    hold()
    const { hash } = location
    const back = () => {
      if (location.hash !== hash) return
      hold()
      useStore.setState({ notice: { ok: true, text: 'You are still in the game. To leave it, open the Game menu.', at: Date.now() } })
    }
    window.addEventListener('popstate', back)
    return () => window.removeEventListener('popstate', back)
  }, [on])
}

type Screen = 'login' | 'lobby' | 'editor' | 'game'

/**
 * The screen on show, which follows `screen` through a cross-fade where the browser has view transitions: the old screen
 * lifts away while the new one comes up. Signing in and out, and leaving a game, swap at once.
 */
function useScreenTransition(screen: Screen): Screen {
  const [shown, setShown] = useState(screen)
  useEffect(() => {
    if (shown === screen) return
    const fade = 'startViewTransition' in document && document.documentElement.dataset.motion === 'on' && shown !== 'login' && screen !== 'login' && shown !== 'game'
    if (fade) quiet(document.startViewTransition(() => flushSync(() => setShown(screen))))
    else setShown(screen)
  }, [screen, shown])
  // a game that is gone is never drawn while the swap waits
  return shown === 'game' && screen !== 'game' ? screen : shown === 'login' && screen !== 'login' ? screen : shown
}

export default function App() {
  const hash = useHash()
  // `#/demo/<fixture>` shows a saved game with no server, see demo/Demo.tsx; `#/gallery` shows the original client's screenshots; `#/music` plays the songs of the rooms
  const demo = /^#\/demo\/([\w-]+)/.exec(hash)?.[1] ?? null
  const status = useStore((s) => s.status)
  const reconnecting = useStore((s) => s.reconnecting)
  const username = useStore((s) => s.username)
  const inGame = useStore((s) => s.game !== null)
  // not the setup's example table, a lesson, a replay or a game one only watches: nothing is lost there
  useStayInGame(useStore((s) => !!s.game && !s.demo && !s.game.watching && !s.game.replay))
  const editing = useUi((s) => s.deckEditorOpen)
  const closeEditor = useUi((s) => s.setDeckEditorOpen)
  const setupOpen = useUi((s) => s.setupOpen)
  const settingsOpen = useUi((s) => s.settingsOpen)
  const helpOpen = useUi((s) => s.helpOpen)
  const signedInNow = (status === 'open' || reconnecting) && username !== ''
  useEffect(() => {
    // after sign-in, once; never on #/demo or #/gallery (those return before this matters, the flag is only read here)
    if (signedInNow && !inGame && !demo && hash !== '#/gallery' && hash !== '#/music' && hash !== '#/learn' && hash !== '#/setup' && !setupDone()) useUi.getState().setSetupOpen(true)
  }, [signedInNow, inGame, demo, hash])
  // asked for in a game, it waits for the end of that game: its sample table takes the game's place
  useEffect(() => {
    if (!setupOpen || !signedInNow || inGame || hash === '#/setup') return
    useUi.getState().setSetupOpen(false)
    location.hash = '#/setup'
  }, [setupOpen, signedInNow, inGame, hash])
  const error = useStore((s) => s.error)
  const recoveryCode = useStore((s) => s.recoveryCode)
  const clearError = useStore((s) => s.clearError)
  // the message sits over the bottom of the screen, where dialogs keep their buttons: it goes away by itself, except the
  // steps for carrying on after a restart, which stay until clicked
  const sticky = error === GAME_GONE || error === NO_RECONNECT || error === MOVED
  useEffect(() => {
    if (!error || sticky) return
    const timer = setTimeout(clearError, 8000)
    return () => clearTimeout(timer)
  }, [error, sticky, clearError])

  // a shared replay opens once somebody is signed in
  const replay = useInvite((s) => s.replay)
  useEffect(() => {
    if (!replay || status !== 'open' || !signedInNow || inGame) return
    useInvite.setState({ replay: null })
    if (/^[0-9a-f-]{36}$/i.test(replay)) void useStore.getState().startReplay(replay)
    else useStore.setState({ error: 'That replay link is not complete. Ask for it again.' })
  }, [replay, status, signedInNow, inGame])
  useEffect(() => {
    if (!signedInNow) return
    const t = setTimeout(() => void game().catch(() => undefined), 1500)
    return () => clearTimeout(t)
  }, [signedInNow])

  useAmbience(!demo && hash !== '#/gallery' && hash !== '#/music')
  // every hook sits above the early returns below: a hook after them broke the switch from sign-in to a demo
  const opening = useStore((s) => s.opening)
  const signIn = useStore((s) => s.signIn)
  const notice = useStore((s) => s.notice)
  const clearNotice = useStore((s) => s.clearNotice)
  // a good notice goes away by itself, a failed load stays until it is read
  useEffect(() => {
    if (!notice?.ok) return
    const timer = setTimeout(clearNotice, 12000)
    return () => clearTimeout(timer)
  }, [notice, clearNotice])

  // each alert pops up once in this browser, wherever the player is; in the lobby it stays as a banner too
  const alerts = useServerMessages(signedInNow).alerts
  const [read, setRead] = useState(alertsRead)

  const screen = !signedInNow ? 'login' : inGame ? 'game' : editing ? 'editor' : 'lobby'
  const shown = useScreenTransition(screen)

  if (demo) return <Part><Demo name={demo} /></Part>
  if (hash === '#/gallery') return <Part><Gallery /></Part>
  if (hash === '#/music') return <Part><Songs /></Part>
  if (hash === '#/learn') return <Part><Learn /></Part>
  // needs a signed-in name the server lets in; before that the sign-in page shows
  if (hash === '#/analytics' && signedInNow && !inGame) return <Part><Analytics /></Part>
  // shown only once, so it cannot wait for the end of a new account's first setup
  const code = signedInNow && recoveryCode && <RecoveryCodeDialog code={recoveryCode} />
  if (hash === '#/setup') return <><Part><TableSetup /></Part>{code}</>
  if (hash === '#/terms' || hash === '#/privacy') return <Part><Legal key={hash} page={hash === '#/terms' ? 'terms' : 'privacy'} /></Part>

  const signedIn = signedInNow

  return (
    <>
      {shown === 'login' ? <Login /> : shown === 'game' ? <Part><GameScreen /></Part> : shown === 'editor' ? <Part><DeckEditor onClose={() => closeEditor(false)} /></Part> : <Lobby />}
      {/* the game draws its own; from the lobby and the editor they open here */}
      {signedIn && shown === 'editor' && settingsOpen && <SettingsDialog />}
      {signedIn && shown !== 'game' && helpOpen && <ShortcutsHelp />}
      {signedIn && shown !== 'game' && <RequestDialogs />}
      {signedIn && !inGame && opening && <Loading overlay label={opening} />}
      {signIn !== null && (
        <Loading overlay delay label="Signing in" steps={['Connecting to the server', `Signing in as ${signIn.name}`, 'Getting tables and players']} at={signIn.step} />
      )}
      {code}
      {reconnecting && <ReconnectBanner />}
      {shown !== 'game' && <InstallTip />}
      {shown === 'lobby' && !code && <DetailOffer />}
      <Toasts
        items={[
          ...(signedIn ? alerts.filter((a) => !read.includes(a)) : []).map((a) => ({ key: `u${a}`, text: a.replace(/<[^>]*>/g, ''), kind: 'bad' as const, onClose: () => setRead(readAlert(a)), testId: 'server-update', note: 'click to close' })),
          ...(notice ? [{ key: `n${notice.at}`, text: notice.text, kind: notice.ok ? ('ok' as const) : ('bad' as const), onClose: clearNotice, testId: 'notice', note: notice.ok ? undefined : 'click to close' }] : []),
          ...(error ? [{ key: `e${error}`, text: error, kind: 'bad' as const, onClose: clearError, note: sticky ? 'click to close' : undefined }] : []),
        ]}
      />
    </>
  )
}

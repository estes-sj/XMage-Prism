import { Loading } from './components/Loading'
import { useEffect, useState } from 'react'
import { flushSync } from 'react-dom'
import { FirstSetup, setupDone } from './components/setup/FirstSetup'
import { Demo } from './demo/Demo'
import { GameScreen } from './components/game/GameScreen'
import { Gallery } from './screens/Gallery'
import { Login } from './screens/Login'
import { Lobby } from './screens/Lobby'
import { RecoveryCodeDialog } from './screens/Account'
import { DeckEditor } from './screens/DeckEditor'
import { useUi } from './lib/useUi'
import { useMusic } from './lib/sound/music'
import { GAME_GONE, NO_RECONNECT, useStore } from './state/store'
import { ReconnectBanner } from './components/ReconnectBanner'
import { InstallTip } from './components/InstallTip'
import { Toasts } from './components/Toasts'
import { SettingsDialog } from './components/game/SettingsDialog'
import { ShortcutsHelp } from './components/game/ShortcutsHelp'

function useHash(): string {
  const [hash, setHash] = useState(location.hash)
  useEffect(() => {
    const on = () => setHash(location.hash)
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  return hash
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
    if (fade) document.startViewTransition(() => flushSync(() => setShown(screen)))
    else setShown(screen)
  }, [screen, shown])
  // a game that is gone is never drawn while the swap waits
  return shown === 'game' && screen !== 'game' ? screen : shown === 'login' && screen !== 'login' ? screen : shown
}

export default function App() {
  const hash = useHash()
  // `#/demo/<fixture>` shows a saved game with no server, see demo/Demo.tsx; `#/gallery` shows the original client's screenshots
  const demo = /^#\/demo\/([\w-]+)/.exec(hash)?.[1] ?? null
  const status = useStore((s) => s.status)
  const reconnecting = useStore((s) => s.reconnecting)
  const username = useStore((s) => s.username)
  const inGame = useStore((s) => s.game !== null)
  const editing = useUi((s) => s.deckEditorOpen)
  const closeEditor = useUi((s) => s.setDeckEditorOpen)
  const setupOpen = useUi((s) => s.setupOpen)
  const settingsOpen = useUi((s) => s.settingsOpen)
  const helpOpen = useUi((s) => s.helpOpen)
  const signedInNow = (status === 'open' || reconnecting) && username !== ''
  useEffect(() => {
    // after sign-in, once; never on #/demo or #/gallery (those return before this matters, the flag is only read here)
    if (signedInNow && !inGame && !demo && hash !== '#/gallery' && !setupDone()) useUi.getState().setSetupOpen(true)
  }, [signedInNow, inGame, demo, hash])
  const error = useStore((s) => s.error)
  const recoveryCode = useStore((s) => s.recoveryCode)
  const clearError = useStore((s) => s.clearError)
  // the message sits over the bottom of the screen, where dialogs keep their buttons: it goes away by itself, except the
  // steps for carrying on after a restart, which stay until clicked
  const sticky = error === GAME_GONE || error === NO_RECONNECT
  useEffect(() => {
    if (!error || sticky) return
    const timer = setTimeout(clearError, 8000)
    return () => clearTimeout(timer)
  }, [error, sticky, clearError])

  useMusic(!demo && hash !== '#/gallery')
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

  const screen = !signedInNow ? 'login' : inGame ? 'game' : editing ? 'editor' : 'lobby'
  const shown = useScreenTransition(screen)

  if (demo) return <Demo name={demo} />
  if (hash === '#/gallery') return <Gallery />

  const signedIn = signedInNow

  return (
    <>
      {shown === 'login' ? <Login /> : shown === 'game' ? <GameScreen /> : shown === 'editor' ? <DeckEditor onClose={() => closeEditor(false)} /> : <Lobby />}
      {signedIn && !inGame && setupOpen && <FirstSetup />}
      {/* the game draws its own; from the lobby and the editor they open here */}
      {signedIn && shown === 'editor' && settingsOpen && <SettingsDialog />}
      {signedIn && shown !== 'game' && helpOpen && <ShortcutsHelp />}
      {signedIn && !inGame && opening && <Loading overlay label={opening} />}
      {signIn !== null && (
        <Loading overlay delay label="Signing in" steps={['Connecting to the server', `Signing in as ${signIn.name}`, 'Getting tables and players']} at={signIn.step} />
      )}
      {signedIn && recoveryCode && <RecoveryCodeDialog code={recoveryCode} />}
      {reconnecting && <ReconnectBanner />}
      {shown !== 'game' && <InstallTip />}
      <Toasts
        items={[
          ...(notice ? [{ key: `n${notice.at}`, text: notice.text, kind: notice.ok ? ('ok' as const) : ('bad' as const), onClose: clearNotice, testId: 'notice', note: notice.ok ? undefined : 'click to close' }] : []),
          ...(error ? [{ key: `e${error}`, text: error, kind: 'bad' as const, onClose: clearError, note: sticky ? 'click to close' : undefined }] : []),
        ]}
      />
    </>
  )
}

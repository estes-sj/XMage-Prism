import { useEffect, useState } from 'react'
import { Demo } from './demo/Demo'
import { GameScreen } from './components/game/GameScreen'
import { Gallery } from './screens/Gallery'
import { Login } from './screens/Login'
import { Lobby } from './screens/Lobby'
import { DeckEditor } from './screens/DeckEditor'
import { useUi } from './lib/useUi'
import { GAME_GONE, useStore } from './state/store'

function useHash(): string {
  const [hash, setHash] = useState(location.hash)
  useEffect(() => {
    const on = () => setHash(location.hash)
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  return hash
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
  const error = useStore((s) => s.error)
  const clearError = useStore((s) => s.clearError)
  // the message sits over the bottom of the screen, where dialogs keep their buttons: it goes away by itself, except the
  // steps for carrying on after a restart, which stay until clicked
  const sticky = error === GAME_GONE
  useEffect(() => {
    if (!error || sticky) return
    const timer = setTimeout(clearError, 8000)
    return () => clearTimeout(timer)
  }, [error, sticky, clearError])

  if (demo) return <Demo name={demo} />
  if (hash === '#/gallery') return <Gallery />

  const signedIn = (status === 'open' || reconnecting) && username !== ''

  return (
    <>
      {!signedIn ? <Login /> : inGame ? <GameScreen /> : editing ? <DeckEditor onClose={() => closeEditor(false)} /> : <Lobby />}
      {reconnecting && <div className="banner">Connection lost, reconnecting…</div>}
      {error && (
        <div className="toast" role="alert" onClick={clearError} title="Click to close">
          {error}
          {sticky && <span className="toast-close"> (click to close)</span>}
        </div>
      )}
    </>
  )
}

import { useEffect, useState } from 'react'
import { Demo } from './demo/Demo'
import { GameScreen } from './components/game/GameScreen'
import { Login } from './screens/Login'
import { Lobby } from './screens/Lobby'
import { DeckEditor } from './screens/DeckEditor'
import { useUi } from './lib/useUi'
import { useStore } from './state/store'

/** `#/demo/<fixture>` shows a saved game with no server, see demo/Demo.tsx */
function useDemoName(): string | null {
  const read = () => /^#\/demo\/([\w-]+)/.exec(location.hash)?.[1] ?? null
  const [name, setName] = useState(read)
  useEffect(() => {
    const on = () => setName(read())
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  return name
}

export default function App() {
  const demo = useDemoName()
  const status = useStore((s) => s.status)
  const reconnecting = useStore((s) => s.reconnecting)
  const username = useStore((s) => s.username)
  const inGame = useStore((s) => s.game !== null)
  const editing = useUi((s) => s.deckEditorOpen)
  const closeEditor = useUi((s) => s.setDeckEditorOpen)
  const error = useStore((s) => s.error)
  const clearError = useStore((s) => s.clearError)

  if (demo) return <Demo name={demo} />

  const signedIn = (status === 'open' || reconnecting) && username !== ''

  return (
    <>
      {!signedIn ? <Login /> : inGame ? <GameScreen /> : editing ? <DeckEditor onClose={() => closeEditor(false)} /> : <Lobby />}
      {reconnecting && <div className="banner">Connection lost, reconnecting…</div>}
      {error && (
        <div className="toast" role="alert" onClick={clearError}>
          {error}
        </div>
      )}
    </>
  )
}

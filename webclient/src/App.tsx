import { Board } from './components/Board'
import { Login } from './screens/Login'
import { Lobby } from './screens/Lobby'
import { useStore } from './state/store'

export default function App() {
  const status = useStore((s) => s.status)
  const reconnecting = useStore((s) => s.reconnecting)
  const username = useStore((s) => s.username)
  const inGame = useStore((s) => s.game !== null)
  const error = useStore((s) => s.error)
  const clearError = useStore((s) => s.clearError)

  const signedIn = (status === 'open' || reconnecting) && username !== ''

  return (
    <>
      {!signedIn ? <Login /> : inGame ? <Board /> : <Lobby />}
      {reconnecting && <div className="banner bad">Connection lost, reconnecting…</div>}
      {error && (
        <div className="toast" role="alert" onClick={clearError}>
          {error}
        </div>
      )}
    </>
  )
}

import { Board } from './components/Board'
import { Login } from './screens/Login'
import { Lobby } from './screens/Lobby'
import { useStore } from './state/store'

export default function App() {
  const status = useStore((s) => s.status)
  const username = useStore((s) => s.username)
  const inGame = useStore((s) => s.game !== null)
  const error = useStore((s) => s.error)
  const clearError = useStore((s) => s.clearError)

  const signedIn = status === 'open' && username !== ''

  return (
    <>
      {!signedIn ? <Login /> : inGame ? <Board /> : <Lobby />}
      {status === 'closed' && signedIn && <div className="banner bad">Connection lost. Reload the page to reconnect.</div>}
      {error && (
        <div className="toast" role="alert" onClick={clearError}>
          {error}
        </div>
      )}
    </>
  )
}

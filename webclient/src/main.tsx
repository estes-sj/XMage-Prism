import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { AskHost } from './components/ask/AskHost'
import { CrashCard, ErrorBoundary } from './components/ErrorBoundary'
import { loadImageTables } from './images/resolver'
import './styles/base.css'
import './styles/lobby.css'
import './styles/deck.css'
import './styles/game.css'
import './styles/polish.css'
import './styles/table.css'
import './styles/fx.css'
import './styles/motion.css'
import './styles/dialogs.css'
import './styles/fonts.css'
import './styles/forge.css'
import './styles/intro.css'
import './styles/shell.css'
import './styles/phone.css'
import './styles/finish.css'
import './styles/next.css'
import './styles/editor.css'
import './styles/lately.css'
import './styles/ask.css'
import './styles/mobile.css'
import './styles/room.css'
import { useSettings } from './lib/useSettings'
import { quiet } from './lib/viewSwap'
import { watchErrors } from './lib/clientErrors'
import './lib/invite'

watchErrors()
void loadImageTables()

const applyTheme = (t: string) => (document.documentElement.dataset.theme = t)
applyTheme(useSettings.getState().ui.theme)
// a new theme cross-fades over the old one (the page's own view transition), when things may move
useSettings.subscribe((s) => {
  const root = document.documentElement
  if (root.dataset.theme === s.ui.theme) return
  if (root.dataset.motion === 'on' && 'startViewTransition' in document) quiet(document.startViewTransition(() => applyTheme(s.ui.theme)))
  else applyTheme(s.ui.theme)
})
// data-motion="on" when things may move (the Animations setting, and no reduced motion asked by the system): new CSS motion keys off it
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const applyMotion = () => {
  const { animations, calm } = useSettings.getState().ui
  const root = document.documentElement
  root.dataset.motion = animations && !reduced.matches ? 'on' : 'off'
  root.toggleAttribute('data-calm', calm)
  // reduced motion asked by the system: what changed fades in, where it would jump (motion.css)
  root.toggleAttribute('data-fade', animations && reduced.matches)
}
applyMotion()
useSettings.subscribe(applyMotion)
const applyComfort = () => {
  const { textSize, contrast } = useSettings.getState().ui
  const root = document.documentElement
  root.style.setProperty('--text-size', String(textSize))
  root.toggleAttribute('data-large-text', textSize > 1)
  root.dataset.contrast = contrast ? 'more' : 'normal'
}
applyComfort()
useSettings.subscribe(applyComfort)
reduced.addEventListener('change', applyMotion)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary
      fallback={(error) => (
        <div className="crash-page">
          <CrashCard title="Something went wrong" text="The page hit an error it could not get past. A game you were in keeps running on the server: reload to go back to it." error={error}>
            <button className="primary" onClick={() => location.reload()}>
              Reload the page
            </button>
          </CrashCard>
        </div>
      )}
    >
      <App />
      <AskHost />
    </ErrorBoundary>
  </StrictMode>,
)

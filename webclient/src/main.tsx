import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { loadImageTables } from './images/resolver'
import './styles/base.css'
import './styles/lobby.css'
import './styles/deck.css'
import './styles/game.css'

void loadImageTables()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

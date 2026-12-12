import { useEffect, useState } from 'react'
import { useSettings } from '../../../lib/useSettings'
import { BEATS } from './beats'
import { unpaintAll } from './kit'
import { ROUND2 } from './round2'
import { SCREENS } from './screens'
import './motion.css'

/**
 * The motion and polish proposal, drawn over the demo board: `#/demo/<fixture>?mock=m-<name>`. In-game beats (wipe,
 * resolve, shatter, leave, tokens, charge, flip, elim, crown, night, cmd, mill, dice, clock, deal; add `-3d` for the 3D
 * table) loop, `&t=<seconds>` stills one frame. Screens (boot, loader, gameload, images, skeleton, waiting, reconnect,
 * error, dialogs, modal, toasts, transition, shortcuts, states) take `&before` for today's look and `&step=`. Round 2
 * plates (round2.tsx) run a loop of board changes, with the proposal or with `&before`.
 */
export function Motion({ name }: { name: string }) {
  const key = name.slice(2).replace(/-3d$/, '')
  const three = name.endsWith('-3d')
  const [ready, setReady] = useState(!three)
  useEffect(() => {
    if (!three) return
    // put back the view the board had, so a 3D mock does not change a saved choice
    const was = useSettings.getState().ui.view
    useSettings.getState().setUi({ view: '3d' })
    // the 3D table needs a moment to place its cards before the beat measures them
    const timer = setInterval(() => window.__table3d?.screenOf && setReady(true), 300)
    return () => {
      clearInterval(timer)
      useSettings.getState().setUi({ view: was })
    }
  }, [three])
  useEffect(() => unpaintAll, [])
  const Beat = BEATS[key]
  const Screen = SCREENS[key]
  const Plate = ROUND2[key]
  if (!ready) return null
  if (Plate) return <Plate />
  if (Beat) return <Beat />
  if (Screen) return <Screen />
  return <div className="mm-unknown">No motion mock called {name}</div>
}

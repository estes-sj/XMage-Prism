import { useEffect, useRef, useState } from 'react'
import { useSettings } from '../../../lib/useSettings'
import { startGlow, stats } from './glow'

/** The light layer over the effects canvas, when High detail is chosen. A new canvas each time: a stopped one cannot start again. */
export function GlowCanvas() {
  const on = useSettings((s) => s.ui.highDetail && s.ui.animations && !s.ui.calm)
  return on ? <Layer /> : null
}

function Layer() {
  const metered = useSettings((s) => s.ui.showFps) || location.hash.includes('trial')
  const host = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const src = host.current?.parentElement?.querySelector<HTMLCanvasElement>('.fx-canvas')
    if (!host.current || !src) return
    const out = Object.assign(document.createElement('canvas'), { className: 'fx-canvas' })
    host.current.append(out)
    let stop: (() => void) | null = null
    try {
      stop = startGlow(out, src)
    } catch (e) {
      // a card that cannot build it plays on without the light
      stats.state = 'not supported'
      console.warn(e)
    }
    return () => {
      stop?.()
      out.remove()
    }
  }, [])
  return (
    <>
      <div ref={host} className="fx-canvas" />
      {metered && <Meter />}
    </>
  )
}

/** The performance meter: a choice in the settings, and always on the page for trying effects. */
function Meter() {
  const [, tick] = useState(0)
  useEffect(() => {
    const id = setInterval(() => tick((n) => n + 1), 400)
    return () => clearInterval(id)
  }, [])
  const { fps, slowest, gpu, quality, state, card, size } = stats
  return (
    <div className="fx-meter" data-testid="fx-meter">
      <b>{state === 'ready' ? (fps ? `${Math.round(fps)} pictures a second` : 'High detail ready') : `High detail: ${state}`}</b>
      {fps > 0 && <span>slowest {Math.round(slowest)} ms{gpu > 0 && `, light layer ${gpu.toFixed(1)} ms`}</span>}
      <span>{size && `${size}, quality ${Math.round(quality * 100)}%`}</span>
      <span>{card.slice(0, 60)}</span>
    </div>
  )
}

import { useEffect, useRef } from 'react'
import { MAT_FPS, matLives, paintMat } from '../../lib/liveMat'
import { calmOn, motionOn } from '../../lib/fx/useFx'
import { power } from './fx/runner'
import { useSettings } from '../../lib/useSettings'
import { useStore } from '../../state/store'

/** true while the table asks something other than what to play: the mats hold still then */
export const matsRest = () => {
  const prompt = useStore.getState().game?.prompt
  return document.hidden || !motionOn() || calmOn() || power.light || !useSettings.getState().ui.livingMats || (!!prompt && prompt.type !== 'GAME_SELECT')
}

/** The moving part of a playmat, under the cards of the flat board. */
export function LiveMat({ id }: { id: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const on = useSettings((s) => s.ui.livingMats && s.ui.animations && !s.ui.calm)
  useEffect(() => {
    const c = ref.current
    const g = c?.getContext('2d')
    if (!c || !g || !on) return
    let t = 0
    const timer = setInterval(() => {
      if (matsRest()) return
      t += 1 / MAT_FPS
      const w = c.clientWidth
      const h = c.clientHeight
      if (c.width !== w || c.height !== h) (c.width = w), (c.height = h)
      paintMat(g, id, w, h, t)
    }, 1000 / MAT_FPS)
    return () => clearInterval(timer)
  }, [id, on])
  return on && matLives(id) ? <canvas ref={ref} className="live-mat" aria-hidden="true" /> : null
}

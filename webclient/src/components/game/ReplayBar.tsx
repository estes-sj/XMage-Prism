import { useEffect, useState } from 'react'
import { useStore } from '../../state/store'
import { Rich } from '../../lib/richText'

/** Steps through a saved game like the original's replay panel: previous, next, ten ahead, and play, which steps once a second. */
export function ReplayBar() {
  const step = useStore((s) => s.replayStep)
  const info = useStore((s) => s.game?.info)
  const over = useStore((s) => s.game?.over ?? false)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    if (!playing || over) return
    const timer = setInterval(() => void step('Next'), 1000)
    return () => clearInterval(timer)
  }, [playing, over, step])

  return (
    <div className="dock-row" data-testid="replay-bar">
      <div className="prompt waiting">
        <div className="prompt-title">Replay</div>
        <div className="prompt-sub">{info ? <Rich html={info} /> : 'Step through the game'}</div>
      </div>
      <div className="skip-bar">
        <button className="skip-btn" disabled={over} onClick={() => (setPlaying(false), void step('Previous'))} data-testid="replay-previous">
          <span className="skip-label">Previous</span>
        </button>
        <button className="skip-btn" disabled={over} onClick={() => setPlaying(!playing)} data-testid="replay-play">
          <span className="skip-label">{playing ? 'Pause' : 'Play'}</span>
        </button>
        <button className="skip-btn" disabled={over} onClick={() => (setPlaying(false), void step('Next'))} data-testid="replay-next">
          <span className="skip-label">Next</span>
        </button>
        <button className="skip-btn" disabled={over} onClick={() => (setPlaying(false), void step('Skip'))}>
          <span className="skip-label">Ten ahead</span>
        </button>
        <button className="skip-btn concede" onClick={() => void step('Stop')} data-testid="replay-stop">
          <span className="skip-label">Stop replay</span>
        </button>
      </div>
    </div>
  )
}

import { useEffect, useMemo, useState } from 'react'
import { useStore } from '../../state/store'
import { askForTab, canClip, CLIP_S, clipStart, record, saveClip } from '../../lib/clip'
import { marksOf, markIndex } from '../../lib/marks'
import { Rich } from '../../lib/richText'
import { stepLabel } from './interaction'

const KIND: Record<string, string> = { hit: 'M13 2 5 13h5l-1 9 9-12h-5z', out: 'M6 6l12 12M18 6 6 18', wipe: 'M4 12h16M7 7l-3 5 3 5M17 7l3 5-3 5', commander: 'M4 18h16l1-10-5 4-4-7-4 7-5-4z', mark: 'M6 21V4h12l-3 4 3 4H6' }

/** Steps through a saved game: one state at a time, playing by itself, or a jump anywhere on the line of the whole game. */
export function ReplayBar() {
  const step = useStore((s) => s.replayStep)
  const seek = useStore((s) => s.replaySeek)
  const line = useStore((s) => s.game?.timeline ?? null)
  const at = useStore((s) => s.game?.replayAt ?? 0)
  const gameId = useStore((s) => s.game?.gameId ?? '')
  const info = useStore((s) => s.game?.info)
  const over = useStore((s) => s.game?.over ?? false)
  const [playing, setPlaying] = useState(false)
  const last = line ? line.size - 1 : Infinity
  const done = over || at >= last

  useEffect(() => {
    if (!playing || done) return
    const timer = setInterval(() => void step('Next'), 1000)
    return () => clearInterval(timer)
  }, [playing, done, step])

  const moments = useMemo(() => {
    if (!line) return []
    const marks = marksOf(gameId).flatMap((m) => {
      const index = markIndex(line.steps, m)
      return index === null ? [] : [{ index, turn: m.turn, kind: 'mark', text: 'Your mark' }]
    })
    return [...line.moments, ...marks].sort((a, b) => a.index - b.index)
  }, [line, gameId])
  const turns = line?.steps.filter((s, i, all) => s.turn !== all[i - 1]?.turn) ?? []
  const now = line?.steps.filter((s) => s.index <= at).at(-1)
  const go = (to: number) => (setPlaying(false), void seek(Math.max(0, Math.min(to, last))))
  // ten seconds with this place in the middle, as a video: the tab records itself while the replay plays
  const [clipping, setClipping] = useState(false)
  const clip = async () => {
    let stream: MediaStream
    try {
      stream = await askForTab()
    } catch (e) {
      // the player said no to the browser's question: nothing to report
      if (!(e instanceof DOMException && e.name === 'NotAllowedError')) useStore.setState({ error: `This browser cannot record the tab: ${e instanceof Error ? e.message : String(e)}` })
      return
    }
    setClipping(true)
    setPlaying(false)
    let rolling: ReturnType<typeof record> | null = null
    try {
      await seek(clipStart(at, last))
      // the board of that place settles before the first picture
      await new Promise((r) => setTimeout(r, 700))
      rolling = record(stream)
      setPlaying(true)
      const timer = setTimeout(rolling.stop, CLIP_S * 1000)
      const video = await rolling.video
      clearTimeout(timer)
      saveClip(video, now?.turn)
    } catch (e) {
      useStore.setState({ error: `The clip could not be saved: ${e instanceof Error ? e.message : String(e)}` })
    } finally {
      stream.getTracks().forEach((t) => t.stop())
      setPlaying(false)
      setClipping(false)
    }
  }
  const place = (index: number) => ({ left: `${(index / Math.max(1, last)) * 100}%` })

  return (
    <div className={`dock-row replay-dock ${clipping ? 'clipping' : ''}`} data-testid="replay-bar">
      <div className="prompt waiting">
        <div className="prompt-title">Replay</div>
        <div className="prompt-sub">{now && now.turn > 0 ? `Turn ${now.turn}, ${now.player ? `${now.player} · ${stepLabel(now.step)}` : 'opening hands'}` : info ? <Rich html={info} /> : 'Step through the game'}</div>
      </div>
      {line && line.size > 1 && (
        <div className="timeline" data-testid="timeline">
          <div className="tl-moments">
            {moments.map((m, i) => (
              <button key={`${m.kind}${m.index}${i}`} className={`tl-moment ${m.kind}`} style={place(m.index)} title={`Turn ${m.turn}: ${m.text}`} aria-label={`Turn ${m.turn}: ${m.text}`} onClick={() => go(m.index)}>
                <svg viewBox="0 0 24 24" width="13" height="13" aria-hidden="true">
                  <path d={KIND[m.kind] ?? KIND.mark} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round" />
                </svg>
              </button>
            ))}
          </div>
          <input type="range" min={0} max={last} value={at} aria-label="Place in the game" aria-valuetext={now ? `Turn ${now.turn}` : undefined} onChange={(e) => go(Number(e.target.value))} data-testid="timeline-range" />
          <div className="tl-turns" aria-hidden="true">
            {turns
              .filter((_, i) => i % Math.ceil(turns.length / 12) === 0)
              .map((t) => (
                <span key={t.index} style={place(t.index)}>
                  {t.turn || ''}
                </span>
              ))}
          </div>
        </div>
      )}
      <div className="skip-bar">
        <button className="skip-btn" disabled={over || (!!line && at <= 0)} onClick={() => (line ? go(at - 1) : (setPlaying(false), void step('Previous')))} data-testid="replay-previous">
          <span className="skip-label">Previous</span>
        </button>
        <button className="skip-btn" disabled={done} onClick={() => setPlaying(!playing)} data-testid="replay-play">
          <span className="skip-label">{playing && !done ? 'Pause' : 'Play'}</span>
        </button>
        <button className="skip-btn" disabled={done} onClick={() => (setPlaying(false), void step('Next'))} data-testid="replay-next">
          <span className="skip-label">Next</span>
        </button>
        <button className="skip-btn" disabled={done} onClick={() => (line ? go(at + 10) : (setPlaying(false), void step('Skip')))}>
          <span className="skip-label">Ten ahead</span>
        </button>
        {canClip && line && (
          <button className="skip-btn" disabled={clipping} title="Ten seconds around this place, saved as a video. Your browser asks for this tab first" onClick={() => void clip()} data-testid="replay-clip">
            <span className="skip-label">Save clip</span>
          </button>
        )}
        <button className="skip-btn concede" onClick={() => void step('Stop')} data-testid="replay-stop">
          <span className="skip-label">Stop replay</span>
        </button>
      </div>
    </div>
  )
}

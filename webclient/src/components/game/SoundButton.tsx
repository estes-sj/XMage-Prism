import { useEffect, useRef, useState } from 'react'
import { useSettings } from '../../lib/useSettings'

const HOLD_MS = 400

/** The speaker in the top line: a press mutes the game, holding it (or arrow down) opens the volume. */
export function SoundButton() {
  const { sound, volume } = useSettings((s) => s.ui)
  const setUi = useSettings((s) => s.setUi)
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLSpanElement>(null)
  const timer = useRef(0)
  const held = useRef(false)
  useEffect(() => {
    if (!open) return
    box.current?.querySelector('input')?.focus()
    const away = (e: Event) => (e instanceof KeyboardEvent ? e.key === 'Escape' : !box.current?.contains(e.target as Node)) && setOpen(false)
    window.addEventListener('pointerdown', away)
    window.addEventListener('keydown', away)
    return () => {
      window.removeEventListener('pointerdown', away)
      window.removeEventListener('keydown', away)
    }
  }, [open])
  const on = sound && volume > 0
  return (
    <span className="sound-btn" ref={box}>
      <button
        className="icon-btn"
        title={`${on ? 'Mute the game' : 'Sound on'}, hold for the volume`}
        aria-label={on ? 'Mute the game' : 'Sound on'}
        onPointerDown={() => {
          held.current = false
          timer.current = window.setTimeout(() => ((held.current = true), setOpen(true)), HOLD_MS)
        }}
        onPointerUp={() => clearTimeout(timer.current)}
        onPointerLeave={() => clearTimeout(timer.current)}
        onContextMenu={(e) => e.preventDefault()}
        onKeyDown={(e) => e.key === 'ArrowDown' && (e.preventDefault(), setOpen(true))}
        onClick={() => {
          if (held.current) return void (held.current = false)
          setUi(on ? { sound: false } : { sound: true, volume: volume || 0.8 })
        }}
        data-testid="sound-button"
      >
        <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 9.500v5h4l5 4v-13l-5 4z" />
          {on ? <path d="M16.500 9a4.500 4.500 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11" /> : <path d="M17 9.500l5 5M22 9.500l-5 5" />}
        </svg>
      </button>
      {open && (
        <span className="sound-pop">
          <input type="range" min={0} max={1} step={0.05} value={sound ? volume : 0} aria-label="Volume" onChange={(e) => setUi({ sound: true, volume: Number(e.target.value) })} />
          <output>{Math.round((sound ? volume : 0) * 100)}%</output>
        </span>
      )}
    </span>
  )
}

import { useEffect, useRef, useState } from 'react'
import { ClockIcon } from '../icons'
import { playKey } from '../../lib/sounds'
import { useStore } from '../../state/store'

/** below this a clock is news even against computers: running out still loses the match */
const QUIET_ABOVE = 5 * 60

/** Whether a clock is worth showing: another person waits on it, or it runs low. */
export function useClockShown(left: number): boolean {
  const people = useStore((s) => s.game?.state?.players.some((p) => !p.you && p.human) ?? false)
  return left > 0 && (people || left <= QUIET_ABOVE)
}

export function clock(seconds: number): string {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = seconds % 60
  const two = (n: number) => String(n).padStart(2, '0')
  return `${two(h)}:${two(m)}:${two(s)}`
}

export const short = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`

/** The server only sends a clock's time with a game update, so a running clock counts down here between them. */
export function useCountdown(seconds: number, running: boolean): number {
  const [left, setLeft] = useState(seconds)
  useEffect(() => {
    setLeft(seconds)
    if (!running) return
    const from = Date.now()
    const timer = setInterval(() => setLeft(Math.max(0, seconds - Math.floor((Date.now() - from) / 1000))), 1000)
    return () => clearInterval(timer)
  }, [seconds, running])
  return left
}

/** Whole seconds since `from`, ticking. */
export function useSince(from: number): number {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    setNow(Date.now())
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [from])
  return Math.max(0, Math.floor((now - from) / 1000))
}

/** A match clock running low: amber from a minute left, red from ten seconds. */
export const lowClock = (left: number, seconds: number): '' | 'low-amber' | 'low-red' => (seconds <= 0 ? '' : left <= 10 ? 'low-red' : left <= 60 ? 'low-amber' : '')

/** Ticks once as your own running clock passes a minute left, and again at ten seconds. */
export function useLowTick(low: string, mine: boolean, running: boolean) {
  const was = useRef(low)
  useEffect(() => {
    const worse = (low === 'low-amber' && was.current === '') || (low === 'low-red' && was.current !== 'low-red')
    was.current = low
    if (worse && mine && running) playKey('timer_tick')
  }, [low, mine, running])
}

export function MatchClock({ seconds, running }: { seconds: number; running: boolean }) {
  const left = useCountdown(seconds, running)
  if (!useClockShown(left)) return null
  return (
    <span className={`pp-timer ${running ? 'running' : ''} ${lowClock(left, seconds)}`} title="Match time left">
      <ClockIcon size={13} /> {clock(left)}
    </span>
  )
}

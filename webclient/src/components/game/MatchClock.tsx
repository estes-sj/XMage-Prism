import { useEffect, useState } from 'react'
import { ClockIcon } from '../icons'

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

export function MatchClock({ seconds, running }: { seconds: number; running: boolean }) {
  const left = useCountdown(seconds, running)
  return (
    <span className={`pp-timer ${running ? 'running' : ''}`} title="Match time left">
      <ClockIcon size={13} /> {clock(left)}
    </span>
  )
}

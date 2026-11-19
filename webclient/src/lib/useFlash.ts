import { useEffect, useRef, useState } from 'react'

/** 'loss' when the value went down, 'gain' when it went up, null when it did not change. */
export function flashDirection(before: number | undefined, after: number): 'gain' | 'loss' | null {
  if (before === undefined || before === after) return null
  return after > before ? 'gain' : 'loss'
}

/** The direction of the latest change of a number for a moment, so it can flash red or green and fade back. */
export function useFlash(value: number, ms = 900): 'gain' | 'loss' | null {
  const previous = useRef<number | undefined>(undefined)
  const [flash, setFlash] = useState<'gain' | 'loss' | null>(null)
  useEffect(() => {
    const dir = flashDirection(previous.current, value)
    previous.current = value
    if (!dir) return
    setFlash(dir)
    const t = setTimeout(() => setFlash(null), ms)
    return () => clearTimeout(t)
  }, [value, ms])
  return flash
}

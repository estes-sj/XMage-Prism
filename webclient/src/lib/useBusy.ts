import { useState } from 'react'
import { useStore } from '../state/store'

/** A button's work in flight: a second click does nothing until it ends, and a failure shows as the error message. */
export function useBusy() {
  const [busy, setBusy] = useState(false)
  const run = async (work: () => Promise<unknown>) => {
    if (busy) return
    setBusy(true)
    try {
      await work()
    } catch (e) {
      useStore.setState({ error: e instanceof Error ? e.message : String(e) })
    } finally {
      setBusy(false)
    }
  }
  return [busy, run] as const
}

import { useEffect } from 'react'
import type { PlayedGame } from '../protocol/dto'
import { useStore } from '../state/store'
import { COLOR_NAMES, milestones, type Milestone } from './record'

/** The portrait frames (design/frames), one for each milestone. The server passes the id on, so the whole table sees them. */
const FRAMES = ['first', 'person', 'white', 'blue', 'black', 'red', 'green', 'five', 'pod', 'quick', 'long', 'hit', 'streak', 'decks', 'hundred']

/** the frame a milestone unlocks */
export const frameId = (milestone: string) => (milestone.startsWith('color-') ? (COLOR_NAMES[milestone.slice(6)] ?? '') : milestone)

/** its picture; undefined for none, or one this page does not know */
export const frameUrl = (id: string | undefined) => (id && FRAMES.includes(id) ? `${import.meta.env.BASE_URL}frames/${id}.webp` : undefined)

/** Every frame with the milestone that opens it; null while the record is not loaded. */
export function useFrames(): Milestone[] | null {
  const record = useStore((s) => s.record)
  const rpc = useStore((s) => s.rpc)
  const mine = useStore((s) => s.registered && !s.remote)
  useEffect(() => {
    if (mine && !record) rpc<{ games: PlayedGame[] }>('record').then((r) => useStore.setState({ record: r.games }), () => undefined)
  }, [mine, record, rpc])
  return record && milestones(record)
}

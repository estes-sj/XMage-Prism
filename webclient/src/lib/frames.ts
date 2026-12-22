import { useEffect } from 'react'
import type { PlayedGame } from '../protocol/dto'
import { useStore } from '../state/store'
import { COLOR_NAMES, milestones, type Milestone } from './record'

/** Thin rings for a portrait, one for each milestone. The server passes the id on, so the whole table sees them. */
interface Frame {
  id: string
  color: string
  /** the outer ring's dashes, on a circle of 100, and an inner ring */
  dash?: string
  inner?: string
}

const FRAMES: Record<string, Omit<Frame, 'id'>> = {
  first: { color: '#e3b866' },
  person: { color: '#e3b866', inner: '#f8ecd0' },
  white: { color: '#f3ecd2', dash: '3 2' },
  blue: { color: '#6fb8ec', dash: '6 1.500' },
  black: { color: '#a58bbd', dash: '1.500 1' },
  red: { color: '#f0704f', dash: '9 1.111' },
  green: { color: '#74c27e', dash: '4 1 1.250 1' },
  five: { color: '#f3dc8a', dash: '16 4', inner: '#8fc7ec' },
  pod: { color: '#d8c6a0', dash: '21 4' },
  quick: { color: '#ffe06a', dash: '1 3' },
  long: { color: '#9bb0c4', dash: '46 4' },
  hit: { color: '#ee6464', inner: '#ffb59f' },
  streak: { color: '#ffd27a', dash: '15 5', inner: '#ffd27a' },
  decks: { color: '#c9b0f2', dash: '8 2 3 1.285' },
  hundred: { color: '#dff4fb', inner: '#e3b866' },
}

/** the frame a milestone unlocks */
export const frameId = (milestone: string) => (milestone.startsWith('color-') ? (COLOR_NAMES[milestone.slice(6)] ?? '') : milestone)

export const frameOf = (id: string | undefined): Frame | undefined => (id && FRAMES[id] ? { id, ...FRAMES[id] } : undefined)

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

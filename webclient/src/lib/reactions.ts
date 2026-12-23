import { create } from 'zustand'
import { keptList } from './kept'

/** The phrases a seat can say, by code: the server only passes the number on (REACTIONS in WebSession.java). */
export const REACTIONS = ['Well played', 'Good game', 'Nice one', 'Thinking…', 'Oops', 'Thanks']

const KEY = 'xmage-muted'

/** Players you do not want to hear, by name, kept in this browser: their chat, reactions, pointing and invites stay away. */
export const useMuted = create<{ names: string[] }>(() => ({ names: keptList<{ name: string }>(KEY, (m) => typeof m.name === 'string').map((m) => m.name) }))
export const toggleMuted = (name: string) => {
  const { names } = useMuted.getState()
  const next = names.includes(name) ? names.filter((n) => n !== name) : [...names, name]
  useMuted.setState({ names: next })
  try {
    localStorage.setItem(KEY, JSON.stringify(next.map((n) => ({ name: n }))))
  } catch {
    // blocked or full storage: the mute lasts for this visit
  }
}

/** \ignore and \unignore, which the original client answers itself and the server's help text names. The line to show, or null for any other text. */
export function muteCommand(text: string): string | null {
  const m = /^[\\/](un)?ignore(?:\s+(\S+))?\s*$/i.exec(text.trim())
  if (!m) return null
  if (m[2] && useMuted.getState().names.includes(m[2]) === !!m[1]) toggleMuted(m[2])
  const { names } = useMuted.getState()
  return names.length ? `Muted: ${names.join(', ')}` : 'You have muted nobody'
}

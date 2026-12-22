import { create } from 'zustand'

/** The phrases a seat can say, by code: the server only passes the number on (REACTIONS in WebSession.java). */
export const REACTIONS = ['Well played', 'Good game', 'Nice one', 'Thinking…', 'Oops', 'Thanks']

/** Players whose reactions stay quiet for you, by name, for the rest of the visit. */
export const useMuted = create<{ names: string[] }>(() => ({ names: [] }))
export const toggleMuted = (name: string) => useMuted.setState((s) => ({ names: s.names.includes(name) ? s.names.filter((n) => n !== name) : [...s.names, name] }))

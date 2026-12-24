import type { CSSProperties } from 'react'
import { create } from 'zustand'
import type { Player, SeatLook } from '../protocol/messages'
import { useStore } from '../state/store'
import { useSettings } from './useSettings'
import { matUrl, sleeveUrl } from './seatArt'

const NONE: SeatLook = { sleeve: '', mat: '' }

/** The sleeve and mat of a seat: yours as chosen here, the others' as the server passed them on. */
export function lookOf(p: Pick<Player, 'name' | 'you'> | undefined): SeatLook {
  if (!p) return NONE
  const { game } = useStore.getState()
  if (p.you && !game?.watching && !game?.replay) return useSettings.getState().ui
  return game?.looks?.[p.name] ?? NONE
}

export const lookOfId = (playerId: string) => lookOf(useStore.getState().game?.state?.players.find((p) => p.id === playerId))

/** Draws again when a look changes, and gives every seat its sleeve and mat as CSS (`--sleeve` on card backs, `--mat` under the cards). */
export function useSeatLook(): (p: Pick<Player, 'name' | 'you'>) => { look: SeatLook; css: CSSProperties } {
  useStore((s) => s.game?.looks)
  useSettings((s) => s.ui.sleeve)
  useSettings((s) => s.ui.mat)
  useSettings((s) => s.ui.frame)
  return (p) => {
    const { sleeve, mat, frame } = lookOf(p)
    return { look: { sleeve, mat, frame }, css: { ...(sleeveUrl(sleeve) && { '--sleeve': `url("${sleeveUrl(sleeve)}")` }), ...(matUrl(mat) && { '--mat': `url("${matUrl(mat)}")` }) } as CSSProperties }
  }
}

/** how many windows ask a question right now: the zone windows opened before it fold to their title */
/**
 * Where a window goes instead of floating: a tab beside the log (the side column's two places for it), or its title as a
 * button in a phone's top line. Null where there is no such place on this screen.
 */
export const useDock = create<{ tabs: HTMLElement | null; body: HTMLElement | null; top: HTMLElement | null; open: string[]; shown: string | null }>(() => ({ tabs: null, body: null, top: null, open: [], shown: null }))

export const useAsking = create<{ n: number; card: string | null }>(() => ({ n: 0, card: null }))

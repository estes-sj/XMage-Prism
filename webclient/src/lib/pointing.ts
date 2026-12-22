import { create } from 'zustand'
import { useStore } from '../state/store'
import { useHover } from './hover'

/** Pointing something out: while A is held, or after "Point at a card" for one press, a press on a card shows it to everyone. */
export const usePointing = create<{ on: boolean; once: boolean }>(() => ({ on: false, once: false }))

/** the card, spell or player under a press; on the 3D table the card under the pointer */
function pointedAt(target: EventTarget | null): string | null {
  if (!(target instanceof Element)) return null
  if (target.closest('.table3d')) return useHover.getState().cardId
  const el = target.closest<HTMLElement>('[data-card-id], [data-stack-id], [data-player-id]')
  return el ? (el.dataset.cardId ?? el.dataset.stackId ?? el.dataset.playerId ?? null) : null
}

/** The press that points does nothing else, so it never plays or targets the card. */
export function watchPointing(): () => void {
  const swallow = (e: Event) => {
    const { on, once } = usePointing.getState()
    if (!on && !once) return
    e.preventDefault()
    e.stopPropagation()
    if (e.type !== 'click') return
    if (once) usePointing.setState({ once: false })
    const id = pointedAt(e.target)
    if (id) void useStore.getState().pointAt(id)
  }
  const kinds = ['pointerdown', 'mousedown', 'click'] as const
  const off = usePointing.subscribe((s) => document.body.classList.toggle('pointing', s.on || s.once))
  for (const k of kinds) window.addEventListener(k, swallow, { capture: true })
  return () => {
    off()
    document.body.classList.remove('pointing')
    for (const k of kinds) window.removeEventListener(k, swallow, { capture: true })
  }
}

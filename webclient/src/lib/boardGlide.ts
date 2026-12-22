import { useEffect, type RefObject } from 'react'
import { cardsMove } from '../components/game/ArrowsOverlay'
import { motionOn } from './fx/useFx'
import { useSettings } from './useSettings'

const GLIDE_MS = 560

/** the middle of an element on screen and its width; a tapped card's box is on its side, so the width is not the box's */
function placeOf(el: HTMLElement) {
  const r = el.getBoundingClientRect()
  return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: el.offsetWidth }
}

const cardsIn = (root: HTMLElement) => [...root.querySelectorAll<HTMLElement>('.bf-canvas > .card-tile[data-card-id]')]
const panelsIn = (root: HTMLElement) => [...root.querySelectorAll<HTMLElement>('.table .player-panel[data-player-id]')]

/**
 * A new layout for the flat board: every card flies from where it lay to its new place, and the player panels fade in at
 * theirs. A board that was folded into a panel deals itself out of that panel. The store tells its listeners before React
 * draws, so the old places are still on screen when this runs; `data-glide` lets cards leave their own board meanwhile.
 */
export function useBoardGlide(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    let frame = 0
    let end: ReturnType<typeof setTimeout>
    const off = useSettings.subscribe((s, before) => {
      const game = root.current
      if (!game || s.ui.boardLayout === before.ui.boardLayout || !motionOn()) return
      const cards = new Map(cardsIn(game).map((el) => [el.dataset.cardId, placeOf(el)]))
      const panels = new Map(panelsIn(game).map((el) => [el.dataset.playerId, placeOf(el)]))
      if (!panels.size) return
      game.dataset.glide = ''
      cancelAnimationFrame(frame)
      clearTimeout(end)
      const start = (left: number) => {
        const all = [...cardsIn(game), ...panelsIn(game)]
        for (const el of all) for (const a of el.getAnimations()) if (a.id === 'glide') a.cancel()
        // every place is read before the first card moves, so the browser lays the page out once
        const moves = all.flatMap((el): { el: HTMLElement; first: Keyframe }[] => {
          const to = placeOf(el)
          const card = cards.get(el.dataset.cardId)
          const from = card ?? panels.get(el.dataset.playerId ?? el.closest('.seat')?.querySelector<HTMLElement>('.player-panel')?.dataset.playerId)
          if (!from) return []
          const translate = `${from.x - to.x}px ${from.y - to.y}px`
          if (card) return [{ el, first: { translate, scale: from.w / to.w } }]
          if (el.dataset.cardId) return [{ el, first: { translate, scale: 0.3, opacity: 0 } }]
          return Math.hypot(from.x - to.x, from.y - to.y) > 40 ? [{ el, first: { opacity: 0 } }] : []
        })
        const glides = moves.map(({ el, first }) => el.animate([first, {}], { id: 'glide', duration: GLIDE_MS, easing: 'cubic-bezier(0.65, 0, 0.35, 1)' }))
        // the boards measure their new size over the next frames: until then the cards are held where they lay
        if (left > 0) {
          for (const g of glides) g.pause()
          frame = requestAnimationFrame(() => start(left - 1))
          return
        }
        cardsMove(GLIDE_MS + 50)
        end = setTimeout(() => delete game.dataset.glide, GLIDE_MS)
      }
      frame = requestAnimationFrame(() => start(2))
    })
    return () => {
      off()
      cancelAnimationFrame(frame)
      clearTimeout(end)
    }
  }, [root])
}

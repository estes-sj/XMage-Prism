import { eIn, eOut, pr } from '../intro/kit'
import type { Beat } from './runner'
import { MOTES, cardPicture, embers, glow, glowText, hash } from './paint'
import { cardAt, cardEl, in3d, type Spot } from './where'

/** the turn takes this long; the 3D table turns its card over in the same time */
export const TURN_S = 0.9

/**
 * A permanent turned to its other face: the card turns over about its long side, light runs down it as it shows its
 * new face, and the new name shows above it. On the flat board the old face is drawn turning away and the card itself
 * turns in; the 3D table turns its own card.
 */
export function transformBeat(id: string, spot: Spot, img: HTMLImageElement | null, name: string, k: number): Beat {
  const flat = !in3d()
  if (flat)
    cardEl(id)?.animate(
      [
        { opacity: 0, scale: '0 1' },
        { opacity: 0, scale: '0 1', offset: 0.5 },
        { opacity: 1, scale: '0.02 1.04', translate: '0 -10px', offset: 0.5 },
        { opacity: 1, scale: '1 1', translate: '0 0' },
      ],
      { duration: TURN_S * 1000 * k, easing: 'ease-out' },
    )
  const half = TURN_S / 2
  return {
    name: 'transform',
    dur: 1.8,
    draw(g, t) {
      const b = cardAt(id) ?? spot
      const tall = b.rot ? b.w : b.h
      if (flat && t < half) {
        // the old face turns away until it is edge on
        const u = eIn(t / half)
        g.save()
        g.translate(b.x, b.y - 10 * u)
        g.scale(Math.max(0.02, Math.cos((u * Math.PI) / 2)), 1 + 0.04 * u)
        cardPicture(g, { ...spot, x: 0, y: 0 }, img, 0, 1)
        g.restore()
      }
      // light runs down the card as the new face shows
      const v = pr(t, half - 0.08, half + 0.5)
      if (v > 0 && v < 1) {
        const top = b.y - tall / 2
        const y = top + tall * eOut(v)
        glow(g, b.x, y, Math.max(b.w, b.h) * 0.45, '#fff2cf', 0.7 * (1 - v))
        g.globalAlpha = 1 - v
        g.fillStyle = '#fff8e6'
        g.fillRect(b.x - (b.rot ? b.h : b.w) / 2, y - 1.5, b.rot ? b.h : b.w, 3)
        g.globalAlpha = 1
      }
      embers(g, b, hash(id), half - 0.05, t, 14, MOTES)
      glowText(g, name, b.x, b.y - tall / 2 - 18, 18, '#ffe6b0', pr(t, half, half + 0.2) * (1 - pr(t, 1.4, 1.8)))
    },
  }
}

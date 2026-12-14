import { viaGateway } from '../../../images/resolver'
import type { FxEvent } from '../../../lib/fx/diff'
import { cardAt } from './where'

const GLOW: Record<string, string> = { W: '#fff2c4', U: '#5aa6ff', B: '#b58bd6', R: '#ff6a3d', G: '#5fd17a', C: '#cfc8b8' }

/** where a pip of this colour lands: its slot in the player's mana pool, once the pool shows it */
const slotOf = (playerId: string, sym: string) => document.querySelector<HTMLElement>(`[data-player-id="${CSS.escape(playerId)}"] .pool-btn[data-sym="${sym}"]`)

/**
 * Mana from tapped sources: each pip rises off its card and arcs into the pool, where the count pops. Mana spent in the
 * same moment only rises and fades. False while a pool slot it needs is not drawn yet, to be tried again.
 */
export function manaPips(e: Extract<FxEvent, { kind: 'mana' }>, you: boolean, k: number, late: boolean): boolean {
  if (!late && e.pips.some((p) => p.pooled && !slotOf(e.playerId, p.sym))) return false
  const size = you ? 26 : 18
  e.pips.forEach((p, i) => {
    const from = cardAt(p.id)
    if (!from) return
    const slot = p.pooled ? slotOf(e.playerId, p.sym) : null
    const pip = Object.assign(document.createElement('img'), { src: viaGateway(`https://svgs.scryfall.io/card-symbols/${p.sym}.svg`), className: 'mana-pip', alt: '' })
    pip.style.cssText = `left:${from.x - size / 2}px;top:${from.y - size / 2}px;width:${size}px;height:${size}px;--g:${GLOW[p.sym] ?? GLOW.C}`
    document.body.append(pip)
    const t = slot?.getBoundingClientRect()
    const dx = t ? t.left + t.width / 2 - from.x : 0
    const dy = t ? t.top + t.height / 2 - from.y : -60
    const frames: Keyframe[] = t
      ? [
          { transform: 'translate(0,0) scale(.3)', opacity: 0 },
          { transform: 'translate(0,-34px) scale(1.25)', opacity: 1, offset: 0.25 },
          { transform: `translate(${dx * 0.55}px,${dy * 0.55 - 70}px) scale(1)`, offset: 0.65 },
          { transform: `translate(${dx}px,${dy}px) scale(.7)`, opacity: 1 },
        ]
      : [
          { transform: 'translate(0,0) scale(.3)', opacity: 0 },
          { transform: 'translate(0,-30px) scale(1.2)', opacity: 1, offset: 0.35 },
          { transform: `translate(0,${dy}px) scale(.9)`, opacity: 0 },
        ]
    pip.animate(frames, { duration: (t ? 720 : 620) * k, delay: i * 110 * k, easing: 'cubic-bezier(.45,0,.2,1)', fill: 'both' }).onfinish = () => {
      pip.remove()
      slot?.animate([{ transform: 'scale(1.35)' }, { transform: 'scale(1)' }], { duration: 260, easing: 'cubic-bezier(.3,1.6,.5,1)' })
    }
  })
  return true
}

import { viaGateway } from '../../../images/resolver'
import type { FxEvent } from '../../../lib/fx/diff'
import { useStore } from '../../../state/store'
import { useFx } from '../../../lib/fx/useFx'
import { settled } from '../../../lib/useGrow'
import { cardAt, in3d, playerAt, stackAt } from './where'
import { lightAt } from './glow'

const GLOW: Record<string, string> = { W: '#fff2c4', U: '#5aa6ff', B: '#b58bd6', R: '#ff6a3d', G: '#5fd17a', C: '#cfc8b8' }

const LIGHT: Record<string, [number, number, number]> = { W: [1, 0.9, 0.55], U: [0.2, 0.5, 1], B: [0.6, 0.25, 0.9], R: [1, 0.3, 0.12], G: [0.25, 0.9, 0.3], C: [0.7, 0.7, 0.65] }

/** where a pip of this colour lands: its slot in the player's mana pool, once the pool shows it */
const slotOf = (playerId: string, sym: string) => document.querySelector<HTMLElement>(`[data-player-id="${CSS.escape(playerId)}"] .pool-btn[data-sym="${sym}"]`)

/**
 * Mana from tapped sources: each pip rises off its card and arcs into the pool, where the count pops. Mana spent in the
 * same moment arcs to the spell it pays for on the stack, or only rises and fades without one. False while a pool slot it needs is not drawn yet, to be tried again.
 */
export function manaPips(e: Extract<FxEvent, { kind: 'mana' }>, you: boolean, k: number, late: boolean): boolean {
  if (!late && e.pips.some((p) => p.pooled && !slotOf(e.playerId, p.sym))) return false
  const size = you ? 26 : 18
  const top = useStore.getState().game?.state?.stack[0]
  const spell = top && useFx.getState().owners[top.id] === e.playerId ? stackAt(top.id) : null
  e.pips.forEach((p, i) => {
    const from = cardAt(p.id)
    if (!from) return
    lightAt(from.x, from.y, LIGHT[p.sym] ?? LIGHT.C, i * 110 * k)
    const slot = p.pooled ? slotOf(e.playerId, p.sym) : null
    const pip = Object.assign(document.createElement('img'), { src: viaGateway(`https://svgs.scryfall.io/card-symbols/${p.sym}.svg`), className: 'mana-pip', alt: '' })
    pip.style.cssText = `left:${from.x - size / 2}px;top:${from.y - size / 2}px;width:${size}px;height:${size}px;--g:${GLOW[p.sym] ?? GLOW.C}`
    document.body.append(pip)
    const r = slot && settled(() => slot.getBoundingClientRect())
    // the pool is folded away at the 3D table: its mana goes to the player
    const t = r?.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : p.pooled ? (in3d() ? playerAt(e.playerId) : null) : spell
    const dx = t ? t.x - from.x : 0
    const dy = t ? t.y - from.y : -60
    const frames: Keyframe[] = t
      ? [
          { transform: 'translate(0,0) scale(.3)', opacity: 0 },
          { transform: 'translate(0,-34px) scale(1.25)', opacity: 1, offset: 0.25 },
          { transform: `translate(${dx * 0.55}px,${dy * 0.55 - 70}px) scale(1)`, offset: 0.65 },
          { transform: `translate(${dx}px,${dy}px) scale(.7)`, opacity: slot ? 1 : 0.2 },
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

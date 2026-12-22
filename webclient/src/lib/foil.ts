import { useEffect } from 'react'
import type { Card } from '../protocol/messages'
import { useStore } from '../state/store'
import { useSettings } from './useSettings'

/** whether this commander is yours, by the command zone and what you control */
function mine(card: Card): boolean {
  const { game } = useStore.getState()
  if (!game?.state || game.watching || game.replay) return false
  const you = game.state.players.find((p) => p.you)
  const has = (c: Card) => c.commander && c.name === card.name
  return !!you && (you.command.some(has) || you.battlefield.some(has) || game.state.hand.some(has) || you.graveyard.some(has))
}

/** Whether a card is drawn as a foil: one you picked, or your commander when all your commanders are. */
export function useFoil(card: Card): boolean {
  const { foils, foilCommander } = useSettings((s) => s.ui)
  if (card.faceDown) return false
  return foils.includes(card.name) || (foilCommander && card.commander && mine(card))
}

/** where the light on the foils stands, 0 to 1 across the screen; the 3D table reads it too */
export const light = { x: 0.35, y: 0.3 }

/** Moves the light with the pointer, or with the tilt of a phone. One listener for every foil on the page. */
export function useFoilLight() {
  const on = useSettings((s) => s.ui.foilCommander || s.ui.foils.length > 0)
  useEffect(() => {
    if (!on || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let frame = 0
    const show = (x: number, y: number) => {
      light.x = Math.max(0, Math.min(1, x))
      light.y = Math.max(0, Math.min(1, y))
      frame ||= requestAnimationFrame(() => {
        frame = 0
        for (const el of document.querySelectorAll<HTMLElement>('.foil-sheen')) {
          el.style.setProperty('--fx', `${light.x * 100}%`)
          el.style.setProperty('--fy', `${light.y * 100}%`)
        }
      })
    }
    const move = (e: PointerEvent) => show(e.clientX / innerWidth, e.clientY / innerHeight)
    const tilt = (e: DeviceOrientationEvent) => e.gamma !== null && show(0.5 + e.gamma / 60, 0.5 + ((e.beta ?? 45) - 45) / 60)
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('deviceorientation', tilt)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('deviceorientation', tilt)
    }
  }, [on])
}

/** iPhones ask before a page may read the tilt, and only after a press. */
export function askForTilt() {
  const D = window.DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> } | undefined
  void D?.requestPermission?.().catch(() => undefined)
}

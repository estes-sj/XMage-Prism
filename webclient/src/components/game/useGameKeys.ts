import { useEffect } from 'react'
import { useHover } from '../../lib/hover'
import { useUi } from '../../lib/useUi'
import { useStore } from '../../state/store'
import { SKIPS } from './SkipBar'
import { skipAction } from './useChain'
import { meant } from '../../lib/keys'
import { usePointing, watchPointing } from '../../lib/pointing'

function typing(target: EventTarget | null): boolean {
  return target instanceof HTMLElement && !!target.closest('input, textarea, select, [contenteditable="true"]')
}

/**
 * Keyboard for the game: the original's skip keys (F3 to F11) and the same on letters, Enter for Done, Escape to cancel, U to undo,
 * hold Z to enlarge a card, and keys for the zone viewers. Nothing fires while typing in the chat or with a modifier held.
 */
export function useGameKeys() {
  useEffect(() => {
    // 1 to 9 pick which opponent Shift+G, K and C look at, for pods with more than one
    let picked = 0
    const setZoom = useHover.getState().setZoom

    const onDown = (e: KeyboardEvent) => {
      if (typing(e.target)) return
      // Ctrl+Z (Cmd+Z on a Mac) presses Undo, as U does below
      if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'z') {
        const undo = document.querySelector<HTMLButtonElement>('[data-testid=undo]')
        if (undo) e.preventDefault()
        if (undo && !undo.disabled && !e.repeat && !document.querySelector('.game-load, [data-testid="deal-dialog"]')) undo.click()
        return
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return
      // a button or card reached with Tab does what Enter or Space says. The shortcut that passes priority is for when
      // no such control has the keyboard focus, and a control clicked with the mouse does not count as having it
      if ((e.key === 'Enter' || e.key === ' ') && e.target instanceof HTMLElement && e.target.matches(':focus-visible') && e.target.closest('button, a, [role=button]')) return
      const store = useStore.getState()
      const game = store.game
      // while the loading screen covers the table no key answers a question nobody can see
      if (!game || document.querySelector('.game-load')) return
      const ui = useUi.getState()
      const key = e.key
      // the letter whose place this key took, when the player moved some
      const lower = meant(key)

      if (lower === 'z' && !e.repeat) {
        setZoom(true)
        return
      }

      if (lower === 'a' && !e.shiftKey) {
        usePointing.setState({ on: true })
        return
      }
      if (lower === 'r' && !e.repeat) {
        store.markMoment()
        return
      }

      if (key === '?') {
        ui.setHelpOpen(!ui.helpOpen)
        return
      }

      // zone viewers, for the player at the bottom or, with shift, the first opponent
      const players = game.state?.players ?? []
      const me = players.find((p) => p.you)
      const others = players.filter((p) => !p.you)
      if (/^[1-9]$/.test(key) && !e.shiftKey && others[Number(key) - 1]) {
        picked = Number(key) - 1
        return
      }
      const opponent = others[picked] ?? others[0]
      const zoneKeys: Record<string, 'graveyard' | 'exile' | 'command'> = { g: 'graveyard', k: 'exile', c: 'command' }
      if (zoneKeys[lower] && !e.repeat) {
        const owner = e.shiftKey ? opponent : me
        if (owner) ui.openZone(ui.zone?.zone === zoneKeys[lower] && ui.zone.playerId === owner.id ? null : { playerId: owner.id, zone: zoneKeys[lower] })
        e.preventDefault()
        return
      }
      if (lower === 'l') {
        ui.setLogTab(ui.logTab === 'log' ? 'chat' : 'log')
        return
      }

      // skip keys
      const skip = SKIPS.find((s) => s.key === key || (s.letter.toLowerCase() === lower && !e.shiftKey))
      if (skip && !game.over) {
        e.preventDefault() // keeps the browser from reloading on F5 and the like
        void skipAction(skip.action)
        return
      }

      // the Undo button holds when undo is allowed and what follows it, so the key presses that button
      if (lower === 'u' && !e.shiftKey) {
        document.querySelector<HTMLButtonElement>('[data-testid=undo]:not(:disabled)')?.click()
        return
      }

      // only while a cost is asked for: then its button is there
      if (lower === 'w' && !e.shiftKey && !e.repeat) {
        document.querySelector<HTMLButtonElement>('[data-testid=tap-lands]')?.click()
        return
      }

      const prompt = game.prompt
      if ((key === 'Enter' || key === ' ') && prompt) {
        const done = prompt.type === 'GAME_SELECT' || (prompt.type === 'GAME_TARGET' && prompt.event.flag === false && !prompt.event.cards?.length)
        if (done) {
          e.preventDefault()
          // a target prompt's Done sends false like its button: true passed priority instead
          void store.answerBoolean(prompt.type === 'GAME_SELECT')
        }
        return
      }
      // an open menu takes the Escape first: it closes, the prompt stays
      const menuOpen = !!document.querySelector('[data-testid="game-menu"], .context-menu, .skip-menu, .pile-popover, .mini-menu')
      if (key === 'Escape' && prompt && !menuOpen && !ui.zone && !ui.settingsOpen && !ui.helpOpen) {
        if ((prompt.type === 'GAME_TARGET' && prompt.event.flag === false) || prompt.type === 'GAME_PLAY_MANA') {
          void store.answerBoolean(false)
        }
      }
    }

    const onUp = (e: KeyboardEvent) => {
      if (meant(e.key) === 'z') setZoom(false)
      if (meant(e.key) === 'a') usePointing.setState({ on: false })
    }
    const onBlur = () => (setZoom(false), usePointing.setState({ on: false }))
    const stopPointing = watchPointing()

    window.addEventListener('keydown', onDown)
    window.addEventListener('keyup', onUp)
    window.addEventListener('blur', onBlur)
    return () => {
      window.removeEventListener('keydown', onDown)
      window.removeEventListener('keyup', onUp)
      window.removeEventListener('blur', onBlur)
      stopPointing()
    }
  }, [])
}

/** Points the inspector at whatever card the pointer is over, anywhere on the page, including inside dialogs. */
export function useHoverTracking() {
  useEffect(() => {
    const onOver = (e: PointerEvent) => {
      const target = e.target
      if (!(target instanceof Element)) return
      // the 3D table points the inspector at the card under the pointer itself
      if (target.closest('.table3d')) return
      const card = target.closest('[data-card-id]')
      if (card instanceof HTMLElement) {
        useHover.getState().setHover(card.dataset.cardId ?? null)
      } else if (!target.closest('.inspector, .zoom-overlay')) {
        useHover.getState().setHover(null)
      }
    }
    document.addEventListener('pointerover', onOver)
    return () => document.removeEventListener('pointerover', onOver)
  }, [])
}

/** how long a finger rests on a card before it is shown large, and how far it may move meanwhile (a scroll is no hold) */
const HOLD_MS = 350
const HOLD_SLOP = 10

/**
 * A touch screen has no hover and no Z key: holding a finger on a card shows it large, as holding Z does. It stays when the
 * finger lifts, so that a long text can be scrolled; the next tap puts it away and does nothing else.
 */
export function useTouchZoom() {
  useEffect(() => {
    let timer = 0
    let start: { x: number; y: number } | null = null
    let held = false
    // the finger that is down may be the tap that puts the card away; a scroll of its text is not
    let closing = false
    const hover = useHover.getState
    const cancel = () => {
      clearTimeout(timer)
      start = null
      closing = false
    }
    const onDown = (e: PointerEvent) => {
      held = false
      if (e.pointerType !== 'touch' || !(e.target instanceof Element)) return
      cancel()
      if (hover().zoom) {
        if (document.querySelector('.zoom-overlay')) {
          start = { x: e.clientX, y: e.clientY }
          closing = held = true
          return
        }
        // the card left the game while it was open
        hover().setZoom(false)
      }
      // a second finger is a pinch or a scroll, not a hold
      if (!e.isPrimary) return
      const card = e.target.closest<HTMLElement>('[data-card-id]')
      if (!card || e.target.closest('.table3d')) return
      start = { x: e.clientX, y: e.clientY }
      timer = window.setTimeout(() => {
        held = true
        hover().setHover(card.dataset.cardId ?? null)
        hover().setZoom(true)
      }, HOLD_MS)
    }
    const onMove = (e: PointerEvent) => {
      if (start && Math.hypot(e.clientX - start.x, e.clientY - start.y) > HOLD_SLOP) cancel()
    }
    const onUp = () => {
      if (closing) hover().setZoom(false)
      cancel()
    }
    // the click and the long-press menu that follow a hold belong to it, not to the card
    const swallow = (e: Event) => {
      if (!held) return
      e.preventDefault()
      e.stopPropagation()
      if (e.type === 'click') held = false
    }
    const onCancel = () => {
      cancel()
      held = false
    }
    document.addEventListener('pointerdown', onDown, { passive: true })
    document.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('pointerup', onUp)
    document.addEventListener('pointercancel', onCancel)
    document.addEventListener('click', swallow, true)
    document.addEventListener('contextmenu', swallow, true)
    return () => {
      cancel()
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerup', onUp)
      document.removeEventListener('pointercancel', onCancel)
      document.removeEventListener('click', swallow, true)
      document.removeEventListener('contextmenu', swallow, true)
    }
  }, [])
}

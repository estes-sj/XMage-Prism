import { useEffect } from 'react'
import { useHover } from '../../lib/hover'
import { useUi } from '../../lib/useUi'
import { useStore } from '../../state/store'
import { SKIPS } from './SkipBar'
import { skipAction } from './useChain'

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
      if (typing(e.target) || e.ctrlKey || e.metaKey || e.altKey) return
      // a button or card reached with Tab does what Enter or Space says. The shortcut that passes priority is for when
      // no such control has the keyboard focus, and a control clicked with the mouse does not count as having it
      if ((e.key === 'Enter' || e.key === ' ') && e.target instanceof HTMLElement && e.target.matches(':focus-visible') && e.target.closest('button, a, [role=button]')) return
      const store = useStore.getState()
      const game = store.game
      if (!game) return
      const ui = useUi.getState()
      const key = e.key
      const lower = key.toLowerCase()

      if (lower === 'z' && !e.repeat) {
        setZoom(true)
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
      if (e.key.toLowerCase() === 'z') setZoom(false)
    }
    const onBlur = () => setZoom(false)

    window.addEventListener('keydown', onDown)
    window.addEventListener('keyup', onUp)
    window.addEventListener('blur', onBlur)
    return () => {
      window.removeEventListener('keydown', onDown)
      window.removeEventListener('keyup', onUp)
      window.removeEventListener('blur', onBlur)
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

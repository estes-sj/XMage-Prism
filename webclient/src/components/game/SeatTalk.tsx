import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type { Player } from '../../protocol/messages'
import { REACTIONS, toggleMuted, useMuted } from '../../lib/reactions'
import { useStore } from '../../state/store'

/**
 * The portrait as a button: yours offers six short phrases, another person's mutes theirs. Only where somebody can hear
 * it, so never against computers alone, and not while the portrait is a target.
 */
export function PortraitButton({ player, off }: { player: Player; off: boolean }) {
  const [open, setOpen] = useState(false)
  const heard = useStore((s) => !s.demo && !s.remote && !!s.game && !s.game.watching && !s.game.replay && !!s.game.state?.players.some((p) => !p.you && p.human))
  const muted = useMuted((s) => s.names.includes(player.name))
  const rpc = useStore((s) => s.rpc)
  const ref = useRef<HTMLButtonElement>(null)
  const menu = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    if (!open || !menu.current || !ref.current) return
    const r = ref.current.getBoundingClientRect()
    const { offsetWidth: w, offsetHeight: h } = menu.current
    menu.current.style.left = `${Math.max(8, Math.min(r.left, innerWidth - 8 - w))}px`
    // over a portrait at the foot of a phone, under any other
    menu.current.style.top = `${r.bottom + 6 + h > innerHeight - 8 ? Math.max(8, r.top - 6 - h) : r.bottom + 6}px`
    menu.current.querySelector<HTMLElement>('button')?.focus()
  }, [open])
  useEffect(() => {
    if (!open) return
    const away = (e: PointerEvent) => !menu.current?.contains(e.target as Node) && !ref.current?.contains(e.target as Node) && setOpen(false)
    const key = (e: KeyboardEvent) => e.key === 'Escape' && (e.stopPropagation(), setOpen(false), ref.current?.focus())
    document.addEventListener('pointerdown', away)
    window.addEventListener('keydown', key, { capture: true })
    return () => {
      document.removeEventListener('pointerdown', away)
      window.removeEventListener('keydown', key, { capture: true })
    }
  }, [open])
  if (off || !heard || (!player.you && !player.human)) return null
  const say = (code: number) => {
    setOpen(false)
    // a phrase too soon after the last is dropped, not explained
    void rpc('react', { gameId: useStore.getState().game?.gameId, code }).catch(() => undefined)
  }
  const label = player.you ? 'Say something from your seat' : `${player.name}: reactions`
  return (
    <>
      <button ref={ref} className={`pp-talk ${player.you ? '' : 'other'}`} title={label} aria-label={label} aria-haspopup="menu" aria-expanded={open} onClick={(e) => (e.stopPropagation(), setOpen(!open))} data-testid={player.you ? 'react' : 'mute'}>
        <svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true">
          <path d="M4 5h16v11H11l-5 4v-4H4z" fill="currentColor" />
          {muted && <path d="M3 3l18 18" stroke="#ff9587" strokeWidth="3" />}
        </svg>
      </button>
      {open &&
        createPortal(
          <div ref={menu} className="context-menu talk-menu" role="menu" aria-label={label} onClick={(e) => e.stopPropagation()} data-testid="talk-menu">
            {player.you ? (
              REACTIONS.map((text, code) => (
                <button key={text} role="menuitem" onClick={() => say(code)}>
                  {text}
                </button>
              ))
            ) : (
              <button role="menuitem" onClick={() => (toggleMuted(player.name), setOpen(false))}>
                {muted ? `Show ${player.name}’s reactions` : `Mute ${player.name}’s reactions`}
              </button>
            )}
          </div>,
          document.body,
        )}
    </>
  )
}

/** What players just said, popping from their portraits, over the flat board, the phone and the 3D table alike. */
export function Bubbles() {
  const said = useStore((s) => s.game?.reactions)
  const players = useStore((s) => s.game?.state?.players)
  if (!said?.length) return null
  return createPortal(
    said.map((r) => {
      const p = players?.find((o) => o.name === r.name)
      return p && <Bubble key={r.key} playerId={p.id} name={r.name} text={REACTIONS[r.code] ?? ''} />
    }),
    document.body,
  )
}

function Bubble({ playerId, name, text }: { playerId: string; name: string; text: string }) {
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const face = document.querySelector(`.player-panel[data-player-id="${CSS.escape(playerId)}"] .pp-avatar`)?.getBoundingClientRect()
    const el = ref.current
    if (!face || !el) return
    const left = Math.min(face.right + 8, innerWidth - el.offsetWidth - 8)
    el.style.left = `${left}px`
    el.style.top = `${Math.max(8, face.top + face.height / 2 - el.offsetHeight / 2)}px`
  }, [playerId])
  return (
    <div ref={ref} className="talk-bubble" role="status" data-testid="reaction">
      <span className="sr-only">{name}: </span>
      {text}
    </div>
  )
}

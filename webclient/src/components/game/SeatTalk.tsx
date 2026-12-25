import { useLayoutEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import type { Player } from '../../protocol/messages'
import { REACTIONS, useMuted } from '../../lib/reactions'
import { useStore } from '../../state/store'
import { MenuButton } from '../MenuButton'
import { PlayerMenu } from '../PlayerName'

/**
 * The portrait as a button: yours offers six short phrases, another person's mutes or reports them. Only where somebody can hear
 * it, so never against computers alone, and not while the portrait is a target.
 */
export function PortraitButton({ player, off }: { player: Player; off: boolean }) {
  const heard = useStore((s) => !s.demo && !s.remote && !!s.game && !s.game.watching && !s.game.replay && !!s.game.state?.players.some((p) => !p.you && p.human))
  const muted = useMuted((s) => s.names.includes(player.name))
  const rpc = useStore((s) => s.rpc)
  if (off || !heard || (!player.you && !player.human)) return null
  // a phrase too soon after the last is dropped, not explained
  const say = (code: number) => void rpc('react', { gameId: useStore.getState().game?.gameId, code }).catch(() => undefined)
  return (
    <MenuButton
      className={`pp-talk ${player.you ? '' : 'other'}`}
      label={player.you ? 'Say something from your seat' : `${player.name}: mute or report`}
      testId={player.you ? 'react' : 'mute'}
      face={
        <svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true">
          <path d="M4 5h16v11H11l-5 4v-4H4z" fill="currentColor" />
          {muted && <path d="M3 3l18 18" stroke="#ff9587" strokeWidth="3" />}
        </svg>
      }
    >
      {(close) =>
        player.you ? (
          REACTIONS.map((text, code) => (
            <button key={text} role="menuitem" onClick={() => (close(), say(code))}>
              {text}
            </button>
          ))
        ) : (
          <PlayerMenu name={player.name} close={close} />
        )
      }
    </MenuButton>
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
      return p && <Bubble key={r.key} playerId={p.id} name={r.name} text={r.text ?? REACTIONS[r.code] ?? ''} />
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

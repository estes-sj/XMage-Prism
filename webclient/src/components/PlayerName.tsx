import type { ReactNode } from 'react'
import { toggleMuted, useMuted } from '../lib/reactions'
import { reportPlayer } from '../lib/report'
import { useStore } from '../state/store'
import { MenuButton } from './MenuButton'

/** What you can do about another player: mute them for yourself, or report them to the people who run this server. */
export function PlayerMenu({ name, close }: { name: string; close: () => void }) {
  const muted = useMuted((s) => s.names.includes(name))
  const remote = useStore((s) => s.remote)
  return (
    <>
      <button role="menuitem" onClick={() => (close(), toggleMuted(name))}>
        {muted ? `Unmute ${name}` : `Mute ${name}`}
      </button>
      {!remote && (
        <button role="menuitem" onClick={() => (close(), void reportPlayer(name))}>
          Report {name}…
        </button>
      )}
    </>
  )
}

/** A name in the chat or the player list; another player's opens the menu above. */
export function PlayerName({ name, children }: { name: string; children: ReactNode }) {
  const plain = useStore((s) => s.demo || s.username === name)
  if (plain) return children
  return (
    <MenuButton className="player-name" label={`${name}: mute or report`} testId="player-name" face={children}>
      {(close) => <PlayerMenu name={name} close={close} />}
    </MenuButton>
  )
}

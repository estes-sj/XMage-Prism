import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useSettings } from '../../lib/useSettings'
import { useUi } from '../../lib/useUi'
import { useStore } from '../../state/store'
import { usePointing } from '../../lib/pointing'
import type { Settings } from '../../protocol/messages'
import { SavedBoards } from './SavedBoards'
import { TOUCH } from '../../lib/touch'
import { fitInView } from '../../lib/fitInView'
import { Modal } from './Modal'
import { NowPlaying, SongButtons } from '../NowPlaying'

/** by how many turns before this one */
const ROLLBACKS = ['To the start of this turn', 'To the start of the previous turn', 'This turn and the 2 before it', 'This turn and the 3 before it']

/** The original's right-click menu on a player panel: rollback, hand and sideboard, concede. Its mana switches and resets are in Settings, Game. */
export function GameMenu() {
  const [open, setOpen] = useState(false)
  const [saved, setSaved] = useState(false)
  const [back, setBack] = useState(0)
  // our own dialog, not window.confirm: a desktop shell or a blocked-dialogs tab shows nothing and answers no
  const [ask, setAsk] = useState<{ title: string; text: string; yes: string; danger?: boolean; run: () => void } | null>(null)
  // a load that went through (or failed) closes the dialog, the notice at the bottom says how it went
  const loadedAt = useStore((s) => s.notice?.at)
  useEffect(() => {
    if (loadedAt) setSaved(false)
  }, [loadedAt])
  const ref = useRef<HTMLDivElement>(null)
  const game = useStore((s) => s.game)
  const remote = useStore((s) => s.remote)
  const act = useStore((s) => s.playerAction)
  const apply = useStore((s) => s.applyEngineSettings)
  const concedeMatch = useStore((s) => s.concedeMatch)
  const stopWatching = useStore((s) => s.stopWatching)
  const engine = useSettings((s) => s.engine)
  const ui = useSettings((s) => s.ui)
  const setUi = useSettings((s) => s.setUi)
  const holding = useUi((s) => s.holdPriority)
  const setHolding = useUi((s) => s.setHoldPriority)
  const openZone = useUi((s) => s.openZone)
  const hiddenHands = useUi((s) => s.hiddenHands)
  const setHandHidden = useUi((s) => s.setHandHidden)

  useEffect(() => {
    if (!open) return
    const close = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false)
    const key = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('mousedown', close)
    window.addEventListener('keydown', key)
    return () => {
      window.removeEventListener('mousedown', close)
      window.removeEventListener('keydown', key)
    }
  }, [open])

  const state = game?.state
  if (!game || !state || game.replay) return null
  const watching = game.watching
  const others = state.players.filter((p) => !p.you)
  const send = (action: string, data?: string | number | null) => {
    setOpen(false)
    void act(action, data ?? null, true)
  }
  /** a toggle both changes the running game and is remembered for the next one */
  const toggle = (key: keyof Settings, on: string, off: string) => {
    const next = !engine[key]
    void apply({ ...engine, [key]: next })
    void act(next ? on : off, null, true)
  }
  const check = (label: string, on: boolean, change: () => void): ReactNode => (
    <button className="menu-item" role="checkbox" aria-checked={on} onClick={change}>
      <span className="menu-check">{on ? '✓' : ''}</span>
      {label}
    </button>
  )

  return (
    <div className="game-menu" ref={ref}>
      <button className="small" aria-haspopup="true" aria-expanded={open} onClick={() => setOpen(!open)} data-testid="game-menu-button">
        Game ▾
      </button>
      {/* on a phone the menu is a sheet over the table (phone.css): a tap beside it closes it and presses nothing below */}
      {open && <div className="menu-scrim" onClick={() => setOpen(false)} />}
      {open && (
        <div className="menu" ref={fitInView} role="group" aria-label="Game menu" data-testid="game-menu">
          {!watching && (
            <>
              {check('Hold priority', holding, () => {
                setHolding(!holding)
                void act(holding ? 'UNHOLD_PRIORITY' : 'HOLD_PRIORITY', null, true)
              })}
              {check('Sound', ui.sound, () => setUi({ sound: !ui.sound }))}
              <NowPlaying className="menu-sep" />
              <SongButtons />
              {TOUCH && document.fullscreenEnabled && check('Full screen', !!document.fullscreenElement, () => {
                setOpen(false)
                void (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {})
              })}
              <button className="menu-item" onClick={() => (setOpen(false), useStore.getState().markMoment())} data-testid="mark-moment">
                Mark this moment for the replay
              </button>
              <button className="menu-item" onClick={() => (setOpen(false), usePointing.setState({ once: true }))} data-testid="point-once">
                Point at a card, for everyone
              </button>
              <div className="menu-sep">Rollback, if every player agrees</div>
              <div className="menu-item menu-pick">
                <select value={back} onChange={(e) => setBack(Number(e.target.value))} aria-label="How far back">
                  {ROLLBACKS.map((label, turns) => (
                    <option key={turns} value={turns}>
                      {label}
                    </option>
                  ))}
                </select>
                <button className="small" onClick={() => send('ROLLBACK_TURNS', back)} data-testid="rollback">
                  Ask to go back
                </button>
              </div>
              {/* saved boards are kept by this server, not by another XMage server */}
              {!remote && (
                <button className="menu-item" onClick={() => (setOpen(false), setSaved(true))} data-testid="saved-boards-open">
                  Load a saved board, after a restart
                </button>
              )}
            </>
          )}
          <div className="menu-sep">Hands and sideboards</div>
          {!watching && check('Let others ask to see my hand', engine.allowRequestShowHand, () => toggle('allowRequestShowHand', 'PERMISSION_REQUESTS_ALLOWED_ON', 'PERMISSION_REQUESTS_ALLOWED_OFF'))}
          {!watching && (
            <button className="menu-item" onClick={() => send('REVOKE_PERMISSIONS_TO_SEE_HAND_CARDS')}>
              Take back everyone’s permission to see my hand
            </button>
          )}
          {others.map((p) =>
            hiddenHands.includes(p.name) ? (
              <button key={p.id} className="menu-item" onClick={() => (setOpen(false), setHandHidden(p.name, false))}>
                Look at {p.name}’s hand again
              </button>
            ) : (
              <button key={p.id} className="menu-item" onClick={() => send('REQUEST_PERMISSION_TO_SEE_HAND_CARDS', p.id)}>
                Ask to see {p.name}’s hand
              </button>
            ),
          )}
          {!watching && !remote && (
            <button
              className="menu-item"
              onClick={() => {
                setOpen(false)
                openZone({ playerId: state.players.find((p) => p.you)?.id ?? '', zone: 'deck' })
              }}
            >
              View my deck list
            </button>
          )}
          {state.players
            .filter((p) => (p.sideboard?.length ?? 0) > 0)
            .map((p) => (
              <button
                key={p.id}
                className="menu-item"
                onClick={() => {
                  setOpen(false)
                  openZone({ playerId: p.id, zone: 'sideboard' })
                }}
              >
                View {p.you ? 'my' : `${p.name}’s`} sideboard
              </button>
            ))}
          {/* always in sight at the foot of the menu, however short the screen */}
          <div className="menu-foot">
          {watching ? (
            <button className="menu-item danger" onClick={() => (setOpen(false), setAsk({ title: 'Stop watching', text: 'Stop watching this game?', yes: 'Stop watching', run: () => void stopWatching() }))}>
              Stop watching
            </button>
          ) : (
            <>
              <button className="menu-item danger" disabled={game.over} data-testid="concede" onClick={() => (setOpen(false), setAsk({ title: 'Concede this game?', text: 'You lose this game. If the match has more games, it goes on to the next one.', yes: 'Concede', danger: true, run: () => send('CONCEDE') }))}>
                Concede the game
              </button>
              <button className="menu-item danger" disabled={game.over} data-testid="concede-match" onClick={() => (setOpen(false), setAsk({ title: 'Concede the match?', text: 'You lose the match, and every game left in it.', yes: 'Concede the match', danger: true, run: () => void concedeMatch() }))}>
                Concede the match
              </button>
            </>
          )}
          </div>
        </div>
      )}
      {ask && (
        <Modal
          title={ask.title}
          onClose={() => setAsk(null)}
          testId="confirm-dialog"
          footer={
            <>
              <button onClick={() => setAsk(null)}>{ask.danger ? 'Keep playing' : 'Cancel'}</button>
              <button className={ask.danger ? 'danger' : 'primary'} data-testid="confirm-yes" onClick={() => (setAsk(null), ask.run())}>
                {ask.yes}
              </button>
            </>
          }
        >
          <p>{ask.text}</p>
        </Modal>
      )}
      {saved && <SavedBoards gameId={game.gameId} onClose={() => setSaved(false)} />}
    </div>
  )
}

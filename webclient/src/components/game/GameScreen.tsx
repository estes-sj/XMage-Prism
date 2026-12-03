import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { layoutBattlefield } from '../../layout/battlefield'
import { useElementSize } from '../../lib/useElementSize'
import { useSettings } from '../../lib/useSettings'
import { arenaUrl } from '../../lib/looks'
import { useStore } from '../../state/store'
import { Rich } from '../../lib/richText'
import { useDocsUrl } from '../../lib/useDocs'
import { useUi } from '../../lib/useUi'
import { Inspector } from '../Inspector'
import { ZoomOverlay } from '../ZoomOverlay'
import { COMPACT_ASPECT } from '../CardTile'
import { CameraIcon, GearIcon, HelpIcon } from '../icons'
import { saveScreenshot, screenshotName } from '../../lib/screenshot'
import { ArrowsOverlay } from './ArrowsOverlay'
import { FxOverlay } from './FxOverlay'
import { Battlefield, BASE_MAX_WIDTH, ROWS_GROWTH } from './Battlefield'
import { ReplayBar } from './ReplayBar'
import { GameMenu } from './GameMenu'
import { RequestDialogs } from './RequestDialogs'
import { SideboardDialog } from './SideboardDialog'
import { GameEndDialog } from './GameEndDialog'
import { Hand, HandWindow } from './Hand'
import { cardInteraction, combatSets, stepLabel } from './interaction'
import { LogPanel } from './LogPanel'
import { PhaseRail } from './PhaseRail'
import { PlayerPanel } from './PlayerPanel'
import { PromptBar } from './PromptBar'
import { PromptDialogs } from './PromptDialogs'
import { SettingsDialog } from './SettingsDialog'
import { ShortcutsHelp } from './ShortcutsHelp'
import { SkipBar } from './SkipBar'
import { StackPanel } from './StackPanel'
import { useGameKeys, useHoverTracking } from './useGameKeys'
import { AutoWindows, ZoneViewer } from './ZoneViewer'
import { CardRolls, ToyEditor } from './ToysUi'
import { seatOrder } from './table3d/seats'
import { NO_3D_TEXT, why3dUnavailable } from '../../lib/webgl'

// three.js is only downloaded by players who pick the 3D table
const Table3D = lazy(() => import('./table3d/Table3D'))

/** The whole game: both battlefields, the hand and prompt along the bottom, the card inspector, stack and log on the side. */
export function GameScreen() {
  const game = useStore((s) => s.game)
  const settingsOpen = useUi((s) => s.settingsOpen)
  const helpOpen = useUi((s) => s.helpOpen)
  const setSettingsOpen = useUi((s) => s.setSettingsOpen)
  const setHelpOpen = useUi((s) => s.setHelpOpen)
  const handWindow = useUi((s) => s.handWindow)
  const demo = useStore((s) => s.demo)
  const docs = useDocsUrl()
  const restartDemo = useStore((s) => s.restartDemo)
  const stopWatching = useStore((s) => s.stopWatching)
  const [handKey, setHandKey] = useState('')
  const hiddenHands = useUi((s) => s.hiddenHands)
  const logExpanded = useUi((s) => s.logExpanded)
  const setHandHidden = useUi((s) => s.setHandHidden)
  // a hand put away belongs to this game, the next game may have a player of the same name
  const gameId = game?.gameId
  useEffect(() => useUi.setState({ hiddenHands: [] }), [gameId])
  const [shooting, setShooting] = useState(false)
  const shoot = async () => {
    setShooting(true)
    try {
      await saveScreenshot(screenshotName(useStore.getState().game?.state?.turn))
    } catch (e) {
      useStore.setState({ error: `Could not save a screenshot: ${e instanceof Error ? e.message : String(e)}` })
    } finally {
      setShooting(false)
    }
  }
  const root = useRef<HTMLDivElement>(null)
  const tableRef = useRef<HTMLElement>(null)
  const tableSize = useElementSize(tableRef)
  const scale = useSettings((s) => s.ui.battlefieldScale)
  const shareRows = useSettings((s) => s.ui.shareRows)
  const boardRows = useSettings((s) => s.ui.boardRows)
  const compactCards = useSettings((s) => s.ui.cardStyle === 'compact')
  const arena = useSettings((s) => s.ui.arena)
  // the 3D table only where it can run well, the flat board otherwise
  const no3d = why3dUnavailable()
  const view = useSettings((s) => (s.ui.view === '3d' && !no3d ? '3d' : '2d'))
  const setUi = useSettings((s) => s.setUi)
  // counters pulse and arrows draw in only with the animations on (reduced motion is left to the CSS)
  const animate = useSettings((s) => s.ui.animations)

  useGameKeys()
  useHoverTracking()
  useOpenTargetZone()

  const state = game?.state ?? null
  const prompt = game?.prompt ?? null
  const step = state?.step ?? null
  const combat = useMemo(() => (state ? combatSets(state) : { attackers: new Set<string>(), blockers: new Set<string>() }), [state])

  // each seat gets height in proportion to what it needs at the largest card size, so a crowded board is not squeezed
  // into half the screen while the other half is empty
  const seatWeights = useMemo(() => {
    if (!state || tableSize.w === 0) return null
    const classicMax = Math.round(BASE_MAX_WIDTH * scale)
    const max = Math.round(classicMax * (boardRows ? ROWS_GROWTH : 1))
    const min = Math.max(40, Math.round(classicMax * 0.4))
    const me = state.players.find((p) => p.you) ?? state.players[0]
    const opponents = state.players.filter((p) => p !== me)
    // with several opponents they sit side by side in one row, each with a share of the width
    const side = opponents.length > 1
    const needOf = (p: typeof me, width: number) =>
      Math.max(layoutBattlefield(p.battlefield, { width: Math.max(220, width), height: 100000, top: p !== me, minCardWidth: min, maxCardWidth: max, shareRows, rows: boardRows, aspect: compactCards ? COMPACT_ASPECT : undefined }).contentHeight, 180)
    const mine = needOf(me, tableSize.w - 200)
    if (side) return [Math.max(...opponents.map((o) => needOf(o, (tableSize.w - 58) / opponents.length - 8))), mine]
    return [...opponents.map((o) => needOf(o, tableSize.w - 200)), mine]
  }, [state, tableSize.w, scale, shareRows, boardRows, compactCards])

  const mineInteraction = useCallback((card: Parameters<typeof cardInteraction>[1]) => cardInteraction(prompt, card, true, step), [prompt, step])
  const theirInteraction = useCallback((card: Parameters<typeof cardInteraction>[1]) => cardInteraction(prompt, card, false, step), [prompt, step])

  if (!game || !state) {
    return <div className="center muted">Starting the game…</div>
  }

  const otherHands = (state.otherHands ?? []).filter((h) => !hiddenHands.includes(h.name))
  // a spectator sees whichever hand was shared first; a player sees their own unless they pick an opponent's
  const shownHand = otherHands.find((h) => h.name === handKey) ?? (game.watching ? (otherHands[0] ?? null) : null)
  const me = state.players.find((p) => p.you) ?? state.players[0]
  const opponents = state.players.filter((p) => p !== me)
  const active = state.players.find((p) => p.id === state.activePlayerId)

  return (
    <div className={`game board ${animate ? 'fx-on' : ''}`} ref={root} data-testid="board">
      <header className="topbar">
        <div className="turn" data-testid="turn">
          Turn {state.turn}
          {active && <span className="muted"> · {active.name}</span>}
          <span className="muted step"> · {stepLabel(step)}</span>
          {state.dayNight && (
            <span className="tag" data-testid="day-night" title={state.dayNight === 'day' ? 'It is day' : 'It is night'}>
              {state.dayNight === 'day' ? 'Day' : 'Night'}
            </span>
          )}
        </div>
        <div className="spacer" />
        {demo && (
          <div className="demo-note" data-testid="demo-note">
            <span className="tag demo">Demo, offline</span>
            <span className="muted small-text" title="Costs are paid by tapping any untapped sources, colours are not checked. Activated abilities do nothing. The opponent takes empty turns and blocks with what it has. Only damage, destroy, +1/+1 counter and drain effects are understood.">
              A local stand-in plays this game, not the real rules. Refresh to start over.
            </span>
            <button className="small" onClick={restartDemo} data-testid="restart-demo-top">
              Restart
            </button>
          </div>
        )}
        {docs && (
          <a className="docs-link" href={docs} target="_blank" rel="noopener noreferrer" title="Open the documentation in a new tab" data-testid="docs-link">
            Documentation
          </a>
        )}
        <GameMenu />
        {no3d !== 'phone' && (
        <button
          className="icon-btn view-toggle"
          title={no3d ? NO_3D_TEXT[no3d] : view === '3d' ? 'Show the flat board' : 'Show the 3D table'}
          disabled={!!no3d}
          onClick={() => setUi({ view: view === '3d' ? '2d' : '3d' })}
          data-testid="view-toggle"
        >
          {view === '3d' ? '2D' : '3D'}
        </button>
        )}
        <button className="icon-btn" title="Save a picture of the screen" aria-label="Screenshot" disabled={shooting} onClick={() => void shoot()} data-testid="screenshot">
          <CameraIcon size={17} />
        </button>
        <button className="icon-btn" title="Keyboard (?)" onClick={() => setHelpOpen(!helpOpen)} aria-label="Keyboard shortcuts">
          <HelpIcon size={17} />
        </button>
        <button className="icon-btn" title="Settings" onClick={() => setSettingsOpen(!settingsOpen)} aria-label="Settings" data-testid="settings-button">
          <GearIcon size={17} />
        </button>
      </header>

      <div className="table-wrap" style={arena !== 'felt' ? { backgroundImage: `linear-gradient(#0b1210aa, #0b1210cc), url(${arenaUrl(arena)})` } : undefined}>
        {view === '3d' ? (
          <div className="table3d-wrap">
            <div className="panels3d">
              {[...seatOrder(state.players).slice(1), seatOrder(state.players)[0]].map((p) => (
                <PlayerPanel key={p.id} player={p} everyone={state.players} />
              ))}
            </div>
            <Suspense fallback={<div className="center muted">Setting up the table…</div>}>
              <Table3D />
            </Suspense>
          </div>
        ) : (
          <main className="table" ref={tableRef} style={seatWeights ? { gridTemplateRows: seatWeights.map((w, i) => `minmax(${seatFloor(i === seatWeights.length - 1, opponents.length > 1)}, ${Math.round(w)}fr)`).join(' ') } : undefined}>
            <div className={opponents.length > 1 ? 'opponents side' : 'opponents'} style={{ '--n': opponents.length } as CSSProperties}>
              {opponents.map((o) => (
                <section key={o.id} className="seat theirs" data-testid="seat-theirs">
                  <PlayerPanel player={o} everyone={state.players} />
                  <Battlefield player={o} top compact={opponents.length > 1} attackers={combat.attackers} blockers={combat.blockers} interaction={theirInteraction} />
                </section>
              ))}
            </div>
            <section className="seat mine" data-testid="seat-mine">
              <PlayerPanel player={me} everyone={state.players} />
              <Battlefield player={me} top={false} attackers={combat.attackers} blockers={combat.blockers} interaction={mineInteraction} />
            </section>
            <CardRolls />
          </main>
        )}
        <PhaseRail />
      </div>

      <aside className={logExpanded ? 'sidebar log-full' : 'sidebar'}>
        <Inspector />
        <StackPanel />
        <LogPanel />
      </aside>

      <footer className="dock">
        {otherHands.length > 0 && (
          <div className="hand-tabs" role="tablist" aria-label="Whose hand">
            {!game.watching && (
              <button role="tab" aria-selected={shownHand === null} className={shownHand === null ? 'on' : ''} onClick={() => setHandKey('')}>
                My hand
              </button>
            )}
            {otherHands.map((h) => (
              <span key={h.name} className="hand-tab">
                <button role="tab" aria-selected={shownHand === h} className={shownHand === h ? 'on' : ''} onClick={() => setHandKey(h.name)}>
                  {h.name}’s hand
                </button>
                <button
                  className="hand-tab-close"
                  title={`Stop looking at ${h.name}’s hand (the game menu shows it again)`}
                  aria-label={`Stop looking at ${h.name}’s hand`}
                  onClick={() => {
                    setHandHidden(h.name, true)
                    if (handKey === h.name) setHandKey('')
                  }}
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        )}
        {game.replay ? (
          <ReplayBar />
        ) : game.watching ? (
          <>
          <div className="dock-row">
            <div className="prompt waiting" data-testid="watching-bar">
              <div className="prompt-title">You are watching this game</div>
              <div className="prompt-sub">{game.info ? <Rich html={game.info} /> : ''}</div>
            </div>
            <button className="skip-btn concede" onClick={() => void stopWatching()} data-testid="stop-watching">
              <span className="skip-label">Stop watching</span>
            </button>
          </div>
          {shownHand && <Hand cards={shownHand.cards} interaction={() => null} />}
          </>
        ) : (
          <>
            <div className="dock-row">
              <PromptBar />
              <SkipBar />
            </div>
            <Hand cards={shownHand ? shownHand.cards : state.hand} interaction={shownHand ? () => null : mineInteraction} />
          </>
        )}
      </footer>

      {/* the 3D table draws its own arrows in the scene */}
      {view !== '3d' && <ArrowsOverlay root={root} />}
      {view !== '3d' && <FxOverlay />}
      <ZoomOverlay />
      <PromptDialogs />
      <ZoneViewer />
      {handWindow && !game.replay && <HandWindow cards={shownHand ? shownHand.cards : state.hand} interaction={shownHand || game.watching ? () => null : mineInteraction} />}
      <AutoWindows />
      <GameEndDialog />
      <RequestDialogs />
      <SideboardDialog />
      <ToyEditor />
      {settingsOpen && <SettingsDialog />}
      {helpOpen && <ShortcutsHelp />}
    </div>
  )
}

/** the least height of a seat: its player panel must fit (side by side opponents have a short one), unless the screen is short */
function seatFloor(mine: boolean, side: boolean): string {
  return mine || !side ? 'min(275px, 50%)' : 'min(140px, 30%)'
}

/**
 * Opens the graveyard or exile when a prompt's targets are only there (Return target creature card from your
 * graveyard): those cards are not on the table, so without this the prompt has nothing to click.
 */
function useOpenTargetZone() {
  const prompt = useStore((s) => s.game?.prompt)
  const openZone = useUi((s) => s.openZone)
  useEffect(() => {
    const state = prompt?.event.game
    const targets = prompt?.type === 'GAME_TARGET' && !prompt.event.cards?.length ? (prompt.event.targets ?? []) : []
    if (!state || targets.length === 0) return
    const onTable = (id: string) => state.hand.some((c) => c.id === id) || state.players.some((p) => p.id === id || p.battlefield.some((c) => c.id === id))
    if (targets.some(onTable)) return
    for (const p of state.players) {
      for (const zone of ['graveyard', 'exile'] as const) {
        if (p[zone].some((c) => targets.includes(c.id))) {
          openZone({ playerId: p.id, zone })
          return
        }
      }
    }
  }, [prompt, openZone])
}

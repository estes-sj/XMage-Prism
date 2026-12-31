import { useSeatLook } from '../../lib/seatLook'
import { Bubbles } from './SeatTalk'
import { Loading } from '../Loading'
import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { layoutBattlefield } from '../../layout/battlefield'
import { useElementSize } from '../../lib/useElementSize'
import { useSettings } from '../../lib/useSettings'
import { arenaUrl, isRoom } from '../../lib/looks'
import { useTableArena, useTellBackground } from '../../lib/tableArena'
import { LiveArena, roomFiles } from './arena/LiveArena'
import { RoomVeil } from './arena/RoomVeil'
import { paintingOf } from './fx/entrance'
import { useStore } from '../../state/store'
import { Rich } from '../../lib/richText'
import { useDocsUrl } from '../../lib/useDocs'
import { useUi } from '../../lib/useUi'
import { CardPreview } from '../CardPreview'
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
import { GameIntro } from './GameIntro'
import { Hand, HandWindow } from './Hand'
import { placedAs, usePaying } from '../../lib/autoTap'
import { cardInteraction, combatSets, stepLabel } from './interaction'
import { LogPanel } from './LogPanel'
import { useFoilLight } from '../../lib/foil'
import { seasonOf } from '../../lib/season'
import { RecapLine } from './RecapLine'
import { SongButtons } from '../NowPlaying'
import { SoundButton } from './SoundButton'
import { PhaseRail } from './PhaseRail'
import { ForgeDefs } from './forge'
import { PlayerPanel } from './PlayerPanel'
import { PromptBar } from './PromptBar'
import { PromptDialogs } from './PromptDialogs'
import { SettingsDialog } from './SettingsDialog'
import { ShortcutsHelp } from './ShortcutsHelp'
import { SkipBar } from './SkipBar'
import { StackPanel } from './StackPanel'
import { useChain } from './useChain'
import { useGameKeys, useHoverTracking, useTouchZoom } from './useGameKeys'
import { AutoWindows, BoardList, ZoneViewer } from './ZoneViewer'
import { CardRolls, ToyEditor } from './ToysUi'
import { seatOrder } from './table3d/seats'
import { useFine } from './table3d/useFine'
import { TurnStrip } from './TurnStrip'
import { TableNews, TurnBanner } from './TurnBanner'
import { CombatSummary } from './CombatSummary'
import { useDroppedAttacker } from './declare'
import { useSeatColor } from '../../lib/seats'
import { TableSeats } from './TableSeats'
import { focusedBoard } from '../../lib/boardFocus'
import { useBoardGlide } from '../../lib/boardGlide'
import { SplitBar, splitRows } from './SplitBar'
import type { Player } from '../../protocol/messages'
import { why3dUnavailable } from '../../lib/webgl'
import { CrashCard, ErrorBoundary } from '../ErrorBoundary'
import { PuzzleCoach } from './PuzzleCoach'
import { GameLoad } from './GameLoad'
import { CombatCall } from './CombatCall'
import { LayoutSelect, ViewToggle } from './LayoutSelect'
import { RoomAsk } from './RoomAsk'
import { usePuzzle } from '../../lib/puzzle'
import { FloatingStack, LogIcon, LogSheet, PhoneTable } from './PhoneTable'
import { Opening, openingKind } from './Opening'
import { useNarrowScreen, useShortScreen, useUprightPhone } from '../../lib/useShortScreen'

// three.js is only downloaded by players who pick the 3D table; a failed download is tried once more before giving up
const Table3D = lazy(() => import('./table3d/Table3D').catch(() => new Promise((r) => setTimeout(r, 1500)).then(() => import('./table3d/Table3D'))))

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
  // a window of the last game would lie over the first question of the new one
  useEffect(() => useUi.setState({ hiddenHands: [], handWindow: 0, zone: null }), [gameId])
  const [shooting, setShooting] = useState(false)
  const [boardList, setBoardList] = useState(false)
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
  const split = useSettings((s) => s.ui.boardSplit)
  const handScale = useSettings((s) => s.ui.handScale)
  const shareRows = useSettings((s) => s.ui.rowSharing)
  const boardRows = useSettings((s) => s.ui.boardRows)
  const artifactsWithLands = useSettings((s) => s.ui.artifactRow)
  const compactCards = useSettings((s) => s.ui.cardLook === 'compact')
  const boardLayout = useSettings((s) => s.ui.boardLayout)
  const followActive = useSettings((s) => s.ui.followActive)
  const focusPick = useUi((s) => s.focusPick)
  const focusLast = useUi((s) => s.focusLast)
  const setFocusPick = useUi((s) => s.setFocusPick)
  const arena = useTableArena()
  // the room is behind the whole screen, and the panels are glass in it
  const inRoom = isRoom(arena)
  useLayoutEffect(() => {
    document.documentElement.classList.toggle('room-behind', inRoom)
    return () => document.documentElement.classList.remove('room-behind')
  }, [inRoom])
  // the 3D table only where it can run well, the flat board otherwise
  const no3d = why3dUnavailable()
  const view = useSettings((s) => (s.ui.view === '3d' && !no3d ? '3d' : '2d'))
  useTellBackground(arena, view === '3d' ? '3D' : '2D')
  const setUi = useSettings((s) => s.setUi)
  const fine = useFine() && view === '3d'
  const panel3d = useUi((s) => s.panel3d)
  // a phone gets its own table (PhoneTable), sideways or upright; the 3D table, where it runs, keeps the full screen
  const upright = useUprightPhone()
  const narrow = useNarrowScreen()
  const [log, setLog] = useState(false)
  const short = useShortScreen()
  const phone = (short || upright || boardLayout === 'compact') && view === '2d'
  // counters pulse and arrows draw in only with the animations on (reduced motion is left to the CSS)
  const animate = useSettings((s) => s.ui.animations)
  const handView = useSettings((s) => s.ui.handView)
  const handOpen = useUi((s) => s.handOpen)
  const handLift = useUi((s) => s.handLift)
  // Escape lowers the raised hand also when it was raised by pointing, with the keyboard focus elsewhere
  useEffect(() => {
    if (!handOpen) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && useUi.setState({ handOpen: false })
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [handOpen])

  // the Focus layout remembers the board it showed, to stay there when nothing says otherwise
  const liveState = game?.state ?? null
  useEffect(() => {
    if (!liveState || (boardLayout !== 'focus' && !phone)) return
    const shown = focusedBoard(liveState, focusPick, followActive, focusLast)
    if (shown && shown !== 'all' && shown !== focusLast) useUi.setState({ focusLast: shown })
  }, [liveState, boardLayout, focusPick, followActive, focusLast, phone])
  useEffect(() => useUi.setState({ focusPick: null, focusLast: null }), [gameId])

  const showTips = useSettings((s) => s.ui.tips)
  const puzzle = usePuzzle((s) => !!s.now)
  const [tipRead, setTipRead] = useState<string | null>(null)
  const season = useSettings((s) => (s.ui.seasonal ? seasonOf() : ''))
  const seatColor = useSeatColor()
  const seatLook = useSeatLook()
  useGameKeys()
  useFoilLight()
  useChain()
  useHoverTracking()
  useTouchZoom()
  useOpenTargetZone()
  useDroppedAttacker()
  useBoardGlide(root)

  const state = game?.state ?? null
  // the commanders' paintings are fetched before anybody casts one
  const highDetail = useSettings((s) => s.ui.highDetail)
  // the room is fetched while the loading screen stands, not under the opening animation
  const early = highDetail && inRoom && !!game
  useEffect(() => {
    if (!early || phone) return
    if (view === '2d') void roomFiles(arena).catch(() => {})
    else void Promise.all([import('./table3d/Table3D'), import('./table3d/solid')]).then(([, { loadRoom }]) => loadRoom(arena), () => {})
  }, [early, arena, view, phone])
  useEffect(() => {
    if (highDetail) for (const p of state?.players ?? []) for (const c of p.command) if (c.commander) void paintingOf(c)
  }, [highDetail, state?.players])
  const prompt = game?.prompt ?? null
  const step = state?.step ?? null
  const combat = useMemo(() => (state ? combatSets(state) : { attackers: new Set<string>(), blockers: new Set<string>() }), [state])

  // each seat gets height in proportion to what it needs at the largest card size, so a crowded board is not squeezed
  // into half the screen while the other half is empty
  const heldTaps = usePaying((s) => s.held)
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
      Math.max(layoutBattlefield(placedAs(p.battlefield, heldTaps), { width: Math.max(220, width), height: 100000, top: p !== me, minCardWidth: min, maxCardWidth: max, shareRows, rows: boardRows, artifactsWithLands, aspect: compactCards ? COMPACT_ASPECT : undefined }).contentHeight, 180)
    const mine = needOf(me, tableSize.w - 200)
    if (side) return [Math.max(...opponents.map((o) => needOf(o, (tableSize.w - 58) / opponents.length - 8))), mine]
    return [...opponents.map((o) => needOf(o, tableSize.w - 200)), mine]
  }, [state, heldTaps, tableSize.w, scale, shareRows, boardRows, artifactsWithLands, compactCards])

  // the rows change only once the boards have stayed put for a moment: a creature blinked out and back, or a token made
  // and sacrificed, would otherwise resize every board in the row and back again
  const [rowWeights, setRowWeights] = useState(seatWeights)
  useEffect(() => {
    if (!seatWeights || !rowWeights || seatWeights.length !== rowWeights.length) return setRowWeights(seatWeights)
    const t = setTimeout(() => setRowWeights(seatWeights), 1500)
    return () => clearTimeout(t)
  }, [seatWeights])

  // after an answer the rings of that question stay, not clickable, until the next question comes: they do not blink off
  const answered = !prompt && !game?.over ? (game?.answered ?? null) : null
  const [holding, setHolding] = useState(false)
  useLayoutEffect(() => {
    setHolding(!!answered)
    if (!answered) return
    const t = setTimeout(() => setHolding(false), 700)
    return () => clearTimeout(t)
  }, [answered])
  const held = holding ? answered : null
  const interact = useCallback(
    (card: Parameters<typeof cardInteraction>[1], mine: boolean) => {
      const i = cardInteraction(prompt ?? held, card, mine, step)
      return i && !prompt ? { ...i, uuid: '' } : i
    },
    [prompt, held, step],
  )
  const mineInteraction = useCallback((card: Parameters<typeof cardInteraction>[1]) => interact(card, true), [interact])
  const theirInteraction = useCallback((card: Parameters<typeof cardInteraction>[1]) => interact(card, false), [interact])

  // a game that starts shows a tip while it loads, and holds the table back until there was time to read it
  const tips = showTips && !!game?.intro && !puzzle
  const reading = tips && !!state && state.turn <= 1 && !game.over && tipRead !== game.gameId
  if (!game || !state || reading) {
    return <GameLoad ready={reading} onRead={tips ? () => setTipRead(game.gameId) : undefined} />
  }

  const otherHands = (state.otherHands ?? []).filter((h) => !hiddenHands.includes(h.name))
  // a spectator sees whichever hand was shared first; a player sees their own unless they pick an opponent's
  const shownHand = otherHands.find((h) => h.name === handKey) ?? (game.watching ? (otherHands[0] ?? null) : null)
  const me = state.players.find((p) => p.you) ?? state.players[0]
  const opponents = state.players.filter((p) => p !== me)
  const active = state.players.find((p) => p.id === state.activePlayerId)
  // the high-detail table holds your hand itself; the bar below shows it to the keyboard and to screen readers
  const fan = fine && !narrow && !game.watching && !game.replay && !shownHand
  // floating mana is paid from your panel, so it opens by itself while there is some
  const floating = Object.values(me.mana).some((v) => typeof v === 'number' && v > 0)

  // the board layout: with one opponent, Focus and Arena are the same board
  const layout = opponents.length <= 1 && boardLayout === 'focus' ? 'arena' : boardLayout
  const focusId = layout === 'focus' ? focusedBoard(state, focusPick, followActive, focusLast) : null
  const inFront = focusId && focusId !== 'all' ? (opponents.find((o) => o.id === focusId) ?? null) : null
  // a question that asks for a card on a board folded into a panel shows every board until it is answered
  const targets = prompt?.event.targets ?? []
  const asksHidden = !!inFront && targets.length > 0 && opponents.some((o) => o !== inFront && o.battlefield.some((c) => targets.includes(c.id)))
  const focusedOpp = asksHidden ? null : inFront
  // the board in front sits in the middle, the others as panels on either side, in turn order
  const others = focusedOpp ? opponents.filter((o) => o !== focusedOpp) : []
  const allBoards = layout === 'focus' && !focusedOpp
  const focusSides = { left: others.slice(0, Math.ceil(others.length / 2)), right: others.slice(Math.ceil(others.length / 2)) }
  const pick = (id: string) => setFocusPick({ id, turn: state.turn })
  const phoneFocus = phone && opponents.length > 1 ? focusedBoard(state, focusPick, followActive, focusLast) : null
  const phoneFront = phoneFocus && phoneFocus !== 'all' && !(targets.length > 0 && opponents.some((o) => o.id !== phoneFocus && o.battlefield.some((c) => targets.includes(c.id)))) ? (opponents.find((o) => o.id === phoneFocus) ?? null) : null
  /** the active seat's board is framed, with a tab that says whose turn it is */
  const seatFrame = (p: Player) => ({
    style: { '--seat': seatColor(p.id), ...seatLook(p).css } as CSSProperties,
    'data-mat': seatLook(p).look.mat || undefined,
    'data-turn': p.active && !p.left ? (p.you ? 'Your turn' : `${p.name}’s turn`) : undefined,
    'data-left': p.left || undefined,
  })
  /** a name in the turn order strip: in Focus its board comes to the front, otherwise its panel is pointed out */
  const showSeat = (p: Player) => {
    if (layout === 'focus' && view === '2d' && !p.you) return pick(p.id)
    if (fine) return useUi.setState({ panel3d: panel3d === p.id ? null : p.id })
    const panel = root.current?.querySelector<HTMLElement>(`.player-panel[data-player-id="${CSS.escape(p.id)}"]`)
    panel?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    panel?.animate([{ boxShadow: `inset 0 0 0 3px var(--acc-hi), 0 0 22px var(--acc-hi)` }, { boxShadow: 'inset 0 0 0 3px transparent, 0 0 0 transparent' }], { duration: 1100, easing: 'ease-in' })
  }
  // two rows, the opponents' and yours, with a line between them to drag
  const splittable = layout === 'arena' || layout === 'focus'
  const theirSeat = (o: Player, side: boolean) => (
    <section key={o.id} className="seat theirs" data-testid="seat-theirs" {...seatFrame(o)}>
      <PlayerPanel player={o} everyone={state.players} focus={layout !== 'focus' ? undefined : allBoards ? { on: false, toggle: () => pick(o.id) } : { on: true, toggle: () => pick('all') }} />
      <Battlefield player={o} top compact={side} fill={splittable && split > 0} attackers={combat.attackers} blockers={combat.blockers} interaction={theirInteraction} />
    </section>
  )
  const miniSeat = (o: Player) => (
    <section key={o.id} className="seat theirs mini" data-testid="seat-mini" {...seatFrame(o)}>
      <PlayerPanel player={o} everyone={state.players} focus={{ on: false, toggle: () => pick(o.id) }} />
    </section>
  )
  const rowsStyle = split && splittable ? splitRows(split) : rowWeights ? { gridTemplateRows: rowWeights.map((w, i) => `minmax(${seatFloor(i === rowWeights.length - 1, (layout === 'arena' || allBoards) && opponents.length > 1)}, ${Math.round(w)}fr)`).join(' ') } : undefined

  // a flat background fills the screen in the same way, on the flat board; the Compact one has no other place for it
  const inFlat = !inRoom && arena !== 'felt' && (phone || (highDetail && view !== '3d'))

  return (
    <div className={`game board ${phone ? 'phone' : ''} ${animate ? 'fx-on' : ''} ${handView === 'large' ? 'hand-large' : ''} ${game.watching && !shownHand ? 'no-hand' : ''} ${fan ? 'no-hand hand3d' : ''} ${inRoom ? 'in-room' : inFlat ? 'in-flat' : ''}`} style={{ '--hand-scale': handScale, ...(inFlat && { backgroundImage: `linear-gradient(#0b1210aa, #0b1210cc), url(${arenaUrl(arena)})` }) } as CSSProperties} ref={root} data-testid="board" data-seats={state.players.length} data-room={inRoom ? arena : undefined} data-night={state.dayNight === 'night' || undefined}>
      {inRoom && (view !== '3d' || phone) && <LiveArena dim={0.67} still={phone} />}
      <ForgeDefs />
      <Bubbles />
      <RoomAsk />
      <RoomVeil />
      {phone ? (
        <PhoneTable
          me={me}
          opponents={opponents}
          everyone={state.players}
          combat={combat}
          mine={mineInteraction}
          theirs={theirInteraction}
          hand={shownHand ? shownHand.cards : game.watching ? [] : state.hand}
          handInteraction={shownHand || game.watching ? () => null : mineInteraction}
          front={phoneFront}
          pick={pick}
          desk={!short && !upright}
        />
      ) : (
      <>
      <header className="topbar">
        <div className="turn" data-testid="turn">
          Turn {state.turn}
          {/* the strip beside it shows whose turn it is, this says it to a screen reader */}
          {active && <span className="sr-only"> · {active.name}</span>}
          <span className="muted step"> · {active ? stepLabel(step) : 'Opening hands'}</span>
          {state.dayNight && (
            <span className="tag" data-testid="day-night" title={state.dayNight === 'day' ? 'It is day' : 'It is night'}>
              {state.dayNight === 'day' ? 'Day' : 'Night'}
            </span>
          )}
        </div>
        <div className="spacer" />
        <TurnStrip players={state.players} activeId={state.activePlayerId} onPick={showSeat} />
        <div className="spacer" />
        {demo && (
          <div className="demo-note" data-testid="demo-note">
            <span className="tag demo">Demo, offline</span>
            <span className="muted small-text" title="Costs are paid by tapping any untapped sources, colors are not checked. Activated abilities do nothing. The opponent takes empty turns and blocks with what it has. Only damage, destroy, +1/+1 counter and drain effects are understood.">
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
        {view === '2d' && opponents.length > 0 && <LayoutSelect />}
        <ViewToggle />
        {view === '3d' && (
          <button className="icon-btn" title="List the permanents for the keyboard" aria-expanded={boardList} onClick={() => setBoardList(!boardList)} data-testid="board-list-button">
            Board
          </button>
        )}
        {narrow && (
          <button className="icon-btn" title="Log and chat" aria-label="Log and chat" aria-expanded={log} onClick={() => setLog(!log)} data-testid="ph-log">
            <LogIcon />
          </button>
        )}
        <SongButtons />
        <SoundButton />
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

      <div className="table-wrap" data-season={season || undefined} style={arena !== 'felt' && !inRoom && !inFlat ? { backgroundImage: `linear-gradient(#0b1210aa, #0b1210cc), url(${arenaUrl(arena)})` } : undefined}>
        {view === '3d' ? (
          <div className={`table3d-wrap ${fine ? 'folded' : ''}`}>
            <div className="panels3d">
              {[...seatOrder(state.players).slice(1), seatOrder(state.players)[0]].map((p) => (
                <div key={p.id} className={panel3d === 'all' || panel3d === p.id || (p.you && floating) ? 'open' : ''}>
                  <PlayerPanel player={p} everyone={state.players} />
                </div>
              ))}
            </div>
            <ErrorBoundary
              fallback={(error) => (
                <CrashCard title="The 3D table could not load" text="Its files did not arrive, or the graphics card stopped drawing it. The game itself is fine and still running." error={error}>
                  <button className="primary" onClick={() => setUi({ view: '2d' })}>
                    Use the flat board
                  </button>
                  <button onClick={() => location.reload()}>Reload the page</button>
                </CrashCard>
              )}
            >
              <Suspense fallback={<Loading label="Setting up the 3D table" delay />}>
                <Table3D fan={fan} />
              </Suspense>
            </ErrorBoundary>
          </div>
        ) : (
          <main
            className={`table layout-${layout} ${layout === 'table' && opponents.length > 1 ? 'sides' : ''}`}
            ref={tableRef}
            style={layout === 'grid' ? { gridTemplateColumns: `repeat(${opponents.length < 2 ? 1 : 2}, minmax(0, 1fr))` } : layout === 'table' ? undefined : rowsStyle}
          >
            {layout === 'grid' ? (
              <div className="opponents side grid-seats">{opponents.map((o) => theirSeat(o, true))}</div>
            ) : layout === 'table' ? (
              <TableSeats opponents={opponents} seat={(o) => theirSeat(o, true)} state={state} />
            ) : layout === 'focus' && focusedOpp ? (
              <div className="opponents focus-seats">
                <div className="focus-side">{focusSides.left.map((o) => miniSeat(o))}</div>
                {theirSeat(focusedOpp, false)}
                <div className="focus-side">{focusSides.right.map((o) => miniSeat(o))}</div>
              </div>
            ) : (
              <div className={opponents.length > 1 ? 'opponents side' : 'opponents'} style={{ '--n': opponents.length } as CSSProperties}>
                {opponents.map((o) => theirSeat(o, opponents.length > 1))}
              </div>
            )}
            <section className="seat mine" data-testid="seat-mine" {...seatFrame(me)}>
              {splittable && <SplitBar />}
              <PlayerPanel player={me} everyone={state.players} />
              <Battlefield player={me} top={false} fill={splittable && split > 0} attackers={combat.attackers} blockers={combat.blockers} interaction={mineInteraction} />
            </section>
            <CardRolls />
          </main>
        )}
        <PhaseRail />
        <TurnBanner />
        <CombatCall />
        <Opening />
        {!phone && !narrow && <PromptDialogs />}
      </div>

      {narrow ? (
        // the phone table's pieces, with its styles
        <div className="phone narrow-side">{log && <LogSheet close={() => setLog(false)} />}</div>
      ) : (
        <aside className={logExpanded ? 'sidebar log-full' : 'sidebar'}>
          <CombatSummary />
          <StackPanel />
          <LogPanel dock />
        </aside>
      )}

      <footer
        className={`dock ${handOpen ? 'hand-open' : ''}`}
        style={handOpen ? ({ '--lift': `${handLift}px` } as CSSProperties) : undefined}
        // the open hand and the action bar above it are one panel: leaving both, or the keyboard leaving them, lowers it
        onPointerLeave={() => handOpen && useUi.setState({ handOpen: false })}
        onBlur={(e) => handOpen && !e.currentTarget.contains(e.relatedTarget as Node | null) && useUi.setState({ handOpen: false })}
      >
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
        {narrow && (
          // under the skip buttons, where it covers no player
          <div className="phone narrow-side">
            <FloatingStack />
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
              {/* nothing to skip before the first turn */}
              {!openingKind(prompt) && <SkipBar />}
            </div>
            <Hand cards={shownHand ? shownHand.cards : state.hand} interaction={shownHand ? () => null : mineInteraction} owner={me} />
          </>
        )}
      </footer>
      </>
      )}

      {/* the 3D table draws its own arrows in the scene */}
      {view !== '3d' && <ArrowsOverlay root={root} />}
      <FxOverlay flat={view !== '3d'} />
      <RecapLine />
      <ZoomOverlay />
      <CardPreview />
      {(phone || narrow) && <PromptDialogs sheet />}
      <ZoneViewer />
      {view === '3d' && boardList && <BoardList onClose={() => setBoardList(false)} />}
      {handWindow > 0 && !game.replay && <HandWindow key={handWindow} cards={shownHand ? shownHand.cards : state.hand} interaction={shownHand || game.watching ? () => null : mineInteraction} />}
      <AutoWindows />
      <TableNews />
      <GameEndDialog />
      <GameIntro />
      <PuzzleCoach />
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

import { useAdvice } from '../../lib/detailAdvice'
import { TablePreview } from './TablePreview'
import { ArenaPick } from './ArenaPick'
import { frameId, useFrames } from '../../lib/frames'
import { askForTilt } from '../../lib/foil'
import { SeatFrame } from '../SeatFrame'
import { matUrl, SEAT_ART, sleeveUrl } from '../../lib/seatArt'
import { useState } from 'react'
import { DEFAULT_ENGINE, DEFAULT_UI, useSettings, type BoardLayout, type CardLook, type HandView } from '../../lib/useSettings'
import { BOARD_LAYOUTS } from '../../lib/boardFocus'
import { useStore } from '../../state/store'
import type { Settings, StepStops } from '../../protocol/messages'
import { play, playKey } from '../../lib/sounds'
import { NowPlaying } from '../NowPlaying'
import { NO_3D_TEXT, why3dUnavailable } from '../../lib/webgl'
import { AVATAR_IDS, THEMES, avatarFor, avatarUrl } from '../../lib/looks'
import { canNotify, canVibrate } from '../../lib/alerts'
import { useReducedMotion } from '../../lib/useReducedMotion'
import { usePeek, useShortScreen, useUprightPhone } from '../../lib/useShortScreen'

/*
 * The parts of Settings, each a column of choices that saves as it changes. The Settings dialog shows them as tabs
 * and the first-time setup reuses them as its steps.
 */

const ROWS: { key: keyof StepStops; label: string }[] = [
  { key: 'upkeep', label: 'Upkeep' },
  { key: 'draw', label: 'Draw' },
  { key: 'main1', label: 'Precombat main' },
  { key: 'beforeCombat', label: 'Beginning of combat' },
  { key: 'endOfCombat', label: 'End of combat' },
  { key: 'main2', label: 'Postcombat main' },
  { key: 'endOfTurn', label: 'End step' },
]

function LayoutSchematic({ id }: { id: BoardLayout }) {
  return (
    <div className={`schem ${id}`} aria-hidden>
      {id === 'focus' && (<><i /><i className="big" /><i /><i className="me" /></>)}
      {id === 'grid' && (<><i /><i /><i /><i className="me" /></>)}
      {id === 'arena' && (<><i /><i /><i /><i className="me" /></>)}
      {id === 'compact' && (<><i className="strip" /><i /><i className="me" /><i className="strip" /></>)}
      {id === 'table' && (<><i className="seat-n" /><i className="seat-w" /><i className="seat-e" /><i className="dial" /><i className="me" /></>)}
    </div>
  )
}

const CARD_STYLES: { id: CardLook; name: string }[] = [
  { id: 'auto', name: 'Art tiles when crowded' },
  { id: 'full', name: 'Whole cards' },
  { id: 'compact', name: 'Art tiles' },
]

const ANIM_SPEEDS = [
  { speed: 0.5, name: 'Slow' },
  { speed: 1, name: 'Normal' },
  { speed: 1.5, name: 'Fast' },
]

const TEXT_SIZES = [
  { size: 1, name: 'Normal' },
  { size: 1.15, name: 'Large' },
  { size: 1.3, name: 'Largest' },
]

export const ALL_ON: StepStops = { upkeep: true, draw: true, main1: true, beforeCombat: true, endOfCombat: true, main2: true, endOfTurn: true }
export const MAINS: StepStops = { upkeep: false, draw: false, main1: true, beforeCombat: false, endOfCombat: false, main2: true, endOfTurn: false }
export const NONE: StepStops = { upkeep: false, draw: false, main1: false, beforeCombat: false, endOfCombat: false, main2: false, endOfTurn: false }

/** the engine's settings, saved on the server, and the helpers that change them */
function useEngine() {
  const engine = useSettings((s) => s.engine)
  const apply = useStore((s) => s.applyEngineSettings)
  const set = (patch: Partial<Settings>) => void apply({ ...engine, ...patch })
  const toggle = (key: keyof Settings) => set({ [key]: !engine[key] } as Partial<Settings>)
  const check = (key: keyof Settings, label: string, hint?: string) => (
    <label className="check-row">
      <input type="checkbox" checked={engine[key] as boolean} onChange={() => toggle(key)} />
      <span>
        {label}
        {hint && <small>{hint}</small>}
      </span>
    </label>
  )
  const preset = (yours: StepStops, theirs: StepStops, flags: boolean) =>
    void apply({
      ...engine,
      stops: { ...engine.stops, yourTurn: yours, opponentTurn: theirs, declareAttackers: flags, blockersWithAnyPermanents: flags, allMainPhases: flags, allEndPhases: flags, newStackObjects: flags },
    })
  return { engine, apply, set, check, preset }
}

/** The board games on this screen use now: a phone has its own, whatever is picked. */
function useShown(): 'flat' | '3d' | 'phone' {
  const wants3d = useSettings((s) => s.ui.view === '3d')
  const short = useShortScreen()
  const upright = useUprightPhone()
  return wants3d && !why3dUnavailable() ? '3d' : short || upright ? 'phone' : 'flat'
}

/** High detail graphics are drawn: they need full movement. */
const useHigh = () => useSettings((s) => s.ui.highDetail && s.ui.animations && !s.ui.calm)

/** The flat board or the 3D table, and which screens can show them. */
function ViewPick() {
  const setUi = useSettings((s) => s.setUi)
  const shown = useShown()
  const no3d = why3dUnavailable()
  const views = [
    { id: '2d', name: 'Flat board (2D)', hint: shown === 'phone' ? 'In the Compact layout' : 'Works everywhere, with five layouts', art: shown === 'phone' ? 'compact' : 'arena', on: shown !== '3d' },
    { id: '3d', name: 'Table (3D)', hint: 'Seats round a table you can turn', art: 'table', on: shown === '3d' },
  ] as const
  return (
    <div className="pick-field">
      <span>Game view</span>
      <div className="layout-picks views">
        {views.map((v) => (
          <button key={v.id} className={`arena-opt layout-pick ${v.on ? 'on' : ''}`} aria-pressed={v.on} disabled={v.id === '3d' && !!no3d} onClick={() => setUi({ view: v.id })} data-testid={`view-${v.id}`}>
            <LayoutSchematic id={v.art} />
            <b>{v.name}</b>
            <small>{v.hint}</small>
          </button>
        ))}
      </div>
      <p className="muted small-text" data-testid="view-note">
        {shown === 'phone'
          ? 'On a phone, games use the Compact layout: one opponent at a time, your hand as a fan. The 3D table needs a larger screen, such as a desktop.'
          : no3d
            ? `${NO_3D_TEXT[no3d]}.`
            : 'The 3D table needs a wide screen and a graphics card. Phones always use the flat board’s Compact layout.'}
      </p>
    </div>
  )
}

/** Regular or High detail graphics, with what suits this device. */
function GraphicsPick() {
  const showFps = useSettings((s) => s.ui.showFps)
  const setUi = useSettings((s) => s.setUi)
  const high = useHigh()
  const advice = useAdvice()
  return (
    <div className="pick-field">
      <span>Graphics</span>
      <div className="row wrap" role="group" aria-label="Graphics">
        <button className={`small ${high ? '' : 'on'}`} aria-pressed={!high} onClick={() => setUi({ highDetail: false })} data-testid="graphics-regular">Regular</button>
        <button className={`small ${high ? 'on' : ''}`} aria-pressed={high} onClick={() => setUi({ highDetail: true, animations: true, calm: false })} data-testid="graphics-high">High detail</button>
      </div>
      <p className="muted small-text">{high ? 'Real light and smoke, and rooms that live, on the flat board and the 3D table. Needs a good graphics card.' : 'Runs well everywhere. Rooms are still pictures, and the 3D table stands on a plain background.'}</p>
      {advice && <p className="small-text" data-testid="detail-advice"><b>Best for this device: {advice.high ? 'High detail' : 'Regular'}.</b> {advice.why}</p>}
      {high && (
        <label className="check-row">
          <input type="checkbox" checked={showFps} onChange={() => setUi({ showFps: !showFps })} data-testid="show-fps" />
          <span>
            Show the speed in games
            <small>Pictures per second and your graphics card, over the board. Above 50 is smooth.</small>
          </span>
        </label>
      )}
    </div>
  )
}

/** How your hand sits at the bottom of the table. */
function HandViewPick() {
  const ui = useSettings((s) => s.ui)
  const setUi = useSettings((s) => s.setUi)
  const roomy = usePeek()
  const fan3d = useHandFan3d()
  return (
    <>
          <label className="slider">
            <span>Hand view</span>
            <select value={ui.handView} disabled={!roomy || fan3d} onChange={(e) => setUi({ handView: e.target.value as HandView })} data-testid="hand-view">
              <option value="peek">Peek from the bottom edge</option>
              <option value="open">Peek and rise: the whole hand rises under the pointer</option>
              <option value="whole">Whole cards, smaller</option>
              <option value="large">Whole cards, larger</option>
            </select>
          </label>
          {(!roomy || fan3d) && <p className="muted small-text">{fan3d ? 'The 3D table in High detail always holds your hand as a fan.' : 'For large screens with a mouse. This screen shows the hand its own way.'}</p>}
    </>
  )
}
/** the 3D table in High detail holds the hand itself (HandFan), so the hand's settings rest */
function useHandFan3d() {
  const high = useHigh()
  return useShown() === '3d' && high
}

/** How large text is, everywhere. */
function TextSizePick() {
  const ui = useSettings((s) => s.ui)
  const setUi = useSettings((s) => s.setUi)
  return (
      <div className="pick-field">
        <span>Text size</span>
        <div className="row wrap">
          {TEXT_SIZES.map((t) => (
            <button key={t.size} className={`small ${ui.textSize === t.size ? 'on' : ''}`} aria-pressed={ui.textSize === t.size} onClick={() => setUi({ textSize: t.size })} data-testid={`text-${t.size}`}>
              {t.name}
            </button>
          ))}
        </div>
      </div>
  )
}

/** Where the boards of a game sit on the flat board. */
function LayoutPick() {
  const picked = useSettings((s) => s.ui.boardLayout)
  const setUi = useSettings((s) => s.setUi)
  const shown = useShown()
  const now = shown === 'flat' ? picked : null
  const phone = shown === 'phone'
  return (
          <div className="pick-field">
            <span>{phone ? 'Board layout' : 'Board layout (flat board)'}</span>
            {phone && <p className="settings-note" data-testid="layout-note">Phones always use Compact. The other layouts need a larger screen, such as a desktop.</p>}
            {shown === '3d' && <p className="settings-note" data-testid="layout-note">You play on the 3D table, which always seats everyone round it. Picking a layout switches to the flat board.</p>}
            <div className="layout-picks">
              {BOARD_LAYOUTS.filter((l) => !phone || l.id === 'compact').map((l) => (
                <button key={l.id} className={`arena-opt layout-pick ${phone || now === l.id ? 'on' : ''}`} aria-pressed={phone || now === l.id} disabled={phone} onClick={() => setUi({ boardLayout: l.id, view: '2d' })} data-testid={`layout-${l.id}`}>
                  <LayoutSchematic id={l.id} />
                  <b>{l.name}</b>
                  <small>{l.hint}</small>
                </button>
              ))}
            </div>
          </div>
  )
}

type Slid = 'battlefieldScale' | 'handScale' | 'volume' | 'sfxVolume' | 'uiVolume' | 'voiceVolume' | 'musicVolume' | 'roomVolume'

/** Puts a slider back to its default; out of sight while it stands there. */
function Reset({ of, label }: { of: Slid; label: string }) {
  const changed = useSettings((s) => s.ui[of] !== DEFAULT_UI[of])
  const title = `Back to the default, ${Math.round(DEFAULT_UI[of] * 100)}%`
  return (
    <button type="button" className="slider-reset" style={changed ? undefined : { visibility: 'hidden' }} title={title} aria-label={`${label}: ${title}`} onClick={() => useSettings.getState().setUi({ [of]: DEFAULT_UI[of] })}>
      ↺
    </button>
  )
}

/** How large cards on the battlefield are. The 3D table sizes its own; there you zoom. */
function CardSizePick() {
  const scale = useSettings((s) => s.ui.battlefieldScale)
  const setUi = useSettings((s) => s.setUi)
  const on3d = useShown() === '3d'
  return (
    <>
        <label className="slider">
          <span>Battlefield card size</span>
          <input type="range" min={0.6} max={1.8} step={0.05} value={scale} aria-label="Battlefield card size" onChange={(e) => setUi({ battlefieldScale: Number(e.target.value) })} />
          <output>{Math.round(scale * 100)}%</output>
          <Reset of="battlefieldScale" label="Battlefield card size" />
        </label>
        {on3d && <p className="muted small-text">On the 3D table cards grow only while a player’s rows leave room. Zoom in with the wheel to see all of it larger.</p>}
    </>
  )
}

/** Lands that pay by themselves. */
function TapLandsCheck() {
  const ui = useSettings((s) => s.ui)
  const setUi = useSettings((s) => s.setUi)
  return (
          <label className="check-row">
            <input type="checkbox" checked={ui.autoTapLands} onChange={() => setUi({ autoTapLands: !ui.autoTapLands })} data-testid="auto-tap-lands" />
            <span>
              Tap lands to pay automatically
              <small>A cost starts by tapping the lands that pay it, the ones making the fewest colors first. What lands cannot pay is left to you. Tap lands in the payment bar does the same once.</small>
            </span>
          </label>
  )
}

/** An opponent's turn that runs by itself. */
export function AutoPassCheck() {
  const ui = useSettings((s) => s.ui)
  const setUi = useSettings((s) => s.setUi)
  return (
        <label className="check-row">
          <input type="checkbox" checked={ui.autoPass} onChange={() => setUi({ autoPass: !ui.autoPass })} data-testid="basics-auto-pass" />
          <span>
            Auto-pass their turn
            <small>Answers Done for you on an opponent’s turn, except where a choice is needed.</small>
          </span>
        </label>
  )
}

/** The settings that change the most, beside a small table that shows them. */
export function BasicsSection() {
  const ui = useSettings((s) => s.ui)
  const setUi = useSettings((s) => s.setUi)
  return (
    <div className="basics">
      <div className="settings-col">
        <ViewPick />
        <GraphicsPick />
        <LayoutPick />
        <CardSizePick />
        <HandViewPick />
        <TextSizePick />
        <MotionPick />
        <label className="slider">
          <span>Volume</span>
          <input type="range" min={0} max={1} step={0.05} value={ui.sound ? ui.volume : 0} aria-label="Volume" onChange={(e) => setUi({ sound: Number(e.target.value) > 0, volume: Number(e.target.value) || ui.volume })} data-testid="basics-volume" />
          <output>{Math.round((ui.sound ? ui.volume : 0) * 100)}%</output>
          <Reset of="volume" label="Volume" />
        </label>
        <TapLandsCheck />
        <AutoPassCheck />
      </div>
      <TablePreview hand />
    </div>
  )
}

/** Helpers for playing: paying mana, passing priority, triggers, targets. */
export function GameSection() {
  const { engine, set, check } = useEngine()
  const playing = useStore((s) => !!s.game && !s.game.watching && !s.game.replay)
  const act = useStore((s) => s.playerAction)
  return (
    <div className="settings-col">
          <TapLandsCheck />
          {check('autoPayMana', 'Pay from the mana pool automatically', 'Uses mana already in your pool when the cost is clear')}
          {check('autoPayOnlyWhenOneChoice', 'Only pay automatically when there is one way to pay')}
          {check('useFirstManaAbility', 'Use the first mana ability of a land that has several')}
          {check('passAfterCast', 'Pass priority after casting a spell', 'So your opponent can respond without you clicking Done')}
          {check('passAfterActivation', 'Pass priority after activating an ability')}
          {check('autoOrderTriggers', 'Order simultaneous triggers automatically when they are identical')}
          {check('confirmEmptyManaPool', 'Ask before passing with mana in your pool')}
          {check('allowRequestShowHand', 'Let opponents ask to see my hand')}
          <label className="row-field">
            <span>Choose targets automatically</span>
            <select value={engine.autoTargetLevel} onChange={(e) => set({ autoTargetLevel: Number(e.target.value) })}>
              <option value={0}>Never</option>
              <option value={1}>When there is no real choice</option>
              <option value={2}>Whenever possible</option>
            </select>
          </label>
          {playing && (
            <div className="pick-field" data-testid="forget-answers">
              <span>Answers this game remembers</span>
              <div className="row wrap">
                <button className="small" onClick={() => void act('REQUEST_AUTO_ANSWER_RESET_ALL', null, true)}>Forget yes and no answers</button>
                <button className="small" onClick={() => void act('TRIGGER_AUTO_ORDER_RESET_ALL', null, true)}>Forget the order of triggers</button>
                <button className="small" onClick={() => void act('RESET_AUTO_SELECT_REPLACEMENT_EFFECTS', null, true)}>Forget replacement effects</button>
              </div>
            </div>
          )}
          <p className="muted">These are sent to the server and used for every game you play, on any device that signs in with your name.</p>
    </div>
  )
}

/** Where the game stops and waits. */
export function StepsSection() {
  const { engine, apply, preset } = useEngine()
  type Flag = 'declareAttackers' | 'blockersWithAnyPermanents' | 'blockersWithZeroPermanents' | 'allMainPhases' | 'allEndPhases' | 'newStackObjects'
  const flag = (key: Flag, label: string) => (
    <label className="check-row">
      <input type="checkbox" checked={engine.stops[key]} onChange={() => void apply({ ...engine, stops: { ...engine.stops, [key]: !engine.stops[key] } })} />
      <span>{label}</span>
    </label>
  )
  const stop = (turn: 'yourTurn' | 'opponentTurn', key: keyof StepStops) => (
    <input
      type="checkbox"
      aria-label={`${turn === 'yourTurn' ? 'Your turn' : 'Opponents’ turn'}, ${key}`}
      checked={engine.stops[turn][key]}
      onChange={() => void apply({ ...engine, stops: { ...engine.stops, [turn]: { ...engine.stops[turn], [key]: !engine.stops[turn][key] } } })}
    />
  )
  return (
    <div className="settings-col">
          <p className="muted">Steps where the game stops and waits for you, even if you have nothing to do. Skip buttons still pass through them.</p>
          <div className="row">
            <button onClick={() => preset(ALL_ON, ALL_ON, true)}>Every step</button>
            <button onClick={() => preset(MAINS, MAINS, true)}>Relevant steps (default)</button>
            <button onClick={() => preset(NONE, NONE, false)}>Only when needed</button>
          </div>
          <table className="stops">
            <thead>
              <tr>
                <th />
                <th>Your turn</th>
                <th>Opponents’ turns</th>
              </tr>
            </thead>
            <tbody>
              {ROWS.map((r) => (
                <tr key={r.key}>
                  <td>{r.label}</td>
                  <td>{stop('yourTurn', r.key)}</td>
                  <td>{stop('opponentTurn', r.key)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {flag('declareAttackers', 'Stop to declare attackers when skipping')}
          {flag('blockersWithAnyPermanents', 'Stop to declare blockers when I have creatures')}
          {flag('blockersWithZeroPermanents', 'Stop to declare blockers even when I have none')}
          {flag('allMainPhases', 'Stop at every main phase, whoever’s turn')}
          {flag('allEndPhases', 'Stop at every end step, whoever’s turn')}
          {flag('newStackObjects', 'Stop when something new goes on the stack')}
          <button className="small" onClick={() => void apply(DEFAULT_ENGINE)}>
            Restore defaults
          </button>
    </div>
  )
}

/** How the board is drawn: first the view, then what only the flat board has, then what every view shares. */
export function BoardSection() {
  const ui = useSettings((s) => s.ui)
  const setUi = useSettings((s) => s.setUi)
  const shown = useShown()
  return (
    <div className="settings-col">
          <ViewPick />
          <GraphicsPick />
          <h4>{shown === 'phone' ? 'Phone board' : 'Flat board (2D)'}{shown === '3d' && <small>not in use while you play on the 3D table</small>}</h4>
          <LayoutPick />
          <CardSizePick />
          <p className="muted">Cards shrink on their own until everything fits. Below 100% they are smaller than that, above it they may grow larger on a wide board. Drag the line between the two sides to give one more room; double-click it to share the room by itself again.</p>
          <div className="pick-field">
            <span>Battlefield cards</span>
            <div className="row wrap">
              {CARD_STYLES.map((c) => (
                <button key={c.id} disabled={shown === '3d'} className={`small ${ui.cardLook === c.id ? 'on' : ''}`} aria-pressed={ui.cardLook === c.id} onClick={() => setUi({ cardLook: c.id })} data-testid={`card-style-${c.id}`}>
                  {c.name}
                </button>
              ))}
            </div>
          </div>
          <label className="check-row">
            <input type="checkbox" checked={ui.boardRows} disabled={shown === '3d'} onChange={() => setUi({ boardRows: !ui.boardRows })} data-testid="board-rows" />
            <span>
              Group lands behind the other permanents
              <small>Every land of a name in one pile at the back, the rest in one row in front, so the cards can be much larger. Off gives the original client’s rows.</small>
            </span>
          </label>
          {shown !== 'phone' && (
            <>
              <h4>Table (3D){shown === 'flat' && <small>not in use while you play on the flat board</small>}</h4>
              <label className="check-row">
                <input type="checkbox" checked={ui.cameraLock} onChange={() => setUi({ cameraLock: !ui.cameraLock })} data-testid="camera-lock-setting" />
                <span>
                  Lock the camera (3D)
                  <small>Dragging and scrolling no longer move your view; the view buttons still do. The lock beside those buttons turns it on or off during a game.</small>
                </span>
              </label>
            </>
          )}
          <h4>Every view</h4>
          <label className="check-row">
            <input type="checkbox" checked={ui.followActive} disabled={shown === 'flat' && ui.boardLayout !== 'focus' && ui.boardLayout !== 'compact'} onChange={() => setUi({ followActive: !ui.followActive })} />
            <span>
              Follow the active player
              <small>For the Focus and Compact layouts, phones and the 3D table. The board of the opponent whose turn it is, or whom you attack, comes to the front; clicking a board keeps it there for the rest of the turn. On the 3D table the seated camera leans toward that seat, until you move it.</small>
            </span>
          </label>
          <label className="check-row">
            <input type="checkbox" checked={ui.choiceMarks} onChange={() => setUi({ choiceMarks: !ui.choiceMarks })} data-testid="choice-marks" />
            <span>
              Choice marks on cards
              <small>A small mark in a corner of each card you can use (▶), pay with (◆), target (⌖) or have chosen (✓), so the choice reads without the colored frame.</small>
            </span>
          </label>
          <label className="check-row">
            <input type="checkbox" checked={ui.artifactRow} onChange={() => setUi({ artifactRow: !ui.artifactRow })} data-testid="artifacts-with-lands" />
            <span>
              Artifacts in the lands’ row
              <small>Mana rocks, Treasures and other artifacts that are not creatures sit with your lands, so the front row keeps to creatures and enchantments.</small>
            </span>
          </label>
          <label className="check-row">
            <input type="checkbox" checked={ui.rowSharing} onChange={() => setUi({ rowSharing: !ui.rowSharing })} />
            <span>
              Let lands and other permanents share the creature rows
              <small>Fits larger cards when the window is wide. Off always keeps the lands in rows of their own.</small>
            </span>
          </label>
          <label className="check-row">
            <input type="checkbox" checked={ui.copyArt} onChange={() => setUi({ copyArt: !ui.copyArt })} />
            <span>
              Show copies with the art of the card they copy
              <small>For a token that has no token art of its own. Off shows its text.</small>
            </span>
          </label>
          <label className="check-row">
            <input type="checkbox" checked={ui.rollToys} onChange={() => setUi({ rollToys: !ui.rollToys })} data-testid="card-roll-toys" />
            <span>
              Show the dice and coins cards roll as table toys
              <small>A card that rolls a d6 or d20 or flips a coin also shows it as a toy for a few seconds. The engine still decides the result, the log has it too.</small>
            </span>
          </label>
          <label className="check-row">
            <input type="checkbox" checked={ui.arrows} onChange={() => setUi({ arrows: !ui.arrows })} />
            <span>Draw arrows for attackers, blockers and targets</span>
          </label>
          <label className="check-row">
            <input type="checkbox" checked={ui.combatSummary} onChange={() => setUi({ combatSummary: !ui.combatSummary })} data-testid="combat-summary-setting" />
            <span>
              Sum up combat damage
              <small>Who hit whom and what died, at the top of the side column until you next answer.</small>
            </span>
          </label>
          <label className="check-row">
            <input type="checkbox" checked={ui.seatColors} onChange={() => setUi({ seatColors: !ui.seatColors })} data-testid="seat-colors" />
            <span>
              Give every seat its own color
              <small>On its picture, arrows, stack entries and in the last actions. Off uses the theme’s color for everyone.</small>
            </span>
          </label>
    </div>
  )
}

/** Your playmat and your sleeves, and how the cards on them look. */
export function SeatArtPicks() {
  const ui = useSettings((s) => s.ui)
  const setUi = useSettings((s) => s.setUi)
  return (
    <>
          <div className="pick-field">
            <span>Playmat</span>
            <div className="art-grid mats">
              <button className={`art-opt none ${ui.mat === '' ? 'on' : ''}`} aria-pressed={ui.mat === ''} onClick={() => setUi({ mat: '' })}>
                none
              </button>
              {SEAT_ART.map((a) => (
                <button key={a.id} className={`art-opt ${ui.mat === a.id ? 'on' : ''}`} aria-pressed={ui.mat === a.id} aria-label={`${a.name} playmat`} title={a.name} onClick={() => setUi({ mat: a.id })} data-testid={`mat-${a.id}`}>
                  <img src={matUrl(a.id)} alt="" draggable={false} />
                </button>
              ))}
            </div>
          </div>
          <div className="pick-field">
            <span>Card sleeves</span>
            <div className="art-grid sleeves">
              <button className={`art-opt ${ui.sleeve === '' ? 'on' : ''}`} aria-pressed={ui.sleeve === ''} aria-label="The usual card back" title="The usual card back" onClick={() => setUi({ sleeve: '' })}>
                <span className="card-back" />
              </button>
              {SEAT_ART.map((a) => (
                <button key={a.id} className={`art-opt ${ui.sleeve === a.id ? 'on' : ''}`} aria-pressed={ui.sleeve === a.id} aria-label={`${a.name} sleeves`} title={a.name} onClick={() => setUi({ sleeve: a.id })} data-testid={`sleeve-${a.id}`}>
                  <img src={sleeveUrl(a.id)} alt="" draggable={false} />
                </button>
              ))}
            </div>
          </div>
          <label className="check-row">
            <input type="checkbox" checked={ui.livingMats} disabled={!ui.animations} onChange={() => setUi({ livingMats: !ui.livingMats })} data-testid="living-mats" />
            <span>
              Living playmats
              <small>Embers rise, light ripples and leaves drift on the mats, slowly, and hold still while a question is open.</small>
            </span>
          </label>
          <label className="check-row">
            <input type="checkbox" checked={ui.foilCommander} onChange={() => (askForTilt(), setUi({ foilCommander: !ui.foilCommander }))} data-testid="foil-commander" />
            <span>
              Your commanders are foil
              <small>Light runs over them as you move the pointer or tilt the phone. Any other card can be made foil where you pick its printing.{ui.foils.length > 0 && ` Foil now: ${ui.foils.join(', ')}.`}</small>
            </span>
          </label>
          <label className="check-row">
            <input type="checkbox" checked={ui.blackBorders} onChange={() => setUi({ blackBorders: !ui.blackBorders })} data-testid="black-borders" />
            <span>
              Black borders on old cards
              <small>White-bordered printings glare on a dark table. Off shows them as they were printed.</small>
            </span>
          </label>
          <label className="check-row">
            <input type="checkbox" checked={ui.seasonal} onChange={() => setUi({ seasonal: !ui.seasonal })} data-testid="seasonal" />
            <span>
              Seasonal tables
              <small>Snow on the table’s edge in December, lanterns in October.</small>
            </span>
          </label>
    </>
  )
}

/** How your hand sits at the bottom of the table, and how large its cards are. */
export function HandPicks() {
  const ui = useSettings((s) => s.ui)
  const setUi = useSettings((s) => s.setUi)
  return (
    <>
          <HandViewPick />
          <label className="slider">
            <span>Hand card size</span>
            <input type="range" min={0.6} max={1.8} step={0.05} value={ui.handScale} aria-label="Hand card size" disabled={useHandFan3d()} onChange={(e) => setUi({ handScale: Number(e.target.value) })} />
            <output>{Math.round(ui.handScale * 100)}%</output>
            <Reset of="handScale" label="Hand card size" />
          </label>
    </>
  )
}

/** The colors, the picture behind the table, your avatar and the hand's size. */
export function LookSection() {
  const ui = useSettings((s) => s.ui)
  const setUi = useSettings((s) => s.setUi)
  return (
    <div className="settings-col">
          <div className="pick-field">
            <span>Theme</span>
            <div className="row wrap">
              {THEMES.map((t) => (
                <button key={t.id} className={`small ${ui.theme === t.id ? 'on' : ''}`} aria-pressed={ui.theme === t.id} onClick={() => setUi({ theme: t.id })}>
                  {t.name}
                </button>
              ))}
            </div>
          </div>
          <ArenaPick />
          <div className="pick-field">
            <span>Your avatar</span>
            <div className="avatar-grid">
              <button className={`avatar-opt auto ${ui.avatar === '' ? 'on' : ''}`} title="Chosen from your name" onClick={() => setUi({ avatar: '' })}>
                auto
              </button>
              {AVATAR_IDS.map((id) => (
                <button key={id} className={`avatar-opt ${ui.avatar === id ? 'on' : ''}`} aria-label={`Avatar ${id}`} onClick={() => setUi({ avatar: id })}>
                  <img src={avatarUrl(id)} alt="" width={44} height={44} draggable={false} />
                </button>
              ))}
            </div>
          </div>
          <SeatArtPicks />
          <FramePicker />
          <p className="settings-note">Everyone at the table sees your sleeves, your playmat and your frame, on the flat board and the 3D table.</p>
          <HandPicks />
    </div>
  )
}

/** The rings round your portrait: one for each milestone, the ones still closed say how to open them. */
export function FramePicker() {
  const chosen = useSettings((s) => s.ui.frame)
  const setUi = useSettings((s) => s.setUi)
  const avatar = useSettings((s) => s.ui.avatar)
  const name = useStore((s) => s.username)
  const marks = useFrames()
  return (
    <div className="pick-field">
      <span>Portrait frame</span>
      <div className="frame-grid">
        <button className={`frame-opt ${chosen === '' ? 'on' : ''}`} aria-pressed={chosen === ''} onClick={() => setUi({ frame: '' })}>
          none
        </button>
        {marks?.map((m) => {
          const id = frameId(m.id)
          const text = m.by ? m.name : `Closed. ${m.what}`
          return (
            <button key={id} className={`frame-opt ${chosen === id ? 'on' : ''}`} aria-pressed={chosen === id} disabled={!m.by} title={text} aria-label={`${m.name} frame. ${m.by ? 'Earned' : text}`} onClick={() => setUi({ frame: id })} data-testid={`frame-${id}`}>
              <img src={avatarUrl(avatarFor(name || 'you', avatar || null))} alt="" draggable={false} />
              <SeatFrame id={id} />
            </button>
          )
        })}
      </div>
      <span className="muted small-text">{marks ? 'Each milestone on your record opens a frame. Point at a closed one to see how.' : 'Each milestone on your record opens a frame. A registered name has a record.'}</span>
    </div>
  )
}

/** How much moves on the table: all of it, only what explains the game, or nothing. */
function MotionPick() {
  const { animations, calm } = useSettings((s) => s.ui)
  const setUi = useSettings((s) => s.setUi)
  const reduced = useReducedMotion()
  const high = useHigh()
  const on = !animations ? 'off' : calm ? 'calm' : 'full'
  const hints = { full: 'Everything moves.', calm: 'Casts, attacks, damage and draws still move. No shaking, flashes, embers or idle movement.', off: 'Cards change place at once and nothing flies across the table.' }
  return (
    <div className="pick-field">
      <span>Animations</span>
      <div className="row wrap" role="group" aria-label="Animations" aria-describedby={reduced ? 'motion-override' : undefined}>
        {(['full', 'calm', 'off'] as const).map((m) => (
          // High detail is made of movement, so less of it means Regular graphics
          <button key={m} className={`small ${on === m ? 'on' : ''}`} aria-pressed={on === m} onClick={() => setUi(m === 'full' ? { animations: true, calm: false } : { animations: m !== 'off', calm: m === 'calm', highDetail: false })} data-testid={`motion-${m}`}>
            {m[0].toUpperCase() + m.slice(1)}
          </button>
        ))}
      </div>
      <p className="muted small-text">{hints[on]}{high && ' Calm and Off also switch to Regular graphics.'}</p>
    </div>
  )
}

/** What makes the page easier to read and calmer to watch, gathered in one place: some of it is on the other pages too. */
export function ComfortSection() {
  const ui = useSettings((s) => s.ui)
  const setUi = useSettings((s) => s.setUi)
  const row = (key: 'contrast' | 'cleanChat' | 'choiceMarks' | 'screenShake' | 'tips', name: string, hint: string, disabled = false) => (
    <label className="check-row">
      <input type="checkbox" checked={ui[key]} disabled={disabled} onChange={() => setUi({ [key]: !ui[key] })} data-testid={`comfort-${key}`} />
      <span>
        {name}
        <small>{hint}</small>
      </span>
    </label>
  )
  return (
    <div className="settings-col">
      <TextSizePick />
      {row('contrast', 'Stronger contrast', 'Brighter text and lines on darker panels, in the lobby and at the table.')}
      {row('cleanChat', 'Hide swear words in the chat', 'They show as asterisks, in the lobby and in games, and in the names of tables. English only.')}
      {row('choiceMarks', 'Mark choices with a shape', 'A small sign in the corner of a card you can use, pay with or target, beside its color.')}
      {row('tips', 'Tips while a game loads', 'Each game starts with a tip and up to five seconds to read it. Off opens the table at once.')}
      <MotionPick />
      {row('screenShake', 'Screen shake', 'The table shakes on a board wipe and a big hit to you.', !ui.animations || ui.calm)}
      <div className="pick-field">
        <span>Card size</span>
        <span className="muted small-text">On the Board page for the table, and on the Look page for your hand. Point at any card, or press and hold it, to read it large.</span>
      </div>
    </div>
  )
}

/** Animations and sounds. */
export function MotionSoundSection() {
  const ui = useSettings((s) => s.ui)
  const setUi = useSettings((s) => s.setUi)
  // the system's reduced motion wins over the choices here, which are kept for when it is turned off
  const reduced = useReducedMotion()
  const moving = ui.animations && !reduced
  const [refused, setRefused] = useState(false)
  return (
    <div className="settings-col">
          <MotionPick />
          {reduced && (
            <p className="settings-note" id="motion-override" role="status" data-testid="motion-override">
              Your system asks for reduced motion, so cards only fade in and the table does not shake. Your choices here are kept for when that is turned off.
            </p>
          )}
          <div className="pick-field">
            <span>Animation speed</span>
            <div className="row wrap">
              {ANIM_SPEEDS.map((a) => (
                <button key={a.speed} className={`small ${ui.animSpeed === a.speed ? 'on' : ''}`} aria-pressed={ui.animSpeed === a.speed} disabled={!moving} onClick={() => setUi({ animSpeed: a.speed })}>
                  {a.name}
                </button>
              ))}
            </div>
          </div>
          <label className="check-row">
            <input type="checkbox" checked={ui.screenShake} disabled={!moving || ui.calm} onChange={() => setUi({ screenShake: !ui.screenShake })} data-testid="screen-shake" />
            <span>
              Screen shake
              <small>The table shakes on a board wipe, a big hit to you and a player knocked out.</small>
            </span>
          </label>
          <label className="check-row">
            <input type="checkbox" checked={ui.restKeywords} disabled={!moving || ui.calm} onChange={() => setUi({ restKeywords: !ui.restKeywords })} data-testid="rest-keywords" />
            <span>
              Show keywords on cards at rest
              <small>Hexproof shimmers and indestructible gleams, faintly. On the flat board, fliers also float.</small>
            </span>
          </label>
          <label className="check-row">
            <input type="checkbox" checked={ui.priorityLight} disabled={!moving} onChange={() => setUi({ priorityLight: !ui.priorityLight })} data-testid="priority-light" />
            <span>
              Show priority coming to you
              <small>A small light flies from the other player to your buttons.</small>
            </span>
          </label>
          <label className="check-row">
            <input type="checkbox" checked={ui.sound} onChange={() => setUi({ sound: !ui.sound })} data-testid="sound-on" />
            <span>Play sounds</span>
          </label>
          <div className="pick-field">
            <span>Sounds</span>
            <div className="row wrap">
              {(
                [
                  ['modern', 'Modern', 'Made in the browser: casts, arrivals, combat, life, counters and buttons'],
                  ['classic', 'Classic', 'The original client’s recordings, spoken lines included'],
                ] as const
              ).map(([id, name, hint]) => (
                <button key={id} className={`small ${ui.soundPack === id ? 'on' : ''}`} aria-pressed={ui.soundPack === id} title={hint} disabled={!ui.sound} onClick={() => setUi({ soundPack: id })} data-testid={`sound-pack-${id}`}>
                  {name}
                </button>
              ))}
              <button className="small" disabled={!ui.sound} onClick={() => (ui.soundPack === 'modern' ? playKey('impact_epic') : play('OnStackNew'))}>
                Try it
              </button>
            </div>
          </div>
          {(
            [
              ['volume', 'Volume'],
              ['sfxVolume', 'Table'],
              ['uiVolume', 'Buttons and questions'],
              ['voiceVolume', 'Spoken lines (classic)'],
              ['musicVolume', 'Music'],
              ['roomVolume', 'Room sounds (High detail graphics)'],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="row-field volume-field">
              <span>{label}</span>
              <input type="range" min={0} max={1} step={0.05} value={ui[key]} disabled={!ui.sound} onChange={(e) => setUi({ [key]: Number(e.target.value) })} aria-label={label} />
              <output>{Math.round(ui[key] * 100)}%</output>
              <Reset of={key} label={label} />
            </label>
          ))}
          <NowPlaying className="settings-note" />
          <label className="check-row">
            <input type="checkbox" checked={ui.roomSongs} disabled={!ui.sound} onChange={() => setUi({ roomSongs: !ui.roomSongs })} data-testid="room-songs" />
            <span>
              Songs in games
              <small>Every room has its own songs. They also play with Regular graphics and on flat backgrounds. In the last fight they turn tense.</small>
            </span>
          </label>
          <label className="check-row">
            <input type="checkbox" checked={ui.musicInLobby} disabled={!ui.sound} onChange={() => setUi({ musicInLobby: !ui.musicInLobby })} data-testid="lobby-music" />
            <span>
              Songs in the lobby
              <small>Those of the bard in the tavern.</small>
            </span>
          </label>
          <label className="row-field">
            <span>Your-move sound</span>
            <select value={ui.priorityCue} disabled={!ui.sound} onChange={(e) => setUi({ priorityCue: e.target.value as typeof ui.priorityCue })} data-testid="priority-cue">
              <option value="idle">When you are idle and it is your move</option>
              <option value="every">At every question</option>
              <option value="priority">When you get priority</option>
              <option value="never">Never</option>
            </select>
          </label>
          {canNotify && (
            <label className="check-row">
              <input
                type="checkbox"
                checked={ui.notify}
                onChange={() => {
                  if (ui.notify) setUi({ notify: false })
                  else void Notification.requestPermission().then((p) => (setUi({ notify: p === 'granted' }), setRefused(p === 'denied')))
                }}
                data-testid="notify"
              />
              <span>
                Tell me when it is my move
                <small>{refused ? 'Your browser blocks notifications for this page. Allow them in its site settings first.' : 'A system notification while this page is in the background.'}</small>
              </span>
            </label>
          )}
          {canVibrate && (
            <label className="check-row">
              <input type="checkbox" checked={ui.vibrate} onChange={() => setUi({ vibrate: !ui.vibrate })} data-testid="vibrate" />
              <span>
                Vibrate
                <small>A short tap when it is your move, and two when you are attacked.</small>
              </span>
            </label>
          )}
    </div>
  )
}

export { DEFAULT_ENGINE }

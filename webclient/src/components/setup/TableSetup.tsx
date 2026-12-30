import { useEffect, useRef, useState, type ReactNode } from 'react'
import { finishSetup, setupDone } from '../../lib/accountSettings'
import { askAdvice, useAdvice } from '../../lib/detailAdvice'
import { useUi } from '../../lib/useUi'
import { useSettings } from '../../lib/useSettings'
import { useStore } from '../../state/store'
import { ARENA_GROUPS, AVATAR_IDS, THEMES, arenaTile, avatarUrl, isRoom } from '../../lib/looks'
import { why3dUnavailable } from '../../lib/webgl'
import { AutoPassCheck, BoardSection, ComfortSection, FramePicker, GameSection, HandPicks, MotionSoundSection, SeatArtPicks, StepsSection } from '../settings/Sections'
import { RoomFollows } from '../settings/RoomFollows'
import { RoomLife } from '../settings/RoomLife'
import { GameScreen } from '../game/GameScreen'
import { copiesOfOpponent } from '../../demo/Demo'
import { dressGame, printCard } from '../../demo/mock/cards'
import type { Script } from '../../demo/engine'
import type { Card, Game } from '../../protocol/messages'
import { ROUND, creature, die, enter, you, type Beat } from './sampleRound'

const THEME_ART: Record<string, string> = { gold: 'nebula', island: 'island', coffee: 'coffee', carbon: 'carbon' }
const THEME_NOTE: Record<string, string> = { gold: 'Gold on night sky', island: 'Blue on deep water', coffee: 'Copper on wood', carbon: 'Silver on carbon' }

function Panel({ title, children, wide }: { title: string; children: ReactNode; wide?: boolean }) {
  return (
    <section className={`card-panel ${wide ? 'setup-wide' : ''}`}>
      <h2 tabIndex={-1}>{title}</h2>
      {children}
    </section>
  )
}

function AvatarStep() {
  const avatar = useSettings((s) => s.ui.avatar)
  const setUi = useSettings((s) => s.setUi)
  return (
    <Panel title="Pick a face for your seat" wide>
      <div className="avatar-grid">
        <button className={`avatar-opt auto ${avatar === '' ? 'on' : ''}`} aria-pressed={avatar === ''} title="Chosen from your name" onClick={() => setUi({ avatar: '' })}>
          auto
        </button>
        {AVATAR_IDS.map((id) => (
          <button key={id} className={`avatar-opt ${avatar === id ? 'on' : ''}`} aria-pressed={avatar === id} aria-label={`Avatar ${id}`} onClick={() => setUi({ avatar: id })}>
            <img src={avatarUrl(id)} alt="" width={44} height={44} draggable={false} />
          </button>
        ))}
      </div>
      <FramePicker />
    </Panel>
  )
}

const DETAIL = [
  { high: true, name: 'High detail', art: 'blackspire', points: ['3D rooms with moving fire, water and light', 'Glowing effects and commander entrances', 'Needs a good graphics card, and uses more battery'] },
  { high: false, name: 'Regular', art: 'nebula', points: ['The same game, with simpler effects', 'Still pictures behind the table', 'Smooth on almost any device, and easy on the battery'] },
]

/** High detail or Regular: a short test of the device marks the one that suits it. */
function GraphicsStep() {
  const high = useSettings((s) => s.ui.highDetail)
  const setUi = useSettings((s) => s.setUi)
  const advice = useAdvice()
  const [picked, setPicked] = useState(false)
  return (
    <Panel title="High detail or Regular?" wide>
      <p className="detail-advice" role="status" data-testid="detail-advice">
        {advice ? <><b>We recommend {advice.high ? 'High detail' : 'Regular'}.</b> {advice.why}</> : 'Testing this device…'}
      </p>
      <div className="mode-tiles detail-tiles">
        {DETAIL.map((d) => (
          <button key={d.name} className={high === d.high ? 'on' : ''} aria-pressed={high === d.high} data-testid={d.high ? 'detail-high' : 'detail-regular'} onClick={() => { detailChosen = true; setPicked(true); setUi(d.high ? { highDetail: true, animations: true, calm: false } : { highDetail: false }) }}>
            <span className="art" style={{ backgroundImage: `url(${arenaTile(d.art)})` }} />
            {advice?.high === d.high && <span className="best">Best for this device</span>}
            <b>{d.name}</b>
            <ul>{d.points.map((p) => <li key={p}>{p}</li>)}</ul>
          </button>
        ))}
      </div>
      {picked && advice && !advice.high && high && <p className="settings-note" role="status">You can still use it. If games stutter, switch back here or in Settings.</p>}
      <p className="muted small-text">You can change this at any time in Settings, under Basics or Board.</p>
    </Panel>
  )
}
/** the player chose: the recommendation no longer does */
let detailChosen = false

function LookStep() {
  const ui = useSettings((s) => s.ui)
  const setUi = useSettings((s) => s.setUi)
  return (
    <div className="setup-col">
        <Panel title="Theme" wide>
          <div className="mode-tiles">
            {THEMES.map((t) => (
              <button key={t.id} className={ui.theme === t.id ? 'on' : ''} aria-pressed={ui.theme === t.id} onClick={() => setUi({ theme: t.id })}>
                <span className="art" style={{ backgroundImage: `url(${arenaTile(THEME_ART[t.id])})` }} />
                <span className={`glyph setup-swatch ${t.id}`} aria-hidden="true" />
                <b>{t.name}</b>
                <small>{THEME_NOTE[t.id]}</small>
              </button>
            ))}
          </div>
        </Panel>
        <Panel title="Battlefield" wide>
          {isRoom(ui.arena) && <RoomFollows />}
          {isRoom(ui.arena) && <RoomLife />}
          {ARENA_GROUPS.map((group) => (
            <div key={group.name} className="arena-group" role="group" aria-label={group.name}>
              <h4>{group.name}</h4>
              <div className="setup-arenas">
                {group.list.map((a) => (
                  <button key={a.id} className={`setup-arena ${ui.arena === a.id ? 'on' : ''}`} aria-pressed={ui.arena === a.id} onClick={() => setUi({ arena: a.id, showRooms: isRoom(a.id) })} style={a.id === 'felt' ? undefined : { backgroundImage: `url(${arenaTile(a.id)})` }}>
                    <span>{a.name}</span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </Panel>
    </div>
  )
}

const STEPS: { name: string; body: (name: string) => ReactNode }[] = [
  { name: 'You', body: (name) => <><p className="setup-hello">Welcome, <b>{name}</b>. This is a sample game on your table: everything you pick here changes it at once.</p><AvatarStep /></> },
  { name: 'Graphics', body: () => <GraphicsStep /> },
  { name: 'Look', body: () => <LookStep /> },
  {
    name: 'Your seat',
    body: () => (
      <Panel title="Playmat, sleeves and hand" wide>
        <div className="settings-col">
          <SeatArtPicks />
          <HandPicks />
          <p className="settings-note">Everyone at the table sees your sleeves and your playmat.</p>
        </div>
      </Panel>
    ),
  },
  { name: 'Board', body: () => <Panel title="Board" wide><BoardSection /></Panel> },
  { name: 'Sound & motion', body: () => <Panel title="Sound and motion" wide><MotionSoundSection /></Panel> },
  {
    name: 'Helpers',
    body: () => (
      <>
        <Panel title="Helpers" wide><GameSection /><AutoPassCheck /></Panel>
        <details className="setup-more" data-testid="setup-stops">
          <summary>Stops: the steps where the game waits for you <span className="muted">(optional)</span></summary>
          <StepsSection />
        </details>
      </>
    ),
  },
  { name: 'Comfort', body: () => <Panel title="Easier to read, calmer to watch" wide><ComfortSection /></Panel> },
  { name: 'Done', body: () => <Panel title="All set" wide><p>That is all. Look around the table as long as you like. Every choice is in Settings, and you can run this setup again from there.</p></Panel> },
]

/* ---------- the sample table ---------- */

/** the spell the sample game asks you to pay for */
const SPELL: Card = { ...printCard('baneslayer', 'setup-spell' as never), zone: 'STACK' }
const COMMANDER: Card = { ...printCard('atraxa', 'setup-commander'), commander: true }

/** The sample game: you with a commander, against `players` - 1 opponents. */
async function sampleGame(players: number): Promise<Game> {
  const { game } = (await import('../../fixtures/board.json')).default as unknown as { game: Game }
  const { username } = useStore.getState()
  // the commander waits beside the board, so the board gets the other cards
  const dressed = dressGame(game)
  const seats = dressed.players.map((p) => ({
    ...p,
    life: 40,
    ...(p.you && { handCount: 8, name: username || 'You', command: [COMMANDER], battlefield: p.battlefield.filter((c) => c.name !== COMMANDER.name) }),
  }))
  // two of a name are enough to see how the hand looks
  const hand = dressed.hand.filter((c, i) => dressed.hand.slice(0, i).filter((o) => o.name === c.name).length < 2)
  return { ...dressed, hand, players: [...seats, ...copiesOfOpponent({ ...dressed, players: seats }, players - seats.length)] }
}

/** the opponents' mats and sleeves, as other players would have them */
const LOOKS = { Computer: { mat: 'ember', sleeve: 'ember', frame: '' }, 'Computer 2': { mat: 'tide', sleeve: 'tide', frame: '' }, 'Computer 3': { mat: 'grove', sleeve: 'grove', frame: '' } }

/** Lays the sample game on the table, as it was at the start; `paying` with a spell you have to pay for, `plays` for a show. */
async function layTable(players: number, script: Script = {}) {
  const guest = !useStore.getState().username
  const game = await sampleGame(players)
  // the setup was closed meanwhile
  if (!useUi.getState().setupOpen) return
  const s = useStore.getState()
  // a real game that began meanwhile keeps the table
  if (s.game && !s.demo) return
  s.loadFixture(script.paying ? { ...game, stack: [SPELL] } : game, null, script)
  const { arena, showRooms } = useSettings.getState().ui
  // in High detail a game stands in a room, also for who has not picked one yet
  useStore.setState((now) => ({ ...(guest && { username: 'You' }), game: now.game && { ...now.game, looks: LOOKS, arena: isRoom(arena) || !showRooms ? undefined : 'manor' } }))
}

const even = (ms: number, acts: Beat['act'][]): Beat[] => acts.map((act, i) => ({ wait: i ? ms : 500, act }))
/** What the table can show, each as the changes a server would send. The last picture stays for `hold` ms. */
const SHOWS: { name: string; beats: Beat[]; hold: number }[] = [
  {
    name: 'Commander arrives',
    hold: 4500,
    beats: even(1300, [
      (g) => { you(g).command = []; g.stack = [COMMANDER] },
      (g) => { g.stack = []; enter(you(g), COMMANDER) },
    ]),
  },
  {
    name: 'Attack',
    hold: 5000,
    beats: even(1800, [
      (g) => {
        const foe = g.players.find((p) => !p.you)!
        const a = you(g).battlefield.filter(creature).slice(0, 2)
        for (const c of a) c.permanent!.tapped = true
        g.combat = [{ defenderId: foe.id, defenderName: foe.name, attackers: a.map((c) => c.id), blockers: [], blocked: false }] as unknown as Game['combat']
      },
      (g) => { g.players.find((p) => !p.you)!.life -= 9; g.combat = [] },
    ]),
  },
  {
    name: 'Board wipe',
    hold: 4400,
    beats: even(1200, [
      (g) => { const wrath = g.hand.find((c) => c.name === 'Wrath of God')!; g.hand = g.hand.filter((c) => c !== wrath); g.stack = [wrath] },
      (g) => { g.stack = []; die(g, creature) },
    ]),
  },
]

const PLAYERS = [2, 3, 4]

/**
 * The setup, `#/setup`: every setting beside a sample game that shows it at once. It opens after the first sign-in, and from
 * Settings. Finish now keeps what was changed, the rest stays at its default, and an Auto face becomes a random portrait.
 */
export default function TableSetup() {
  const [step, setStep] = useState(() => Math.max(0, STEPS.findIndex((s) => s.name === useUi.getState().setupAt)))
  const [players, setPlayers] = useState(2)
  // on a small screen the panel lies over the table and folds away
  const [folded, setFolded] = useState(false)
  const [showing, setShowing] = useState(false)
  const name = useStore((s) => s.username)
  const ready = useStore((s) => s.demo && !!s.game?.state)
  const auto = useSettings((s) => s.ui.avatar === '')
  const arena = useSettings((s) => s.ui.arena)
  const view = useSettings((s) => s.ui.view)
  const no3d = why3dUnavailable()
  const box = useRef<HTMLElement>(null)
  const last = step === STEPS.length - 1
  const helpers = STEPS[step].name === 'Helpers'
  const autoTaps = useSettings((s) => s.ui.autoTapLands)
  // a first setup starts with what suits the device, also for who presses Finish now before the Graphics step or the test's end
  useEffect(() => {
    if (setupDone()) return
    detailChosen = false
    void askAdvice().then((a) => !detailChosen && useSettings.getState().setUi({ highDetail: a.high }))
  }, [])
  useEffect(() => {
    const { game, demo } = useStore.getState()
    // a real game is on: the address was typed, and the game stays
    if (game && !demo) location.hash = ''
    else void layTable(players)
  }, [players])
  useEffect(() => {
    const { engine } = useSettings.getState()
    // also for who came by the address: the 3D table shows its default views in turn
    useUi.getState().setSetupOpen(true)
    return () => {
      useUi.setState({ setupOpen: false, setupAt: null })
      useStore.getState().endDemo()
      // the sample game sent no settings to the server
      const now = useSettings.getState().engine
      if (now !== engine) void useStore.getState().applyEngineSettings(now)
    }
  }, [])
  // a background picked here is the one to show, also a flat one
  const firstArena = useRef(arena)
  useEffect(() => {
    if (arena !== firstArena.current) useStore.setState((s) => (s.demo && s.game ? { game: { ...s.game, arena: undefined } } : {}))
  }, [arena])

  const moved = useRef(false)
  useEffect(() => {
    // a new step starts at the top; after Next, Back or a step link the keyboard starts on its heading, not on the button
    box.current?.querySelector('.setup-body')?.scrollTo(0, 0)
    if (moved.current) box.current?.querySelector<HTMLElement>('.scont h2')?.focus({ preventScroll: true })
    else box.current?.focus()
    moved.current = true
  }, [step])

  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  /** counts the shows, so one stopped while its table was being laid does not start */
  const run = useRef(0)
  const halt = () => {
    timers.current.forEach(clearTimeout)
    return ++run.current
  }
  useEffect(() => () => void halt(), [])
  const show = async (s: { beats: Beat[]; hold: number }) => {
    const mine = halt()
    setShowing(true)
    if (matchMedia('(max-width: 1000px)').matches) setFolded(true)
    await layTable(players, { plays: true })
    if (mine !== run.current) return
    let at = 0
    const later = (ms: number, act: () => void) => timers.current.push(setTimeout(act, (at += ms)))
    for (const b of s.beats) later(b.wait, () => useStore.getState().demoChange(b.act, b.log, b.ask ?? null))
    // the table is put back once it was seen
    later(s.hold, () => void stop())
  }
  const stop = async () => {
    halt()
    await layTable(players)
    setShowing(false)
  }

  /** a spell to pay for: Tap lands in the bar pays, or the lands tap by themselves when that is on */
  const pay = async () => {
    halt()
    setShowing(false)
    await layTable(players, { paying: true })
  }
  // the Helpers step has the switch for it, so the table shows what it does, again at each change
  useEffect(() => {
    if (!helpers) return
    void pay()
    return () => void layTable(players)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [helpers, autoTaps, players])

  const finish = () => {
    finishSetup()
    // before the address changes: the page would build the sample table once more on the way out, which froze slow graphics drivers
    useStore.getState().endDemo()
    // or the page would open the setup again, now that no game is on
    useUi.getState().setSetupOpen(false)
    location.hash = ''
  }
  const skip = () => {
    const { ui, setUi } = useSettings.getState()
    if (ui.avatar === '') setUi({ avatar: AVATAR_IDS[Math.floor(Math.random() * AVATAR_IDS.length)] })
    finish()
  }
  const go = (to: number) => {
    setFolded(false)
    setStep(to)
  }
  return (
    <div className="setup-live">
      <aside ref={box} tabIndex={-1} className={`lobby setup ${folded ? 'folded' : ''}`} role="dialog" aria-label="Table setup" data-testid="first-setup">
        <header className="setup-head">
          <b>
            Set up your table<span className="muted"> · {step + 1} of {STEPS.length}</span>
          </b>
          <button className="small setup-fold" aria-expanded={!folded} onClick={() => setFolded(!folded)} data-testid="setup-fold">
            {folded ? 'Show the settings' : 'See the table'}
          </button>
          <button className="link" onClick={skip} aria-describedby="setup-skip-note" data-testid="setup-skip">
            Finish now
          </button>
        </header>
        <nav className="ssteps" aria-label="Setup steps">
          <ol>
            {STEPS.map((s, i) => (
              <li key={s.name}>
                <button className={`sst ${i === step ? 'on' : ''} ${i < step ? 'done' : ''}`} title={s.name} aria-current={i === step ? 'step' : undefined} onClick={() => go(i)}>
                  <span aria-hidden="true">{i < step ? '✓' : i + 1}</span>
                  <span className="sr-only">{s.name}</span>
                </button>
              </li>
            ))}
          </ol>
        </nav>
        <main className="setup-body">
          <div className="scont">
            {STEPS[step].body(name)}
            <p id="setup-skip-note" className="muted setup-skip-note">
              Finish now keeps what you changed, with the graphics that suit this device; the rest stays at its default{auto ? ', and your seat gets a random portrait' : ''}.
            </p>
          </div>
        </main>
        <div className="setup-try" role="group" aria-label="Try it on the table">
          <div className="row wrap">
            <span className="muted small-text">Players</span>
            {PLAYERS.map((n) => (
              <button key={n} className={`small ${players === n ? 'on' : ''}`} aria-pressed={players === n} aria-label={`${n} players`} disabled={showing} onClick={() => setPlayers(n)}>
                {n}
              </button>
            ))}
            {!no3d && (
              <button className="small" onClick={() => useSettings.getState().setUi({ view: view === '3d' ? '2d' : '3d' })} data-testid="setup-view">
                {view === '3d' ? 'Flat board (2D)' : 'Table (3D)'}
              </button>
            )}
          </div>
          <div className="row wrap">
            <span className="muted small-text">Show me</span>
            <button className="small primary" disabled={!ready} onClick={() => void (showing ? stop() : show({ beats: ROUND, hold: 3000 }))} data-testid="setup-play">
              {showing ? '■ Stop' : '▶ Play a round'}
            </button>
            <button className="small" disabled={showing || !ready} onClick={() => { if (matchMedia('(max-width: 1000px)').matches) setFolded(true); void pay() }} data-testid="setup-pay">
              Pay for a spell
            </button>
            {SHOWS.map((s) => (
              <button key={s.name} className="small" disabled={showing || !ready} onClick={() => void show(s)}>
                {s.name}
              </button>
            ))}
          </div>
        </div>
        <footer className="setup-foot">
          {step > 0 && <button className="small" onClick={() => go(step - 1)}>Back</button>}
          <span className="spacer" />
          <button className="primary" onClick={last ? finish : () => go(step + 1)} data-testid="setup-next">
            {last ? 'Finish' : `Next: ${STEPS[step + 1].name}`}
          </button>
        </footer>
      </aside>
      {ready && <GameScreen />}
    </div>
  )
}

import { useEffect, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Modal } from '../../../components/game/Modal'
import type { Card, Game, Prompt } from '../../../protocol/messages'
import { useStore } from '../../../state/store'
import { useUi } from '../../../lib/useUi'
import './chains.css'

/**
 * Proposed screens for trigger chains, drawn on the swarm fixture turned into a lifegain board: `#/demo/swarm?noprompt&mock=c-<scene>`.
 * Trostani (gain life when a creature enters) and Heliod (a +1/+1 counter on a target whenever you gain life) with sixteen
 * Insects from Hornet Queen. The board, stack, prompt bar and dialogs are the real components; the new controls are drawn over them.
 */

const print = (id: string, name: string, setCode: string, number: string, extra: Partial<Card> = {}): Card => ({
  id, name, setCode, number, manaCost: '', manaValue: 0, types: [], subtypes: [], supertypes: [], colors: [], rules: [], power: '', toughness: '',
  loyalty: '', defense: '', faceDown: false, token: false, ability: false, commander: false, commanderInfo: null, playable: false,
  canAttack: false, canBlock: false, zone: null, counters: [], permanent: null, targets: [], abilityId: null, abilityRule: null,
  imageFileName: '', imageNumber: 0, source: null, ...extra,
} as Card)

const onField = (c: Card, extra: Partial<Card> = {}): Card => ({
  ...c,
  permanent: { tapped: false, damage: 0, summoningSick: false, phasedIn: true, copy: false, flipped: false, transformed: false, controller: 'Alice', attachments: [], attachedTo: null },
  ...extra,
} as Card)

const TROSTANI_TEXT = "Whenever another creature you control enters, you gain life equal to that creature's toughness."
const HELIOD_TEXT = 'Whenever you gain life, put a +1/+1 counter on target creature or enchantment you control.'
const TROSTANI = print('c-trostani', "Trostani, Selesnya's Voice", 'C19', '204', { types: ['Creature'], subtypes: ['Dryad'], supertypes: ['Legendary'], colors: ['G', 'W'], manaCost: '{G}{G}{W}{W}', rules: [TROSTANI_TEXT, '{1}{G}{W}, {T}: Populate.'], power: '2', toughness: '5' })
const HELIOD = print('c-heliod', 'Heliod, Sun-Crowned', 'CMM', '29', { types: ['Enchantment', 'Creature'], subtypes: ['God'], supertypes: ['Legendary'], colors: ['W'], manaCost: '{2}{W}', rules: ['Indestructible', HELIOD_TEXT, '{1}{W}: Another target creature gains lifelink until end of turn.'] })
const QUEEN = print('c-queen', 'Hornet Queen', 'DSC', '184', { types: ['Creature'], subtypes: ['Insect'], colors: ['G'], manaCost: '{4}{G}{G}{G}', rules: ['Flying, deathtouch', 'When Hornet Queen enters, create four 1/1 green Insect creature tokens with flying and deathtouch.'], power: '2', toughness: '2' })
const HANS = print('c-hans', 'Hans Eriksson', 'CMR', '279', { types: ['Creature'], subtypes: ['Human', 'Scout'], supertypes: ['Legendary'], colors: ['R', 'G'], manaCost: '{2}{R}{G}', rules: ['Whenever Hans Eriksson attacks, reveal the top card of your library.'], power: '1', toughness: '4', commander: true })
const LIVES = print('c-lives', 'Parallel Lives', 'ISD', '199', { types: ['Enchantment'], colors: ['G'], rules: ['If an effect would create one or more tokens under your control, it creates twice that many of those tokens instead.'] })
const PROCESSION = print('c-procession', 'Anointed Procession', 'AKH', '2', { types: ['Enchantment'], colors: ['W'], rules: ['If an effect would create one or more tokens under your control, it creates twice that many of those tokens instead.'] })
const insect = (i: number) => print(`c-insect-${i}`, 'Insect Token', 'CMM', '', { token: true, types: ['Creature'], subtypes: ['Insect'], colors: ['G'], rules: ['Flying, deathtouch'], power: '1', toughness: '1' })
const land = (name: string, n: number, i: number) => print(`c-${name}-${i}`, name, 'CMM', String(n), { types: ['Land'], supertypes: ['Basic'] })

/** A trigger on the stack or in the order dialog. */
const trigger = (i: number, from: Card, text: string): Card =>
  print(`c-t-${from.id}-${i}`, 'Ability', '', '0', { rules: [text], abilityId: `c-a-${from.id}-${i}`, abilityRule: text, source: from })

type Counters = Partial<Record<'queen' | 'heliod' | 'hans' | 'trostani', number>>

interface Scene {
  life: number
  /** Trostani triggers still on the stack */
  trostani: number
  /** a Heliod trigger waiting on top */
  heliod?: boolean
  counters?: Counters
  /** Hornet Queen died mid-run */
  queenGone?: boolean
  prompt: 'order' | 'mixed' | 'select' | 'target' | 'loop' | 'none'
  extraStack?: Card[]
}

const plus = (n?: number) => (n ? [{ name: '+1/+1', count: n }] : [])
const bumped = (c: Card, n?: number) => onField(c, n ? { counters: plus(n), power: String(Number(c.power || 0) + n), toughness: String(Number(c.toughness || 0) + n) } : {})

function boardFor(s: Scene): Card[] {
  const k = s.counters ?? {}
  return [
    bumped(TROSTANI, k.trostani),
    ...(s.queenGone ? [] : [bumped(QUEEN, k.queen)]),
    onField(HELIOD, k.heliod ? { counters: plus(k.heliod) } : {}),
    bumped(HANS, k.hans),
    onField(LIVES),
    onField(PROCESSION),
    ...Array.from({ length: 16 }, (_, i) => onField(insect(i))),
    ...Array.from({ length: 5 }, (_, i) => onField(land('Forest', 449, i))),
    ...Array.from({ length: 4 }, (_, i) => onField(land('Plains', 437, i))),
  ]
}

function stackFor(s: Scene): Card[] {
  return [...(s.heliod ? [trigger(0, HELIOD, HELIOD_TEXT)] : []), ...(s.extraStack ?? []), ...Array.from({ length: s.trostani }, (_, i) => trigger(i, TROSTANI, TROSTANI_TEXT))]
}

function build(base: Game, s: Scene): { game: Game; prompt: Prompt | null } {
  const me = base.players.find((p) => p.you) ?? base.players[0]
  const battlefield = boardFor(s)
  const players = base.players.map((p) => (p.id === me.id ? { ...p, name: 'Alice', life: s.life, handCount: 1, battlefield, graveyard: [], exile: [], command: [] } : p))
  const game = { ...base, players, stack: stackFor(s), hand: base.hand.slice(0, 1), exileZones: [] } as Game
  const ev = (message: string, extra: Record<string, unknown> = {}) => ({ game, message, flag: true, targets: null, cards: [], cards2: [], min: 0, max: 0, options: {}, choice: null, abilities: null, amountLabels: null, specialButton: null, ...extra }) as unknown as Prompt['event']
  const legal = battlefield.filter((c) => c.types.includes('Creature') || c.types.includes('Enchantment')).map((c) => c.id)
  const prompt: Prompt | null =
    s.prompt === 'order' ? { type: 'GAME_TARGET', event: ev('Pick triggered ability (goes to the stack first)', { cards: Array.from({ length: 16 }, (_, i) => trigger(i, TROSTANI, TROSTANI_TEXT)), options: { queryType: 'PICK_ABILITY' } }) }
    : s.prompt === 'mixed' ? { type: 'GAME_TARGET', event: ev('Pick triggered ability (goes to the stack first)', { cards: [...Array.from({ length: 4 }, (_, i) => trigger(i, TROSTANI, TROSTANI_TEXT)), trigger(9, HELIOD, HELIOD_TEXT)], options: { queryType: 'PICK_ABILITY' } }) }
    : s.prompt === 'select' ? { type: 'GAME_SELECT', event: ev('Play spells and abilities.') }
    : s.prompt === 'target' ? { type: 'GAME_TARGET', event: ev('Select target creature or enchantment you control', { targets: legal, flag: true, min: 1, max: 1 }) }
    : s.prompt === 'loop' ? { type: 'GAME_ASK', event: ev('Draw game because of infinite looping?') }
    : null
  return { game, prompt }
}

/** Each scene: the board, then what is drawn over it. */
const SCENES: Record<string, { scene: Scene; over: () => ReactNode }> = {
  // 1. today and after: the order dialog for sixteen identical triggers
  'c-1a': { scene: { life: 58, trostani: 0, prompt: 'order' }, over: () => <Note at="[role=dialog]" side="bottom">Today: Hornet Queen made 16 Insects, and Trostani triggered 16 times. The server won't order them for you because each points at a different Insect, so you click the ×16 tile</Note> },
  'c-1b': {
    scene: { life: 58, trostani: 16, prompt: 'select' },
    over: () => (
      <>
        <Toast>Ordered for you: 16 identical Trostani triggers</Toast>
        <Note at=".stack-resolve" side="left">After: no dialog. Press <b>All</b> (or F10) once</Note>
      </>
    ),
  },
  // 2. the same target for all of them
  'c-2a': { scene: { life: 59, trostani: 15, heliod: true, prompt: 'target' }, over: () => <><Resolving /><Repeat n={16} /><Note at='[data-card-id="c-queen"]' side="bottom">Type 16, then click Hornet Queen</Note><Note at=".mk-rep" side="top">All keeps going when Heliod's trigger lands. It waits only at a real choice: Heliod's target</Note></> },
  'c-2b': { scene: { life: 66, trostani: 8, heliod: true, counters: { queen: 7 }, prompt: 'select' }, over: () => <><Resolving /><Chip target="Hornet Queen" left={9} /><Note at=".mk-chip" side="top">The next Heliod triggers go to Hornet Queen without asking. The chip counts down</Note></> },
  'c-2c': { scene: { life: 74, trostani: 0, counters: { queen: 16 }, prompt: 'select' }, over: () => <Note at='[data-card-id="c-queen"]' side="bottom">The stack is empty. Hornet Queen +16. That took 1 All and 1 click (today: 16 order clicks, 16 targets, 16 presses of All)</Note> },
  // 3. a 10 / 6 split
  'c-3a': { scene: { life: 59, trostani: 15, heliod: true, prompt: 'target' }, over: () => <><Resolving /><Repeat n={10} /><Note at='[data-card-id="c-queen"]' side="bottom">Split: type 10, click Hornet Queen</Note></> },
  'c-3b': { scene: { life: 69, trostani: 5, heliod: true, counters: { queen: 10 }, prompt: 'target' }, over: () => <><Resolving /><Repeat n={6} /><Note at='[data-card-id="c-heliod"]' side="bottom">10 done, so it asks again. Type 6, click Heliod</Note></> },
  'c-3c': { scene: { life: 74, trostani: 0, counters: { queen: 10, heliod: 6 }, prompt: 'select' }, over: () => <Note at='[data-card-id="c-heliod"]' side="bottom">Hornet Queen +10, Heliod +6. Two clicks</Note> },
  // 4. four targets, four each
  'c-4a': { scene: { life: 59, trostani: 15, heliod: true, prompt: 'target' }, over: () => <><Resolving /><Repeat n={4} /><Note at='[data-card-id="c-queen"]' side="bottom">4 each over four targets: type 4, click Hornet Queen</Note></> },
  'c-4b': { scene: { life: 63, trostani: 11, heliod: true, counters: { queen: 4 }, prompt: 'target' }, over: () => <><Resolving /><Repeat n={4} /><Note at='[data-card-id="c-hans"]' side="bottom">4 done, so it asks again. The number stays at 4: just click Hans Eriksson</Note></> },
  'c-4c': { scene: { life: 69, trostani: 6, heliod: true, counters: { queen: 4, hans: 4, trostani: 2 }, prompt: 'select' }, over: () => <><Resolving /><Chip target={"Trostani, Selesnya's Voice"} left={2} /><Note at=".mk-chip" side="top">Third pick, running: Trostani gets 2 more, then it asks for the fourth</Note></> },
  'c-4d': { scene: { life: 74, trostani: 0, counters: { queen: 4, hans: 4, trostani: 4, heliod: 4 }, prompt: 'select' }, over: () => <Note at='[data-card-id="c-heliod"]' side="bottom">4 / 4 / 4 / 4: four clicks</Note> },
  // 5. pick each one by hand
  'c-5a': { scene: { life: 59, trostani: 15, heliod: true, prompt: 'target' }, over: () => <><Resolving /><Repeat n={1} /><Note at=".mk-rep" side="top">Leave it at 1 to choose each target yourself, as today. All waits at every Heliod trigger</Note></> },
  'c-5b': { scene: { life: 60, trostani: 14, heliod: true, counters: { trostani: 1 }, prompt: 'target' }, over: () => <><Resolving /><Repeat n={1} /><Note at=".stack-panel" side="left">After each click, All carries on by itself to the next choice. No need to press it again</Note></> },
  // 6. the target leaves mid-run
  'c-6a': { scene: { life: 65, trostani: 9, heliod: true, counters: { queen: 6 }, prompt: 'select' }, over: () => <><Resolving /><Chip target="Hornet Queen" left={10} /><Note at='[data-card-id="c-queen"]' side="bottom">Running: 10 more for Hornet Queen…</Note></> },
  'c-6b': { scene: { life: 65, trostani: 9, heliod: true, queenGone: true, prompt: 'target' }, over: () => <><Resolving /><Repeat n={10} /><Note at=".prompt" side="top" warn>Hornet Queen left the battlefield, so the 10 counters left have no target. Choose again. It never guesses: when the target is gone or the question changes, it stops and asks</Note></> },
  // 7. mixed triggers while All runs, and Stop
  'c-7a': { scene: { life: 60, trostani: 0, extraStack: [], prompt: 'mixed' }, over: () => <Note at="[role=dialog]" side="bottom">Not running All: different triggers at once still open the order dialog, as today</Note> },
  'c-7b': { scene: { life: 60, trostani: 4, heliod: true, prompt: 'select' }, over: () => <><Resolving /><Toast>While All runs: different triggers are taken in the order shown</Toast><Note at=".stack-resolve" side="left">Stop (or F3) ends All and any repeat target at once</Note></> },
  // 8. the loop check
  'c-8a': { scene: { life: 74, trostani: 40, prompt: 'loop' }, over: () => <LoopDialog left={5} /> },
  'c-8b': { scene: { life: 74, trostani: 40, prompt: 'loop' }, over: () => <LoopDialog left={0} /> },
}

export const CHAIN_SCENES = Object.keys(SCENES)

export function Chains({ name }: { name: string }) {
  const entry = SCENES[name]
  // the demo loads its fixture when it likes: whenever the board is not the Alice board, put it back
  const ours = useStore((s) => (s.game?.state ? s.game.state.players.some((p) => p.name === 'Alice') : null))
  useEffect(() => {
    if (!entry || ours !== false) return
    const { game, prompt } = build(useStore.getState().game!.state!, entry.scene)
    useStore.getState().loadFixture(game, null)
    // the demo engine makes its own prompts; the scene's goes in as the server would send it
    useStore.setState((st) => ({ game: st.game && { ...st.game, prompt } }))
    useUi.setState({ zone: null })
  }, [entry, ours])
  if (!entry) return <Toast>No scene {name}. Scenes: {CHAIN_SCENES.join(', ')}</Toast>
  return <>{entry.over()}</>
}

/* ---------- drawn controls ---------- */

function useNode(selector: string): Element | null {
  const [node, setNode] = useState<Element | null>(null)
  useEffect(() => {
    const find = () => setNode(document.querySelector(selector))
    find()
    const timer = setInterval(find, 200)
    return () => clearInterval(timer)
  }, [selector])
  return node
}

/** "Use this target for the next N", beside the target prompt's hint */
function Repeat({ n }: { n: number }) {
  const bar = useNode('.prompt-buttons')
  if (!bar) return null
  return createPortal(
    <span className="mk-rep">
      Same target for the next <input type="number" defaultValue={n} aria-label="How many" />
    </span>,
    bar,
  )
}

/** the repeat target at work, in the prompt bar */
function Chip({ target, left }: { target: string; left: number }) {
  const bar = useNode('.prompt-buttons')
  if (!bar) return null
  return createPortal(
    <span className="mk-chip">
      → {target} · {left} left <button className="btn">Cancel</button>
    </span>,
    bar,
  )
}

/** All running: the stack header shows Resolving and Stop in place of its buttons */
function Resolving() {
  const head = useNode('.stack-panel .panel-title')
  if (!head) return null
  return createPortal(
    <span className="mk-resolving">
      Resolving… <button className="btn">Stop</button>
    </span>,
    head,
  )
}

function Toast({ children }: { children: ReactNode }) {
  return <div className="mk-toast">{children}</div>
}

/** A callout pointing at an element of the real screen. */
function Note({ at, side, warn, children }: { at: string; side: 'top' | 'bottom' | 'left'; warn?: boolean; children: ReactNode }) {
  const [rect, setRect] = useState<DOMRect | null>(null)
  useEffect(() => {
    const measure = () => setRect(document.querySelector(at)?.getBoundingClientRect() ?? null)
    measure()
    const timer = setInterval(measure, 200)
    return () => clearInterval(timer)
  }, [at])
  if (!rect) return null
  const style =
    side === 'bottom' ? { left: rect.left, top: rect.bottom + 12 }
    : side === 'top' ? { left: rect.left, bottom: window.innerHeight - rect.top + 12 }
    : { right: window.innerWidth - rect.left + 12, top: rect.top }
  return createPortal(<div className={`mk-note mk-note-${side} ${warn ? 'mk-warn' : ''}`} style={style}>{children}</div>, document.body)
}

function LoopDialog({ left }: { left: number }) {
  return (
    <Modal title="Possible infinite loop" testId="loop-dialog">
      <p>
        <b>Draw game because of infinite looping?</b>
      </p>
      <p>The same abilities have resolved many times in a row. <b>Draw game</b> ends the game as a draw for everyone. <b>No</b> keeps playing.</p>
      <div className="mk-loop-buttons">
        <button className="btn">No</button>
        <button className="btn danger" disabled={left > 0}>{left > 0 ? `Draw game (${left})` : 'Draw game'}</button>
      </div>
      <Note at=".mk-loop-buttons" side="bottom">
        {left > 0 ? 'Draw game is inactive for 5 seconds after the dialog opens. The keyboard focus is on the dialog, not a button, so Space and Enter do nothing' : 'After 5 seconds Draw game works, by mouse only'}
      </Note>
    </Modal>
  )
}
